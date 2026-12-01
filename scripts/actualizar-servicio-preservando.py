#!/usr/bin/env python3
"""Reconstruye el Panel desplegado conservando sus montajes y redes.

Uso (desde la carpeta desplegada):
    python3 scripts/actualizar-servicio-preservando.py CONTENEDOR [--compose-unico] [--comprobar] [--unir-entorno]

--compose-unico  usa el docker-compose.yml del repositorio (recomendado).
--comprobar      valida entorno, Compose y montajes sin recrear nada.
--unir-entorno   pasa .env.tickets a .env (respaldo *.respaldo-FECHA) antes de continuar.

Antes de construir revisa el .env con scripts/verificar-entorno.cjs (si hay Node en el host).
No ejecuta down ni elimina volumenes. No imprime valores del entorno. Python >=3.6; Docker Compose v2.
"""
import json
import os
import re
import subprocess
import sys
import time


def fn_ejecutar(args, capturar=True):
    v_operacion = ' '.join(v_a for v_a in args[1:3] if not v_a.startswith('-'))
    try:
        v_r = subprocess.run(args, stdout=subprocess.PIPE if capturar else None,
                           stderr=subprocess.PIPE if capturar else None, universal_newlines=True)
    except OSError:
        raise RuntimeError('No se pudo ejecutar ' + args[0] + '.') from None
    if v_r.returncode:
        raise RuntimeError('Fallo de Docker/Compose (' + v_operacion + '); revisar el servicio. No se imprimen variables de configuracion.')
    return v_r.stdout.strip() if capturar else ''


def fn_inspeccionar(contenedor, campo):
    return json.loads(fn_ejecutar(['docker', 'inspect', contenedor, '--format', '{{json ' + campo + '}}']))


def fn_obtener_huella_montajes(montajes):
    v_resultado = set()
    for v_m in montajes:
        if v_m['Type'] not in ('bind', 'volume'):
            raise RuntimeError('Montaje no soportado; no se recrea automaticamente.')
        v_resultado.add((v_m['Destination'], v_m['Type'], v_m.get('Name') if v_m['Type'] == 'volume' else os.path.realpath(v_m['Source']), not v_m['RW']))
    return v_resultado


def fn_validar_montajes(config, servicio, actuales, habilitar_incidencias=False):
    v_previstos = set()
    for v_v in config['services'][servicio].get('volumes', []):
        if v_v['type'] == 'bind':
            v_origen = os.path.realpath(v_v['source'])
        elif v_v['type'] == 'volume':
            v_origen = config['volumes'][v_v['source']]['name']
        else:
            raise RuntimeError('Montaje no soportado; no se recrea automaticamente.')
        v_previstos.add((v_v['target'], v_v['type'], v_origen, bool(v_v.get('read_only'))))
    v_originales = fn_obtener_huella_montajes(actuales)
    v_extra_permitido = {('/var/lib/tickets-incidencias', 'volume', config.get('volumes', {}).get('tickets-incidencias', {}).get('name'), False)}
    if v_originales - v_previstos or (v_previstos - v_originales and (not habilitar_incidencias or v_previstos - v_originales != v_extra_permitido)):
        raise RuntimeError('Los montajes previstos difieren de los actuales. Corregir las rutas/variables de Compose antes de recrear; se conserva el contenedor actual.')
    return v_previstos


def fn_restaurar_redes(contenedor, originales, actuales):
    for v_nombre, v_datos in originales.items():
        v_alias_existentes = {v_a for v_a in v_datos.get('Aliases') or [] if v_a and not re.fullmatch(r'[0-9a-f]{12,64}', v_a)}
        if v_nombre in actuales and v_alias_existentes.issubset(set(actuales[v_nombre].get('Aliases') or [])):
            continue
        if v_nombre in actuales:
            v_alias_existentes.update(v_a for v_a in actuales[v_nombre].get('Aliases') or [] if v_a and not re.fullmatch(r'[0-9a-f]{12,64}', v_a))
            fn_ejecutar(['docker', 'network', 'disconnect', v_nombre, contenedor])
        v_argumentos = ['docker', 'network', 'connect']
        for v_alias in sorted(v_alias_existentes):
            v_argumentos += ['--alias', v_alias]
        fn_ejecutar(v_argumentos + [v_nombre, contenedor])


