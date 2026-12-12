'use strict';
// Reviewable drafts. No identity, contact, tax registration or legal compliance invented.
const {hash}=require('../remote/contract.cjs'),{PATHS,ORIGIN}=require('../billing/legal.cjs');
const VERSION='sandbox-terms-v1';
const DOCUMENTS={
 terms:{title:'Términos y condiciones',paragraphs:[
  'Fullhouse organiza metas, rutinas, calendario y progreso. Este entorno es un ensayo privado con cuentas controladas y Stripe Sandbox; no se admiten pagos reales ni usuarios externos.',
  'La cuenta es personal. No compartas tus credenciales. La suscripción no sustituye una invitación ni habilita automáticamente el almacenamiento. Debes aceptar expresamente el precio, la renovación y las condiciones antes de iniciar Checkout.',
  'Conserva copias de tus avances. La aplicación informa por separado la copia local y el guardado remoto confirmado. No se promete disponibilidad ininterrumpida ni una conservación indefinida de todas las revisiones técnicas.',
  'Estos términos requieren revisión del responsable y de las obligaciones aplicables antes de un lanzamiento comercial. No limitan derechos irrenunciables que resulten aplicables.'
 ]},
 privacy:{title:'Aviso de privacidad',paragraphs:[
  'En este ensayo se procesan identidad de cuenta, datos de organización, notas y fotografías que decidas guardar. Firebase presta servicios de identidad y almacenamiento en Estados Unidos (us-central1); Stripe procesa información de pagos de prueba.',
  'Fullhouse no recibe el número completo de la tarjeta. Conserva relaciones pseudónimas, identificadores financieros, estados, consentimientos y recibos necesarios para verificar derechos y resolver incidencias. Estos registros pueden ser datos personales; no se presentan como anónimos.',
  'La cuenta solo accede a su propio espacio. Debes considerar las copias de otros dispositivos, el soft-delete y las copias de los proveedores al solicitar una eliminación. La prueba de eliminación de datos vivos no acredita destrucción física absoluta.',
  'La política propuesta distingue historial activo (30 días Gratis y 365 Premium), archivos descargables, checkpoints técnicos (siete días) y aviso/gracia (treinta días). No supone eliminación automática ni garantiza que descargar un archivo demuestre su conservación permanente.',
  'Faltan la identificación definitiva del responsable, base jurídica, plazos legales de conservación financiera, transferencias y procedimiento de ejercicio de derechos. Deben aprobarse expresamente antes de aceptar datos personales de terceros.'
 ]},
 subscriptions:{title:'Suscripción y cancelación',paragraphs:[
  'Fullhouse Premium: 99 MXN al mes, precio final inclusivo según la configuración del ensayo; una unidad, sin prueba gratuita ni descuentos. El tratamiento fiscal de Stripe no constituye validación fiscal ni un comprobante legal.',
  'Al contratar aceptas la renovación automática mensual y el cobro recurrente hasta cancelar. La aplicación registra tu consentimiento y Stripe muestra sus condiciones de pago. Un regreso desde Checkout no confirma el pago: los derechos proceden del servidor.',
  'Cancelar la renovación impide el siguiente período, sin penalización, y conserva Premium hasta el final del período pagado. La terminación inmediata y los derechos legales aplicables se revisan por separado; no deben confundirse con cancelar una renovación.',
  'Un impago no amplía el período contratado. Al perder Premium se impiden nuevas fotografías en la nube, pero no se eliminan automáticamente las anteriores. Puedes conservar texto, consultar y exportar la información según las políticas vigentes.',
  'Se prevé un aviso de renovación siete días antes y mensajes sobre pagos y cancelación. Su configuración y entrega efectiva deben validarse antes de prometerlos a usuarios; este borrador no afirma que ya se entreguen.'
 ]},
 refunds:{title:'Reembolsos',paragraphs:[
  'Las solicitudes se revisarán mediante el canal de soporte identificado. No se ofrece un reembolso automático ni se inventa un plazo o garantía que no haya sido aprobado conforme a las obligaciones aplicables.',
  'Un reembolso parcial conserva el servicio del período contratado. Un reembolso íntegro del período vigente retira sus beneficios y exige revisar separadamente próximas renovaciones; no equivale por sí solo a cancelar la suscripción.',
  'Incidencias de períodos antiguos se revisan individualmente, sin revocar automáticamente períodos distintos acreditados. Una disputa vigente puede requerir suspensión conservadora y revisión. Los datos y fotografías no se borran automáticamente por una operación financiera.'
 ]},
 support:{title:'Ayuda y soporte',paragraphs:[
  'Ante un pago sin respuesta, conserva el identificador de la operación y usa Comprobar pago y plan o Recuperar operación pendiente. No crees otro intento para eludir una incertidumbre.',
  'Para administrar tu suscripción usa Mi cuenta. Pausar el almacenamiento no debería impedir gestiones financieras legítimas. Un cierre de Fullhouse no cancela por sí mismo renovaciones ya emitidas por Stripe.',
  'No envíes contraseñas, tarjetas, enlaces de pago, tokens ni respaldos personales al solicitar ayuda. Comparte solo un resumen seguro y los identificadores necesarios por el canal aprobado.'
 ]}
};
function material(details={}){
 const keys=['responsible','address','supportEmail','privacyEmail','fiscalDisclosure'];
 if(Object.keys(details).some(k=>!keys.includes(k))||keys.some(k=>details[k]!==undefined&&(typeof details[k]!=='string'||details[k].trim().length<3||details[k].length>1000)))throw Error('Datos legales incompatibles. No completar con valores inventados.');
 return {version:VERSION,documents:DOCUMENTS,details:Object.fromEntries(keys.map(k=>[k,details[k]||null]))};
}
function legalBundle({approved=false,details={}}={}){
 const value=material(details);if(approved&&(Object.values(value.details).some(x=>!x)||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.supportEmail)||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.privacyEmail)))throw Error('Condiciones incompletas: responsable, domicilio, contactos y declaración fiscal deben revisarse.');
 return {material:value,approved:approved===true,documentHash:hash(JSON.stringify(value)),urls:Object.fromEntries(PATHS.map(p=>[p,ORIGIN+'/'+p+'/']))};
}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function html(bundle,key){const d=bundle.material.documents[key];if(!d)throw Error('Ruta legal desconocida.');return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>Fullhouse · '+esc(d.title)+'</title><style>body{font:18px/1.7 system-ui,sans-serif;color:#28223b;background:#faf8ff;max-width:55rem;margin:2rem auto;padding:0 1.25rem}nav{display:flex;flex-wrap:wrap;gap:1rem}h1{line-height:1.15}aside{padding:1rem;border:2px solid #7351ad;border-radius:1rem}dt{font-weight:bold}dd{margin:0 0 1rem;overflow-wrap:anywhere}@media(prefers-color-scheme:dark){body{color:#eee9fa;background:#171329}a{color:#bda6f1}}</style></head><body><header><a href="/">FULLHOUSE</a><nav>'+PATHS.map(p=>'<a href="/'+p+'/">'+esc(DOCUMENTS[p].title)+'</a>').join('')+'</nav></header><h1>'+esc(d.title)+'</h1><aside>'+(bundle.approved?'Condiciones aprobadas exclusivamente para el ensayo privado de Stripe Sandbox. Sin contratación con dinero real.':'BORRADOR PARA REVISIÓN · Incompleto, sin vigencia comercial. Checkout permanece bloqueado.')+'</aside>'+d.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'<h2>Responsable y contacto</h2><dl>'+Object.entries(bundle.material.details).map(([k,v])=>'<dt>'+esc({responsible:'Responsable',address:'Domicilio',supportEmail:'Soporte',privacyEmail:'Privacidad',fiscalDisclosure:'Información fiscal'}[k])+'</dt><dd>'+esc(v||'Pendiente de aportar y aprobar')+'</dd>').join('')+'</dl><footer>Versión '+esc(VERSION)+' · Solo Staging</footer></body></html>';}
module.exports={VERSION,DOCUMENTS,material,legalBundle,html};
