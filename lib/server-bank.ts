import bankJSON from './bank.json';
import type {Question} from './game-types';
export type BankCategory={id:string;name:string;icon:string;group:string;questions:Question[]};
export type EditRow={id:string;category:string;question:string;answer:string;points:number;source:string;deleted:number;updated:number};
export const originalBank=bankJSON as BankCategory[];
export const originalQuestions=new Map(originalBank.flatMap(c=>c.questions.map(q=>[q.id,{...q,category:c.id}] as const)));
export async function effectiveBank(db:D1Database):Promise<BankCategory[]>{const result=await db.prepare('SELECT * FROM question_edits').all<EditRow>();const map=new Map(originalQuestions);for(const r of result.results){if(r.deleted){map.delete(r.id);continue}if(!originalBank.some(c=>c.id===r.category))continue;const old=originalQuestions.get(r.id);map.set(r.id,{...old,id:r.id,category:r.category,q:r.question,a:r.answer,points:r.points,source:r.source});}const b=originalBank.map(c=>({...c,questions:[] as Question[]}));const byId=new Map(b.map(c=>[c.id,c]));for(const q of map.values())byId.get(q.category!)?.questions.push(q);return b;}
