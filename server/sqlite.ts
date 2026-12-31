import { DatabaseSync } from 'node:sqlite';
import {readFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {createAdapter} from './database';
export function sqliteAdapter(filename=':memory:'){
 if(filename!==':memory:')mkdirSync(dirname(filename),{recursive:true});
 const sqlite=new DatabaseSync(filename);sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000');
 sqlite.exec(readFileSync(new URL('../netlify/database/migrations/001_game.sql',import.meta.url),'utf8'));
 const run=(sql:string,args:unknown[])=>{const st=sqlite.prepare(sql);if(/^SELECT|RETURNING\b/i.test(sql.trim())||/\bRETURNING\b/i.test(sql)){return {results:st.all(...args as any[]),meta:{changes:0}}}const r=st.run(...args as any[]);return {results:[],meta:{changes:Number(r.changes)}}};
 return createAdapter(async(sql,args)=>run(sql,args),async qs=>{sqlite.exec('BEGIN IMMEDIATE');try{const r=qs.map(q=>run(q.sql,q.args));sqlite.exec('COMMIT');return r}catch(e){sqlite.exec('ROLLBACK');throw e}});
}
