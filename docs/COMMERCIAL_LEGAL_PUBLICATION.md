# Aldante · datos privados y autorización de publicación legal

Base histórica de la barrera: main `1f5a220`, PR59 fusionada. Continuación desde
PR61 fusionada en `e5b374324f98ee5bbbc49b5dec9569b3e1f67117`: **v3 no está activa**,
`commercial/legal-content.cjs` y sus cinco documentos v2 permanecen intactos.
No hay datos del responsable, configuración FIN, ventana, cuentas, planes o
aprobaciones nuevas generados por Codex.

La [revisión de los cinco textos v3](legal-v3/README.md) incorpora ahora el buzón
confirmado por el propietario y una declaración fiscal propuesta para Sandbox.
El generador aislado `commercial/legal-content-v3.cjs` lee esos cinco Markdown
para revisión privada; finanzas/Hosting solo lo seleccionan por la ruta explícita
autorizada, nunca por defecto. V2 sigue
siendo el generador histórico. No se activó v3 ni se aprobó contenido.
El nombre legal y domicilio exactos siguen pendientes por el procedimiento privado.

## Separación y barrera implementadas

| Ámbito | Contenido y tratamiento |
| --- | --- |
| Git | Código, propuestas sin aprobar y documentación; nunca los datos completos de una persona, identificación, documentos fiscales, banco o credenciales |
| `billing/legal-public-data.local.json` | Ficha privada de preparación, con **solo** los cinco valores que podrían publicarse. No contiene fechas FIN, UID, secretos o KYC. Se rechazan campos adicionales |
| `dist-legal-review-NUEVA/` | Revisión privada ignorada por Git: cinco vistas HTML y `review.private.json` con la proyección pública explícita. No es Hosting ni una autorización; no subir esta carpeta a ningún sitio |
| `billing/legal-publication-approval.local.json` | Autorización de contenido introducida por el propietario después de revisar la ficha y los cinco HTML; ligada a versión/proyecto/propósito y huella exacta |
| Candidato Hosting | Solo páginas derivadas de la versión activa y de los mismos datos/textos aprobados; no se copia la ficha privada, revisión o autorización a Hosting |
| Stripe KYC | Identificación, nacimiento, información bancaria y documentación exigida por Stripe se entregan directamente al proveedor por su canal oficial; no a estas herramientas, al chat o a Git |

El validador rechaza vacíos, texto pendiente, marcadores, contactos de ejemplo,
campos desconocidos, controles invisibles, credenciales y Unicode mal formado.
No corrige, recorta o normaliza silenciosamente los valores aprobados. Verifica
estructura, no la identidad, veracidad, funcionamiento del buzón o cumplimiento.

La aprobación vincula proyecto fullhouse-staging, versión sandbox-terms-v3,
huella de los cinco campos públicos, huella del material legal y SHA-256/tamaño
de cada uno de los cinco HTML. Modificar texto, dato, CSS incrustada, bytes o
versión requiere otra revisión/aprobación. Un booleano true no es suficiente.

El constructor financiero comprueba la barrera **antes de escribir Hosting**,
exige coherencia con el material/huella del plan y no sobrescribe una carpeta
anterior. Verifica otra vez los archivos escritos y registra la revisión en el
manifiesto privado de Hosting. La comprobación de bytes detecta modificaciones,
recursos extra en rutas legales, enlaces simbólicos y UTF-8 inválido.

La ruta/CLI histórica sigue rechazando nuevo Hosting legal, incluida salida v2.
La [integración financiera v3 explícita](COMMERCIAL_FINANCIAL_LEGAL_V3.md) permite
prepararlo únicamente tras contenido exacto, protocolo y adopción técnica y otra
autorización de publicación ligada al candidato/plan. El despliegue exige un
consentimiento adicional sobre el artefacto. No cambia el generador activo v2,
la revisión privada, el Hosting habitual o Pages, ni abre servicios por defecto.

## Procedimiento privado del propietario

