/* ---------- 去哪滑：風太大就換雪場 ---------- */
// 加地區只要加 regions.json。b 出發地，m 從各出發地開車分鐘（OSRM 路網時間 ×1.3 當冬天，2026-12-26 算），p 座標，u 官方頁，se 營業期間，sm 小雪場，ex 只適合高手，lt 這季只開一部分，j 最近有量雪的氣象廳測站（編號、名稱、公里，18 公里內），jo 氣象廳天氣說明的地區編號
// 判斷順序：營業期間 → 官方狀態（二世谷直接讀，其他由 collector/collect.mjs 代讀）→ 陣風預報。單位 km/h
const RGS=/*REGIONS*/[],WSTOP=50,WCARE=43,GO={a:{},at:0,h:null,k:0},OS={wx:{},t:0,r:{},snow:{}};
// Cache age belongs to each resort. Loading another region cannot refresh it.
const forecastOf=r=>{
 const f=GO.h&&GO.h[r.k];
 return f&&Array.isArray(f.t)&&Array.isArray(f.g)&&Array.isArray(f.s)&&(!Object.hasOwn(f,"at")||recent(f.at,108e5))?f:null;
};
try{
 const o=JSON.parse(localStorage.getItem("nskG")||"{}");
 GO.h=Object.fromEntries(Object.entries(o.h||{}).filter(([k,f])=>f&&recent(f.at,108e5)&&
  ["t","g","s","c"].every(n=>Array.isArray(f[n]))));
 GO.a=o.a||{};
}catch(e){}
_dd(RGS);st.g={d:0,max:120,t:null,r:"yotei",b:"hf"};try{const o=JSON.parse(localStorage.getItem("nskGo")||"{}");if(typeof o.r=="string")Object.assign(st.g,o,{d:0});if(![60,90,120,180].includes(st.g.max))st.g.max=120}catch(e){}
const gRG=()=>RGS.find(x=>x.id==st.g.r)||RGS[0],gB=()=>{const b=gRG().b;return b.find(x=>x[0]==st.g.b)||b[0]};let gC={};
// Without a routing service use the same distance estimate as My Place.
const gOrigin=()=>localBase&&gRG().r.find(x=>x.k==localBase);
function gR(){
 const g=gRG(),b=gB()[0],origin=gOrigin(),k=g.id+":"+b+":"+(origin?origin.k:"");
 if(gC[k])return gC[k];
 const minutes=x=>{
  if(!origin)return x.m[b];
  if(x.k==origin.k)return 0;
  const [a,c]=NAV[origin.k].slice(1);
  const km=Math.min(...(x.k=="ns"?NS4:[x.k]).map(id=>hKm(a,c,...(NAV[id]?NAV[id].slice(1):x.p))));
  return Math.max(5,Math.round(km*1.8/5)*5);
 };
 return gC[k]=g.r.map(x=>({...x,m:minutes(x),hub:x.m[b]}));
}
const originName=()=>esc(gOrigin()?gOrigin().n:gB()[1]);
const originNote=()=>gOrigin()?`<p class="mut">${originName()} · ${"預估"}</p>`:"";
const gSave=()=>{try{const{d,...o}={...st.g,...(rG0||{})};localStorage.setItem("nskGo",JSON.stringify(o))}catch(e){}};
const gLoadPending=new Map();
function gLoad(force,R0){
 const id=(R0||gR()).map(r=>r.k).join(",")+(R0?"#":gRG().id);
 if(gLoadPending.has(id))return gLoadPending.get(id);
 const task=gLoadRead(force,R0).finally(()=>gLoadPending.delete(id));
 gLoadPending.set(id,task);return task
}
async function gLoadRead(force,R0){const id=R0?"pl":gRG().id;GO.a=GO.a||{};if(!force&&GO.h&&recent(GO.a[id],9e5)&&(R0||gR()).every(r=>GO.h[r.k]&&GO.h[r.k].c&&GO.h[r.k].cc))return true;const R=R0||gR(),c=new AbortController(),k=setTimeout(()=>c.abort(),9000);try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${R.map(x=>x.p[0])}&longitude=${R.map(x=>x.p[1])}&hourly=wind_gusts_10m,snowfall,temperature_2m,cloud_cover,rain&past_days=1&forecast_days=6&timezone=Asia%2FTokyo&wind_speed_unit=kmh`,{signal:c.signal,cache:"no-store"});if(!r.ok)throw 0;const j=[].concat(await r.json());if(j.length!=R.length||!j.every(x=>["time","wind_gusts_10m","snowfall","temperature_2m"].every(n=>Array.isArray(x?.hourly?.[n]))))throw 0;GO.h=GO.h||{};j.forEach((x,i)=>GO.h[R[i].k]={at:Date.now(),t:x.hourly.time,g:x.hourly.wind_gusts_10m,s:x.hourly.snowfall,c:x.hourly.temperature_2m,cc:x.hourly.cloud_cover,rn:x.hourly.rain});GO.a[id]=Date.now();try{localStorage.setItem("nskG",JSON.stringify({a:GO.a,h:GO.h}))}catch(e){}return true}catch(e){return false}finally{clearTimeout(k)}}
// 其他雪場的官方狀態。官網不准別的網頁直接讀，所以由 GitHub 每 5 分鐘代讀；代讀停了，有 y 編號的雪場改直接讀
const gStr=v=>typeof v=="string"?v.slice(0,16):"",gInt=v=>Number.isInteger(v)&&v>=0&&v<99?v:0;
// Surface, snowfall window and snow depth are independent. No interpolation across a ridge.
function takeSnow(k,v){
 if(!["ki","ko"].includes(k)||!v||!recent(v.t,12*36e5)||jpDay(v.t)!==day()||v.t<(OS.snow[k]?.t||0))return;
 const cm=Number.isFinite(v.cm)&&v.cm>=0&&v.cm<=300?v.cm:null;
 const q=typeof v.q==="string"?v.q.trim().slice(0,32):"";
 const pow=/^(粉雪|パウダー(?:スノー)?|powder(?: snow)?)$/i.test(q)?true:/^(圧雪|湿雪|ザラメ(?:雪)?|アイスバーン|シャーベット|wet snow|ice|packed snow)$/i.test(q)?false:null;
 if(cm!==null||pow!==null)OS.snow[k]={t:v.t,cm,pow};
}
// 代讀的官方雪況回報（手寫看板）。格式見 collector/collect.mjs；每格都再檢查一次，怪的就當沒寫
function takeWx(W){
 if(!W||typeof W!="object")return;
 const n=(v,a,b)=>typeof v=="number"&&v>=a&&v<=b?v:null,s=(v,m)=>typeof v=="string"?v.slice(0,m):"",cell=x=>({sn:n(x?.sn,0,1000),d:n(x?.d,0,300),c:n(x?.c,-50,35),w:s(x?.w,12),q:s(x?.q,16)});
 for(const k of WBX){const v=Object.hasOwn(W,k)?W[k]:null;if(!v||!recent(v.t,1296e5)||v.t<(OS.wx[k]?.t||0)||!Array.isArray(v.r)||!v.r.length||v.r.length>4)continue;
  OS.wx[k]={t:v.t,d:v.d?1:0,u:v.u?1:0,sky:s(v.sky,16),a:cell(v.a),r:v.r.map(x=>({...cell(x),p:[0,1,2].includes(x?.p)?x.p:2,n:s(x?.n,16),j:s(x?.j,16)}))}}
}
// Lift status GitHub read for the other resorts counts for 15 minutes. After that it is unknown, never "still open".
const GOT=9e5;
function gTake(o){takeShared(o?.ns);takeSnow("ko",o?.snow?.ko);takeWx(o?.wx);if(!o||!o.r)return;for(const k in o.r){const x=o.r[k];if(x?.invalid===true&&recent(x.got,GOT)&&x.got>=((OS.r[k]||{}).got||0)){OS.r[k]={invalid:true,got:x.got};continue}if(x&&gInt(x.all)&&Object.hasOwn(x,"on")&&Number.isInteger(x.on)&&x.on>=0&&x.on<=x.all&&recent(x.got,GOT)&&x.got>((OS.r[k]||{}).got||0))OS.r[k]={on:gInt(x.on),w:gInt(x.w),all:gInt(x.all),at:gStr(x.at),p:x.p?1:0,y:x.y?1:0,got:+x.got,L:gRows(x.L)}}}
// One official lift: [name, state, from, to, reason]. A list with one unreadable row is not trusted at all.
const LK={R:"OPERATING",D:"OPERATION_SLOWED",B:"STANDBY",T:"OPERATION_TEMPORARILY_SUSPENDED",C:"TODAY_CLOSED",X:"SUSPENDED"},gNoCount=/エスカレ|ロープリフト|休止/;
function gRows(L){
 if(!Array.isArray(L)||!L.length||L.length>60||!L.every(v=>Array.isArray(v)&&typeof v[0]=="string"&&v[0].trim()&&Object.hasOwn(LK,v[1])))return [];
 return L.map(v=>[v[0].slice(0,40),v[1],clockTime(v[2]),clockTime(v[3]),v[4]=="w"?"w":""])
}
// The state now. Before opening a running lift is on standby, after the last ride it is closed.
// Without posted hours, a daytime notice says nothing about the evening.
function gLift([,s,o,c],now=jst()){
 if(s=="X"||s=="C")return LK[s];
 if(o&&c)return now>=hm(c)?"TODAY_CLOSED":now<hm(o)&&s!="T"?"STANDBY":LK[s];
 return now>=480&&now<1020?LK[s]:null
}
function gCount(L,now){
 const a=L.filter(v=>!gNoCount.test(v[0])).map(v=>gLift(v,now));
 return {on:a.filter(s=>/^OPERAT(ING|ION_SLOWED)$/.test(s)).length,w:a.filter(s=>/^STANDBY$|TEMPORARILY/.test(s)).length,all:a.length}
}
// What to show per lift: the page was just read, and it is about today.
function gBoard(k){
 const x=OS.r[k];
 if(!x?.L?.length||!recent(x.got,GOT))return null;
 if(!x.at)return x.y?x:null;
 return x.y?recent(gAt(x),30*864e5)&&x:x.at.slice(0,10)==day()&&x;
}
const gJ=t=>new Date(t+324e5).toISOString().slice(0,16).replace("T"," "),gAt=x=>Date.parse(x.at.replace(" ","T")+":00+09:00");
// got: when the page was read. at: what the page says about itself: the time of today's notice, only
// today's date (00:00) or, on a live board (y), the last time anything changed. Some live boards say nothing.
const gNew=x=>{
 if(!x||!recent(x.got,GOT))return false;
 if(x.y&&!x.at)return true;
 if(!/^\d{4}-\d\d-\d\d (?:[01]\d|2[0-3]):[0-5]\d$/.test(x.at)||gAt(x)>Date.now())return false;
 if(x.y)return recent(gAt(x),30*864e5);
 const h=x.at.slice(11);
 // "Closed" written before opening time proves nothing, unless it gives today's reason.
 return x.at.slice(0,10)==day()&&(x.on>0||x.w>0||h=="00:00"||h>="08:30"||!!x.L?.length&&x.L.every(v=>v[4]));
};
function gLiftSummary(rows){
 const times=rows.map(x=>Date.parse(x.updateDate)),got=Date.now(),now=jst(),code=s=>Object.keys(LK).find(k=>LK[k]==s);
 if(!rows.length||!times.every(t=>Number.isFinite(t)&&t<=got)||rows.some(x=>!Object.hasOwn(LST,x.status)))return {invalid:true,got};
 const L=rows.map((x,i)=>{
  const o=clockTime(x.start_time),c=clockTime(x.end_time),h=o&&c?[o,c]:["",""];
  let s=code(x.status);
  // Closed for the day, but written on another day.
  if(s=="C"&&jpDay(times[i])!==day())s=h[0]&&now<hm(h[0])?"B":"X";
  return [String(x.name||"?").normalize("NFKC").trim(),s,...h,""]
 });
 return {...gCount(L,now),at:gJ(Math.max(...times)),y:1,got,L};
}
async function kiroroSnow(){
 const j=await snowFetch("https://web-api.yukiyama.biz/web-api/latest-weather/backward?lang=ja&skiareaId=392");
 for(const row of arr(j)){
  if(!/^山頂$/.test(row?.name))continue;
  const v=row.snow_accumulation_difference;
  takeSnow("ki",{t:Date.parse(row.updateDate),cm:typeof v==="string"&&/^\d+(\.\d+)?$/.test(v)?Number(v):v,q:row.snow_state})
 }
}
async function gOff(){
 if(gOff.pending)return gOff.pending;
 if(Date.now()-OS.t<12e4||navigator.onLine===false)return;
 OS.t=Date.now();
 try{await(gOff.pending=Promise.allSettled([kiroroSnow(),readStatus()]))}finally{gOff.pending=null}
}
// GitHub reads the resorts' pages (.github/workflows/status.yml). A fork on GitHub Pages reads its own copy.
const SU=(()=>{const l=globalThis.location,m=/^([\w-]+)\.github\.io$/.exec(l?.hostname||""),p=(l?.pathname||"").split("/")[1];return`https://raw.githubusercontent.com/${m&&p?m[1]+"/"+p:"marcourageous/yukiban"}/status/status.js`})();
const statusFile=()=>statusFile.p||(statusFile.p=statusRead().finally(()=>statusFile.p=null));
async function statusRead(){
 const c=new AbortController(),k=setTimeout(()=>c.abort(),7000);
 try{const r=await fetch(SU+"?"+Math.floor(Date.now()/3e4),{signal:c.signal,cache:"no-store"});if(!r.ok)return false;gTake(JSON.parse((await r.text()).match(/^skiStatus\((.*)\);?\s*$/s)[1]));return true}catch(e){return false}finally{clearTimeout(k)}
}
async function readBoard(r){
 const c=new AbortController(),k=setTimeout(()=>c.abort(),7000);
 try{
  const q=await fetch("https://web-api.yukiyama.biz/web-api/latest-facility/backward?facilityType=lift&lang=ja&skiareaId="+r.y,{signal:c.signal,cache:"no-store"});
  if(!q.ok)return false;
  gTake({r:{[r.k]:gLiftSummary((await q.json()).results)}});return true
 }catch(e){return false}finally{clearTimeout(k)}
}
async function readStatus(){await statusFile();await Promise.all(gR().filter(r=>r.y&&!gNew(OS.r[r.k])).map(readBoard))}
// 今天 8:30–15:30 才用；官方日期要是今天，說「沒開」還要是 8:30 後更新的，免得拿到昨晚或清晨的關閉狀態
function gOs(r,d,now){
 const x=OS.r[r.k];
 if(d||now<510||now>=930||!gNew(x))return null;
 return x.L?.length?{...x,...gCount(x.L,now)}:x;
}
const gKm=o=>"陣風"+" "+Math.round(o.mx)+" km/h";
function gSt(o,r,d,now){
 // What the resort says now comes before a wind forecast. Being too late does not.
 if(o.late||o.cl)return o;
 // Gusts of 50 or more all day: say plainly that it is open, but never recommend it.
 const gusty=o.s===0&&Number.isFinite(o.mx),gust=gusty?gKm(o):o.why;
 const bad=OS.r[r.k];
 if(!d&&now>=510&&now<930&&((r.k=="ns"&&D.lifts.some((l,i)=>unknownLift(i)))||(bad?.invalid&&recent(bad.got,GOT))))
  return {...o,s:-1,soft:0,invalid:true,why:"沒有即時狀態"};
 const summary=r.k=="ns"&&!d&&now>=510&&now<930?jSummary():null;
 if(summary){
  if(summary.invalid)return {...o,s:-1,soft:0,invalid:true,why:"沒有即時狀態"};
  const {on,up,all,wait}=summary;
  o.live=1;
  if(!on.length&&wait)return {...o,s:1,wait:true,soft:0,why:`官方：還沒開，${wait} 條待機`};
  if(!on.length)Object.assign(o,{s:0,why:"官方：現在一條纜車都沒開"});
  else if(!up)Object.assign(o,{s:gusty?0:1,gusty,lowerOnly:true,soft:0,why:`官方：開 ${on.length}／${all} 條，上層全停，只能滑山下`});
  else Object.assign(o,{gusty,s:gusty?0:o.s==1?1:2,why:`官方：開 ${on.length}／${all} 條，上層有 ${up} 條`+(o.s<2?`。預報：${gust}`:""),full:1});
  return o;
 }
 const x=gOs(r,d,now);if(x){const n=`${x.on}／${x.all} 條`,fc=o.s>=0&&o.s<2?`。預報：${gust}`:"",w=x.p?"官方公告時間":"官方";o.live=1;o.of=x;
  if(!x.on)Object.assign(o,x.w?{s:1,wait:true,soft:0,why:`官方：還沒開，${x.w} 條待機`}:{s:0,why:x.p?"官方公告：現在沒有纜車在開":"官方：現在一條纜車都沒開"});
  else if(x.on/x.all<.35)Object.assign(o,{gusty,s:gusty?0:1,soft:0,why:`${w}：只開 ${n}${fc}`});else Object.assign(o,{gusty,full:1,s:gusty?0:o.s==2||o.s<0?2:1,soft:o.s==0?0:o.soft,why:`${w}：開 ${n}${fc}`})}
 return o}
// 一個雪場、一天的結論。s: 2 可以去、1 只能滑一段或上層可能停、0 多半不開、-1 沒資料
function gEval(r,d,now,night){const o=gDay(r,d,now);return night&&!d&&o.late?gNight(o,r,now)||o:o}
function gDay(r,d,now){const f=forecastOf(r),D0=addDay(d),D1=addDay(d-1),o={r,d,H:[],snow:null,s:-1};if(r.se&&(D0<r.se[0]||D0>r.se[1]))return{...o,s:0,live:1,cl:1,why:"不在營業期間"};if(hPlan(r.k,D0)?.off)return{...o,s:0,live:1,cl:1,why:"這天休息"};// Arrival is independent of forecast availability. Never turn a late trip into a recommendation.
 const arr=d?540:Math.max(540,now+(Number.isFinite(r.m)?r.m:0));
 const obs=resortSnow(r.k,d);
 if(r.k==="ko"&&obs?.cm!=null)o.snow=obs.cm;
 if(!f&&arr>=900)return {...o,arr,s:0,late:1,why:"到了也快收班"};
 if(!f)return gSt({...o,why:"沒有預報"},r,d,now);
 const at=(D,h)=>f.t.indexOf(D+"T"+String(h).padStart(2,"0")+":00");const begin=at(D1,17),end=at(D0,9);
 if(o.snow==null&&begin>=0&&end-begin===16&&f.s.length>=end){
  const snow=f.s.slice(begin,end);
  if(snow.every(n=>Number.isFinite(n)&&n>=0))o.snow=snow.reduce((a,b)=>a+b,0);
 }
 if(arr>=900)return {...o,arr,s:0,late:1,why:"到了也快收班"};
 for(let h=9;h<16;h++){const g=f.g[at(D0,h)];if(!Number.isFinite(g)||g<0)return gSt({...o,H:[],why:"沒有預報"},r,d,now);o.H.push([h,g])}
 const L=o.H.filter(([h])=>h*60+59>=arr);o.arr=arr;if(L.length<2)return{...o,s:0,late:1,why:"到了也快收班"};
 let b=null,a=null;const cut=e=>{if(a!=null&&(!b||e-a>b[1]-b[0]))b=[a,e];a=null};for(const[h,g]of L){if(g<WSTOP){if(a==null)a=h}else cut(h)}cut(16);const mx=Math.max(...L.map(x=>x[1])),n=b?b[1]-b[0]:0,care=L.find(([h,g])=>g>=WCARE&&b&&h>=b[0]&&h<b[1]);Object.assign(o,{mx,b,n});
 if(n<3&&n<L.length)Object.assign(o,{s:0,why:`陣風到 ${Math.round(mx)}，多半不開`});
 else if(b[0]>L[0][0]&&b[1]<16)Object.assign(o,{s:1,why:`${b[0]}:00–${b[1]}:00 JST · ${"陣風"} < ${WSTOP} km/h`});
 else if(n<L.length)Object.assign(o,{s:1,why:b[0]>L[0][0]?`${b[0]} 點後風才變小，之前多半不開`:`只適合滑到 ${b[1]} 點，之後陣風到 ${Math.round(mx)}`});
 else if(care)Object.assign(o,{s:1,soft:1,why:`${care[0]} 點起陣風 ${WCARE} 以上，上層可能停`});
 else Object.assign(o,{s:2,why:`最大陣風 ${Math.round(mx)}，風不大`});
 return gSt(o,r,d,now)}
const gScore=o=>(o.s==1&&o.soft?170:o.s*100)+(o.n||0)*4+Math.min(20,(o.snow||0)*1.5)-o.r.m*.45-(o.mx||0)*.3-(o.r.sm?60:0)-(o.r.ex||o.r.lt?90:0);
function gRank(d,now,max=st.g.max){return gR().map(r=>gEval(r,d,now,1)).filter(o=>o.r.m<=max).sort((a,b)=>gScore(b)-gScore(a))}
// 要去的那個不行，就換成最好的；要去的可以就不亂換
// Selecting a resort explicitly is different from recommending it to everyone.
const gEligible=o=>o.s>0&&!o.wait&&!o.r.ex&&!o.invalid;
const gBadge=r=>r.ex?"高手限定":r.sm?"小雪場":r.lt?"只開部分":"";
function gDecide(d,now){
 const L=gRank(d,now),R=gR(),T=R.find(r=>r.k==st.g.t)||(R[0].k=="ns"?R[0]:null);
 const auto=L.find(gEligible);
 const t=T?gEval(T,d,now,1):auto||L.find(o=>!o.r.ex)||L[0]||gEval(R[0],d,now,1);
 const alt=L.find(o=>o.r.k!==t.r.k&&gEligible(o)&&(!gEligible(t)||o.s>t.s));
 return {L,t,pick:!T&&!!auto,alt:!T||gEligible(t)&&(t.s==2||t.soft)?null:alt||null};
}
const gU=r=>r.n+(r.x?"狀態（SnowJapan）":r.o==1?"介紹（札幌觀光）":r.o==2?"：搜尋官方頁":"官方頁"),GN=["多半不開","看時間","風沒問題"],gTag=o=>`<span class="tag gs${o.gusty?1:o.s}">${o.late?"太晚了":o.cl?"沒營業":o.nt&&o.s>0?"夜滑":o.s<0?"沒資料":o.wait?"待機":o.live?o.full?"有開":["沒開","開一部分","有開"][o.gusty?1:o.s]:GN[o.s]}</span>`,gHr=o=>`<div class="gh" role="img" aria-label="每小時最大陣風">${o.H.map(([h,g])=>`<span class="${g>=WSTOP?"b":g>=WCARE?"c":""}"><i>${h}</i><b>${g>=49.5&&g<50?Math.floor(g*10)/10:Math.round(g)}</b></span>`).join("")}</div>`,gDr=r=>r.m==null?"車程未估":r.m?`開車約 ${r.m<60?r.m+" 分":Math.floor(r.m/60)+" 小時"+(r.m%60?" "+r.m%60+" 分":"")}`:originName();
function gShow(){const d=st.g.d,now=jst(),{L,t,alt,pick}=gDecide(d,now),W=pDn(d),ns=t.r.k=="ns";
 // In the evening the gusts are for the night session, from now to the last night lift.
 const nl=L.filter(o=>o.nt).map(o=>Math.ceil(hm(hHours(o.r.k).n)/60)),hr=nl.length?[Math.floor(now/60),Math.max(...nl)]:[9,16];
 const head=!L.length&&!st.g.t?"這個車程內沒有雪場":t.nt&&t.s>0?[t.r.n,`夜滑到 ${hHours(t.r.k).n}`].join(" · "):t.gusty&&!t.lowerOnly?[t.r.n,t.full?"有開":"開一部分"].join(" · "):t.lowerOnly?[t.r.n,"上層纜車","未運行"].join(" · "):t.r.ex||t.wait?t.r.n+(t.wait?" · "+"待機":" · "+"高手限定"):t.cl?`${W}${t.r.n}沒營業`:t.invalid?t.r.n:t.s<0?"讀不到預報":t.late?t.r.n+" · "+"到了也快收班":t.s==2?pick?`${W}首選 ${t.r.n}`:t.live?`${W}${t.r.n}可以去`:`${W}${t.r.n}的風沒問題`:t.s==1?`${W}去${t.r.n}，但要看時間`:alt?`${W}別去${t.r.n}`:L.some(gEligible)?t.r.n:`${W}這個範圍都不適合`;
 sheet(`<div data-peek data-resort-help="${t.r.k}"><div class="hd"><div><h2>${head}</h2>${powderNote(t)}<div>${t.late?"":esc(t.why)}${t.s>=0&&!t.late&&!t.live?"（預報）":""}${pick&&t.s>0&&!t.live?`。${t.r.sm?"是小雪場，":""}先確認有沒有營業`:""}</div>${hHtml(t.r.k,d)}</div>${X}</div>${fwTip()}
 <div class="seg">${["今天","明天","後天"].map((n,i)=>`<button data-a="gd" data-v="${i}" aria-pressed="${d==i}">${n}</button>`).join("")}</div>
 ${jCompare(L,t,d)}${ns?`<div id="journey" data-ns="1">${jPanel(d)}</div>`:`${d||t.cl?"":rBox(t.r.k,1)}<div class="mut">${"接駁與滑行僅涵蓋二世谷四區"}</div>`}</div>
 ${alt?`<div class="note bl"><b>${gEligible(t)?"想滑久一點，可以改去":"改去"}${alt.r.n}${gBadge(alt.r)?" · "+gBadge(alt.r):""}：</b>${gDr(alt.r)}。${esc(alt.why)}。${alt.of?"":"出門前先確認有沒有營業。"}</div>`:""}<div class="acts">${alt?`${jChoice(alt.r)}${rBtn(alt.r)}<a class="bt" target="_blank" rel="noopener" href="${alt.r.u}">${gU(alt.r)}</a>`:t.late||t.s==0&&d<2?`<button class="bt p" data-a="gd" data-v="${d+1}">看${["","明天","後天"][d+1]}</button>`:""}${!ns?gNav(t.r,!alt):""}${rBtn(t.r)}${tkBtn(t.r)}<a class="bt" target="_blank" rel="noopener" href="${t.r.u}">${gU(t.r)}</a><button class="bt" data-a="cw">人潮・停車場</button></div>${d?"":pmWx(t.r,t)}
 <div class="acts">${hBtn()}${RGS.map(g=>`<button class="chip" data-a="gr" data-v="${g.id}" aria-pressed="${g.id==gRG().id}">${g.n}</button>`).join("")}</div>
 ${originNote()}${gRG().b.length>1||gOrigin()?`<div class="seg">${gRG().b.map(b=>`<button data-a="gb" data-v="${b[0]}" aria-pressed="${!gOrigin()&&b[0]==gB()[0]}">從${esc(b[1])}</button>`).join("")}</div>`:""}
 ${t.H.length?`<h3>${t.r.n}每小時最大陣風（km/h）</h3>${gHr(t)}<p class="mut">紅色 ${WSTOP} 以上多半不開，橘色 ${WCARE} 以上上層可能停。</p>`:""}${t.r.nt?`<div class="note${t.r.ex?" bl":""}">${t.r.nt}</div>`:""}
 <h3 id="jall">點一個當作你要去的</h3><div class="seg">${[[60,"1 小時內"],[90,"90 分內"],[120,"2 小時內"],[180,"3 小時內"]].map(([v,n])=>`<button data-a="gm" data-v="${v}" aria-pressed="${st.g.max==v}">${n}</button>`).join("")}</div>
 ${foldList(L.map(o=>`<button class="row" data-a="gt" data-v="${o.r.k}"><span class="ic gw">${gTag(o)}</span><span><b>${o.r.n}${o.r.en?` <small>${o.r.en}</small>`:""}${o.r.sm?" <small>小雪場</small>":o.r.lt?" <small>只開部分</small>":o.r.ex?" <small>高手限定</small>":""}${o.r.k==t.r.k?"（你要去的）":""}</b>${hHtml(o.r.k,d)}${powderNote(o)}<span class="mut">${gDr(o.r)}・${esc(o.why)}</span></span></button>`),9,"goL")}
 <details class="fo" data-k="go"><summary>${"說明和資料來源"}</summary><p class="mut">日場和夜滑的時間是最後一班纜車，2026-12-30 查自各雪場官網，今天的會照官網更新。</p>
 <p class="mut">以${originName()}出發算，看 ${hr[0]} 點到 ${hr[1]} 點。陣風是 Open-Meteo 預報，${(GO.a||{})[gRG().id]?ago(GO.a[gRG().id])+"讀取":"還沒讀到"}，山頂可能更大。寫「官方」的才是當天纜車狀態，只有今天 8:30 後看得到；其他沒確認有沒有營業，請點官方頁。開車時間是估的，大雪會更久。${HM&&HM.e&&st.g.r=="me"?"這次讀不到路網，車程是用直線距離估的。":""}</p></details>`,{mini:false});tab("go");pmShow();draw();if(!d&&!ns)rLive(t.r.k)}
async function go(){st.fx=0;st.route=null;st.sel=null;st.ftp=null;st.fd=0;st.pw=0;st.g.d=0;jStart();const k=++GO.k;gShow();
 await Promise.all([gLoad(),live(),gOff(),pJma()]);
 if(k!=GO.k||st.tab!="go"||PM.ex||!$("jall"))return;
 if(document.activeElement?.id=="jorigin")return;
 const y=$("body").scrollTop,open=$("jdetail")?.open;
 gShow();if(open&&$("jdetail"))$("jdetail").open=true;$("body").scrollTop=y}
const gPg=()=>st.fx?fxShow():st.pw?pShow():gShow();
async function gAct(a,v){if(a=="gr"||a=="gb"){if(a=="gr"&&v==st.g.r&&!localBase)return;JY.seq++;JY.a="";JY.mode="";JY.error="";localBase=null;if(a=="gr"){rG0=null;st.g.r=v;st.g.b=gRG().b[0][0];st.g.t=null}else{rG0=null;st.g.b=v}gSave();$("body").scrollTop=0;if(a=="gr"){const w=gRG().id;sheet(`<div data-peek><div class="hd"><div><h2 id="gl">看${gRG().n}的風…</h2></div>${X}</div></div>`,{mini:false});tab(st.fx?"flat":st.pw?"pow":"go");const k=++GO.k;OS.t=0;await Promise.all([gLoad(),gOff(),pJma()]);if(!$("gl")||st.g.r!=w||k!=GO.k)return}return gPg()}if(a=="gd"){if(st.fx){st.fq.d=+v;st.fq.t=+v?540:null}else if(st.pw)st.pd=+v;else st.g.d=+v}else if(a=="gm"){st.g.max=+v;if(!gR().some(r=>r.k==st.g.t&&r.m<=st.g.max))st.g.t=null;}else if(a=="gt"){if(st.fx||st.pw||PM.ex){
  st.g.d=PM.ex?0:st.fx?st.fq.d:st.pd;
  if(PM.ex&&!gR().some(r=>r.k===v)){
   const g=RGS.find(g=>g.id!="me"&&g.r.some(r=>r.k===v));
   if(!g)return;
   localBase=null;rG0=null;Object.assign(st.g,{r:g.id,b:g.b[0][0]});
  }
  st.fx=st.pw=PM.ex=0;jStart();
 }
 if(st.g.t!==v){JY.seq++;JY.error=""}
 st.g.t=v;}gSave();gPg();if(a=="gt")$("body").scrollTop=0}
