import catalog from './catalog.json';
import type {Question} from './game-types';
import {originalBank} from './server-bank';
import subjects from './question-subjects.json';
import media from './media-context.json';
export type SourcePhoto={url:string;page:string;title?:string;label?:string};
export const normal=(s:string)=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064b-\u065f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const plain=(s:string)=>s.length>=3&&s.length<=60&&!/^[\d\s.،%]+$/.test(s)&&!/[؛؟!+×÷=%]/.test(s)&&s.split(' ').length<=5;
const generic=/^(ما |هو |هي |نعم$|ليس |كل |اسم |استخدام |عملية |الوقت$|العدد$|اللون$|الدولة$|القارة$|المدينة$|العالم$|الماء$|اللغة$|الأرض$|أكثر |أقل |عدم |زيادة |انخفاض |ارتفاع |منطقة$|المعرفة$|معلومات عامة$|الجواب$|السؤال$)/;
const words=[...new Set([...Object.keys(media.known),...originalBank.flatMap(c=>c.questions.map(q=>q.a))])].filter(x=>plain(x)&&x.length>=4&&!generic.test(x)).map(x=>({text:x,norm:normal(x)})).sort((a,b)=>b.norm.length-a.norm.length);
const noVisual=/رياضيات|معادلات|حساب ذهني|ألغاز|خمن الرموز|أكمل النمط|تحدي الذاكرة|صح أم خطأ|اللهجة|أمثال|اللغة الإنجليزية|اللغة العربية|الكلمات المقلوبة|فك الشفرة|رتب الأحداث|قواعد اللغة/;
const specificVisual=/ما (?:هو |هي )?(?:اسم|نوع) (?:هذا |هذه |ال)?(?:مبنى|برج|جسر|أداة|جهاز|حيوان|سمكة|متحف|معلم|منطقة|مدينة|جزيرة|طبق|نبات|كوكب|معدن|مضيق|طائر|سفينة|صخرة|حلوى|شكل|آلة|نهر|مسجد|قلعة|قصر|بحر|قارة)|أي (?:حيوان|طائر|كوكب|نبات|معدن|معلم|برج|جزيرة|دولة|مدينة|نهر|مسجد|أداة|جهاز|سمكة|قارة|طبق|رياضة)/;
export function contextTopic(q:Question):string|undefined{
 const c=catalog.find(x=>x.id===q.category);
 if(!c||q.kind==='charade'||q.media||noVisual.test(c.name))return;
 const explicit=(subjects as Record<string,{q:string;term:string}>)[q.id];
 if(explicit?.q===q.q)return explicit.term;
 const nq=' '+normal(q.q)+' ',na=normal(q.a);
 const candidate=words.find(w=>w.norm.length>3&&nq.includes(' '+w.norm+' ')&&w.norm!==na&&!na.includes(w.norm)&&!w.norm.includes(na));
 if(candidate)return candidate.text;
 // If the prompt is explicitly a visual identification, a photograph of the item is a legitimate clue.
 if(specificVisual.test(q.q)&&plain(q.a)&&!generic.test(q.a)&&!/\d| أو | ثم | إلى | و[\s]|متراً|عاماً|سنة|درجة|لون/.test(q.a))return q.a;
 // No category image. A missing specific photograph must stay missing.
 return;
}
