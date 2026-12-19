# Aldante · transición de identidad pública

Base: main `e49d0ab6ce7f76b62c63bf571bb5e4285a0afc9c`, con PR57 fusionada.
El propietario adopta Aldante como nombre público, anteriormente Fullhouse.
El registro ante el IMPI queda aplazado por presupuesto. Esta entrega no vuelve
a investigar el nombre ni utiliza símbolos que indiquen registro de marca.

## Alcance de esta PR

- Presentación comercial, títulos y descripción de página, logotipo accesible,
  acceso, bienvenida, guía y etiquetas del Planner muestran Aldante.
- Mi cuenta, modal Premium, preparación de pago, carga inicial y pago simulado
  usan Aldante. Junto a los enlaces se explica que los documentos del ensayo
  conservan el nombre anterior. Precio, derechos, consentimiento, comprobaciones
  y decisiones de autorización no cambian.
- Los informes HTML generados desde ahora muestran Aldante. Los informes ya
  exportados, fuentes verificadas, archivos JSON y respaldos v1 se conservan.
- Las tres vistas previas de correos usan Aldante; siguen siendo ejemplos sin
  envío. No cambian las plantillas nativas ni el remitente configurados en Firebase.
- Se actualizan los selectores accesibles afectados de las pruebas existentes;
  se conservan las comprobaciones de cuenta, guardado, paletas y recuperación.

No hay rediseño, investigación del nombre o nueva funcionalidad comercial.
Las tareas visuales aplazadas en PR53/55/57, BUG05 y seis TODO siguen pendientes.

GitHub Pages queda limitado a `workflow_dispatch`, sin disparador por push a
`main`. El merge de esta PR no inicia una publicación nueva. Se conservan los
permisos, concurrencia, entorno y pasos; cada ejecución manual necesita
autorización independiente. Se verificó YAML y equivalencia de los controles
restantes, sin ejecutar el workflow o repetir pruebas de producto.

## Compatibilidad y referencias conservadas

| Referencia | Tratamiento |
| --- | --- |
| Repositorio, paquetes y variables `Fullhouse*`/`FULLHOUSE_*` | Se conservan como identificadores internos; no se hace un reemplazo global |
| `fullhouse-v01`, preferencias, IndexedDB y ámbitos por proyecto/UID | Mismas claves y controles; no se borra, importa o migra información |
| Metas, notas, fotografías y nombres históricos introducidos por el usuario | No se renombran ni reinterpretan |
| Formatos `fullhouse-*`, campos JSON y nombres compatibles de descarga | Se conservan, igual que las referencias de los respaldos anteriores |
| Lanzador `Iniciar Fullhouse.cmd` | Nombre de archivo conservado por compatibilidad con la distribución revisada; su mensaje visible usa Aldante |
| Firebase/Google Cloud | `fullhouse-staging`, sus dominios, bucket, SA, IAM, endpoints, App Check y controles sin cambios |
| Stripe | IDs de cuenta/producto/precio/Portal, metadatos `fullhouse_binding`/`fullhouse_project`, idempotencia, secretos y API sin cambios |
| Laboratorios anteriores, ejemplos ya publicados, planes y documentación histórica | Conservan Fullhouse y su evidencia original; no se regeneran para aparentar coincidencia |

El código público `app.tsx` y el JavaScript servido se mantienen sincronizados.
Las cinco paletas y las funciones del Planner son las existentes.

## Diferencias financieras y legales que hay que resolver

`commercial/legal-content.cjs` conserva los cinco documentos `sandbox-terms-v2`
aceptados como borradores en PR57, incluidos Fullhouse/Fullhouse Premium,
presentación, versión y contenido. `commercial/legal.css`, la huella legal y la
política financiera se conservan. La nota visible de transición no modifica el
contrato ni convierte esos borradores en condiciones comerciales definitivas.

Antes de permitir cobros debe revisarse y aprobarse expresamente lo siguiente:

1. Identificar al responsable real y completar contactos, domicilio, fiscalidad,
   privacidad y condiciones. Aprobar una versión legal que identifique Aldante
   y su relación con el nombre anterior; entonces regenerar la huella, obtener
   consentimiento para esa versión y preparar planes nuevos. No reescribir un
   consentimiento o comando pendiente para que coincida con textos nuevos.
2. Revisar en Stripe Sandbox el nombre y descripción de
   `prod_VmqjeSaj3zZ9iI`, la identidad visible de Checkout/Portal, facturas y avisos.
   La evidencia anterior se refiere a Fullhouse; esta PR no consulta ni modifica
   su estado actual. Cualquier cambio necesita autorización independiente y una
   comprobación acotada del resultado antes del ensayo financiero.
3. Conservar el precio `price_1UlH2DJZxBh02Pkh8B1zKm9x`: 9900 unidades menores,
   MXN, mensual e inclusivo según la aceptación anterior. Renombrar el producto
   no autoriza crear precios, cambiar importes, impuestos, Portal o métodos.
   El nombre público no sustituye la identidad fiscal ni autoriza modificar un
   descriptor financiero sin revisión específica.
4. Revisar el nombre visible y remitente en Firebase Authentication para Aldante
   mediante las opciones que realmente admita la consola. Se conservan proveedor
   integrado, español, dominios y controlador nativo
   `https://fullhouse-staging.firebaseapp.com/__/auth/action`. Las vistas previas
   actualizadas no acreditan envío o recepción de correos bajo el nuevo nombre.

Ni las aceptaciones de PR54/57 ni esta transición constituyen aprobación jurídica
o aceptación integrada de Stripe/Firebase para Aldante.

## Planes, base cerrada y siguiente acción FIN-1/FIN-2

