'use client';
import {useEffect,useState} from 'react';
import {Image as ImageIcon,ExternalLink} from 'lucide-react';
import type {Active} from '@/lib/game-types';
import {knownPhoto,type SourcePhoto} from '@/lib/public-media';
type WikiPage={title?:string;thumbnail?:{source:string};fullurl?:string;pageprops?:{disambiguation?:string};missing?:boolean};
const cache=new Map<string,SourcePhoto|null>();
const language=(s:string)=>/[\u0600-\u06ff]/.test(s)?'ar':'en';
const exactTerm=(s:string)=>s.split(/؛| أو | — /)[0].trim();
function valid(s:string){return s.length>=2&&s.length<=72&&s.split(' ').length<=7&&!/^[\d\s.,،%]+$/.test(s)&&!/[؟!×÷%=:]/.test(s)}
async function wikipedia(term:string,signal:AbortSignal):Promise<SourcePhoto|null>{
 const name=exactTerm(term);if(!valid(name))return null;
 if(cache.has(name))return cache.get(name)!;
 let completed=false;
 for(const lang of [language(name),language(name)==='en'?'ar':'en']){
  const params=new URLSearchParams({action:'query',format:'json',formatversion:'2',prop:'pageimages|info|pageprops',inprop:'url',redirects:'1',piprop:'thumbnail',pithumbsize:'800',titles:name,origin:'*'});
  try{const r=await fetch('https://'+lang+'.wikipedia.org/w/api.php?'+params,{signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)continue;
   const data=await r.json() as {query?:{pages?:WikiPage[]}},page:WikiPage|undefined=data.query?.pages?.[0];completed=true;
   if(page&&!page.missing&&page.pageprops?.disambiguation===undefined&&page.thumbnail?.source&&page.fullurl&&new URL(page.thumbnail.source).hostname==='upload.wikimedia.org'){
    const result={url:page.thumbnail.source,page:page.fullurl,title:page.title};cache.set(name,result);return result;
   }
  }catch{if(signal.aborted)return null;}
 }
 if(completed)cache.set(name,null);return null;
}
function WikiPhoto({term,showSource=false}:{term?:string;showSource?:boolean}){
 const [photo,setPhoto]=useState<SourcePhoto|null>(null),[failed,setFailed]=useState('');
 useEffect(()=>{setPhoto(null);setFailed('');const ctrl=new AbortController();let live=true;const timeout=setTimeout(()=>ctrl.abort(),5500);
 if(term&&knownPhoto(exactTerm(term))){setPhoto(knownPhoto(exactTerm(term))!);clearTimeout(timeout)}else if(term)wikipedia(term,ctrl.signal).then(p=>{if(live)setPhoto(p)}).finally(()=>clearTimeout(timeout));
 return()=>{live=false;clearTimeout(timeout);ctrl.abort()};
 },[term]);
 const local=term?knownPhoto(exactTerm(term)):undefined;
 const current=local&&local.url!==failed?local:photo&&photo.url!==failed?photo:null;
 if(!current)return null;
 return <figure className="quiz-figure"><img src={current.url} alt="صورة مرتبطة بالسؤال أو الإجابة" loading="eager" onError={()=>setFailed(current.url)} referrerPolicy="no-referrer"/><figcaption>صورة مرتبطة بالمحتوى{showSource&&<a href={current.page} target="_blank" rel="noreferrer noopener">المصدر <ExternalLink size={13}/></a>}</figcaption></figure>;
}
export function QuestionPhoto({active}:{active:Active}){
 if(active.kind==='charade')return null;
 if(active.media?.clue&&active.revealed)return null;
 if(active.media?.clue)return <figure className="quiz-figure photo-challenge"><img src={active.media.clue} alt="صورة السؤال مع إخفاء الاسم" /><figcaption><ImageIcon size={15}/> صورة السؤال — الاسم مخفي</figcaption></figure>;
 return <WikiPhoto key={active.id+':q'} term={active.topic} showSource={active.revealed}/>;
}
export function AnswerPhoto({active}:{active:Active}){
 if(!active.revealed||!active.answer)return null;
 if(active.media?.original)return <figure className="quiz-figure photo-challenge answer-photo"><img src={active.media.original} alt={'الصورة الأصلية للإجابة: '+active.answer}/><figcaption>الصورة الأصلية {active.media.source&&<a href={active.media.source} target="_blank" rel="noreferrer noopener">مصدر الصورة <ExternalLink size={14}/></a>}</figcaption></figure>;
 const question=active.topic?knownPhoto(exactTerm(active.topic)):undefined,answer=knownPhoto(exactTerm(active.answer));
 if(active.topic&&exactTerm(active.topic)===exactTerm(active.answer)||question&&answer&&question.url===answer.url)return null;
 return <WikiPhoto key={active.id+':a'} term={active.answer} showSource/>;
}
