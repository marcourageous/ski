/* ---------- 粉雪地圖：找粉雪、去哪滑時，地圖換成整個地區的雪場和雪場之間的路 ---------- */
// 雪場位置是 regions.json 的 p。路：相鄰雪場的路內建在 roads.json（roads.py 產生）；從住處出去的那段和「我的地點」地區，手機再向 OSRM（OpenStreetMap 路網）要，讀過存在手機裡，沒網路也看得到；還沒讀到時畫虛線示意。
// 粉雪 3 級以上的雪場，旁邊間隔閃亮（不蓋到雪場和名字）。天氣：暴風雪、下雨、大晴天（blue bird day）各一種小動畫，畫在小山上方，同時符合時暴風雪優先、再來下雨。二世谷今天沒壓雪的雪道，閃亮畫在雪道旁邊，不蓋雪道。
// 人潮和停車場是推估：2026-12-27 查了 Kiroro、札幌國際、手稻、二世谷和一般搜尋，沒找到雪場公布即時人數或停車場滿到哪裡。看平日假日、連假、粉雪、上層有沒有停、時段
const PM={in:0,ex:0,exLd:0,sh:0,v:null,k:"",o:[0,0,1,1],b:[-1,-1,1,1],R:[],E:[],L:{},ld:0,raf:0,home:null},RD=/*ROADS*/{};try{Object.assign(RD,JSON.parse(localStorage.getItem("nskRd")||"{}"))}catch(e){}
const pmOn=()=>!RZ&&(st.tab=="pow"||st.tab=="go"||!!PM.ex),pmXY=(la,lo)=>[(lo-PM.o[1])*PM.o[2],(PM.o[0]-la)*PM.o[3]],pmLL=(x,y)=>[PM.o[0]-y/PM.o[3],PM.o[1]+x/PM.o[2]];
// 2027 國定假日（內閣府）和年底年初的連假
const HOL=["2027-01-01","2027-01-11","2027-02-11","2027-02-23","2027-03-21","2027-03-22"],PEAK=[["2026-12-29","2027-01-03"]];
// 大晴天（blue bird day）：9–15 點 Open-Meteo 雲量平均 25% 以下、最多不超過 50%，而且這段時間沒下雪。是預報，不是實測
function bbOf(r,d){const f=forecastOf(r);if(!f||!f.cc)return null;const D0=addDay(d),C=[];let sn=0;for(let h=9;h<=15;h++){const i=f.t.indexOf(D0+"T"+String(h).padStart(2,"0")+":00");if(i<0||![f.cc[i],f.s[i]].every(Number.isFinite))return null;C.push(f.cc[i]);sn+=f.s[i]||0}const av=C.reduce((a,b)=>a+b,0)/C.length;return av<=25&&Math.max(...C)<=50&&sn<.2?{av:Math.round(av)}:null}
// 暴風雪：9–15 點有 3 小時以上同時下雪（每小時 0.5 公分以上）又陣風 43 km/h 以上（上層可能停的門檻）。是預報，不是氣象廳的警報
function bzOf(r,d){const f=forecastOf(r);if(!f)return null;const D0=addDay(d);let n=0,g=0;for(let h=9;h<=15;h++){const i=f.t.indexOf(D0+"T"+String(h).padStart(2,"0")+":00");if(i<0)return null;if((f.s[i]||0)>=.5&&(f.g[i]||0)>=WCARE){n++;g=Math.max(g,f.g[i])}}return n>=3?{n,g:Math.round(g)}:null}
// 下雨：9–15 點 Open-Meteo 的雨量（不含雪）合計 1 毫米以上，或有 2 小時每小時 0.3 毫米以上
function rnOf(r,d){const f=forecastOf(r);if(!f||!f.rn)return null;const D0=addDay(d);let s=0,n=0;for(let h=9;h<=15;h++){const i=f.t.indexOf(D0+"T"+String(h).padStart(2,"0")+":00");if(i<0||!Number.isFinite(f.rn[i]))return null;s+=f.rn[i];if(f.rn[i]>=.3)n++}return s>=1||n>=2?{mm:Math.round(s*10)/10}:null}
const pmEdge=(a,b)=>[a,b].map(x=>x.k).sort().join("~");
function pmSet(){const g=gRG(),R=gR(),k=g.id+gB()[0]+(localBase||"");if(PM.k==k)return;PM.k=k;const la=R.reduce((s,r)=>s+r.p[0],0)/R.length,lo=R.reduce((s,r)=>s+r.p[1],0)/R.length;PM.o=[la,lo,111320*Math.cos(la*Math.PI/180),111132];
 PM.R=R.map(r=>({k:r.k,r,ll:r.p,p:pmXY(...r.p)}));PM.home=null;
 // 出發點：我的地點、或比羅夫的 Welcome Center；其他地區的出發地沒有座標，不畫
 if(gOrigin())PM.home=null;else if(g.id=="me"&&HM)PM.home={k:"_h"+HM.la.toFixed(3)+","+HM.lo.toFixed(3),n:HM.n,ll:[HM.la,HM.lo]};else if(gB()[0]=="hf"&&PO.wcenter)PM.home={k:"_h",n:PO.wcenter.n,ll:[D.o[0]-PO.wcenter.y/D.o[3],D.o[1]+PO.wcenter.x/D.o[2]]};if(PM.home)PM.home.p=pmXY(...PM.home.ll);
 // 相鄰雪場用最小生成樹連起來，路不會畫成一團
 const N=PM.home?[PM.home,...PM.R]:PM.R,inT=[N[0]],E=[];while(inT.length<N.length){let b=null;for(const a of inT)for(const c of N)if(!inT.includes(c)){const d=dist(a.p,c.p);if(!b||d<b[0])b=[d,a,c]}if(!b)break;inT.push(b[2]);if(b[0]>=1)E.push({a:b[1],b:b[2],k:pmEdge(b[1],b[2])})}
 PM.E=E;let a=1e9,c=1e9,e=-1e9,f=-1e9;N.forEach(x=>{a=Math.min(a,x.p[0]);c=Math.min(c,x.p[1]);e=Math.max(e,x.p[0]);f=Math.max(f,x.p[1])});PM.f=[a,c,e,f];PM.b=[a-15e3,c-15e3,e+15e3,f+15e3]}
