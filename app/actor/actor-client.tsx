'use client';
import {useEffect,useRef,useState} from 'react';
import {Eye,Lock,Hand,Timer,CheckCircle2} from 'lucide-react';
export default function ActorClient({code,secret}:{code:string;secret:string}){
 const [word,setWord]=useState(''),[lang,setLang]=useState('ar'),[deadline,setDeadline]=useState(0),[offset,setOffset]=useState(0),[now,setNow]=useState(Date.now()),[busy,setBusy]=useState(false),[error,setError]=useState(''),[accepted,setAccepted]=useState(false),[hidden,setHidden]=useState(false);
 const holder=useRef('');
 const request=async()=>{const key='shtarif-actor:'+code+':'+secret;
  if(!holder.current){try{holder.current=sessionStorage.getItem(key)||crypto.randomUUID();sessionStorage.setItem(key,holder.current)}catch{holder.current=crypto.randomUUID()}}
  const res=await fetch('/api/game',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'actorClaim',code,key:secret,claim:holder.current}),cache:'no-store'});
  const data=await res.json() as {error?:string;word:string;language:string;deadline:number;serverTime:number};if(!res.ok)throw new Error(data.error||'تعذّر استلام الكلمة');
  setWord(data.word);setLang(data.language);setDeadline(data.deadline);setOffset(data.serverTime-Date.now());setNow(Date.now());setError('');setAccepted(true);
 };
 async function claim(){setHidden(false);setBusy(true);setError('');try{await request()}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),200);return()=>clearInterval(id)},[]);
 useEffect(()=>{if(!accepted)return;const interval=setInterval(()=>request().catch(e=>{setWord('');setError(e.message);setAccepted(false)}),1600);return()=>clearInterval(interval)},[accepted]);
 const remaining=Math.max(0,Math.ceil((deadline-now-offset)/1000));
 return <main className="actor-shell" dir="rtl"><div className="actor-panel panel"><img className="actor-logo" src="/logo.webp" alt="شتعرف؟"/><span className="actor-tag"><Lock size={15}/> شاشة الممثل فقط</span><h1>ولا كلمة</h1>
 {word&&remaining>0&&!hidden?<><span className="actor-count"><Timer size={22}/>{remaining} ثانية</span><div className="actor-secret"><small>الكلمة السرية — {lang==='en'?'English':'عربي'}</small><strong dir={lang==='en'?'ltr':'rtl'}>{word}</strong></div><p>أخفِ شاشة جوالك عن الجميع. مثّل الكلمة بالإشارات فقط، دون أي كلام أو صوت أو كتابة.</p><div className="actor-locked"><CheckCircle2 size={19}/> هذه الجولة مقفلة لجهازك.</div><button className="btn secondary block" onClick={()=>setHidden(true)}>إخفاء الكلمة</button></>:accepted?<><p>الكلمة مخفية. الوقت المتبقي {remaining} ثانية.</p><button className="btn gold block" disabled={remaining===0} onClick={claim}><Eye size={18}/> عرض الكلمة مجدداً</button></>:<><p>لا تضغط الزر إلا إذا كنت الشخص اللي بيقوم بالتمثيل. أول جهاز يستلم الكلمة يقفلها عن باقي الأجهزة.</p><ul className="actor-rules"><li>ممنوع الكلام أو إصدار أصوات.</li><li>ممنوع الكتابة أو رسم الحروف.</li><li>خل فريقك يخمّن قبل انتهاء الوقت.</li></ul><button className="btn gold big block" disabled={busy||!!error&&error.includes('شخص آخر')} onClick={claim}><Hand size={21}/>{busy?'جاري الاستلام...':'أنا الممثل — اعرض الكلمة'}</button></>}
 {error&&<p className="error" role="alert">{error}</p>}<small className="actor-help">لا تشارك الرابط أو الشاشة مع بقية اللاعبين.</small></div></main>;
}
