import {useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import Game from './game-client';
import Actor from './actor/actor-client';
import Admin from './admin/page';
import './globals.css';
type User={userId:string;displayName:string};
function App(){
 const [user,setUser]=useState<User|null>(null),[loading,setLoading]=useState(true),[register,setRegister]=useState(false),[name,setName]=useState(''),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const path=location.pathname,params=new URLSearchParams(location.search);
 useEffect(()=>{(async()=>{try{if(path==='/signout'){await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})});location.replace('/');return}const r=await fetch('/api/auth',{cache:'no-store'});if(!r.ok)throw new Error('تعذر الاتصال بالخادم');setUser(((await r.json()) as {user:User|null}).user)}catch(e){setError((e as Error).message)}finally{setLoading(false)}})()},[]);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');try{const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:register?'register':'login',username:name,password})});const d=await r.json() as {error?:string;user:User};if(!r.ok)throw Error(d.error||'تعذر تسجيل الدخول');setPassword('');setUser(d.user)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 if(loading)return <main className="actor-shell"><div className="panel actor-panel"><img src="/logo.webp" className="actor-logo" alt="شتعرف؟"/><p>جاري تحميل اللعبة...</p></div></main>;
 if(!user)return <main className="signin-shell"><div className="signin-art"><img src="/logo.webp" alt="شتعرف؟"/></div><section className="signin-panel"><h1>{register?'إنشاء حساب':'حيّاك في شتعرف!'}</h1><p>سجّل دخولك حتى تحفظ مبارياتك وتشارك ربعك التحدي.</p><form onSubmit={submit} style={{display:'grid',gap:12,width:'100%'}}><label>اسم المستخدم<input autoComplete="username" value={name} onChange={e=>setName(e.target.value)} minLength={3} maxLength={24} required placeholder="اسم مستعار"/></label><label>كلمة المرور<input type="password" autoComplete={register?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} minLength={10} maxLength={128} required/></label>{error&&<p className="error" role="alert">{error}</p>}<button disabled={busy} className="btn gold big block" type="submit">{busy?'جاري التحقق...':register?'إنشاء الحساب':'تسجيل الدخول'}</button><button type="button" className="btn secondary" onClick={()=>{setRegister(!register);setError('')}}>{register?'عندك حساب؟ سجل دخولك':'حساب جديد'}</button><small>لا تحتاج بريداً إلكترونياً. استخدم اسماً مستعاراً وكلمة مرور لا تستعملها في مكان آخر.</small></form></section></main>;
 if(path==='/actor'){const c=params.get('c')||'',k=params.get('k')||'';return /^\d{6}$/.test(c)&&/^[a-f0-9]{16}$/.test(k)?<Actor code={c} secret={k}/>:<main className="actor-shell"><div className="panel actor-panel"><h1>رمز غير صالح</h1><a href="/" className="btn secondary">الرئيسية</a></div></main>}
 if(path==='/admin')return <Admin/>;
 return <Game identity={{id:user.userId,displayName:user.displayName}} signOutPath="/signout"/>;
}
createRoot(document.getElementById('root')!).render(<App/>);
