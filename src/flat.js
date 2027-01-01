/* ---------- 官方即時狀態 ---------- */
const LV={t:0,lift:{},run:{},wx:{},news:"",fc:null,err:0},LID={250:[2],257:[17],248:[0],251:[3],252:[4],255:[10],256:[6],258:[1],259:[11],2767:[27],1312:[9],1313:[8],1314:[7],1321:[12],1322:[26],1323:[25],1324:[18],1325:[23],1326:[16],1327:[14],1328:[5,19],1315:[21],1316:[24],1317:[13],1318:[22],1319:[20],1320:[15]},
 AID={H:390,Z:379,V:394,A:393},RFX={daininokabe:"nikabe",yoteisunset:"youteisunset",snowkel:"snorkel"},nk=s=>{s=String(s).normalize("NFKC").toLowerCase().replace(/[^a-z]/g,"");return RFX[s]||s};
const LST={OPERATING:"運行中",OPERATION_SLOWED:"減速運行",STANDBY:"準備中",OPERATION_TEMPORARILY_SUSPENDED:"暫停，等天氣",TODAY_CLOSED:"今天收班",SUSPENDED:"還沒開放"};
const recent=(t,ms=27e5)=>Number.isFinite(t)&&t<=Date.now()&&Date.now()-t<=ms;
const fresh=()=>!LV.err&&recent(LV.t,9e5-1)&&LV.day==day()&&jst()>=510&&jst()<930;
function current(v){
 if(!v||!recent(v.t)||!fresh())return false;
 const at=Math.floor((v.t+324e5)/6e4)%1440;
 return at>=510&&at<930;
}
const clockTime=s=>typeof s=="string"&&/^([01]?\d|2[0-3]):[0-5]\d$/.test(s)?s:"";
// A run the resort marks closed stays closed however old the mark is. Open needs a recent change.
const runInfo=r=>{const v=LV.run[r.r+nk(r.n)];return r.n&&v&&(current(v)||v.s=="CLOSED"&&LV.day==day()&&recent(LV.t,9e5)&&(jst()>=510||Date.now()-v.t>864e5))?v:null};
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?"剛剛":m<60?m+" 分鐘前":m<1440?Math.floor(m/60)+" 小時前":Math.floor(m/1440)+" 天前"};
// The resort stamps a lift only when its status changes, so a lift running for days keeps an old date.
// What counts is that the board itself was just read. Same rules as the resort's own page: before
// opening a running lift is on standby, after the last ride it is closed for the day.
function boardState(v,l){
 if(!v||!Number.isFinite(v.t)||v.t>Date.now()||!Object.hasOwn(LST,v.s))return null;
 const now=jst(),o=hm(clockTime(v.o)||l.o),c=hm(clockTime(v.c)||l.c),run=v.s=="OPERATING"||v.s=="OPERATION_SLOWED";
 if(v.s=="SUSPENDED")return v.s;
 if(now<o)return run||v.s=="TODAY_CLOSED"&&jpDay(v.t)!==day()?"STANDBY":v.s;
 return now>=c?"TODAY_CLOSED":v.s;
}
// 22:00-6:00 Japan time nothing runs, so neither the reader nor the phones need to ask every minute.
const nightly=()=>jst()>=1320||jst()<360;
// How long a board counts: 90 s when this phone asked the resort, 15 min for the copy GitHub read.
const boardAge=b=>b.sh||nightly()?9e5:90000;
const boardOk=b=>!!b&&recent(b.at,boardAge(b))&&jpDay(b.at)===day();
const liftFresh=i=>{const b=JBOARD[D.lifts[i]?.r];return !b||recent(b.at,boardAge(b))&&b.lift[i]===LV.lift[i]};
function currentLift(i){
 const b=JBOARD[D.lifts[i]?.r],v=LV.lift[i];
 return b?!!v&&boardOk(b)&&liftFresh(i):current(v);
}
const lsOf=i=>{
 if(!currentLift(i))return null;
 const l=D.lifts[i],v=LV.lift[i];
 return JBOARD[l.r]?boardState(v,l):Object.hasOwn(LST,v.s)?v.s:null
};
const operating=i=>["OPERATING","OPERATION_SLOWED"].includes(lsOf(i));
const unknownLift=i=>currentLift(i)&&!lsOf(i);
const allLive=()=>(Object.keys(AID).every(k=>boardOk(JBOARD[k]))||fresh())&&D.lifts.every((l,i)=>lsOf(i));
const slopesLive=()=>Object.values(LV.run).length>0&&Object.values(LV.run).every(current);
const early=()=>jst()<510;
function liveOff(l,i){
 const s=lsOf(i),gusty=()=>windy(st.fd||0,st.fd?st.fh||600:jst())&&(l.up||l.t=="g"&&l.len>1200);
 if(s=="SUSPENDED")return true;
 if(st.fd)return gusty();
 if(unknownLift(i))return true;
 if(!s)return !!JBOARD[l.r]&&!!l.up||gusty();
 // Not open yet is not the same as stopped.
 if(s=="STANDBY"&&jst()<hm(l.o))return gusty();
 return !operating(i);
}
function runShut(r){const s=!st.fd&&runInfo(r);return !!s&&s.s!="OPEN"}
const hourOf=(d,m)=>{if(!LV.fc||!recent(LV.fc.at,108e5))return null;const k=addDay(d)+"T"+String(Math.min(23,Math.floor(m/60))).padStart(2,"0")+":00",i=LV.fc.time.indexOf(k);return i<0?null:{g:LV.fc.wind_gusts_10m[i],v:LV.fc.visibility[i],s:LV.fc.snowfall[i],c:LV.fc.temperature_2m[i]}};
const addDay=d=>jpDay(Date.now()+d*864e5),windy=(d,m)=>{const h=hourOf(d,m);return!!h&&h.g>=12};
const arr=x=>Array.isArray(x)?x:x&&x.results?arr(x.results):x&&typeof x=="object"?Object.values(x):[];
const ORIG=D.lifts.map(l=>[l.o,l.c,l.ap]);
function applyLive(){D.lifts.forEach((l,i)=>{[l.o,l.c,l.ap]=ORIG[i];const v=LV.lift[i];if(currentLift(i)&&clockTime(v.o)&&clockTime(v.c)){l.o=v.o;l.c=v.c;l.ap=0}})}
const YUKI="https://web-api.yukiyama.biz/web-api/",snowFetch=async(u,force)=>{
 if(!force&&!onSnow()&&!nightly()){const s=await shared(u);if(s)return s}
 const c=new AbortController(),k=setTimeout(()=>c.abort(),9000);try{const r=await fetch(u,{signal:c.signal,cache:"no-store"});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(k)}};
