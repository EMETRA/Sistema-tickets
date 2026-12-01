# 0005 · Laboratorio simulado y laboratorio Oracle con datos ficticios

## Contexto

Probar el Panel exigía la red institucional, Oracle y los servicios del servidor. Fuera de la oficina no
había forma de recorrer los flujos, y usar copias de datos reales en equipos personales no es aceptable.

## Decisión

- `pnpm laboratorio:simulado`: el Panel real contra un API simulado con datos ficticios en JSON. Lo usan
  las pruebas e2e y no necesita Docker. Ver [laboratorio](../01-inicio/laboratorio.md).
- `pnpm laboratorio`: el Panel contra api-tickets y api-autenticacion reales sobre un Oracle local en
  Docker, con la **estructura real** del esquema y **solo datos ficticios** (cuentas `*@laboratorio.invalid`).
  La instalación y sus límites están en `laboratorio/oracle` del repositorio api-tickets.

## Consecuencias

- Nunca se copian datos institucionales al laboratorio.
- Lo que el laboratorio no puede probar (SMTP, SAT, certificados reales) se valida en el servidor.
