# Aldante · identidad privada y manifiesto cerrado

El propietario confirmó la identidad de A y B. Continuar con el [cierre de identidad y pruebas de servicio](COMMERCIAL_ALDANTE_PRIVATE_HANDOFF.md).

El propietario confirmó dos UIDs distintos en Auth de `aldante-data`, creados administrativamente. A corresponde a su identidad Google aún sin vincular y B al otro proveedor, Email/Password. Conservó los seis endpoints observados en privado y no encontró un manifiesto comercial cerrado. La herramienta acepta únicamente esos dos UIDs preparados y mantiene el registro público deshabilitado. Los expedientes y datos personales quedan fuera de Git.

## 1 · preparar en Cloud Shell, usar en el navegador del propietario

Usar Node 24.22.1, el commit revisado y una ficha privada en modo 0600. Incluir exactamente `firebase` (`apiKey`, `appId`, `authDomain`, `projectId` de la App Web de Datos), `origin` exacto previamente autorizado, `siteKey` pública Enterprise y los dos UIDs en `uidA` y `uidB`. Comprobar en consola que ese dominio ya está permitido para Firebase Auth y para la clave Enterprise. Usar `http://localhost:PORT` solo si está autorizado para ambas integraciones. No añadir dominios ni cambiar restricciones como parte de esta preparación. Si no hay origen disponible, queda pendiente una autorización separada.

```bash
(
  set -euo pipefail
  umask 077
  test "$(node -v)" = v24.22.1
  cd "$(git rev-parse --show-toplevel)"
  test "$(git rev-parse HEAD)" = "${ALDANTE03_EXPECTED_COMMIT:?}"
  private=$(realpath -e -- "${ALDANTE_PRIVATE:?}")
  case "$private/" in "$(pwd -P)/"*) exit 2 ;; esac
  out=$(mktemp -d "$private/aldante-private-link.XXXXXX")
  node scripts/build-aldante-private-link.cjs "${PRIVATE_LINK_CONFIG:?}" "$out/site"
  (cd "$out/site"; sha256sum index.html link.js > SHA256SUMS; zip -q "$out/private-link.zip" index.html link.js SHA256SUMS)
  printf 'Artefacto privado %s\n' "$out/private-link.zip"
)
```

Transferir el ZIP por una vía privada al equipo del propietario. Contiene UIDs técnicos y configuración pública de Firebase. Evitar subirlo a Hosting público. Para un origen loopback ya permitido, extraer el ZIP y ejecutar en el equipo local, dentro del directorio extraído:

```bash
python3 -m http.server "${APPROVED_LOCAL_PORT:?}" --bind 127.0.0.1
```

En Windows con el lanzador Python, el comando equivalente es `py -m http.server PUERTO_APROBADO --bind 127.0.0.1`. Abrir el origen literal incluido en la ficha. Cerrar el servidor y retirar la copia temporal del equipo tras la aceptación del propietario. Para un origen HTTPS existente, servir únicamente mediante una vía privada ya aprobada. No desplegar la herramienta para descubrir si el dominio funciona.

### Enlace real, con autorización independiente

1. Antes de pulsar nada, cotejar en consola A y B, registro público deshabilitado y los proveedores y UIDs originales. El enlace necesita una sesión **existente y verificada** de A en Datos. La herramienta usa contraseña existente y requiere email verificado. Si A aún no tiene credencial utilizable, detenerse. La recuperación o configuración oficial de esa credencial sobre el UID existente requiere autorización aparte. No borrar ni recrear el usuario y no usar Google sign-in para establecer la sesión inicial.
2. Acceder con contraseña como A. La herramienta solicita un token de App Check Enterprise y coteja audiencia, emisor, sujeto, proveedor y UID de Firebase. Pulsar **Vincular Google con A** solo tras autorización del enlace. Elegir explícitamente la identidad Google bajo control del propietario en el selector de Google. La herramienta conserva la sesión en memoria, comprueba el mismo UID y verifica que Firebase devuelve el proveedor vinculado. Ante conflicto de credenciales, detenerse. No transferir la identidad ni vincular por coincidencia de correo.
3. Cerrar sesión sin recargar la página y usar **Comprobar acceso con Google**. La opción requiere que esa ejecución haya comprobado primero el vínculo. Después del selector, exige UID de A y `sign_in_provider=google.com`. Ante cuenta distinta, cierra sesión y rechaza la comprobación. El registro público debe permanecer deshabilitado también durante este paso.
4. Cerrar sesión y entrar como B con Email/Password. Verificar su UID independiente y cotejar en consola que sus proveedores siguen intactos y sigue habiendo exactamente dos cuentas. La herramienta comprueba emisión del token App Check. La aceptación de ese token por Storage y User se verifica después, contra el candidato autorizado.
5. Probar revocación y aislamiento en la siguiente fase, con autorización separada para revocar la sesión de prueba. Confirmar que A y B acceden a sus propios datos, que una sesión revocada recibe el rechazo esperado y que la autenticación de B sigue funcionando. Guardar estados y hashes privados, sin correos, tokens, contraseñas ni URLs de acción. [Matriz de aceptación privada](COMMERCIAL_ALDANTE_PRIVATE_ACCEPTANCE.md)

