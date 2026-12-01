// Typed subset reused by the isolated connected Planner; implementation unchanged.
declare const core:{
 UUID:RegExp;ORIGINS:readonly string[];
 endpoint(value:string):boolean;
 publicConfig(value:unknown):unknown;
 environment(origin:string,global:typeof globalThis):void;
 identities(auth:string,app:string,uid:string,decode:(value:string)=>string,now:number):unknown;
};
export = core;
