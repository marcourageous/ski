/* ---------- 各雪場每條纜車的官方狀態（二世谷以外） ---------- */
// liftlink.json：官網寫的名字 → 這張地圖上第幾條線。「@21」＝畫在這張圖上、但屬於二世谷的纜車
const RLK=/*RLK*/{},RB={k:"",load:0,at:0,msg:null,n:0};
const rNoBoard=k=>k=="ns"||!rR(k)||!!rR(k).nb,rRun1=s=>s=="OPERATING"||s=="OPERATION_SLOWED";
function rBoard(k){
 const x=gBoard(k);if(!x)return null;
 const M=RLK[k]||{},on={},rows=x.L.map(v=>({n:v[0],s:gLift(v),h:v[2]&&v[3]?v[2]+"–"+v[3]:"",w:v[4]})),rest=[];
 for(const o of rows){const m=M[o.n.replace(/\(休止\)/,"").trim()];if(m==null)rest.push(o);else for(const i of[].concat(m))on[i]=o}
 for(const a in M)if(a[0]=="@"){const i=+a.slice(1),p=jPublished(D.lifts[i],i,jToday());if(p.s)on[M[a]]={n:D.lifts[i].n,s:p.s,h:"",w:""}}
 return {x,on,rows,rest}
}
// Same stripes, colours and words as the Niseko board.
const rWord=o=>`<span class="rs ${!o.s?"mut":rRun1(o.s)?"ok":"bad"}">${o.s?jLabel(o):"看官網"}${o.h&&o.s!="SUSPENDED"?" · "+o.h:""}${o.w?" · "+"強風":""}</span>`;
const rClock=t=>new Date(t+324e5).toISOString().slice(11,19);
function rTop(k){
 const r=rR(k),b=rBoard(k),mine=RB.k==k,m=mine&&RB.msg,url=r.bu||r.u;
 const link=`<a href="${url}" target="_blank" rel="noopener">${"官方即時狀態"} ↗</a>`;
 if(rNoBoard(k))return `<div class="jhead"><b>${r.se&&day()>r.se[1]?"沒營業":"官網沒有逐條纜車狀態"}</b>${link}</div>`;
 const c=b&&gCount(b.x.L),at=b?.x.at,time=at?at.slice(11)=="00:00"?"":at.slice(0,10)==day()?at.slice(11):at.slice(5):"";
 const head=mine&&RB.load?`<b role="status">${"讀取中…"}</b>`:m?`<b role="status" class="${m.ok?"ok":"bad"}">${m.text}</b>`:b?`<b role="status">${"官網讀取"+" "+rClock(b.x.got)+" JST"}</b>`:`<b role="status" class="bad">${"讀不到官網，請再按一次"}</b>`;
 const facts=b?[b.x.p?"官網只公告時間，照時間算的":"",time?b.x.y?"上次回報"+" "+time:"官網更新"+" "+time:"",r.y||Date.now()-b.x.got>6e5?"":"每 5 分鐘讀一次官網"].filter(Boolean).join(" · "):"";
 return `<div class="jhead"><button type="button" class="jreload${mine&&RB.load?" on":""}" data-a="rv" data-v="${k}" aria-label="${"重新讀取"}" aria-busy="${!!(mine&&RB.load)}"><span aria-hidden="true">↻</span></button>${head}${link}</div>${c?`<div class="rsum"><b>${`官方：開 ${c.on}／${c.all} 條`}</b></div><div class="mut">${facts}</div>`:""}`
}
const rPlain=o=>`<div class="jr"><b>${esc(o.n)}</b>${rWord(o)}</div>`;
// In the resort chooser there is no map, so the official names stand alone.
function rBox(k,full){
 const b=full&&rBoard(k);
 return `<div id="rbd" data-k="${k}" data-f="${full?1:""}">${rTop(k)}${b?`<details id="rbl"><summary>${"纜車"}（${b.rows.length}）</summary>${b.rows.map(rPlain).join("")}</details>`:""}</div>`
}
function rLifts(){
 const b=rBoard(RZ.k),none=rNoBoard(RZ.k);
 return RZ.lifts.map((o,i)=>`<button class="row" data-a="rl" data-v="${i}"><span class="ic gw">${rTy(o)}</span><span><b>${esc(rLn(o,b?.on[i]))}</b>${b?.on[i]?rWord(b.on[i]):b?`<span class="rs mut">${"官網沒列出"}</span>`:""}<span class="mut">${dtx(o.len)}・海拔 ${o.z[0]} → ${o.z[1]} 公尺</span></span></button>`).join("")+(b?.rest.length?`<h3>${"地圖上沒畫的"}</h3>${b.rest.map(rPlain).join("")}`:"")
}
// A lift without a name on the map takes the official one, and so does a lift the map only names in English.
const rLn=(o,v)=>{const m=rNm(o),cjk=/[\u3040-\u30ff\u4e00-\u9fff]/;return v?.n&&(!o.n&&!o.e||/^(zh|ja)/.test(LG.c)&&!cjk.test(o.n)&&cjk.test(v.n))?v.n.replace(/\(休止\)/,"").trim():m};
const rLiftNow=i=>{const b=rBoard(RZ.k),v=b?.on[i];return v?`<p>${rWord(v)}</p><p class="mut">${"官網讀取"+" "+rClock(b.x.got)+" JST"}</p>`:b?`<p class="mut">${"官網沒列出"}</p>`:""};
function rRefresh(k){
 const e=$("rbd");
 if(e&&e.dataset?.k==k){
  const open=$("rbl")?.open,full=!!e.dataset.f;
  e.outerHTML=rBox(k,full);if(open&&$("rbl"))$("rbl").open=true;
 }
 if(RZ?.k==k){
  if($("rll"))$("rll").innerHTML=rLifts();
  if($("rls")&&st.sel?.t=="rl")$("rls").innerHTML=rLiftNow(st.sel.i);
  draw()
 }
}
const rStates=k=>{const b=rBoard(k);return b?b.rows.map(o=>o.n+"|"+o.s):null};
// Every read of a resort's board goes through here: opening its map, the minute timer and the button.
async function rLive(k,press){
 if(rNoBoard(k)||RB.load)return;
 const off=navigator.onLine===false;
 if(!press&&(off||recent(OS.r[k]?.got,6e4)&&gBoard(k)||RB.k==k&&recent(RB.at,55e3)))return;
 const r=rR(k),was=rStates(k),t0=Date.now(),id=++RB.n,show=press||!was;
 Object.assign(RB,{k,at:t0,msg:null,load:show?1:0});if(show)rRefresh(k);
 let ok=false;
 try{if(!off)ok=(await Promise.all([statusFile(),r.y?readBoard(r):false])).some(Boolean)}catch(e){}
 if(press){const left=600-(Date.now()-t0);if(left>0)await new Promise(f=>setTimeout(f,left))}
 if(id!==RB.n)return;
 RB.load=0;
 const now=rStates(k),n=now&&was?now.filter(s=>!was.includes(s)).length:0;
 if(press){
  const good=ok&&!!now,m=RB.msg={ok:good,text:good?`✓ ${"已更新"} ${rClock(OS.r[k].got)}${was?" · "+(n?`${n} 條狀態有變`:"狀態沒變"):""}`:off?"沒有網路，還沒更新":"讀不到官網，請再按一次"};
  if(good)setTimeout(()=>{if(RB.msg===m){RB.msg=null;rRefresh(k)}},5000);
 }
 rRefresh(k)
}
// Which resort's board is on screen.
const rShown=()=>RZ?RZ.k:$("rbd")?.dataset?.k||"";
