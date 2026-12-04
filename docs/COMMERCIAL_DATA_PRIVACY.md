# Privacidad técnica pendiente de aprobación · issue48

No es una política legal aprobada ni autoriza usuarios externos. Esta entrega solo
usa datos sintéticos y mantiene los defaults cerrados. El propietario completó
posteriormente el ensayo real D/E; [evidencia y alcance](COMMERCIAL_LIFECYCLE_TRIAL_RESULTS.md).
E no fue eliminada; no hay retirada definitiva de última copia ni custodia aprobadas.

- Propietario: UID autenticado, correo en Auth y datos v1 privados. Fotografías,
  notas, revisiones y archivos permanecen bajo el prefijo/colecciones de ese UID;
  no se importan datos locales de otra cuenta. App Check no sustituye Auth.
- Ventana activa propuesta 30/365 días, cuenta/zona explícitas. Datos activos y
  futuras protegidos. Se distinguen actividades, revisiones técnicas, recibos,
  reservas, borradores locales y archivos descargados; no se inventa el pasado.
- No hay borrado automático. Archivo remoto temporal sigue siendo información
  conservada y puede facturarse; no ocultarlo bajo una promesa de retención corta.
  Aprobar custodia externa, gracia y eliminación de última copia antes de aplicarla.
- Exportación HTML/JSON/v1 es privada, puede contener fotos y funcionar offline.
  El usuario debe custodiarla. Un hash verifica integridad, no autenticidad ni copia
  durable. El visor nunca importa ni publica el archivo al Planner.
- Eliminación del servidor y Auth requiere solicitud propia reciente, exportación
  ofrecida, confirmación y ejecución revisada. Queda un hash de UID y prueba mínima
  para impedir reaparición por pendientes; aprobar finalidad y plazo de esa prueba.
  Soft-delete, copias del proveedor y registros operativos requieren una política
  explícita; su factura o eliminación inmediata no se verificaron aquí.
- Borrado local específico implementado en la variante opt-in: vista previa,
  exportación privada, confirmación y TX/CAS por base; otra cuenta y claves v1
  globales intactas. Exige cerrar otras pestañas; sin enumeración de bases solo
  certifica la actual. Entre varias bases/localStorage puede quedar alcance parcial,
  que se informa. Retiene una época mínima que bloquea escritores antiguos.
  Navegadores offline, perfiles/orígenes distintos, exportaciones y copias del
  sistema no pueden borrarse a distancia con certeza.
- Datos de staging siguen en us-central1 según evidencia previa del propietario.
  No se hizo nueva auditoría de región, infraestructura, logs ni proveedores.
  Revisar aviso de ubicación, condiciones, soporte y solicitudes de privacidad.

Estado, límites y ensayo futuro: [guía](COMMERCIAL_LIFECYCLE.md).

El ejecutor de mantenimiento es una identidad separada, propuesta y no creada.
Su permiso de listado y Firestore/Auth tienen alcance mayor que un UID; no se
presentan como IAM aislado por cuenta. Herramienta y manifiesto solo permiten
UID sintético nuevo en esta entrega. Aprobar concesiones temporales/retirada,
plazo del tombstone/job y aviso a usuarios antes de abrir externos. Datos, cuotas
y recibos de los ensayos anteriores se conservan.

Medición30/365 demuestra que archivos/recibos indefinidos pueden superar cuotas
actuales: no disimular información aún custodiada como «eliminada tras30 días».
Retirar última copia, soft-delete, backups y prueba mínima necesitan decisión de
privacidad independiente; no se han programado TTL ni borrados reales.

## Continuación PR49: propuesta de custodia por aprobar

Checkpoints técnicos7d, aviso efectivo/gracia30d antes de retirar fuentes o reducir
tras downgrade. El servidor no deduce permanencia de una descarga: exige bytes
releídos y aceptación independiente del riesgo. Copia privada fuera de Git y de
/tmp, con localización/plazo/responsable aprobados y preferiblemente dos medios.
No obliga ni promete conservar indefinidamente cada snapshot técnico en nube.

La retirada nueva conserva IDs/recibos y prueba mínima; verifica un recibo antiguo
solo con el candidato completo y sus fotos, no por un hash de metadatos aislado.
Pendientes desconocidos de otros dispositivos no se conocen por magia. Los
paquetes existentes no se eliminan ni convierten automáticamente. Después de la
retirada, restauración de una versión antigua puede requerir su copia privada.

Los avisos y jobs nuevos fuera del árbol UID guardan hash de UID y metadatos de
prueba; siguen siendo seudónimos personales. Finalidad/plazo legal, borrado de logs,
soft-delete/copias del proveedor y respuesta de soporte requieren aprobación antes
de externos. No se certifica destrucción forense. Solo D/E sintéticos en el ensayo;
no hay consentimiento para retirar últimas copias reales. [Guía](COMMERCIAL_LIFECYCLE_ACCEPTANCE.md).
