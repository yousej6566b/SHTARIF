import {randomBytes,randomUUID,scrypt,timingSafeEqual,createHash} from 'node:crypto';
import type {User} from './context';
const COOKIE='shtarif_session';
const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
const thirtyDays=30*86400000;
const headers={'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8'};
export const json=(value:unknown,status=200,extra:Record<string,string>={})=>new Response(JSON.stringify(value),{status,headers:{...headers,...extra}});
export const sameOrigin=(r:Request)=>{const origin=r.headers.get('origin');return r.headers.get('sec-fetch-site')!=='cross-site'&&(!origin||origin===new URL(r.url).origin)};
const token=(r:Request)=>{const v=r.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);return v&&/^[A-Za-z0-9_-]{43}$/.test(v)?v:null};
function cookie(r:Request,value:string,maxAge:number){const local=new URL(r.url).hostname==='127.0.0.1'||new URL(r.url).hostname==='localhost';return COOKIE+'='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+maxAge+(!local?'; Secure':'')}
async function derive(password:string,salt:string){return new Promise<Buffer>((ok,fail)=>scrypt(password,Buffer.from(salt,'hex'),64,{N:32768,r:8,p:1,maxmem:64*1024*1024},(error,key)=>error?fail(error):ok(key)))}
export async function userFor(r:Request,db:D1Database):Promise<User|null>{
 const t=token(r);if(!t)return null;const row=await db.prepare('SELECT u.id,u.username FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires>?').bind(hash(t),Date.now()).first<{id:string;username:string}>();
 return row?{userId:row.id,fullName:row.username,displayName:row.username,email:''}:null;
}
async function limit(db:D1Database,key:string,max:number){const now=Date.now();const row=await db.prepare('INSERT INTO login_limits (key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN login_limits.expires<? THEN 1 ELSE login_limits.count+1 END,expires=CASE WHEN login_limits.expires<? THEN excluded.expires ELSE login_limits.expires END RETURNING count').bind(hash(key),now+15*60000,now,now).first<{count:number}>();return (row?.count??max+1)<=max}
export async function auth(r:Request,db:D1Database,clientIP:string){
 if(r.method==='GET')return json({user:await userFor(r,db)});
 if(r.method!=='POST'||!sameOrigin(r))return json({error:'طلب غير صالح'},403);
 if(!r.headers.get('content-type')?.includes('application/json'))return json({error:'طلب غير صالح'},400);
 const raw=await r.text();if(raw.length>2048)return json({error:'طلب كبير جداً'},413);
 let b:any;try{b=JSON.parse(raw)}catch{return json({error:'طلب غير صالح'},400)}
 if(b?.action==='logout'){const t=token(r);if(t)await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(hash(t)).run();return json({ok:true},200,{'Set-Cookie':cookie(r,'',0)})}
 if(!['register','login'].includes(b?.action))return json({error:'طلب غير صالح'},400);
 const username=typeof b.username==='string'?b.username.normalize('NFKC').trim().toLowerCase():'';
 const password=typeof b.password==='string'?b.password:'';
 if(!/^[\p{L}\p{N}_.-]{3,24}$/u.test(username)||password.length<10||password.length>128)return json({error:'اسم المستخدم 3–24 حرفاً وكلمة المرور 10 أحرف على الأقل'},400);
 if(!await limit(db,'ip:'+clientIP,45)||!await limit(db,'user:'+username,10))return json({error:'محاولات كثيرة، انتظر 15 دقيقة'},429);
 if(b.action==='register'&&!await limit(db,'register:'+clientIP,8))return json({error:'محاولات إنشاء حساب كثيرة، انتظر 15 دقيقة'},429);
 let id:string;
 if(b.action==='register'){
  const salt=randomBytes(16).toString('hex'),key=await derive(password,salt);id=randomUUID();
  const result=await db.prepare('INSERT INTO users (id,username,password_hash,created) VALUES (?,?,?,?) ON CONFLICT(username) DO NOTHING').bind(id,username,salt+':'+key.toString('hex'),Date.now()).run();
  if(!result.meta.changes)return json({error:'اسم المستخدم غير متاح'},409);
 }else{
  const row=await db.prepare('SELECT id,password_hash FROM users WHERE username=?').bind(username).first<{id:string;password_hash:string}>();
  const [salt,expected]=(row?.password_hash||'00000000000000000000000000000000:'+('00'.repeat(64))).split(':');const actual=await derive(password,salt);const target=Buffer.from(expected,'hex');
  if(!row||target.length!==actual.length||!timingSafeEqual(actual,target))return json({error:'اسم المستخدم أو كلمة المرور غير صحيحة'},401);id=row.id
 }
 const t=randomBytes(32).toString('base64url'),now=Date.now();
 await db.prepare('DELETE FROM sessions WHERE expires<?').bind(now).run();
 await db.prepare('DELETE FROM login_limits WHERE expires<?').bind(now).run();
 await db.prepare('INSERT INTO sessions (token_hash,user_id,expires) VALUES (?,?,?)').bind(hash(t),id,now+thirtyDays).run();
 return json({user:{userId:id,displayName:username,fullName:username}},200,{'Set-Cookie':cookie(r,t,thirtyDays/1000)});
}