// polyline（精度 5）
function pmDec(s){const o=[];let i=0,la=0,lo=0;while(i<s.length){for(const w of[0,1]){let b,sh=0,r=0;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<sh;sh+=5}while(b>=32&&i<=s.length);const d=r&1?~(r>>1):r>>1;if(w)lo+=d;else la+=d}o.push([la/1e5,lo/1e5])}return o}
let routeGeneration=0;
function forgetHomeRoads(){
 routeGeneration++;PM.k="";PM.home=null;
 for(const k of Object.keys(RD))if(/(^|~)_h-?\d/.test(k))delete RD[k];
 try{localStorage.setItem("nskRd",JSON.stringify(RD))}catch(e){}
}
async function pmRoads(){const gen=routeGeneration;if(PM.ld||navigator.onLine===false)return;PM.ld=1;try{for(const e of PM.E){if(!pmOn()||gen!=routeGeneration)break;if(RD[e.k])continue;const[A,B]=[e.a.ll,e.b.ll],c=new AbortController(),t=setTimeout(()=>c.abort(),9000);
  try{const r=await fetch(`https://router.project-osrm.org/route/v1/driving/${A[1]},${A[0]};${B[1]},${B[0]}?overview=simplified&geometries=polyline`,{signal:c.signal});if(!r.ok)throw 0;const j=await r.json(),x=j.routes&&j.routes[0];if(!x||typeof x.geometry!="string")throw 0;
   if(gen!=routeGeneration)break;
   RD[e.k]={g:x.geometry.slice(0,2e4),n:String((x.legs&&x.legs[0]&&x.legs[0].summary)||"").slice(0,60),m:Math.round(x.duration/60),at:Date.now()};try{localStorage.setItem("nskRd",JSON.stringify(RD))}catch(z){}draw()}catch(z){}finally{clearTimeout(t)}
  await new Promise(r=>setTimeout(r,1100))}}finally{PM.ld=0}}  // OSRM 公用伺服器一秒最多一次
const pmPath=e=>{const d=RD[e.k];if(e.q&&e.q0==d)return e.q;e.q0=d;if(d){let p=pmDec(d.g).map(x=>pmXY(...x));if(dist(p[0],e.a.p)>dist(p[0],e.b.p))p=p.reverse();e.pts=p}else{const[a,b]=[e.a.p,e.b.p],m=[(a[0]+b[0])/2-(b[1]-a[1])*.12,(a[1]+b[1])/2+(b[0]-a[0])*.12];e.pts=Array.from({length:17},(_,i)=>{const t=i/16;return[(1-t)**2*a[0]+2*(1-t)*t*m[0]+t*t*b[0],(1-t)**2*a[1]+2*(1-t)*t*m[1]+t*t*b[1]]})}return e.q=path(e.pts)};
// 路名牌：國道藍、道道綠
const pmSh=n=>{const m=String(n).match(/国道(\d+)号/);if(m)return[m[1],"#2563c9"];const d=String(n).match(/道道(\d+)号/);return d?[d[1],"#2f8a4f"]:null};
// 人潮推估 0–4
function cEst(o,now){const r=o.r,D0=addDay(o.d),wk=new Date(D0+"T12:00Z").getUTCDay(),W=[];if(o.cl||o.s==0&&!o.gusty)return{c:-1,W:[o.cl?"沒營業":"多半不開"]};let c=r.sm?1:r.k=="ns"?2.4:1.8;
 if(HOL.includes(D0)||PEAK.some(([a,b])=>D0>=a&&D0<=b)){c+=1.2;W.push("連假或國定假日")}else if(wk==0||wk==6){c+=.8;W.push("週末")}else{c-=.4;W.push("平日")}
 if(powderSignal(o)){c+=.5;W.push("有粉雪")}if(o.s==1&&!o.soft){c+=.4;W.push("能滑的範圍變小，人比較集中")}
 if(!o.d){if(now>=600&&now<780){c+=.3;W.push("中午前後人最多")}else if(now>=870){c-=.8;W.push("下午人變少")}}return{c:Math.max(0,Math.min(4,c)),W}}
