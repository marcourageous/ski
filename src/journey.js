/* Go skiing: live upper lifts and a local, mode-specific journey. No location is sent to an external router. */
const JY={a:"",zone:"H",mode:"",error:"",seq:0},JBASE={H:"la:0",Z:"poi:h308",V:"poi:hilton",A:"poi:nook"};
const jOfficial="https://www.niseko.ne.jp/en/niseko-lift-status/",jTimes="https://www.niseko.ne.jp/ja/wp-content/uploads/2020/08/united-shuttle-2026_ja.pdf";
// Only live requests populate this board. The published state and its last change are distinct.
const JBOARD={};
function jRead(){
 const times=[...jToday()].map(k=>JBOARD[k].at).filter(x=>recent(x,90000)&&jpDay(x)==day());
 return times.length?stamp(Math.min(...times)).slice(11,16):"";
}
const jSec=()=>{const t=[...jToday()].map(k=>JBOARD[k].at);return t.length?new Date(Math.min(...t)+324e5).toISOString().slice(11,19):""};
// What the reload button is doing, in words, so a press is never silent.
function jHead(){
 const m=JY.msg,t=jSec();
 if(JY.load)return `<b role="status">${"上層纜車"} · ${"讀取中…"}</b>`;
 if(m&&(m.ok||pollLifts.n===m.n||!pollLifts.ok))return `<b role="status" class="${m.ok?"ok":"bad"}">${m.text}</b>`;
 return `<b role="status">${"上層纜車"} · ${t?"官網讀取"+" "+t+" JST":"未確認"}</b>`;
}
async function jReload(){
 if(JY.load)return;
 // An open or just-used menu would otherwise block the repaint.
 document.activeElement?.blur?.();
 const states=()=>D.lifts.map((l,i)=>i===19?"":boardState(JBOARD[l.r]?.lift?.[i],l)),was=states(),had=!!jSec(),t0=Date.now();
 JY.load=1;JY.msg=null;jRefresh();
 let ok=false,off=navigator.onLine===false;
 try{if(!off)ok=await pollLifts(true)}catch{}
 // Long enough to be seen even when the answer takes a tenth of a second.
 const left=600-(Date.now()-t0);if(left>0)await new Promise(r=>setTimeout(r,left));
 const now=states(),n=now.filter((s,i)=>s!==was[i]).length,bad=off?[]:pollLifts.bad||[];
 const text=ok?`✓ ${"已更新"} ${jSec()}${had?" · "+(n?`${n} 條狀態有變`:"狀態沒變"):""}`:off?"沒有網路，還沒更新":(bad.length<NS4.length?bad.map(k=>RN[k]).join("、")+" · ":"")+"讀不到官網，請再按一次";
 const m=JY.msg={ok,text,n:pollLifts.n};
 JY.load=0;boardPaint();
 if(ok)setTimeout(()=>{if(JY.msg===m){JY.msg=null;jRefresh()}},5000);
}
// Areas whose official board was just read.
function jToday(){
 return new Set(Object.keys(JBOARD).filter(k=>boardOk(JBOARD[k])&&Object.keys(JBOARD[k].lift).length));
}
function jPublished(l,i,areas){
  const board=JBOARD[l.r],v=board?board.lift[i]:LV.lift[i];
  const s=board?(areas.has(l.r)?boardState(v,l):null):lsOf(i);
  return {i,l,v,s,known:!!s,yes:s=="OPERATING"||s=="OPERATION_SLOWED"};
}
function jSummary(){
 const posted=Object.keys(JBOARD).length>0;
 if(!posted&&!allLive())return null;
 const areas=jToday(),rows=D.lifts.map((l,i)=>jPublished(l,i,areas)).filter(x=>x.i!==19);
 if(rows.some(x=>!x.known)){
  const invalid=rows.some(x=>!x.known&&recent(JBOARD[x.l.r]?.at,90000)&&x.v&&!Object.hasOwn(LST,x.v.s));
  return invalid?{invalid:true}:null
 }
 const on=rows.filter(x=>x.yes);
 return {all:rows.length,on,up:on.filter(x=>x.l.up).length,wait:rows.filter(x=>x.s==="STANDBY").length}
}
function jUpper(k){
 const rows=[],areas=jToday();let on=0,unknown=0;
 D.lifts.forEach((l,i)=>{
  // The official board reports Wonderland A/B together as one lift.
  if(!l.up||k&&k!=l.r||i===19)return;
  const x=jPublished(l,i,areas);
  if(!x.known)unknown++;else if(x.yes)on++;
  rows.push(x);
 });
 const total=rows.length,off=total-on-unknown;
 return{rows,on,unknown,off,total};
}
function jParts(u){
 return [["ok",u.on&&"運行中"+" "+u.on],["bad",u.off&&"未運行"+" "+u.off],["",u.unknown&&"未確認"+" "+u.unknown]].filter(x=>x[1]);
}
function jCount(u){
 return u.unknown==u.total?"未確認":jParts(u).map(x=>x[1]).join(" · ");
}
// The stripes and colours are the ones on the resort's own map.
const jLabel=x=>`${x.s?`<i class="lz ${x.s}" aria-hidden="true"></i>`:""}${x.s=="SUSPENDED"?"停駛":x.s?LST[x.s]:"未確認"}`;
function jHome(){
 const u=jUpper();
 return `<button class="ju" data-a="jhome">上層纜車 · ${jCount(u)} ›</button>`;
}
function jRows(k){
 const u=jUpper(k);
 return u.rows.sort((a,b)=>b.l.e[1]-a.l.e[1]).map(x=>{
  const {i,l,v,known,yes}=x;
  const same=v&&recent(v.t,864e5)&&jpDay(v.t)==day()&&Object.hasOwn(LST,v.s);
  const label=jLabel(x);
  const time=v&&recent(v.t,365*864e5)?stamp(v.t).slice(same?11:5,16):"";
  const end=known&&!yes?"":v?.c||l.c;
  return `<div class="jr"><b>${i===5?"Wonderland Chair":esc(l.n)}</b><span class="${yes?"ok":known?"bad":"mut"}">${label}</span><small>${time?"上次回報"+" "+time:""} ${end?"末班"+" "+(l.ap&&!v?.c?"≈":"")+end:""}</small></div>`;
 }).join("");
}
const jFix=()=>!routeRisk(st.pin||st.me);
function jOrigin(){
 if(jFix())return "me";
 if(HM&&st.g.r=="me"){
  const p=toXY(HM.la,HM.lo);
  const near=D.poi.filter(q=>!q.noroute&&!q.mtn&&q.f.includes("stay")).map(q=>[dist(p,[q.x,q.y]),q.id]).sort((a,b)=>a[0]-b[0])[0];
  if(near&&near[0]<=65)return "poi:"+near[1];
 }
 return "";
}
function jMountain(a){
 if(a!="me")return !!(BYV[a]?.top||BYV[a]?.i?.mtn);
 const p=st.pin||st.me;
 if(!p)return false;
 if(!jFix()||![p.x,p.y].every(Number.isFinite))return false;
 const xy=[p.x,p.y];
 if(D.poi.some(q=>!q.mtn&&!q.noroute&&dist(xy,[q.x,q.y])<350))return false;
 // Require positive evidence of proximity to terrain. A distant hotel is not a ski run.
 return !!onLift(p)||D.runs.some(r=>r.i.some(v=>dist(xy,D.nodes[v])<120));
}
function jStart(){
 JY.seq++;JY.a=jOrigin();JY.error="";JY.mode="";
 const p=JY.a=="me"?st.pin||st.me:BYV[JY.a]?.i;
 const nearby=p&&near(p.x,p.y,1)[0];
 JY.zone=nearby&&nearby[1]<1500&&NS4.includes(nearby[0].r)?nearby[0].r:"H";
 if(gOrigin())st.g.t=localBase;
}
function jChoice(r){
 return NAV[r.k]||r.k=="ns"?`<button class="bt" data-a="gt" data-v="${r.k}">${r.n} · ${"怎麼去"}</button>`:"";
}
function jCompare(L,t,d){
 const opts=[t,...L.filter(x=>x.r.k!=t.r.k).slice(0,2)];
 return `<div class="jopts">${opts.map(x=>`<button data-a="gt" data-v="${x.r.k}" aria-pressed="${x===t}"><b>${x.r.n}</b>${gBadge(x.r)?`<small>${gBadge(x.r)}</small>`:""}${gTag(x)}${(h=>h?.off?`<small>${"這天休息"}</small>`:h?`<small>${h.up?`上層到 ${h.d}`:`日場到 ${h.d}`}</small><small>${h.n?`夜滑到 ${h.n}`:"沒有夜滑"}</small>`:"")(hHours(x.r.k,d))}<small>${gDr(x.r)}</small></button>`).join("")}</div><button class="jmore" data-a="jlist">${"全部雪場"} (${L.length}) ↓</button>`;
}
function jOptions(){
 const opt=(v,label)=>`<option value="${esc(v)}"${JY.a==v?" selected":""}>${esc(label)}</option>`;
 return opt("","從哪裡出發")+(jFix()?opt("me",nm("me")):"")+IDX.filter(x=>x.i&&!x.i.mtn).map(x=>opt(x.v,x.n)).join("")+IDX.filter(x=>x.top||x.i?.mtn).map(x=>opt(x.v,x.n)).join("");
}
function jPlan(d){
 const a=JY.a,k=JY.zone,b=JBASE[k],mode=JY.mode||(jMountain(a)?"ski":"bus");
 if(mode=="car")return navA(k,"搭車／開車"+" · "+RN[k]+" ↗",1);
 if(JY.error&&!a)return "";
 if(!a||a=="me"&&!jFix())return `<p class="mut">${"請選起點或重新定位"}</p>`;
 const t=d?540:jst(),q={a,b,t,mode,max:2,strict:true,back:false,bt:null};
 const fd=st.fd;let r;
 try{st.fd=d;r=best(a,b,t,q)}finally{st.fd=fd}
 if(!r)return `<div class="note">${mode=="ski"?"無法確認滑行路線，請改看接駁或洽雪場。":"查無可用接駁或步行路線"}</div>`;
 const bus=r.legs.filter(g=>g.k=="bus"),walk=r.legs[0]?.k=="walk"?Math.ceil(r.legs[0].min):0;
 const steps=bus.length?bus.map(g=>`<b>${esc(g.fr)} · ${fm(g.dep)}</b><br>${esc(g.n)} → ${esc(g.tt)} ${fm(g.e)}`).join("<br>"):r.legs.filter(g=>g.k=="ski"||g.k=="lift").map(g=>esc(g.n)).join(" → ");
 const last=Math.max(...jUpper(k).rows.map(({l,i,v})=>hm(d?ORIG[i][1]:v?.c||l.c)));
 const late=last<=r.arr,soon=!late&&last-r.arr<20;
 const warning=bus.length&&!d&&LV.news?`<div class="bad">${esc(LV.news)} · ${"接駁可能停駛，先問櫃台"}</div>`:"";
 const walkOnly=!bus.length&&!steps;
 const caution=mode=="ski"&&!walkOnly&&!d&&!slopesLive()?`<small>${"雪道開放狀態未確認，請看現場標示"}</small>`:"";
 return `<div class="jtrip">${warning}${caution}${walk?"步行"+" ≈ "+walk+" "+"分"+" · ":""}${steps}${steps?"<br>":""}<b>${fm(Math.ceil(r.arr))} → ${esc(nm(b))}</b> · JST${soon?`<div class="bad">${"上層纜車"} · ${"快收班"} ${fm(last)}</div>`:""}${late?`<div class="bad">${"抵達時已過上層預定末班"}</div>`:""}${d?`<div>${dl(d)} · ${"預排"}</div>`:""}${bus.length?`<small>${"依時刻表，請確認有無停駛"}</small>`:""}</div><button class="bt p" data-a="jroute" data-v="${mode}">${walkOnly?"步行":mode=="bus"?"搭接駁車":"滑過去"} · ${"路線"}</button>${bus.length?` <button class="bt" data-a="jboard" data-v="bus">${"看上車站"}</button>`:""}`;
}
function jTop(k){
 const top=jUpper(k).rows.sort((a,b)=>b.l.e[1]-a.l.e[1])[0];
 if(!top)return "";
 const {i,l,known,yes}=top,label=jLabel(top);
 return `<div class="jr"><b>▲ ${i===5?"Wonderland Chair":esc(l.n)}</b><span class="${yes?"ok":known?"bad":"mut"}">${label}</span><small>${l.e[1]} m</small></div>`
}
function jPanel(d){
 const k=JY.zone,mode=JY.mode||(jMountain(JY.a)?"ski":"bus");
 const hint=z=>{
  return jParts(jUpper(z)).map(([c,x])=>c?`<span class="${c}">${x}</span>`:x).join("<br>");
 };
 const zones=NS4.map(z=>`<button data-a="jzone" data-v="${z}" aria-pressed="${k==z}"><b>${RN[z]}</b>${hPlan("ns",addDay(d))?.n?`<small>${`夜滑到 ${nsNight[z]}`}</small>`:""}${d?"":`<small>${hint(z)}</small>`}</button>`).join("");
 return `<div class="jhead">${d?"":`<button type="button" class="jreload${JY.load?" on":""}" data-a="jreload" aria-label="${"重新讀取"}" aria-busy="${!!JY.load}"><span aria-hidden="true">↻</span></button>`}${d?`<b>${dl(d)}</b>`:jHead()}<a href="${jOfficial}" target="_blank" rel="noopener">${"官方即時狀態"} ↗</a></div><div class="jzones">${zones}</div>
 ${d?"":`${jTop(k)}<details id="jdetail"><summary>${RN[k]} · ${"上層纜車"} · ${"末班"}</summary>${jRows(k)}</details>`}
 <div class="jfrom"><select id="jorigin" aria-label="${"從哪裡出發"}">${jOptions()}</select><button class="bt" data-a="jgps">${"我的位置"}</button></div>
 ${JY.error?`<div class="bad">${JY.error}</div>`:""}
 <div class="seg">${[["bus","接駁／步行"],["ski","滑過去"],["car","搭車／開車"]].map(([m,n])=>`<button data-a="jmode" data-v="${m}" aria-pressed="${m==mode}">${n}</button>`).join("")}</div>
 ${jPlan(d)}${mode=="bus"?` <a class="bt" target="_blank" rel="noopener" href="${jTimes}">United Shuttle ↗</a>`:""}`;
}
function jRefresh(){
 const el=$("journey");
 if(!el||!el.dataset?.ns||document.activeElement?.id==="jorigin")return;
 const open=$("jdetail")?.open;
 el.innerHTML=jPanel(st.g.d);
 if(open&&$("jdetail"))$("jdetail").open=true;
}
function jAct(a,v){
 if(a==="jreload")return jReload();
 if(a=="jhome"){if(navigator.onLine!==false)pollLifts(true);if(!gR().some(r=>r.k=="ns")){st.g.r="yotei";st.g.b="hf"}st.g.t="ns";localBase=null;return go()}
 if(a=="jlist"){const e=$("body").querySelector?.("[data-k=goL]");if(e)e.open=true;return $("jall")?.scrollIntoView({block:"start"})}
 if(a=="jzone")JY.zone=v;
 if(a=="jmode"){JY.mode=v;if(v=="car"){JY.seq++;JY.error=""}}
 if(a=="jgps"){
  const id=++JY.seq;
  const fail=()=>{if(id==JY.seq){JY.error="請選起點或重新定位";JY.a="";jRefresh()}};
  if(!navigator.geolocation)return fail();
  JY.error="定位中…";JY.a="";jRefresh();
  navigator.geolocation.getCurrentPosition(p=>{
   if(id!=JY.seq||!$("journey"))return;
   const c=p.coords,[x,y]=toXY(c.latitude,c.longitude);
   if(!recent(p.timestamp,120000)||![x,y,c.accuracy].every(Number.isFinite)||c.accuracy>75||c.accuracy<0)return fail();
   st.pin=null;st.onl=null;st.me={x,y,at:p.timestamp,lat:c.latitude,lon:c.longitude,acc:c.accuracy,z:c.altitude};
   JY.error="";JY.a="me";JY.mode="";jReveal();
  },fail,{enableHighAccuracy:true,maximumAge:5000,timeout:12000});return;
 }
 if(a=="jroute"||a=="jboard"){
  if(!JY.a||JY.a=="me"&&!jFix()){if(!$("journey"))return go();return jRefresh()}
  JY.seq++;PM.ex=0;tab("");pmLeave();const dayOffset=st.g.d;rOut();st.fd=dayOffset;st.flt="";st.pw=0;st.fx=0;
  st.rq={a:JY.a,b:JBASE[JY.zone],t:st.fd?540:jst(),mode:v,max:2,strict:true,back:false,bt:null};
  runRoute();
  if(a=="jboard"&&st.route){
   const idx=st.route.legs.findIndex(g=>g.k=="bus");
   if(idx<0)return;
   const route=st.route,bus=route.legs[idx],walk=route.legs.slice(0,idx);
   const k=Object.keys(D.stops).find(z=>D.stops[z][0]==bus.fr);
   if(!k)return;
   const point=D.nodes[D.stops[k][1]];
   st.route=walk.length?{...route,legs:walk,arr:bus.t,bn:bus.fr}:null;
   sheet(`<div data-peek><div class="hd"><div><b>${"接駁車站"} · ${fm(bus.dep)} JST</b><h2>${esc(bus.fr)}</h2></div>${X}</div><p>${esc(bus.n)} → ${esc(bus.tt)} ${fm(bus.e)}</p><p>${esc(route.an)} · ${"步行"} ≈ ${Math.ceil(bus.t-route.dep)} ${"分"} · ${dtx(walk.reduce((n,g)=>n+plen(g.p),0))}</p><button class="bt p" data-a="jroute" data-v="bus">${"路線"}</button></div>`);
   if(walk.length)fit(boundsOf(walk.flatMap(g=>g.p)),{max:1.1,m:35});else focus(point[0],point[1]);
  }
  return;
 }
 jReveal();
}
function jReveal(){jRefresh();$("journey")?.scrollIntoView?.({block:"start"})}
$("body").addEventListener("change",e=>{
 if(e.target.id!="jorigin")return;
 JY.seq++;JY.a=e.target.value;JY.error="";JY.mode="";jReveal();
});
