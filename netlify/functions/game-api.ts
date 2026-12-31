import { getDatabase } from '@netlify/database';
import { postgresAdapter } from '../../server/database';
import { route } from '../../server/router';
export const config={path:'/api/*'};
let db:ReturnType<typeof postgresAdapter>|undefined;
export default async function handler(request:Request,context:{ip?:string}){
 try{
  db??=postgresAdapter(getDatabase().pool);
  return await route(request,db,context.ip||'unknown',process.env.SHTARIF_ADMIN_ID)
 }catch(e){
  console.error('Database initialization failed',e instanceof Error?e.name:'unknown');
  return Response.json({error:'قاعدة البيانات غير جاهزة. تحقق من إعدادات Netlify Database.'},{status:503,headers:{'Cache-Control':'no-store'}})
 }
}