const CWN=["很少","偏少","普通","偏多","很多"],cWd=c=>c<0?"—":CWN[Math.min(4,Math.round(c))],cCol=c=>c<0?"#64748b":c<1.5?"#1c7a45":c<2.5?"#0f5ea8":c<3.5?"#b45309":"#b91c1c",cTag=e=>`<span class="tag" style="background:${cCol(e.c)}">人潮${cWd(e.c)}</span>`;
const cPark=e=>e.c<0?"":e.c>=3?"停車場可能上午就很滿，離纜車近的先滿，早點到。":e.c>=2?"停車場多半有位子，近的可能要繞一下。":"停車場應該有位子。";
const pmDay=()=>PM.ex?0:st.pw?st.pd:st.g.d,pmEv=r=>pEval(r,pmDay(),jst(),1);
// 官方停車場即時狀況：Yukiyama 的 parking 類別，2026-12-27 逐一問過，只有盤溪標混雜／有位子，比羅夫只標開放。今天更新過的才算即時
// cam：可以看停車場或山下人潮的官方鏡頭頁
const PKI={ba:[404],ns:[390]},PKC={ns:["https://niseko.co.jp/live/",1],ki:["https://www.kiroro.co.jp/ja/livecamera/",0],ru:["https://rusutsu.com/live-mountain-cams/",0],te:["https://sapporo-teine.com/snow/gelande-report",0],ko:["https://www.sapporo-kokusai.jp/",0]},PK={at:0,r:{}};
const PKN=s=>({AVAILABLE:["有位子","#1c7a45"],CONGESTION:["混雜","#b45309"],FULL:["滿了","#b91c1c"],CLOSED:["關閉","#64748b"],OPEN:["開放","#0f5ea8"]})[s];
async function pkLoad(){if(Date.now()-PK.at<3e5||navigator.onLine===false)return;PK.at=Date.now();await Promise.all(Object.entries(PKI).map(async([k,I])=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);try{const L=[];for(const i of I){const r=await fetch("https://web-api.yukiyama.biz/web-api/latest-facility/backward?facilityType=parking&lang=ja&skiareaId="+i,{signal:c.signal,cache:"no-store"});if(!r.ok)throw 0;for(const x of(await r.json()).results)if(PKN(x.status)&&typeof x.name=="string")L.push({n:x.name.slice(0,30),s:x.status,t:Date.parse(x.updateDate)})}PK.r[k]=L}catch(e){}finally{clearTimeout(t)}}))}
function pkHtml(k){const A=PK.r[k]||[],L=pmDay()?[]:A.filter(x=>recent(x.t)&&jpDay(x.t)==day()&&x.s!="OPEN"),C=PKC[k];return(L.length?`<h3>停車場（官方即時）</h3>${L.map(x=>`<div class="row"><span class="ic gw"><span class="tag" style="background:${PKN(x.s)[1]}">${PKN(x.s)[0]}</span></span><span><b>${esc(x.n)}</b><span class="mut">${ago(x.t)}更新</span></span></div>`).join("")}`:!pmDay()&&A.some(x=>x.s!="OPEN")?`<p class="mut">官方今天還沒更新停車場狀況，開門後再看。</p>`:"")+(C?`<div class="acts"><a class="bt" target="_blank" rel="noopener" href="${C[0]}">${C[1]?"比羅夫停車場即時鏡頭":"官方即時鏡頭"}</a></div>`:"")}
// 進到地區地圖：記住二世谷的視角，離開時還原
function pmShow(){if(RZ)return;if(PM.ex){PM.ex=0;PM.k=""}const k=PM.k;pmSet();const sh=shH(),fresh=!PM.in||k!=PM.k||Math.abs(sh-(PM.sh||0))>30;pmIn();const now=jst();PM.L={};PM.R.forEach(x=>{const o=pmEv(x.r);PM.L[x.k]={o,c:cEst(o,now),bz:bzOf(x.r,pmDay()),rn:rnOf(x.r,pmDay()),bb:o.s>0&&!rnOf(x.r,pmDay())&&bbOf(x.r,pmDay())}});if(fresh){PM.sh=sh;pmFit(1)}pmRoads();pkLoad();pmAnim()}
const pmIn=()=>{if(!PM.in){PM.in=1;PM.v={...V}}},pmFit=now=>fit(PM.f,{m:W<760?14:72,up:1,max:.05,now});
// Only the transparent layer changes while the map rests. Rebuild jobs on every camera/data change.
const fxLayer=$("fx"),fxCtx=fxLayer.getContext("2d");
let fxJobs=[],fxLabels=[],fxLast=-Infinity;
function fxFrame(now){
 const c=fxCtx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,fxLayer.width,fxLayer.height);
 c.setTransform(dpr,0,0,dpr,0,0);
 for(const job of fxJobs)job(rM.matches?0:now);
 for(const b of fxLabels)c.clearRect(...b);
 fxLast=now
}
function pmStop(){if(PM.raf)cancelAnimationFrame(PM.raf);PM.raf=0}
function fxStart(){
 if(!fxJobs.length||rM.matches||document.hidden){pmStop();return}
 if(!PM.raf)PM.raf=requestAnimationFrame(fxTick)
}
function fxTick(now){
 PM.raf=0;
 if(document.hidden||rM.matches||!fxJobs.length)return;
 if(!need&&now-fxLast>=1000/30-1)fxFrame(now);
 fxStart()
}
function pmAnim(){draw()}
function pmLeave(){if(PM.in&&!pmOn()){PM.in=0;PM.ex=0;PM.sh=0;if(!st.pws&&!wxOf("ns")?.any)pmStop();cancelAnimationFrame(anim);if(PM.v)V={...V,...PM.v,r:V.r};else if(V.s<.034){const r=V.r;fit(ALL,{now:1,m:6,up:1,r})}mid0=mid()}}
// 雙指縮小展開全北海道探索模式（像 Google 地圖一樣看附近全部雪場與資訊）
// Keep the selected departure, even outside the regional list. Never borrow a hotel from another region.
function pmReference(){
 if(gOrigin())return NAV[localBase]?.slice(1)||null;
 if(gRG().id=="me"&&HM)return [HM.la,HM.lo];
 if(gB()[0]=="hf")return [42.862,140.68];
 return null;
}
function pmAllR(){
 const m=new Map(gR().map(r=>[r.k,r])),ref=pmReference();
 for(const g of RGS)if(g.id!="me")for(const r of g.r)if(!m.has(r.k)){
  m.set(r.k,{...r,m:ref?Math.max(10,Math.round(hKm(...ref,...r.p)*1.8/5)*5):null});
 }
 return [...m.values()];
}
function pmExSet(){const R=pmAllR(),k="_ex:"+gRG().id+":"+gB()[0]+":"+(localBase||"")+":"+(pmReference()||[]).join(",");if(PM.k==k)return;PM.k=k;PM.o=[43.0,141.3,111320*Math.cos(43*Math.PI/180),111132];
 PM.R=R.map(r=>({k:r.k,r,ll:r.p,p:pmXY(...r.p)}));PM.home=null;
 if(!gOrigin()&&gRG().id=="me"&&HM)PM.home={k:"_h"+HM.la.toFixed(3)+","+HM.lo.toFixed(3),n:HM.n,ll:[HM.la,HM.lo]};else if(!gOrigin()&&gB()[0]=="hf"&&PO.wcenter)PM.home={k:"_h",n:PO.wcenter.n,ll:[D.o[0]-PO.wcenter.y/D.o[3],D.o[1]+PO.wcenter.x/D.o[2]]};if(PM.home)PM.home.p=pmXY(...PM.home.ll);
 const N=PM.home?[PM.home,...PM.R]:PM.R,inT=[N[0]],E=[];while(inT.length<N.length){let b=null;for(const a of inT)for(const c of N)if(!inT.includes(c)){const d=dist(a.p,c.p);if(!b||d<b[0])b=[d,a,c]}if(!b)break;inT.push(b[2]);if(b[0]>=1)E.push({a:b[1],b:b[2],k:pmEdge(b[1],b[2])})}
 PM.E=E;const Y=PM.R.filter(x=>["ns","as","mo","ru","ki","ar","ko","te","ba"].includes(x.k));let a=1e9,c=1e9,e=-1e9,f=-1e9;Y.forEach(x=>{a=Math.min(a,x.p[0]);c=Math.min(c,x.p[1]);e=Math.max(e,x.p[0]);f=Math.max(f,x.p[1])});PM.f=[a,c,e,f];
 const nw=pmXY(45.7,139.2),se=pmXY(41.2,146.0);PM.b=[nw[0],nw[1],se[0],se[1]]}
function pmExEval(){const now=jst();PM.L={};PM.R.forEach(x=>{const o=pmEv(x.r);PM.L[x.k]={o,c:cEst(o,now),bz:bzOf(x.r,pmDay()),rn:rnOf(x.r,pmDay()),bb:o.s>0&&!rnOf(x.r,pmDay())&&bbOf(x.r,pmDay())}})}
function pmExSheet(){const ref=PM.R.length?pmLL(V.x,V.y):[42.862,140.68];const L=PM.R.map(x=>({x,L:PM.L[x.k]||{o:pmEv(x.r),c:cEst(pmEv(x.r),jst())},km:hKm(ref[0],ref[1],x.ll[0],x.ll[1])})).sort((a,b)=>a.km-b.km);
 sheet(`<div data-peek id="pmEx"><div class="hd"><div><h2>附近雪場</h2><div class="mut">縮小看全北海道雪場，點雪場看風雪、人潮與雪道圖</div></div>${X}</div><div class="acts"><button class="bt p" data-a="rx">回二世谷地圖</button><button class="bt" data-a="cw">人潮・停車場</button></div></div>
 ${L.map(({x,L:{o,c}})=>`<button class="row" data-a="pm" data-v="${x.k}"><span class="ic gw">${gTag(o)}${o.s>0?"<br>"+cTag(c):""}</span><span><b>${esc(x.r.n)}${gBadge(x.r)?" · "+gBadge(x.r):""}</b>${hHtml(x.k,pmDay())}${powderNote(o)}<span class="mut">${o.pw?pFl(o.pw)+"・":""}${gDr(x.r)}・${esc(o.why)}</span></span></button>`).join("")}`,{mini:true})}
