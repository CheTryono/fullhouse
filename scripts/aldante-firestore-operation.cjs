'use strict';

const {readPrivate}=require('./aldante-bootstrap03.cjs');
const {PROJECTS}=require('./aldante-bootstrap02.cjs');

function operationStatus(operation,project,database,expectedName){
 if(!Object.hasOwn(PROJECTS,project)||
    !/^(?:\(default\)|[a-z][a-z0-9-]{2,62})$/.test(database??''))throw Error('Unverified Firestore scope.');
 const resources=[project,PROJECTS[project]].map(id=>`projects/${id}/databases/${database}`);
 const name=operation?.name;
 const prefix=resources.map(value=>value+'/operations/').find(value=>typeof name==='string'&&name.startsWith(value));
 if(!prefix||!/^[A-Za-z0-9_-]{1,512}={0,2}$/.test(name.slice(prefix.length))||
    (expectedName!==undefined&&name!==expectedName)||
    (operation.done!==undefined&&typeof operation.done!=='boolean'))throw Error('Unverified operation.');
 const hasResponse=Object.hasOwn(operation,'response'),hasError=Object.hasOwn(operation,'error');
 if(operation.done===true){
  if(hasResponse===hasError)throw Error('Invalid terminal operation.');
  if(hasError){
   const code=operation.error?.code;
   if(!Number.isInteger(code)||code<1||code>16)throw Error('Invalid operation error.');
   return {name,status:'failed',code};
  }
  if(!operation.response||typeof operation.response!=='object'||Array.isArray(operation.response))
   throw Error('Invalid operation response.');
  if(operation.response.name!==undefined&&!resources.includes(operation.response.name))
   throw Error('Unexpected operation result.');
  return {name,status:'done',readbackRequired:true};
 }
 if(hasResponse||hasError)throw Error('Invalid pending operation.');
 return {name,status:'pending'};
}

if(require.main===module){
 try{
  const [file,project,database,expectedName,...extra]=process.argv.slice(2);
  if(!file||extra.length)throw Error();
  const result=operationStatus(JSON.parse(readPrivate(file)),project,database,expectedName);
  console.log(JSON.stringify(result));
  if(result.status==='failed')process.exitCode=1;
 }catch{console.error('Operación de Firestore sin verificar.');process.exitCode=1;}
}
module.exports={operationStatus};
