import {AsyncLocalStorage} from 'node:async_hooks';
export type User={userId:string;fullName:string;displayName:string;email:string};
type Context={DB:D1Database;USER:User|null;SHTARIF_ADMIN_ID:string|undefined};
const box=new AsyncLocalStorage<Context>();
export const env=new Proxy({} as Context,{get(_target,key){return box.getStore()?.[key as keyof Context]}});
export const withContext=<T>(context:Context,fn:()=>T)=>box.run(context,fn);
export async function getUser(){return env.USER??null}