function pmEnterEx(la,lo,px,py,s,r){
 cancelZoomLoad();over=false;
 if(!PM.ex){
  // 開著功能時縮小地圖，卡片和功能都不變
  const keep=!st.route&&FWT.includes(st.tab)&&(st.tab!="maps"||!st.sel)||fwAsk=="place";
  PM.ex=1;PM.in=1;PM.v=null;PM.k="";if(!keep){st.flt="";st.sel=null}pmExSet();pmExEval();V.s=s;[V.x,V.y]=pmXY(la,lo);if(!keep)pmExSheet()}
 V.s=Math.max(.00045,Math.min(.06,s));V.r=r;
 const pt=pmXY(la,lo),c=Math.cos(V.r),n=Math.sin(V.r),dx=px-mid0[0],dy=py-mid0[1];
 V.x=pt[0]-(dx*c+dy*n)/V.s;V.y=pt[1]-(-dx*n+dy*c)/V.s;
 clamp(pt);draw();
 pmExLoad()
}
function pmExLoad(){
 if(navigator.onLine!==false&&!PM.exLd){PM.exLd=1;Promise.all([gLoad(false,PM.R.map(x=>x.r)),gOff(),pJma(),pkLoad()]).then(()=>{PM.exLd=0;if(PM.ex){pmExEval();if($("pmEx")){const m=mid0;pmExSheet();mid0=m}draw()}}).catch(()=>{PM.exLd=0})}
}
function pmExitToNiseko(la,lo,px,py,s,r){
 PM.ex=0;PM.in=0;PM.sh=0;const m=st.tab;PM.k="";if(m=="go"||m=="pow"||!FWT.includes(m)&&fwAsk!="place"){st.pw=0;home()}else if(m=="wb")wbPage(byNear(D.lifts,l=>lineD(toXY(la,lo),l.p)).r,1);
 V.s=Math.max(.035,Math.min(3.2,s));V.r=r;
 const pt=toXY(la,lo),c=Math.cos(V.r),n=Math.sin(V.r),dx=px-mid0[0],dy=py-mid0[1];
 V.x=pt[0]-(dx*c+dy*n)/V.s;V.y=pt[1]-(-dx*n+dy*c)/V.s;
 clamp(pt);draw();
}
// 北海道地形底圖（maps_back.py 產生）：緯度 41.2–45.7、經度 139.2–146.0
const PMB=new Image();
const PMI=new Image();PMI.onload=draw;PMI.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(art({c:["#3b6ea8","#eef5fb"],art:"peak"}));
const PMH=new Image();PMH.onload=draw;PMH.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(art({c:["#8a4b3a","#f3ead9"],art:"chalet",s:"HOME"}));
const rM=matchMedia("(prefers-reduced-motion:reduce)");
// 閃亮：高對比冰藍光暈＋外框白星＋上浮雪晶，縮小看全北海道也一眼辨識
const pmSpPts=(x,y,R,n,i)=>Array.from({length:n},(_,j)=>{const a=-Math.PI*(.04+.92*j/(n-1||1))-(i%3)*.03,rr=R+(j%2)*8;return[x+Math.cos(a)*rr,y+Math.sin(a)*rr*.92,j]});
function pmSpark(x,y,R,n,t,i,on){const cx=fxCtx;const p0=on?.5+.5*Math.sin(t/500+i*1.3):.75;
 cx.save();
 const g=cx.createRadialGradient(x,y-R*.18,R*.1,x,y-R*.18,R*1.42);
 g.addColorStop(0,`rgba(14,148,255,${.30+p0*.22})`);g.addColorStop(.58,`rgba(56,189,248,${.14+p0*.14})`);g.addColorStop(1,"rgba(56,189,248,0)");
 cx.fillStyle=g;cx.beginPath();cx.arc(x,y-R*.18,R*1.42,0,TAU);cx.fill();
 cx.beginPath();cx.arc(x,y,R*(.76+p0*.26),Math.PI*1.03,Math.PI*1.97);cx.strokeStyle=`rgba(9,98,214,${.36+p0*.42})`;cx.lineWidth=3.8;cx.lineCap="round";cx.stroke();
 for(let f=0;f<5;f++){const u=(t/1900+i*.23+f*.2)%1,a=-Math.PI*(.12+.76*(f/4)),rr=R*(.58+.62*u),fx=x+Math.cos(a)*rr,fy=y+Math.sin(a)*rr-(on?u*10:4);cx.globalAlpha=(on?Math.sin(u*Math.PI):.75)*.92;cx.fillStyle="#fff";cx.strokeStyle="#0d6efd";cx.lineWidth=1.2;cx.beginPath();cx.arc(fx,fy,2.3+(f%2)*.9,0,TAU);cx.fill();cx.stroke()}
 cx.restore();
 for(const[px,py,j]of pmSpPts(x,y,R,n,i)){const u=(t/1400+i*.31+j/n)%1,w=on?Math.sin(u*Math.PI):1,k=on?.42+.58*w:.88,dy=on?-w*6:0;star(px,py+dy,(j%2?9:13)*k,k)}}