La presentación visual posterior a PR64 fue considerada satisfactoria por el
propietario; diseño cerrado sin aprobación jurídica o financiera. El
[diagnóstico de integración FIN](COMMERCIAL_FINANCIAL_LEGAL_V3.md) comprueba
requisitos sin leer privados por defecto. No abre el constructor Hosting.
Las vistas y hashes de PR64 no cambian por esta integración técnica; cotejar la
revisión conservada antes de generar otra innecesariamente.

**Solo preparación y revisión local privada, sin publicación.** No se necesita
configuración FIN, reloj o servicios para estas comprobaciones. No enviar valores
personales por Git o chat. Este documento no autoriza abrir la ventana financiera.

1. En un equipo controlado, editar un archivo UTF-8 privado. En Cloud Shell se
   puede usar `umask 077`, editar con el editor local y aplicar `chmod 600`.
   En Windows hay que limitar las ACL al propietario: la herramienta no valida
   permisos POSIX allí y no certifica las ACL del dispositivo.
   `git check-ignore billing/legal-public-data.local.json` debe reconocerlo.
   Si el archivo ya existe, conservarlo y editarlo privadamente; **no ejecutar
   el comando de creación**. Si todavía no existe, esta creación exclusiva deja
   nombre/domicilio vacíos y añade solo el buzón confirmado y la declaración
   propuesta de Términos. No sobrescribe nada ni crea aprobaciones:

   ```sh
   umask 077
   git check-ignore billing/legal-public-data.local.json
   node <<'NODE'
   const fs = require('node:fs');
   const V3 = require('./commercial/legal-content-v3.cjs');
   const data = {
     format: 'aldante-legal-public-data', version: 1,
     project: 'fullhouse-staging', legalVersion: V3.VERSION,
     publicDetails: {
       responsible: '', address: '',
       supportEmail: V3.CONTACT, privacyEmail: V3.CONTACT,
       fiscalDisclosure: V3.fiscalText()
     }
   };
   fs.writeFileSync('billing/legal-public-data.local.json',
     JSON.stringify(data, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
   NODE
   chmod 600 billing/legal-public-data.local.json
   ```

   Completar `responsible` y `address` en un editor privado, por ejemplo
   `nano billing/legal-public-data.local.json`. No se valida una ficha con esos
   campos vacíos ni se aceptan ejemplos para sustituirlos. Revisar la declaración
   propuesta completa: no afirma régimen personal, exenciones o cumplimiento.
   El generador exige coincidencia exacta con el párrafo revisado de Términos
   y con contacto.aldante@gmail.com para ambos canales; otro contacto o texto
   necesita revisión del borrador, no una sustitución silenciosa.
   Los cinco valores se consideran datos propuestos para publicación, aunque cada
   HTML muestre solo los pertinentes: la declaración fiscal está en Términos y el
   correo de privacidad del aviso en su apartado final. No confundir «archivo
   privado» con «dato que nunca se publicará». No añadir RFC, INE, banco o teléfono
   a campos ajenos para esquivar la lista permitida.

2. Ejecutar solo la comprobación estructural, que no muestra los valores:

   ```sh
   node scripts/legal-publication-review.cjs --check billing/legal-public-data.local.json
   ```

   Informa `textsCompatible:true`, `publicationAuthorized:false` e
   `identityVerified:false`; no imprime valores. Su hash sigue siendo privado.
   No crea un archivo, aprobación o plan. Sin argumentos, la herramienta es inerte.

3. **Cuando el propietario haya completado y revisado la ficha:** generar solo
   las cinco vistas privadas en una carpeta nueva. El generador v3 está aislado;
   este paso no lo selecciona para publicación ni marca `approved:true`.

   ```sh
   node scripts/legal-publication-review.cjs --review billing/legal-public-data.local.json --out dist-legal-review-NUEVA
   ```

   Abrir directamente `dist-legal-review-NUEVA/terms/index.html` y navegar por los
   cinco documentos sin servidor o conexión. Si se revisan en otro equipo,
   transferir la carpeta solo privadamente, nunca como adjunto de una PR/chat.
   No hay enlaces a servicios o recursos remotos. El informe mantiene
   `publicationAuthorized:false`. Leer los cinco HTML y revisar en el informe
   cada dato público. No reutilizar una carpeta o revisión anterior distinta.
   Dentro del repositorio solo se admite `dist-legal-review*` como destino de
   revisión: se rechazan las carpetas de Hosting aunque estén ignoradas por Git.

