# Aldante · cierre de FIN-02 y preparación para el lanzamiento

El propietario confirmó posteriormente la retirada operativa de FIN-02. Véase
la [evidencia final](COMMERCIAL_ALDANTE_LIVE_FOUNDATION.md#cierre-histórico-de-fin-02).
Los comandos siguientes se conservan como registro del procedimiento de PR #75.


## Evidencia de FIN-02

El propietario confirmó en Staging el pago Sandbox original de 99 MXN, Premium
en FIN-1 con «Renovación cancelada» y fin el 24 de enero de 2027, el Portal con
la misma suscripción y cancelación, y FIN-2 en Gratis con datos aislados. También
confirmó ambas Functions 7/7 en la release
`c71d86be6cc2a900c9222d2a5bafebcf5ed76e49405d6e641dccbb4d1e7a8776`,
revisiones `billingv1-00005-gac` y `billingwebhookv1-00005-deh`.

En el cierre financiero, el propietario reportó `verified:true`, `closed:true`,
`stateVerifiable:true`, las cuatro banderas financieras en `false`,
`dataControlsChanged:false` y `protectedUnchanged:true`.

- stateHash `8aea0acbaf0d8ca11bacd6ac220f19b6f2d602b0a4f9975a0f3d35a508f9138f`
- protectedHash `4ff587ab0c1bf739b88599fca0a69c405e26707aee43e4bf49ed56b8c8f7cb29`

Codex revisó fuentes y ejecutó comprobaciones locales. La evidencia remota
anterior procede del propietario. El cierre confirma controles financieros,
pero deja por verificar el cierre de datos, la retirada de Hosting temporal,
el desmonte de secretos, el endpoint Sandbox y las asignaciones temporales.
Comprobar el estado y omitir los pasos que ya tengan evidencia suficiente.

## Retirada en tres bloques, cada acción con su autorización

**1. Preservar y conciliar.** Guardar los planes, recibos y resultados actuales.
En Stripe Dashboard **Sandbox**, cotejar sesiones abiertas, factura, pago y
notificaciones pendientes. La suscripción cancelada al fin de su período
puede permanecer activa hasta el 24 de enero. Conservar el registro. Cualquier
expiración de sesión o actuación sobre la suscripción necesita aprobación
propia. Deshabilitar el destino Sandbox tras conciliar sus entregas y comprobar
que queda deshabilitado. No se necesita reabrir finanzas ni efectuar otro pago.

**2. Restaurar superficies de prueba que sigan publicadas.** Ejecutar desde el
checkout operativo y con los artefactos aprobados. Si datos sigue abierto, usar
el comando privado de cierre de datos con su estado actual y consentimiento
propio antes de `--rollback`. Los estados históricos se conservan. La operación
usa el artefacto cerrado aprobado para datos y genera una revisión nueva.

```bash
# Tras aprobar el cierre de datos y sus huellas originales.
FULLHOUSE_AUTHORIZE_PRIVATE_BETA=fullhouse-staging:close \
FULLHOUSE_APPROVED_BETA_PLAN="$FIN_DATA_PLAN_OK" \
FULLHOUSE_APPROVED_BETA_RELEASE="$FIN_DATA_RELEASE_OK" \
FULLHOUSE_APPROVED_BETA_STATE="$FIN_DATA_STATE_OK" \
FULLHOUSE_APPROVED_BETA_COMMAND="$FIN_DATA_CLOSE_OK" \
  node scripts/financial-data-release.cjs --close

# Tras la autorización de rollback, con datos y admisiones cerrados.
FULLHOUSE_AUTHORIZE_PRIVATE_BETA=fullhouse-staging:rollback \
FULLHOUSE_APPROVED_BETA_PLAN="$FIN_DATA_PLAN_OK" \
FULLHOUSE_APPROVED_BETA_RELEASE="$FIN_DATA_CLOSED_RELEASE_OK" \
  node scripts/financial-data-release.cjs --rollback
```

Para ambas Functions financieras usa el **plan cerrado guardado**, del mismo
ensayo, sin montajes de secretos. Verificar primero su checkout y artefacto con
`--verify-saved`. Usar `describe-user` y `describe-webhook` con consentimiento
de lectura para obtener los dos destinos. Después de aprobar cada destino,
despliegue y release por separado:

```bash
fin_closed() {
  local action="$1"
  shift
  FULLHOUSE_AUTHORIZE_FINANCIAL="fullhouse-staging:$action" \
  FULLHOUSE_APPROVED_FINANCIAL_PLAN="$FIN_CLOSED_PLAN_OK" \
    node scripts/financial-staging-ops.cjs "--$action" --saved-plan "$FIN_CLOSED_PLAN" \
    --config "$FIN_CONFIG" --selection "$FIN_SELECTION" "$@"
}
fin_closed describe-user
fin_closed describe-webhook
# Ejecutar cada despliegue solo tras sus aprobaciones, y comprobar 7/7 antes del siguiente.
FULLHOUSE_APPROVED_FINANCIAL_TARGET="$FIN_USER_TARGET_OK" \
FULLHOUSE_APPROVED_FINANCIAL_RELEASE="$FIN_CLOSED_RELEASE_OK" \
FULLHOUSE_AUTHORIZE_SECRET_MOUNTS=none fin_closed deploy-user
FULLHOUSE_APPROVED_FINANCIAL_TARGET="$FIN_HOOK_TARGET_OK" \
FULLHOUSE_APPROVED_FINANCIAL_RELEASE="$FIN_CLOSED_RELEASE_OK" \
FULLHOUSE_AUTHORIZE_SECRET_MOUNTS=none fin_closed deploy-webhook
```

Si sigue publicado el Hosting de ensayo, revisar la compilación habitual y
aprobar solo ese Hosting antes de restaurar. Desde su checkout y con el
artefacto habitual ya verificado:

```bash
firebase deploy --only hosting --project fullhouse-staging --config firebase.staging.json
curl --fail --silent --show-error https://fullhouse-staging.web.app/index.html -o "$FIN_PRIVATE/hosting-restored.html"
cmp "$FIN_PRIVATE/hosting-restored.html" dist-staging/index.html
```

Confirmar además el retiro de las páginas del ensayo y conservar los recibos.
Un resultado incierto en cualquiera de los despliegues obliga a inspeccionar
el destino con su identidad original antes de actuar otra vez.

**3. Retirar acceso temporal.** Tras verificar ambos runtimes sin montajes y
conciliar Sandbox, revocar las claves del ensayo en su Dashboard. Deshabilitar
solo las versiones y retirar solo los bindings de FIN-02 que consten en el
inventario autorizado. Los parámetros siguientes representan valores exactos
observados. Si el binding tenía condición, usar la condición original en
lugar de `None`. No retirar accesos compartidos por inferencia.

```bash
gcloud secrets versions disable "$FIN_VERSION" --secret="$FIN_SECRET" --project=fullhouse-staging
gcloud secrets remove-iam-policy-binding "$FIN_SECRET" --project=fullhouse-staging \
  --member="$FIN_TEMP_MEMBER" --role="$FIN_TEMP_ROLE" --condition=None
gcloud projects remove-iam-policy-binding fullhouse-staging \
  --member="$FIN_TEMP_MEMBER" --role="$FIN_TEMP_ROLE" --condition=None
```

Comprobar por lectura versiones deshabilitadas y bindings ausentes. Si se decide
retirar el invocador público temporal, requiere autorización propia y se verifica
después como acceso cerrado, por separado del 7/7 previo. Conservar recursos,
usuarios, recibos y versiones deshabilitadas.

## Preparación comercial y criterios de salida

Ejecutar `node tools/aldante-launch-readiness.cjs` desde el checkout revisado.
Opcionalmente suministrar `--evidence RUTA_PRIVADA` con un objeto de claves de
checklist y SHA-256 de la evidencia privada. Sirve para ordenar una revisión.
Incluso con todas las referencias, el resultado no habilita Live ni certifica
aprobaciones. El runtime actual exige Sandbox, separa USER de RECONCILE, exige
claves de prueba y rechaza objetos y eventos Live. La activación de la cuenta
Stripe comunicada por el propietario no cambia esos requisitos del software.

| Bloque | Evidencia indispensable y decisión del propietario |
| --- | --- |
| Privacidad y publicación | Identidad legal, domicilio, contactos y textos comerciales exactos. Aprobar versiones finales y publicaciones separadamente. Probar ARCO, limitación, cambios del aviso, retención, baja, atención y registro privado. |
| Fiscal y oferta | Confirmar clasificación de la actividad y tratamiento fiscal con asesoría. Decidir precio final e impuestos, CFDI/facturación y reembolsos, atención y alcance de la oferta. Reconciliar catálogo, descriptores, marca y soporte en Stripe Live. |
| Renovación | La revisión anterior recoge el mínimo de cinco días naturales del artículo 76 Bis según las fuentes del propietario. La política interna apunta a siete. Aprobar zona aplicable y calendario, canal y prueba de recepción. Registrar vencimiento, envío, entrega o fallo y reconciliar antes de cualquier renovación. Aprobar qué hacer si no se acredita aviso a tiempo. Un evento Stripe o un registro interno no acredita entrega. |
| Cancelación | Portal al fin del período pagado probado en Sandbox. Evaluar por separado el mecanismo de cancelación inmediata, fecha efectiva, acceso, reembolso o prorrateo, confirmación y soporte. Aprobar la política y probar ambos caminos antes de cobrar. |
| Infraestructura Live | Diseñar un perfil aislado con proyecto/origen, cuenta, producto/precio, Portal, API/eventos y runtimes propios. Validar claves y objetos Live exclusivamente en esa ruta. Preparar gestión de secretos, IAM, Auth/App Check, inventario y límites. Mantener tres autorizaciones independientes para configuración, despliegue y apertura. |
| Aceptación y operación | Revisar costo, métricas, avisos fallidos, incidentes, conciliación idempotente, soporte y cierre. Autorizar aceptación Live y primera admisión/cobro con su propio alcance. Las evidencias de Sandbox acreditan el recorrido de prueba, no los permisos, garantías o entrega Live. |

El 1 de enero es una fecha objetivo sujeta a esos bloqueos. El cambio de esta PR
mantiene los defaults cerrados y no modifica el runtime ni textos aprobados.
Las fuentes jurídicas previas consultadas por el propietario y sus límites
están en [la revisión del bloque A](COMMERCIAL_FINANCIAL_BLOCK_A.md).
