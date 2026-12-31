import assert from 'node:assert/strict';
import fs from 'node:fs';
const catalog=JSON.parse(fs.readFileSync('lib/catalog.json'));
const bank=JSON.parse(fs.readFileSync('lib/bank.json'));
assert.equal(catalog.length,209);assert.equal(bank.length,209);assert.equal(new Set(catalog.map(c=>c.section)).size,24);
assert.equal(new Set(catalog.map(c=>c.id)).size,209);
assert.equal(catalog.filter(c=>c.kind==='charade').length,6);
const ids=new Set();
for(const cat of bank){
 const summary=catalog.find(c=>c.id===cat.id);assert.equal(summary?.name,cat.name);
 assert(fs.statSync('public/illustrations/'+cat.id+'.webp').size>1000);
 assert.equal(cat.questions.length,summary.questionCount);
 if(summary.kind==='trivia')assert.equal(new Set(cat.questions.map(q=>q.q)).size,cat.questions.length,cat.id);
 for(const p of [200,400,600])assert(cat.questions.filter(q=>q.points===p).length>=2);
 for(const q of cat.questions){assert(q.q.trim());assert(q.a.trim());assert(!ids.has(q.id));ids.add(q.id);assert(!q.q.includes('أجب عن الجزأين'));assert((q.q.match(/؟/g)||[]).length<=1);
 if(q.kind==='charade'){assert(!q.q.includes(q.a));assert(['ar','en'].includes(q.language));}
 if(q.media){for(const k of ['clue','original'])assert(fs.statSync('public'+q.media[k]).size>1000);assert(q.media.source.startsWith('https://'));assert.notEqual(q.media.clue,q.media.original);}
 }
}
assert.equal(ids.size,1258);assert.equal(bank.find(c=>c.id==='c207').questions.length,10);
console.log('PASS: 209 cards, 1258 single questions, 6 charade categories and ten real product photographs, distinct concealed/original asset paths.');
const media=JSON.parse(fs.readFileSync('lib/media-context.json'));
const specific=JSON.parse(fs.readFileSync('lib/question-subjects.json'));
assert.equal(media.sectionKey,undefined,'no category-wide fallback');
assert.equal(specific.c001q1.term,'علم الكويت');
assert.equal(specific.c001q2.term,'أبراج الكويت');
assert.equal(specific.c001q3.term,'جزيرة فيلكا');
assert.equal(specific.c001q4.term,'جزيرة بوبيان');
for(const [id,s] of Object.entries(specific)){
 const question=bank.flatMap(c=>c.questions).find(x=>x.id===id);
 assert.equal(s.q,question.q,'specific image must correspond to current question: '+id);
}
for(const [term,key] of Object.entries(media.known)){
 const p=media.photos[key];assert(p,term);
 assert(fs.statSync('public'+p.url).size>500,term);
 assert(p.page.startsWith('https://'));
}
assert(!fs.readFileSync('app/question-media.tsx','utf8').includes('contextualPhoto'));
console.log('PASS: explicit per-question topics and exact source photo mappings; no section fallback.');
