// D1-compatible query interface; only parameterized SQL in the game routes.
type Result={results:any[];meta:{changes:number}};
type Executor=(sql:string,args:unknown[])=>Promise<Result>;
type Statement={sql:string;args:unknown[];bind:(...args:unknown[])=>Statement;first:(column?:string)=>Promise<any>;all:()=>Promise<Result>;run:()=>Promise<Result>};
export function createAdapter(execute:Executor,batchRun:(queries:{sql:string;args:unknown[]}[])=>Promise<Result[]>){
 const prepare=(sql:string,args:unknown[]=[]):Statement=>({sql,args,bind:(...newArgs)=>prepare(sql,newArgs),first:async(column?:string)=>{const row=(await execute(sql,args)).results[0];return column?row?.[column]??null:row??null},all:()=>execute(sql,args),run:()=>execute(sql,args)});
 return {prepare,batch:(statements:Statement[])=>batchRun(statements.map(({sql,args})=>({sql,args})))} as unknown as D1Database;
}
export function postgresSQL(sql:string){let n=0;const ignore=/^INSERT OR IGNORE INTO /i.test(sql);let out=sql.replace(/^INSERT OR IGNORE INTO /i,'INSERT INTO ').replace(/\?/g,()=>'$'+(++n));return ignore?out+' ON CONFLICT DO NOTHING':out}
const numberKeys=new Set(['revision','updated','date','created','expires','points','correct','count','deleted']);
function normalize(rows:Record<string,unknown>[]){return rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,numberKeys.has(k)&&typeof v==='string'&&/^-?\d+$/.test(v)?Number(v):v])))}
export function postgresAdapter(pool:{query:(sql:string,args?:any[])=>Promise<any>;connect:()=>Promise<any>}){
 const run=async(client:any,sql:string,args:unknown[]):Promise<Result>=>{const r=await client.query(postgresSQL(sql),args);return {results:normalize(r.rows??[]),meta:{changes:r.rowCount??0}}};
 return createAdapter((sql,args)=>run(pool,sql,args),async queries=>{const c=await pool.connect();try{await c.query('BEGIN');const results=[];for(const q of queries)results.push(await run(c,q.sql,q.args));await c.query('COMMIT');return results}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}});
}
