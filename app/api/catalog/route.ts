import {env} from '../../../server/context';
import catalog from '../../../lib/catalog.json';
import {effectiveBank} from '../../../lib/server-bank';
export const dynamic='force-dynamic';
export async function GET(){if(!env.DB)return Response.json({count:catalog.reduce((n,c)=>n+c.questionCount,0)});const bank=await effectiveBank(env.DB);return Response.json({count:bank.reduce((n,c)=>n+c.questions.length,0)},{headers:{'Cache-Control':'no-store'}})}