function star(x,y,s,k,a=1){const cx=fxCtx;if(s<.4||a<=.02)return;cx.save();cx.globalAlpha=Math.min(1,(.38+k*.62)*a);cx.translate(x,y);cx.beginPath();for(let q=0;q<8;q++){const r=q%2?s*.3:s,an=q*Math.PI/4;q?cx.lineTo(Math.cos(an)*r,Math.sin(an)*r):cx.moveTo(r,0)}cx.closePath();cx.shadowColor="#0d6efd";cx.shadowBlur=11*Math.min(1,a+.2);cx.fillStyle="#ffffff";cx.fill();cx.lineWidth=Math.max(1.1,1.9*Math.min(1,a+.25));cx.strokeStyle="#0956c8";cx.stroke();cx.restore()}
function wxOf(k){const r=rR(k);if(!r)return null;const o=pEval({...r,m:0},0,jst()),bz=bzOf(r,0),rn=!bz&&rnOf(r,0),bb=!bz&&!rn&&o.s>0&&bbOf(r,0);return{o,bz,rn,bb,any:powderSignal(o)||!!bz||!!rn||!!bb}}
function wxAmp(isRz){let a=1;if(isRz&&RZ){const bw=RZ.b[2]-RZ.b[0]||1,bh=RZ.b[3]-RZ.b[1]||1,s0=Math.min((W||390)/bw,(H||700)/bh)*.85,z=V.s/(s0||.05);a=z<=1.35?1:z>=4.2?.25:1-(z-1.35)/2.85*.75}else{const s=V.s;a=s<=.085?1:s>=.3?.25:1-(s-.085)/.215*.75}if(st.route)a=Math.min(.22,a*.7);return Math.max(.18,Math.min(1,a))}
// 太陽在小山右上方慢慢轉，小藍鳥在左上方拍翅膀
function bbDraw(x,y,z,t,on){const cx=fxCtx;const R=z*.16,a=on?t/2400:0;cx.save();cx.translate(x+z*.46,y-z*.98);cx.strokeStyle="#e68a00";cx.lineWidth=2.3;cx.lineCap="round";for(let i=0;i<8;i++){const b=a+i*Math.PI/4;cx.beginPath();cx.moveTo(Math.cos(b)*R*1.32,Math.sin(b)*R*1.32);cx.lineTo(Math.cos(b)*R*1.9,Math.sin(b)*R*1.9);cx.stroke()}cx.fillStyle="#ffd23f";cx.strokeStyle="#d97706";cx.lineWidth=1.4;cx.beginPath();cx.arc(0,0,R,0,TAU);cx.fill();cx.stroke();cx.fillStyle="#7a4b00";cx.beginPath();cx.arc(-R*.35,-R*.1,1.3,0,TAU);cx.arc(R*.35,-R*.1,1.3,0,TAU);cx.fill();cx.restore();
 const fl=on?Math.sin(t/160)*.6:0,bx=x-z*.5+(on?Math.sin(t/900)*3:0),by=y-z*.95+(on?Math.cos(t/700)*2:0);cx.save();cx.translate(bx,by);cx.fillStyle="#1d6de0";cx.beginPath();cx.ellipse(0,0,6.8,4.8,0,0,TAU);cx.fill();cx.beginPath();cx.moveTo(-5,-.5);cx.lineTo(-10,-3);cx.lineTo(-9.5,2.5);cx.closePath();cx.fill();cx.fillStyle="#5aa8ff";cx.beginPath();cx.ellipse(-.5,-1.5-fl*3,4.2,2.2,-.5-fl,0,TAU);cx.fill();cx.fillStyle="#fff";cx.beginPath();cx.arc(3.4,-1.4,1.5,0,TAU);cx.fill();cx.fillStyle="#1b1b1b";cx.beginPath();cx.arc(3.7,-1.4,.8,0,TAU);cx.fill();cx.fillStyle="#ffb703";cx.beginPath();cx.moveTo(6.2,-.6);cx.lineTo(8.8,.2);cx.lineTo(6.2,1);cx.closePath();cx.fill();cx.restore()}
// 暴風雪：深灰藍雲皺眉，高對比雪花與風線往右下斜飛，範圍在小山上方，不到下面的名字
function bzDraw(x,y,z,t,on){const cx=fxCtx;const W=z*1.45,H=z*.78,x0=x-W/2,y0=y-z*1.26;cx.save();cx.beginPath();cx.rect(x0,y0,W,H);cx.clip();cx.fillStyle="#fff";cx.strokeStyle="#2c5d94";cx.lineWidth=1.2;for(let i=0;i<14;i++){const sp=.035+(i%4)*.008,u=on?((t*sp+i*37)%W):((i*53)%W),v=on?((t*sp*.55+i*23)%H):((i*29)%H),px=x0+u,py=y0+v,r=1.9+(i%3)*.65;if(i%2){cx.beginPath();cx.moveTo(px-8,py-4);cx.lineTo(px-2,py-1);cx.stroke()}cx.beginPath();cx.arc(px,py,r,0,TAU);cx.fill();cx.stroke()}cx.restore();
 const cxx=x+z*.36,cy=y-z*1.08+(on?Math.sin(t/500):0);cx.save();cx.translate(cxx,cy);cx.fillStyle="#6b829b";cx.strokeStyle="#3d5268";cx.lineWidth=1.2;cx.beginPath();cx.arc(-6,2,6,0,TAU);cx.arc(1,-2,8,0,TAU);cx.arc(8,3,6,0,TAU);cx.rect(-6,2,14,6);cx.fill();cx.stroke();cx.fillStyle="#18202c";cx.beginPath();cx.arc(-2,1,1.3,0,TAU);cx.arc(4,1,1.3,0,TAU);cx.fill();cx.strokeStyle="#18202c";cx.lineWidth=1.3;cx.beginPath();cx.moveTo(-4.5,-2.5);cx.lineTo(-.5,-1);cx.moveTo(6.5,-2.5);cx.lineTo(2.5,-1);cx.moveTo(-1,5.6);cx.quadraticCurveTo(1,4,3,5.6);cx.stroke();cx.restore()}
// 下雨：中灰藍雲、垂著眉，深藍雨滴直直往下，範圍在小山上方
function rnDraw(x,y,z,t,on){const cx=fxCtx;const W=z*.95,H=z*.58,x0=x-W/2+z*.1,y0=y-z*1.05;cx.save();cx.beginPath();cx.rect(x0,y0,W,H);cx.clip();cx.strokeStyle="#1565d8";cx.lineWidth=2.1;cx.lineCap="round";for(let i=0;i<9;i++){const px=x0+(i+.5)*W/9,v=on?((t*(.05+(i%3)*.012)+i*31)%(H+8))-4:((i*17)%H);cx.beginPath();cx.moveTo(px,y0+v);cx.lineTo(px-.9,y0+v+6);cx.stroke()}cx.restore();
 const cxx=x+z*.1,cy=y-z*1.12+(on?Math.sin(t/650)*.8:0);cx.save();cx.translate(cxx,cy);cx.fillStyle="#8da2b8";cx.strokeStyle="#516880";cx.lineWidth=1.1;cx.beginPath();cx.arc(-7,2,6,0,TAU);cx.arc(0,-2,8,0,TAU);cx.arc(7,2,6,0,TAU);cx.rect(-7,2,14,6);cx.fill();cx.stroke();cx.fillStyle="#18202c";cx.beginPath();cx.arc(-3,2,1.2,0,TAU);cx.arc(3,2,1.2,0,TAU);cx.fill();cx.strokeStyle="#18202c";cx.lineWidth=1.1;cx.beginPath();cx.moveTo(-5,-1);cx.lineTo(-1.5,-.2);cx.moveTo(5,-1);cx.lineTo(1.5,-.2);cx.moveTo(-1.8,6.2);cx.quadraticCurveTo(0,5,1.8,6.2);cx.stroke();cx.restore()}
