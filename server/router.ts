import {auth,json,sameOrigin,userFor} from './auth';
import {withContext} from './context';
import * as game from '../app/api/game/route';
import * as account from '../app/api/account/route';
import * as admin from '../app/api/admin/route';
import * as catalog from '../app/api/catalog/route';
export async function route(request:Request,db:D1Database,ip:string,owner?:string):Promise<Response>{
 try{
  const url=new URL(request.url);if(request.method!=='GET'&&!sameOrigin(request))return json({error:'طلب غير صالح'},403);
  if(url.pathname==='/api/auth')return auth(request,db,ip);
  const user=await userFor(request,db);
  // Inbound identity headers are ignored: session database is the only source of identity.
  return await withContext({DB:db,USER:user,SHTARIF_ADMIN_ID:owner},async()=>{
   if(url.pathname==='/api/game'&&request.method==='POST')return game.POST(request);
   if(url.pathname==='/api/account'&&request.method==='GET')return account.GET();
   if(url.pathname==='/api/account'&&request.method==='POST')return account.POST(request);
   if(url.pathname==='/api/admin'&&request.method==='GET')return admin.GET(request);
   if(url.pathname==='/api/admin'&&request.method==='POST')return admin.POST(request);
   if(url.pathname==='/api/catalog'&&request.method==='GET')return catalog.GET();
   return json({error:'الصفحة غير موجودة'},404);
  })
 }catch(e){console.error('API failed',e instanceof Error?e.message:'unknown');return json({error:'تعذر الاتصال بخدمة اللعبة'},503)}
}
