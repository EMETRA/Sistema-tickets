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


def ejecutar(args, capturar=True):
    operacion = ' '.join(a for a in args[1:3] if not a.startswith('-'))
    try:
        r = subprocess.run(args, stdout=subprocess.PIPE if capturar else None,
                           stderr=subprocess.PIPE if capturar else None, universal_newlines=True)
    except OSError:
        raise RuntimeError('No se pudo ejecutar ' + args[0] + '.') from None
    if r.returncode:
        raise RuntimeError('Fallo de Docker/Compose (' + operacion + '); revisar el servicio. No se imprimen variables de configuracion.')
    return r.stdout.strip() if capturar else ''


def inspeccionar(contenedor, campo):
    return json.loads(ejecutar(['docker', 'inspect', contenedor, '--format', '{{json ' + campo + '}}']))


def huella_montajes(montajes):
    resultado = set()
    for m in montajes:
        if m['Type'] not in ('bind', 'volume'):
            raise RuntimeError('Montaje no soportado; no se recrea automaticamente.')
        resultado.add((m['Destination'], m['Type'], m.get('Name') if m['Type'] == 'volume' else os.path.realpath(m['Source']), not m['RW']))
    return resultado


def validar_montajes(config, servicio, actuales, habilitar_incidencias=False):
    previstos = set()
    for v in config['services'][servicio].get('volumes', []):
        if v['type'] == 'bind':
            origen = os.path.realpath(v['source'])
        elif v['type'] == 'volume':
            origen = config['volumes'][v['source']]['name']
        else:
            raise RuntimeError('Montaje no soportado; no se recrea automaticamente.')
        previstos.add((v['target'], v['type'], origen, bool(v.get('read_only'))))
    originales = huella_montajes(actuales)
    extra_permitido = {('/var/lib/tickets-incidencias', 'volume', config.get('volumes', {}).get('tickets-incidencias', {}).get('name'), False)}
    if originales - previstos or (previstos - originales and (not habilitar_incidencias or previstos - originales != extra_permitido)):
        raise RuntimeError('Los montajes previstos difieren de los actuales. Corregir las rutas/variables de Compose antes de recrear; se conserva el contenedor actual.')
    return previstos


def restaurar_redes(contenedor, originales, actuales):
    for nombre, datos in originales.items():
        aliases = {a for a in datos.get('Aliases') or [] if a and not re.fullmatch(r'[0-9a-f]{12,64}', a)}
        if nombre in actuales and aliases.issubset(set(actuales[nombre].get('Aliases') or [])):
            continue
        if nombre in actuales:
            aliases.update(a for a in actuales[nombre].get('Aliases') or [] if a and not re.fullmatch(r'[0-9a-f]{12,64}', a))
            ejecutar(['docker', 'network', 'disconnect', nombre, contenedor])
        args = ['docker', 'network', 'connect']
        for alias in sorted(aliases):
            args += ['--alias', alias]
        ejecutar(args + [nombre, contenedor])


def clave(linea):
    m = re.match(r'^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=', linea)
    return m.group(1) if m else None


