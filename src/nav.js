/* ---------- 返回、同一個雪場換分頁、搜尋雪場和功能 ---------- */
// 每次按按鈕或點地圖，先記下現在的畫面（navGo）；卡片真的換了才放進 NV.s（navKeep）。
// 返回時把原本那張卡整張放回去，捲到哪、填了什麼都在。手機的返回手勢走瀏覽器紀錄，一張卡一筆
const NV={s:[],p:null,h:0,w:0};
// 同一張卡裡換條件，不算新的一頁
const NVS=new Set("bk mx md gd gm gb gr kf tw rf fdc cls camsel ya yd yp ys yx fd fp fnow fnext fre fbad big wbk hf hs hx hg tre rv onl zz lg sosMode sosShare sosCopy".split(" "));
const navSelId=()=>{const s=st.sel;return s?s.t+":"+(s.i??s.p?.id??s.g?.k??""):""};
const navIn=a=>{const e=$("body");return e.childNodes?!!e.querySelector(`[${a}]`):e.innerHTML.includes(a)},navHas=a=>navIn(`data-a="${a}"`);
function navKey(full){
 const q=$("q").value?"q":navIn('id="pq"')?"pick":navIn('id="hq"')?"place":"",card=st.tab=="tick"?tkOn:navHas("pwl")?pmOn.k:navHas("fdb")?"food"+fdSel:"";
 return [q,fwAsk,st.tab,st.flt,st.sos?1:0,st.route?1:0,...(full?[RZ?.k||"",navSelId(),card,st.tab=="wb"?WB.k:"",st.tab=="maps"?NZ:""]:[!!RZ,st.sel?.t||"",!!card])].join("|")
}
const navPM=()=>{const{ld,exLd,raf,...o}=PM;return o};
function navGo(kind){
 const sh=$("sheet").classList;
 NV.p={kind,key:navKey(1),cls:navKey(),y:$("body").scrollTop,full:!!sh.contains?.("full"),mini,q:$("q").value,V:{...V},RZ,PM:navPM(),
  st:{...st,g:{...st.g},co:{...st.co},fq:{...st.fq},rq:st.rq?{...st.rq}:null,closed:st.closed,me:null,pin:null},
  x:{wb:WB.k,tkOn,tkB,plPick,fxPick,fwAsk,pw:picker.w,CB:{...CB},FR,fIdx,fAlt,fdCat,fdSel,localBase,rG0,cxK,rescue,pk:pmOn.k,NZ}}
}
// sheet() 換掉內容之前叫這個：把舊的整張收起來
function navKeep(){
 const p=NV.p,e=$("body");NV.p=null;
 if(p){if(e.childNodes&&document.createDocumentFragment){p.dom=document.createDocumentFragment();p.dom.append(...e.childNodes)}else p.html=e.innerHTML;NV.s.push(p);NV.last=p}
 clearTimeout(navKeep.t);navKeep.t=setTimeout(navSettle,0)
}
// 卡片換好之後：其實是同一頁就不留；點地圖換地點也不一頁一頁疊
function navSettle(){
 const p=NV.s.at(-1),k=navKey(1),i=NV.s.findLastIndex(x=>x.key==k);
 // 走回一頁已經在後面的（例如按「回清單」），就當作返回
 if(i>=0)NV.s.length=i;else if(p&&p==NV.last&&p.kind=="tap"&&p.cls==navKey())NV.s.pop();
 NV.last=null;navSync();navBar()
}
const navHist=()=>typeof history!="undefined"&&!!history.pushState;
function navSync(){
 if(!navHist()||NV.w)return;
 const n=NV.s.length;
 if(NV.h>n){NV.w=1;history.go(n-NV.h)}else while(NV.h<n)history.pushState({d:++NV.h},"")
}
function navBack(){if(!NV.s.length)return;if(navHist()&&NV.h)history.back();else navPop()}
function navState(e){
 const d=e.state?.d||0;NV.h=d;
 if(NV.w){NV.w=0;return navSync()}
 if(d>NV.s.length)return navSync();
 while(NV.s.length>d+1)NV.s.pop();
 if(NV.s.length>d)navPop()
}
function navPop(){
 const p=NV.s.pop();if(!p)return;
 endMark();cancelZoomLoad();closeTools();cancelAnimationFrame(anim);anim=0;over=false;NV.p=null;GO.k++;rTk++;fSeen++;hTk++;rP=null;WB.auto=0;
 const{closed,me,pin,up,mark,...o}=p.st,x=p.x;Object.assign(st,o);RZ=p.RZ;Object.assign(PM,p.PM);
 WB.k=x.wb;tkOn=x.tkOn;tkB=x.tkB;plPick=x.plPick;fxPick=x.fxPick;fwAsk=x.fwAsk;picker.w=x.pw;Object.assign(CB,x.CB);FR=x.FR;fIdx=x.fIdx;fAlt=x.fAlt;fdCat=x.fdCat;fdSel=x.fdSel;localBase=x.localBase;rG0=x.rG0;cxK=x.cxK;rescue=x.rescue;pmOn.k=x.pk;NZ=x.NZ;
 const e=$("body");if(p.dom)e.replaceChildren(p.dom);else e.innerHTML=p.html;
 $("q").value=p.q;$("tp").style.display=RZ?"none":"";$("sheet").classList[p.full?"add":"remove"]("full");
 chips();navBar();setMini(p.mini);e.scrollTop=p.y;V={...p.V};mid0=mid();gSave();
 // 離開時還在讀的頁面，回來要接著讀；其他的補上最新狀態
 if(navIn('id="gl"')||navIn('id="reel"')){if(st.tab=="plan")plShow();else if(st.tab=="flat")st.fx?fxShow():flat(false);else gPg()}
 wbPaint.h="";boardPaint();pmAnim()
}
/* 兩個情境：出門前（比較、計畫、買票）和在雪場（現在開什麼、廁所、吃飯、怎麼走） */
const MDF={plan:["go","plan","pow","wb","tick","coach","flat","new"],slope:["maps","wc","food","rest","bus","cam","up"]};
const MDN=()=>({go:"去哪滑",plan:"行程表",pow:"找粉雪",wb:"手寫看板",tick:"雪票",coach:"找教練",flat:"找平花",new:"第一次滑雪",maps:"纜車・雪道",wc:"廁所",food:"美食",rest:"休息逛逛",bus:"接駁車",cam:"影像",up:"上層停駛"});
// 自己選的只記今天，明天早上又從「出門前」開始
let MD="plan";try{const o=JSON.parse(localStorage.getItem("nskMd")||"{}");if(o.d==day()&&MDF[o.m])MD=o.m}catch(e){}
function mdSet(m){if(m==MD)return;MD=m;try{localStorage.setItem("nskMd",JSON.stringify({m,d:day()}))}catch(e){}chips();navBar();if(m=="slope")goDirect()}
// 到了雪場就改成直接問官方看板，不等下一分鐘
function goDirect(){if(navigator.onLine===false)return;Promise.resolve(live.p||pollLifts.job).catch(()=>{}).then(()=>live(true)).then(()=>{updateHome();jRefresh();weatherReady()}).catch(()=>{})}
// 切換時地點不變：正在看留壽都，就看留壽都的另一面
function mdGo(m){
 const p=navPlace();mdSet(m);closeTools();
 if(p&&navCan(m=="slope"?"maps":"wb",p[0]))return navTab(m=="slope"?"maps":"wb");
 if(RZ)rOut();if(m=="plan"&&wbHome())return wbPage();
 st.flt="";$("q").value="";home();fit(ALL,{r:0,m:6,up:1})
}
// 人在雪道、纜車旁邊，而且不是在住處，才算在雪場。住在雪場對面的飯店還是「出門前」
function mdOn(c){
 const la=c.latitude,lo=c.longitude;if(![la,lo].every(Number.isFinite)||!(c.accuracy<=100)||HM&&hKm(la,lo,HM.la,HM.lo)<.4)return "";
 const[x,y]=toXY(la,lo),{L,R}=where({x,y});if(Math.min(L[0].d,R[0].d)<120)return "ns";
 const r=byNear(geoResorts.filter(r=>r.k!="ns"),r=>hKm(la,lo,...r.p));return r&&hKm(la,lo,...r.p)<(r.sm?1.2:3)?r.k:"" // 小雪場多半在市區旁，範圍抓小一點
}
// 打開 App：今天選過在雪場就直接看地圖，不然有設地點就先看看板。已經允許定位才看人在不在雪場，沒允許過不問，位置也不送出去
function mdStart(){
 if(MD=="plan")wbStart();
 const tk=WB.auto=Date.now(),see=p=>{if(MD=="slope"||WB.auto!==tk||NV.s.length)return;const k=mdOn(p.coords);if(!k)return;WB.auto=0;mdSet("slope");if(k=="ns"){home();fit(ALL,{r:0,m:6,up:1})}else if(rHas(k))rOpen(k);say("你在雪場上，先開地圖")};
 try{navigator.permissions?.query({name:"geolocation"}).then(s=>{if(s.state=="granted"&&isSecureContext)navigator.geolocation.getCurrentPosition(see,()=>{},{maximumAge:12e4,timeout:8000})}).catch(()=>{})}catch(e){}
}
// 纜車・雪道：知道你在哪或住哪就直接開那裡，不知道才列出全部
function mdLifts(){
 if(RZ){st.flt="";rPage();return rFit()}
 const m=st.me,k=m&&!st.pin&&recent(m.at,6e5)?mdOn({latitude:m.lat,longitude:m.lon,accuracy:m.acc}):"";
 if(k&&k!="ns"&&rHas(k))return rOpen(k);
 if(k=="ns")return nsPage(byNear(D.lifts,l=>lineD([m.x,m.y],l.p)).r);
 const h=HM&&Object.keys(NAV).filter(k=>Number.isFinite(HM.t[k])).sort((a,b)=>HM.t[a]-HM.t[b]||hKm(HM.la,HM.lo,NAV[a][1],NAV[a][2])-hKm(HM.la,HM.lo,NAV[b][1],NAV[b][2]))[0];
 if(h&&HM.t[h]<=60){if(NS4.includes(h))return nsPage(h);if(rHas(h))return rOpen(h)}
 return mPage()
}
/* 分頁：這張卡在講哪個地方，就能直接換看那裡的別的資訊 */
const NVO=["maps","wc","food","rest","bus","cam","wb","pow","tick","coach"]; // 在雪場時的順序
let NZ=""; // 二世谷的纜車・雪道清單正在看哪一區
const NVT=[["wb","手寫看板"],["maps","纜車・雪道"],["pow","找粉雪"],["tick","雪票"],["cam","影像"],["coach","找教練"],["food","美食"],["wc","廁所"],["rest","休息逛逛"],["bus","接駁車"]];
// 回傳 [雪場代號, 二世谷哪一區]；沒在講某個地方（清單、比較、首頁）就是空的
function navPlace(){
 const t=st.tab,z=NS4.includes(WB.k)?WB.k:"H";
 if($("q").value||fwAsk||st.sos||st.route||["go","plan","flat","new"].includes(t))return null;
 if(t=="wb")return NS4.includes(WB.k)?["ns",WB.k]:[WB.k,""];
 if(RZ)return [RZ.k,""];
 if(t=="maps")return NZ?["ns",NZ]:null;
 if(t=="tick")return tkOn?[tkOn,tkOn=="ns"?z:""]:null;
 if(t=="coach")return st.co.k?[st.co.k,st.co.k=="ns"?z:""]:null;
 if(t=="pow")return navHas("pwl")&&pmOn.k?[pmOn.k,pmOn.k=="ns"?z:""]:null;
 if(t=="cam"){const c=$("body").innerHTML.match(/data-cz="(\w+)"/)?.[1];return c?NS4.includes(c)?["ns",c]:[c,""]:null}
 if(navZ&&FWF.includes(st.flt))return ["ns",navZ];
 return null
}
let navZ=""; // 從分頁打開二世谷的廁所、美食…時，記得是哪一區
const navCan=(f,k)=>f=="tick"?!!TKK[k]:k=="ns"||(f=="wb"?wbSrc(k):["maps",...FWF].includes(f)?rHas(k):true);
function navBar(){
 const e=$("nav"),p=navPlace(),on=fwMode()||"maps",h=(NV.s.length?`<button class="nb" data-nb="1">${LG.c=="ar"?"›":"‹"} ${"返回"}</button>`:"")+(p?[...NVT].sort((a,b)=>(MD=="slope"?NVO.indexOf(a[0])-NVO.indexOf(b[0]):0)).filter(([f])=>navCan(f,p[0])).map(([f,n])=>`<button data-nt="${f}" aria-pressed="${f==on}">${n}</button>`).join(""):"");
 if(navBar.h===h)return;const had=!!navBar.h;navBar.h=h;const x=e.scrollLeft;e.innerHTML=h;e.hidden=!h;e.scrollLeft=x;
 const b=e.querySelector?.("[aria-pressed=true]");if(b){const l=b.offsetLeft-96;if(b.offsetLeft+b.offsetWidth>x+e.clientWidth||l<x)e.scrollLeft=l}
 if(had!=!!h){setMini(mini);draw()}
}
function navTab(f){
 const p=navPlace();if(!p)return;const[k,z]=p,zc=()=>{const l=D.lifts.filter(l=>l.r==z);return[l.reduce((s,l)=>s+l.p[0][0],0)/l.length,l.reduce((s,l)=>s+l.p[0][1],0)/l.length]};
 if(z)WB.k=z;if(RZ&&RZ.k!=k)rOut();st.pw=0;st.sel=null;st.route=null;st.flt="";navZ="";closeTools();cancelZoomLoad();track("feature",f);
 if(f=="wb")return wbPage(z||k);
 if(f=="maps"){if(z)return nsPage(z);return rOpen(k)}
 if(f=="tick"){tkB="";return tkCard(k)}
 if(f=="coach"){st.co.k=k;return coShow()}
 if(f=="cam"){if(z)fwNs();else if(!RZ)fwMap(k);return fwCam(k,z,z?zc():null)}
 if(f=="pow"){const go=()=>{st.pw=1;st.pd=0;st.fx=0;if(RZ)rOut();fwMap(k);pmCard(k);tab("pow")};go();Promise.all([gLoad(false,[rR(k)]),gOff(),pJma()]).then(()=>{if(st.tab=="pow"&&pmOn.k==k&&navHas("pwl")&&!RZ){pmExEval();pmCard(k);tab("pow")}});return}
 if(z){fwNs();navZ=z;if(f=="food")fdShow("all");else openPoiFilter(f);fit(boundsOf([].concat(...D.lifts.filter(l=>l.r==z).map(l=>l.p))),{max:.5});return navSettle()}
 if(RZ?.k==k)return rFac(f);
 return rOpen(k).then(()=>{if(RZ?.k==k)rFac(f)})
}
// 二世谷一區的纜車和雪道，逐條官方狀態
function nsPage(z){
 if(RZ||PM.in||PM.ex)fwNs();PM.ex=0;st.route=null;st.sel=null;st.flt="";WB.k=z;
 const a=jToday(),G=Object.values(RG).filter(g=>g.r==z).sort((a,b)=>a.l-b.l||a.n.localeCompare(b.n));
 sheet(`<div data-peek><div class="hd"><div><h2>${RN[z]} · ${"纜車・雪道"}</h2><div>${"纜車"} ${wbLift(z)}</div></div>${X}</div>${fwTip()}</div>
 <h3>${"纜車"}</h3>${D.lifts.map((l,i)=>[l,i]).filter(([l,i])=>l.r==z&&i!==19).map(([l,i])=>{const x=jPublished(l,i,a);return`<button class="row" data-a="lift" data-i="${i}"><span class="ic gw">${rTy(l)}</span><span><b>${esc(l.n)}</b><span class="rs ${x.known?x.yes?"ok":"bad":"mut"}">${x.known?jLabel(x):"沒有即時狀態"}${x.yes?" · "+"末班"+" "+(x.v?.c||l.c):""}</span></span></button>`}).join("")}
 <h3>${"雪道"}（${G.length}）</h3>${foldList(G.map(g=>{const s=runInfo(g),R=RS[g.k];return`<button class="row" data-a="open" data-v="run:${esc(g.k)}"><span class="ic gw">${lv(g.l)}</span><span><b>${esc(g.n)}</b>${s?`<span class="rs ${s.s=="OPEN"?"ok":"bad"}">${s.s=="OPEN"?"有開":"沒開"}${s.s=="OPEN"&&s.g===0?" · "+"沒壓雪":""}</span>`:""}<span class="mut">${R.av}° · ${dtx(R.len)}</span></span></button>`}),40,"nsR")}
 <p class="mut"><a href="https://www.niseko.ne.jp/en/niseko-lift-status/" target="_blank" rel="noopener">${"官方即時狀態"} ↗</a></p>`,{mini:false});
 NZ=z;tab("maps");fit(boundsOf([].concat(...D.lifts.filter(l=>l.r==z).map(l=>l.p))),{max:.5});draw();live().then(()=>{if(NZ==z&&st.tab=="maps"&&!RZ&&!st.sel&&$("body").querySelector?.("[data-a=lift]")&&!nsPage.at){nsPage.at=1;const y=$("body").scrollTop;nsPage(z);$("body").scrollTop=y;setTimeout(()=>nsPage.at=0,6e4)}})
}
/* 搜尋：雪場、四個區、功能，也認得「留壽都 雪票」 */
const qFn=()=>[["go","去哪滑"],["plan","行程表"],...NVT.filter(x=>x[0]!="maps"),["flat","找平花"],["new","第一次滑雪"],["maps","纜車・雪道"]];
function qFind(q){
 const{norm}=plInit(),W=PLW.fn||{},low=s=>s.normalize("NFKC").toLowerCase();let s=low(q),f="";
 const all=qFn().flatMap(([k,n])=>[n,...(W[k]||[])].map(w=>[low(w),k])).sort((a,b)=>b[0].length-a[0].length);
 for(const[w,k]of all)if(/^[a-z ]+$/.test(w)?new RegExp(`(^|\\s)${w}(\\s|$)`).test(s):s.includes(w)){f=k;s=s.replace(w," ");break}
 const r=norm(s),T=r.split(" ").filter(w=>w&&!["resort","ski","station","the"].includes(w)),ok=T.length&&(/[^\x00-\x7f]/.test(s)||r.length>1);
 const L=ok?[...NS4.map(z=>({k:"ns",z,n:RN[z],e:RE[z],t:norm(RN[z]+" "+RE[z])})),...geoResorts.map(x=>({k:x.k,z:"",n:x.n,e:x.en||"",t:norm(x.n+" "+(x.en||"")+" "+(NAV[x.k]?.[0]||""))}))].map(x=>({...x,w:x.t.split(" ")})).filter(x=>T.every(w=>x.w.some(y=>y.startsWith(w))||/[^\x00-\x7f]/.test(w)&&x.t.replace(/ /g,"").includes(w))).slice(0,6):[];
 return {f,L:ok?L:[],rest:!!T.length}
}
function qTop(q){
 const{f,L,rest}=qFind(q),n=f&&qFn().find(x=>x[0]==f)[1],tag=(c,t)=>`<span class="ic"><span class="tag" style="background:${c}">${t}</span></span>`;
 return L.map(x=>`<button class="row" data-a="qs" data-v="${x.k}:${x.z}:${f}">${tag("#1b6493","雪場")}<span><b>${esc(x.n)}${n?" · "+n:""}</b><span class="mut">${esc(x.e)}</span></span></button>`).join("")+(f&&!(rest&&L.length)?`<button class="row" data-a="qf" data-v="${f}">${tag("#10233a","→")}<span><b>${n}</b></span></button>`:"")
}
// 打飯店名字：直接列出來，點了就設成我的地點
function qPlace(q){if(qFind(q).L.length)return "";hL=plFind(q,3).filter(x=>x.s||x.n);return hL.map((x,i)=>`<button class="row" data-a="hp" data-v="${i}"><span class="ic"><span class="tag" style="background:#1565d8">地址</span></span><span><b>${esc(x.n)}</b><span class="mut">${esc(x.s)}</span><br><span class="mut">設成我的地點，算到各雪場的車程</span></span></button>`).join("")}
// 選了雪場：有指定功能，或搜尋前正在看某個功能，就看那裡的那個；不然打開雪道圖
function qGo(v){
 const[k,z,f0]=v.split(":"),m=NV.s.at(-1)?.st.tab||"",f=f0&&NVT.some(x=>x[0]==f0)?f0:f0?"":["wb","cam","tick","coach","pow"].includes(m)?m:"maps";
 $("q").value="";$("q").blur?.();
 if(!f){chipGo(f0);return}
 if(k!="ns"&&!navCan(f,k)){if(f!="wb")return say(`${rR(k).n}：${"沒資料"}`)}
 // 借用分頁的流程：先把「現在講的地方」換過去
 WB.k=z||(k=="ns"?"H":k);st.tab="wb";st.flt="";st.sel=null;st.route=null;navTab(f)
}
if(navHist()){try{history.replaceState({d:0},"")}catch(e){}addEventListener("popstate",navState)}