// On the slopes, on a route or reading the lift pages: ask the resort's board directly. Planning at home: one shared copy.
const onSnow=()=>MD=="slope"||!!st.route||st.tab=="maps";
const SH={d:{},l:0};
function takeShared(o){for(const k in o||{}){const v=o[k];if(v&&Array.isArray(v.L)&&Number.isFinite(v.t)&&v.t<=Date.now()&&v.t>(SH.d[k]?.t||0))SH.d[k]={t:v.t,L:v.L}}}
async function shared(u){
 const m=u.startsWith(YUKI)&&/(?:facilityType=(lift|slope)|latest-(weather)|(news)\/).*skiareaId=(\d+)/.exec(u);if(!m)return null;
 const k=(m[1]||m[2]||m[3])+"/"+m[4];
 if(!recent(SH.d[k]?.t,3e5)&&!recent(SH.l,25000)||statusFile.p){SH.l=Date.now();await statusFile()}
 const v=SH.d[k];
 return v&&recent(v.t,72e4)?Object.assign([...v.L],{got:v.t}):null
}
// The four independent boards must not wait for weather, news or runs.
function installBoard(k,rows){
 // A failed read must not erase what was read moments ago; that still expires by itself after 90 s.
 if(!rows.length&&boardOk(JBOARD[k]))return false;
 const at=rows.got||Date.now(),was=JBOARD[k];
 // The shared copy never replaces something newer, but it shows reading works, so the newer one keeps the longer limit.
 if(rows.got&&boardOk(was)&&was.at>=at){was.sh=1;return true}
 const next={};
 for(const x of rows){
  const t=Date.parse(x?.updateDate);
  for(const i of LID[x?.id]||[]){
   if(D.lifts[i].r!==k||!Number.isFinite(t)||t>Date.now())continue;
   next[i]={t,s:x.status,o:clockTime(x.start_time),c:clockTime(x.end_time)}
  }
 }
 const ok=Object.keys(next).length>0;
 JBOARD[k]={at:ok?at:0,lift:next,sh:rows.got?1:0};
 D.lifts.forEach((l,i)=>{if(l.r===k)delete LV.lift[i]});
 Object.assign(LV.lift,next);
 applyLive();
 if(!boardPaint.scheduled){boardPaint.scheduled=true;requestAnimationFrame(()=>{boardPaint.scheduled=false;boardPaint()})}
 return ok
}
// True until the first read of this visit has an answer, so opening the page never says "no live status" while it is still asking.
const firstRead=()=>navigator.onLine!==false&&pollLifts.ok===undefined;
function pollLifts(force=false){
 if(pollLifts.job)return pollLifts.job;
 // Short enough that a manual reload never makes the next minute's read skip past the 90 s limit.
 if(!force&&recent(pollLifts.last,nightly()?6e5:25000))return Promise.resolve(pollLifts.ok);
 pollLifts.last=Date.now();pollLifts.n=(pollLifts.n||0)+1;
 const jobs=Object.entries(AID).map(async([k,id])=>{
  let rows=[];
  try{rows=arr(await snowFetch(YUKI+"latest-facility/backward?facilityType=lift&lang=ja&skiareaId="+id,force))}catch{}
  return installBoard(k,rows)
 });
 return pollLifts.job=Promise.all(jobs).then(a=>{pollLifts.bad=Object.keys(AID).filter((k,i)=>!a[i]);return pollLifts.ok=!pollLifts.bad.length}).finally(()=>pollLifts.job=null)
}
async function live(force){if(!force&&navigator.onLine===false)return false;if(!force&&recent(LV.rt,nightly()?6e5:12e4)&&Object.keys(JBOARD).length)return pollLifts();if(live.p)return live.p;return live.p=(async()=>{let oldest=Date.now();const B=YUKI,get=async u=>{const j=await snowFetch(u,force);if(j?.got)oldest=Math.min(oldest,j.got);return j};
 const nr={},nw={},lifts=pollLifts(force);let news="";const jobs=[];
 for(const[k,id]of Object.entries(AID)){
  jobs.push(get(B+"latest-facility/backward?facilityType=slope&lang=en&skiareaId="+id).then(j=>arr(j).forEach(x=>{if(x.name)nr[k+nk(x.name)]={t:Date.parse(x.updateDate),s:x.status,c:clockTime(x.end_time),g:x.groomed=="あり"?1:x.groomed=="なし"?0:null}})));
  jobs.push(get(B+"latest-weather/backward?lang=ja&skiareaId="+id).then(j=>{nw[k]=arr(j).map(x=>({top:/peak|top|山頂/i.test(x.name),sn:x.snow_accumulation,d:x.snow_accumulation_difference,c:x.temperature,w:x.wind_speed,q:x.snow_state,sky:x.weather,t:Date.parse(x.updateDate)}))}));
  jobs.push(get(B+"news/backward?lang=en&limit=2&skiareaId="+id).then(j=>arr(j).forEach(x=>{if(/(shuttle|bus)[^.]*(suspend|cancel)/i.test(x.message||""))news=RN[k]}))) }
 jobs.push(get("https://api.open-meteo.com/v1/forecast?latitude=42.862&longitude=140.68&elevation=800&hourly=temperature_2m,snowfall,wind_gusts_10m,visibility&forecast_days=4&timezone=Asia%2FTokyo&wind_speed_unit=ms").then(j=>LV.fc=j.hourly&&["time","wind_gusts_10m","visibility","snowfall","temperature_2m"].every(k=>Array.isArray(j.hourly[k]))?{...j.hourly,at:Date.now()}:null));
 await Promise.allSettled(jobs);
 // Weather and lift feeds can succeed independently. Retain only timestamped, same-day reports for the powder layer.
 for(const k of Object.keys(AID))if(!nw[k]?.length&&Array.isArray(LV.wx?.[k]))nw[k]=LV.wx[k].filter(x=>recent(x.t,12*36e5)&&jpDay(x.t)===day());
 const ok=await lifts;
 Object.assign(LV,{run:nr,wx:nw,news,t:Math.min(oldest,Date.now()),rt:Date.now(),day:day(),err:0});
 try{localStorage.setItem("nskL",JSON.stringify({...LV,lift:{}}))}catch(e){}
 applyLive();live.p=null;draw();return ok})()}
