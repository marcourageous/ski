/* ---------- 日場、夜滑到幾點 ---------- */
// hours.json：2026-12-30 逐一看雪場官網。時間是最後一班纜車。d 日場 [從,到,時間]，n 夜滑 [從,到,星期幾(0=日,H=假日,空=每天),時間]，x 特別日（0=休息），c 公休的星期
// 今天有讀到官網逐條時間就用官網的，沒有才用這張表
const HR=/*HOURS*/{},JHOL=["2026-12-31","2027-01-01","2027-01-02","2027-01-03","2027-01-11","2027-02-11","2027-02-23","2027-03-22"];
// Links between base areas run late but are not ski lifts.
const hLink=/ゲートウェイ|イーストゴンドラ1号線|タワーペア|ロープウ/;
const nsNight={H:"19:00",Z:"20:00",V:"19:00",A:"19:30"};
function hPlan(k,D0){
 if(k=="ns")return D0<"2026-11-28"||D0>"2027-05-05"?null:{d:"15:15",n:D0>="2026-12-12"&&D0<="2027-03-22"?"20:00":"",up:1};
 const x=HR[k];if(!x)return null;
 const wd=String(new Date(D0+"T12:00Z").getUTCDay()),hol=JHOL.includes(D0),inn=v=>D0>=v[0]&&D0<=v[1];
 if(x.x&&Object.hasOwn(x.x,D0)){const v=x.x[D0];return v?{d:v[0],n:v[1]}:{off:1}}
 if((x.c||[]).some(v=>inn(v)&&v[2].includes(wd)&&!hol))return {off:1};
 const d=x.d.find(inn),n=x.n.find(v=>inn(v)&&(!v[2]||v[2].includes(wd)||hol&&v[2].includes("H")));
 return d?{d:d[2],n:n?n[3]:""}:null
}
function hHours(k,d=0){
 const p=hPlan(k,addDay(d));
 if(d||k=="ns"||p?.off)return p;
 const L=(gBoard(k)?.L||[]).filter(v=>v[3]&&!gNoCount.test(v[0])&&(k=="ad"||!hLink.test(v[0])));
 if(!L.length)return p;
 const last=a=>a.map(v=>v[3]).sort((a,b)=>hm(a)-hm(b)).at(-1)||"";
 // A lift marked as stopped still keeps its posted hours after closing time.
 const D=last(L.filter(v=>hm(v[3])<=1025)),N=L.filter(v=>hm(v[3])>1025),on=N.filter(v=>v[1]!="X");
 // Every night lift stopped by the resort: no night skiing. None listed: trust the season plan.
 // Lifts that run on into the evening also serve the day session.
 const day=on.length&&p?.d&&(!D||hm(p.d)>hm(D))?p.d:D||p?.d||"";
 return {d:day,n:on.length?last(on):N.length?"":p?.n||""}
}
function hLine(k,d=0){
 const h=hHours(k,d);if(!h)return "";
 if(h.off)return "這天休息";
 return [h.d&&(h.up?`上層到 ${h.d}`:`日場到 ${h.d}`),h.n?`夜滑到 ${h.n}`:"沒有夜滑"].filter(Boolean).join(" · ")
}
const hHtml=(k,d)=>{const t=hLine(k,d);return t?`<div class="hrs">${t}</div>`:""};
// Tonight, once the day lifts are too late to reach.
function gNight(o,r,now){
 const h=hHours(r.k,0),arr=now+(Number.isFinite(r.m)?r.m:0);
 if(!h?.n||arr>hm(h.n)-45)return null;
 const f=forecastOf(r),G=[];
 if(f)for(let t=Math.floor(Math.max(arr,960)/60);t*60<=hm(h.n);t++){const g=f.g[f.t.indexOf(addDay(0)+"T"+String(t).padStart(2,"0")+":00")];if(Number.isFinite(g))G.push(g)}
 const mx=G.length?Math.max(...G):null,q={...o,late:0,nt:1,live:1,arr,H:[],soft:0,n:Math.floor((hm(h.n)-arr)/60)};
 if(mx!=null)q.mx=mx;else delete q.mx;
 let c=null;
 if(r.k=="ns"){
  const a=jToday();if(a.size==NS4.length){const L=D.lifts.map((l,i)=>jPublished(l,i,a)).filter(x=>x.i!==19);c={on:L.filter(x=>x.yes).length,w:L.filter(x=>/STANDBY|TEMPORARILY/.test(x.s||"")).length,all:L.length}}
 }else{const b=gBoard(r.k);if(b){c=gCount(b.L,now);q.of=b}}
 if(c&&!c.on&&!c.w)return {...q,s:0,why:"官方：現在一條纜車都沒開"};
 if(mx>=WSTOP)return {...q,s:0,gusty:true,why:gKm(q)+(c?.on?" · "+`官方：開 ${c.on}／${c.all} 條`:"")};
 return {...q,s:1,why:c?.on?`官方：開 ${c.on}／${c.all} 條`:`夜滑到 ${h.n}`}
}
