# Privacidad técnica pendiente de aprobación · issue48

No es una política legal aprobada ni autoriza usuarios externos. Esta entrega solo
usa datos sintéticos y deja cerrados backend, cliente y eliminación real.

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
