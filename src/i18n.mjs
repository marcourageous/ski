// 把程式裡的中文抽成可翻譯的句子。node src/i18n.mjs in.js out.js msgs.json
// 規則：樣板字串依 HTML 區塊切開，數字和變數變成 {0}{1}，行內標籤（b、i、small、br）留在句子裡。編號是中文原句的雜湊，跟程式碼順序無關
import fs from "fs";import {createRequire} from "module";
const rq=createRequire(process.env.ACORN||import.meta.url),acorn=rq("acorn");
const CJ=/[\u3040-\u30ff\u4e00-\u9fff]/,SKIP=new Set(["あり","なし",..."区条号階広沢国"]);
export const hash=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const INL=/^<\/?(b|i|small|br|strong)>$/;
export function transform(src){const M={},ast=acorn.parse(src,{ecmaVersion:2023});
 const kids=n=>{const o=[];for(const k in n)if(k!="type"){const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&x.type&&o.push([k,x]));else if(v&&v.type)o.push([k,v])}return o.sort((a,b)=>a[1].start-b[1].start)};
 const isStr=n=>n.type=="TemplateLiteral"||n.type=="Literal"&&typeof n.value=="string";
 const flat=n=>{if(n.type=="BinaryExpression"&&n.operator=="+"){return[...flat(n.left),n.right.type=="BinaryExpression"&&n.right.operator=="+"&&0?0:n.right]}return[n]};
 const parts=n=>{ // 變成 [字串 | {code}] 
  if(n.type=="Literal")return[n.value];
  if(n.type=="TemplateLiteral"){const o=[];n.quasis.forEach((q,i)=>{o.push(q.value.cooked);if(n.expressions[i])o.push({c:gen(n.expressions[i]),n:n.expressions[i]})});return o}
  return[{c:gen(n),n}]};
 const q=s=>JSON.stringify(s);
 function emit(ps){ // 切成區塊
  const out=[];let run=[],st=0,qt="";const lit=s=>{if(s)out.push(q(s))};
  const flush=()=>{let a=run;run=[];const has=a.some(x=>typeof x=="string"&&CJ.test(x.replace(/<[^>]*>/g,"")));
   if(!has){let b="";for(const x of a)if(typeof x=="string")b+=x;else{lit(b);b="";out.push(`(${x.c})`)}lit(b);return}
   const big=x=>typeof x!="string"&&/<(div|h[1-4]|p|button|span|label|ol|details|a)[\s>]/.test(x.c);
   // 只有標點隔開、內容是整塊 HTML 的運算式留在句子外面
   const segs=[[]];for(const x of a){if(big(x)){segs.push([x]);segs.push([])}else segs.at(-1).push(x)}
   for(const g of segs){if(g.length==1&&big(g[0])){out.push(`(${g[0].c})`);continue}let s="",A=[];for(const x of g)if(typeof x=="string")s+=x;else{s+=`{${A.length}}`;A.push(x.c)}
    const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/);if(!CJ.test(m[2])){let r=s.split(/\{(\d+)\}/);r.forEach((t,i)=>i%2?out.push(`(${A[t]})`):lit(t));continue}
    if(SKIP.has(m[2])){lit(s);continue}lit(m[1]);const id=hash(m[2]);M[id]=m[2];out.push(`_t(${q(id)}${A.map(c=>","+c).join("")})`);lit(m[3])}};
  const tag=[];let tg="";
  for(const p of ps){if(typeof p!="string"){run.push(p);continue}
   let i=0;while(i<p.length){
    if(st==0){const j=p.indexOf("<",i);if(j<0||!/^<\/?[a-z]/i.test(p.slice(j,j+3))){const e=j<0?p.length:j+1;run.push(p.slice(i,e));i=e;continue}
     if(j>i)run.push(p.slice(i,j));const m=p.slice(j).match(/^<\/?(b|i|small|br|strong)>/);if(m){run.push(m[0]);i=j+m[0].length;continue}flush();st=1;i=j;continue}
    if(st==1){ // 標籤裡，等 > 或引號
     const m=p.slice(i).match(/^[^>"]*/)[0];if(m)run.push(m);i+=m.length;if(i>=p.length)break;if(p[i]==">"){run.push(">");i++;flushRaw();st=0}else{run.push('"');i++;flushRaw();st=2}continue}
    if(st==2){const j=p.indexOf('"',i);const e=j<0?p.length:j;if(e>i)run.push(p.slice(i,e));i=e;if(j>=0){flush();run.push('"');i++;st=1}continue}}}
  if(st==1)flushRaw();else flush();
  function flushRaw(){for(const x of run)typeof x=="string"?lit(x):out.push(`(${x.c})`);run=[]}
  const mg=[];for(const x of out)if(x[0]=='"'&&mg.length&&mg.at(-1)[0]=='"')mg[mg.length-1]=q(JSON.parse(mg.at(-1))+JSON.parse(x));else mg.push(x);if(!mg.length)mg.push('""');if(mg[0][0]!='"'&&!mg[0].startsWith("_t("))mg.unshift('""');return mg.length==1?mg[0]:`(${mg.join("+")})`}
 const hasC=n=>{let r=false;(function w(x,top){if(isStr(x)){if(x.type=="Literal"?CJ.test(x.value):x.quasis.some(z=>CJ.test(z.value.cooked)))r=true}})(n);return r};
 function gen(n,ctx){
  if(n.type=="BinaryExpression"&&n.operator=="+"){const L=flat(n);const k=L.findIndex(isStr);if(k>=0&&L.some(hasC)){const pre=L.slice(0,k);const ps=[];if(pre.length)ps.push({c:pre.map(x=>gen(x)).join("+"),n:pre[0]});L.slice(k).forEach(x=>ps.push(...(isStr(x)?parts(x):[{c:gen(x),n:x}])));return emit(ps)}}
  if(isStr(n)){if(ctx=="cmp"||ctx=="key")return src.slice(n.start,n.end);if(hasC(n))return emit(parts(n));if(n.type=="Literal")return src.slice(n.start,n.end)}
  const ks=n.type=="TaggedTemplateExpression"?[]:kids(n);let o="",p=n.start;for(const[k,c]of ks){if(c.start<p)continue;o+=src.slice(p,c.start);const key=n.type=="Property"&&k=="key"&&!n.computed;o+=gen(c,key?"key":0);p=c.end}return o+src.slice(p,n.end)}
 return{code:gen(ast),M}}
if(process.argv[2]){const r=transform(fs.readFileSync(process.argv[2],"utf8"));fs.writeFileSync(process.argv[3],r.code);fs.writeFileSync(process.argv[4],JSON.stringify(r.M,null,0));console.log(Object.keys(r.M).length,"句",Object.values(r.M).join("").length,"字")}
