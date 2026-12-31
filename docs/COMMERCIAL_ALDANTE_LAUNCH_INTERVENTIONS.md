# Bootstrap 03 · próximas intervenciones para el lanzamiento

La [preparación ejecutable del candidato](COMMERCIAL_ALDANTE_LAUNCH_CANDIDATE.md) agrupa las siguientes lecturas, planes de sonda y decisiones de conectividad.

## Evidencia consolidada del propietario

- Seis servicios activos, cerrados y con procedencia verificada. Siguen pendientes la atestación firmada, los campos ausentes de Cloud Build, los permisos efectivos de invocación y las seis respuestas exactas `503 LIVE_CLOSED`.
- Tres buckets revisados con UBLA y prevención pública `enforced`. Protección del bucket administrado de Datos completada en metageneración 4, con IAM conservado.
- Auth devolvió 404 aun con proyecto de cuota explícito, tanto por ID como por número. El resultado deja pendiente confirmar el estado de configuración con la consola y una lectura sobre el recurso correcto.
- App Check devolvió 200 y TTL 3600 s, sin `siteKey` en la respuesta. Esto acredita la lectura de configuración. Quedan pendientes el cotejo de la clave pública, la obtención de un token real y enforcement.
- Sin Cloud Run Jobs existentes. Compute Engine deshabilitado en ambos proyectos. Dos bases Firestore con protección contra eliminación, PITR deshabilitado y cero backups programados.

Custodiar `bootstrap03-launch-readback.QPyQxg`, `bootstrap03-launch-diagnosis.G23ZDj` y `bootstrap03-launch-quota-check.ls9FfY`. Las observaciones proceden del propietario. Reutilizar los expedientes y evitar reconstruir o redeplegar las seis Functions.

## Sonda interna · dos Jobs de una tarea

