// npm test：先 npm run build，再同時跑全部檢查。npm test -- all 會測每一種語言
import{spawn}from"node:child_process";import fs from"node:fs";import os from"node:os";
const P="dist/index.html";if(!fs.existsSync(P)){console.error("先執行 npm run build");process.exit(1)}
const all=process.argv.includes("all"),langs=all?fs.readdirSync("dist/lang").map(f=>f.slice(0,-3)).filter(l=>!["en","zh-Hans"].includes(l)):["ja","ar"];
const J=[["公開檢查","node",["src/test_public.mjs"]],["資料","python",["src/test_data.py"]],["介面","node",["src/test_app.js",P]],["26 個雪場","node",["src/test_profiles.js",P]],["求助","node",["src/test_rescue.js",P]],["離線","node",["src/test_sw.js"]],["官網讀取","node",["src/test_collect.mjs"]],...langs.map(l=>["語言 "+l,"node",["src/test_app.js",P],{LANG_T:l}])];
let bad=0;const run=([n,c,a,e])=>new Promise(ok=>{const t=Date.now(),p=spawn(c,a,{env:{...process.env,PYTHONUTF8:"1",...e}});let o="";p.stdout.on("data",d=>o+=d);p.stderr.on("data",d=>o+=d);p.on("error",x=>{o+=x});p.on("close",k=>{const f=k!==0;bad+=f;console.log(`${f?"FAIL":"PASS"} ${n}（${((Date.now()-t)/1000).toFixed(1)} 秒）`);if(f)console.log(o.split("\n").filter(l=>!/^PASS/.test(l)).slice(-40).join("\n"));ok()})});
const q=[...J];await Promise.all(Array.from({length:Math.max(2,Math.min(4,os.cpus().length))},async()=>{while(q.length)await run(q.shift())}));
console.log(bad?`${bad} 項沒過`:`全部通過：${J.length} 項`);process.exitCode=bad?1:0;
