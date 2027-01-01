// node src/test_sw.js [sw.js] — run the generated worker against isolated CacheStorage.
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const scope="https://example.org/map/",handlers={},deleted=[],entries=new Map();
const cache={addAll:async files=>files.forEach(f=>{assert.equal(f.cache,"reload");entries.set(new URL(f.url,scope).href,f.url)}),
 match:async req=>entries.get(req.url),put:async(req,x)=>entries.set(req.url,x)};
let name,offline=false;
const self={registration:{scope},addEventListener:(k,h)=>handlers[k]=h,skipWaiting:()=>{},clients:{claim:()=>{}}};
vm.runInNewContext(fs.readFileSync(process.argv[2]||"dist/sw.js","utf8"),{self,URL,Request:class{constructor(url,o){Object.assign(this,o,{url})}},location:new URL(scope+"sw.js"),
 caches:{open:async k=>(name=k,cache),keys:async()=>["niseko-another-app",name.replace(/[0-9a-f]{10}$/,"0123456789"),name],delete:k=>deleted.push(k)},
 fetch:async req=>{if(offline)throw Error("offline");return {ok:true,clone:()=>req.url}},
 setTimeout:(f,ms)=>setTimeout(f,1)});
async function run(k,url){
 let result;const work=[];
 handlers[k]({request:{method:"GET",url:new URL(url,scope).href},respondWith:p=>result=p,waitUntil:p=>work.push(p)});
 await Promise.all(work);return result;
}
(async()=>{
 await run("install","");await run("activate","");
 assert(!deleted.includes("niseko-another-app"),"worker must not delete another map's cache");
 assert.equal(deleted.length,1);assert(!deleted.includes(name));
 assert.equal(await run("fetch","../unrelated.json"),undefined);
 await run("fetch","maps/ru.js");await run("fetch","maps/t3-9.webp");await run("fetch","lang/ja.js?v=2");
 offline=true;
 assert.equal(await run("fetch","./"),"./");
 assert.equal(await run("fetch","maps/ru.js"),scope+"maps/ru.js");
 assert.equal(await run("fetch","maps/t3-9.webp"),scope+"maps/t3-9.webp");
 assert.equal(await run("fetch","lang/ja.js?v=2"),scope+"lang/ja.js?v=2");
 await assert.rejects(run("fetch","lang/ja.js?v=1"));
 console.log("SW OK");
})().catch(e=>{console.error(e.message);process.exitCode=1});
