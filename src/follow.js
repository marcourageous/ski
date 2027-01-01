/* ---------- 點地圖：開著哪個功能，就用那個功能回答點到的地方 ---------- */
// 功能一直開著，按 × 才離開。點纜車、雪道只有在沒開功能、或那個功能本來就在看雪道時才開卡片
let fwAsk="",plPick="",fxPick=""; // fwAsk：我的地點 place、選路線 pick；sheet() 會清掉
const FWF=["wc","rest","bus","food"],FWT=["wb","go","pow","flat","coach","tick","plan","maps","cam"];
const fwMode=()=>fwAsk||(FWF.includes(st.flt)?st.flt:FWT.includes(st.tab)?st.tab:"");
const fwTip=()=>`<div class="mut tip">${"點地圖，換成那個地方。"}</div>`;
// 圖示和名字會互相蓋到，選中心最近的那個，不選畫在最上面的
function hitAt(p,ok){let b=null,m=1e9;for(const h of hits){if(!ok(h)||Math.abs(p[0]-h.x)>h.w+3||Math.abs(p[1]-h.y)>h.h+3)continue;const d=Math.hypot((p[0]-h.x)/(h.w+3),(p[1]-h.y)/(h.h+3));if(d<=m){m=d;b=h}}return b}
const byNear=(L,f)=>L.map(x=>[x,f(x)]).sort((a,b)=>a[1]-b[1])[0]?.[0];
// 點到哪裡：k 雪場代號（二世谷是 ns，z 是哪一區）、ll 緯度經度、u 目前地圖的座標
function fwPlace(p){
 const o=pmOn()?PM.o:RZ?RZ.o:D.o,u=U(...p),ll=geoAt(o,u),h=hitAt(p,h=>h.t=="near"||h.t=="pm");
 if(h)return {k:h.k,ll,u};
 if(pmOn()){const x=byNear(PM.R,x=>dist(S(...x.p),p));return {k:x&&dist(S(...x.p),p)<60?x.k:"",ll,u}}
 if(RZ)return {k:RZ.k,ll,u,here:1};
 const z=hitAt(p,h=>h.t=="resort");
 return {k:"ns",z:z?z.k:byNear(D.lifts,l=>lineD(u,l.p)).r,ll,u,here:1}
}
// 換成全北海道的地圖，卡片不動。k 有給就移到那個雪場，沒給就放進目前地區的雪場
function fwMap(k){
 if(RZ)return;
 navBar(); // 分頁列會讓卡片變高，先排好再算地圖置中
 if(!PM.in)PM.v=V.s>=.035?{...V}:null;
 const first=!PM.ex;PM.ex=PM.in=1;if(first)PM.k="";pmExSet();pmExEval();over=false;
 const x=k&&PM.R.find(y=>y.k==k);
 if(x){if(first){const f=PM.f;V.x=(f[0]+f[2])/2;V.y=(f[1]+f[3])/2;V.s=.0015}fly({x:x.p[0],y:x.p[1],s:Math.max(.0019,Math.min(.009,44/Math.min(...PM.R.filter(y=>y!=x).map(y=>dist(y.p,x.p)))))})} // 近到旁邊的雪場也分得開
 else{const K=new Set(gR().map(r=>r.k)),L=PM.R.filter(y=>K.has(y.k));fit(L.length>1?boundsOf(L.map(y=>y.p)):PM.f,{m:W<760?26:72,up:1,max:.006,now:first})}
 pmExLoad();pmAnim()
}
// 回到二世谷地圖，卡片不動
function fwNs(){if(RZ)rOut();else if(!PM.in&&!PM.ex)return;PM.ex=PM.in=PM.sh=0;PM.k="";fit(ALL,{now:1,m:6,up:1})}
// 雪場不在目前地區時，換到有它的地區
function fwRegion(k){if(gR().some(r=>r.k==k))return true;const g=RGS.find(g=>g.id!="me"&&g.r.some(r=>r.k==k));if(!g)return false;localBase=null;rG0=null;Object.assign(st.g,{r:g.id,b:g.b[0][0],t:null});gSave();return true}
function follow(p){
 const m=fwMode();if(!m||st.route&&m!="pick")return false;
 const at=fwPlace(p),{k,z,u}=at;
 if(m=="place"){fwHere(at.ll);return true}
 if(m=="pick")return fwPick(p,at);
 if(!k){say("這裡沒有雪場，點有名字的山");return true}
 if(FWF.includes(m))return fwFind(m,p,at);
 if(m=="wb"){const b=k!="ns"?k:z||(NS4.includes(WB.k)?WB.k:"H");if(b!=WB.k||!at.here)wbPage(b,!!at.here);return true}
 if(m=="tick"){if(TKK[k])tkCard(k);else say(`${rR(k).n}：票價看官網`);return true}
 if(m=="coach"){st.co.k=k;coShow();return true}
 if(m=="plan"){plPick=k+(z?":"+z:"");plShow();return true}
 if(m=="cam"){fwCam(k,z,u);return true}
 // 各雪場：打開點到的那張雪道圖；已經在雪道圖裡就照常點纜車和雪道
 if(m=="maps"){if(at.here&&(RZ||NZ)){const h=NZ&&hitAt(p,h=>h.t=="resort");if(h)nsPage(h.k);return !!h}if(k!="ns")rOpen(k);else nsPage(z||"H");return true}
 // 去哪滑、找粉雪、找平花：在雪道圖裡點纜車或雪道，看完還是同一個功能
 if(at.here&&RZ){rTap(p);if(st.sel)tab(m);return true}
 if(RZ){rOut();PM.ex=1}
 if(m=="go"){gAct("gt",k);return true}
 if(m=="pow"){if(!PM.R.some(x=>x.k==k)){PM.ex=1;pmExSet();pmExEval()}pmCard(k);tab("pow");return true}
 if(m=="flat"){if(k=="ns"&&at.here)return fwFlat(z,u);if(k=="ns"){fwNs();flat(false);return true}fwRegion(k);fxPick=k;fxShow();return true}
 return false
}
// 找平花，在二世谷地圖上：點到雪道就看那條能不能練，點空地就看那一區最適合的
function fwFlat(z,u){
 if(!FR||!$("body").querySelector("h2")||$("reel"))return true;
 const L=FR.list.map((x,i)=>({x,i,d:Math.min(lineD(u,x.o.p),lineD(u,x.o.g.main.p))})),hit=byNear(L.filter(y=>y.d<22/V.s),y=>y.d),g=!hit&&byNear(Object.values(RG).filter(g=>lineD(u,g.main.p)<15/V.s),g=>lineD(u,g.main.p));
 if(g){runCard(g);tab("flat");return true}
 const y=hit||L.find(y=>y.x.o.g.r==z);
 if(!y){say(`${RN[z]}現在沒有適合練平花的雪道`);return true}
 fIdx=y.i;fAlt=true;$("body").scrollTop=0;fShow();return true
}
// 廁所、美食、休息、接駁車：點到圖示就開那個，點別處就找離那裡最近的
const FWP={wc:["wc"],rest:["cafe","shop","view"],bus:["bus","rail"],food:["food","cafe"]};
function fwFind(f,p,at){
 if(at.k!="ns"&&!at.here){rOpen(at.k).then(()=>{if(RZ?.k==at.k)rFac(f)});return true}
 if(RZ){const h=hitAt(p,h=>h.t=="rp"),i=h?h.i:byNear(RZ.po.map((o,i)=>i).filter(i=>FWP[f].includes(RZ.po[i].t)),i=>dist([RZ.po[i].x,RZ.po[i].y],at.u));if(i==null)rFac(f);else{rPoi(i);st.flt=f;chips()}return true}
 if(at.k=="ns"&&!at.here){rAct("rx");openPoiFilter(f);return true}
 const h=hitAt(p,h=>f=="food"?h.t=="food":h.t=="poi"||h.t=="stop");if(h){pick(h);st.flt=f;chips();return true}
 if(f=="food"){const y=byNear(fdList(),([o])=>dist([o.x,o.y],at.u));if(y)fdCard(y[1]);return true}
 if(f=="bus"){const s=byNear(Object.keys(D.stops).filter(k=>k!="ir"),k=>dist(D.nodes[D.stops[k][1]],at.u));stopCard(s);return true}
 const q=byNear(D.poi.filter(q=>f=="wc"?q.f.includes("wc"):q.f.some(x=>["onsen","cafe","kids","shop"].includes(x))),q=>dist([q.x,q.y],at.u));if(q)poiCard(q);return true
}
// 影像：二世谷放離那裡最近的官方鏡頭，其他雪場開官網的鏡頭頁
function fwCam(k,z,u){
 if(k=="ns"){if(!z){fwNs();camSheet("all","");tab("cam");return draw()}const c=byNear(CAMS.filter(c=>c.r==z),c=>dist(c.xy,u));camSheet("all","",c.k);tab("cam");return draw()}
 const r=rR(k),c=PKC[k];
 sheet(`<div data-peek data-cz="${k}"><div class="hd"><div><h2>${esc(r.n)} · ${"即時影像"}</h2></div>${X}</div>${fwTip()}<p>${c?"這個雪場的鏡頭在官網，點下面打開。":"沒找到這個雪場的官方鏡頭頁，先看官網。"}</p><div class="acts"><a class="bt p" target="_blank" rel="noopener" href="${c?c[0]:r.u}">${c?"官方即時鏡頭":"雪場官網 ↗"}</a>${RZ?"":rBtn(r)}</div></div>`,{mini:false});tab("cam");draw()
}
// 我的地點：點地圖就列出那個位置和旁邊的飯店，選了才存
function fwHere(ll){
 const e=$("hr");if(!e)return;hTk++;
 const [la,lo]=ll,N=plInit().R.filter(r=>r.k=="h").map(r=>[r,hKm(la,lo,r.la,r.lo)]).filter(x=>x[1]<.3).sort((a,b)=>a[1]-b[1]).slice(0,3),s=byNear(geoResorts,r=>hKm(la,lo,...r.p));
 hL=[...N.map(([r])=>({n:hCl(r.n),s:hCl(r.a[0]||""),la:r.la,lo:r.lo})),{n:"地圖上點的位置",s:s.n+" · "+la.toFixed(4)+", "+lo.toFixed(4),la,lo}];
 e.innerHTML=hRows()
}
// 選起點或目的地：點到什麼就選什麼，點空地選最近的
function fwPick(p,at){
 if(at.k!="ns"||!at.here)return true;
 const h=hitAt(p,h=>["poi","lift","run"].includes(h.t)),z=h?.t=="poi"&&!h.p.noroute?"poi:"+h.p.id:h?.t=="lift"?"la:"+h.i:h?.t=="run"?"run:"+h.g.k:byNear(IDX.filter(x=>!x.top),x=>x.i?dist([x.i.x,x.i.y],at.u):x.g?lineD(at.u,x.g.main.p):lineD(at.u,D.lifts[x.li].p)).v;
 if(picker.w=="f"){st.fq.a=z;flat(false)}else{st.rq[picker.w]=z;st.rq.back=false;st.rq.bt=null;runRoute()}
 return true
}
// 在某個雪場的雪道圖裡按廁所、休息、接駁車、美食：看那個雪場的，不跳回二世谷
function rFac(f){
 const r=rR(RZ.k),L=RZ.po.map((o,i)=>[o,i]).filter(([o])=>FWP[f].includes(o.t)),t={wc:"廁所",rest:"休息逛逛",bus:"公車和車站",food:"美食"}[f];
 st.route=null;st.sel=null;
 sheet(`<div data-peek><div class="hd"><div><h2>${esc(r.n)} · ${t}</h2><div class="mut">${L.length} 處，來自 OpenStreetMap</div></div>${X}</div><div class="acts"><button class="bt" data-a="fwn" data-v="${f}">看二世谷的</button>${rBack}</div></div>
 ${L.length?foldList(L.map(([o,i])=>`<button class="row" data-a="ro" data-v="${i}"><span><b>${esc(rPn(o))}</b><span class="mut">${RPN()[o.t]}・離纜車直線 ${dtx(rNear(o)[1])}</span></span></button>`),14,"facL"):`<p class="mut">地圖資料沒有標，可以看官網或問現場。</p>`}
 <p class="mut">位置來自 OpenStreetMap，營業時間和今年有沒有開要看官網。</p>`,{mini:false});
 st.tab="";st.flt=f;chips();draw()
}
// 目前功能選到的雪場，地圖上的名字反白
const fwSel=()=>{const m=fwMode();return m=="wb"?WB.k:m=="go"?gDecide(st.g.d,jst()).t.r.k:m=="tick"?tkOn:m=="coach"?st.co.k:m=="plan"?plPick.split(":")[0]:m=="flat"?fxPick:m=="pow"?pmOn.k:""};
// 看影像時在地圖上標出每支鏡頭
function camPins(){if(st.tab!="cam"||RZ||pmOn())return;for(const c of CAMS){const q=S(...c.xy);if(vis(q,0))pill(q[0],q[1]-16,"📷",{bg:"#0e2338",bd:"#fff",f:13,hit:{t:"none"}})}}
