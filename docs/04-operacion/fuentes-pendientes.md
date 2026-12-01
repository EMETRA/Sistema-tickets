# Fuentes pendientes de conectar

Lo que el Panel muestra como pendiente mientras su fuente real no esté conectada. Nunca se simulan resultados.

La [guía de aplicaciones y fuentes reales](../03-modulos/inicio-y-navegacion.md#catálogo-de-aplicaciones-y-fuentes-reales) describe la conexión del observador de servidores y GitHub, y la recuperación de errores al navegar entre aplicaciones.

- Inventario oficial: el catálogo está en ADMEMETRA y falta su tabla/columna. El registro técnico manual muestra **Inventario oficial pendiente de verificar**. Se conectará mediante vista en ADMEMETRAINTEGRACION, conservando la futura migración.
- Observadores de servidores y emisores de actividad/errores de aplicaciones: los adaptadores y contratos están implementados en el API; deben conectarse a sus fuentes reales. Sin emisor, se muestran ausencia de mediciones/eventos y lecturas vencidas.
- Objetos Oracle: solo se muestran ALL_OBJECTS/ALL_CONSTRAINTS visibles para la cuenta del API. No se conceden permisos SYS o ANY DICTIONARY.
- Recuperación e invitaciones: configurar Auth/SMTP y validar con una cuenta controlada. Crear cuenta, aceptar correo en SMTP y leer el correo son resultados distintos.
- MOD13 conserva su búsqueda heredada de remisiones ilustrativa, identificada como tal. No se repurposó su enlace como otro trámite. La búsqueda nueva del espacio técnico es independiente.
