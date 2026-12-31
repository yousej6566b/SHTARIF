import {getChatGPTUser,chatGPTSignInPath} from '../chatgpt-auth';
import ActorClient from './actor-client';
export const dynamic='force-dynamic';
export default async function ActorPage({searchParams}:{searchParams:Promise<{c?:string;k?:string}>}){
 const {c='',k=''}=await searchParams;
 if(!/^\d{6}$/.test(c)||!/^[a-f0-9]{16}$/.test(k))return <main className="actor-shell"><div className="actor-panel panel"><h1>رمز غير صالح</h1><p>امسح رمز الجولة من شاشة المقدم.</p><a className="btn secondary" href="/">الرئيسية</a></div></main>;
 const user=await getChatGPTUser();
 if(!user)return <main className="actor-shell"><div className="actor-panel panel"><img src="/logo.webp" alt="شتعرف؟" className="actor-logo"/><h1>ولا كلمة</h1><p>سجّل دخولك لاستلام كلمة التمثيل بطريقة خاصة.</p><a className="btn gold big" target="_top" href={chatGPTSignInPath('/actor?c='+c+'&k='+k)}>تسجيل الدخول باستخدام ChatGPT</a></div></main>;
 return <ActorClient code={c} secret={k}/>;
}
