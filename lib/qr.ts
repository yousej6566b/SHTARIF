// QR Code version 5, byte mode, error correction L, fixed mask zero.
// Supports the short same-origin invite URLs used by SHTARIF.
export function qrMatrix(input:string):boolean[][]{
 const raw=new TextEncoder().encode(input);if(raw.length>106)throw new Error('Invite link too long');
 const size=37,data=108,ecc=26;const bits:number[]=[];function add(n:number,w:number){for(let i=w-1;i>=0;i--)bits.push(n>>>i&1)}
 add(4,4);add(raw.length,8);for(const n of raw)add(n,8);add(0,Math.min(4,data*8-bits.length));while(bits.length%8)bits.push(0);const bytes:number[]=[];for(let i=0;i<bits.length;i+=8)bytes.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));for(let i=0;bytes.length<data;i++)bytes.push(i%2?17:236);
 const mul=(a:number,b:number)=>{let r=0;for(let i=0;i<8;i++){if(b&1)r^=a;b>>=1;a=(a<<1)^((a&128)?285:0)}return r};
 let poly=[1],root=1;for(let i=0;i<ecc;i++){const n=Array(poly.length+1).fill(0);for(let j=0;j<poly.length;j++){n[j]^=poly[j];n[j+1]^=mul(poly[j],root)}poly=n;root=mul(root,2)}const rem=Array(ecc).fill(0);for(const b of bytes){const f=b^rem.shift()!;rem.push(0);for(let i=0;i<ecc;i++)rem[i]^=mul(poly[i+1],f)}const stream=bytes.concat(rem).flatMap(n=>Array.from({length:8},(_,i)=>(n>>>(7-i))&1));
 const m:boolean[][]=Array.from({length:size},()=>Array(size).fill(false));const fixed:boolean[][]=Array.from({length:size},()=>Array(size).fill(false));const set=(x:number,y:number,v:boolean)=>{if(x>=0&&y>=0&&x<size&&y<size){m[y][x]=v;fixed[y][x]=true}};
 for(const [cx,cy] of [[3,3],[size-4,3],[3,size-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){let d=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,d!==2&&d!==4)}
 for(let i=8;i<size-8;i++){set(i,6,i%2===0);set(6,i,i%2===0)}for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(30+x,30+y,Math.max(Math.abs(x),Math.abs(y))!==1);
 const format=0x77c4;const b=(i:number)=>Boolean(format>>>i&1);for(let i=0;i<=5;i++)set(8,i,b(i));set(8,7,b(6));set(8,8,b(7));set(7,8,b(8));for(let i=9;i<15;i++)set(14-i,8,b(i));for(let i=0;i<8;i++)set(size-1-i,8,b(i));for(let i=8;i<15;i++)set(8,size-15+i,b(i));set(8,size-8,true);
 let k=0;let up=true;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let v=0;v<size;v++){const y=up?size-1-v:v;for(let j=0;j<2;j++){const x=right-j;if(!fixed[y][x]){m[y][x]=Boolean((stream[k++]??0)^((x+y)%2===0?1:0))}}}up=!up}return m;
}