4. **Solo tras esa revisión:** el propietario escribe privadamente la aprobación
   con la huella completa del informe. La herramienta nunca genera esa aprobación.
   Este ejemplo vacío **no autoriza nada**:

   ```json
   {
     "format": "aldante-legal-publication-approval",
     "version": 1,
     "project": "fullhouse-staging",
     "legalVersion": "sandbox-terms-v3",
     "purpose": "publish-legal-documents-only",
     "approvedReviewHash": ""
   }
   ```

   Guardar como `billing/legal-publication-approval.local.json`, permiso 600.
   Si ya existe una aprobación, conservarla y usar un archivo privado nuevo,
   adaptando la opción `--approval`; no sobrescribir evidencias anteriores.
   Las huellas y el informe con datos siguen privados. Esta aprobación de contenido
   no firma jurídicamente un contrato, no identifica al autor del archivo ni
   autoriza recursos, publicación, plan, ventana, admisión o pagos.

   Se puede comprobar después la aprobación manual contra los archivos actuales,
   sus datos, los textos Markdown y el CSS, sin activar v3:

   ```sh
   node scripts/legal-publication-review.cjs --verify-review dist-legal-review-NUEVA --approval billing/legal-publication-approval.local.json
   ```

   Resultado esperado solo si todo coincide: `private-review-approval-matches`,
   `contentApprovalMatches:true`, **`publicationAuthorized:false` y
   `deploymentAuthorized:false`**. No crea ni modifica una aprobación.
   Campos/versiones/hashes/archivos alterados, archivos extra o enlaces simbólicos
   detienen la comprobación. Un cambio posterior de textos, datos o cabeceras para
   publicación necesitará revisar y aprobar nuevamente sus cinco HTML exactos.

5. **No ejecutar ahora.** La futura selección del generador de publicación requiere
   otra revisión y autorización; no sobrescribir el generador v2 ni cambiar su
   `VERSION`. Cuando se autoricen FIN y el candidato futuro, la configuración financiera
   utilizará exactamente esos cinco campos y el material aprobado. La barrera
   no los importa automáticamente. Antes de un despliegue de Hosting que tenga
   autorización independiente, comprobar otra vez los bytes del candidato:

   ```sh
   node scripts/legal-publication-review.cjs --verify-site CARPETA_HOSTING_NUEVA --manifest RUTA_MANIFIESTO_PRIVADO --approval billing/legal-publication-approval.local.json
   ```

   Cualquier discrepancia obliga a detenerse. La comprobación devuelve
   `deploymentAuthorized:false`: no ejecuta Firebase ni sustituye el consentimiento
   de despliegue. Ninguno de estos comandos inicia la ventana de 48 horas o crea FIN-1/FIN-2.

## Regenerar la revisión tras los ajustes de presentación

La continuación posterior a PR63 cambia los cinco HTML y sus hashes. Términos sigue
empezando por Aldante y el ensayo. Privacidad empieza por el usuario, datos y
finalidades, y termina con «Información del responsable»: nombre legal completo,
domicilio y correo de privacidad una sola vez. El índice y las instrucciones de
derechos enlazan a ese apartado. Los demás documentos conservan sus datos de
identificación sin duplicar los contactos y la declaración fiscal ya incluidos en
el texto. No se eliminan requisitos ni se declaran cumplidos los pendientes.
Los índices mantienen una sola numeración y la corrección de puntos del domicilio.
No se cambian ni normalizan los valores originales de la ficha.

**Después de integrar estos cambios**, conservar la revisión anterior y sus evidencias.
Con la misma ficha privada, el propietario puede comprobarla y elegir otra carpeta
nueva; estos comandos no generan aprobaciones ni publican:

```sh
node scripts/legal-publication-review.cjs --check billing/legal-public-data.local.json
node scripts/legal-publication-review.cjs --review billing/legal-public-data.local.json --out dist-legal-review-PRIVACIDAD
```

Revisar los cinco archivos empezando por `terms/index.html` en esa carpeta: apertura
de Términos y Privacidad, datos finales y contacto único, índice y enlace de derechos
a «Información del responsable», y puntuación del domicilio. No reutilizar un hash o aprobación anterior;
cualquier aprobación posterior debe corresponder a los cinco HTML nuevos exactos.
El bloqueo de publicación permanece aun si una aprobación manual llega a coincidir.

No se ejecutaron estos comandos con datos reales ni se modificaron carpetas privadas.
Las regresiones actuales de Codex fueron35/35 en Node22/24 y86 comprobaciones Chromium
sintéticas a1280/390px, con respuestas en memoria y sin conexiones externas.
La limitación anterior de `file://` (`ERR_BLOCKED_BY_ADMINISTRATOR`) se conserva;
no se repite ese intento ni se presenta la nueva apertura directa como probada.

## Fuentes comunicadas por el propietario y límites de acceso

El propietario informó haber consultado las fuentes oficiales siguientes.
Los intentos anteriores de Codex en PR60 devolvieron **HTTP 403** para las tres:
no se obtuvo su contenido ni se atribuye a Codex una verificación independiente.
Fechas y anticipación mínima proceden de la evidencia comunicada; los puntos
siguientes se incorporan como matriz de revisión, sin transcripción literal,
dictamen de cumplimiento o aprobación de documentos.

