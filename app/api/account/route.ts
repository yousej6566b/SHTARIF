import {env} from '../../../server/context';
import catalog from '../../../lib/catalog.json';
import {getUser as getChatGPTUser} from '../../../server/context';
export const dynamic='force-dynamic';
const json=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){
 const user=await getChatGPTUser();if(!user)return json({error:'يجب تسجيل الدخول'},401);
 if(!env.DB)return json({error:'خدمة الحساب غير متاحة'},503);
 const id=user.userId;
 const [profile,favorites,history,rooms]=await Promise.all([
 env.DB.prepare('SELECT name FROM profiles WHERE user_id=?').bind(id).first<{name:string}>(),
 env.DB.prepare('SELECT category FROM favorites WHERE user_id=?').bind(id).all<{category:string}>(),
 env.DB.prepare('SELECT code,name,winner,points,correct,date FROM match_history WHERE user_id=? ORDER BY date DESC LIMIT 50').bind(id).all(),
 env.DB.prepare('SELECT code,host,state FROM rooms WHERE owner_id=? AND updated>? ORDER BY updated DESC LIMIT 20').bind(id,Date.now()-7*86400000).all<{code:string;host:string;state:string}>()
 ]);
 const active=rooms.results.find(r=>{try{return !JSON.parse(r.state).ended}catch{return false}});
 return json({resume:active?{code:active.code,token:active.host,role:'host',team:null}:null,name:profile?.name||user.fullName||'لاعب شتعرف',favorites:favorites.results.map(x=>x.category),history:history.results});
}
export async function POST(req:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'يجب تسجيل الدخول'},401);
 if(!env.DB)return json({error:'خدمة الحساب غير متاحة'},503);
 let b:any;try{b=await req.json()}catch{return json({error:'طلب غير صالح'},400)}
 if(b?.action==='favorite'){
  if(!catalog.some(c=>c.id===b.category)||typeof b.selected!=='boolean')return json({error:'التصنيف غير صالح'},400);
  const id=user.userId+':'+b.category;
  if(b.selected)await env.DB.prepare('INSERT OR IGNORE INTO favorites (id,user_id,category) VALUES (?,?,?)').bind(id,user.userId,b.category).run();
  else await env.DB.prepare('DELETE FROM favorites WHERE id=? AND user_id=?').bind(id,user.userId).run();
  return json({ok:true});
 }
 if(b?.action==='name'){
  const name=typeof b.name==='string'?b.name.trim().slice(0,24):'';if(!name)return json({error:'اكتب اسم اللاعب'},400);
  await env.DB.prepare('INSERT INTO profiles (user_id,name,updated) VALUES (?,?,?) ON CONFLICT(user_id) DO UPDATE SET name=excluded.name,updated=excluded.updated').bind(user.userId,name,Date.now()).run();
  return json({ok:true,name});
 }
 return json({error:'طلب غير صالح'},400);
}
