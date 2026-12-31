import context from './media-context.json';
export type SourcePhoto={url:string;page:string;title?:string;label?:string};
const normalize=(s:string)=>s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064b-\u065f]/g,'').trim();
const keys=new Map(Object.entries(context.known).map(([k,v])=>[normalize(k),v]));
export function knownPhoto(term:string):SourcePhoto|undefined{
 const key=keys.get(normalize(term));
 return key?(context.photos as Record<string,SourcePhoto>)[key]:undefined;
}