function pmPaint(){cx.setTransform(1,0,0,1,0,0);cx.fillStyle="#abcde2";cx.fillRect(0,0,cv.width,cv.height);cx.setTransform(dpr,0,0,dpr,0,0);world();cx.imageSmoothingQuality="high";geoBackdrop(PM.o);
 // 快要換成二世谷地圖時，先把清楚的地形淡進來，切換才不會跳
 if(V.s>.014&&terr.complete&&terr.naturalWidth){const g=(x,y)=>pmXY(D.o[0]-y/D.o[3],D.o[1]+x/D.o[2]),[x0,y0]=g(D.b[0],D.b[1]),[x1,y1]=g(D.b[2],D.b[3]);soft(terr,[x0,y0,x1,y1],(V.s-.014)/.016)}
 const s=V.s,px=v=>v/s;cx.lineCap="round";cx.lineJoin="round";
 for(const e of PM.E){const q=pmPath(e);if(RD[e.k]){cx.strokeStyle="#f0b93f";cx.lineWidth=px(9);cx.stroke(q);cx.strokeStyle="#ffe49a";cx.lineWidth=px(6);cx.stroke(q);cx.strokeStyle="#fff";cx.lineWidth=px(1.6);cx.setLineDash([px(.5),px(7)]);cx.stroke(q);cx.setLineDash([])}else{cx.strokeStyle="#b8c8d9";cx.lineWidth=px(3);cx.setLineDash([px(2),px(8)]);cx.stroke(q);cx.setLineDash([])}}
 cx.setTransform(dpr,0,0,dpr,0,0);boxes=[];hits=[];const I=[];
 const z=s>.012?52:s>.006?42:34,O=PM.R.map((x,i)=>[x,i,PM.L[x.k]]).sort((a,b)=>((b[2]&&b[2].o.pw)||0)-((a[2]&&a[2].o.pw)||0)||((b[2]&&b[2].o.s)||0)-((a[2]&&a[2].o.s)||0)||a[0].r.m-b[0].r.m);
 const node=(x,img,z)=>{const q=S(...x.p);if(img.complete&&img.naturalWidth)cx.drawImage(img,q[0]-z/2,q[1]-z*.92,z,z*.96);return q},ib=(q,z)=>take(q[0]-z*.42,q[1]-z*.8,q[0]+z*.42,q[1]);
 // 先畫圖示、佔好位子，名字再找空位（下、右、左、上），擠不下就先不寫，放大就出來
 if(PM.home){const q=node(PM.home,PMH,z*.7);I.push([PM.home,q,z*.7])}O.slice().reverse().forEach(([x])=>{const q=node(x,PMI,z);hits.push({x:q[0],y:q[1]-z*.45,w:z*.45,h:z*.45,t:"pm",k:x.k});I.unshift([x,q,z])});
 O.forEach(([x,i,L])=>{
  if(!L)return;
  const q=S(...x.p),weather=L.bz?bzDraw:L.rn?rnDraw:L.bb?bbDraw:null;
  if(!vis(q,100))return;
  if(weather)fxJobs.push(t=>weather(q[0],q[1],z,t,!rM.matches));
  if(powderSignal(L.o)&&!L.bz)fxJobs.push(t=>pmSpark(q[0],q[1]-z*.42,z*.68,L.o.pw>=5?10:L.o.pw>=4?8:6,t,i,!rM.matches))
 });
 const edge=pad();
 const lab=(q,zz,t,o)=>{
  if(!vis(q,100))return;
  cx.font=`700 ${o.f}px -apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif`;
  const w=cx.measureText(t).width+14,f=o.f+9;
  for(const [dx,dy] of [[0,f/2+3],[1,-zz*.4],[-1,-zz*.4],[0,-zz-f/2],[0,f*1.5+6]]){
   const x=q[0]+dx*(zz+w)/2,y=q[1]+dy;
   if(x-w/2<(W>=760?edge.l:3)||x+w/2>W-3||y-f/2<edge.t||y+f/2>H-edge.b)continue;
   if(pill(x,y,t,o))return
  }
  if(o.must)pill(q[0],q[1]+(o.f+9)/2+3,t,{...o,force:true})
 };
 const sel=fwSel();
 // 名字：雪場的狀態顏色；有粉雪或在粉雪／探索模式時加雪花數
 // 選到的雪場名字先放，一定要看得到
 [...O].sort((a,b)=>(b[0].k==sel)-(a[0].k==sel)).forEach(([x,i,L])=>{const q=S(...x.p),o=L&&L.o;const col=!o||o.s<0?"#64748b":["#b91c1c","#b45309","#1c7a45"][o.s]||"#64748b";lab(q,z,x.r.n+(o?.local?.pow===true?" ✓❄︎":(st.pw||PM.ex||(o&&powderSignal(o)))&&o&&o.pw?" "+"❄\uFE0E".repeat(o.pw):""),{bg:x.k==sel?"#ffc21a":"#fffffff2",bd:x.k==sel?"#10233a":col,c:x.k==sel?"#10233a":col,f:s>.012?13:12,m:1,hit:{t:"pm",k:x.k},must:x.k==sel})});
 if(PM.home&&s>.006){const q=S(...PM.home.p);lab(q,z*.7,PM.home.n,{bg:"#fffffff2",bd:"#8a4b3a",c:"#5b3125",f:11,m:1})}
 for(const e of PM.E){const d=RD[e.k],sh=d&&pmSh(d.n);if(!sh||!e.pts)continue;const m=along(e.pts,.5),q=S(m[0],m[1]);if(vis(q,-10))pill(q[0],q[1],sh[0],{bg:sh[1],bd:"#fff",c:"#fff",f:11,m:6})}
 if(st.me&&st.me.lat!=null){const q=S(...pmXY(st.me.lat,st.me.lon));cx.fillStyle="#fff";cx.beginPath();cx.arc(q[0],q[1],11.5,0,TAU);cx.fill();cx.fillStyle="#1565d8";cx.beginPath();cx.arc(q[0],q[1],8,0,TAU);cx.fill()}
 ndl();const m=[1e3,2e3,5e3,1e4,2e4,5e4,1e5].find(m=>m*s>46)||1e5;$("scale").style.width=m*s+"px";$("scale").firstChild.textContent=m/1000+" 公里"}
