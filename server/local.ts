import {createServer} from 'node:http';
import {createReadStream,statSync,existsSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {Readable} from 'node:stream';
import {sqliteAdapter} from './sqlite';
import {route} from './router';
const db=sqliteAdapter('.local-data/shtarif.sqlite'),root=resolve('dist'),port=Number(process.env.PORT||3000);
if(!existsSync(resolve(root,'index.html'))){console.error('شغّل npm run build أولاً');process.exit(1)}
const mime:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'};
createServer(async (req,res)=>{try{const url=new URL(req.url||'/','http://127.0.0.1:'+port);if(url.pathname.startsWith('/api/')){const body=req.method==='GET'?undefined:Readable.toWeb(req) as ReadableStream;const r=new Request(url,{method:req.method,headers:req.headers as HeadersInit,...(body?{body,duplex:'half'} as any:{})});const response=await route(r,db,req.socket.remoteAddress||'local',process.env.SHTARIF_ADMIN_ID);res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return}
 let target=resolve(root,'.'+decodeURIComponent(url.pathname));if(target!==root&&!target.startsWith(root+sep)){res.writeHead(403).end();return}
 if(!existsSync(target)||!statSync(target).isFile())target=resolve(root,'index.html');res.writeHead(200,{'Content-Type':mime[extname(target)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});createReadStream(target).pipe(res)
 }catch(e){res.writeHead(500).end('Server error')}}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
