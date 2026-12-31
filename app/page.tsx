import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from './chatgpt-auth';
import Game from './game-client';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams?:Promise<{join?:string}>}){
  const user=await getChatGPTUser();
  const join=(await searchParams)?.join;
  const returnTo=join&&/^\d{6}$/.test(join)?'/?join='+join:'/';
  if(!user)return <main className="signin-shell"><div className="signin-art"><img src="/logo.webp" alt="شتعرف؟"/></div><section className="signin-panel"><p className="signin-tag">SHTARIF</p><h1>حيّاك في شتعرف!</h1><p>سجّل دخولك حتى تحفظ مفضلاتك ومبارياتك وتشارك ربعك التحدي.</p><a className="btn gold big" href={chatGPTSignInPath(returnTo)} target="_top">تسجيل الدخول باستخدام ChatGPT</a><small>ما نطلب منك كلمة مرور داخل اللعبة.</small></section></main>;
  return <Game identity={{displayName:user.fullName||'لاعب شتعرف',id:user.userId}} signOutPath={chatGPTSignOutPath('/')}/>;
}
