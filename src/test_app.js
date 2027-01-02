// node src/test_app.js [index.html]：不用瀏覽器，直接跑建好的網頁，檢查路線、定位和每張卡片會不會出錯
const fs=require("fs"),path=require("path"),vm=require("vm");
const file=process.argv[2]||[path.join(__dirname,"../dist/index.html"),path.join(__dirname,"../index.html")].find(f=>fs.existsSync(f));
const js=fs.readFileSync(file,"utf8").match(/<script>\n([\s\S]*?)<\/script>/)[1];
const noop=()=>{},any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k=="width"?20:any(),set:()=>true,apply:()=>any(),construct:()=>any()});
const canvasCtx=()=>{const req={ellipse:7,arc:5,roundRect:5};return new Proxy(function(){},{get:(t,k)=>{if(k===Symbol.toPrimitive)return()=>0;if(k=="width")return 20;if(req[k])return(...a)=>{if(a.length<req[k])throw new TypeError(`${k} needs ${req[k]} args, got ${a.length}`);return any()};return any()},set:()=>true,apply:()=>any(),construct:()=>any()})};
const els={},mk=id=>{const L={};return{id,style:{setProperty:noop},dataset:{},classList:{add:noop,remove:noop,contains:()=>false},innerHTML:"",textContent:"",innerText:"",value:"",scrollTop:0,scrollHeight:0,clientHeight:0,offsetHeight:300,offsetTop:0,firstChild:{textContent:""},addEventListener:(n,f)=>(L[n]=L[n]||[]).push(f),fire:(n,e)=>(L[n]||[]).forEach(f=>f(e)),setPointerCapture:noop,setAttribute:noop,querySelector:()=>null,getContext:()=>canvasCtx()}};
const $=i=>els[i]=els[i]||mk(i);let clock=1e6;
const doc={getElementById:$,addEventListener:noop,activeElement:{blur:noop},documentElement:mk("html"),hidden:false};
const NOW=new Date("2026-12-28T02:00:00Z").getTime();class FD extends Date{constructor(...a){a.length?super(...a):super(FD.t)}static now(){return FD.t}}FD.t=NOW;
const LGC=process.env.LANG_T||"";let LGD=null;if(LGC)new Function("skiLang",fs.readFileSync(path.join(path.dirname(file),"lang",LGC+".js"),"utf8"))(d=>LGD=d);
const box={__LG:LGC?{c:LGC,N:{en:"English"},d:LGD}:undefined,document:doc,localStorage:{getItem:()=>null,setItem:noop,removeItem:noop},navigator:{onLine:false},innerWidth:390,innerHeight:760,devicePixelRatio:2,isSecureContext:true,matchMedia:()=>({matches:true}),requestAnimationFrame:f=>(f(clock+=500),1),cancelAnimationFrame:noop,performance:{now:()=>clock},Path2D:class{moveTo(){}lineTo(){}closePath(){}addPath(){}},Image:class{},addEventListener:noop,fetch:()=>Promise.reject(new Error("offline")),AbortController,setTimeout,clearTimeout,setInterval:noop,console,Intl,Date:FD,encodeURIComponent};
box.window=box;vm.createContext(box);vm.runInContext(js,box,{filename:"index.html"});
if(LGC){process.on("uncaughtException",e=>{if(!e||!e.lang){console.log(LGC,"FAIL",e&&e.stack);process.exit(1)}});langTest()}
const T=box.__t,{D,st,LV}=T;let bad=0,n=0;const t=(name,f)=>{let ok=false,m="";try{ok=!!f()}catch(e){m=" "+e.message}n++;if(!ok)bad++;console.log(ok?"PASS":"FAIL",name+m)};
const body=()=>$("body").innerHTML,L=x=>D.lifts.findIndex(l=>l.n==x),reset=()=>{st.pin=st.me=null;st.onl=null;st.up=false;st.fd=0;st.closed.clear()};
const at=(i,f,off=0)=>{const a=D.lifts[i].p[0],b=D.lifts[i].p.at(-1),d=Math.hypot(b[0]-a[0],b[1]-a[1]);return{x:a[0]+(b[0]-a[0])*f-(b[1]-a[1])/d*off,y:a[1]+(b[1]-a[1])*f+(b[0]-a[0])/d*off}};
const o2={max:2},P="poi:park";
// Checks use the offline sandbox and a fixed date. No live visitor or telemetry.
function testLocalSnow(){
 const run=x=>vm.runInContext(x,box);
 t("札幌國際獨立於小樽測站，Kiroro 山頂 24h 不算進隔夜新雪",()=>run(`(()=>{
  const t=Date.now(),sv=GO.h,snow=OS.snow,am={h:AM.h,s:AM.s};
  try{
   const ko=rR("ko"),ki=rR("ki"),a=[addDay(-1),day()].flatMap(d=>Array.from({length:24},(_,i)=>d+"T"+String(i).padStart(2,"0")+":00"));
   const f={t:a,at:t,g:a.map(()=>10),s:a.map(()=>0),c:a.map(()=>-10)};
   GO.h={ki:f,ko:f};OS.snow={};AM.h=day().replace(/-/g,"")+"09";AM.s={[ko.j[0]]:[0],[ki.j[0]]:[8]};
   const before=pEval(ko,0,600);
   gTake({snow:{ko:{t,cm:30,q:"パウダー"}}});
   takeSnow("ki",{t,cm:20,q:"粉雪"});
   const k=pEval(ko,0,600),i=pEval(ki,0,600),late=pEval(ko,0,955);
   if(powderSignal(before)||!powderSignal(k)||!powderSignal(i)||!k.direct||k.snow!==30||i.snow===20||!powderNote(i).includes("24 h")||!powderNote(k).includes("30 cm")||!late.late||!powderSignal(late)||resortSnow("ko",1))return false;
   GO.h={};if(!wxOf("ko").any||wxOf("ko").o.pw)return false;
   takeSnow("ko",{t,cm:0,q:"湿雪"});AM.s[ko.j[0]]=[21];GO.h={ko:f};
   if(powderSignal(pEval(ko,0,600))||pEval(ko,0,600).snow!==0)return false;
   OS.snow={};takeSnow("ko",{t:t-864e5,cm:30,q:"粉雪"});takeSnow("ki",{t:t+1,cm:20,q:"粉雪"});
   return !resortSnow("ko")&&!resortSnow("ki")
  }finally{GO.h=sv;OS.snow=snow;Object.assign(AM,am)}
 })()`));
}
testLocalSnow();
// Trips use saved graph edges, two independent clocks, and no real geolocation.
const jy=code=>vm.runInContext(code,box);
t("去哪滑：官方看板剛讀到就照它說的，不看狀態幾天前改的；未知碼不算停駛，看板過期才算未確認",()=>jy(`(()=>{
 const t=Date.now(),lift={3:{s:"OPERATING",t:t-9*864e5},4:{s:"SUSPENDED",t:t-50*864e5},6:{s:"OTHER",t},10:{s:"OPERATION_SLOWED",t}};
 try{
  JBOARD.H={at:t,lift};
  const u=jUpper("H");
  if(u.total!==5||u.on!==2||u.off!==1||u.unknown!==2||!jRows("H").includes("Ace Quad")||!jTop("H").includes("停駛"))return false;
  JBOARD.H.at=t-91000;
  return jUpper("H").unknown===5&&jUpper().total===14&&!jRead()
 }finally{delete JBOARD.H}
})()`));
t("去哪滑：花園第3 四天沒改狀態仍是運行中，斑馬色、可排滑行路線",()=>jy(`(()=>{
 const t=Date.now(),v={s:"OPERATING",t:t-4*864e5,o:"8:40",c:"15:15"},sv=LV.lift[7];
 try{
  JBOARD.Z={at:t,lift:{7:v}};LV.lift[7]=v;
  return operating(7)&&!off(D.lifts[7],7)&&mapState(D.lifts[7],7,jToday())==="OPERATING"&&jTop("Z").includes('class="lz OPERATING"')&&jTop("Z").includes("運行中")&&liftState(D.lifts[7],7).includes("運行中")
 }finally{delete JBOARD.Z;sv?LV.lift[7]=sv:delete LV.lift[7]}
})()`));
// The rule on the resort's own page (yukiyama2niseko_2022.js, extTimeLineLiftStatus), copied for comparison.
t("纜車狀態逐分鐘比對官網自己的判斷程式，營業時段完全一致",()=>{
 const T1=FD.t,bad=[];
 const site=(s,n,o,c)=>n<o?["SUSPENDED","TODAY_CLOSED","OPERATION_TEMPORARILY_SUSPENDED"].includes(s)?s:"STANDBY":n<c?s:"TODAY_CLOSED";
 try{for(const s of ["OPERATING","OPERATION_SLOWED","STANDBY","OPERATION_TEMPORARILY_SUSPENDED","TODAY_CLOSED","SUSPENDED"])for(let n=420;n<1260;n+=5){
  FD.t=Date.parse("2026-12-28T00:00:00+09:00")+n*6e4;
  const got=jy(`boardState({s:"${s}",t:Date.parse("2026-12-28T00:00:00+09:00"),o:"8:30",c:"15:15"},D.lifts[7])`),want=s=="SUSPENDED"?s:site(s,n,510,915);
  if(got!==want)bad.push([s,n,got,want]);
 }}finally{FD.t=T1}
 if(bad.length)throw Error(JSON.stringify(bad.slice(0,3)));return true
});
t("去哪滑：過了末班顯示今天收班，讀取失敗不亮綠燈",()=>jy(`(()=>{
 try{JBOARD.Z={at:Date.now(),lift:{7:{s:"OPERATING",t:Date.now(),c:"10:00"}}};
 return jUpper("Z").unknown===1&&jTop("Z").includes(LST.TODAY_CLOSED)&&!jUpper("V").on&&!jUpper("Z").on}
 finally{delete JBOARD.Z}
})()`));
t("去哪滑：從 Park Hotel 到花園只走路和接駁，搭較晚經過十字街的同一班車",()=>jy(`(()=>{
 const q={mode:"bus",strict:true,max:2},r=best("poi:park",JBASE.Z,860,q),b=r?.legs.find(g=>g.k=="bus");
 return r?.legs.every(g=>g.k=="bus"||g.k=="walk")&&b?.fr=="Hirafu Intersection"&&b.tt=="Hanazono"&&b.dep==894&&b.e==913&&!best("poi:park",JBASE.Z,1300,q)
})()`));
t("去哪滑：接駁不借用纜車，山上滑行不搭車",()=>jy(`(()=>{
 const q={mode:"ski",strict:true,max:2},r=best("lb:3",JBASE.H,660,q);
 return r?.legs.some(g=>g.k=="ski")&&!r.legs.some(g=>g.k=="bus"||g.k=="lift")&&!best("poi:park","lb:3",660,{...q,mode:"bus"})&&!best("poi:park","lb:3",660,q)
})()`));
t("去哪滑：精準定位、過期定位、手動起點和車用導航分流",()=>jy(`(()=>{
 try{
  st.me={x:PO.park.x,y:PO.park.y,at:Date.now(),acc:5};jStart();
  if(JY.a!="me"||jMountain("me"))return false;
  st.me.acc=400;if(jOrigin())return false;
  st.me.acc=5;st.me.at-=121000;if(jOrigin())return false;
  JY.a="poi:park";JY.zone="A";const bus=jPanel(0);
  JY.mode="car";const car=jPanel(0);
  return bus.includes("jboard")&&!bus.includes("maps/dir")&&car.includes("travelmode=driving")&&!car.includes("origin=")&&!car.includes("jboard")
 }finally{st.me=null;jStart()}
})()`));
t("冬季接駁：夜間加班車限指定期間，季外不顯示",()=>jy('jService(1,7,0)&&!jService(1,7,90)&&jService(1,8,90)&&!jService(0,11,90)&&!jService(0,0,110)'));