def unir_entorno(servicio):
    """Pasa .env.tickets a .env como lo aplicaba Compose. No imprime valores."""
    if not os.path.isfile('.env.tickets'):
        print('ENTORNO: .env ya es el unico archivo.')
        return
    for ruta in ('.env', '.env.tickets'):
        if os.path.islink(ruta):
            raise RuntimeError(ruta + ' es un enlace; revisar antes de unir.')
    base = open('.env', encoding='utf-8').read().splitlines() if os.path.isfile('.env') else []
    privado = open('.env.tickets', encoding='utf-8').read().splitlines()
    finales = {}
    for linea in base + privado:  # en el contenedor, .env.tickets se aplicaba despues de .env
        if clave(linea):
            finales[clave(linea)] = linea
    # Compose completaba con .env los puertos y la red; esos valores se conservan.
    for linea in base:
        if clave(linea) in ('APP_PORT', 'FRONT_PORT', 'TICKETS_VIVI_NETWORK', 'QA_GRAPHQL_ENDPOINT'):
            finales[clave(linea)] = linea
    # En el perfil qa, QA_GRAPHQL_ENDPOINT tenia prioridad sobre GRAPHQL_ENDPOINT.
    if servicio == 'panel' and 'QA_GRAPHQL_ENDPOINT' in finales:
        finales['GRAPHQL_ENDPOINT'] = 'GRAPHQL_ENDPOINT=' + finales.pop('QA_GRAPHQL_ENDPOINT').split('=', 1)[1]
    salida, escritas = [], set()
    for linea in base:
        k = clave(linea)
        if k and k in finales and k not in escritas:
            salida.append(finales[k])
            escritas.add(k)
        elif not k:
            salida.append(linea)
    nuevas = [finales[k] for k in finales if k not in escritas]
    if nuevas:
        salida += ['', '# ── Antes en .env.tickets ───────────────────────────────'] + nuevas
    fecha = time.strftime('%Y%m%d-%H%M%S')
    if os.path.isfile('.env'):
        os.rename('.env', '.env.respaldo-' + fecha)
    descriptor = os.open('.env', os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(descriptor, 'w', encoding='utf-8') as archivo:
        archivo.write('\n'.join(salida).rstrip() + '\n')
    os.rename('.env.tickets', '.env.tickets.respaldo-' + fecha)
    print('ENTORNO_UNIDO: .env.tickets -> .env; respaldos *.respaldo-' + fecha)


def revisar_entorno():
    """Ejecuta pnpm entorno:check (sin Node en el host solo avisa)."""
    if os.path.isfile('.env.tickets'):
        print('AVISO: .env.tickets funciona, pero ya no hace falta; usa --unir-entorno para pasarlo a .env.')
    sys.stdout.flush()
    try:
        r = subprocess.run(['node', 'scripts/verificar-entorno.cjs'], universal_newlines=True)
    except OSError:
        print('AVISO: no hay Node en el host; no se reviso el .env.')
        return
    if r.returncode:
        raise RuntimeError('El .env tiene errores (ver arriba); no se recrea.')


def main(argv):
    if not argv or len(argv) > 4 or len(set(argv[1:])) != len(argv[1:]) or any(flag not in ('--comprobar', '--compose-unico', '--unir-entorno') for flag in argv[1:]):
        raise RuntimeError('Uso: actualizar-servicio-preservando.py CONTENEDOR [--compose-unico] [--comprobar] [--unir-entorno]')
    contenedor = argv[0]
    unico = '--compose-unico' in argv
    labels = inspeccionar(contenedor, '.Config.Labels')
    directorio = labels.get('com.docker.compose.project.working_dir', '')
    servicio = labels.get('com.docker.compose.service', '')
    proyecto = labels.get('com.docker.compose.project', '')
    archivos = labels.get('com.docker.compose.project.config_files', '').split(',')
    if not directorio or os.path.realpath(directorio) != os.path.realpath(os.getcwd()) or not servicio or not proyecto:
        raise RuntimeError('El directorio/servicio o alguno de sus Compose no corresponde al despliegue; no se recrea.')
    if '--unir-entorno' in argv:
        unir_entorno(servicio)
    revisar_entorno()
    if unico:
        archivos = [os.path.realpath('docker-compose.yml')]
    if any(not os.path.isfile(a) for a in archivos):
        raise RuntimeError('Un Compose anterior ya no existe. Revisa .env y usa --compose-unico.')
    compose = ['docker', 'compose', '-p', proyecto]
    for archivo in archivos:
        compose += ['-f', archivo]
    if servicio == 'panel' and os.path.basename(archivos[0]) == 'docker-compose.yml':
        compose += ['--profile', 'qa']
    montajes = inspeccionar(contenedor, '.Mounts')
    redes = inspeccionar(contenedor, '.NetworkSettings.Networks')
    config = json.loads(ejecutar(compose + ['config', '--format', 'json']))
    # El Compose del repositorio agrega el volumen de incidencias si el contenedor aun no lo tenia.
    previstos = validar_montajes(config, servicio, montajes, unico)
    if '--comprobar' in argv:
        print('CONFIGURACION_Y_MONTAJES_OK; no se modifico el servicio')
        return
    ejecutar(compose + ['build', servicio], capturar=False)
    ejecutar(compose + ['up', '-d', '--no-build', '--no-deps', '--pull', 'never', '--force-recreate', servicio], capturar=False)
    nuevo = ejecutar(compose + ['ps', '-a', '-q', servicio])
    if not nuevo or '\n' in nuevo:
        raise RuntimeError('No se obtuvo un unico contenedor actualizado.')
    if huella_montajes(inspeccionar(nuevo, '.Mounts')) != previstos:
        raise RuntimeError('Los montajes reales cambiaron; revisar antes de utilizar el servicio.')
    restaurar_redes(nuevo, redes, inspeccionar(nuevo, '.NetworkSettings.Networks'))
    if set(inspeccionar(nuevo, '.NetworkSettings.Networks')) != set(redes):
        raise RuntimeError('Las redes cambiaron; revisar el despliegue.')
    for _ in range(60):
        estado = inspeccionar(nuevo, '.State')
        salud = (estado.get('Health') or {}).get('Status')
        if estado.get('Running') and (salud == 'healthy' or salud is None):
            print('SERVICIO_ACTUALIZADO; montajes y redes conservados')
            return
        if not estado.get('Running') or salud == 'unhealthy':
            break
        time.sleep(1)
    raise RuntimeError('No se confirmo salud del servicio; revisar logs.')


if __name__ == '__main__':
    try:
        main(sys.argv[1:])
    except (RuntimeError, KeyError, ValueError, OSError) as e:
        print(str(e) if isinstance(e, RuntimeError) else 'No se pudo comprobar el despliegue; revisar Docker/Compose.', file=sys.stderr)
        sys.exit(1)