Se conserva la observación cerrada `remotev1-00014-vog` y la release
`ad46e1745248ec5712b36182b1f84e4e852b4a5ab246ac520960e46336ffbe15`.
No se cambian proveedores de releases ni precondiciones históricas para hacerlos
coincidir con bytes nuevos. Los defaults financieros, de datos y del cliente
habitual permanecen cerrados; no se abren admisiones.

Aunque el backend y la huella legal no cambien, los bytes del cliente y las
fuentes/commit de los planes sí cambian. Los planes y autorizaciones anteriores
no autorizan esta versión. No se recalculan ni sustituyen planes históricos.

**Siguiente acción:** el propietario revisa esta PR y las diferencias legales y
de identidad anteriores. Después se reutiliza el bloque A de
[la guía FIN-1/FIN-2](COMMERCIAL_FINANCIAL_STAGING.md#procedimiento-único-del-propietario)
para completar responsable/contactos/textos y preparar configuración privada y
planes nuevos desde la versión aprobada. Los bloques B/C conservan sus
autorizaciones independientes para secretos, IAM, recursos, cada despliegue,
Hosting, admisiones y pagos de prueba. No se repiten auditorías históricas o
ensayos remotos de componentes intactos. Se utilizarán únicamente las dos cuentas
sintéticas nuevas FIN-1/FIN-2, sin reutilizar las cuentas históricas protegidas.

Tras fusionar PR58, la etapa vigente es la [preparación del bloque A sin
reloj](COMMERCIAL_FINANCIAL_BLOCK_A.md): decisiones del responsable, separación
Sandbox/live y propuesta de los cinco textos. No se han aprobado esos textos,
iniciado la ventana de 48 horas, creado FIN-1/FIN-2 o generado planes nuevos.

## Verificación local

Pruebas de Codex en Linux con Node 24.22.1, usando datos sintéticos y conexiones
solo a loopback. No son una nueva aceptación del propietario o del proveedor.

| Comprobación | Resultado y alcance |
| --- | --- |
| `check`, `check:auth`, `check:remote-client`, `check:billing` | Aprobados; TypeScript y JavaScript público sincronizados |
| Node focalizado final | 263/263, incluidos los cuatro casos del inspector de Staging; cero fallos, cancelaciones, omisiones o TODO en esta selección |
| Chromium comercial, 1280/1440/1920/390 px | Aprobado: presentación, acceso y verificación simulados, bienvenida, nueve áreas de guía, formularios y cierre protegido, cinco paletas en superficies completas/neutras, cambio de cuenta, recuperación de acceso, movimientos reducidos y Planner local; sin errores JS, desbordamientos horizontales o solicitudes externas |
| Chromium financiero simulado, 1440 y 390 px | Aprobado: acceso, modal y nota de transición, documentos, consentimiento, respuesta perdida/mismo ID, Checkout recuperado, Premium solo tras servidor, cancelación/reactivación, cinco paletas, aislamiento, logout y `fullhouse-v01` conservado; cero solicitudes externas |
| Compilación habitual de Staging | Inspector con configuración pública sintética, 13 archivos, sin adaptador remoto, configuración privada o recursos de laboratorio |
| Diferencias protegidas frente a main | Sin cambios en backend, contratos, reglas, configuraciones de cierre, Auth SDK, locks, textos legales o planes históricos |

Los primeros recorridos encontraron dos selectores antiguos: el de Preferencias
no abría la sección plegada y el de respuesta perdida coincidía con el mensaje
general y con el del modal. Se ajustó la navegación de pruebas a las secciones
existentes y se seleccionó el mensaje general por su rol, sin omitir afirmaciones
o cambiar protecciones de producto.

La etiqueta más corta «Conocer Aldante» permitía poner los botones del inicio en
una misma fila en móvil, reduciendo el encabezado 48 px. La guarda existente
minimizaba entonces la guía para no cubrir controles. Se reprodujo comparando
la misma pantalla de main y de la rama en 390×844; no se atribuyó al navegador.
«Conocer mejor Aldante» conserva la distribución anterior sin cambiar CSS,
algoritmo de colocación, guardas o funcionalidades. La comparación local posterior
verificó la guía abierta en main y en Aldante, sin errores JS o peticiones externas.
El recorrido comercial final pasó después en los cuatro anchos, incluida la guía
completa de nueve áreas a390px. No se omite el caso ni se relaja su guarda.

Registros locales: `/tmp/aldante-identity-node-final.log`,
`/tmp/aldante-identity-build-final.log`,
`/tmp/aldante-identity-onboarding-final-accepted.log` y
`/tmp/aldante-identity-financial-browser-final.log`.
Capturas sintéticas: `/workspace/artifacts/aldante-identity/onboarding/`.

Comandos reproducibles, sin servicios reales:

```sh
npm run check
npm run check:auth
npm run check:remote-client
npm run check:billing
node --test tests/commercial-onboarding.test.cjs tests/auth-unit.test.cjs tests/auth-planner.test.cjs tests/history-report.test.cjs tests/financial-fluency.test.cjs tests/financial-experience.test.cjs tests/regression.test.cjs tests/commercial-auth-email.test.cjs
node tests/browser/commercial-onboarding.cjs
node tests/browser/financial-staging.cjs
```

No se repitieron emuladores, suite general o ensayos remotos de infraestructura,
datos o pagos intactos. No Windows/Chrome, Firefox, WebKit o teléfonos físicos
probados en esta entrega; 390 px es un tamaño de Chromium. Se conservan como
evidencia histórica las aceptaciones del propietario y los seis TODO, sin
declarar resuelto BUG05. Sin solicitudes autenticadas, cambios externos,
activaciones, despliegues, pagos o merge.