t("每張地標、纜車、雪道、車站、禁區卡片都開得起來",()=>{D.poi.forEach(p=>T.poiCard(p));D.lifts.forEach((l,i)=>T.liftCard(i));Object.values(T.RG).forEach(g=>T.runCard(g));Object.keys(D.stops).forEach(k=>T.stopCard(k));D.zones.forEach(z=>T.zoneCard(z));T.lost();T.picker("a");T.picker("b");T.home();return !/undefined|NaN/.test(body())});
t("飯店到安努普利：去回程都有",()=>T.solve(P,"la:"+L("Annupuri Gondola"),540,o2)&&T.solve("la:"+L("Annupuri Gondola"),P,840,o2));
t("上層停駛時不會排上層纜車",()=>{st.up=true;const r=T.solve(P,"la:"+L("Annupuri Gondola"),540,o2);reset();return r&&!r.legs.some(g=>g.k=="lift"&&D.lifts[g.i].up)});
t("只走綠線時沒有紅線和黑線",()=>T.solve("poi:nest",P,600,{max:1}).legs.every(g=>g.k!="ski"||g.l==1));
t("收班後到不了",()=>T.solve(P,"la:"+L("Annupuri Gondola"),1320,o2)===null);
for(const nme of["Ace Gondola","King Gondola","Ace Family Quad"])t(`在 ${nme} 中段：從頂站開始算`,()=>{reset();const i=L(nme);st.pin=at(i,.5);const r=T.solve("me",P,600,o2),g=r.legs[0];const ok=g.onb&&g.i==i&&Math.abs(g.min-D.lifts[i].m/2)<.6;reset();return ok});
t("說「我在雪道上」就不從頂站算",()=>{reset();st.pin=at(L("Ace Gondola"),.5);st.onl=false;const r=T.solve("me",P,600,o2);reset();return r&&!r.legs[0].onb});
t("停駛的纜車底下不會當作正在搭",()=>{reset();const i=L("Ace Gondola");st.closed.add(i);st.pin=at(i,.5);const a=T.onLift(st.pin);reset();return a===null});
t("在纜車下站旁不會當作正在搭",()=>{reset();st.pin=at(L("Ace Gondola"),.01);const a=T.onLift(st.pin);reset();return a===null});
t("位置卡寫出坐到幾成，路線可以改口",()=>{reset();st.pin=at(L("Ace Gondola"),.5);T.whereCard(st.pin);const a=/大約坐到 50%/.test(body());T.openRoute("me",P);const b=/我在雪道上/.test(body())&&!/NaN|undefined/.test(body());reset();return a&&b});
t("17 條平花雪道都有資料；推薦的都超過 8 度、200 公尺以上",()=>T.FL.length==17&&T.FL.every(o=>o.no=="s"?o.len<200:o.no?o.deg<=9:o.len>=200&&o.deg>8&&o.deg<=13.5)&&T.FL.filter(o=>!o.no).length>=6);
t("每條平花雪道都有坡度、緩坡長度和 1–5 顆心，沒證實的不給 5 顆",()=>T.FL.every(o=>{const h=T.hrt(o.k),x=T.fInfo(o);return T.FI[o.k]&&h>=1&&h<=4&&o.mx>=o.deg-1.5&&o.mx<=13.5&&o.rm>=o.mx-1.5&&/最長連續/.test(x)&&!/undefined|NaN|null/.test(x)}));
t("雪道卡片：平花雪道有場地資料，其他的沒有",()=>{T.runCard(T.RG["Z|Juicy Fruit"]);const a=/最陡 12°/.test(body())&&/玩家推薦/.test(body());T.runCard(T.RG["H|Super"]);return a&&!/玩家推薦/.test(body())});
t("平花玩家推薦：資料齊、有來源；二世谷只有安努普利，短於 200 公尺不推薦",()=>{const f=k=>T.FL.find(o=>o.k==k);return T.GT.length==8&&T.GT.every(x=>x.h>=2&&x.h<=5&&x.src.length&&x.src.every(s=>/^https?:/.test(s[2])))&&T.FL.filter(T.isRec).map(o=>o.k).sort().join()=="A|Family,A|Paradise"&&["H|Kogen","A|Junior","Z|Crystal Garden"].every(k=>f(k).no=="s"&&!T.isRec(f(k)))&&T.hrt("H|Family")==1&&/沒有平花玩家推薦過/.test(T.fInfo(f("H|Boyo")))&&/太短|不到 200 公尺/.test(T.fInfo(f("A|Junior")))&&/知恵袋/.test(T.fInfo(f("A|Family")))});
t("找平花：有玩家推薦的永遠排前面",()=>[0,1].every(d=>{const L=T.rank(P,600,d).list,i=L.findIndex(x=>!T.isRec(x.o));return i>0&&L.slice(i).every(x=>!T.isRec(x.o))}));
t("每條雪道都有平均坡度、最陡和長度，卡片和搜尋都看得到",()=>Object.keys(T.RG).length==76&&Object.values(T.RG).every(g=>{const R=T.RS[g.k];T.runCard(g);const b=body();return R.len>=30&&R.len<=6000&&R.av>=1&&R.mx>=R.av&&R.mx<=50&&b.includes(`<b>${R.av}°</b>`)&&b.includes(`<b>${R.mx}°</b>`)&&/平均坡度/.test(b)&&!/undefined|NaN|null/.test(b)&&T.IDX.find(x=>x.g==g).s.includes(R.av+"°")})&&T.RS["H|Boyo"].len==700&&Object.values(T.RS).filter(r=>r.of).length==61);
t("找教練：每個地區都有、條件有效、平花課排前面、連結都是 https",()=>{let ok=T.CO.every(c=>/^https:/.test(c.u)&&c.k.every(k=>T.RGS.some(g=>g.r.some(r=>r.k==k))));T.st.g.r="yotei";T.st.g.b="hf";const n=T.coList().length;T.coShow();const a=/找教練/.test(body())&&/平花入門班/.test(body())&&!/undefined|NaN|null/.test(body());T.st.co.l="zh";const z=T.coList();T.st.co.t=1;const g=T.coList();T.coShow();const b=body();T.st.co={l:"",b:"",t:0};reset();return ok&&n>12&&a&&z.length<n&&z.every(x=>x.c.l.includes("zh"))&&g.length>=2&&g.every(x=>x.c.g)&&/FUYU/.test(b)&&T.coList()[0].c.g==2});
t("雪道和纜車都有中文意思和日文名，搜尋得到",()=>[...Object.values(T.RG).map(g=>g.n),...D.lifts.map(l=>l.n)].every(n=>T._n(n)&&T.nSub(n))&&T.IDX.some(x=>x.q.includes("芒果沙拉"))&&/日文/.test(T.nSub("Mango Salad")));
t("各雪場地圖：23 個都開得起來，每條雪道有坡度和長度，走丟了不列二世谷電話，離開會回到二世谷",()=>{const dir=path.join(path.dirname(file),"maps");let ok=T.RM.length==23,n=0;for(const k of T.RM){let m;new Function("skiMap",fs.readFileSync(path.join(dir,k+".js"),"utf8"))(x=>m=x);ok=ok&&!!T.rR(k)&&m.runs.length>0&&m.lifts.length>0&&fs.existsSync(path.join(dir,k+".webp"));T.rSet(m);T.rPage();let b=body();m.runs.forEach((o,i)=>{n++;ok=ok&&o.len>=80&&o.len<9000&&o.av>=0&&o.mx>=o.av&&o.mx<=60&&(!o.ps||o.ps[0]>=200&&o.ps[1]>=8&&o.ps[1]<=13);T.rRun(i);b+=body()});m.lifts.forEach((o,i)=>{T.rLift(i);b+=body()});T.st.sel=null;T.st.rf=1;T.rPage();b+=body();T.st.rf=0;T.lost();const l=body();ok=ok&&/119/.test(l)&&!/0136-(22-3760|23-0104|44-2211|58-2080)/.test(l)&&!/undefined|NaN|null/.test(b+l);if(!ok){console.log("壞在",k);break}}T.liftCard(2);const back=T.RZ()===null;T.home();T.lost();const l2=/0136-22-3760/.test(body());reset();T.home();return ok&&n>350&&back&&l2});
t("找平花：10 點有選擇，晚上 9 點沒有",()=>T.rank(P,600,1).list.length>5&&T.rank(P,1260,1).list.length==0);
t("8 度以下的雪道不會被推薦，卡片寫明太平",()=>{const r=T.rank(P,600,1);T.runCard(T.RG["Z|Juicy Fruit"]);return r.list.every(x=>x.o.deg>8&&!x.o.no)&&r.why.some(([o])=>o.k=="Z|Juicy Fruit")&&/不推薦練平花/.test(body())});
t("晚上雪道都收了，不影響明天的選擇",()=>{LV.day="2026-12-28";LV.t=FD.t;st.fd=1;const n=T.rank(P,600,1).list.length;for(const o of T.FL)LV.run[o.k.split("|")[0]+o.k.split("|")[1].toLowerCase().replace(/[^a-z]/g,"")]={t:FD.t,s:"CLOSED",c:"",g:0};const m=T.rank(P,600,1).list.length;st.fd=0;const z=T.rank(P,600,0).list.length;LV.run={};LV.t=0;LV.day="";reset();return m==n&&m>5&&z==0});
t("找平花：每個選擇都回得了飯店、待得到 35 分",()=>T.rank(P,600,1).list.every(x=>x.back&&x.till-x.go.arr>=35));
t("讀不到官方狀態時，首選不靠上層纜車",()=>{const x=T.rank(P,600,0).list[0];return![...x.go.legs,...x.back.legs].some(g=>g.k=="lift"&&D.lifts[g.i].up)});
t("官方只開比羅夫山下兩條時，不會排任何停駛纜車",()=>{const d="2026-12-28";LV.day=d;LV.t=FD.t;D.lifts.forEach((l,i)=>LV.lift[i]={t:FD.t,s:i<2?"OPERATING":"OPERATION_TEMPORARILY_SUSPENDED"});const r=T.rank(P,600,0).list;const ok=r.length>0&&r.every(x=>[...x.go.legs,...x.lap.legs,...x.back.legs].every(g=>g.k!="lift"||g.i<2));LV.lift={};LV.day="";LV.t=0;return ok});
t("即時影像：每個地點都有同一區的鏡頭，一次只播一支",()=>T.IDX.every(x=>{const c=T.camsFor(x.v);T.camSheet(x.v,"");const b=body();return c.length&&(b.match(/<iframe/g)||[]).length==1&&!/undefined|NaN/.test(b)}));
t("即時影像：先挑目的地那台纜車的鏡頭",()=>T.camsFor("la:"+L("King Holiday Pair"))[0].k=="hm"&&T.camsFor("la:"+L("Dream Quad #1"))[0].k=="a"&&T.camsFor("la:"+L("Ace Family Quad"))[0].k=="hb"&&["h1","h2"].includes(T.camsFor("lb:"+L("Ace Gondola"))[0].k));
t("即時影像：總表不自動播放，離開就停",()=>{T.camSheet("all","");const a=!/<iframe/.test(body());T.camSheet("all","","a");const b=/<iframe/.test(body());T.camBack();return a&&b&&!/<iframe/.test(body())});
t("氣溫：有資料顯示山上山下，過舊標時間，沒資料不亂寫",()=>{const P=T.TP,h=()=>$("tp").innerHTML;T.tPill();const a=/讀不到/.test(h());P.a=[{c:-8.9,f:-14.8,w:4.6,g:9},{c:-13.4,f:-19,w:4.6,g:9}];P.at=FD.t-6e5;T.tPill();const b=/−9°/.test(h())&&/−13°/.test(h())&&!/前/.test(h());T.tCard();const c=/體感 −15°/.test(body())&&!/undefined|NaN/.test(body());P.at=FD.t-36e5;T.tPill();const d=/1 小時前/.test(h());P.at=FD.t-2e7;T.tPill();const e=/讀不到/.test(h());P.a=[];P.at=0;return a&&b&&c&&d&&e});
t("去哪滑：50 以上不開、43 以上上層可能停、下午才變大就只滑早上",()=>{const day0=[-1,0,1,2].map(d=>new Date(FD.t+d*864e5+324e5).toISOString().slice(0,10)),mk=f=>({t:day0.flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00")),g:day0.flatMap(()=>Array.from({length:24},(_,h)=>f(h))),s:Array(96).fill(.5)});const S=(k,f)=>T.GO.h[k]=mk(f);T.GO.h={};T.gR().forEach(r=>S(r.k,()=>60));T.GO.at=FD.t;
 const e=k=>T.gEval(T.gR().find(r=>r.k==k),1,600);const a=e("ns").s==0&&T.gDecide(1,600).alt===null;S("ns",h=>h>=12?55:20);const b=e("ns").s==1&&/滑到 12 點/.test(e("ns").why);S("ns",h=>h>=14?45:20);const c=e("ns").s==1&&/14 點起/.test(e("ns").why)&&T.gDecide(1,600).alt===null;S("ns",()=>49);const c2=e("ns").s==1;S("ns",()=>50);S("ru",()=>10);const d=T.gDecide(1,600);const g=e("ns").s==0&&d.alt.r.k=="ru";S("ns",h=>h<12?60:20);const h=/12 點後/.test(e("ns").why);S("ns",()=>10);const i=e("ns").s==2&&T.gDecide(1,600).alt===null;return a&&b&&c&&c2&&g&&h&&i});
t("去哪滑：官方說開就不聽預報，官方全停就換地方",()=>{LV.day="2026-12-28";LV.t=FD.t;const s=n=>D.lifts.forEach((l,i)=>LV.lift[i]={t:FD.t,s:i<n?"OPERATING":"OPERATION_TEMPORARILY_SUSPENDED"}),e=()=>T.gDecide(0,660);s(0);const a=e().t.s==0&&e().alt.r.k=="ru"&&/一條纜車都沒開/.test(e().t.why);s(2);const b=e().t.s==1&&/上層全停/.test(e().t.why);s(28);const c=e().t.s==2;LV.lift={};LV.day="";LV.t=0;return a&&b&&c});
t("去哪滑：太晚、範圍、沒預報都不亂寫",()=>{const r=T.gR().find(r=>r.k=="ru");const a=T.gEval(r,0,900).late;const b=T.gRank(1,600,60).every(o=>o.r.m<=60);let ok=true;for(const d of[0,1,2]){st.g.d=d;T.gShow();ok=ok&&!/undefined|NaN|null/.test(body())}T.GO.h=null;T.gShow();const c=/讀不到預報/.test(body())&&!/undefined|NaN/.test(body());reset();return a&&b&&ok&&c});
t("去哪滑：四個地區、每個出發地、三天都開得起來",()=>{const sv={...st.g},d0=[-1,0,1,2].map(d=>new Date(FD.t+d*864e5+324e5).toISOString().slice(0,10)),f=()=>({t:d0.flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00")),g:Array(96).fill(20),s:Array(96).fill(.3)});T.GO.h={};let ok=T.RGS.length>=4;for(const g of T.RGS)for(const b of g.b){Object.assign(st.g,{r:g.id,b:b[0],t:null});T.gR().forEach(r=>{T.GO.h[r.k]=f();ok=ok&&r.m>=0&&r.m<400&&(/^https:/.test(r.u)||r.k=="nv")&&r.p[0]>41&&r.p[0]<46});for(const d of[0,1,2]){st.g.d=d;T.gShow();const h=body();ok=ok&&h.includes(g.n)&&!/undefined|NaN|null/.test(h);const x=T.gDecide(d,600);ok=ok&&x.t.s==2&&!x.t.r.ex&&!x.t.r.sm}}Object.assign(st.g,sv);return ok});
t("去哪滑：代讀的官方狀態蓋過預報，過期、昨天、清晨的都不用",()=>{const sv={...st.g};Object.assign(st.g,{r:"central",b:"as",t:"km",d:0});const D="2026-12-28",put=(o,k="km")=>{T.OS.r={};T.gTake({r:{[k]:{on:0,w:0,all:6,at:D+" 10:30",got:FD.t,...o}}})},e=(n=660,d=0)=>T.gEval(T.gR().find(r=>r.k==st.g.t),d,n);
 put({on:5});const a=e().s==2&&/官方：開 5／6/.test(e().why);put({});const b=e().s==0&&T.gDecide(0,660).alt&&T.gDecide(0,660).alt.r.k!="ad";put({on:1});const c=e().s==1&&/只開 1／6/.test(e().why);put({w:4});const d=e().s==1&&/4 條待機/.test(e().why);put({got:FD.t-36e5});const f=!e().live;put({at:"2026-12-27 16:00"});const g=!e().live;put({at:D+" 07:00"});const h=!e().live;put({on:5});const i=!e(660,1).live&&!e(480).live&&!e(960).live;const h0=T.GO.h;T.GO.h=null;put({on:5});const m1=e().s==2&&e().live;put({});const m2=e().s==0;put({w:3});const m3=e().s==1;T.GO.h=h0;put({on:"<b>",all:1e9,at:{}});const j=!T.OS.r.km;T.OS.r={};Object.assign(st.g,sv);return a&&b&&c&&d&&f&&g&&h&&i&&j&&m1&&m2&&m3});
t("找粉雪：雪量分級、暖和強風會扣、關門的不當首選、沒資料不亂寫",()=>{const sv={...st.g},days=Array.from({length:7},(_,i)=>new Date(FD.t+(i-1)*864e5+324e5).toISOString().slice(0,10)),mk=(s,c,g,m=g)=>({t:days.flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00")),g:Array.from({length:168},(_,i)=>i%24>=17||i%24<9?g:m),s:Array(168).fill(s/16),c:Array(168).fill(c)}),e=(s,c=-10,g=20,m=20)=>{T.GO.h.ns=mk(s,c,g,m);return T.pEval(T.gR().find(r=>r.k=="ns"),1,600).pw};
 Object.assign(st.g,{r:"yotei",b:"hf",max:120,t:null});T.GO.h={};T.gR().forEach(r=>T.GO.h[r.k]=mk(1,-10,20));const a=e(1)==1&&e(3.1)==2&&e(7.1)==3&&e(12.1)==4&&e(20.1)==5,b=e(20.1,-1)==4&&e(20.1,1)==3&&e(20.1,-10,55)==4;
 e(2.6);T.GO.h.ru=mk(3.4,-10,20);const near=T.pBest(T.pRank(1,600)).r.k=="ns";const lf=e(8,-10,20,55)==4;e(2);T.AM.h="2026122809";T.AM.s={16217:[10,25,78]};const ns=T.gR().find(r=>r.k=="ns"),m0=T.pEval(ns,0,540),m1=T.pEval(ns,1,540);T.AM.h="2026122709";const m2=T.pEval(ns,0,540);T.AM.h="";T.AM.s={};const ms=m0.pw==3&&m0.ms==10&&m1.pw==1&&!m1.ms&&!m2.ms;e(25,-10,60,60);T.GO.h.ru=mk(8,-10,20);const L=T.pRank(1,600),c=T.pBest(L).r.k=="ru"&&L.at(-1).r.k=="ns";st.pw=1;st.pd=1;T.pShow();const d=/粉雪首選 留壽都/.test(body())&&/二世谷四區雪更多/.test(body());let ok=true;for(const g of T.RGS){st.g.r=g.id;st.g.b=g.b[0][0];T.gR().forEach(r=>{T.GO.h[r.k]=mk(9,-8,20);ok=ok&&r.jo&&(!r.j||r.j[2]<=18)});for(let i=0;i<5;i++){st.pd=i;T.pShow();ok=ok&&!/undefined|NaN|null/.test(body())}}
 T.GO.h=null;T.pShow();const f=/讀不到雪的預報/.test(body())&&!/undefined|NaN/.test(body());st.pw=0;st.pd=0;Object.assign(st.g,sv);return a&&b&&near&&lf&&ms&&c&&d&&ok&&f});
t("找粉雪：測站、氣象廳說明、沒壓雪的雪道會列出來，外來文字不會變成網頁碼",()=>{T.AM.h="2026122811";T.AM.s={16217:[4,10,78]};T.AM.o={"016000":{a:"後志",t:"2026-12-28 10:30",x:"<b>雪",got:FD.t}};LV.day="2026-12-28";LV.t=FD.t;LV.run={Vsuperstition:{t:FD.t,s:"OPEN",c:"",g:0},Hsuper:{t:FD.t,s:"CLOSED",c:"",g:0}};LV.wx={H:[{top:true,d:"<i>18",sn:195,q:"粉雪",t:FD.t-36e5}]};st.pw=1;st.pd=0;T.pShow();const b=body();T.AM.s={};T.AM.o={};LV.run={};LV.wx={};LV.day="";LV.t=0;st.pw=0;reset();return/10 cm/.test(b)&&/&lt;b&gt;雪/.test(b)&&!/<i>18/.test(b)&&/Superstition/.test(b)&&!/Super（/.test(b)});
t("去哪滑：不在營業期間就說沒營業",()=>{const r={...T.gR()[0],k:"zz",se:["2027-01-10","2027-03-31"]};return T.gEval(r,1,600).cl&&T.gEval(r,1,600).s==0});
t("上排按鈕跟著畫面切：同時只有一個亮，開卡片就都不亮",()=>{const on=()=>($("chips").innerHTML.match(/data-f="(\w+)" aria-pressed="true"/g)||[]).map(x=>x.match(/"(\w+)"/)[1]).join();const o=[];T.GO.h=null;T.gShow();o.push(on());T.pShow();o.push(on());T.mdSet("slope");T.camSheet("all","");T.tab("cam");o.push(on());T.mdSet("plan");T.liftCard(2);o.push(on());T.home();o.push(on());return o.join("|")=="go|pow|cam||"&&!/class="chip hot"/.test($("chips").innerHTML)});
t("導航：每個雪場都有 Google 地圖名稱，座標離雪場 3 公里內",()=>Object.keys(T.NAV).length==29&&T.RGS.every(g=>g.r.every(r=>r.k=="ns"||T.NAV[r.k]&&Math.hypot((T.NAV[r.k][1]-r.p[0])*111,(T.NAV[r.k][2]-r.p[1])*81)<3)));
for(const[q,w]of[["Ki hotel","木ニセコ"],["ki niseko","木ニセコ"],["木二世谷","木ニセコ"],["二世谷希爾頓","Hilton Niseko Village"],["Hiltn Niseko","Hilton Niseko Village"],["柏悅","パークハイアット ニセコHANAZONO"],["二世谷","ニセコ町"],["俱知安","倶知安駅"],["札幌車站","札幌駅"],["札幌格蘭大飯店","札幌グランドホテル"],["新千歲機場","新千歳空港"],["Rusutsu Resort Hotel","ルスツリゾートホテル"],["薄野","すすきの"]])
 t(`我的地點：沒有網路也找得到「${q}」`,()=>{const r=T.plFind(q)[0];return r&&r.n==w&&r.la>41&&r.la<46&&r.lo>139&&r.lo<146});
t("我的地點：完整地址、只打飯店兩個字、亂打，不會冒出不相干的名單",()=>["札幌市中央区南3条西4丁目12","hotel","飯店","zzqqxx","k",""].every(q=>!T.plFind(q).length));
t("我的地點：打字就有名單，不連線",()=>{const f=box.fetch;let n=0;box.fetch=()=>{n++;return Promise.reject(Error("x"))};try{T.hPage();$("hq").value="Ki hotel";T.hType();return !n&&$("hr").innerHTML.includes("木ニセコ")&&$("hr").innerHTML.includes('data-a="hs"')}finally{box.fetch=f}});
t("我的地點：座標、Google 網址讀得懂，亂貼的不收",()=>{const e=(q,a,b)=>{const p=T.hPar(q);return p&&p[0]==a&&p[1]==b};return e("43.0568, 141.3522",43.0568,141.3522)&&e("https://www.google.com/maps/place/x/@43.05,141.35,17z",43.05,141.35)&&e("https://www.google.com/maps/place/x/@1.5,2.5,17z/data=!3d43.1!4d141.2",43.1,141.2)&&!T.hPar("札幌市中央区南3条西4丁目12-1")&&!T.hPar("999.1,141.2")&&T.hNorm("日本、〒060-0063 札幌市中央區南３條西4丁目12")=="札幌市中央区南3条西4丁目12"});
t("雪票：每個雪場都有，價錢合理，線上不比現場貴，連結都是 https",()=>{const K=new Set(T.RGS.flatMap(g=>g.r.map(r=>r.k)));return[...K].every(k=>T.TKK[k])&&T.TK.every(x=>[x.u,x.b].every(u=>!u||/^https:/.test(u))&&x.s.every((s,i)=>(!s[1]||s[0]<s[1])&&(!i||x.s[i-1][1]<s[0])&&(!s[2]||s[2]>=1000&&s[2]<20000)&&s[3]<=s[2]&&s[4]<=s[2]+5e3&&(!s[5]||!s[2]||s[5][1]<=s[2]&&s[5][2]<=s[5][1]))&&(!x.ar||x.ar.every(a=>a[2].length==x.s.length)))});
t("雪票：依日期換價錢，單區票也跟著換",()=>{const T0=FD.t,x=T.TKK.ns,p=()=>T.tkS(x)[2];const a=p()==13500&&/線上 ¥12,800/.test(T.tkLine("ns"));FD.t=Date.parse("2027-03-02T02:00:00Z");const b=p()==12600;T.tkCard("ns");const c=/¥7,500/.test(body())&&/安努普利/.test(body());FD.t=Date.parse("2027-04-06T02:00:00Z");T.tkCard("ns");const d=/¥5,600/.test(body())&&!/¥10,200/.test(body());FD.t=Date.parse("2027-06-01T02:00:00Z");const e=T.tkI(x)==-1&&T.tkLine("ns")=="票價看官網";T.tkCard("ns");const g=!/undefined|NaN|null/.test(body());FD.t=T0;return a&&b&&c&&d&&e&&g});
t("雪票：清單和每張卡都開得起來，沒合作就不出現優惠",()=>{let ok=true;for(const g of T.RGS){Object.assign(st.g,{r:g.id,b:g.b[0][0]});T.tkShow();ok=ok&&!/undefined|NaN|null|app 優惠/.test(body())&&/現場買/.test(body())}for(const x of T.TK){T.tkCard(x.k);ok=ok&&!/undefined|NaN|null|app 優惠/.test(body())}T.DEAL.ru={u:"https://example.com/",t:"測試"};T.tkCard("ru");ok=ok&&/app 優惠購票/.test(body());delete T.DEAL.ru;Object.assign(st.g,{r:"yotei",b:"hf"});T.home();return ok});
const plDays=(d0,n)=>Array.from({length:n},(_,i)=>new Date(FD.t+(i+d0)*864e5+324e5).toISOString().slice(0,10)),plFc=()=>{const D7=plDays(-1,7),f=()=>({t:D7.flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00")),g:Array(168).fill(20),s:Array(168).fill(.6),c:Array(168).fill(-9),cc:Array(168).fill(80),rn:Array(168).fill(0)});T.GO.h={};T.RGS.forEach(g=>g.r.forEach(r=>T.GO.h[r.k]=f()))};
t("行程表：二世谷排接駁車和最晚離開，其他雪場排車程，超過預報就直說",()=>{plFc();const P=T.PL(),d=plDays(0,20);P.length=0;P.push({o:d[1],k:"ns",a:"A",t:510,n:""},{o:d[2],k:"ru",a:"A",t:510,n:"10:00 上課<b>"},{o:d[12],k:"ki",a:"A",t:510,n:""});const r=P.map(T.plRow);T.plShow();const b=body();T.plShot();const s=$("shot").innerHTML;const fd=st.fd;return r[0].bus&&/接駁車/.test(r[0].go[1])&&/最晚 \d+:\d\d 離開/.test(r[0].back)&&/約 9:25 到/.test(r[1].go[0])&&!r[2].f&&/還沒有預報/.test(s)&&(s.match(/<tr>/g)||[]).length==4&&!/上課<b>/.test(s+b)&&!/undefined|NaN|null/.test(b+s)&&!fd});
t("行程表：過去的日子不顯示，加一天不會撞日期，改完會排序，亂填不收",()=>{const P=T.PL(),d=plDays(-3,20);P.length=0;P.push({o:d[0],k:"ns",a:"A",t:510,n:""});const a=T.plUp().length==0;T.plAct("ya");T.plAct("ya");const b=T.plUp().length==2&&new Set(P.map(x=>x.o)).size==3;const i=P.length-1;T.plSet(i,"k","zzz");T.plSet(i,"a","Q");T.plSet(i,"t","");const c=P[i].k=="ns"&&P[i].a=="A"&&P[i].t==510;T.plSet(i,"a","Z");T.plSet(i,"t","07:45");return a&&b&&c&&P[i].a=="Z"&&P[i].t==465});
t("停車場：盤溪標混雜和有位子，昨天的不當即時，明天不顯示，外來文字不變網頁碼",()=>{T.home();const n=FD.t-6e5;T.PK.r={ba:[{n:"<i>P1",s:"CONGESTION",t:n},{n:"P4",s:"AVAILABLE",t:n},{n:"P5",s:"FULL",t:FD.t-864e5}]};st.pw=1;st.pd=0;const a=T.pkHtml("ba");st.pd=1;const b=T.pkHtml("ba");st.pd=0;const c=T.pkHtml("ns");T.PK.r={};st.pw=0;return /混雜/.test(a)&&/有位子/.test(a)&&!/滿了/.test(a)&&!/<i>P1/.test(a)&&b==""&&/niseko\.co\.jp\/live/.test(c)&&T.pkHtml("on")==""});
t("匿名統計：沒設定就不送，送的內容沒有住處、地址、行程，關掉就停",()=>{const F=box.fetch,o=box.navigator.onLine,S=[],LS={};const g=box.localStorage.getItem,p=box.localStorage.setItem,rm=box.localStorage.removeItem;box.fetch=(u,q)=>{S.push([u,q.body]);return Promise.resolve({})};box.navigator.onLine=true;box.crypto={randomUUID:()=>"id-1"};box.localStorage.getItem=k=>LS[k]??null;box.localStorage.setItem=(k,v)=>LS[k]=v;box.localStorage.removeItem=k=>{delete LS[k]};const k0=T.PH.k;T.PH.k="";const a=T.track("open")===false&&S.length==0&&T.phNote()=="";T.PH.k="phc_test";const L0=box.location;box.location={hostname:"example.github.io",search:""};const fork=T.track("open")===false&&S.length==0;box.location={hostname:"marcourageous.github.io",search:"?from=Line-1"};T.PL().push({o:"2026-12-30",k:"ru",a:"A",t:510,n:"秘密"});T.track("feature","pow");T.track("feature","<x>");const j=S[0]?JSON.parse(S[0][1]):{};const b=S.length==1&&j.properties.feature=="pow"&&j.distinct_id=="id-1"&&j.properties.$process_person_profile===false&&Object.keys(j.properties).sort().join()=="$geoip_disable,$ip,$process_person_profile,app,feature,from,installed,lang,region"&&j.properties.from=="line-1"&&/^\d+\.\d+/.test(j.properties.app)&&!/秘密|42\.8/.test(S[0][1]);T.phAct();const c=T.track("open")===false&&!LS.nskId;T.phAct();const n9=S.length,rs=T.track("resort","te")===true&&JSON.parse(S.at(-1)[1]).properties.resort=="te"&&T.track("resort","<x>")===false&&S.length==n9+1;box.location=L0;T.PH.k=k0;T.PL().length=0;box.fetch=F;box.navigator.onLine=o;box.localStorage.getItem=g;box.localStorage.setItem=p;box.localStorage.removeItem=rm;T.home();return a&&b&&c&&fork&&rs});
t("各雪場周邊：23 個都有大底圖、道路，圖比雪道範圍大，設施卡開得起來，縮到最小也不會露出空白",()=>{let ok=true,po=0;for(const k of T.RM){let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps",k+".js"),"utf8"))(x=>m=x);const b=m.b,B=m.B;ok=ok&&B[0]<b[0]&&B[1]<b[1]&&B[2]>b[2]&&B[3]>b[3]&&m.rd.length>10&&/^UklGR/.test(m.bi);T.rSet(m);T.rPage();for(let i=0;i<30;i++)T.zoomAt(200,300,.7);for(const[x,y]of[[-1e6,-1e6],[1e6,1e6]]){Object.assign(T.V(),{x,y});T.clamp();const V=T.V(),h=390/V.s,v=760/V.s;ok=ok&&V.x-h>B[0]-h&&V.x+h<B[2]+h&&V.y-v>B[1]-v&&V.y+v<B[3]+v&&h<=B[2]-B[0]+1&&v<=B[3]-B[1]+1}T.rPaint();m.po.forEach((o,i)=>{po++;T.rPoi(i);ok=ok&&!/undefined|NaN|null/.test(body())&&/maps\/dir/.test(body())})}T.rOut();T.home();return ok&&po>150});
const map=$("map"),ev=(ty,x,y,ts,id=1)=>map.fire(ty,{pointerId:id,clientX:x,clientY:y,timeStamp:ts,type:ty});
// v1.8.1 複驗：隔離時鐘、儲存與 API，直接跑建置成品，避免測試互相餵資料。
async function reviewTests(){
 const run=(store={})=>{
  const el={},env={...box,document:{...doc,getElementById:k=>el[k]??=mk(k)},localStorage:{...box.localStorage,getItem:k=>store[k]??null}};
  env.window=env;vm.createContext(env);vm.runInContext(js,env);
  return {app:env.__t,el,env,html:()=>el.body.innerHTML};
 };
 const {app:a,el,env,html}=run(),today="2026-12-28",ns=a.gR().find(r=>r.k=="ns"),decide=()=>a.gEval(ns,0,660);
 const times=plDays(-1,7).flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00"));
 const fc=(g=20,s=.5)=>({t:times,g:times.map(()=>g),s:times.map(()=>s),c:times.map(()=>-8)});
 const forecast=()=>a.GO.h=Object.fromEntries(a.gR().map(r=>[r.k,fc()]));
 forecast();
 t("更多功能展開時，求援鍵仍可直接按",()=>{
  const source=fs.readFileSync(file,"utf8");
  const rule=source.match(/body:has\(#more\[open\]\) \.lost\{([^}]+)\}/);
  return rule&&rule[1].includes("z-index:5")&&rule[1].includes("bottom:auto")&&rule[1].includes("top:");
 });
 t("首頁：第一次讀官網還沒回來時寫讀取中，讀不到才寫沒有即時狀態",()=>{
  const run=x=>vm.runInContext(x,box),nav=box.navigator,ok=run("pollLifts.ok");
  try{box.navigator={onLine:true};run("pollLifts.ok=undefined");const wait=run("statusSummary()");run("pollLifts.ok=false");const fail=run("statusSummary()");
   return wait.includes("讀取中")&&!wait.includes("沒有即時狀態")&&fail.includes("沒有即時狀態")&&!fail.includes("讀取中")
  }finally{box.navigator=nav;box.__ok=ok;run("pollLifts.ok=__ok")}
 });
 t("手機首頁：各種手機寬度都寫出四個雪場的名字，不被右邊按鈕蓋住，Welcome Center 放大才寫名字",()=>{
  const run=x=>vm.runInContext(x,box),w0=box.innerWidth;
  try{return [320,360,375,390,412,430].every(w=>{box.innerWidth=w;run("size();st.route=null;st.sel=null;fit(ALL,{now:1,r:0,m:6,up:1});paint()");
   const h=run('hits.filter(h=>h.t==="resort").map(h=>h.k+":"+(h.x+h.w))');return new Set(h.map(x=>x[0])).size===4&&h.every(x=>+x.slice(2)<=w-46)&&run('!D.poi.find(p=>p.id==="wcenter")._l')})
  }finally{box.innerWidth=w0;run("size()")}
 });
 t("首頁依日本時間跨年，狀態和官網入口在收合區",()=>{
  try{FD.t=Date.parse("2026-12-31T15:03:00Z");a.home();const h=html().split("</section>")[0];
   return h.includes("2027-01-01")&&h.includes("00:03")&&h.includes("JST")&&h.includes("niseko-lift-status/")&&h.includes("沒有即時狀態")&&!h.includes("現在開")
  }finally{FD.t=NOW}
 });
 t("兩個情境各有兩個主功能和更多，合起來保留全部十五個入口、不重複",()=>{
  const all=[];for(const m of ["plan","slope"]){a.mdSet(m);a.chips();const h=el.chips.innerHTML,b=[...h.matchAll(/data-f="(\w+)"/g)].map(m=>m[1]);if(!h.includes("<details")||h.split("<details")[0].match(/data-f=/g)?.length!==2||b.length>8)return false;all.push(...b)}
  a.mdSet("plan");return "bus cam coach flat food go maps new plan pow rest tick up wb wc"===all.sort().join(" ");
 });
 t("精度或時間不可信時不顯示座標",()=>[0,NOW+60000,Infinity].every(at=>a.fixText({lat:42,lon:141,acc:8,at})==="尚未定位")&&a.fixText({lat:42,lon:141,acc:-1,at:NOW})==="尚未定位");
 t("求援不自動定位，舊 GPS 顯示取得時間與精度，手動標記清楚區分",()=>{
  try{
   a.lost();const none=html().includes("尚未定位");
   a.st.me={lat:42.88,lon:140.67,acc:24.5,at:NOW-3600000};a.lost();
   const gps=html().includes("42.88000, 140.67000")&&html().includes("10:00")&&html().includes("25 m")&&html().includes("上次定位");
   a.st.pin={x:0,y:0};a.lost();return none&&gps&&html().includes("手動標記")&&!html().includes("42.88000")&&!html().includes("±");
  }finally{a.st.me=a.st.pin=null}
 });
 t("求援定位失敗時，電話和求救步驟留在畫面",()=>{
  a.lost();a.sosLocate();
  return html().includes('href="tel:119"')&&html().includes('href="tel:110"')&&html().includes("不要鑽繩子");
 });
 t("求援定位連點只發一次，失敗可重試，成功不存座標",()=>{
  const z=run(),requests=[];let writes=0;
  z.env.navigator={geolocation:{getCurrentPosition:(ok,fail)=>requests.push({ok,fail})}};
  z.env.localStorage.setItem=()=>writes++;
  z.app.lost();z.app.sosLocate();z.app.sosLocate();
  if(requests.length!==1)return false;
  requests[0].fail({code:1});z.app.sosLocate();
  if(requests.length!==2)return false;
  requests[1].ok({coords:{latitude:42.88,longitude:140.67,accuracy:8},timestamp:NOW});
  return !writes&&z.el.fix.innerHTML.includes("42.88000")&&!z.el.fixMsg.textContent&&z.html().includes('tel:119');
 });
 t("地圖定位較晚成功或失敗皆不能取代求援卡",()=>{
  const z=run();let done,fail;
  z.env.navigator={geolocation:{watchPosition:(ok,no)=>{done=ok;fail=no;return 1},clearWatch:noop}};
  z.el.bGps.onclick();z.app.lost();
  done({coords:{latitude:42.88,longitude:140.67,accuracy:8},timestamp:NOW});
  if(!z.html().includes("tel:119"))return false;
  fail({code:1});return z.html().includes("tel:119")&&z.html().includes("tel:110");
 });
 t("走丟了：四區顯示與撥號皆為 Niseko Rules 緊急聯絡電話",()=>{
  a.lost();return ["0136-22-3760","0136-23-0104","0136-44-2211","0136-58-2080","119","110"].every(n=>html().includes('href="tel:'+n.replace(/-/g,"")+'"')&&html().includes(">"+n+"<"));
 });
 t("走丟了：不指示迷途者跟著燈光或纜車走",()=>{a.lost();return !html().includes("往有燈")&&html().includes("119")});
 t("開賣日之前與空窗不套下一段的單區價，日本午夜才換價",()=>{
  try{FD.t=Date.parse("2026-12-23T14:59Z");a.tkCard("ns");
   const before=a.tkI(a.TKK.ns)==-1&&!html().includes("¥7,800");FD.t+=60000;
   const gap={s:[["2026-12-01","2026-12-20"],["2026-12-25",null]]};
   const start=a.tkI(a.TKK.ns)==0&&a.tkI(gap)==-1;
   FD.t=Date.parse("2027-02-28T14:59Z");const winter=a.tkI(a.TKK.ns)==0;FD.t+=60000;
   return before&&start&&winter&&a.tkI(a.TKK.ns)==1;
  }finally{FD.t=NOW}
 });
 t("20:00 前往安努普利：不得排出比去程抵達更早的末班回程",()=>{
  const p={o:plDays(1,1)[0],a:"A",k:"ns",t:1200,n:""};a.PL().push(p);a.plShow();a.plShot();
  return [html(),el.shot.innerHTML].every(s=>!/最晚 19:55 離開/.test(s)&&/這個時間到不了|沒有回程/.test(s));
 });
 t("跨午夜開車：到達日和時刻不能顯示成 24 點以後",()=>{
  const x=a.plRow({o:"2026-12-31",k:"ru",a:"A",t:1430,n:""});return /1\/1.*0:45/.test(x.go[0]);
 });
 t("收班後不可從山上安排滑行下山",()=>!a.solve("poi:nest","poi:park",1260,o2));
 t("晚間新開路線不會悄悄倒退到今天 8:30",()=>{
  try{FD.t=Date.parse("2026-12-28T12:30Z");a.openRoute("poi:park","poi:parahut");return a.st.rq.t===1290&&!a.st.route}finally{FD.t=NOW}
 });
 t("只走綠線、避開黑線不能自動放寬，仍可手動選都可以",()=>{
  const route=(b,max)=>a.best("poi:park",b,540,{mode:"ski",max});
  return !route("lb:7",1)&&!route("poi:parahut",2)&&route("poi:parahut",3)?.legs.some(g=>g.l==3);
 });
 t("20:00 的路線切回程，不預填 18:00",()=>{
  a.st.rq={a:"poi:park",b:"la:21",t:1200,mode:"any",max:2};a.runRoute();return a.st.rq.bt>=1200;
 });
 t("昨日儲存的舊風雪預報今天離線不可推薦",()=>{
  const h=Object.fromEntries(a.gR().map(r=>[r.k,{...fc(),at:NOW-864e5}]));
  const b=run({nskG:JSON.stringify({a:{yotei:NOW-864e5},h})}),o=b.app.pEval(ns,0,660);
  return o.s===-1&&!o.pw&&!b.app.pBest(b.app.pRank(0,660));
 });
 t("停車場：缺時間、未來或超過 45 分鐘不算即時",()=>{
  a.PK.r.ba=[NaN,NOW+3600000,NOW-3600000,NOW].map((t,i)=>({t,n:"park-"+i,s:"AVAILABLE"}));
  const h=a.pkHtml("ba");return !/park-[012]/.test(h)&&/park-3/.test(h);
 });
 t("代讀：官網今天的公告就採用，不限 45 分鐘；昨天、空白、未來時間不用",()=>{
  const r={k:"km"},ok=at=>{a.OS.r={};a.gTake({r:{km:{on:4,all:6,at,got:NOW}}});return !!a.gOs(r,0,660)};
  return ok(today+" 07:13")&&ok(today+" 09:24")&&ok(today+" 10:30")&&!ok("")&&!ok(today+" 11:01")&&!ok("2026-12-27 16:00");
 });
 t("Kiroro 即時看板：多數纜車多日未變動仍採用，整個月沒人動過才不用",()=>{
  const r={k:"ki"},ok=at=>{a.OS.r={};a.gTake({r:{ki:{on:9,all:9,at,y:1,got:NOW}}});return !!a.gOs(r,0,660)};
  return ok("2026-12-14 08:47")&&!ok("2026-11-20 08:00");
 });
 t("陣風 49.9 仍低於 50，達標才停",()=>{
  a.GO.h.ns=fc(49.9);const x=decide();a.GO.h.ns=fc(50);return x.s==1&&decide().s==0;
 });
 t("跨雪場平花：沒有風和官方資料，不能有首選",()=>{
  a.GO.h=null;a.fxShow();return !html().includes("平花首選")&&html().includes("讀不到預報");
 });
 t("在 Moiwa 地圖，平花與粉雪不因預設比羅夫 0 分鐘推回二世谷",()=>{
  let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","mo.js"),"utf8"))(x=>m=x);
  a.rSet(m);a.ctx();forecast();a.GO.h.mo=fc(15,2);a.fxShow();const flat=html();a.pShow();const pow=html(),local=a.gR();a.lost();const safe=!html().includes("往有燈");a.rOut();
  // 相鄰的安努普利有玩家推薦，可能仍然勝出。驗證起點與車程，不硬排除它。
  return safe&&local.find(r=>r.k=="mo").m===0&&local.find(r=>r.k=="ns").m>0&&
   /平花首選/.test(flat)&&!/粉雪首選 二世谷/.test(pow)&&/粉雪首選/.test(pow)&&a.gR().find(r=>r.k=="ns").m===0;
 });
 t("禁區中的手動定位不能接回一般路線，提示勿進",()=>{
  try{a.st.pin={x:-120,y:130};a.whereCard(a.st.pin);return !a.meEdges().length&&html().includes("禁止進入")}finally{a.st.pin=null}
 });
 t("日本清晨不可把剛下載的快取稱作已避開停駛",()=>{
  try{FD.t=Date.parse("2026-12-27T21:10Z");Object.assign(a.LV,{day:today,t:FD.t});a.openRoute("poi:park","poi:parahut");return !html().includes("已照官方")}finally{FD.t=NOW;a.LV.t=0}
 });
 t("代讀顯示開放也不能蓋過 50 km/h 門檻：照實說有開，但不推薦",()=>{
  a.GO.h.mo=fc(50);a.gTake({r:{mo:{on:3,all:3,got:NOW,at:today+" 10:55"}}});
  const o=a.gEval(a.gR().find(r=>r.k=="mo"),0,660);return o.s===0&&o.gusty&&o.why.includes("官方：開 3／3")&&!o.why.includes("多半不開");
 });
 t("二世谷平花亦避開陣風達 50 km/h 的時段",()=>{
  try{a.LV.fc={at:NOW,time:times,wind_gusts_10m:times.map(()=>14),visibility:[],snowfall:[],temperature_2m:[]};
   return !a.rank("poi:park",600,0).list.length}finally{a.LV.fc=null}
 });
 t("跨區選段排除太平的路段，並保留剛好 200 公尺",()=>{
  const m={k:"mo",lifts:[],runs:[8,9].map(deg=>({n:"test",ps:[200,deg],g:[0,1,3,4]})),b:[0,0,20,20]};
  a.rSet(m);a.rOut();return !m.runs[0].ps&&!!m.runs[1].ps;
 });
 t("氣象欄位只顯示純文字",()=>{
  a.LV.wx={H:[{c:"<i>bad",sn:"<i>bad",d:"<i>bad",t:NOW}]};a.camSheet("la:2","");return html().includes("&lt;i&gt;bad")&&!html().includes("<i>bad");
 });
 t("手機儲存的住處名稱只能當文字",()=>{
  const b=run({nskGo:JSON.stringify({r:"me",b:"me"}),nskH:JSON.stringify({la:43,lo:141,n:"<i>bad",t:{ru:30}})});
  b.app.gShow();return !b.html().includes("<i>bad");
 });
 t("清除地點同時清除含住處座標的路線，保留一般道路",()=>{
  const b=run({nskRd:JSON.stringify({"_h43.000,141.000~ru":{g:"abc"},ru_privateTest:{g:"xyz"}})});
  b.app.hAct("hx");return !Object.keys(b.app.RD).some(k=>k.includes("_h43."))&&b.app.RD.ru_privateTest.g=="xyz";
 });
 t("沒設定匿名統計時，連線中開啟也不送事件",()=>{
  const old=env.fetch,configured=a.PH.k;a.PH.k="";let calls=0;env.fetch=async()=>{calls++};env.navigator={onLine:true};env.crypto={randomUUID:()=>"local"};
  try{return !a.PH.k&&!a.track("open")&&!a.track("feature","plan")&&!calls}finally{a.PH.k=configured;env.fetch=old;env.navigator=box.navigator}
 });
 const live=async(time,slopes=true)=>{
  env.fetch=async url=>({ok:true,json:async()=>{
   if(url.includes("facilityType=lift"))return {results:[250,257,248,251,252,255,256,258,259,2767,1312,1313,1314,1321,1322,1323,1324,1325,1326,1327,1328,1315,1316,1317,1318,1319,1320].map(id=>({id,status:"OPERATING",updateDate:time}))};
   if(url.includes("facilityType=slope")){
    if(!slopes)throw Error("offline");
    return {results:[{name:"Superstition",status:"OPEN",groomed:"なし",updateDate:time}]};
   }
   return {results:[]};
  }});
  await a.live(true);
 };
  const scope=code=>vm.runInContext(code,env);
  let count=0,top="OPERATING";
  env.fetch=async url=>{count++;if(!url.includes("lang=ja")||url.includes("skiareaId=390"))throw Error("one board offline");
   return {ok:true,json:async()=>({results:[{id:1314,status:top,updateDate:new Date(FD.t).toISOString(),start_time:"08:40",end_time:"15:15"}]})}};
  await Promise.all([scope("pollLifts(true)"),scope("pollLifts(true)")]);
  t("花園第3獨立讀取，比羅夫離線不影響花園，重複更新合併",()=>count===4&&scope('jUpper("H").unknown===5&&jUpper("Z").on===1&&jTop("Z").includes("#3")'));
  top="TODAY_CLOSED";await scope("pollLifts(true)");
  t("上層即時由開轉停，卡片路線與地圖一起改；失效顯示未確認",()=>scope('(()=>{const l=D.lifts[7];if(!off(l,7)||mapLift(l,7,jToday())!==0||!liftState(l,7).includes(LST.TODAY_CLOSED))return false;JBOARD.Z.at-=91000;return jUpper("Z").unknown===2&&mapLift(l,7,jToday())===-1})()'));
  // The reload button must say what it did, whatever the outcome.
  await (async()=>{
   const nav=env.navigator,down=new Set();let status="OPERATING";
   env.navigator={onLine:true};
   env.fetch=async url=>{if([...down].some(id=>url.includes("skiareaId="+id)))throw Error("offline");
    const id={390:251,379:1314,394:1321,393:1315}[+url.match(/skiareaId=(\d+)/)[1]];
    return {ok:true,json:async()=>({results:[{id,status:id===1314?status:"OPERATING",updateDate:new Date(FD.t-3*864e5).toISOString(),start_time:"08:40",end_time:"15:15"}]})}};
   const press=async()=>{const p=scope("jReload()"),during=scope("jPanel(0)");await p;return {during,after:scope("jPanel(0)")}};
   const text=h=>h.replace(/<[^>]+>/g," ");
   scope("for(const k of Object.keys(JBOARD))delete JBOARD[k]");
   let r=await press();
   t("重新整理：按下立刻轉動並寫讀取中，讀完寫已更新和幾點幾分幾秒",()=>r.during.includes('class="jreload on"')&&text(r.during).includes("讀取中")&&!r.after.includes("jreload on")&&/已更新 \d\d:\d\d:\d\d/.test(text(r.after)));
   r=await press();t("重新整理：官網沒變就說狀態沒變",()=>text(r.after).includes("狀態沒變"));
   status="OPERATION_TEMPORARILY_SUSPENDED";r=await press();
   t("重新整理：官網有變就說幾條有變，並換成新狀態",()=>text(r.after).includes("1 條狀態有變")&&scope('jPublished(D.lifts[7],7,jToday()).s')===status);
   down.add(379);r=await press();
   t("重新整理：花園讀不到就點名花園，剛讀到的狀態不清掉",()=>text(r.after).includes("花園")&&text(r.after).includes("讀不到官網")&&!text(r.after).includes("已更新")&&scope('jPublished(D.lifts[7],7,jToday()).s')===status);
   FD.t+=91000;t("重新整理：讀不到超過 90 秒，舊狀態仍會失效",()=>scope('jPublished(D.lifts[7],7,jToday()).known')===false);FD.t-=91000;
   down.clear();await scope("pollLifts(true)");t("重新整理：之後自動讀到了，錯誤訊息自己消失",()=>!text(scope("jPanel(0)")).includes("讀不到官網"));
   env.navigator={onLine:false};r=await press();t("重新整理：沒網路就直說還沒更新",()=>text(r.after).includes("沒有網路"));
   env.navigator={onLine:true};let n=0;const f=env.fetch;env.fetch=u=>{if(u.includes("yukiyama"))n++;return f(u)};await Promise.all([scope("jReload()"),scope("jReload()"),scope("jReload()")]);
   t("重新整理：連按只讀一次",()=>n===4);
   n=0;FD.t+=30000;await scope("pollLifts()");t("重新整理後，下一分鐘的自動更新不會被跳過",()=>n===4);FD.t-=30000;
   // Planning at home reads GitHub's copy. On the slopes the phone asks the resort's own board.
  {const u0=env.fetch,T0=FD.t,ids={390:251,379:1314,394:1321,393:1315};let age=4,raw=0,own=0;
   const file=()=>"skiStatus("+JSON.stringify({r:{},ns:Object.fromEntries(Object.entries(ids).map(([a,id])=>["lift/"+a,{t:FD.t-age*6e4,L:[{id,name:"x",status:"OPERATING",updateDate:new Date(T0-864e5).toISOString(),start_time:"08:40",end_time:"15:15"}]}]))})+");\n";
   env.fetch=async u=>{if(u.includes("raw.githubusercontent")){raw++;const f=file();return{ok:true,text:async()=>f}}if(u.includes("yukiyama"))own++;return u0(u)};
   const fresh=(h="")=>{scope('for(const k of Object.keys(JBOARD))delete JBOARD[k];LV.lift={};SH.d={};SH.l=0;pollLifts.last=0;st.route=null;st.tab=""');raw=own=0};
   const known=()=>scope('jPublished(D.lifts[7],7,jToday()).known'),sec=()=>scope("jSec()"),hms=t=>new Date(t+324e5).toISOString().slice(11,19);
   scope('mdSet("plan")');fresh();await scope("pollLifts()");
   const a1=raw===1&&own===0&&known()&&sec()===hms(FD.t-24e4);
   t("出門前：四區纜車一次讀共用檔，不打擾官方看板，時間寫 GitHub 讀到的時間",()=>a1||(console.log(raw,own,known(),sec()),false));
   FD.t+=10*6e4;const a2=known();FD.t+=2*6e4;const a3=known();FD.t=T0;
   t("共用檔的狀態 15 分鐘內才算，超過就寫未確認",()=>a2&&!a3);
   fresh();age=13;await scope("pollLifts()");const a4=own===4&&known()&&sec()===hms(FD.t);age=4;
   t("共用檔太舊（代讀停了），手機自己去問官方看板",()=>a4);
   fresh();await scope("pollLifts()");own=0;await scope("pollLifts(true)");const a5=own===4&&sec()===hms(FD.t);
   t("按重新整理：直接問官方看板",()=>a5);
   own=0;scope("pollLifts.last=0;SH.d={};SH.l=0");await scope("pollLifts()");const a6=sec()===hms(FD.t);
   FD.t+=12e4;const a7=known();FD.t=T0;
   t("較舊的共用檔不會蓋掉剛讀到的，也不會中途變成未確認",()=>a6&&own===0&&a7);
   for(const[n,on]of[["在雪場",'MD="slope"'],["開著路線",'st.route={legs:[]}'],["看纜車・雪道頁",'st.tab="maps"']]){fresh();scope(on);await scope("pollLifts()");const ok=own===4&&raw===0;FD.t+=91000;const gone=!known();FD.t=T0;scope('MD="plan";st.route=null;st.tab=""');t(n+"：直接問官方看板，90 秒沒讀到就失效",()=>ok&&gone)}
   FD.t=Date.parse(new Date(T0+324e5).toISOString().slice(0,10)+"T22:30:00+09:00");fresh();await scope("pollLifts()");const n1=own;FD.t+=3e5;await scope("pollLifts()");const n2=own;FD.t=T0;
   t("晚上 10 點後：沒有纜車在動，10 分鐘才問一次",()=>n1===4&&n2===4);
   env.fetch=u0;FD.t=T0;scope("pollLifts.last=0")}
  scope("JY.msg=null;JY.load=0;for(const k of Object.keys(JBOARD))delete JBOARD[k];LV.lift={}");env.navigator=nav;
  })();
  forecast();await live("2026-12-27T04:00:00Z");a.home();
 t("狀態是昨天改的、看板是剛讀的：照官網說有開；未壓雪清單仍要今天的資料",()=>decide().live&&html().includes("現在開")&&!a.pwRuns().length);
 await live("2026-12-28T01:58:00Z");
 t("官方回傳未知狀態，不宣稱停駛，也不靠好天氣推薦",()=>{
  const x=a.LV.lift[0],s=x.s;
  try{x.s="NEW_STATUS";a.home();const o=decide();a.liftCard(0);return o.s<0&&!o.live&&!html().includes("官方：沒開")&&html().includes("沒有即時狀態")&&a.liveOff(a.D.lifts[0],0)}finally{x.s=s}
 });
 t("其他雪場回傳未知狀態，不沿用舊的開放數或靠風推薦",()=>{
  const r={...ns,k:"ki"},old=a.OS.r,prev=a.GO.h.ki;
  try{a.OS.r={};a.GO.h.ki=fc();
   a.gTake({r:{ki:{on:3,all:4,at:today+" 10:53",got:NOW-60000}}});
   a.gTake({r:{ki:{invalid:true,got:NOW}}});
   const x=a.gEval(r,0,660);return x.s<0&&!x.live&&a.gEval(r,1,660).s===2;
  }finally{a.OS.r=old;a.GO.h.ki=prev}
 });
 const lift=(L,x={})=>{a.OS.r={};a.gTake({r:{te:{on:1,w:0,all:3,at:today+" 10:35",got:NOW,L,...x}}})};
 t("單條纜車：開門前準備中、時間內運行、過了收班；停駛不受時間影響",()=>{
  const s=(v,n)=>a.gLift(v,n);
  return s(["A","R","9:00","15:15",""],520)==="STANDBY"&&s(["A","R","9:00","15:15",""],540)==="OPERATING"&&s(["A","R","9:00","15:15",""],915)==="TODAY_CLOSED"&&
   s(["A","D","9:00","15:15",""],700)==="OPERATION_SLOWED"&&s(["A","T","9:00","15:15","w"],520)==="OPERATION_TEMPORARILY_SUSPENDED"&&s(["A","X","9:00","15:15",""],700)==="SUSPENDED"&&
   s(["A","R","","",""],700)==="OPERATING"&&s(["A","R","","",""],1140)===null;
 });
 t("日場夜滑：平日週末、假日、年末特別時間、公休日照官網",()=>{
  const p=a.hPlan,eq=(x,d,n)=>x&&x.d===d&&x.n===n;
  return eq(p("te","2026-12-30"),"16:00","19:40")&&eq(p("te","2027-04-10"),"16:00","")&&p("ba","2026-12-31").n===""&&p("ba","2026-12-31").d==="15:00"&&eq(p("ba","2027-01-02"),"16:00","20:50")&&
   p("on","2026-12-31").n==="18:45"&&p("fu","2027-01-05").n==="18:00"&&p("fu","2027-01-09").n==="19:30"&&p("fu","2027-01-11").n==="19:30"&&p("fu","2027-01-02").n==="19:30"&&
   p("ny","2027-01-07").n==="20:30"&&p("ny","2027-01-06").n===""&&p("nn","2026-12-31").n===""&&p("nn","2027-01-03").n==="20:30"&&
   p("as","2026-12-31").off===1&&p("as","2027-01-05").n==="20:45"&&p("as","2027-01-13").n==="20:45"&&p("tg","2027-03-02").off===1&&!p("tg","2027-03-22").off&&p("nv","2027-01-05")===null&&
   p("ns","2026-12-30").n==="20:00"&&p("ns","2027-04-01").n==="";
 });
 t("日場夜滑：今天照官網逐條時間，夜場纜車全停就不寫夜滑，連絡用纜車不算",()=>{
  const put=(k,L)=>{a.OS.r={};a.gTake({r:{[k]:{on:1,w:0,all:1,at:today+" 10:35",got:NOW,L}}});return a.hHours(k,0)};
  try{
   const x=put("te",[["A","R","9:00","15:30",""],["B","R","9:00","16:30",""],["N","R","9:00","20:10",""],["スノーエスカレーター","R","9:00","21:30",""]]);
   const y=put("te",[["A","R","9:00","16:00",""],["N","X","9:00","19:40",""]]);
   const z=put("te",[["A","R","9:00","16:00",""]]);
   const r=put("ru",[["イースト第2ペアリフト","R","9:00","16:00",""],["タワーペアリフト","R","8:50","16:30",""]]);
   const v=put("pp",[["第2リフトA","R","9:00","20:30",""],["第6リフト","R","9:00","15:45",""]]);
   return v.d==="16:00"&&v.n==="20:30"&&x.d==="16:30"&&x.n==="20:10"&&y.n===""&&z.n==="19:40"&&r.d==="16:00";
  }finally{a.OS.r={}}
 });
 t("去哪滑：下午太晚時改列今晚有夜滑的雪場；沒夜滑、趕不上、陣風 50 都不推",()=>{
  const h0=a.GO.h,all=a.RGS.flatMap(g=>g.r),r=(k,m)=>({...all.find(r=>r.k===k),m}),e=(k,m,n)=>a.gEval(r(k,m),0,n,1);
  // The wind table must reach into the evening.
  const wind=g=>Object.fromEntries(["te","tg"].map(k=>[k,fc(g)]));
  try{
   a.OS.r={};a.GO.h=wind(20);
   const ok=e("te",30,960),late=e("te",30,1130),none=e("tg",10,960),day=e("te",30,600),plain=a.gEval(r("te",30),0,960);
   a.GO.h=wind(50);const gust=e("te",30,960);
   a.gTake({r:{te:{on:0,w:0,all:1,at:today+" 10:35",got:NOW,L:[["N","X","9:00","19:40",""]]}}});a.GO.h=wind(20);const off=e("te",30,960);
   return ok.nt&&ok.s===1&&!ok.late&&late.late&&none.late&&!day.nt&&plain.late&&gust.s===0&&gust.gusty&&(off.late||off.s===0);
  }finally{a.GO.h=h0;a.OS.r={}}
 });
 t("去哪滑：每個雪場都寫日場和夜滑到幾點",()=>{
  a.gShow();const h=html();return (h.match(/class="hrs"/g)||[]).length>=a.gR().length&&h.includes("夜滑到")&&h.includes("最後一班纜車");
 });
 t("去哪滑：白天說明寫 9 點到 16 點，晚上改成現在到最後一班夜滑",()=>{
  const g=st.g.r,h0=a.GO.h,t0=FD.t,note=()=>(a.gShow(),html().match(/看 (\d+) 點到 (\d+) 點/)||[]).slice(1).join();
  try{a.OS.r={};a.GO.h={};st.g.r="sapporo";st.g.d=0;FD.t=Date.parse(today+"T10:00:00+09:00");const day=note();FD.t=Date.parse(today+"T18:45:00+09:00");const night=note().split(",").map(Number);
   return day==="9,16"&&night[0]===18&&night[1]>=20&&night[1]<=23
  }finally{FD.t=t0;st.g.r=g;a.GO.h=h0;a.OS.r={}}
 });
 t("單條纜車：有一列看不懂就整份不用，外來文字不會變成網頁碼",()=>{
  lift([["A","R","9:00","15:00",""],["B","?","","",""]]);const bad=!a.gBoard("te");
  lift([["<img src=x>","R","9:00","99:00",'<b>']]);const v=a.OS.r.te.L[0],h=a.rBox("te",1);
  return bad&&v[3]===""&&v[4]===""&&!h.includes("<img")&&h.includes("&lt;img");
 });
 t("單條纜車：昨天的公告、超過 15 分鐘沒讀都不顯示；沒寫時間的即時看板可以",()=>{
  const L=[["A","R","9:00","15:00",""]];
  lift(L,{at:"2026-12-27 16:00"});const old=!a.gBoard("te");lift(L,{got:NOW-14*6e4});const ok15=!!a.gBoard("te");lift(L,{got:NOW-16*6e4});const late=ok15&&!a.gBoard("te");
  lift(L,{at:""});const none=!a.gBoard("te");lift(L,{at:"",y:1});return old&&late&&none&&!!a.gBoard("te");
 });
 t("手稻：每條纜車都有自己的狀態和時間，白樺第 1 兩條線共用，地圖線跟著上色",()=>{
  let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","te.js"),"utf8"))(x=>m=x);
  const names=Object.keys(a.RLK.te);
  try{
   lift(names.map(n=>[n,n==="エイトゴンドラ"?"T":n==="聖火台第1リフト"?"X":"R","9:00","15:30",n==="エイトゴンドラ"?"w":""]));
   a.rSet(m);a.rPage();const b=a.rBoard("te"),h=a.rLifts(),page=html();
   const rows=(h.match(/運行中 · 9:00–15:30/g)||[]).length;
   a.rLift(5);const g=html();a.rPaint();
   return b.on[7]===b.on[8]&&rows===9&&g.includes("暫停，等天氣")&&g.includes("強風")&&page.includes("官方：開 7／9 條")&&page.includes("官網更新 10:35")&&h.includes("官網沒列出")&&page.includes('data-a="rv"');
  }finally{a.rOut();a.OS.r={}}
 });
 t("Moiwa 圖上的安努普利纜車廂跟二世谷看板走，不算進 Moiwa 的條數",()=>{
  let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","mo.js"),"utf8"))(x=>m=x);
  try{a.OS.r={};a.gTake({r:{mo:{on:3,all:3,at:"",y:1,got:NOW,L:[["クワッドリフト","R","","",""],["第1ペアリフト","R","","",""],["第2ペアリフト","X","","",""]]}}});
   a.rSet(m);const b=a.rBoard("mo");return a.D.lifts[21].n==="Annupuri Gondola"&&a.RLK.mo["@21"]===0&&b.rows.length===3&&a.rTop("mo").includes("官方：開 2／3 條")&&!a.rTop("mo").includes("官網更新");
  }finally{a.rOut();a.OS.r={}}
 });
 t("沒有逐條狀態的雪場直說，並給官網；停業的寫沒營業，不推薦",()=>{
  const cm=a.rTop("cm"),nv=a.rTop("nv"),r=a.RGS.flatMap(g=>g.r).find(r=>r.k==="nv");
  return cm.includes("官網沒有逐條纜車狀態")&&cm.includes("canmore-ski.jp")&&!cm.includes("讀不到")&&nv.includes("沒營業")&&a.gEval({...r,m:20},1,600).cl===1;
 });
 t("黑岳：清晨公告因強風全停，寫了原因就算數",()=>{
  a.OS.r={};a.gTake({r:{kd:{on:0,w:0,all:2,at:today+" 07:00",got:NOW,L:[["ロープウェイ","X","","","w"],["リフト","X","","","w"]]}}});
  const yes=!!a.gOs({k:"kd"},0,660);a.gTake({r:{kd:{on:0,w:0,all:2,at:today+" 07:00",got:NOW+1e-9,L:[]}}});
  a.OS.r={};a.gTake({r:{kd:{on:0,w:0,all:2,at:today+" 07:00",got:NOW,L:[["ロープウェイ","X","","",""],["リフト","X","","",""]]}}});
  return yes&&!a.gOs({k:"kd"},0,660);
 });
 await (async()=>{
  const nav=env.navigator,f=env.fetch,doc2=env.document,ce=doc2.createElement,head=doc2.head;let file=1,state="OPERATING",calls=0;
  const text=h=>h.replace(/<[^>]+>/g," ");
  try{
   env.navigator={onLine:true};
   const urls=[];
   env.fetch=async u=>{
    urls.push(u);
    if(!u.includes("raw.githubusercontent"))return{ok:true,json:async()=>({results:[{name:"キロロゴンドラ",status:state,updateDate:new Date(FD.t-864e5).toISOString(),start_time:"9:00",end_time:"15:00"}]})};
    calls++;
    return file?{ok:true,text:async()=>"skiStatus("+JSON.stringify({r:{te:{on:1,w:0,all:1,at:today+" 10:35",got:FD.t,L:[["エイトゴンドラ",state==="OPERATING"?"R":"T","9:00","15:30",""]]}}})+");\n"}:{ok:false};
   };
   a.OS.r={};const press=async k=>{const p=a.rLive(k,1),during=a.rTop(k);await p;return{during,after:a.rTop(k)}};
   let r=await press("te");
   t("手稻重新整理：按下寫讀取中，讀完寫已更新",()=>text(r.during).includes("讀取中")&&r.during.includes('class="jreload on"')&&/已更新 \d\d:\d\d:\d\d/.test(text(r.after)));
   FD.t+=1000;r=await press("te");const same=text(r.after).includes("狀態沒變");state="OPERATION_TEMPORARILY_SUSPENDED";FD.t+=1000;r=await press("te");
   t("手稻重新整理：沒變、變了幾條都說清楚",()=>same&&text(r.after).includes("1 條狀態有變")&&text(r.after).includes("開 0／1 條"));
   file=0;r=await press("te");t("手稻重新整理：讀不到就說讀不到，剛讀到的仍在",()=>text(r.after).includes("讀不到官網")&&text(r.after).includes("開 0／1 條"));
   state="OPERATING";a.OS.r={};r=await press("ki");t("Kiroro：代讀檔讀不到，手機直接讀官方看板",()=>/已更新/.test(text(r.after))&&text(r.after).includes("開 1／1 條"));
   t("雪場狀態只從 GitHub 和官方看板讀，不靠任何家用電腦",()=>urls.length>0&&urls.every(u=>u.startsWith("https://raw.githubusercontent.com/marcourageous/yukiban/status/status.js?")||u.startsWith("https://web-api.yukiyama.biz/")||u.startsWith("https://www.kiroro")||u.startsWith("https://api.open-meteo.com/"))||(console.log(urls),false));
   env.navigator={onLine:false};r=await press("te");t("手稻重新整理：沒網路直說",()=>text(r.after).includes("沒有網路"));
   env.navigator={onLine:true};file=1;calls=0;a.RB.at=0;a.OS.r={};await a.rLive("te");const c1=calls;await a.rLive("te");t("自動讀取：一分鐘內不重複讀",()=>c1===1&&calls===1);
  }finally{env.navigator=nav;env.fetch=f;doc2.createElement=ce;doc2.head=head;a.OS.r={};Object.assign(a.RB,{k:"",load:0,at:0,msg:null});FD.t=NOW}
 })();
 t("手機直讀纜車資料要排除未知狀態，時間取看板最後一次變動",()=>{
  const row=(status,m)=>({name:"lift",status,updateDate:today+"T10:"+m+":00+09:00"});
  const ok=a.gLiftSummary([row("OPERATING",52),row("STANDBY",40)]);
  return ok.on===1&&ok.w===1&&ok.at===today+" 10:52"&&ok.y===1&&a.gLiftSummary([row("OTHER",50)]).invalid&&a.gLiftSummary([row("OPERATING",50),{status:"OPERATING"}]).invalid;
 });
 t("剛更新的二世谷纜車，沒有預報也有官方資訊",()=>{
  a.GO.h=null;const x=decide();forecast();return x.live&&x.s>0&&a.pwRuns().length>0;
 });
 t("首頁有有效資料，顯示官網讀取時間",()=>{
  a.home();return html().includes("現在開")&&html().includes("官網讀取")&&html().includes(scope("jRead()")+" JST");
 });
 t("二世谷 15:30 結束官方判讀",()=>!a.gEval(ns,0,930).live);
 t("全時段陣風 50，即使目前仍在轉也不可列為推薦",()=>{a.GO.h.ns=fc(50);const o=decide();return o.s===0&&o.gusty&&o.why.includes("官方：開")});
 t("未知壓雪或未確認開放，不能說是開放的未壓雪道",()=>{
  const r=a.LV.run.Vsuperstition;
  r.s="UNKNOWN";const unknown=!a.pwRuns().length;r.s="OPEN";r.g=null;return unknown&&!a.pwRuns().length;
 });
 t("個別雪道時間過期不能被當成剛更新",()=>{
  a.LV.run.Vsuperstition.g=0;a.LV.run.Vsuperstition.t=NOW-3600000;
  return !a.pwRuns().length;
 });
 await live("2026-12-28T01:58:00Z",false);
 t("雪道 API 失敗不沿用上次未壓雪清單",()=>!a.pwRuns().length);
 t("15 分鐘以上的快取不宣稱現在開放",()=>{
  try{FD.t+=16*60000;a.home();return !html().includes("現在開")&&!decide().live}finally{FD.t=NOW}
 });
}

(async()=>{await reviewTests();let ok=await T.hSet('札幌<img src=x>',43.0569,141.3522),days=Array.from({length:7},(_,i)=>new Date(FD.t+(i-1)*864e5+324e5).toISOString().slice(0,10));
t("我的地點在札幌：多一個地區、照車程排、名字不會變成網頁碼",()=>{const R=T.gR();T.GO.h={};R.forEach(r=>T.GO.h[r.k]={t:days.flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00")),g:Array(168).fill(20),s:Array(168).fill(.6),c:Array(168).fill(-9)});st.pw=1;st.pd=1;T.pShow();const b=body();st.pw=0;st.g.d=1;T.gShow();const c=body();return ok&&T.RGS[0].id=="me"&&R.length>10&&R.every((r,i)=>!i||r.m>=R[i-1].m)&&R[0].m<40&&!/<img/.test(b+c)&&!/undefined|NaN|null/.test(b+c)&&/maps\/dir\/\?api=1&travelmode=driving&destination=/.test(b)&&/maps\/dir/.test(c)&&/直線距離估/.test(c)});
await(async()=>{st.fq={d:1,t:null,a:null,p:"calm"};const p=T.live;await T.flat(false);t("住札幌找平花：先開車到基地，再算山上路線，回到同一個基地",()=>{const F=T.FR(),x=F.list[0],b=body();return T.hFar()&&F.fr&&F.list.length>3&&new Set(F.list.map(y=>y.o.k)).size==F.list.length&&F.list.every(y=>y.go.dep==540+y.drv&&y.o.deg>8&&y.hv==y.A)&&/開車約/.test(b)&&/maps\/dir/.test(b)&&!/undefined|NaN|null/.test(b)&&/data-f="flat" aria-pressed="true"/.test($("chips").innerHTML)})})();
await(async()=>{st.fq={d:1,t:null,a:null,p:"calm"};T.LV.err=0;T.LV.day="2026-12-28";T.LV.t=FD.t;T.D.lifts.forEach((l,i)=>{if(l.r=="A")T.LV.lift[i]={t:FD.t,s:"SUSPENDED"}});await T.flat(false);const b=body();t("安努普利沒開：直說沒有玩家推薦的地方，不拿別條充當，點了才看備選",()=>{const F=T.FR(),a=F.n==0&&F.list.length>0&&/沒有玩家推薦又能滑的地方/.test(b)&&/沒有玩家推薦<\/small>/.test(b)&&/平花玩家推薦的其他雪場/.test(b)&&!/undefined|NaN|null/.test(b);T.fAct("fpick",null,{dataset:{i:0}});return a&&/沒有平花玩家推薦過這條/.test(body())&&!/undefined|NaN/.test(body())});T.LV.lift={};T.LV.day="";T.LV.t=0;reset()})();
await(async()=>{T.hAct("hx");const mk=(g=20,sn=.3)=>({t:days.flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00")),g:Array(168).fill(g),s:Array(168).fill(sn),c:Array(168).fill(-9)}),all=(g,sn)=>{T.GO.h={};T.RGS.forEach(x=>x.r.forEach(r=>T.GO.h[r.k]=mk(g,sn)))},op=k=>{let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps",k+".js"),"utf8"))(x=>m=x);T.rSet(m)},go=async f=>{$("chips").fire("click",{target:{closest:()=>({dataset:{f}})}});await new Promise(r=>setTimeout(r,60))},ok=()=>!/undefined|NaN|null/.test(body());
 Object.assign(st.g,{r:"yotei",b:"hf",max:120,t:null,d:0});all();op("tg");await go("flat");const b=body();t("在小樽天狗山按找平花：推小樽附近，不推回二世谷",()=>st.g.r=="sapporo"&&st.g.b=="ot"&&/平花首選 Onze/.test(b)&&!/平花首選 二世谷/.test(b)&&/沒找到平花玩家推薦小樽天狗山/.test(b)&&/小樽天狗山坡度適合的雪道/.test(b)&&/data-a="fxr" data-v="on:/.test(b)&&/data-f="flat" aria-pressed="true"/.test($("chips").innerHTML)&&ok());
 T.GO.h.ar=mk(20,1.2);T.GO.h.tg=mk(20,.2);st.pw=0;await go("pow");const p=body();t("在小樽天狗山按找粉雪：從小樽比附近全部雪場，雪多的排第一",()=>/粉雪首選 朝里川溫泉/.test(p)&&/小樽天狗山/.test(p)&&/二世谷四區/.test(p)&&/從小樽站/.test(p)&&ok());
 T.GO.h.on=mk(70);st.fq.d=0;await go("flat");t("平花首選風太大就換下一個",()=>/平花首選 札幌國際/.test(body())&&ok());
 T.rOut();t("回二世谷地圖：地區還原，找平花照舊排四區",()=>st.g.r=="yotei"&&st.g.b=="hf"&&T.G0()===null);await T.fOpen();t("在二世谷按找平花還是四區",()=>!st.fx&&T.FR()&&/四區/.test(body()));
 all();op("tg");await go("flat");await T.gAct("gr","central");T.rOut();t("自己選過地區就不還原",()=>st.g.r=="central"&&/富良野/.test(body()));
 let good=true;for(const g of T.RGS)for(const x of g.b){Object.assign(st.g,{r:g.id,b:x[0]});await T.fx();for(const d of[0,1,3]){st.fq.d=d;T.fxShow();good=good&&ok()&&/平花/.test(body())}}t("找平花跨雪場：每個地區和出發地都開得起來",()=>good);
 op("ki");Object.assign(st.g,{r:"yotei",b:"hf"});await go("flat");t("在 Kiroro 按找平花：本身有玩家推薦就推 Kiroro",()=>/平花首選 Kiroro/.test(body())&&st.g.r=="yotei");T.rOut();
 {T.rOut();Object.assign(st.g,{r:"yotei",b:"hf"});let el;const c0=doc.createElement,h0=doc.head;doc.createElement=()=>el={remove:noop};doc.head={appendChild:noop};T.rOpen("tg");const E=el;await go("flat");new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","tg.js"),"utf8"))(box.skiMap);await new Promise(r=>setTimeout(r,60));t("雪道圖還在讀就按找平花：照樣推小樽附近，讀完不蓋掉",()=>E&&T.RZ()&&T.RZ().k=="tg"&&st.g.b=="ot"&&/平花首選/.test(body())&&!/平花首選 二世谷/.test(body()));doc.createElement=c0;doc.head=h0;T.rOut()}
 {const T1=FD.t;FD.t=Date.parse("2026-12-27T20:00:00Z");LV.day="2026-12-28";LV.t=FD.t;D.lifts.forEach((l,i)=>LV.lift[i]={t:FD.t,s:"TODAY_CLOSED"});Object.assign(st.g,{r:"sapporo",b:"ot"});op("tg");await go("flat");t("清晨 5 點跨雪場找平花：昨晚的收班不當今天沒開",()=>/二世谷四區/.test(body())&&!/官方：/.test(body())&&st.fq.d==0);T.rOut();FD.t=T1;LV.lift={};LV.day="";LV.t=0}
 T.GO.h=null;Object.assign(st.g,{r:"sapporo",b:"ot"});await T.fx();t("找平花跨雪場：沒預報不亂寫",()=>ok()&&/沒有預報/.test(body()));
 st.me={x:9e4,y:-3e4,acc:9,lat:43.17,lon:140.97};
 t("小樽定位沒有時間或已過期，不自動換區",()=>{const miss=!jy("ctxK()");st.me.at=FD.t-120001;return miss&&!jy("ctxK()")});
 st.me.at=FD.t;
 t("損壞的定位座標不拿來排路線",()=>{const orig=st.me;try{st.me={...orig,x:NaN};return !jy("jFix()")}finally{st.me=orig}});
 Object.assign(st.g,{r:"yotei",b:"hf"});T.GO.h={};all();await go("flat");t("人在小樽開定位：不用打開地圖也推附近",()=>st.g.r=="sapporo"&&st.g.b=="ot"&&/平花首選 Onze/.test(body()));Object.assign(st.g,{r:"yotei",b:"hf",max:120,t:null,d:0});st.fx=0;st.fq={d:0,t:null,a:null,p:"calm"};reset()})();
t("地形磚：座標再離譜也只看 17×15 格，不會卡死；每塊磚的檔案都在",()=>{const v={...T.V()};let n=0;const has=T.GT0.has.bind(T.GT0);T.GT0.has=k=>(n++,has(k));try{for(const o of[[0,0,1,1],[43,141,1e-9,1e-9],[NaN,0,1,1]]){n=0;T.V0({x:0,y:0,s:.03});T.geoBackdrop(o);if(n>255)return false}}finally{delete T.GT0.has;T.V0(v)}return T.GT0.size>40&&[...T.GT0.keys()].every(k=>fs.existsSync(path.join(path.dirname(file),"maps",`t${k}.webp`)))});
t("細部地圖一律淡成圓形才疊上去，不會露出方框",()=>{const h=fs.readFileSync(file,"utf8");return !/drawImage\((terr|RZ\.i[mb])\b/.test(h)&&["soft(terr,D.b)","soft(RZ.ib,b2","soft(RZ.im,b"].every(x=>h.includes(x))});
t("每個雪場縮放到一半都有清楚的地形",()=>T.RGS.flatMap(g=>g.r).every(r=>T.GT0.has(Math.floor((r.p[1]-139.2)/.4)+"-"+Math.floor((45.7-r.p[0])/.3))));
// 返回、換分頁、搜尋雪場
await(async()=>{
 const run=x=>vm.runInContext(x,box),chip=f=>$("chips").fire("click",{target:{closest:()=>({dataset:{f}})}}),btn=(a,v)=>$("body").fire("click",{target:{closest:()=>({dataset:{a,v}})}}),wait=(n=40)=>new Promise(r=>setTimeout(r,n)),nav=()=>$("nav").innerHTML,h2=()=>(body().match(/<h2[^>]*>([\s\S]*?)<\/h2>/)||[])[1]||"";
 const type=q=>{$("q").value=q;$("q").fire("input",{target:$("q")})};
 {let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","ru.js"),"utf8"))(x=>m=x);t("看著某條雪道時換雪場，地圖不會出錯",()=>{T.rSet(m);T.rRun(0);T.rOut();run("paint()");T.rSet(m);T.rLift(0);T.navTab("tick");run("paint()");return !st.sel})}
 T.hAct("hx");await wait();T.rOut();st.flt="";T.home();await wait();Object.assign(st.g,{r:"yotei",b:"hf",t:null,d:0});
 t("返回：首頁沒有返回鍵",()=>!T.NV.s.length&&!nav().includes("data-nb"));
 chip("tick");await wait();const l0=body();btn("tk","ru");await wait();const c=h2(),n1=T.NV.s.length;$("body").scrollTop=0;T.navBack();await wait();
 t("返回：票價卡退一步回清單，再退回首頁",()=>{const a=/留壽都雪票/.test(c)&&n1==2&&body()==l0&&st.tab=="tick";T.navBack();return a&&!T.NV.s.length&&!T.pmOn()&&/japanClock/.test(body())&&st.tab==""});
 chip("tick");await wait();btn("tk","ru");await wait();btn("tb");await wait();t("返回：按「所有雪場票價」不會越疊越多",()=>T.NV.s.length==1&&/雪票價格/.test(h2()));
 btn("close");await wait();t("返回：按 × 直接離開，不留舊頁",()=>!T.NV.s.length&&/japanClock/.test(body()));
 chip("go");await wait();btn("gd","1");await wait();btn("gd","2");await wait();t("返回：同一頁換今天明天不算一頁",()=>T.NV.s.length==1&&st.g.d==2);T.navBack();st.g.d=0;await wait();
 chip("wb");await wait();btn("hm");await wait();$("hq").value="x";T.navBack();await wait();t("返回：從填地址退回看板",()=>st.tab=="wb"&&T.fwMode()=="wb"&&T.NV.s.length==1);
 // 手機返回手勢：每一頁一筆瀏覽器紀錄
 T.home();await wait();const H={e:[{d:0}],i:0,get state(){return this.e[this.i]},pushState(s){this.e.length=++this.i;this.e.push(s)},replaceState(s){this.e[this.i]=s},go(n){this.i=Math.max(0,this.i+n);setTimeout(()=>T.navState({state:this.state}),0)},back(){this.go(-1)}};box.history=H;T.NV.h=0;
 chip("coach");await wait();chip("tick");await wait();btn("tk","te");await wait();const d3=H.i;H.back();await wait();const s1=st.tab+T.NV.s.length;H.back();await wait();const s2=st.tab+T.NV.s.length;btn("close");await wait();
 t("返回手勢：一次退一頁，按 × 後紀錄也清掉",()=>d3==3&&s1=="tick2"&&s2=="coach1"&&H.i==0&&T.NV.h==0);
 st.rq=null;chip("wb");await wait();btn("close");chip("tick");await wait(80);t("返回手勢：關掉後馬上開別的，紀錄對得起來",()=>H.i==1&&T.NV.s.length==1&&st.tab=="tick");delete box.history;T.NV.h=0;T.NV.w=0;
 // 換分頁
 T.home();await wait();chip("wb");T.wbPage("ru");await wait();const P=[];for(const[f,re]of[["tick",/留壽都雪票/],["coach",/找教練/],["cam",/留壽都 · 即時影像/],["pow",/留壽都/],["wb",/West|留壽都/]]){T.navTab(f);await wait();const p=T.navPlace();if(!p||p[0]!="ru"||!re.test(body())||!new RegExp(`data-nt="${f}" aria-pressed="true"`).test(nav()))P.push(f)}
 t("換分頁：同一個雪場換雪票、教練、影像、粉雪、看板，地點不變",()=>!P.length||(console.log(P),false));t("換分頁：不會多疊返回",()=>T.NV.s.length==1);
 {const miss=[];for(const k of T.WBX){T.wbPage(k);await wait(5);run("paint()");if(!T.hits().some(h=>h.t=="pm"&&h.k==k&&h.h<14))miss.push(k)}t("看板開著時，地圖上選到的雪場一定有寫名字",()=>!miss.length||(console.log(miss),false));T.navTab("wb")}
 const N=[];for(const z of["H","Z","V","A"]){T.nsPage(z);await wait();const b=body(),n=D.lifts.filter((l,i)=>l.r==z&&i!==19).length;if((b.match(/data-a="lift"/g)||[]).length!=n||/undefined|NaN|null/.test(b)||T.navPlace().join()!="ns,"+z)N.push(z);for(const f of["wb","cam","tick","coach","pow","food","wc","rest","bus","maps"]){T.navTab(f);await wait(5);if((T.navPlace()||[]).join()!="ns,"+z)N.push(z+f)}}
 t("換分頁：二世谷每一區的每個分頁都記得是哪一區",()=>!N.length||(console.log(N),false));
 T.home();await wait();chip("tick");await wait();t("換分頁：全部雪場的清單沒有分頁",()=>!T.navPlace()&&!nav().includes("data-nt")&&nav().includes("data-nb"));
 t("功能鍵寫出現在開著哪個功能，離開就改回更多功能",()=>{const a=/<summary[\s\S]*?雪票 ▾/.test($("chips").innerHTML);T.home();return a&&/<span>更多功能<\/span>/.test($("chips").innerHTML)});
 // 搜尋
 const F=q=>{const r=T.qFind(q);return r.L.map(x=>x.k+x.z).join()+"/"+r.f};
 for(const[q,w]of[["留壽都","ru/"],["Rusutsu","ru/"],["ルスツ","ru/"],["比羅夫","nsH/"],["Kiroro","ki/"],["留壽都 雪票","ru/tick"],["手稻影像","te/cam"],["kiroro powder","ki/pow"],["廁所","/wc"],["lift ticket","/tick"],["Ace","/"],["zzz","/"]])t(`搜尋「${q}」`,()=>F(q)==w||(console.log(F(q)),false));
 t("搜尋：每個雪場用中文名和英文名都找得到",()=>{const miss=T.RGS.flatMap(g=>g.r).filter(r=>![r.n,r.en].filter(Boolean).every(n=>T.qFind(n).L.some(x=>x.k==r.k)));return !miss.length||(console.log(miss.map(r=>r.n)),false)});
 T.home();await wait();type("留");type("留壽");type("留壽都");await wait();t("搜尋：打三個字只算一頁，沒有「找不到」",()=>T.NV.s.length==1&&/data-a="qs" data-v="ru::"/.test(body())&&!/找不到/.test(body()));
 type("");await wait();t("搜尋：清空就回到原本的畫面",()=>!T.NV.s.length&&/japanClock/.test(body()));
 type("留壽都 雪票");await wait();btn("qs","ru::tick");await wait();t("搜尋：「留壽都 雪票」直接開留壽都的雪票",()=>/留壽都雪票/.test(h2())&&$("q").value==""&&T.navPlace()[0]=="ru");
 type("<img src=x>");await wait();t("搜尋：網頁碼不會執行",()=>!/<img src=x/.test(body()));$("q").value="";
 T.home();await wait()
})();
// 點地圖：開著哪個功能，就用那個功能回答點到的地方
await(async()=>{
 const run=x=>vm.runInContext(x,box),chip=f=>$("chips").fire("click",{target:{closest:()=>({dataset:{f}})}}),wait=()=>new Promise(r=>setTimeout(r,30)),now=()=>run("size();paint()"),hit=(t,k)=>T.hits().find(h=>h.t==t&&(!k||h.k==k)),on=box.navigator.onLine;
 const go=async f=>{T.rOut();st.flt="";T.home();chip(f);await wait();now()},tapK=async k=>{const x=T.PM.R.find(x=>x.k==k),h=hit("pm",k),q=h?[h.x,h.y]:T.S(...x.p);T.tap(q);await wait();now()};
 T.hAct("hx");await wait();Object.assign(st.g,{r:"yotei",b:"hf",t:null,d:0});
 const area=async z=>{const l=D.lifts.find(l=>l.r==z&&l.len>600),a=l.p[0],b=l.p.at(-1);T.tap(T.S((a[0]+b[0])/2,(a[1]+b[1])/2));await wait();now()};
 await go("wb");const o=[];for(const z of["A","Z","V","H"]){await area(z);o.push(T.WB.k)}t("點地圖・手寫看板：點哪一區就換哪一區的看板，功能不會跑掉",()=>o.join("")=="AZVH"&&st.tab=="wb");
 T.wbPage("ru");await wait();now();const w=[];for(const k of["ki","te","mo"]){await tapK(k);w.push(T.WB.k)}t("點地圖・手寫看板：點別的雪場就換那個雪場，官網沒寫雪況的整張問號",()=>w.join()=="ki,te,mo"&&T.fwMode()=="wb"&&T.pmOn()&&/Moiwa/.test(body())&&!/undefined|NaN|null/.test(body()));
 await tapK("ns");t("點地圖・手寫看板：點二世谷回到二世谷地圖，看板還在",()=>!T.pmOn()&&["H","Z","V","A"].includes(T.WB.k)&&st.tab=="wb");
 T.pmEnterEx(42.86,140.7,190,200,.03,0);t("縮小地圖，看板還在，不會換成附近雪場",()=>T.pmOn()&&st.tab=="wb"&&!/附近雪場/.test(body()));
 await go("tick");await tapK("ru");const a=body();await tapK("ki");t("點地圖・雪票：點哪裡就看哪裡的票價",()=>/留壽都雪票/.test(a)&&/Kiroro雪票/.test(body())&&st.tab=="tick"&&T.pmOn());
 await go("coach");await tapK("ru");const c1=body();await tapK("as");t("點地圖・找教練：只列那個雪場的，沒有就直說",()=>/留壽都有 \d+ 個選擇/.test(c1)&&/沒查到這裡的教練課/.test(body())&&st.tab=="coach");
 await go("plan");await wait();const n0=T.PL().length;await tapK("ru");t("點地圖・行程表：先出現加入按鈕，不會自己排進去",()=>T.PL().length==n0&&/data-a="ya" data-v="ru"/.test(body()));T.plAct("ya","ru");await wait();t("行程表：按了才加那個雪場",()=>T.PL().length==n0+1&&T.PL().at(-1).k=="ru");T.PL().length=0;
 await go("go");await tapK("ru");t("點地圖・去哪滑：等於把那裡當目的地，跟點清單一樣",()=>st.g.t=="ru"&&st.tab=="go"&&/<h2>[^<]*留壽都/.test(body())&&/（你要去的）/.test(body()));
 await go("pow");await tapK("ki");t("點地圖・找粉雪：看那裡的粉雪，還在找粉雪",()=>/Kiroro/.test(body().slice(0,300))&&st.tab=="pow");
 st.pw=0;await go("cam");await area("A");t("點地圖・影像：放那一區的鏡頭",()=>/安努普利山下（播放中）/.test(body())&&st.tab=="cam");
 await go("wc");T.tap(T.S(...D.nodes[D.stops.wc[1]]));await wait();t("點地圖・廁所：點空地也會找最近的廁所",()=>st.sel?.p?.f.includes("wc")&&st.flt=="wc");
 T.home();T.hPage();st.hq=1;const hl=D.lifts[0].p[0];T.tap(T.S(...hl));t("點地圖・我的地點：列出那個位置讓人選，不會直接存",()=>!T.HM()&&/地圖上點的位置/.test($("hr").innerHTML)&&/data-a="hs"/.test($("hr").innerHTML));
 T.openRoute("poi:park","la:21");T.picker("b");T.fly?.({s:.3});now();const P=T.hits().find(h=>h.t=="poi"&&!h.p.noroute);T.tap([P.x,P.y]);t("點地圖・選路線：點到的地標變成目的地",()=>st.rq.b=="poi:"+P.p.id);
 st.route=null;T.home();now();
 let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","ru.js"),"utf8"))(x=>m=x);const rz=()=>{T.rOut();st.flt="";T.rSet(m);T.rPage();now()};
 const R=[];for(const[f,re]of[["tick",/留壽都雪票/],["coach",/留壽都有/],["cam",/留壽都 · 即時影像/],["wc",/留壽都 · 廁所/],["rest",/留壽都 · 休息逛逛/],["bus",/留壽都 · 公車和車站/],["food",/留壽都 · 美食/],["plan",/data-v="ru"/],["wb",/West Mt|留壽都/]]){rz();chip(f);await wait();if(!T.RZ()||!re.test(body()))R.push(f)}t("在留壽都的雪道圖按任何功能，都看留壽都的，不跳回二世谷",()=>!R.length||(console.log(R),false));
 T.rOut();st.flt="";T.home();now();t("沒開功能時，點纜車照樣開纜車卡片",()=>{const l=hit("lift");if(!l)return T.fwMode()=="";T.tap([l.x,l.y]);return st.sel?.t=="lift"});
 T.home();t("疊在一起的圖示，選中心最近的",()=>{T.hits().length=0;T.hits().push({x:100,y:100,w:20,h:20,t:"pm",k:"as"},{x:112,y:100,w:20,h:20,t:"pm",k:"ns"});return T.hitAt([101,100],()=>true).k=="as"});
 Object.assign(st.g,{r:"yotei",b:"hf",t:null,d:0});st.co.k="";T.home();now()
})();
// 出門前／在雪場
await(async()=>{
 const run=x=>vm.runInContext(x,box),wait=(n=40)=>new Promise(r=>setTimeout(r,n)),btn=(a,v)=>$("body").fire("click",{target:{closest:()=>({dataset:{a,v}})}}),chip=f=>$("chips").fire("click",{target:{closest:()=>({dataset:{f}})}}),c=(la,lo,accuracy=10)=>({latitude:la,longitude:lo,accuracy});
 T.hAct("hx");await wait();T.rOut();st.flt="";T.home();T.mdSet("plan");
 const l=D.lifts[0].p[0],la=D.o[0]-l[1]/D.o[3],lo=D.o[1]+l[0]/D.o[2];
 t("在不在雪場：纜車旁算、東京不算、定位太差不算",()=>T.mdOn(c(la,lo))=="ns"&&T.mdOn(c(42.7481,140.9047))=="ru"&&!T.mdOn(c(35.68,139.76))&&!T.mdOn(c(la,lo,900))&&!T.mdOn(c(NaN,lo)));
 await T.hSet("測試點",la,lo);t("在不在雪場：住在纜車旁邊的飯店，還是出門前",()=>!T.mdOn(c(la,lo)));
 T.mdGo("plan");await wait();t("切到出門前：有設住處就先看看板",()=>st.tab=="wb"&&T.MD()=="plan");
 T.mdGo("slope");await wait();t("切到在雪場：同一個地方換成纜車・雪道",()=>T.MD()=="slope"&&st.tab=="maps"&&/data-a="lift"/.test(body()));
 T.hAct("hx");await wait();T.home();chip("maps");await wait();t("不知道人在哪：纜車・雪道先列出全部雪場，不預設哪一座",()=>/各雪場雪道圖/.test(body()));
 T.mdSet("plan");T.home();T.chipGo("wc");t("從搜尋打開另一邊的功能，會自己切過去",()=>T.MD()=="slope"&&st.flt=="wc");T.home();
 T.mdSet("plan");$("q").value="Hilton Niseko Village";$("q").fire("input",{target:$("q")});t("搜尋飯店：直接列出來，不說找不到",()=>/data-a="hp" data-v="0"[\s\S]{0,200}Hilton Niseko Village/.test(body())&&!/找不到/.test(body()));
 btn("hp","0");await wait(80);t("搜尋飯店：點了就設好，接著看那裡的看板",()=>T.HM()?.n=="Hilton Niseko Village"&&st.tab=="wb"&&$("q").value=="");
 T.mdSet("slope");chip("wc");await wait();t("廁所：知道住哪就近的在前面，寫出距離",()=>{const d=[...body().matchAll(/・山[上下] · ([\d.]+) 公(尺|里)/g)].map(m=>m[1]*(m[2]=="里"?1000:1));return d.length>5&&d.every((x,i)=>!i||x>=d[i-1]-60)});
 t("使用說明：中英文都做好，圖在裡面，沒有壞掉的連結",()=>["guide.html","guide-en.html"].every(f=>{const s=fs.readFileSync(path.join(path.dirname(file),f),"utf8");return (s.match(/<img /g)||[]).length==2&&(s.match(/<h2>/g)||[]).length==6&&!/\]\(|\*\*|img\//.test(s)}));
 T.hAct("hx");await wait();T.mdSet("plan");st.flt="";T.home()
})();
// 手寫看板：只寫官方數字，缺的寫「?」，舊的註明日期，沒設地點就先開地圖
await(async()=>{
 const run=x=>vm.runInContext(x,box),on=box.navigator.onLine,wx=LV.wx,row=(top,o)=>({top,sn:275,d:10,c:-6,w:"NW5",q:"粉雪",sky:"雪",t:NOW-6e5,...o}),strip=h=>h.replace(/<svg[\s\S]*?<\/svg>/g,"").replace(/<[^>]*>/g,"|"),show=(k="H")=>{T.wbPage(k);return strip(body())};
 T.hAct("hx");await new Promise(r=>setTimeout(r,40));T.home();
 t("手寫看板：沒設我的地點，打開還是地圖",()=>!T.wbHome()&&T.wbStart()===false&&st.tab!="wb");
 await T.hSet("測試點",42.8606,140.7045);t("手寫看板：設在比羅夫，打開先看比羅夫",()=>T.wbHome()=="H"&&T.wbStart()&&st.tab=="wb"&&T.WB.k=="H");
 await T.hSet("測試點",42.8925,140.6995);t("手寫看板：車程一樣時用距離分，花園旁邊看花園",()=>T.wbHome()=="Z");
 await T.hSet("測試點",43.0677,140.9896);t("手寫看板：Kiroro 有官方回報，看 Kiroro",()=>T.wbHome()=="ki");
 await T.hSet("測試點",42.7481,140.9047);t("手寫看板：住留壽都，打開先看留壽都",()=>T.wbHome()=="ru"&&T.wbStart()&&T.WB.k=="ru");
 await T.hSet("測試點",43.07605,141.19555);t("手寫看板：住手稻旁邊，看手稻",()=>T.wbHome()=="te");
 await T.hSet("測試點",42.8553,140.6336);t("手寫看板：最近的是 Moiwa，官網沒寫雪況，不拿別座山代替",()=>T.wbHome()==""&&T.wbStart()===false);
 await T.hSet("東京",35.68,139.76);t("手寫看板：東京不開看板",()=>T.wbHome()=="");
 const ru={t:NOW-36e5,u:1,r:[["West Mt.",55,10,-2,"湿雪"],["East Mt.",60,15,-3,"パウダースノー"],["Mt. Isola",65,15,-4,"パウダースノー"]].map(([n,sn,d,c,q])=>({p:2,n,sn,d,c,q}))};
 t("手寫看板：留壽都三座山各寫一列，沒寫的風是問號",()=>{T.OS.wx={};T.takeWx({ru});const h=show("ru");return ["West Mt.","East Mt.","Mt. Isola","|55|","|60|","|65|","−4°","濕雪","10:00 官方回報"].every(x=>h.includes(x))&&(h.match(/\|\?\|/g)||[]).length>=3&&!/undefined|NaN|null/.test(h)});
 t("手寫看板：官網沒分山上山下的氣溫和風，只寫一次",()=>{T.takeWx({tm:{t:NOW-36e5,u:1,a:{d:6,c:-6.5,w:"NW"},r:[{p:1,sn:99,q:"パウダー"},{p:0,sn:70,q:"湿雪"}]}});const h=show("tm");return h.split("−6.5°").length==2&&h.split("NW").length==2&&/新雪[^0-9]*\+6 cm/.test(h)&&h.includes("|99|")&&h.includes("|70|")&&!h.includes("m/s")});
 t("手寫看板：有寫單位的風才寫 m/s",()=>{T.takeWx({mw:{t:NOW-36e5,u:1,r:[{p:2,sn:70,c:-2,w:"3",q:"粉雪"}]},fu:{t:NOW-36e5,d:1,r:[{p:1,sn:120,w:"3"}]}});return show("mw").includes("m/s")&&!show("fu").includes("m/s")&&/12\/28 官方回報/.test(show("fu"))});
 t("手寫看板：代讀的資料格式怪、太舊或在未來，都不寫",()=>{T.OS.wx={};T.takeWx({ru:{...ru,t:NOW-1300e5},ko:{...ru,t:NOW+6e5},te:{t:NOW-1e5,r:"x"},on:{t:NOW-1e5,r:[]},km:{t:NOW-1e5,r:[{p:2,sn:"<b>9</b>",c:999,q:"<img src=x onerror=1>"}]},zz:ru});const h=(T.wbPage("km"),body());return Object.keys(T.OS.wx).join()=="km"&&T.OS.wx.km.r[0].sn===null&&T.OS.wx.km.r[0].c===null&&!/<img src=x/.test(h)});
 t("手寫看板：每個有回報的雪場都選得到，跟代讀程式的清單一樣",()=>{T.wbPage("H");const b=new Set([...body().matchAll(/data-a="wbk" data-v="(\w+)"/g)].map(m=>m[1])),W=fs.readFileSync(path.join(__dirname,"../collector/collect.mjs"),"utf8").split("export const W={")[1].split("\n};")[0],c=[...W.matchAll(/^([a-z]{2}):/gm)].map(m=>m[1]).sort().join();return T.WBX.slice().sort().join()==c&&["H","Z","V","A","ki","ba","sa","ra",...T.WBX].every(k=>b.has(k))&&b.size==19});
 T.OS.wx={};LV.wx={H:[row(true),row(false,{sn:0,d:null,c:0,w:"---",q:"",sky:"曇"})]};
 t("手寫看板：0 公分和 0 度照寫，沒寫的風和雪質是問號",()=>{const h=show();return /275/.test(h)&&/−6°/.test(h)&&/\|0\|/.test(h)&&/\|0°\|/.test(h)&&(h.match(/\|\?\|/g)||[]).length>=2&&/10:50 官方回報/.test(h)&&!/undefined|NaN|null/.test(h)});
 t("手寫看板：昨天的回報註明日期，不寫現在下雪",()=>{LV.wx={H:[row(true,{t:NOW-864e5}),row(false,{t:NOW-864e5})]};const h=show();return /今天還沒回報，這是 12\/27 11:00 的/.test(h)&&!/下雪！/.test(h)});
 t("手寫看板：超過 36 小時、未來時間和沒資料都不寫數字",()=>[NOW-1300e5,NOW+6e4].every(x=>{LV.wx={H:[row(true,{t:x})]};return !/275/.test(show())})&&(LV.wx={},!/\d+ cm|−/.test(show())));
 t("手寫看板：風的寫法各家不同都讀得懂，--- 和空白算沒寫",()=>T.wbWind("NW 3-15").t=="NW 3–15"&&T.wbWind("NW 3-15").n==15&&T.wbWind("NE2-8").t=="NE 2–8"&&T.wbWind("5").t=="5"&&T.wbWind("0").n===0&&!T.wbWind("---")&&!T.wbWind("")&&!T.wbWind(null));
 t("手寫看板：看不懂的字照原文寫，網頁碼不會執行",()=>T.wbSnow("謎の雪")=="謎の雪"&&!/<img/.test(T.wbSnow("<img src=x>"))&&T.wbSnow("湿り雪")=="濕雪"&&T.wbSky("曇りのち雪")=="曇りのち雪");
 t("手寫看板：開門前寫幾點開，開了寫開幾條，看板讀不到寫問號",()=>run(`(()=>{const sv=JBOARD.H,t=Date.now(),a={},b={};try{delete JBOARD.H;LV.lift={};if(wbLift("H")!=="?")return false;D.lifts.forEach((l,i)=>{if(l.r=="H"&&i!==19){a[i]={t,s:"STANDBY",o:"11:30",c:"16:00"};b[i]={t,s:"OPERATING",o:"8:30",c:"16:00"}}});JBOARD.H={at:t,lift:a};if(!/11:30/.test(wbLift("H")))return false;JBOARD.H={at:t,lift:b};const n=Object.keys(b).length;return wbLift("H")==="開 "+n+"／"+n}finally{sv?JBOARD.H=sv:delete JBOARD.H}})()`));
 await T.hSet("測試點",42.8606,140.7045);const p=D.lifts[0].p,m=[(p[0][0]+p.at(-1)[0])/2,(p[0][1]+p.at(-1)[1])/2],hm0=run("toXY(HM.la,HM.lo)");
 t("手寫看板：人在纜車線上改開地圖，在住處或定位不準就不改",()=>T.wbOnSlope(m[0],m[1],20)&&!T.wbOnSlope(hm0[0],hm0[1],20)&&!T.wbOnSlope(m[0],m[1],500)&&!T.wbOnSlope(NaN,1,5));
 t("手寫看板：每種語言的字型都有看板要的字",()=>{const dir=path.join(__dirname,"fonts"),S=JSON.parse(fs.readFileSync(path.join(__dirname,"i18n/source.json"),"utf8")),W=["積雪","氣溫","風","雪質","新雪","山頂","山下","雪場","粉雪","濕雪","冰面","下雪！","出太陽！","陰天","開 {0}／{1}","{0} 開","{0} 官方回報","今天還沒回報，這是 {0} 的","比羅夫","花園","安努普利","留壽都","札幌國際","手稻","藻岩山","富良野","神居","旭岳","黑岳","函館七飯"],bad=[];for(const f of fs.readdirSync(dir).filter(x=>x.endsWith(".json"))){const l=f.slice(0,-5);if(l=="zh-Hans")continue;const c=new Set(JSON.parse(fs.readFileSync(path.join(dir,f),"utf8")).c),d=l=="zh-Hant"||l=="en"?null:JSON.parse(fs.readFileSync(path.join(__dirname,"i18n",l+".json"),"utf8"));for(const z of W){const x=S.find(q=>q.zh==z),v=l=="zh-Hant"?z:d?d[x.id]:x.en;for(const ch of v.replace(/\{\d\}|\s/g,""))if(!c.has(ch))bad.push(l+ch)}}if(bad.length)console.log(bad.join(" "));return !bad.length});
 LV.wx=wx;T.hAct("hx");await new Promise(r=>setTimeout(r,40));T.home()
})();
await T.hSet("比羅夫住處",42.8612,140.7015);t("住在雪場旁：平花從最近的地標出發，不用開車",()=>!T.hFar()&&/^poi:/.test(T.hNear()));
await T.hSet("東京",35.68,139.76);t("東京沒有 4 小時內的雪場：不建地區、不當機",()=>{T.hPage();return T.RGS[0].id!="me"&&/目前只有北海道/.test(body())&&!T.hFar()});
await(async()=>{for(const[tab,re]of[["plan",/我的行程表/],["tick",/雪票價格/],["coach",/找教練/]]){tab=="plan"?T.plShow():tab=="tick"?T.tkShow():T.coShow();T.hPage();T.hAct("hx");await new Promise(r=>setTimeout(r,40));const b=body();t("改完住處回到原本那頁："+tab,()=>re.test(b))}T.home()})();
T.hAct("hx");const T0=FD.t;for(const[iso,d,tm]of[["2026-12-27T18:10:00Z",0,510],["2026-12-28T02:00:00Z",0,null],["2026-12-28T08:00:00Z",1,540]]){FD.t=Date.parse(iso);LV.err=0;LV.day="2026-12-28";LV.t=FD.t;D.lifts.forEach((l,i)=>LV.lift[i]={t:FD.t,s:"TODAY_CLOSED"});for(const o of T.FL)LV.run[o.k.split("|")[0]+o.k.split("|")[1].toLowerCase().replace(/[^a-z]/g,"")]={t:FD.t,s:"CLOSED",c:"",g:0};await T.fOpen();const F=T.FR();t(`找平花 ${iso.slice(8,16)}Z 打開：自己切到能滑的時段，昨晚的收班不當今天沒開`,()=>st.fq.d==d&&st.fq.t==tm&&(tm==null?F.list.length==0:F.list.length>4)&&!/undefined|NaN/.test(body()))}FD.t=T0;LV.lift={};LV.run={};LV.day="";LV.t=0;st.fq={d:0,t:null,a:null,p:"calm"};reset();t("清除後回到原本的地區",()=>!T.HM()&&T.RGS[0].id=="yotei"&&T.gR()[0].k=="ns");
await new Promise(r=>setTimeout(r,50));{const a=T.go(),b=T.powder();await Promise.all([a,b]);t("還在讀資料時換按鈕，不會被前一個蓋掉",()=>/雪花怎麼算/.test(body())&&!/點一個當作你要去的/.test(body()))}st.pw=0;st.fq={d:0,t:null,a:null,p:"calm"};reset();T.home();await pmTests();gest()})();
function gest(){
// 手勢
t("點兩下按住往下拖會放大",()=>{T.home();const s=T.V().s;ev("pointerdown",200,300,1000);ev("pointerup",200,300,1050);ev("pointerdown",200,300,1200);for(let y=305;y<=380;y+=15)ev("pointermove",200,y,1200+y);ev("pointerup",200,380,1700);return T.V().s>s*1.5});
t("一般拖曳不會改縮放",()=>{const s=T.V().s;ev("pointerdown",200,300,5000);for(let y=310;y<=400;y+=15)ev("pointermove",200,y,5000+y);ev("pointerup",200,400,5900);return T.V().s===s});
ev("pointerdown",150,250,9000);setTimeout(()=>{t("長按標出我的位置",()=>st.pin&&/手動標記/.test(body()));ev("pointerup",150,250,9700);t("放開後標記還在",()=>!!st.pin);
 reset();ev("pointerdown",150,250,12000);ev("pointermove",180,280,12100);setTimeout(()=>{ev("pointerup",180,280,12800);t("拖曳超過 0.6 秒不會誤標",()=>!st.pin);console.log(`${n-bad}/${n}`);process.exit(bad?1:0)},700)},700);}
// LANG_T=en node src/test_app.js dist/index.html：檢查某個語言，畫面不能漏出中文
function langTest(){const T=box.__t,D=T.D,st=T.st,B=()=>$("body").innerHTML,bad=[],JA=/^(ja|zh)/.test(LGC),chk=(n,h=B())=>{const KEEP=[...D.poi.map(p=>p.z1),...Object.values(T.RG).map(g=>T._j(g.n)),...D.lifts.map(l=>T._j(l.n))].filter(Boolean).sort((a,b)=>b.length-a.length);for(const k of KEEP)h=h.split(k).join("");const t=h.replace(/<svg[\s\S]*?<\/svg>/g,"").replace(/<button[^>]*data-a="lg"[^>]*>[^<]*/g,"").replace(/<[^>]*>/g,"|"),m=JA?null:t.replace(/札幌市中央区南3条西4丁目12/g,"").replace(/[^|]*[ぁ-ヿ][^|]*/g,"").match(/[^|]{0,30}[\u4e00-\u9fff][^|]{0,20}/);if(m)bad.push(n+"："+m[0]);if(!JA&&/[a-z\d]。/i.test(t))bad.push(n+" 中文句號："+t.match(/.{0,20}[a-z\d]。/i)[0]);if(/undefined|NaN|\{\d\}/.test(t))bad.push(n+" 缺值："+t.match(/.{0,30}(undefined|NaN|\{\d\}).{0,20}/)[0])};
if(!["zh-Hans","en"].includes(LGC)){
 const read=n=>JSON.parse(fs.readFileSync(path.join(__dirname,"i18n",n+".json"),"utf8")),dict=read(LGC);
 const parts=s=>(s.match(/\{\d+\}|<\/?(?:b|small|strong)>|<br>/g)||[]).sort().join();
 for(const {id,zh} of read("source"))if(!dict[id]||parts(zh)!=parts(dict[id]))bad.push("缺譯或變數不同 "+id);
}
const days=Array.from({length:7},(_,i)=>new Date(NOW+(i-1)*864e5+324e5).toISOString().slice(0,10)),f=()=>({t:days.flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00")),g:Array.from({length:168},(_,i)=>i%24>12?52:20),s:Array(168).fill(.6),c:Array(168).fill(-9)});T.GO.h={};T.RGS.forEach(g=>g.r.forEach(r=>T.GO.h[r.k]=f()));
D.poi.forEach(p=>{T.poiCard(p);chk("地標 "+p.id)});D.lifts.forEach((l,i)=>{T.liftCard(i);chk("纜車 "+l.n)});Object.values(T.RG).forEach(g=>{T.runCard(g);chk("雪道 "+g.n)});Object.keys(D.stops).forEach(k=>{T.stopCard(k);chk("車站")});D.zones.forEach(z=>{T.zoneCard(z);chk("禁區")});T.home();chk("首頁");T.lost();chk("走丟了");st.me={lat:42.88,lon:140.67,acc:15,at:NOW};T.lost();chk("求援定位");
if(!B().includes("42.88000, 140.67000")||!B().includes("119")||!B().includes("110"))bad.push("求援缺值");
st.me=null;T.home();if(!B().includes("JST")||!B().includes("niseko-lift-status/"))bad.push("首頁缺值");
if(!$("chips").innerHTML.includes("<details"))bad.push("更多入口");
T.picker("a");chk("選地點");T.lgPage();chk("語言");T.hPage();chk("地址");T.camSheet("all","");chk("影像");T.openRoute("poi:park","la:21");chk("路線");for(const w of[NOW-6e5,NOW-9e7,0]){T.LV.wx=w?{H:[{top:true,sn:275,d:10,c:-6,w:"NW5",q:"粉雪",sky:"雪",t:w},{top:false,sn:100,d:0,c:1,w:"---",q:"アイスバーン",sky:"晴れ",t:w}]}:{};T.wbPage("H");chk("手寫看板 "+w)}T.LV.wx={};T.tCard();chk("氣溫");T.newbie();chk("第一次滑雪");T.fdShow("all");chk("美食清單");T.fdCard(0);chk("美食卡");T.pmEnterEx(42.862,140.68,200,300,.02,0);chk("附近雪場");T.pmExitToNiseko(42.862,140.68,200,300,.05,0);chk("按鈕",$("chips").innerHTML);
for(const g of T.RGS){st.g.r=g.id;st.g.b=g.b[0][0];for(const d of[0,1,3]){st.g.d=Math.min(d,2);T.gShow();chk("去哪滑 "+g.id);st.pd=d;T.pShow();chk("粉雪 "+g.id)}T.cPage();chk("人潮 "+g.id);T.pmCard(T.gR()[0].k);chk("雪場卡 "+g.id);T.coShow();chk("教練 "+g.id);T.fxShow();chk("跨雪場平花 "+g.id)}
for(const x of T.TK){T.tkCard(x.k);chk("雪票 "+x.k)}T.PL().push({o:days[2],k:"ns",a:"A",t:510,n:""},{o:days[3],k:"ru",a:"A",t:510,n:""},{o:days[6],k:"ki",a:"A",t:510,n:""});T.plShow();chk("行程表");T.plShot();chk("行程表截圖",$("shot").innerHTML);T.PL().length=0;T.plShow();chk("空行程表");T.PH.k="x";T.home();chk("首頁統計");T.PH.k="";for(const g of T.RGS){st.g.r=g.id;st.g.b=g.b[0][0];T.tkShow();chk("雪票清單 "+g.id)}T.mPage();chk("各雪場");for(const k of T.RM){let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps",k+".js"),"utf8"))(x=>m=x);T.rSet(m);const nm=h=>{let x=h;[...m.runs,...m.lifts,...m.po].flatMap(o=>[o.n,o.e]).filter(Boolean).sort((a,b)=>b.length-a.length).forEach(s=>x=x.split(s.replace(/&/g,"&amp;")).join(""));return x};T.st.sel=null;T.rPage();chk("地圖 "+k,nm(B()));T.rRun(0);chk("地圖雪道 "+k,nm(B()));T.rLift(0);chk("地圖纜車 "+k,nm(B()));if(m.po.length){T.rPoi(0);chk("地圖設施 "+k,[...m.po].flatMap(o=>[o.n,o.e]).filter(Boolean).sort((a,b)=>b.length-a.length).reduce((h,s)=>h.split(s.replace(/&/g,"&amp;")).join(""),nm(B())))}T.rFood();chk("跨雪場美食 "+k,nm(B()));T.lost();chk("地圖走丟 "+k,nm(B()))}T.rOut();
st.fq={d:1,t:null,a:null,p:"calm"};T.flat(false).then(()=>{chk("找平花");console.log(LGC,bad.length?"FAIL "+bad.length+"\n"+[...new Set(bad)].slice(0,12).join("\n"):"語言 OK");process.exit(bad.length?1:0)});setTimeout(()=>{},9e4);throw{lang:1}}
// 粉雪地圖、雪場之間的路、閃亮、人潮推估
async function pmTests(){
 // Simulate async map files at a rotated, off-center pinch point.
 const ce=doc.createElement,head=doc.head;
 doc.createElement=()=>({remove:noop});
 doc.head={appendChild:e=>queueMicrotask(()=>new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),e.src),"utf8"))(box.skiMap))};
 const run=code=>vm.runInContext(code,box);
 try{
  let ok=true;
  for(const k of [...T.RM,"ns"]){
   const ll=T.rR(k).p;
   T.pmEnterEx(...ll,163,339,.031,.65);
   await T.zoomAt(163,339,1.6,.08,true);
   const q=run("S(...geoXY(RZ?.o||D.o,"+JSON.stringify(ll)+"))");
   ok=ok&&(T.RZ()?.k||"ns")===k&&!T.pmOn()&&Math.abs(T.V().r-.73)<1e-8&&Math.abs(T.V().s-.0496)<1e-8&&Math.hypot(q[0]-163,q[1]-339)<.01;
   T.zoomAt(163,339,.6,-.02,true);
   const z=run("S(...pmXY(..."+JSON.stringify(ll)+"))");
   ok=ok&&T.pmOn()&&Math.abs(T.V().r-.71)<1e-8&&Math.hypot(z[0]-163,z[1]-339)<.01;
  }
  t("旋轉後雙指對準旭之丘、Moiwa、二世谷等全 24 張雪道圖，來回保持角度、比例與焦點",()=>ok);
  let edge=true;
  for(const [x,y] of [[39,149],[78,171],[312,145]]){
   const ll=T.rR("ns").p,at=()=>run("S(...geoXY(D.o,"+JSON.stringify(ll)+"))");
   T.pmEnterEx(...ll,x,y,.031,.65);
   await T.zoomAt(x,y,1.6,.08,true);
   const a=at();run("pan(0,0)");await T.zoomAt(x,y,1.03,.02,true);
   const b=at();
   edge=edge&&[a,b].every(q=>Math.hypot(q[0]-x,q[1]-y)<.01);
   T.zoomAt(x,y,.56,-.02,true);
  }
  t("二世谷邊角旋轉縮放，回到雪道圖與繼續滑動都不跳位",()=>edge);
  T.pmEnterEx(...T.rR("as").p,190,355,.032,.4);
  const delayed=T.zoomAt(190,355,1.5,0,true);
  T.zoomAt(190,355,.57,0,true);await delayed;
  t("載入中反向縮小，遲到的圖不能把使用者拉回去",()=>T.pmOn()&&!T.RZ());
  T.rAct("rx")
 }finally{doc.createElement=ce;doc.head=head}
 const sv={...st.g},B=body;
t("粉雪地圖：找粉雪時換成地區地圖，每個雪場都畫上、用路連起來，關掉回到二世谷原本的視角",()=>{T.home();const v0=T.V().s;Object.assign(st.g,{r:"yotei",b:"hf",max:180});st.pw=1;st.pd=0;T.pShow();const on=T.pmOn()&&T.V().s<.05,R=T.PM.R.length==T.gR().length,E=T.PM.E.length==T.PM.R.length,home=!!T.PM.home;T.pmPaint();const hit=T.hits().filter(h=>h.t=="pm").length>=T.PM.R.length;st.pw=0;T.home();return on&&R&&E&&home&&hit&&!T.pmOn()&&T.V().s==v0});
t("路線格式：polyline 解得出來，國道、道道的路牌",()=>{const p=T.pmDec("_p~iF~ps|U_ulLnnqC_mqNvxq`@");const ok=p.length==3&&Math.abs(p[0][0]-38.5)<1e-9&&Math.abs(p[2][1]+126.453)<1e-9;return ok&&T.pmSh("国道5号, 道道66号")[0]=="5"&&T.pmSh("道道66号")[0]=="66"&&T.pmSh("Main St")===null});
t("內建的路：四個地區相鄰雪場都有路線，兩端離雪場不遠；換住處不會沿用舊的路",()=>{let ok=true;for(const g of T.RGS)for(const b of g.b){Object.assign(st.g,{r:g.id,b:b[0],max:180});st.pw=1;T.pShow();for(const e of T.PM.E){if(/_h/.test(e.k))continue;const d=T.RD[e.k];if(!d){ok=false;continue}const p=T.pmDec(d.g),n=(a,x)=>Math.hypot((a[0]-x.ll[0])*111,(a[1]-x.ll[1])*81);ok=ok&&p.length>5&&(n(p[0],e.a)<6&&n(p.at(-1),e.b)<6||n(p[0],e.b)<6&&n(p.at(-1),e.a)<6)}}return ok});
for(const k in T.RD)delete T.RD[k];
await (async()=>{const f=box.fetch,ok=j=>({ok:true,json:async()=>j}),run=async(q,F)=>{const U=[];box.fetch=async u=>{U.push(u);return F(u)};T.hPage();$("hq").value=q;await T.hSearch();return{U,h:$("hr").innerHTML}};
 try{const nomi=[{name:"測試店",lat:"43.06",lon:"141.35",address:{city:"札幌市"}}];
  const a=await run("zzqqxx",u=>{if(/photon/.test(u))throw Error("down");return ok(/nominatim/.test(u)?nomi:[])});t("我的地點：飯店查詢的主要服務掛掉，會換備用的",()=>a.U.some(u=>/nominatim/.test(u))&&a.h.includes("測試店"));
  const b=await run("zzqqxx",u=>{if(/photon|nominatim/.test(u))throw Error("down");return ok([])});t("我的地點：服務沒回應時不說「找不到」",()=>!b.h.includes("<p>找不到這個地點。")&&b.h.includes('class="note"'));
  const c=await run("zzqqxx",u=>ok(/photon/.test(u)?{features:[]}:[]));t("我的地點：真的查過沒有，才說找不到，也不多問備用服務",()=>!c.U.some(u=>/nominatim/.test(u))&&!c.h.includes('class="note"')&&c.h.includes("<p>"));
  const d=await run("Ki hotel",()=>{throw Error("offline")});t("我的地點：完全沒網路，內建名單照樣能選",()=>d.h.includes("木ニセコ"));
  const e=await run("Ki hotel",u=>ok(/photon/.test(u)?{features:[{properties:{name:"木ニセコ",city:"倶知安町"},geometry:{coordinates:[140.7012,42.8633]}}]}:[]));t("我的地點：線上和內建是同一家時只列一次",()=>e.h.split("木ニセコ").length==2);
 }finally{box.fetch=f}})();
await (async()=>{const U=[];box.navigator.onLine=true;box.fetch=async u=>{U.push(u);return{ok:true,json:async()=>({routes:[{geometry:"_p~iF~ps|U_ulLnnqC",duration:600,legs:[{summary:"国道5号"}]}]})}};Object.assign(st.g,{r:"donan",b:"hk",max:180});st.pw=1;st.pd=0;T.pShow();const t0=Date.now();while(T.PM.ld&&Date.now()-t0<9000)await new Promise(r=>setTimeout(r,100));box.fetch=()=>Promise.reject(new Error("offline"));box.navigator.onLine=false;
 t("有網路時向 OSRM 要雪場之間的路，存起來，畫實線和路牌不會出錯",()=>{const ok=T.PM.E.length>0&&T.PM.E.every(e=>T.RD[e.k]&&T.RD[e.k].n=="国道5号")&&U.filter(u=>/osrm/.test(u)).length==T.PM.E.length&&U.filter(u=>!/yukiyama/.test(u)).every(u=>u.startsWith("https://router.project-osrm.org/route/v1/driving/"));T.pmPaint();return ok});
 t("讀過的路不會再要一次",()=>{const n=U.length;T.pShow();return U.length==n});for(const k in T.RD)delete T.RD[k];st.pw=0;T.home()})();
t("人潮推估：連假比平日多，週末比平日多，沒開的不估，小雪場比較少",()=>{const r=T.RGS[0].r.find(x=>x.k=="ns"),sm=T.RGS[0].r.find(x=>x.sm),o=(d,x=r)=>({r:x,d,s:2,pw:0}),c=(d,x)=>T.cEst(o(d,x),600).c;const wd=c(0),pk=c(1),we=c(12),hol=c(14);return pk>wd&&we>wd&&hol>wd&&T.cEst({r,d:0,s:0},600).c<0&&c(0,sm)<wd&&T.cEst({r,d:0,s:2,pw:4},600).c>wd});
t("每個地區的雪場卡和人潮頁都開得起來，標明是推估",()=>{let ok=true;for(const g of T.RGS){if(g.id=="me")continue;Object.assign(st.g,{r:g.id,b:g.b[0][0]});for(const p of[1,0]){st.pw=p;T.cPage();ok=ok&&/推估/.test(B())&&!/undefined|NaN|null/.test(B());T.PM.R.forEach(x=>{T.pmCard(x.k);ok=ok&&/推估/.test(B())&&!/undefined|NaN|null/.test(B())&&T.pmOn()})}}st.pw=0;T.home();return ok});
t("粉雪閃亮在圖示上方，不蓋到下面的名字",()=>[0,1,2,5].every(i=>T.pmSpPts(100,100,32,9,i).every(([x,y])=>y<100&&Math.hypot(x-100,y-100)>=28)));
t("粉雪與天氣動畫：底卡長高會重算視角，切回分頁與開雪場卡不中斷動畫",()=>{Object.assign(st.g,{r:"yotei",b:"hf",max:180});st.pw=1;st.pd=0;$("sheet").offsetHeight=80;T.pShow();const s0=T.PM.sh;$("sheet").offsetHeight=350;T.pShow();const s1=T.PM.sh;T.pmCard("ns");T.cPage();T.pmStop();st.pw=0;T.home();return s0===80&&s1===350&&!T.pmOn()});
t("雙指縮小平滑展開全北海道 26 個雪場，放大回二世谷、從他區縮小也接得上",()=>{T.home();T.V().s=.04;T.zoomAt(200,300,.7,0,true);const entered=T.PM.ex===1&&T.pmOn()&&T.PM.R.length>=25&&/附近雪場/.test(body())&&/留壽都/.test(body())&&/Kiroro/.test(body());T.pmPaint();const hitRu=T.hits().some(h=>h.t=="pm"&&h.k=="ru");T.pmCard("ns");const hasBack=/回二世谷地圖/.test(body());T.pmAct("pwl");const backList=/附近雪場/.test(body());T.V().s=.03;T.zoomAt(200,300,1.5,0,true);const backNs=!T.PM.ex&&!T.pmOn();let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","ru.js"),"utf8"))(x=>m=x);T.rSet(m);T.V().s=.02;T.zoomAt(200,300,.5,0,true);const fromRu=!T.RZ()&&T.PM.ex===1&&T.pmOn();T.rAct("rx");return entered&&hitRu&&hasBack&&backList&&backNs&&fromRu&&!T.PM.ex});
t("縮放自適應粉雪與天氣動畫：總覽明顯、放大看纜車柔和、去哪滑與各雪場雪道圖皆繪製",()=>{const sv2=T.GO.h,ts=Array.from({length:7},(_,i)=>new Date(NOW+(i-1)*864e5+324e5).toISOString().slice(0,10)).flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00")),mk=(o={})=>({t:ts,g:Array(168).fill(o.g??20),s:Array(168).fill(o.s??.8),c:Array(168).fill(o.c??-10),cc:Array(168).fill(o.cc??60),rn:Array(168).fill(o.rn??0)});T.GO.h={};T.gR().forEach(r=>T.GO.h[r.k]=mk());T.GO.h.ki=mk({s:1.2});T.GO.h.ru=mk({s:1.2,g:60});T.home();T.V().s=.06;const aOut=T.wxAmp(0);T.V().s=.45;const aIn=T.wxAmp(0);st.route={legs:[]};const aRt=T.wxAmp(0);st.route=null;const nsW=T.wxOf("ns"),nsR=T.wxNsRuns();T.wxMapPaint("ns",0);st.pw=0;T.gShow();T.pmPaint();let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","ki.js"),"utf8"))(x=>m=x);T.rSet(m);const kiR=T.wxRzRuns(m);T.V().s=.04;const rOut=T.wxAmp(1);T.V().s=1.2;const rIn=T.wxAmp(1);T.rPaint();T.rOut();T.GO.h=sv2;T.home();return aOut===1&&aIn<=.3&&aRt<=.22&&rOut>=.9&&rIn<=.3&&!!nsW&&nsW.o.pw>=3&&nsR.length>=4&&kiR.length>=3});
t("點地區地圖上的雪場會打開那個雪場",()=>{Object.assign(st.g,{r:"central",b:"fu"});st.pw=1;T.pShow();T.pmPaint();const h=T.hits().find(h=>h.t=="pm");T.pmTap([h.x,h.y]);const nm=T.PM.R.find(x=>x.k==h.k).r.n,ok=B().includes(nm)&&/人潮和停車場/.test(B());st.pw=0;T.home();return ok});
t("二世谷沒壓雪的雪道：閃亮在雪道旁邊 16 像素，不蓋雪道；關掉就沒了",()=>{T.home();st.pws=Object.values(T.RG).filter(g=>g.l>1).slice(0,5);const P=T.pwsPts(),seg=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)};const ok=P.length==15&&P.every(p=>{const L=st.pws[p.i].main.p.map(q=>T.S(q[0],q[1]));let m=1e9;for(let j=1;j<L.length;j++)m=Math.min(m,seg([p.x,p.y],L[j-1],L[j]));return m>=10});T.home();return ok&&!st.pws});
t("在雪道圖裡開找粉雪和人潮：還是那張雪道圖，不會被換成地區地圖",()=>{let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","ru.js"),"utf8"))(x=>m=x);T.rSet(m);st.pw=1;T.pShow();T.cPage();T.pmCard(T.PM.R[0].k);const ok=T.RZ()!==null&&!T.pmOn();T.rOut();st.pw=0;T.home();return ok});
t("天氣動畫：大晴天、暴風雪、下雨看預報判斷，卡片寫出來，同時符合時暴風雪優先",()=>{const sv2=T.GO.h,ts=Array.from({length:7},(_,i)=>new Date(NOW+(i-1)*864e5+324e5).toISOString().slice(0,10)).flatMap(d=>Array.from({length:24},(_,h)=>d+"T"+String(h).padStart(2,"0")+":00")),w=(o={})=>({t:ts,g:Array(168).fill(o.g??20),s:Array(168).fill(o.s??0),c:Array(168).fill(-9),cc:Array(168).fill(o.cc??10),rn:Array(168).fill(o.rn??0)});Object.assign(st.g,{r:"yotei",b:"hf",max:180});T.GO.h={};T.gR().forEach(r=>T.GO.h[r.k]=w());T.GO.h.ru=w({s:1.2,g:60,cc:100});T.GO.h.ki=w({rn:.6,cc:90});T.GO.h.te=w({cc:40});
 const R=k=>T.gR().find(r=>r.k==k),bb=!!T.bbOf(R("ns"),0)&&!T.bbOf(R("te"),0)&&!T.bbOf(R("ru"),0),bz=!!T.bzOf(R("ru"),0)&&!T.bzOf(R("ns"),0),rn=!!T.rnOf(R("ki"),0)&&!T.rnOf(R("ns"),0),old=T.bbOf(R("ns"),0)&&(()=>{const x=T.GO.h.ns;delete x.cc;return T.bbOf(R("ns"),0)===null})();
 st.pw=1;st.pd=0;T.pShow();T.pmPaint();const L=T.PM.L,pri=!!L.ru.bz&&!!L.ki.rn&&!L.ki.bb&&!L.te.bb;T.pmCard("ru");const c1=/可能有暴風雪/.test(body())&&!/大晴天/.test(body());T.pmCard("ki");const c2=/可能下雨/.test(body());T.GO.h.ns=w();T.pmCard("ns");const c3=/大晴天/.test(body())&&!/undefined|NaN|null/.test(body());T.GO.h=sv2;st.pw=0;T.home();return bb&&bz&&rn&&old&&pri&&c1&&c2&&c3});
t("第一次滑雪指南與休息逛逛：內容齊全且不引導往有燈處走",()=>{T.newbie();const chipNew=/data-f="new" aria-pressed="true"/.test($("chips").innerHTML);const b=body();T.nbAct("rest");const r=body();st.flt="";T.home();return chipNew&&/第一天怎麼安排/.test(b)&&/按紅色「緊急電話」/.test(b)&&!/往有燈/.test(b)&&/休息、泡湯、逛逛/.test(r)&&/data-a="open"/.test(r)&&!/undefined|NaN|null/.test(b+r)});
t("大字手套模式：切換後更新 html.big 與 localStorage 並可還原",()=>{const LS={};const g=box.localStorage.getItem,p=box.localStorage.setItem,rm=box.localStorage.removeItem;let cls=false;const oldT=doc.documentElement.classList.toggle;doc.documentElement.classList.toggle=(n,v)=>{if(n=="big")cls=!!v};box.localStorage.getItem=k=>LS[k]??null;box.localStorage.setItem=(k,v)=>LS[k]=v;box.localStorage.removeItem=k=>{delete LS[k]};try{T.home();const s0=T.bigOn();T.bigAct();const s1=T.bigOn()&&cls&&LS.nskBig=="1"&&/大字模式：已開/.test(body());T.bigAct();const s2=!T.bigOn()&&!cls&&!LS.nskBig&&/大字模式：已關/.test(body());return !s0&&s1&&s2}finally{doc.documentElement.classList.toggle=oldT;box.localStorage.getItem=g;box.localStorage.setItem=p;box.localStorage.removeItem=rm}});
t("美食：26 家涵蓋四區、修正外帶與早餐時段，含 Village",()=>{const F=T.FOOD,by=n=>F.find(x=>x.n==n),ezo=by("Ezo Seafoods Fresh"),af=by("AFURI Setsu Niseko"),ph=by("POWDERHOOD"),ad=by("An Dining"),gr=by("Graubünden"),tz=by("旭川拉麵 登山軒");return F.length==26&&["H","Z","V","A"].every(r=>F.some(f=>f.r==r))&&F.every(f=>f.la>42.8&&f.la<42.92&&f.lo>140.6&&f.lo<140.73&&f.h&&f.pr&&f.bk&&f.sg&&f.c.length)&&/純外帶/.test(ezo.h)&&/沒有內用/.test(ezo.sg)&&!af.c.includes("bf")&&/11:00/.test(af.h)&&ph.c.includes("bf")&&ad.c.includes("bf")&&/週三、週四公休/.test(gr.h)&&tz.lt===1&&!!by("The Lookout Café")&&!!by("Niseko-yo 餐飲街")});
t("動畫多輪不停、切回重啟、單一排程，減少動態及空畫面不耗影格",()=>{
 const raf=box.requestAnimationFrame,caf=box.cancelAnimationFrame,queue=new Map();let id=0,frames=0;
 try{
  box.requestAnimationFrame=f=>{queue.set(++id,f);return id};box.cancelAnimationFrame=i=>queue.delete(i);
  box.counter=()=>frames++;
  run("pmStop();rM.matches=false;fxJobs=[counter];fxStart();fxStart()");
  const tick=()=>{if(queue.size!==1)throw Error("loop count "+queue.size);const [i,f]=queue.entries().next().value;queue.delete(i);f(clock+=40)};
  for(let i=0;i<900;i++)tick();
  doc.hidden=true;tick();if(queue.size||frames!==900)return false;
  doc.hidden=false;run("fxStart()");tick();if(frames!==901)return false;
  run("rM.matches=true;fxStart()");if(queue.size)return false;
  run("rM.matches=false;fxJobs=[];fxStart()");return !queue.size
 }finally{doc.hidden=false;run("pmStop();rM.matches=true;fxJobs=[]");box.requestAnimationFrame=raf;box.cancelAnimationFrame=caf;delete box.counter}
});
{
 const before={...LV},oldH=T.GO.h,tm=FD.t,oldDay=st.pd;
 try{
  FD.t=Date.parse("2026-12-28T13:45:00+09:00");
  const morning=Date.parse("2026-12-28T07:10:00+09:00");
  LV.wx={H:[{t:morning,top:true,q:"粉雪"}],A:[{t:morning,q:"湿雪"}]};
  T.GO.h=null;
  t("午間官方粉雪獨立於預報與纜車，不虛增新雪評分",()=>run('wxOf("ns").any&&wxOf("ns").o.pw===0&&powderNote(wxOf("ns").o).includes("07:10")'));
  t("只有回報粉雪的雪區閃亮",()=>T.wxNsRuns().length>0&&T.wxNsRuns().every(g=>g.r==="H"));
  t("當日粉雪不套用明天或其他雪場",()=>run('!powderSignal(pEval(rR("ns"),1,jst()))&&!powderSignal(pEval(rR("mo"),0,jst()))&&!pNs(1,jst())'));
  t("午間使用日本時間 09 點的觀測，早上不取未來資料",()=>run('snowHour(Date.now())==="2026122809"&&snowHour(Date.now()-5*36e5)==="2026122808"'));
  LV.wx.H.push({t:FD.t-6e4,q:"湿雪",top:true});
  t("更新的濕雪回報取代早上粉雪",()=>!T.wxOf("ns").any);
  LV.wx={H:[{t:FD.t+1,q:"粉雪"},{t:morning-864e5,q:"粉雪"},{t:FD.t-43200001,q:"粉雪"}]};
  t("不顯示未來、過期與前一天的粉雪回報",()=>run('!nsReports().length&&!wxOf("ns").any'));
  LV.wx={V:[{t:FD.t,q:"パウダースノー"}]};
  FD.t=Date.parse("2026-12-29T00:01:00+09:00");
  t("日本時間午夜切日便清掉舊雪質",()=>run('!nsReports().length'));
 }finally{Object.assign(LV,before);FD.t=tm;T.GO.h=oldH;st.pd=oldDay}
}
const fdOk=await(async()=>{const icons=["ramen","grill","sushi","cafe","cake","lantern","bowl","sun","moon"].map(k=>T.foodIcon(k));const html=fs.readFileSync(file,"utf8");const offs=[0,200,420,660].map(t=>T.fdOff(t,0,1)),steam=[0,300,600].map(t=>T.fdSteam(t,0,1));T.fdShow("all");T.fdPaint();const painted=T.hits().filter(h=>h.t=="food").length>0;const i=T.FOOD.findIndex(f=>f.n=="Bang Bang");T.fdCard(i);const c0=body();const hasNav=/google\.com\/maps\/dir/.test(c0)&&/比羅夫中心/.test(c0)&&!/undefined|NaN|null/.test(c0);await T.hSet("測試住處",42.86,140.703);T.fdCard(i);const c1=body();const dyn=/從測試住處/.test(c1)&&!/從比羅夫中心/.test(c1);T.hAct("hx");let m;new Function("skiMap",fs.readFileSync(path.join(path.dirname(file),"maps","ru.js"),"utf8"))(x=>m=x);T.rSet(m);T.fdOpen();const ru=body();const cross=/留壽都 · 美食/.test(ru)&&/看二世谷的/.test(ru)&&!/Bang Bang/.test(ru);T.rOut();st.flt="";T.home();return painted&&icons.every(s=>s.startsWith("<svg")&&!/<img|https?:/.test(s))&&new Set(offs.map(x=>x.toFixed(2))).size>2&&steam[0]<steam[1]&&steam[1]<steam[2]&&/@keyframes fdBounce/.test(html)&&/@keyframes fdSteam/.test(html)&&/@keyframes fdPop/.test(html)&&/prefers-reduced-motion/.test(html)&&hasNav&&dyn&&cross})();
t("美食圖示、動態距離、Google 導航與跨雪場保護",()=>fdOk);
Object.assign(st.g,sv);st.pw=0;st.pd=0;T.home()}
