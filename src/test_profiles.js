// Offline deterministic regression matrix. Run with node src/test_profiles.js [dist/index.html] [report.json].
// Share the existing mock canvas and empty storage. The VM has no cookies, account or usable transport.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const file=path.resolve(process.argv[2]||path.join(__dirname,"../dist/index.html"));
const source=fs.readFileSync(path.join(__dirname,"test_app.js"),"utf8");
const start=source.indexOf("const js=fs.readFileSync"),stop=source.indexOf("if(LGC){");
if(start<0||stop<=start)throw Error("Missing test_app.js sandbox");
const {box,FD,NOW}=new Function("fs","path","vm","file","process",source.slice(start,stop)+"\nreturn {box,FD,NOW}")(fs,path,vm,file,{env:{}});
const run=code=>vm.runInContext(code,box),T=box.__t,{st,GO,OS,LV}=T;
if(T.PH.k||box.navigator.onLine!==false)throw Error("Use a local analytics-free build");
// Resorts outside their season on the test date: check that first, then test their rules as if open.
const shut=[];
const report=[],origin=()=>run("gB()[0]"),html=()=>box.document.getElementById("body").innerHTML;
const times=Array.from({length:7},(_,i)=>new Date(NOW+(i-1)*864e5+9*36e5).toISOString().slice(0,10)).flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00"));
const fc=(g=18,s=0,c=-8,r=0)=>({t:times,at:NOW,g:times.map(()=>g),s:times.map(()=>s),c:times.map(()=>c),cc:times.map(()=>4),rn:times.map(()=>r)});
const all=run("pmAllR()"),names=all.map(x=>x.k),regions=T.RGS.filter(g=>g.id!="me");
for(const g of T.RGS)for(const r of g.r)if(r.se&&("2026-12-28"<r.se[0]||"2026-12-28">r.se[1])){if(!shut.some(x=>x.k==r.k))shut.push({k:r.k,ok:T.gEval({...r,m:30},0,660).cl===1});delete r.se}
for(const r of all)if(shut.some(x=>x.k==r.k))delete r.se;
const fake=(k,x)=>{OS.r={[k]:{at:"2026-12-28 10:55",got:NOW,on:0,all:4,w:0,...x}}};
const reset=()=>{FD.t=NOW;T.rOut();st.pin=st.me=null;st.fd=st.fx=st.pw=st.pd=st.up=0;st.route=null;st.closed.clear();
 run("localBase=null;cxK=null;rG0=null;PM.k='';PM.ex=0;PM.in=0;PM.L={};HM=null;st.onl=null;jStart();for(const k of Object.keys(JBOARD))delete JBOARD[k]");
 Object.assign(st.g,{r:"yotei",b:"hf",max:180,t:null,d:0});Object.assign(LV,{lift:{},wx:{},run:{},err:0,t:0,day:""});OS.r={};GO.h=Object.fromEntries(names.map(k=>[k,fc()]))};
let row;
function check(group,title,fn){let ok=false,error="";try{ok=!!fn()}catch(e){error=e.message.slice(0,180)}
 row.tests++;row.groups[group]=(row.groups[group]||0)+1;if(!ok)row.failures.push({group,title,error})}