- [LFPC, reforma del artículo 76 Bis VIII/IX, 12 dic 2025](https://www.diputados.gob.mx/LeyesBiblio/ref/lfpc/LFPC_ref33_12dic25.pdf).
- [LFPDPPP, artículo 15; última reforma indicada 14 nov 2025](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf).
- [Información requerida por Stripe México](https://support.stripe.com/questions/required-information-to-open-your-stripe-account-in-mexico?locale=es-419).

## Privacidad y suscripciones: revisión que v3 debe completar

Para el aviso, la revisión del artículo 15 debe cubrir identidad/domicilio del
responsable; datos tratados e identificación de los sensibles; finalidades y
aquellas que requieran consentimiento; medios para limitar uso/divulgación;
medios/procedimiento ARCO; y procedimiento/canal para cambios del aviso.
Completar también, conforme al régimen aplicable, revocación, encargados y
transferencias, conservación y eliminación. No presentar esta lista como un
inventario ya verificado de los servicios o una evaluación jurídica concluida.

El aviso propuesto debe describir los buzones, UID, notas/fotos, estados/recibos
financieros y datos técnicos que efectivamente se traten. Contenido sintético no
anonimiza la cuenta. Identificar canales reales, proveedores y ubicación del
almacenamiento, sin asumir que us-central1 fija la localización de Auth o Stripe.
Mantener 30/365 días de actividad, checkpoints de 7 días y gracia de 30 días como política propuesta;
separar conservación financiera y límites reales de soft-delete/proveedores.

Para cobros recurrentes, revisar información clara/destacada de importe,
periodicidad, fecha/condiciones y consentimiento expreso e informado. Incorporar
el mínimo comunicado de **cinco días naturales de anticipación** al aviso de
renovación y la cancelación sin penalización, junto con un mecanismo accesible
de cancelación inmediata. La meta interna actual de siete días no acredita aviso,
entrega ni el cómputo correcto en calendario/zona. `invoice.upcoming` o una opción
activada en Dashboard no demuestran recepción. Esta PR no programa notificaciones.

**Diferencia pendiente:** el Portal actual está fijado a `at_period_end` y
`proration_behavior:none`: cancelar renovación programa el fin de beneficios al
terminar el período pagado. No demuestra por sí solo cancelación inmediata del
servicio en el sentido normativo. Tampoco se concluye automáticamente que conservar
el período pagado sea incompatible: deben distinguirse momento de la solicitud,
fin de renovaciones, cese de servicio y efectos económicos. Requiere revisión
antes de clientes reales; no prometer equivalencia ni convertirlo en reembolso
o terminación inmediata automática. La lógica y política financieras quedan intactas.

## Stripe México: información adicional antes de cobros reales

Preparar esta lista para contrastarla con los requisitos efectivos que muestre
la cuenta al activar live; no acredita que Stripe haya aceptado a un operador.
No completar ahora estos datos o suponer que Sandbox equivale a verificación live.

| Información | Canal y visibilidad |
| --- | --- |
| Teléfono de soporte/empresa atendible, correo, sitio, actividad y descripción del servicio | Revisar datos públicos del negocio y de soporte en Stripe; no basta un buzón si solicita teléfono. Solo publicar lo revisado y autorizado |
| Nombre legal, modalidad, domicilio e identificación fiscal/RFC correspondiente | Datos reales según persona física/moral y actividad. Validar alta/elegibilidad con contador; el nombre Aldante no sustituye a su titular |
| Persona/representante: identidad, nacimiento, domicilio y verificación solicitada | Exclusivamente Dashboard/canal oficial Stripe; documento oficial admitido y comprobaciones adicionales cuando las solicite. No mandar documentos por chat, correo ordinario o Git |
| Sociedad, representantes y titulares/beneficiarios cuando corresponda | Solo si se elige esa modalidad; revisar requisitos específicos, sin exigir constituir una sociedad para este ensayo |
| Cuenta bancaria de abono y titular, incluida CLABE cuando corresponda en México | Directamente al proveedor; nunca al archivo público, aprobación o Hosting |
| Condiciones/privacidad, cancelación, reembolsos y contacto accesibles | URLs y contenido aprobados; verificar su publicación antes de Checkout, sin cambiar el producto/precio por este documento |

La documentación concreta puede variar por modalidad y requerimientos de Stripe.
No se certifica elegibilidad, impuestos o CFDI. Ningún nuevo permiso, secreto,
solicitud a una cuenta o cambio de perfil se ejecutó en esta entrega.

## Evidencia y límites de la implementación

Se conservó el checkpoint publicado `b914b9cd4d5818294001da2e83086a264a0ccc09`;
el cierre posterior completa documentación y rechazos de marcadores con separadores
como `DOMICILIO_PENDIENTE` o `nombre-aqui`, sin reconstruir el trabajo anterior.

Pruebas focalizadas finales: **20/20 en Node 24.22.1 y 20/20 en Node 22.23.5**,
los mismos 13 casos nuevos y 7 de experiencia financiera existente, sin fallos,
cancelaciones, omisiones o TODO en esta selección. Sintaxis CommonJS aprobada
para los tres módulos modificados/nuevos. No se repiten emuladores, navegador,
suite general, auditorías o lecturas remotas; no hay TypeScript modificado.
Los seis TODO históricos permanecen pendientes y no pertenecen a esta selección.
Registros locales conservados: `/tmp/aldante-legal-publication-final-node24.log`
y `/tmp/aldante-legal-publication-final-node22.log`; los 20/20 anteriores siguen
en sus registros originales. Los comandos están en [pruebas](../tests/README.md).

Los positivos de huellas/archivos usan exclusivamente bytes técnicos sin identidad
personal; no se inventó un operador, domicilio o contacto para aprobar una publicación.
Las pruebas nuevas comprueban campos rechazados, consentimiento exacto y cierre
antes de escribir. No se realizó una publicación positiva con datos reales.

La barrera protege el constructor y verificador del repositorio. No es una firma
del propietario ni impide que una persona con permisos eluda deliberadamente el
procedimiento y publique archivos arbitrarios por otras vías. No se modifican IAM
o servicios para imponer una garantía externa. No hubo planes financieros, cuentas,
ventana, artefactos Hosting reales, activaciones, despliegues o merge. La aprobación
de v3 y el ensayo integrado siguen pendientes del propietario.