function pmTap(p){const k=fwPlace(p).k;if(k)return pmCard(k)}
// 二世谷今天沒壓雪的雪道（跟找粉雪清單同一個條件）
const pwRuns=()=>{const now=jst();if(!(fresh()&&LV.day==day()&&now>=510&&now<930))return[];return Object.values(RG).filter(g=>{const s=runInfo(g);return g.r!="A"&&g.l>1&&g.z[0]>600&&s&&s.g===0&&s.s=="OPEN"}).sort((a,b)=>a.l-b.l||b.z[0]-a.z[0]).slice(0,8)};
// 閃亮畫在雪道兩旁 16 像素，不蓋雪道
const pwsPts=(R=st.pws)=>{const o=[];(R||[]).forEach((g,i)=>{const p=g.main?g.main.p:g.p;if(!p||p.length<2)return;for(const f of[.25,.5,.75]){const a=along(p,f),q=S(a[0],a[1]),n=a[2]+V.r,sd=(f==.5?-1:1)*16;o.push({x:q[0]-Math.sin(n)*sd,y:q[1]+Math.cos(n)*sd,q,i,f})}});return o};
function pwsPaint(pts,amp,t){const on=!rM.matches,al=.34+amp*.66,sz=5.5+amp*5.5;for(const p of pts){const u=(t/1350+p.i*.27+p.f)%1,w=on?Math.sin(u*Math.PI):1,k=on?.38+.62*w:.85;star(p.x,p.y-(on?w*4*amp:0),sz*k,k,al)}}
function wxNsRuns(w=wxOf("ns")){if(st.pws&&st.pws.length)return st.pws;if(!w||!powderSignal(w.o))return[];
 const zones=w.o.reports?.filter(x=>x.pow).map(x=>x.k)||[];
 const out=[],seen=new Set(),add=g=>{const live=runInfo(g);
 if(zones.length&&!zones.includes(g.r)||live&&(live.s!=="OPEN"||live.g===1))return;
 if(!seen.has(g.k)){seen.add(g.k);out.push(g)}};pwRuns().forEach(add);Object.values(RG).filter(g=>g.l>1&&g.z[0]>740&&!runShut(g.main)).sort((a,b)=>b.z[0]-a.z[0]||b.len-a.len).forEach(g=>{if(out.length<10)add(g)});return out}
function wxRzRuns(m,w=m&&wxOf(m.k)){if(!m||!m.runs||!m.runs.length)return[];if(!w||!powderSignal(w.o))return[];const pool=m.runs.filter(r=>r.l>=2);const src=pool.length>=3?pool:m.runs;const zs=src.map(r=>(r.z&&r.z[0])||0).sort((a,b)=>a-b),cut=zs[Math.floor(zs.length*.45)]||0;return src.filter(r=>((r.z&&r.z[0])||0)>=cut).sort((a,b)=>((b.z&&b.z[0])||0)-((a.z&&a.z[0])||0)||(b.len||0)-(a.len||0)).slice(0,10)}
// 放大進雪場雪道圖後的粉雪與天氣動畫：總覽明顯、放大看纜車時自動變柔和不擋路
function wxMapPaint(k,isRz){const amp=wxAmp(isRz),w=wxOf(k);
 const runs=isRz?(w&&powderSignal(w.o)&&!w.bz?wxRzRuns(RZ,w):[]):((st.pws&&st.pws.length)?st.pws:(w&&powderSignal(w.o)&&!w.bz?wxNsRuns(w):[]));
 if(runs.length){
  const pts=pwsPts(runs).filter(p=>vis(p.q)),a=!isRz&&st.pws?.length?Math.max(.65,amp):amp;
  // Keep dense clusters legible at mountain zoom.
  const spaced=[];
  for(const pt of pts)if(spaced.every(q=>(pt.x-q.x)**2+(pt.y-q.y)**2>=(9+amp*8)**2))spaced.push(pt);
  if(spaced.length)fxJobs.push(t=>pwsPaint(spaced,a,t))
 }
 if(!w||!w.any)return;
 const topY=innerWidth>=760?18:topH()+4,bx=W-(innerWidth>=760?88:56),by=topY+62;
 fxJobs.push(t=>wxDraw(w,amp,topY,bx,by,t))
}
function wxDraw(w,amp,topY,bx,by,t){
 const cx=fxCtx,on=!rM.matches;
 cx.save();
 if(w.bz){const cnt=Math.round(12+amp*20),al=.20+amp*.62;cx.strokeStyle=`rgba(44,93,148,${al*.85})`;cx.fillStyle=`rgba(255,255,255,${al})`;cx.lineWidth=1.4;for(let i=0;i<cnt;i++){const sp=.09+(i%5)*.022,px=(on?(t*sp+i*97)%W:(i*83)%W),py=(on?(t*sp*.55+i*71)%H:(i*67)%H);cx.beginPath();cx.moveTo(px-14*amp-4,py-7*amp-2);cx.lineTo(px,py);cx.stroke();cx.beginPath();cx.arc(px,py,1.8+(i%3)*.7,0,TAU);cx.fill();cx.stroke()}if(amp>.35){cx.globalAlpha=(amp-.35)/.65;bzDraw(bx,by,44,t,on)}}
 else if(w.rn){const cnt=Math.round(12+amp*20),al=.20+amp*.58;cx.strokeStyle=`rgba(21,101,216,${al})`;cx.lineWidth=1.7+amp*.7;cx.lineCap="round";for(let i=0;i<cnt;i++){const sp=.16+(i%4)*.035,px=(i+.5)*W/cnt+(on?Math.sin(t/1200+i)*6:0),py=(on?(t*sp+i*59)%(H+20)-10:(i*73)%H);cx.beginPath();cx.moveTo(px,py);cx.lineTo(px-2.5,py+9+amp*7);cx.stroke()}if(amp>.35){cx.globalAlpha=(amp-.35)/.65;rnDraw(bx,by,44,t,on)}}
 else if(powderSignal(w.o)){const cnt=Math.round(9+amp*15),al=.22+amp*.66;for(let i=0;i<cnt;i++){const sp=.028+(i%4)*.008,px=((i*137)%W)+(on?Math.sin(t/900+i*1.7)*14:0),py=(on?(t*sp+i*89)%(H+16)-8:(i*61)%H),r=2.1+(i%3)*.85;if(i%4===0){star(px,py,(4.5+amp*3.8)*(.6+.4*(on?Math.sin(t/500+i):1)),.85,al*.9)}else{cx.globalAlpha=al;cx.fillStyle="#fff";cx.strokeStyle="#1971e6";cx.lineWidth=1.2;cx.beginPath();cx.arc(px,py,r,0,TAU);cx.fill();cx.stroke()}}}
 if(w.bb){const ba=amp;const g=cx.createRadialGradient(W-20,topY,10,W-20,topY,180);g.addColorStop(0,`rgba(255,214,79,${.24*ba})`);g.addColorStop(1,"rgba(255,214,79,0)");cx.fillStyle=g;cx.fillRect(W-220,0,220,220);cx.globalAlpha=ba;bbDraw(bx,by,44,t,on)}
 cx.restore()}