try{const o=JSON.parse(localStorage.getItem("nskL")||"null");if(o&&o.lift){Object.assign(LV,o,{lift:{}})}}catch(e){}
/* ---------- 現在氣溫：Open-Meteo 目前值，15 分鐘一筆。雪場測站一天只更新一兩次，只放在卡片裡 ---------- */
const TP={at:0,a:[]},TZ=[300,1000],deg=c=>(Math.round(c)<0?"−":"")+Math.abs(Math.round(c))+"°";
try{Object.assign(TP,JSON.parse(localStorage.getItem("nskT")||"{}"))}catch(e){}
const tOk=()=>TP.a.length==2&&recent(TP.at,108e5-1),tOld=()=>Date.now()-TP.at>27e5;
function tPill(){const e=$("tp"),k=tOk();e.className="tp"+(k&&tOld()?" old":"");const h=k?`<b>${deg(TP.a[0].c)}</b><span>山下</span><b>${deg(TP.a[1].c)}</b><span>山上${tOld()?"・"+ago(TP.at):""}</span>`:"<span>氣溫讀不到</span>";if(tPill.h!=h)e.innerHTML=tPill.h=h;e.setAttribute("aria-label",k?`現在氣溫，山下 ${Math.round(TP.a[0].c)} 度，山上 ${Math.round(TP.a[1].c)} 度，點開看體感和風`:"氣溫讀不到，點一下重讀")}
async function temp(force){if(!force&&Date.now()-(temp.l||0)<24e4)return tOk();temp.l=Date.now();const c=new AbortController(),k=setTimeout(()=>c.abort(),9000);try{const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude=42.862,42.862&longitude=140.68,140.68&elevation="+TZ+"&current=temperature_2m,apparent_temperature,wind_speed_10m,wind_gusts_10m&timezone=Asia%2FTokyo&wind_speed_unit=ms",{signal:c.signal,cache:"no-store"});if(!r.ok)throw 0;const j=await r.json(),a=j.map(x=>({c:x.current.temperature_2m,f:x.current.apparent_temperature,w:x.current.wind_speed_10m,g:x.current.wind_gusts_10m}));if(a.length!=2||a.some(x=>!Number.isFinite(x.c)))throw 0;TP.a=a;TP.at=Date.parse(j[0].current.time+":00+09:00");try{localStorage.setItem("nskT",JSON.stringify(TP))}catch(e){}}catch(e){temp.l=0}finally{clearTimeout(k)}tPill();return tOk()}
function tCard(){st.route=null;st.sel=null;st.ftp=null;const k=tOk(),W=Object.entries(LV.wx).map(([r,w])=>{const b=w.find(q=>!q.top),p=w.find(q=>q.top),v=q=>q&&q.c!=null&&q.c!==""?esc(q.c)+"°C":"—",t=(b||p||{}).t;return t?`<div class="row"><span class="ic">${tg(r)}</span><span><b>山下 ${v(b)}・山頂 ${v(p)}</b><span class="mut">${ago(t)}量的${Date.now()-t>432e5?"，太舊，別當現在":""}</span></span></div>`:""}).join("");
 sheet(`<div data-peek><div class="hd"><div><h2>現在氣溫</h2><div class="mut">${k?ago(TP.at)+"的資料，每 15 分鐘更新":"現在讀不到，等有網路再試"}</div></div>${X}</div>${k?`<div class="fi t2">${TP.a.map((x,i)=>`<div><b>${deg(x.c)}C</b><span>${i?"山上":"山下"}，海拔 ${TZ[i]} 公尺<br>體感 ${deg(x.f)}</span></div>`).join("")}</div>`:""}</div>${k?`<p>山下風每秒 ${Math.round(TP.a[0].w)} 公尺，陣風 ${Math.round(TP.a[0].g)} 公尺。山上和纜車上通常更大，體感會更冷。</p>`:""}<div class="acts"><button class="bt" data-a="tre">重新讀取</button></div>${W?`<h3>雪場自己量的</h3>${W}`:""}<p class="mut">現在氣溫是 Open-Meteo 氣象模型依海拔算的，不是現場溫度計，可能差幾度。雪場測站一天只更新一兩次。</p>`,{mini:false});draw()}
/* ---------- 找平花 ---------- */
// w: 寬度 2 寬 1 普通；c: 平常人潮 0 少 – 4 很多。都是看各家指南後的判斷，不是即時資料
const FT={"H|Family":[2,4,"19:00"],"H|Holiday":[1,3,"16:30"],"H|Kogen":[1,2,"19:00"],"H|Boyo":[2,2,"16:30"],"V|Ageimo":[1,2,"16:00"],"V|Shaky Knees":[1,2,"15:30"],"V|Final Fling":[1,2,"15:30"],"V|Next Stage":[1,2,"15:30"],"V|Banzai":[1,2,"15:30"],"V|Cruiser":[1,2,"15:30"],"A|Family":[2,1,"15:15"],"A|Junior":[2,2,"16:00"],"A|Paradise":[2,1,"15:15"],"Z|Juicy Fruit":[2,2,"20:00"],"Z|Mango Salad":[2,1,"15:15"],"Z|Crystal Garden":[1,1,"15:30"],"Z|Silver Dream":[1,2,"15:30"]};
// 官方最陡、平均、長度（niseko.ne.jp 雪道圖頁，null 是官方沒公布），g: 幾家指南點名推薦這裡練習（2026-12-26 查）
// 計入：tenki.jp、surfsnow、skishop.jp、tabiris、tripandhappiness、ameblo kupi-mamalife、planjapansmart、theluxurysignature、wamazing、azutripbg、snowsearch、triptojapan、sswboardhouse。只列在雪道表裡的不算
const FI={"H|Family":[17,7,750,7],"H|Holiday":[19,9,2883,3,"上段偏陡，尾段很平，單板容易停住。"],"H|Kogen":[16,10,595,0],"H|Boyo":[20,11,700,0],"V|Ageimo":[null,null,1200,0],"V|Shaky Knees":[9,4,650,1,"很平，單板要留一點速度。"],"V|Final Fling":[9,4,650,1,"很平，單板要留一點速度。"],"V|Next Stage":[null,null,null,0],"V|Banzai":[15,7,950,1],"V|Cruiser":[17,7,900,1],"A|Family":[11,6,580,4],"A|Junior":[13,9,960,1],"A|Paradise":[12,11,560,0],"Z|Juicy Fruit":[12,7,800,6],"Z|Mango Salad":[8,7,800,2],"Z|Crystal Garden":[17,7,1047,2],"Z|Silver Dream":[20,8,2700,3,"中段有比較陡的地方。"]};
// 愛心只看平花玩家（職業選手、玩家部落格、滑過的人的評論和影片），一般旅遊指南不算。資料在 gt.py。5 顆：3 個以上來源而且說很多人在這練，或 FOK 裡教練、現場證實的
const GT=/*GT*/[];_dd(GT);const GTK=Object.fromEntries(GT.filter(x=>x.k).map(x=>[x.k,x])),gtA=k=>GTK["ns:"+k[0]],FOK={},hrt=k=>{if(FOK[k])return 5;const x=gtA(k);return x?x.h:1},hN=n=>`<span class="hrt" role="img" aria-label="平花玩家推薦 ${n} 顆心，滿分 5">${"♥\uFE0E".repeat(n)}<i>${"♥\uFE0E".repeat(5-n)}</i></span>`,hs=k=>hN(hrt(k)),
 isRec=o=>!o.no&&!!(FOK[o.k]||gtA(o.k)),gtS=x=>x.src.map(s=>`<a target="_blank" rel="noopener" href="${s[2]}">${esc(s[1])}</a>${s[3]?`（${s[3]}）`:""}`).join("、");
const fPeek=o=>`<div class="fk">${hs(o.k)}<span>坡度 <b>${o.deg.toFixed(0)}°</b></span><span>${o.no?o.no=="s"?`練習段只有 ${dtx(o.len)}，太短`:"太平，不推薦":`練習段 <b>${dtx(o.len)}</b>`}</span></div>`,fInfo=o=>{const[m,a,l,g,x]=FI[o.k];return`${o.no?`<div class="note"><b>不推薦練平花。</b>${o.no=="s"?`練習段只有 ${dtx(o.len)}，不到 ${FLEN} 公尺。`:`這條太平，沒有夠長的 ${FMIN}° 以上路段。下面是它的緩坡資料。`}</div>`:isRec(o)?"":`<div class="note"><b>沒有平花玩家推薦過這條。</b>只是坡度和長度符合。</div>`}<div class="fi"><div><b>${o.deg.toFixed(0)}°</b><span>${o.no&&o.no!="s"?"緩坡":"練習段"}平均<br>最陡約 ${o.mx.toFixed(0)}°</span></div><div><b>${dtx(o.len)}</b><span>${o.no&&o.no!="s"?"最長連續緩坡<br>（10° 以下）":`最長連續練習段<br>（${FMIN}–${FMAX}°）`}</span></div><div><b>${hs(o.k)}</b><span>玩家推薦<br>${hrt(o.k)}／5</span></div></div><p class="mut"><b>整條雪道（官方）：</b>${m==null?(l?`長 ${dtx(l)}，坡度沒公布。`:"沒有官方數字。")+`地形算出來平均 ${o.ra.toFixed(0)}°、最陡約 ${o.rm.toFixed(0)}°。`:`最陡 ${m}°、平均 ${a}°、長 ${dtx(l)}。`}${x||""}</p><p class="mut"><b>愛心怎麼來：</b>${FOK[o.k]?"教練或現場證實有很多人在這練平花。":gtA(o.k)?`平花玩家推薦的是${RN[o.k[0]]}整區，沒有點名這條雪道。來源：${gtS(gtA(o.k))}。`:"沒找到平花玩家推薦這裡。"}${g?`另外有 ${g} 家一般滑雪指南說這條適合練習，不算進愛心。`:""}</p>`};
const MIS=[["暖身：板頭按壓、板尾按壓，各滑 5 秒","主菜：Butter 180，左右各 3 次","加分：接一個倒滑停穩"],["暖身：直滑連續小 Ollie 5 下","主菜：Frontside 180 落地倒滑，3 次","加分：再轉 180 接回正滑"],["暖身：倒滑換刃 10 次","主菜：板尾按壓轉 180，3 次","加分：不停板連兩個"],["暖身：平地原地按壓找重心，左右各 5 次","主菜：Nose Butter 180，3 次","加分：請人錄一次，看肩膀有沒有先轉"],["暖身：Backside 180 小跳，3 次","主菜：按壓 180 接 Ollie 180","加分：整段一次連完"]];
// 8 度以下太平，不推薦練平花（2026-12-26 訂）。練習段取 8–13 度連續最長的一段，短於 200 公尺不推薦（2026-12-27 訂）。no："s" 太短、1 太平，都留資料但不推薦
const FMIN=8,FMAX=13,FLEN=200,FSH=150;
const FL=Object.entries(FT).map(([k,[w,c,end]])=>{const g=RG[k];let b=null,e0=null,rm=0;for(const i of g.s){const r=D.runs[i],v=r.i,s=[0];for(let j=1;j<v.length;j++)s.push(s[j-1]+dist(D.nodes[v[j-1]],D.nodes[v[j]]));const L=s.at(-1);if(L<250)continue;
  const at=(x,f)=>{let j=1;while(j<s.length-1&&x>s[j])j++;const q=Math.max(0,Math.min(1,(x-s[j-1])/((s[j]-s[j-1])||1)));return f(v[j-1],v[j],q)},Z=x=>at(x,(a,b,q)=>D.nz[a]+(D.nz[b]-D.nz[a])*q),XY=x=>at(x,(a,b,q)=>[D.nodes[a][0]+(D.nodes[b][0]-D.nodes[a][0])*q,D.nodes[a][1]+(D.nodes[b][1]-D.nodes[a][1])*q]);
  for(const[lo,hi,pr]of[[2.2,9.6,0],[FMIN,FMAX,1]]){let a0=null;const end_=x=>{if(a0==null)return;const A=Math.max(0,a0-40),B=Math.min(L,x+40),len=B-A;const dg=Math.atan2(Z(A)-Z(B),len)*180/Math.PI,q=pr?e0:b;if((!q||len>q.len)&&(!pr||len>=FSH&&dg>FMIN)){const p=[];for(let y=A;y<B;y+=15)p.push(XY(y));p.push(XY(B));let mx=dg;for(let y=A+50;y<=B-50;y+=10)mx=Math.max(mx,Math.atan2(Z(y-50)-Z(y+50),100)*180/Math.PI);const n={len,mx,ra:Math.atan2(Z(0)-Z(L),L)*180/Math.PI,deg:dg,p,i,where:(A+B)/2/L,all:len>L*.85,L};if(pr)e0=n;else b=n}a0=null};
  for(let x=50;x<=L-50;x+=20){const d=Math.atan2(Z(x-50)-Z(x+50),100)*180/Math.PI;rm=Math.max(rm,d);if(pr?d>lo&&d<=hi:d>=lo&&d<=hi){if(a0==null)a0=x}else end_(x-20)}end_(L-50)}}
 const no=!e0?1:e0.len<FLEN?"s":0;b=e0||b;if(!b)return null;const r=D.runs[b.i],o={k,g,w,c,end,rm,no,...b,top:r.i[0],bot:r.i.at(-1),z:(r.z[0]+r.z[1])/2};for(const[p,n,s]of[["ft:",g.n,o.top],["fb:",g.n+" 底部",o.bot]])BYV[p+k]={v:p+k,n,g,nd:s};return o}).filter(Boolean);
const fw=o=>o.all?"整條都平緩":o.where<.38?"上段":o.where>.62?"下段":"中段";
let fbk={};try{const s=JSON.parse(localStorage.getItem("nskF")||"{}");if(s.day==day())fbk=s.f||{}}catch(e){}
const crowdOf=(o,t,d)=>{let c=o.c;const wk=new Date(addDay(d)+"T12:00Z").getUTCDay();if(t>=600&&t<690)c+=.6;else if(t>=690&&t<780)c-=.5;else if(t>=780&&t<900)c+=.4;else if(t<560||t>=930)c-=.8;if(wk==0||wk==6)c+=.3;const up=D.lifts.filter((l,i)=>l.r==o.g.r&&l.up),sh=up.filter(l=>off(l,D.lifts.indexOf(l))).length;if(up.length&&sh/up.length>.7&&o.z<650)c+=.8;return Math.max(0,Math.min(4,c))};
const cw=c=>c<1.6?"偏少":c<2.7?"普通":"偏多";
const fStart=()=>{const q=st.fq;if(q.a)return q.a;const m=st.pin||st.me;if(m&&D.lifts.some(l=>dist([m.x,m.y],l.p[0])<2500||dist([m.x,m.y],l.p.at(-1))<2500))return"me";return baseV()},fRem=()=>hFar()&&!st.fq.a&&fStart()!="me";
// 住得遠：分別從四個基地算，開車時間加在前面，每條雪道留最好的一個
const fSort=(a,b)=>isRec(b.o)-isRec(a.o)||b.s-a.s;
function rankFar(t,d){const m=new Map();let why=[];for(const k of NS4){const v=HM.t[k];if(!(v<=240))continue;const r=rank(BASE[k][0],t+v,d,BASE[k][0]);why=r.why;for(const x of r.list){x.s-=v*.3;x.far=k;x.drv=v;const o=m.get(x.o.k);if(!o||x.s>o.s)m.set(x.o.k,x)}}return{list:[...m.values()].sort(fSort),why:why.filter(([o])=>!m.has(o.k))}}
const o2={max:2};
function rank(A,t,d,hv=baseV()){const out=[],why=[],near_=st.fq.p=="near";for(const o of FL){if(o.no){why.push([o,o.no=="s"?`練習段只有 ${dtx(o.len)}，不到 ${FLEN} 公尺`:`太平，沒有夠長的 ${FMIN}° 以上路段`]);continue}const key=o.g.r+nk(o.g.n),lr=d?null:runInfo(o.g),f=d?null:fbk[o.k];if(lr&&lr.s!="OPEN"&&lr.s!="CLOSED"){why.push([o,"沒有即時狀態"]);continue}if(lr&&lr.s=="CLOSED"){why.push([o,"雪道沒開"]);continue}if(f=="shut"){why.push([o,"你回報沒開"]);continue}
  const go=solve(A,"ft:"+o.k,t,o2);
  const high=m=>{const h=hourOf(d,m);return h&&h.g*3.6>=WSTOP};
  if(high(t)||go&&high(go.arr)){why.push([o,"多半不開"]);continue}if(!go){why.push([o,d?"到不了":"現在到不了"]);continue}const end=hm((lr&&lr.c)||o.end),lap=solve("fb:"+o.k,"ft:"+o.k,go.arr+4,{max:2,nobus:1});if(!lap){why.push([o,"沒有纜車可以重複搭"]);continue}
  const lf=lap.legs.filter(g=>g.k=="lift").map(g=>D.lifts[g.i]);if(!lf.length){why.push([o,"沒有纜車可以重複搭"]);continue}const till=Math.min(end,...lf.map(l=>hm(l.c)));if(till-go.arr<35){why.push([o,"到了也快收班"]);continue}
  let back=solve("fb:"+o.k,hv,Math.min(till,go.arr+60),o2);if(back&&!d&&!allLive()&&!st.up&&back.legs.some(g=>g.k=="lift"&&D.lifts[g.i].up)){st.up=true;const b2=solve("fb:"+o.k,hv,Math.min(till,go.arr+60),o2);st.up=false;if(b2)back=b2}if(!back){why.push([o,"練完回不來"]);continue}
  const mins=go.arr-t,L=lap.arr-lap.dep+Math.max(1,plen(D.runs[o.i].p)/260),c=crowdOf(o,go.arr,d),bus=go.legs.some(g=>g.k=="bus")||back.legs.some(g=>g.k=="bus"),h=hourOf(d,go.arr);
  let s=30-6*Math.max(0,FMIN-o.deg,o.deg-10.5)+Math.min(16,o.len/28)+(lr&&lr.g!=null?lr.g?12:0:6)+(o.w-1)*7+(near_?20:42)*(1-c/4)-Math.max(0,L-11)*.8-Math.max(0,mins-10)*(near_?.6:.3);if(bus&&LV.news&&!d)s-=14;if(h&&h.v<800&&o.z>650)s-=8;if(h&&h.g>=12&&o.z>650)s-=8;if(!d&&!allLive()&&[...go.legs,...lap.legs,...back.legs].some(g=>g.k=="lift"&&D.lifts[g.i].up))s-=40;if(f=="busy")s-=22;if(f=="icy")s-=22;
  out.push({A,t,hv,o,s,go,lap,L,c,till,back,bus,mins,lf,gr:lr?lr.g:null,f})}
 return{list:out.sort(fSort),why}}
const legTxt=r=>r.legs.filter(g=>g.k!="walk"||g.min>=2).map(g=>g.k=="lift"?`搭 ${g.n}`:g.k=="bus"?`在 ${g.fr} 搭 ${fm(g.dep)} 接駁車到 ${g.tt}`:g.k=="ski"?g.min>=1?`滑 ${g.n}`:"":`走 ${Math.round(g.min)} 分`).filter(Boolean).filter((x,i,a)=>x!=a[i-1]).join(" → ");
const BASE={H:["la:2","比羅夫"],Z:["la:27","花園"],V:["la:25","Village"],A:["la:21","安努普利"]};
function areas(A,t){const x=A=="me"?null:resOf(A);return Object.entries(BASE).map(([k,[v,n]])=>{const L=D.lifts.filter(l=>l.r==k),on=L.filter(l=>{const i=D.lifts.indexOf(l);return!off(l,i)&&t<hm(l.c)}),up=L.filter(l=>l.up),uo=up.filter(l=>on.includes(l)).length,w=(LV.wx[k]||[]),b=w.find(q=>!q.top)||{},p=w.find(q=>q.top)||{};
 let how="";if(FR&&FR.fr)how=`從你的地點開車約 ${HM.t[k]??"—"} 分`;else if(k!=x){const s=solve(A,v,t,{max:2,nobus:1}),s3=s?null:solve(A,v,t,{max:3,nobus:1}),B=solve(A,v,t,o2);how=s?`可以滑過去，約 ${Math.round(s.arr-t)} 分`:(s3?"滑過去要走黑線":(st.fd?"滑不過去":"現在滑不過去"))+(B&&B.legs.some(g=>g.k=="bus")?`，到 ${B.legs.find(g=>g.k=="bus").fr} 搭 ${fm(B.legs.find(g=>g.k=="bus").dep)} 接駁車，${fm(B.arr)} 到`:"，接駁車也沒班了")}else how="你從這區出發";
 return`<div class="row"><span class="ic">${tg(k)}</span><span><b>${uo?`上層開 ${uo}／${up.length}`:"上層都沒開"}，共開 ${on.length}／${L.length}</b><span class="mut">${how}${!st.fd&&b.t?`<br>山下 ${esc(b.c)}°C、風 ${esc(b.w||"—")}、24 小時新雪 ${esc(b.d??"—")} 公分${p.w?`；山頂風 ${esc(p.w)}`:""}（${ago(b.t)}更新）`:""}</span></span></div>`}).join("")}
st.fq={d:0,t:null,a:null,p:"calm"};let fAlt=false,FR=null,fIdx=0,fSeen=0;
// 從按鈕打開時自己挑時段：開門前排今天 8:30，下午 3 點半後排明天 9:00
function fOpen(){const n=jst();st.fq.d=n>=930?1:0;st.fq.t=n>=930?540:n<500?510:null;const q=gR().find(r=>r.k=="ns");return RZ||rP||!q||q.m>30?fx():flat()}
// 不在二世谷：先比附近哪個雪場適合練平花。FX 是各雪場坡度長度符合的雪道（不含黑線），建置時從 maps 取
const FX=/*FX*/{},gtR=r=>GTK[r.k]||(r.k=="ns"?GTK["ns:A"]:null);let fxV=null;st.fx=0;
const fxS=o=>(o.s>0?0:o.s<0?-500:-1000)+gtR(o.r).h*20-o.r.m*.45-(o.s==1&&!o.soft?20:0)-(o.r.ex||o.r.lt?45:0)+(o.r.k==fxV?60:0);
const fxRank=(d,now)=>gR().filter(r=>gtR(r)&&r.m<=st.g.max).map(r=>gEval(r,d,now)).sort((a,b)=>fxS(b)-fxS(a)||a.r.hub-b.r.hub);
async function fx(){st.route=null;st.sel=null;st.ftp=null;st.fd=0;st.pw=0;st.fx=1;fxV=ctxK();sheet(`<div data-peek><div class="hd"><div><h2 id="gl">比附近雪場的平花場地…</h2></div>${X}</div></div>`,{mini:false});tab("flat");draw();const k=++GO.k;++fSeen;await Promise.all([gLoad(),live(),gOff()]);if($("gl")&&st.fx&&k==GO.k)fxShow()}
const fxRow=(k,q)=>`<button class="row" data-a="fxr" data-v="${k}:${q.i}"><span class="ic gw">${rLv(q.l)}</span><span><b>${esc(rNm(q))}</b><span class="mut">練習段 ${dtx(q.ps[0])}，${q.ps[1]}°</span></span></button>`;
function fxShow(){if(fxPick)fxV=fxPick;const d=st.fq.d,now=d?540:jst(),L=fxRank(d,now),tp=fxPick&&gR().find(r=>r.k==fxPick),to=tp&&gtR(tp)?gEval(tp,d,now):null,b=to||L.find(gEligible),W=pDn(d),v=fxV&&rR(fxV),vo=v&&gR().find(r=>r.k==fxV),ve=vo&&gtR(v)?gEval(vo,d,now):null,x=b&&gtR(b.r),ns=b&&b.r.k=="ns",F=b?FX[b.r.k]||[]:[];
 sheet(`<div data-peek><div class="hd"><div><h2>${to?`${esc(tp.n)} · ${"找平花"}`:b?`${W}平花首選 ${esc(b.r.n)}`:`${W}附近沒有適合的平花場地`}</h2><div>${b?`${hN(x.h)} ${gDr(b.r)}。${esc(b.why)}。`:L.some(o=>o.s<0)?"讀不到預報":L.length?"平花玩家推薦的雪場多半不開。":"這個車程內沒有平花玩家推薦的雪場。把下面的車程放寬。"}</div></div>${X}</div>${v&&(!b||b.r.k!=fxV)?`<div class="note">${gtR(v)?ve?`${esc(v.n)}：${esc(ve.why)}。`:"":`沒找到平花玩家推薦${esc(v.n)}，所以改推附近的。`}</div>`:""}${fwTip()}<div class="acts">${b?`${gNav(b.r,1)}${ns?'<button class="bt" data-a="fns">看二世谷哪一條</button>':rBtn(b.r)}${tkBtn(b.r)}<a class="bt" target="_blank" rel="noopener" href="${b.r.u}">${gU(b.r)}</a>`:d<3?`<button class="bt p" data-a="gd" data-v="${d+1}">看${dl(d+1)}</button>`:""}<button class="bt" data-a="kt">找平花教練</button></div></div>
 ${b&&!b.live?'<p class="mut">風是預報，出門前先確認有沒有營業。</p>':""}
 <div class="acts">${hBtn()}${RGS.map(g=>`<button class="chip" data-a="gr" data-v="${g.id}" aria-pressed="${g.id==gRG().id}">${g.n}</button>`).join("")}</div>
 ${originNote()}${gRG().b.length>1||gOrigin()?`<div class="seg">${gRG().b.map(y=>`<button data-a="gb" data-v="${y[0]}" aria-pressed="${!gOrigin()&&y[0]==gB()[0]}">從${esc(y[1])}</button>`).join("")}</div>`:""}
 <div class="seg">${[0,1,2,3].map(i=>`<button data-a="gd" data-v="${i}" aria-pressed="${d==i}">${dl(i)}</button>`).join("")}</div>
 ${b?`${x.course?`<p><b>玩家點名：</b>${esc(x.course)}</p>`:""}${x.note?`<p>${esc(x.note)}</p>`:""}${F.length?`<h3>${esc(b.r.n)}坡度適合的雪道</h3>${F.map(q=>fxRow(b.r.k,q)).join("")}<p class="mut">用地形算的，玩家沒有逐條點名。單條雪道有沒有開看不到，到現場先確認。</p>`:""}<p class="mut">來源：${gtS(x)}</p>`:""}
 <h3>平花玩家推薦的雪場</h3><div class="seg">${[[60,"1 小時內"],[90,"90 分內"],[120,"2 小時內"],[180,"3 小時內"]].map(([m,n])=>`<button data-a="gm" data-v="${m}" aria-pressed="${st.g.max==m}">${n}</button>`).join("")}</div>
 ${L.map(o=>`<button class="row" data-a="${o.r.k=="ns"?"fns":"rz"}" data-v="${o.r.k}"><span class="ic gw">${gTag(o)}</span><span><b>${esc(o.r.n)}</b> ${hN(gtR(o.r).h)}<span class="mut">${gDr(o.r)}・${esc(o.why)}</span></span></button>`).join("")}
 ${v&&!gtR(v)&&(FX[fxV]||[]).length?`<h3>${esc(v.n)}坡度適合的雪道</h3><p class="mut">沒有玩家推薦，只是坡度和長度符合。</p>${FX[fxV].map(q=>fxRow(fxV,q)).join("")}`:""}
 <details class="fo" data-k="fx"><summary>${"說明和資料來源"}</summary><p class="mut">以${originName()}出發算。只列平花玩家推薦過的雪場，先看會不會開，再比推薦多寡和車程。練習段要 ${FMIN}–${FMAX}°、連續 ${FLEN} 公尺以上。</p></details>`,{mini:false});tab("flat");if(!RZ)fwMap(fxPick);draw()}
async function flat(spin){st.fx=0;st.route=null;st.sel=null;st.ftp=null;const q=st.fq;sheet(`<div data-peek><div class="hd"><div><h2 id="reel">讀官方狀態…</h2><div class="mut">纜車、雪道、風和雪</div></div>${X}</div></div>`,{mini:false});tab("flat");draw();const tk=++fSeen;await Promise.all([live(),gLoad()]);if(tk!=fSeen||!$("reel"))return;
 st.fd=q.d;const t=q.t??(q.d?540:jst());st.fh=t;const A=fStart();const fr=fRem(),rk=fr?rankFar(t,q.d):rank(A,t,q.d);fAlt=false;FR={...rk,n:rk.list.filter(x=>isRec(x.o)).length,A:fr&&rk.list[0]?rk.list[0].A:A,fr,t,d:q.d};fIdx=0;if(FR.n>1&&spin!==false&&!matchMedia("(prefers-reduced-motion:reduce)").matches)await reel(tk);if(tk==fSeen&&$("reel"))fShow()}
function reel(tk){return new Promise(r=>{let n=0,k=45;(function f(){const e=$("reel");if(!e||tk!=fSeen)return r();e.textContent=FL[(n*5+3)%FL.length].g.n;if(++n>13)return r();k*=1.13;setTimeout(f,k)})()})}
const dl=d=>{const x=new Date(addDay(d)+"T12:00Z");return(d?["","明天","後天","大後天"][d]:"今天")+` ${x.getUTCMonth()+1}/${x.getUTCDate()}`};
// 清單列；沒有玩家推薦的另外標
const fRows=L=>L.slice(0,6).map(([y,i])=>`<button class="row" data-a="fpick" data-i="${i}"><span class="ic">${tg(y.o.g.r)}</span><span><b>${esc(y.o.g.n)}${isRec(y.o)?"":" <small>沒有玩家推薦</small>"}</b><span class="mut">${hs(y.o.k)} ${y.o.deg.toFixed(0)}°・練習段 ${dtx(y.o.len)}・${Math.max(1,Math.round(y.mins+(y.drv||0)))} 分到・人潮${cw(y.c)}${y.bus?"・要搭接駁車":""}</span></span></button>`).join("");
// 平花玩家推薦的其他雪場：跟著「去哪滑」目前的地區和出發地
function fOth(){const L=gR().filter(r=>GTK[r.k]&&r.m<=240).map(r=>[GTK[r.k],gEval(r,FR.d,FR.d?540:jst())]).sort((a,b)=>(b[1].s!=0)-(a[1].s!=0)||b[0].h-a[0].h||a[1].r.m-b[1].r.m);return L.length?`<h3>平花玩家推薦的其他雪場</h3><p class="mut">車程從${gB()[1]}算，多半不開的排後面。</p>${foldList(L.map(([x,o])=>`<div class="row"><span class="ic gw">${gTag(o)}</span><span><b>${esc(o.r.n)}</b> ${hN(x.h)}<br><span class="mut">${gDr(o.r)}・${esc(o.why)}</span>${x.course?`<br>點名：${esc(x.course)}`:""}${x.note?`<br>${esc(x.note)}`:""}<br><span class="mut">來源：${gtS(x)}</span><span class="acts">${gNav(o.r)}${rBtn(o.r)}</span></span></div>`),6,"othL")}<div class="acts"><button class="bt" data-a="fxo">跟其他雪場比</button></div>`:""}
const R_=()=>fRem()?esc(HM.n):esc(nm(fStart()));
function fCond(){const q=st.fq;return`<h3>條件</h3><div class="seg">${[["calm","人少優先"],["near","近的優先"]].map(([v,n])=>`<button data-a="fp" data-v="${v}" aria-pressed="${q.p==v}">${n}</button>`).join("")}</div><div class="ft"><span class="mut">從</span><button class="sel" data-a="pk" data-w="f">${R_()}</button>${hBtn()}</div>${HM&&!hNear()?`<p class="mut">這一頁只排二世谷四區${hFar()?"，所以先開車過去":"，離你的地點太遠"}。</p>`:""}<div class="seg">${[0,1,2,3].map(d=>`<button data-a="fd" data-v="${d}" aria-pressed="${q.d==d}">${dl(d)}</button>`).join("")}</div><label class="tm">幾點出發 <input type="time" id="fT" value="${fm(FR.t).padStart(5,"0")}">${q.t!=null&&!q.d?'<button class="bt" data-a="fnow">改回現在</button>':""}</label>`}
function fShow(){const R=FR,h=hourOf(R.d,R.t),x=R.n||fAlt?R.list[fIdx]:null,alt=R.list.map((y,i)=>[y,i]).filter(([y,i])=>i>=R.n);st.fd=R.d;let gu=null;if(!h||h.g<12)for(let k=Math.floor(R.t/60)+1;k<=16;k++){const y=hourOf(R.d,k*60);if(y&&y.g>=12){gu=[k,y.g];break}}const lo=`<details class="fo" data-k="four"><summary>四區${R.d||!allLive()?"預估":"現況"}</summary>${areas(R.A,R.t)}</details>`,src=`<details class="fo" data-k="flat"><summary>${"說明和資料來源"}</summary><p class="mut">纜車、雪道、壓雪：Niseko United 官方狀態。預報：Open-Meteo。整條坡度：官方雪道圖；練習段用地形算。愛心：平花玩家推薦的多寡，有玩家推薦的排前面。<b>人潮是推估</b>，看平常熱門程度、時段和上層有沒有停，雪場沒有公布即時人數。</p></details>`,
  wn=(!LV.t||!allLive()?'<div class="note red"><b>沒讀到今天的官方狀態。</b>下面只照平常時刻表算，先看現場再走。</div>':LV.err||!fresh()?`<div class="note">官方狀態是 ${ago(LV.t)}讀的，可能變了。</div>`:"")+(R.d?`<div class="note bl">這是${dl(R.d)}的預排。${h?`預報陣風每秒 ${Math.round(h.g)} 公尺，${h.g>=12?"上層很可能停，已先當作沒開":h.g>=9?"上層有機會停":"上層應該能開"}。`:""}當天再抽一次。</div>`:"")+(!R.d&&early()?'<div class="note bl">還沒開門，先照時刻表和風的預報排。8:30 後再抽一次，會用官方狀態。</div>':"")+(gu?`<div class="note red"><b>${gu[0]} 點左右風會變大。</b>預報陣風每秒 ${Math.round(gu[1])} 公尺，上層可能停。要靠上層纜車回來的話，${gu[0]-1} 點半前先回。</div>`:"");
 if(!x){st.ftp=null;sheet(`<div data-peek><div class="hd"><div><h2>${R.d?"這個時間":"現在"}沒有${R.list.length?"玩家推薦又能滑":"適合"}的地方</h2><p>${R.list.length?`平花玩家推薦的安努普利${R.d?"到不了或不會開":"現在到不了或沒開"}。下面幾條坡度和長度符合，但沒有玩家推薦過。`:R.t>=930?"平緩的雪道快收班或已收班了。":"符合條件的都到不了或沒開。"}</p></div>${X}</div><div class="acts">${R.d<3?`<button class="bt p" data-a="fd" data-v="${R.d+1}">看${dl(R.d+1)}</button>`:""}<button class="bt" data-a="fre">重新讀取</button></div></div>${wn}${fRows(alt)}${fOth()}${R.why.length?`<details class="fo" data-k="why"><summary>${"為什麼沒有其他的"}</summary>${R.why.slice(0,8).map(([o,w])=>`<p class="mut">${esc(o.g.n)}（${RN[o.g.r]}）：${w}</p>`).join("")}</details>`:""}${lo}${fCond()}${src}`);tab("flat");return fBind()}
 const o=x.o,la=latest("fb:"+o.k,x.hv,{max:2,mode:"any"},true),leave0=Math.min(x.till,(la??x.till)-(x.back.legs.some(g=>g.k=="lift"||g.k=="bus")?15:0)),bl=x.back.legs.find(g=>g.k=="bus"),bL=x.back.legs.filter(g=>g.k=="lift").map(g=>D.lifts[g.i]),m=MIS[(fIdx*2+Math.floor(R.t/60)+R.d)%MIS.length];const leave=Math.max(x.go.arr,Math.min(leave0,...bL.map(l=>hm(l.c)-15),...(gu&&bL.some(l=>l.up)?[gu[0]*60-30]:[])));x.leave=leave;st.ftp=o.p;
 sheet(`<div data-peek><div class="hd"><div>${tg(o.g.r)} ${lv(o.g.l)}<h2>去 ${esc(o.g.n)} 練</h2><div><b>${fm(x.go.arr)} 到</b>，最晚 <b>${fm(leave)}</b> 離開・人潮${cw(x.c)}（推估）</div></div>${X}</div>${fPeek(o)}<div class="acts">${x.far?navA(x.far,`導航到${RN[x.far]}`,1):""}<button class="bt${x.far?"":" p"}" data-a="fgo">${x.far?"到了之後怎麼滑":"帶我去"}</button><button class="bt" data-a="fnext">再抽一次</button>${camBtn("run:"+o.k,"f")}<button class="bt" data-a="fcopy">給教練</button><button class="bt" data-a="kt">找平花教練</button><button class="bt" data-a="tk" data-v="ns">雪票</button></div></div>${wn}
 ${x.bus&&LV.news&&!R.d?`<div class="note"><b>這趟要搭接駁車。</b>${esc(LV.news)}公告說接駁車因能見度暫停，沒寫日期。先問櫃台再去。</div>`:""}
 <p><b>怎麼去：</b>${x.far?`${fm(R.t)} 從${esc(HM.n)}開車約 ${x.drv} 分到${RN[x.far]}，再`:""}${esc(legTxt(x.go))||"你就在旁邊"}，約 ${Math.max(1,Math.round(x.mins))} 分。</p>
 <h3>場地</h3>${fInfo(o)}
 <p><b>練哪一段：</b>${fw(o)}，地圖上黃色那段。${o.k=="Z|Juicy Fruit"?"前面要先滑一段 Colly's Folly（紅線，約 12°）。官方圖上有中途站，能在那下車就可以跳過，問一下站務員。":""}</p>
 <p><b>一趟：</b>約 ${Math.round(x.L)} 分，重複搭 ${x.lf.map(l=>l.n).join("、")}。${R.d?"壓雪狀態要當天早上才知道。":x.gr==null?"安努普利沒公布壓雪狀態。":x.gr?"官方標示有壓雪。":"官方標示沒壓雪，雪面可能不平。"}</p>
 <p><b>怎麼回：</b>${esc(legTxt(x.back))}${x.far?`，回${RN[x.far]}停車的地方`:""}。${bl?`回程要搭接駁車，末班 ${fm(bl.last)}。`:""}</p>
 <h3>這趟的任務</h3>${m.map((s,i)=>`<label class="row" style="min-height:44px"><input type="checkbox" style="width:22px;height:22px;flex:none"><span>${s}</span></label>`).join("")}<p class="mut">任務是我排的，教練說的優先。做動作前先回頭看上面有沒有人，靠邊停。</p>
 ${R.d?"":`<h3>到了發現不對？</h3><div class="acts"><button class="bt" data-a="fbad" data-v="busy">人很多</button><button class="bt" data-a="fbad" data-v="icy">太冰太硬</button><button class="bt" data-a="fbad" data-v="shut">沒開</button></div>`}
 ${R.n>1||alt.length?`<h3>其他選擇</h3>`:""}${fRows(R.list.map((y,i)=>[y,i]).filter(([y,i])=>i<R.n&&i!=fIdx))}${fRows(alt.filter(([y,i])=>i!=fIdx))}
 ${fOth()}
 <details class="fo" data-k="why"><summary>${"為什麼沒有其他的"}</summary><p class="mut"><b>不推薦：</b>${FL.filter(o=>o.no=="s").map(o=>`${RN[o.g.r]} ${esc(o.g.n)}`).join("、")}的練習段不到 ${FLEN} 公尺。${FL.filter(o=>o.no==1).map(o=>`${RN[o.g.r]} ${esc(o.g.n)}`).join("、")}太平（${FMIN}° 以下）。</p></details>
 ${lo}${fCond()}${src}`);tab("flat");fBind();fit(boundsOf(o.p),{max:.55,m:46})}
function fBind(){$("fT").addEventListener("change",e=>{if(e.target.value){st.fq.t=hm(e.target.value);flat(false)}});draw()}
function fCopy(){const x=FR.list[fIdx],o=x.o,t=`平花練習 ${dl(FR.d)}\n地點：${o.g.n}，${RE[o.g.r]}（${fw(o)}，約 ${Math.round(o.deg)}°，練習段 ${dtx(o.len)}）\n時間：${fm(x.go.arr)} 到 ${fm(x.leave)}\n纜車：${x.lf.map(l=>l.n).join("、")}\n\nGround trick session, ${addDay(FR.d)}\nWhere: ${o.g.n}, ${RE[o.g.r]} (about ${Math.round(o.deg)} degrees, ${Math.round(o.len/10)*10} m section)\nTime: ${fm(x.go.arr)} to ${fm(x.leave)}\nLift: ${x.lf.map(l=>l.n).join(", ")}`;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>say("已複製，中英文都有，貼給教練"),()=>{sheet(`<div data-peek><div class="hd"><div><h2>長按複製</h2></div>${X}</div></div><textarea readonly style="width:100%;height:230px;font:inherit;padding:10px;border:1px solid var(--line);border-radius:10px">${esc(t)}</textarea>`)})}
function fAct(a,v,b){if(a=="fns"){fxPick="";fwNs();return flat()}if(a=="fxo"){fxPick="";return fx()}if(a=="fxr"){const[k,i]=v.split(":");return rOpen(k).then(()=>{if(RZ&&RZ.k==k)rRun(+i)})}
 if(a=="fgo"){const x=FR.list[fIdx];st.rq={max:2,mode:"any",t:x.far?x.t:FR.d||st.fq.t!=null?FR.t:jst(),back:false,a:x.A,b:"ft:"+x.o.k,bt:null};st.keep=1;runRoute()}
 else if(a=="fnext"){const N=FR.n&&fIdx<FR.n?FR.n:FR.list.length;if(N<2)return say(FR.n?"有玩家推薦的現在只有這一個":"現在只有這一個符合");fIdx=(fIdx+1)%N;const tk=++fSeen;$("body").scrollTop=0;const e=$("body").querySelector("h2");e.id="reel";(matchMedia("(prefers-reduced-motion:reduce)").matches?Promise.resolve():reel(tk)).then(()=>{if(tk==fSeen&&$("reel"))fShow()})}
 else if(a=="fpick"){fIdx=+b.dataset.i;fAlt=true;$("body").scrollTop=0;fShow()}else if(a=="fcopy")fCopy();else if(a=="fre"){LV.t=0;flat()}else if(a=="fd"){st.fq.d=+v;st.fq.t=+v?540:null;flat(false)}else if(a=="fp"){st.fq.p=v;flat(false)}else if(a=="fnow"){st.fq.t=null;flat(false)}
 else if(a=="fbad"){fbk[FR.list[fIdx].o.k]=v;try{localStorage.setItem("nskF",JSON.stringify({day:day(),f:fbk}))}catch(e){}say("記下了，今天會避開");flat()}}