def fn_obtener_clave(linea):
    v_m = re.match(r'^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=', linea)
    return v_m.group(1) if v_m else None


def fn_unir_entorno(servicio):
    """Pasa .env.tickets a .env como lo aplicaba Compose. No imprime valores."""
    if not os.path.isfile('.env.tickets'):
        print('ENTORNO: .env ya es el unico archivo.')
        return
    for v_ruta in ('.env', '.env.tickets'):
        if os.path.islink(v_ruta):
            raise RuntimeError(v_ruta + ' es un enlace; revisar antes de unir.')
    v_base = open('.env', encoding='utf-8').read().splitlines() if os.path.isfile('.env') else []
    v_privado = open('.env.tickets', encoding='utf-8').read().splitlines()
    v_finales = {}
    for v_linea in v_base + v_privado:  # en el contenedor, .env.tickets se aplicaba despues de .env
        if fn_obtener_clave(v_linea):
            v_finales[fn_obtener_clave(v_linea)] = v_linea
    # Compose completaba con .env los puertos y la red; esos valores se conservan.
    for v_linea in v_base:
        if fn_obtener_clave(v_linea) in ('APP_PORT', 'FRONT_PORT', 'TICKETS_VIVI_NETWORK', 'QA_GRAPHQL_ENDPOINT'):
            v_finales[fn_obtener_clave(v_linea)] = v_linea
    # En el perfil qa, QA_GRAPHQL_ENDPOINT tenia prioridad sobre GRAPHQL_ENDPOINT.
    if servicio == 'panel' and 'QA_GRAPHQL_ENDPOINT' in v_finales:
        v_finales['GRAPHQL_ENDPOINT'] = 'GRAPHQL_ENDPOINT=' + v_finales.pop('QA_GRAPHQL_ENDPOINT').split('=', 1)[1]
    v_salida, v_escritas = [], set()
    for v_linea in v_base:
        v_k = fn_obtener_clave(v_linea)
        if v_k and v_k in v_finales and v_k not in v_escritas:
            v_salida.append(v_finales[v_k])
            v_escritas.add(v_k)
        elif not v_k:
            v_salida.append(v_linea)
    v_nuevas = [v_finales[v_k] for v_k in v_finales if v_k not in v_escritas]
    if v_nuevas:
        v_salida += ['', '# ── Antes en .env.tickets ───────────────────────────────'] + v_nuevas
    v_fecha = time.strftime('%Y%m%d-%H%M%S')
    if os.path.isfile('.env'):
        os.rename('.env', '.env.respaldo-' + v_fecha)
    v_descriptor = os.open('.env', os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(v_descriptor, 'w', encoding='utf-8') as v_archivo:
        v_archivo.write('\n'.join(v_salida).rstrip() + '\n')
    os.rename('.env.tickets', '.env.tickets.respaldo-' + v_fecha)
    print('ENTORNO_UNIDO: .env.tickets -> .env; respaldos *.respaldo-' + v_fecha)


def fn_revisar_entorno():
    """Ejecuta pnpm entorno:check (sin Node en el host solo avisa)."""
    if os.path.isfile('.env.tickets'):
        print('AVISO: .env.tickets funciona, pero ya no hace falta; usa --unir-entorno para pasarlo a .env.')
    sys.stdout.flush()
    try:
        v_r = subprocess.run(['node', 'scripts/verificar-entorno.cjs'], universal_newlines=True)
    except OSError:
        print('AVISO: no hay Node en el host; no se reviso el .env.')
        return
    if v_r.returncode:
        raise RuntimeError('El .env tiene errores (ver arriba); no se recrea.')


def fn_principal(argv):
    if not argv or len(argv) > 4 or len(set(argv[1:])) != len(argv[1:]) or any(v_bandera not in ('--comprobar', '--compose-unico', '--unir-entorno') for v_bandera in argv[1:]):
        raise RuntimeError('Uso: actualizar-servicio-preservando.py CONTENEDOR [--compose-unico] [--comprobar] [--unir-entorno]')
    v_contenedor = argv[0]
    v_unico = '--compose-unico' in argv
    v_etiquetas = fn_inspeccionar(v_contenedor, '.Config.Labels')
    v_directorio = v_etiquetas.get('com.docker.compose.project.working_dir', '')
    v_servicio = v_etiquetas.get('com.docker.compose.service', '')
    v_proyecto = v_etiquetas.get('com.docker.compose.project', '')
    v_archivos = v_etiquetas.get('com.docker.compose.project.config_files', '').split(',')
    if not v_directorio or os.path.realpath(v_directorio) != os.path.realpath(os.getcwd()) or not v_servicio or not v_proyecto:
        raise RuntimeError('El directorio/servicio o alguno de sus Compose no corresponde al despliegue; no se recrea.')
    if '--unir-entorno' in argv:
        fn_unir_entorno(v_servicio)
    fn_revisar_entorno()
    if v_unico:
        v_archivos = [os.path.realpath('docker-compose.yml')]
    if any(not os.path.isfile(v_a) for v_a in v_archivos):
        raise RuntimeError('Un Compose anterior ya no existe. Revisa .env y usa --compose-unico.')
    v_compose = ['docker', 'compose', '-p', v_proyecto]
    for v_archivo in v_archivos:
        v_compose += ['-f', v_archivo]
    if v_servicio == 'panel' and os.path.basename(v_archivos[0]) == 'docker-compose.yml':
        v_compose += ['--profile', 'qa']
    v_montajes = fn_inspeccionar(v_contenedor, '.Mounts')
    v_redes = fn_inspeccionar(v_contenedor, '.NetworkSettings.Networks')
    v_configuracion = json.loads(fn_ejecutar(v_compose + ['config', '--format', 'json']))
    # El Compose del repositorio agrega el volumen de incidencias si el contenedor aun no lo tenia.
    v_previstos = fn_validar_montajes(v_configuracion, v_servicio, v_montajes, v_unico)
    if '--comprobar' in argv:
        print('CONFIGURACION_Y_MONTAJES_OK; no se modifico el servicio')
        return
    fn_ejecutar(v_compose + ['build', v_servicio], capturar=False)
    fn_ejecutar(v_compose + ['up', '-d', '--no-build', '--no-deps', '--pull', 'never', '--force-recreate', v_servicio], capturar=False)
    v_nuevo = fn_ejecutar(v_compose + ['ps', '-a', '-q', v_servicio])
    if not v_nuevo or '\n' in v_nuevo:
        raise RuntimeError('No se obtuvo un unico contenedor actualizado.')
    if fn_obtener_huella_montajes(fn_inspeccionar(v_nuevo, '.Mounts')) != v_previstos:
        raise RuntimeError('Los montajes reales cambiaron; revisar antes de utilizar el servicio.')
    fn_restaurar_redes(v_nuevo, v_redes, fn_inspeccionar(v_nuevo, '.NetworkSettings.Networks'))
    if set(fn_inspeccionar(v_nuevo, '.NetworkSettings.Networks')) != set(v_redes):
        raise RuntimeError('Las redes cambiaron; revisar el despliegue.')
    for _ in range(60):
        v_estado = fn_inspeccionar(v_nuevo, '.State')
        v_salud = (v_estado.get('Health') or {}).get('Status')
        if v_estado.get('Running') and (v_salud == 'healthy' or v_salud is None):
            print('SERVICIO_ACTUALIZADO; montajes y redes conservados')
            return
        if not v_estado.get('Running') or v_salud == 'unhealthy':
            break
        time.sleep(1)
    raise RuntimeError('No se confirmo salud del servicio; revisar logs.')


if __name__ == '__main__':
    try:
        fn_principal(sys.argv[1:])
    except (RuntimeError, KeyError, ValueError, OSError) as e:
        print(str(e) if isinstance(e, RuntimeError) else 'No se pudo comprobar el despliegue; revisar Docker/Compose.', file=sys.stderr)
        sys.exit(1)