function pmWx(r,o){const bz=bzOf(r,pmDay()),rn=!bz&&rnOf(r,pmDay()),bb=!bz&&!rn&&o.s>0&&bbOf(r,pmDay());return `${bz?`<div class="note red"><b>可能有暴風雪（預報）：</b>9 點到 15 點有 ${bz.n} 小時又下雪又颳風，陣風最大 ${bz.g} km/h。上層多半會停，看不清楚路，不要進樹林，跟同伴保持在看得到的距離。</div>`:""}${rn?`<div class="note"><b>可能下雨（預報）：</b>9 點到 15 點雨量約 ${rn.mm} 毫米。雪會變濕變重，外套和手套要防水，帶一副備用手套。</div>`:""}${bb?`<div class="note bl"><b>大晴天（blue bird day）：</b>9 點到 15 點雲量平均約 ${bb.av}%，這段時間沒下雪。${powderSignal(o)?"新雪加大晴天，是粉雪好日子。":""}防曬和雪鏡記得帶。</div>`:""}`}
function pmCard(k){const x=PM.R.find(y=>y.k==k);if(!x)return;pmOn.k=k;const r=x.r,L=PM.L[k]||{o:pmEv(r),c:cEst(pmEv(r),jst())},o=L.o,c=L.c,w=pDn(pmDay()),pr=k=="ns"&&!pmDay()?pwRuns():[];
 sheet(`<div data-peek data-resort-help="${k}"><div class="hd"><div><h2>${esc(r.n)}${gBadge(r)?" · "+gBadge(r):""}</h2>${powderNote(o)}<div>${gTag(o)} ${cTag(c)} ${o.pw?estimateLabel()+" "+pFl(o.pw):""}</div>${hHtml(k,pmDay())}</div>${X}</div>${o.pw||k==="ns"?powderSafety(k):""}<div class="acts">${k=="ns"&&PM.ex?'<button class="bt p" data-a="rx">回二世谷地圖</button>':""}${o.s>0?gNav(r,1):""}${rBtn(r)}${tkBtn(r)}<a class="bt" target="_blank" rel="noopener" href="${r.u}">${gU(r)}</a></div></div>
 <p>${w}：${esc(o.why)}。${gDr(r)}。</p>${o.pw?`<p>${o.direct?estimateLabel()+" "+o.pw+"/5":o.ms?withTime(o,`測站過去 12 小時實測新雪 ${o.ms} 公分`):`夜間新雪${o.snow<1?"不到 1":"約 "+Math.round(o.snow)} 公分（預報）`}${o.pn.length?"，"+o.pn.join("，"):""}。</p>`:""}
 ${pmWx(r,o)}<h3>人潮和停車場（推估）</h3><p>${c.c<0?"這天多半沒開。":`人潮${cWd(c.c)}：${c.W.join("、")}。`}</p>${c.c<0?"":`<p>${cPark(c)}</p>`}${pkHtml(k)}<p class="mut">人潮是推估，雪場沒有公布即時人數。${k=="ns"?"想看現場排隊，可以開即時影像。":"出門前可以看官方頁。"}</p>
 <div class="acts">${k=="ns"?camBtn("all",""):""}${pr.length?`<button class="bt p" data-a="pws">看沒壓雪的雪道（${pr.length} 條）</button>`:""}<button class="bt" data-a="gt" data-v="${k}">看能不能去</button><button class="bt" data-a="pwl">回清單</button></div>`,{mini:false});if(!PM.ex)tab(st.pw?"pow":"go");if(!RZ){const f=!PM.in;pmIn();if(f){PM.sh=shH();pmFit(1)}const q=x.p;fly({x:q[0],y:q[1],s:Math.max(V.s,.0016)})}pmAnim();draw()}
// 人潮和停車場一覽
function cPage(){if(PM.ex)pmExSet();else pmSet();const now=jst(),L=PM.R.map(x=>{const o=pmEv(x.r);return{x,o,c:cEst(o,now)}}).sort((a,b)=>(a.x.r.m??1e5)-(b.x.r.m??1e5)),w=pDn(pmDay());
 sheet(`<div data-peek><div class="hd"><div><h2>${w}的人潮和停車場</h2><div>推估，不是即時資料</div></div>${X}</div></div>
 ${L.map(({x,o,c})=>`<button class="row" data-a="pm" data-v="${x.k}"><span class="ic gw">${cTag(c)}</span><span><b>${esc(x.r.n)}${gBadge(x.r)?" · "+gBadge(x.r):""}</b><span class="mut">${gDr(x.r)}・${c.c<0?esc(c.W[0]):esc(c.W.join("、"))}${c.c<0?"":"<br>"+cPark(c)}</span></span></button>`).join("")}
 <details class="fo" data-k="crowd"><summary>${"說明和資料來源"}</summary><p class="mut">怎麼估：看平日、週末、連假和國定假日（內閣府 2027 年祝日表；12/29–1/3 當連假），有粉雪會多一點，風大只開一部分時人會擠在能滑的地方，今天再看時段。盤溪有官方停車場即時狀況，比羅夫有停車場鏡頭，點雪場就看得到；其他雪場沒有公布（2026-12-27 查過）。人潮是我訂的推估，還沒用實際排隊對過。</p></details><div class="acts"><button class="bt" data-a="pwl">回清單</button></div>`,{mini:false});if(!PM.ex)tab(st.pw?"pow":"go");if(!PM.in&&!RZ){pmIn();PM.sh=shH();pmFit(1)}pmAnim();draw()}
function pmAct(a,v){if(a=="pm")return pmCard(v);if(a=="cw")return cPage();if(a=="pwl")return PM.ex&&!st.pw?pmExSheet():st.pw?pShow():gShow();if(a=="pws"){const L=pwRuns();if(!L.length)return say("現在讀不到官方的壓雪狀態");PM.ex=0;st.pw=0;home();st.pws=L;pmLeave();fit(boundsOf([].concat(...L.map(g=>g.main.p))),{m:40,up:1});pmAnim();say("閃亮的地方旁邊就是沒壓雪的雪道")}}