Priorizar cualquier origen interno ya acreditado con identidad de mínimo privilegio. Con el inventario actual, la propuesta es **un Cloud Run Job efímero por proyecto**, una tarea, cero reintentos y una ejecución manual. Así se evita una VM, NAT permanente o gateway para esta comprobación. Usar Direct VPC egress `all-traffic` y una subred de `us-central1` aprobada con Private Google Access y ruta/DNS compatibles con `run.app`. Verificar elegibilidad interna para Cloud Run desde esa red antes de ejecutar; pertenecer al proyecto por sí solo es insuficiente. Si falta red verificable o Compute API, presentar el delta exacto como una autorización de infraestructura independiente. Presupuestar ejecución, logs, red y cualquier servicio añadido. [Ingress interno](https://cloud.google.com/run/docs/securing/ingress) · [Direct VPC](https://cloud.google.com/run/docs/configuring/vpc-direct-vpc)

Cada Job usa una cuenta dedicada `aldante-closed-probe` de su propio proyecto, sin claves. Limitar `roles/run.invoker` a 2 servicios de Datos o 4 de Finanzas, respectivamente. La cuenta del Job no necesita permisos de despliegue, Auth, Firestore, secretos ni pagos. El operador de ejecución y el desplegador conservan sus propios permisos y su `actAs` se revisa separadamente. Revisar herencia, deny, identidad de agente de servicio y permisos de red si hay Shared VPC. Autorizar por separado aprovisionamiento, IAM, creación del Job, ejecución y posterior retirada de vínculos y Job.

Preparar una ficha privada con `targets.json`: un objeto de roles a URLs HTTPS `run.app` exactas de los servicios observados. Para Datos incluir `storage` y `receiver`; para Finanzas `user`, `webhook`, `worker`, `publisher`. Guardar también revisión activa, Unique ID de la cuenta de sonda, red, subred e imagen Python por digest aprobados. No usar una imagen flotante ni hacer un build nuevo. Verificar previamente que la imagen elegida ya está accesible para Cloud Run y contiene Python 3. El script solo emite el rol, HTTP y resultado sanitizado. El ID token usa la audiencia exacta de cada URL y nunca se imprime.

**Comandos para después de aprovisionamiento e IAM autorizados.** Ejecutar una vez por proyecto, con las URLs aprobadas y la subred existente. El primer comando crea el Job sin ejecutarlo. Solicitar una autorización de invocación distinta antes del segundo. Acreditar el control de revisión antes y después con los recibos privados.

```bash
(
  set -euo pipefail
  set +x
  project=${APPROVED_PROBE_PROJECT:?}
  case "$project" in aldante-data|aldante-finance) ;; *) exit 2 ;; esac
  image=${APPROVED_PYTHON_IMAGE:?}
  [[ $image =~ @sha256:[a-f0-9]{64}$ ]]
  principal="aldante-closed-probe@$project.iam.gserviceaccount.com"
  targets=$(jq -ce . "${APPROVED_PROBE_TARGETS:?}")
  test "$(sha256sum "$APPROVED_PROBE_TARGETS" | cut -d' ' -f1)" = "${APPROVED_PROBE_TARGETS_SHA:?}"
  probe=$(cat scripts/aldante-closed-probe.py)
  [[ "$probe$targets" != *'~'* ]]
  gcloud run jobs create aldante-closed-probe --project="$project" --region=us-central1 \
    --image="$image" --service-account="$principal" --network="${APPROVED_PROBE_NETWORK:?}" \
    --subnet="${APPROVED_PROBE_SUBNET:?}" --vpc-egress=all-traffic --tasks=1 --max-retries=0 \
    --task-timeout=180s --cpu=1 --memory=256Mi --command=python3 --args="^~^-c~$probe" \
    --set-env-vars="^~^ALDANTE_PROBE_PROJECT=$project~ALDANTE_PROBE_PRINCIPAL=$principal~ALDANTE_PROBE_TARGETS=$targets"
)
```

```bash
gcloud run jobs execute aldante-closed-probe --project="${APPROVED_PROBE_PROJECT:?}" --region=us-central1 --wait
```

Si se pierde el acuse, listar las ejecuciones ya existentes y consultar su estado y logs. No reenviar. Solo aprobar cada fila si HTTP es 503, el JSON es exactamente `{"error":"LIVE_CLOSED"}` y la revisión esperada atendió la solicitud. 401/403, timeout o un 503 del perímetro quedan pendientes. [Procedimiento de revisión e invocación existente](COMMERCIAL_ALDANTE_CLOSED_ACCEPTANCE.md#2--inventario-de-la-vía-interna-y-prueba-de-cierre)

## Firestore · propuesta para aprobar por base

Propuesta inicial: **PITR hasta 7 días y un backup diario con retención de 7 días en Finanzas**, y la misma cobertura en Datos si cabe en el presupuesto. Si hay que escalonar, priorizar PITR para Datos y PITR más backup diario para Finanzas, con un plazo explícito para cerrar la cobertura de Datos antes de admitir clientes. Delete protection permanece habilitado. La retención de backups de infraestructura se separa de la retención de actividades, archivos y requisitos de borrado.

Estimar por proyecto **almacenamiento PITR + volumen medio de backups durante retención + restauración de prueba** a tarifa de `us-central1`, más Firestore normal, medios, logs, Cloud Run y red. Medir bytes actuales y crecimiento antes de aprobar. Contrastarlo con 300 MXN Datos y 200 MXN Finanzas mensuales y alertas 50/80/100 %. Las alertas no son topes. No asignar un coste fijo sin tamaños y precios revisados. [Precios Firestore](https://cloud.google.com/firestore/pricing)

Ejemplo solo para aplicar a una base con autorización de protección. Confirmar antes proyecto, ausencia de schedule, región, coste y permisos. Una restauración requiere autorización y destino nuevo independientes. Usar la ruta de backup exacta del proveedor y verificar en solo lectura documentos sintéticos, revisiones, recibos, reglas y aislamiento antes de considerar probado el RPO/RTO. No sustituir `(default)` ni conectar el runtime a la copia de prueba.

```bash
project=${APPROVED_RECOVERY_PROJECT:?}
case "$project" in aldante-data|aldante-finance) ;; *) exit 2 ;; esac
gcloud firestore databases update --project="$project" --database='(default)' --enable-pitr
gcloud firestore backups schedules create --project="$project" --database='(default)' --recurrence=daily --retention=7d
gcloud firestore databases describe --project="$project" --database='(default)' --format=json
gcloud firestore backups schedules list --project="$project" --database='(default)' --format=json
```

```bash
gcloud firestore databases restore --project="${APPROVED_RECOVERY_PROJECT:?}" \
  --source-backup="${APPROVED_SOURCE_BACKUP:?}" --destination-database="${APPROVED_ISOLATED_DATABASE:?}"
```

Separar la aceptación PITR de la prueba de backup. Cuando haya ventana suficiente, probar recuperación a un instante elegido con la modalidad soportada por el proyecto y un destino aislado aprobado. Medir el tiempo y comprobar la cobertura en vez de inferirlos de la configuración.

## Auth, App Check y conectividad

- **Auth:** cotejar en la consola del proyecto de Datos la inicialización del producto y el endpoint administrativo documentado para la API y el nivel contratado. Un 404 por dos identificadores no prueba por sí solo que los proveedores estén apagados. Agrupar, tras autorización, Google, Email/Password, dominios HTTPS, verificación y recuperación, protección de enumeración y política de contraseña. Mantener la admisión cerrada y probar que un registro Auth directo no accede al Planner sin admisión. Finanzas verifica identidad de Datos, incluidas revocación y audiencia, sin duplicar credenciales.
- **App Check:** cotejar en la consola la Web App exacta y la clave pública de sitio reCAPTCHA Enterprise. Revisar restricciones por dominio/API, confirmar el intercambio de un token con TTL esperado y probar token ausente, inválido o de otra app con Auth válido. Observar métricas antes de autorizar enforcement.
- **Navegador y Stripe:** un navegador público y los webhooks de Stripe requieren un punto de entrada externo aprobado. Comparar un balanceador HTTPS externo con serverless NEG y servicios seleccionados en `internal-and-cloud-load-balancing` frente a una fachada HTTPS pública mínima con Auth/App Check para navegador y firma Stripe para webhook. Confirmar compatibilidad de cada destino Gen2 y coste fijo del balanceador antes de elegir. Los seis servicios actuales siguen internos. Cotejar origen/CORS, cuerpo bruto y firma Stripe, repetición idempotente, límites, 503 cerrado y rechazo de rutas no previstas antes de activar cualquier ruta externa. La configuración, el despliegue y la apertura son autorizaciones distintas.

## Primer ingreso · compra individual

La oferta ya propuesta es una compra de 99 MXN con impuestos incluidos por un mes civil, sujeta a validación fiscal y publicación legal. Usar el contrato de compra individual con precio `one_time`, Checkout `payment`, consentimiento vigente, factura cuando corresponda y conciliación canónica. No guardar tarjeta ni crear suscripciones, schedules o cargos futuros. Mantener bloqueada la recurrencia de forma efectiva. [Contrato de compra individual](COMMERCIAL_ALDANTE_INDIVIDUAL_PAYMENTS.md)

En paralelo a la sonda y recuperación, cerrar IVA/CFDI, oferta, privacidad, soporte y publicación exacta. Después autorizar conectividad, credenciales restringidas, runtime, webhook firmado y una aceptación privada controlada con cuentas sintéticas. Acreditar aislamiento, conciliación idempotente, Premium por un período, ausencia de cobros futuros, vuelta a Gratis con datos conservados, seguimiento de alertas y cierre de emergencia. La primera admisión y el primer cobro real requieren autorización expresa y separada. Automatización fiscal adicional, UX, informes y recurrencia quedan para etapas posteriores.