## 2 · ensamblar el manifiesto con hechos comprobados

El constructor queda cerrado y no genera firmas. Preparar `PRIVATE_MANIFEST_FACTS` en modo 0600, con estas claves exactas:

| Campo | Evidencia que aporta el propietario o el operador autorizado |
| --- | --- |
| `financial` | Identidad oficial de Finanzas y su App ID. Origen comercial exacto y catálogo real de Stripe para `individual-mx-v1`, con cuenta, producto y precio `one_time` verificados. El campo `mode:"live"` identifica el catálogo objetivo. Los controles de despliegue, secretos, cobros y admisiones siguen en false. No usar IDs de Sandbox o inventados. |
| `accounts` | Cuentas dedicadas exactas de `storage`, `receiver`, `user`, `webhook`, `worker`, `publisher` cotejadas con el expediente vigente. |
| `secretVersions` | Referencias canónicas y numeradas de `customer`, `checkout`, `read`, `webhook`, `entitlement`. Comprobar metadata de las versiones autorizadas con lectura separada. Si no existen aún, mantener el manifiesto pendiente. No usar valores, alias `latest` ni versiones supuestas. |
| `endpoints` | `receiver`, `worker`, `publisher`: URLs internas `run.app` observadas y exactas de sus roles. |
| `subjects` | `publisher` y `scheduler`: Unique IDs confirmados de las identidades respectivas. |

Aportar también los bytes exactos del manifiesto de artefactos de la release revisada y su SHA-256 fijado, el expediente legal con `review.json` y cinco HTML exactos, y la **clave pública** Ed25519 de proyección. El hash de revisión legal vincula esos bytes. La revisión, publicación y admisión requieren consentimientos propios. No usar el commit raíz como sustituto de la huella de la release aprobada.

```bash
(
  set -euo pipefail
  umask 077
  node scripts/prepare-aldante-closed-manifest.cjs "${PRIVATE_MANIFEST_FACTS:?}" \
    "${PRIVATE_RELEASE_EVIDENCE:?}" "${REVIEWED_RELEASE_SHA256:?}" "${PRIVATE_LEGAL_REVIEW_DIR:?}" \
    "${PRIVATE_PUBLICATION_PUBLIC_KEY:?}" "${NEW_PRIVATE_CLOSED_MANIFEST:?}"
  node scripts/inspect-aldante-individual.cjs --manifest "$NEW_PRIVATE_CLOSED_MANIFEST"
)
```

Si falta cualquier evidencia real, resolver esa fuente antes de generar el archivo. El constructor coteja la huella de la release, valida el contrato, verifica la revisión legal y sus cinco archivos y conserva `fiscalMode: pending`. No consulta Stripe, Secret Manager o Firebase.

## 3 · preparar en paralelo el siguiente tramo

- **Publisher → Receiver.** Reutilizar las URLs observadas y los Unique IDs del expediente. Revisar si la ruta de egress de Publisher de Finanzas llega al Receiver interno de Datos por una red admitida. El ingreso interno de Cloud Run entre proyectos sigue pendiente de acreditación. Verificar el rol `run.invoker` para el Publisher exacto solo sobre Receiver, además de firma, issuer, audiencia y sujeto. Mantener Firebase Auth/App Check separados de OIDC. Si la ruta interna propuesta no se puede acreditar, solicitar aprobación de una arquitectura privada compatible antes de modificar ingress o IAM.
- **Primera compra.** Confirmar catálogo Live objetivo, precio `one_time` de 9900 unidades menores MXN, consentimientos, factura, conciliación y rollback. Mantener el manifiesto cerrado y fiscal pendiente hasta contar con autorización exacta. IVA, CFDI, privacidad, términos y soporte siguen sujetos a aprobación. Mantener tarjeta sin guardado, sin suscripciones ni renovaciones automáticas. [Ruta al primer ingreso](COMMERCIAL_ALDANTE_FIRST_REVENUE.md)