const valid=()=>!/(undefined|NaN|\bnull\b|Infinity)/.test(html());
const openMap=k=>{let map;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps",k+".js"),"utf8"))(x=>map=x);T.rSet(map);T.rPage();return map};
const choose=k=>{const g=regions.find(g=>g.r.some(x=>x.k==k)),x=g.r.find(x=>x.k==k);Object.assign(st.g,{r:g.id,t:k,b:Object.keys(x.m).sort((a,b)=>x.m[a]-x.m[b])[0],max:180,d:0});return T.gR().find(x=>x.k===k)};
async function matrix(){
 for(const entry of all){
  reset();const k=entry.k,r=choose(k),key=JSON.stringify(k);
  report.push(row={k,name:r.n,map:k=="ns"?"Niseko":T.RM.includes(k)?"trail":"overview",tests:0,groups:{},failures:[]});
  const ev=(d=0,t=660)=>T.gEval(r,d,t),wx=()=>T.wxOf(k);
  const sh=shut.find(x=>x.k==k);if(sh)check("driver","outside the season it is closed, whatever the wind",()=>sh.ok);
  check("driver","region selection",()=>{T.gShow();return T.gDecide(0,660).t.r.k===k&&html().includes(r.n)&&valid()});
  check("driver","all departure bases",()=>regions.filter(g=>g.r.some(x=>x.k===k)).every(g=>g.b.every(([b])=>{
   Object.assign(st.g,{r:g.id,b,t:k});let x=T.gR().find(z=>z.k===k);return x.m===g.r.find(z=>z.k===k).m[b]&&[60,90,120,180].every(max=>T.gRank(1,660,max).some(o=>o.r.k===k)===(x.m<=max))
  })));
  choose(k);
  check("driver","maps by explicit car action",()=>{T.gShow();return k==="ns"?!html().includes("travelmode=driving"):html().includes(encodeURIComponent(T.NAV[k][0]))});
  check("firstVisit","no bogus ski or shuttle elsewhere",()=>html().includes('id="journey"')===(k==="ns"));
  check("firstVisit","correct zoom target",()=>run("zoomTarget(rR("+key+").p)?.k")===k);
  check("instructor","wind threshold 49.9 vs 50",()=>{GO.h[k]=fc(49.9);const x=ev(1);GO.h[k]=fc(50);return x.s===1&&ev(1).s===0});
  check("instructor","wind gap bounded on both sides",()=>{const f=GO.h[k]=fc(60);for(const h of [11,12,13])f.g[48+h]=18;const x=ev(1);return x.s===1&&x.why.includes("11")&&x.why.includes("14")});
  check("driver","after service even if clear",()=>{GO.h[k]=fc();return ev(0,930).s===0&&ev(0,930).late});
  check("snowboard","sun on resort map",()=>{GO.h[k]=fc();return !!wx()?.bb&&!wx().o.late});
  check("snowboard","rain overrides sun",()=>{GO.h[k]=fc(15,0,2,1);return !!wx()?.rn&&!wx().bb});
  check("snowboard","storm and ice powder tests",()=>{GO.h[k]=fc(52,1);return !!wx()?.bz&&ev(1).s===0});
  check("snowboard","cold new snow",()=>{GO.h[k]=fc(10,1);return T.pEval(r,1,600).pw>=3});
  check("snowboard","missing overnight snow is not a measured zero",()=>{GO.h[k]=fc(10,1);GO.h[k].s[28]=null;return !T.pEval(r,0,600).pw});
  check("snowboard","missing overnight temperature",()=>{GO.h[k]=fc(10,1);GO.h[k].c[29]=null;return !T.pEval(r,0,600).pw});
  check("offline","stale forecast cannot rank",()=>{GO.h[k]=fc();GO.h[k].at-=10800001;return ev().s<0&&!wx().any});
  check("offline","missing forecast is unknown",()=>{delete GO.h[k];T.gShow();return ev().s<0&&valid()});
  check("offline","late arrival cannot be overridden by missing forecast",()=>ev(0,950).late&&ev(0,950).s===0);
  check("offline","broken weather data",()=>{GO.h[k]={at:NOW,t:times};return ev().s<0&&!wx().any});
  GO.h[k]=fc(14,1);
  if(k!=="ns"){
   check("instructor","closed resort",()=>{fake(k,{});return ev().s===0&&T.pBest(T.pRank(0,660))?.r.k!==k});
   check("family","standby is not partial opening",()=>{fake(k,{w:4});T.gShow();return !html().includes("開一部分")&&T.pBest(T.pRank(0,660))?.r.k!==k&&!html().includes("但要看時間")});
   check("instructor","unknown status",()=>{fake(k,{invalid:true});return ev().s<0&&ev().invalid});
   check("instructor","stale status cannot close",()=>{fake(k,{got:NOW-36e5});return !ev().live});
   check("driver","no wind forecast plus official open but already late",()=>{delete GO.h[k];fake(k,{on:4});return T.gEval({...r,m:65},0,880).s===0});
  }
  reset();choose(k);GO.h[k]=fc(17,1);
  check("snowboard","flat sections respect slope and length",()=>run("(FX["+key+"]||[]).every(x=>x.ps[0]>=200&&x.ps[1]>8&&x.ps[1]<=13&&x.l!=3)"));
  check("snowboard","only recommend with rider evidence",()=>run("fxRank(1,540).every(o=>!!gtR(o.r)?.src?.length)"));
  check("driver","all-island card",()=>{run("PM.ex=1;pmExSet();pmExEval()");T.pmCard(k);return html().includes(r.n)&&valid()});
  check("firstVisit","overview has correct map affordance",()=>T.RM.includes(k)?html().includes('data-a="rz"'):!html().includes('data-a="rz"'));
  if(r.ex){
   check("family","expert warning visible before choosing",()=>html().includes("高手限定")||html().includes("不適合初中級"));
   check("family","no auto-recommendation of expert-only terrain",()=>{for(const z of T.gR())if(z.k!==k)GO.h[z.k]=fc(65);st.g.t=null;st.g.d=1;T.gShow();return !html().includes("首選 "+r.n)&&T.gDecide(1,540).alt?.r.k!==k});
  }
  if(r.sm)check("family","small resort label on map card",()=>html().includes("小雪場"));
  reset();
  if(row.map==="trail"){
   check("firstVisit","trail file, runs, lifts and category",()=>{const m=openMap(k);return m.k===k&&m.runs.length&&valid()&&html().includes(r.n)});
   check("instructor","on-site weather stays local",()=>{T.ctx();return T.gR().find(z=>z.k===k)?.m===0});
   check("instructor","on-site departure beats previous target",()=>{st.g.t="ns";run("jStart()");return T.gDecide(0,660).t.r.k===k});
   if(T.RLK[k])check("driver","each official lift gets its own line, word and colour",()=>{
    const m=openMap(k),names=Object.keys(T.RLK[k]).filter(n=>n[0]!="@"),codes="RDBTCX",words={R:"運行中",D:"減速運行",B:"準備中",T:"暫停，等天氣",C:"今天收班",X:"停駛"};
    T.gTake({r:{[k]:{on:1,w:0,all:2,at:"2026-12-28 10:55",got:NOW,L:names.map((n,i)=>[n,codes[i%6],"9:00","16:00",""])}}});
    const b=T.rBoard(k),h=T.rLifts();if(!b||b.rest.length||b.rows.length!==names.length)return false;
    T.rPaint();
    return names.every((n,i)=>[].concat(T.RLK[k][n]).every(j=>m.lifts[j]&&b.on[j].n===n&&(T.rLift(j),html().includes(words[codes[i%6]]))))&&names.every((n,i)=>h.includes(words[codes[i%6]]));
   });
   if(T.RLK[k])check("offline","an old official reading paints nothing as running",()=>{const o=OS.r[k];FD.t=NOW+46*6e4;try{return !T.rBoard(k)&&!T.rLifts().includes("運行中")}finally{FD.t=NOW}});
   check("snowboard","all run and lift details",()=>{const m=T.RZ();return m.runs.every((x,i)=>{T.rRun(i);return valid()})&&m.lifts.every((x,i)=>{T.rLift(i);return valid()})});
  }
  reset();choose(k);
  check("family","itinerary forecasts and estimates",()=>{const p=T.plRow({o:"2026-12-29",k,t:510,a:"H",n:""});return p.f&&p.nm.includes(r.n)&&p.go.length&&!/NaN|undefined/.test(p.go.join())});
  check("offline","no live data on future day",()=>{fake(k,{on:4});return !ev(1).live});
  check("driver","no phantom Hirafu origin from other regions",()=>{Object.assign(st.g,{r:k==="nn"?"central":"donan",b:k==="nn"?"fu":"hk"});run("pmExSet()");const x=T.PM.R.find(x=>x.k===k);return !T.PM.home&&(T.gR().some(y=>y.k==k)||x.r.m==null)});
  if(k==="ns"){
   reset();
   const board=(status,age=0)=>run(`(()=>{const t=Date.now(),lift={};D.lifts.forEach((l,i)=>lift[i]={t:t-4*3600000,s:${JSON.stringify(status)},o:"08:30",c:"15:00"});for(const a of Object.keys(AID))JBOARD[a]={at:t-${age},lift};return jUpper()})()`);
   check("instructor","current bulletin vs older lift change",()=>{const u=board("SUSPENDED");return u.off===14&&ev().s===0&&ev().live});
   check("instructor","current standby bulletin",()=>{board("STANDBY");return ev().wait&&T.gDecide(0,660).alt?.r.k!=="ns"});
   check("instructor","shared lift counted once and not route permission",()=>{board("OPERATION_SLOWED");const a=ev();return a.live&&a.s===2&&a.why.includes("27／27")&&a.why.includes("14")&&!run("operating(3)")});
   check("instructor","current bulletin mixed lower and upper",()=>{board("OPERATING");run('D.lifts.forEach((l,i)=>{if(l.up)JBOARD[l.r].lift[i].s="TODAY_CLOSED"})');return ev().live&&ev().s===1&&ev().why.includes("上層全停")});
   check("instructor","unrecognized bulletin code not open",()=>{board("NEW_CODE");return ev().invalid&&ev().s<0});
   check("offline","stale bulletin cannot indicate open",()=>{board("OPERATING",361000);return !ev().live&&run("jUpper().unknown===14")});
   reset();
   check("firstVisit","distant location is not a mountain",()=>run("st.me={x:200000,y:-70000,acc:5,at:Date.now()};!jMountain('me')"));
   check("firstVisit","old location does not change region",()=>run("st.me={lat:NAV.fu[1],lon:NAV.fu[2],at:Date.now()-360000,acc:10};!ctxK()"));
   check("family","hotel in a different base",()=>run("st.me=null;st.pin={x:PO.hilton.x,y:PO.hilton.y};jStart();JY.zone==='V'&&!jMountain(JY.a)"));
   reset();
   check("family","no green-route black or red runs",()=>{const p=T.solve("lb:2","la:0",650,{max:1,nobus:1});return p&&p.legs.every(g=>g.k!=="ski"||g.l===1)});
   check("family","shuttle has no lifts",()=>run('best("poi:hilton","poi:h308",600,{mode:"bus",strict:true,max:1}).legs.every(g=>["walk","bus"].includes(g.k))'));
   check("instructor","after last shuttle",()=>!run('best("poi:hilton","poi:h308",1330,{mode:"bus",strict:true,max:1})'));
   reset();Object.assign(st.g,{r:"donan",b:"hk",t:"nn",d:1});run("PM.ex=1;pmExSet();pmExEval()");T.pmCard("ns");
   await T.gAct("gt","ns");
   check("firstVisit","Niseko directions from another region",()=>html().includes('id="journey"')&&st.g.d===0);
  }
 }
 const counts={};let total=0,failed=0;
 for(const r of report){total+=r.tests;failed+=r.failures.length;for(const {title,error}of r.failures){const key=title+(error?" : "+error:"");(counts[key]??=[]).push(r.k)}}
 console.log(JSON.stringify({resorts:report.length,total,failed}));for(const [key,list]of Object.entries(counts))console.log(key,list.length,list.slice(0,3).join(","));
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,2));
 if(failed||report.length!==26||new Set(names).size!==26)process.exitCode=1;
}
matrix().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1});
