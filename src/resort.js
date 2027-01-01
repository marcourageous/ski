/* ---------- 各雪場地圖（二世谷以外） ---------- */
// maps/xx.js 按需讀取：lifts、runs（n 現場名、e 英文、l 1–3 難度 0 沒標、av 平均 mx 最陡 len 長度、ps 8–13 度連續 200 公尺以上的 [長度, 坡度]、of 雪場官方數字）。座標是該雪場自己的公尺
const RM=/*RM*/[],rHas=k=>RM.includes(k),rBtn=(r,p)=>rHas(r.k)?`<button class="bt${p?" p":""}" data-a="rz" data-v="${r.k}">雪道圖</button>`:"";let RZ=null,rTk=0;st.rf=0;
const rLv=l=>l?lv(l):"",rNm=o=>(/^(zh|ja)/.test(LG.c)?o.n||o.e:o.e||o.n)||"沒有名稱",rSub=o=>{const a=rNm(o),b=a==o.n?o.e:o.n;return b&&b!=a?b:""},rR=k=>{for(const g of RGS)for(const r of g.r)if(r.k==k)return r;return null};
// 從某個雪場按「去哪滑／找平花／找粉雪」：車程改從那附近算。打開的雪道圖優先，其次 GPS；回二世谷地圖就還原，自己選過地區就不動
let localBase=null,rG0=null,cxK=null,rP=null,rS=0; // rP 還在讀的雪道圖；rS 讀的途中已經按了別的按鈕，讀完只換地圖不換卡片
function ctxK(){if(rP||RZ)return rP||RZ.k;const m=st.me;if(HM||!m||st.pin||!recent(m.at,120000)||![m.lat,m.lon,m.acc].every(Number.isFinite)||m.acc>75||m.acc<0)return null;const n=Object.keys(NAV).map(k=>[k,hKm(m.lat,m.lon,NAV[k][1],NAV[k][2])]).sort((a,b)=>a[1]-b[1])[0];return n[1]>25||NS4.includes(n[0])?null:n[0]}
function ctx(){const k=ctxK();if(k==cxK)return;cxK=k;localBase=(rP||RZ)&&k&&NAV[k]?k:null;if(!k)return;const c=gR().find(r=>r.k==k);if(c&&c.m<=70)return;let b=null;RGS.forEach(g=>{if(g.id!="me")g.r.forEach(r=>{if(r.k==k)for(const x in r.m)if(!b||r.m[x]<b[2])b=[g.id,x,r.m[x]]})});if(!b||c&&c.m<=b[2])return;if((rP||RZ)&&!rG0)rG0={r:st.g.r,b:st.g.b,t:st.g.t,max:st.g.max};Object.assign(st.g,{r:b[0],b:b[1],t:null,max:Math.max(st.g.max,[60,90,120,180].find(v=>v>=b[2])||180)});gSave();say(`車程改從${gB()[1]}算`)}
function rOut(){if(RZ){RZ=null;if(["rr","rl","rp"].includes(st.sel?.t))st.sel=null;cxK=null;localBase=null;if(rG0){Object.assign(st.g,rG0);rG0=null}$("tp").style.display=""}}
// Map files call skiMap(data). Route responses by resort, not request order.
const mapWait=new Map(),mapCache=new Map();
window.skiMap=m=>mapWait.get(m?.k)?.finish(m);
function readMap(k){
 if(mapCache.has(k))return Promise.resolve(mapCache.get(k));
 if(mapWait.has(k))return mapWait.get(k).task;
 const e=document.createElement("script");let resolve;
 const task=new Promise(ok=>resolve=ok);
 function finish(m){
  if(mapWait.get(k)?.task!==task)return;
  clearTimeout(timer);e.remove();mapWait.delete(k);
  if(m){
   if(mapCache.size>=4)mapCache.delete(mapCache.keys().next().value);
   mapCache.set(k,m)
  }
  resolve(m)
 }
 const timer=setTimeout(()=>finish(null),15000);
 mapWait.set(k,{task,finish});e.onerror=()=>finish(null);e.src="maps/"+k+".js";
 document.head.appendChild(e);return task
}
// Compare all nearby resorts first. Never let the Niseko catchment swallow Asahigaoka or Moiwa.
const geoResorts=[...new Map(RGS.flatMap(g=>g.r.map(r=>[r.k,r]))).values()];
function zoomTarget(ll){
 let best=null,d=Infinity;
 for(const r of geoResorts){
  const km=hKm(...ll,...r.p);
  if(km<d){best=r;d=km}
 }
 return best&&d<=(best.k=="ns"?5:3.5)?best:null
}
// 最遠看 hokkaido.webp；放大到一半換成地形磚 t欄-列.webp（maps_tiles.py），看得到的才讀
const GT0=new Map(/*TILES*/[].map(k=>[k,null]));
// 每張細部地圖都淡成圓形再疊上去，方形的邊永遠看不到。只算一次，記在圖片上
function soft(im,b,al=1){
 if(!im.complete||!im.naturalWidth||al<=0)return;
 if(!im.so){const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement("canvas"),g=c.getContext?.("2d");if(!g?.createRadialGradient)im.so=im;else{
  c.width=w;c.height=h;g.drawImage(im,0,0);g.globalCompositeOperation="destination-in";g.setTransform(w/2,0,0,h/2,w/2,h/2);
  const q=g.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=10;i++){const t=i/10;q.addColorStop(.35+.63*t,`rgba(0,0,0,${1-t*t*(3-2*t)})`)}
  g.fillStyle=q;g.fillRect(-1,-1,2,2);im.so=c}}
 cx.globalAlpha=Math.min(1,al);cx.drawImage(im.so,b[0],b[1],b[2]-b[0],b[3]-b[1]);cx.globalAlpha=1
}
function geoBackdrop(o){if(!o)return;
 if(!PMB.src){PMB.onload=draw;PMB.src="maps/hokkaido.webp"}
 if(PMB.complete&&PMB.naturalWidth){const[x,y]=geoXY(o,[45.7,139.2]);cx.drawImage(PMB,x,y,6.8*o[2],4.5*o[3])}
 const s=V.s;if(s<.0045)return;
 const C=[[0,0],[W,0],[0,H],[W,H]].map(p=>geoAt(o,U(...p))),la=C.map(p=>p[0]),lo=C.map(p=>p[1]),lim=(v,m)=>Math.max(0,Math.min(m,Math.floor(v))),c0=lim((Math.min(...lo)-139.2)/.4,16),c1=lim((Math.max(...lo)-139.2)/.4,16),r0=lim((45.7-Math.max(...la))/.3,14),r1=lim((45.7-Math.min(...la))/.3,14),e=.6/s; // 一定要限制在 17×15 格內，換地圖的那一瞬間座標可能很離譜
 cx.globalAlpha=Math.min(1,(s-.0045)/.0025);
 for(let c=c0;c<=c1;c++)for(let r=r0;r<=r1;r++){const k=c+"-"+r;if(!GT0.has(k))continue;let m=GT0.get(k);
  if(!m){m=new Image();m.onload=draw;m.onerror=()=>GT0.set(k,null);m.src="maps/t"+k+".webp";GT0.set(k,m)}
  if(m.complete&&m.naturalWidth){const[x,y]=geoXY(o,[45.7-r*.3,139.2+c*.4]);cx.drawImage(m,x-e/2,y-e/2,.4*o[2]+e,.3*o[3]+e)}}
 cx.globalAlpha=1
}
function nearPins(){
 const o=RZ?RZ.o:D.o;if(!o)return;
 for(const r of geoResorts){
  if(r.k===(RZ?.k||"ns")||!(rHas(r.k)||r.k=="ns"))continue;
  const q=S(...geoXY(o,r.p));if(!vis(q,0))continue;
  pill(q[0],q[1],r.n,{bg:"#fff",bd:"#1b6493",c:"#114875",f:12,hit:{t:"near",k:r.k}})
 }
}
let zoomRequest=null;
function cancelZoomLoad(){zoomRequest=null}
async function zoomLoad(k,px,py){
 if(zoomRequest?.k===k){Object.assign(zoomRequest,{px,py});return}
 const req=zoomRequest={k,px,py,from:pmOn()?PM.o:RZ?.o||D.o};
 const m=await readMap(k);
 if(req!==zoomRequest)return;
 zoomRequest=null;
 if(!m)return say("讀不到雪道圖。第一次打開需要網路。");
 const o=pmOn()?PM.o:RZ?.o||D.o;
 if(o!==req.from||st.route||st.mark)return;
 const ll=geoAt(o,U(req.px,req.py));
 if(zoomTarget(ll)?.k!==k)return;
 const {s,r}=V;
 cancelAnimationFrame(anim);anim=0;over=false;rTk++;rP=null;
 if(RZ)rOut();
 PM.ex=PM.in=PM.sh=0;PM.k="";st.flt="";
 const m0=st.tab,keep=fwAsk=="place"||FWT.includes(m0)&&m0!="maps";
 rSet(m);RZ.gesture=true;if(!keep)rPage(1);else if(m0=="wb")wbPage(k,1);else if(m0=="tick"&&TKK[k])tkCard(k);else if(m0=="coach"){st.co.k=k;coShow()}else if(m0=="cam")fwCam(k);
 anchorAt(geoXY(RZ.o,ll),req.px,req.py,s,r)
}
async function rOpen(k){track("resort",k);
 cancelZoomLoad();
 const r=rR(k),t=++rTk;if(!r||!rHas(k))return;
 const changing=!RZ||RZ.k!=k;
 if(changing){
  say("讀取雪道圖…");rP=k;
  const m=await readMap(k);if(t!=rTk)return;rP=null;
  if(!m){localBase=null;cxK=null;return say("讀不到雪道圖。第一次打開需要網路。")}
  PM.ex=PM.in=PM.sh=0;PM.k="";rSet(m);
  if(rS==t)return rFit()
 }
 rPage(1);rFit(changing)
}
// 道路和建築的座標是差值
const rDl=g=>{const o=[];let x=0,y=0;for(let i=0;i<g.length;i+=2){x+=g[i];y+=g[i+1];o.push([x,y])}return o};
function rSet(m){$("hint").classList.remove("on");
  if(!m.all){for(const o of m.runs)if(o.ps&&!(o.ps[0]>=FLEN&&o.ps[1]>FMIN&&o.ps[1]<=FMAX))delete o.ps;
  for(const o of[...m.lifts,...m.runs]){o.p=pts(o.g);o.q=path(o.p)}m.all=new Path2D();m.runs.forEach(o=>m.all.addPath(o.q));m.im=new Image();m.im.onload=draw;m.im.src=`maps/${m.k}.webp`;m.ib=new Image();m.ib.onload=draw;m.ib.src="data:image/webp;base64,"+m.bi;m.B=m.B||m.b;m.po=(m.po||[]).map(([t,n,e,x,y,c])=>({t,n,e,x,y,c}));m.R=[0,1,2].map(()=>new Path2D());m.rn=[];(m.rd||[]).forEach(([c,n,g])=>{const p=rDl(g);m.R[c].addPath(path(p));if(n)m.rn.push([c,n,p,plen(p)])});m.rn.sort((a,b)=>b[3]-a[3]);m.bp=new Path2D();(m.bd||[]).forEach(g=>m.bp.addPath(path(rDl(g),1)));}m.gesture=false;RZ=m;st.route=null;st.sel=null;st.ftp=null;st.rf=0;$("tp").style.display="none";pmAnim();rLive(m.k);const r0=rR(m.k);if(r0&&!forecastOf(r0)&&navigator.onLine!==false)Promise.allSettled([gLoad(false,[r0]),pJma()]).then(()=>{if(RZ&&RZ.k==m.k){pmAnim();draw()}})}
const rFit=(now=false)=>fit(boundsOf([].concat(...RZ.lifts.map(o=>o.p),...RZ.runs.map(o=>o.p))),{m:14,up:1,rz:1,now}),rNow=()=>gSt({s:-1,why:""},rR(RZ.k),0,jst()),rNum=o=>`${o.av}°・${dtx(o.len)}`;
function rPage(mn){const r=rR(RZ.k),x=rNow(),R=RZ.runs.map((o,i)=>[o,i]).filter(([o])=>!st.rf||o.ps),of=RZ.runs.filter(o=>o.of).length;st.sel=null;
 sheet(`<div data-peek><div class="hd"><div><h2>${esc(r.n)}雪道圖</h2>${powderNote({r,d:0})}${rNoBoard(RZ.k)?`<div>${RZ.lifts.length} 條纜車、${RZ.runs.length} 條雪道${""}</div>`:""}${x.gusty?`<div>${esc(x.why)}</div>`:""}</div>${X}</div>${hHtml(RZ.k,0)}${rBox(RZ.k)}</div><div>${tkLine(RZ.k)}</div><div class="acts">${gNav(r,1)}${tkBtn(r)}<a class="bt" target="_blank" rel="noopener" href="${r.u}">${gU(r)}</a><button class="bt" data-a="rx">回二世谷地圖</button></div>${r.nt?`<div class="note">${r.nt}</div>`:""}
 <h3>纜車</h3><div id="rll">${rLifts()}</div>
 <h3>${"雪道"}（${RZ.runs.length}）</h3><div class="seg">${[[0,"全部"],[1,"適合平花的坡度"]].map(([v,n])=>`<button data-a="rf" data-v="${v}" aria-pressed="${st.rf==v}">${n}</button>`).join("")}</div>${st.rf?`<p class="mut">有連續 ${FLEN} 公尺以上、${FMIN}–${FMAX}° 的路段。${GTK[r.k]?`平花玩家推薦過${esc(r.n)}。`:"沒找到平花玩家推薦這個雪場，只是坡度符合。"}</p>`:""}
 ${foldList(R.map(([o,i])=>`<button class="row" data-a="rr" data-v="${i}"><span class="ic gw">${rLv(o.l)}</span><span><b>${esc(rNm(o))}</b><span class="mut">平均 ${o.av}°・最陡 ${o.mx}°・${dtx(o.len)}${st.rf?`<br>練習段 ${dtx(o.ps[0])}，${o.ps[1]}°`:""}</span></span></button>`),20,"rzR")||"<p>沒有符合的雪道。</p>"}
 ${rPois()}
 <p class="mut">位置和難度來自 OpenStreetMap，可能和今年的雪場不同，以現場標示為準。${of?`${of} 條雪道的坡度和長度是雪場官方數字，其他用地形算。`:"坡度和長度用地形算的，局部可能更陡。"}這裡沒有路線規劃，也看不到單條雪道有沒有開。</p>`,{mini:!!mn});tab("maps");draw()}
const rTy=o=>`<span class="tag" style="background:${o.t=="g"?"#1f2f46":"#52657d"}">${o.t=="g"?"車廂":o.t=="c"?"吊椅":"拖牽"}</span>`,rBack='<button class="bt" data-a="rp">回雪道清單</button>';
function rRun(i){const o=RZ.runs[i],s=rSub(o);st.sel={t:"rr",i};sheet(`<div data-peek><div class="hd"><div>${rLv(o.l)}<h2>${esc(rNm(o))}</h2>${s?`<div class="mut">${esc(s)}</div>`:""}</div>${X}</div><div class="fi"><div><b>${o.av}°</b><span>平均坡度</span></div><div><b>${o.mx}°</b><span>最陡</span></div><div><b>${dtx(o.len)}</b><span>長度</span></div></div></div><p class="mut">${o.of?"雪場官方數字。":"雪場沒公布，用地形算的，局部可能更陡。"}</p><p>海拔 ${o.z[0]} → ${o.z[1]} 公尺。</p>${o.l==3?'<div class="note">官方黑線，初學者不要進。</div>':""}${o.ps?`<p><b>練平花：</b>有一段 ${dtx(o.ps[0])}、約 ${o.ps[1]}° 的坡度適合。${GTK[RZ.k]?"":"沒找到平花玩家推薦這裡。"}</p>`:""}<div class="acts">${rBack}</div>`,{mini:false});fit(boundsOf(o.p),{max:.7,m:40,rz:1})}
function rLift(i){const o=RZ.lifts[i],s=rSub(o);st.sel={t:"rl",i};sheet(`<div data-peek><div class="hd"><div>${rTy(o)}<h2>${esc(rLn(o,rBoard(RZ.k)?.on[i]))}</h2>${s?`<div class="mut">${esc(s)}</div>`:""}</div>${X}</div><div id="rls">${rLiftNow(i)}</div></div><p>長 ${o.len} 公尺，從海拔 ${o.z[0]} 上到 ${o.z[1]} 公尺。</p><div class="acts">${rBack}</div>`,{mini:false});fit(boundsOf(o.p),{max:.6,m:40,rz:1})}
const rMe=()=>{const m=st.me;return m&&m.lat!=null?{x:(m.lon-RZ.o[1])*RZ.o[2],y:(RZ.o[0]-m.lat)*RZ.o[3],acc:m.acc}:null};
function rLoc(){const m=rMe();if(!m)return;const b=RZ.b;if(m.x<b[0]||m.x>b[2]||m.y<b[1]||m.y>b[3])return say("你現在不在這個雪場範圍");V.s=Math.max(V.s,.4);fly({x:m.x,y:m.y})}
// Resort maps are often small on a phone: a running lift must stay wide enough to see its stripes move.
const rW=(o,s)=>Math.max(liftW(o,s),o.t=="g"?5.5:4.2);
function rPaint(){cx.setTransform(1,0,0,1,0,0);cx.fillStyle="#d5e3e6";cx.fillRect(0,0,cv.width,cv.height);world();cx.imageSmoothingQuality="high";const b=RZ.b,b2=RZ.B,s=V.s,px=v=>v/s;geoBackdrop(RZ.o);soft(RZ.ib,b2,(s-.03)/.04);soft(RZ.im,b,(s-.03)/.05);cx.lineCap="round";cx.lineJoin="round";
 // 周邊：建築、道路（小路放大才畫）
 if(s>.09){cx.fillStyle="#b9a896";cx.fill(RZ.bp);cx.strokeStyle="#8d7c6b";cx.lineWidth=px(.7);cx.stroke(RZ.bp)}
 // 路只有周邊幾公里的資料：越靠近邊緣越淡，不會整排斷在方框上
 const rdX=(b2[0]+b2[2])/2,rdY=(b2[1]+b2[3])/2,rdR=Math.min(b2[2]-b2[0],b2[3]-b2[1])/2,rdC=k=>{const g=cx.createRadialGradient?.(rdX,rdY,rdR*.55,rdX,rdY,rdR);if(!g?.addColorStop)return k;g.addColorStop(0,k);g.addColorStop(1,k+"00");return g};
 for(const[c,w,a,z]of[[2,3.2,"#ffffff",.05],[1,4.4,"#fff3c9",.018],[0,6,"#ffe08a",0]])if(s>z){cx.strokeStyle=rdC(c==2?"#a9b6c2":"#c99a3a");cx.lineWidth=px(w*(s<.05?.6:1)+1.6);cx.stroke(RZ.R[c]);cx.strokeStyle=rdC(a);cx.lineWidth=px(w*(s<.05?.6:1));cx.stroke(RZ.R[c])}
 cx.strokeStyle="#ffffffd8";cx.lineWidth=Math.max(px(3.4),Math.min(30,px(9)));cx.stroke(RZ.all);const w=s<.09?1.5:s<.2?2:s<.5?2.7:3.6,col=l=>LC[l]||"#64748b";RZ.runs.forEach(o=>{if(st.rf&&!o.ps)cx.globalAlpha=.3;cx.strokeStyle=col(o.l);cx.lineWidth=px(w);cx.stroke(o.q);cx.globalAlpha=1});
 if(s>.3)RZ.runs.forEach(o=>{const n=Math.max(1,Math.floor(plen(o.p)*s/130));cx.fillStyle=col(o.l);for(let i=1;i<=n;i++){const a=along(o.p,i/(n+1)+.04),k=5.4/s,c=Math.cos(a[2]),d=Math.sin(a[2]);cx.beginPath();cx.moveTo(a[0]+c*k*1.5,a[1]+d*k*1.5);cx.lineTo(a[0]-c*k-d*k,a[1]-d*k+c*k);cx.lineTo(a[0]-c*k+d*k,a[1]-d*k-c*k);cx.fill()}});
 // Lines carry the official state: moving stripes run, solid colours wait or stand still, dashes are unknown.
 const bd=rBoard(RZ.k),LS=RZ.lifts.map((o,i)=>bd?.on[i]?.s||"");
 RZ.lifts.forEach((o,i)=>{const w=rW(o,s),k=LS[i];cx.strokeStyle="#fff";cx.lineWidth=px(w+2.4);cx.stroke(o.q);cx.strokeStyle=LCOL[k]?.[0]||"#64748b";cx.lineWidth=px(w);if(!k)cx.setLineDash([px(5),px(5)]);cx.stroke(o.q);cx.setLineDash([])});
 stripes(px,s,RZ.lifts.map((o,i)=>[o,LCOL[LS[i]]]),1,rW);
 const S1=st.sel&&(st.sel.t=="rr"?RZ.runs[st.sel.i]:st.sel.t=="rl"?RZ.lifts[st.sel.i]:null);if(S1){cx.strokeStyle="#ffc21a";cx.lineWidth=px(11);cx.globalAlpha=.75;cx.stroke(S1.q);cx.globalAlpha=1;cx.strokeStyle=st.sel.t=="rl"?LCOL[LS[st.sel.i]]?.[0]||"#64748b":col(S1.l);cx.lineWidth=px(4.5);cx.stroke(S1.q)}
 cx.setTransform(dpr,0,0,dpr,0,0);boxes=[];hits=[];const me=rMe();if(me){const q=S(me.x,me.y);take(q[0]-15,q[1]-15,q[0]+15,q[1]+15)}
 const lab=(o,t,op,on,min,off=0)=>{const L=plen(o.p);if(!on&&L*s<min)return;for(const T of t)for(const k of[.5,.33,.67,.2,.8])for(const e of off?[off,-off]:[0]){const m=along(o.p,k),q=S(m[0],m[1]),a=m[2]+V.r,x=q[0]-Math.sin(a)*e,y=q[1]+Math.cos(a)*e;if(!vis([x,y],-6))continue;if(pill(x,y,T,{a,...op,force:on&&k==.5}))return}};
 RZ.lifts.map((o,i)=>[o,i]).sort((a,b)=>rRun1(LS[b[1]])-rRun1(LS[a[1]])||(b[0].t=="g")-(a[0].t=="g")||b[0].len-a[0].len).forEach(([o,i])=>{const k=LS[i],v=bd?.on[i],off=k&&!rRun1(k);if(o.n||o.e||v)lab(o,[rLn(o,v)+(k=="STANDBY"?" · "+"準備中":off?"・停":"")],{bg:off?"#71808e":"#15181d",bd:LCOL[k]?.[1]||"#fff",f:s<.2?11.5:13,hit:{t:"rl",i}},S1==o,s<.3?56:40,(s<.2?11.5:13)/2+8+rW(o,s)/2)});
 // Keep every other label off the running lifts, or the moving stripes disappear under them.
 RZ.lifts.forEach((o,i)=>{if(!LCOL[LS[i]]?.[1])return;const n=Math.max(2,Math.round(plen(o.p)*s/11));for(let j=0;j<=n;j++){const m=along(o.p,j/n),q=S(m[0],m[1]);if(vis(q,0))boxes.push([q[0]-3,q[1]-3,q[0]+3,q[1]+3,1])}});
 RZ.runs.map((o,i)=>[o,i]).sort((a,b)=>!!(b[0].n)-!!(a[0].n)||b[0].len-a[0].len).forEach(([o,i])=>{if(st.rf&&!o.ps)return;const n=o.n||o.e?rNm(o):"",a=`${n} ${o.av}° ${o.len}m`.trim(),c=`${n} ${o.av}°`.trim();lab(o,s<.24?[c]:[a,c],{c:col(o.l),bg:"#fffffff0",bd:col(o.l),f:s<.3?11:12.5,dot:o.l||undefined,hit:{t:"rr",i}},S1==o,n?46:70)});
 // Keep the resort identifiable when even its longest run is too short for a label.
 if(!S1&&RZ.o&&s<.28){
  const center=S((b[0]+b[2])/2,(b[1]+b[3])/2),name=rR(RZ.k)?.n;
  if(name&&vis(center,0)){
   const offset=Math.min(78,22+(b[3]-b[1])*s*.4);
   for(const dy of [-offset,offset,-32,32]){
    if(pill(center[0],center[1]+dy,name,{bg:"#113857",bd:"#e5f6ff",f:13}))break
   }
  }
 }
 // 設施圖示和路牌：雪道和纜車名字先放，剩下的位置才給它們
 if(s>.07)RZ.po.forEach((o,i)=>{const q=S(o.x,o.y);if(!vis(q,-4)||s<.2&&!["park","wc","rail"].includes(o.t))return;const[g,c]=RPT[o.t],w=s>.2?20:17,sel=st.sel&&st.sel.t=="rp"&&st.sel.i==i;const bx=[q[0]-w/2,q[1]-w/2,q[0]+w/2,q[1]+w/2];if(!sel&&!free(...bx))return;take(...bx);cx.fillStyle=c;cx.strokeStyle=sel?"#ffc21a":"#fff";cx.lineWidth=sel?4:2;cx.beginPath();cx.roundRect(q[0]-w/2,q[1]-w/2,w,w,5);cx.fill();cx.stroke();cx.fillStyle="#fff";cx.font=`800 ${g=="WC"?9:12}px system-ui`;cx.textAlign="center";cx.textBaseline="middle";cx.fillText(g,q[0],q[1]+.5);hits.push({x:q[0],y:q[1],w:15,h:15,t:"rp",i});if((s>.45||sel)&&(o.n||o.e))pill(q[0],q[1]+w/2+9,rNm(o),{c:c,bg:"#fffffff0",f:11,hit:{t:"rp",i}})});
 let nr=0;for(const[c,n,p]of RZ.rn){if(nr>7)break;if(c&&s<.05)continue;const m=along(p,.5),q=S(m[0],m[1]);if(Math.hypot(m[0]-rdX,m[1]-rdY)>rdR*.85)continue;if(vis(q,-12)&&pill(q[0],q[1],n.replace("*",""),{bg:n[0]=="*"?"#2563c9":"#2f8a4f",bd:"#fff",c:"#fff",f:10.5}))nr++}
 if(me){const q=S(me.x,me.y);cx.fillStyle="#fff";cx.beginPath();cx.arc(q[0],q[1],11.5,0,TAU);cx.fill();cx.fillStyle="#1565d8";cx.beginPath();cx.arc(q[0],q[1],8,0,TAU);cx.fill()}
 wxMapPaint(RZ.k,1);
 ndl();const m=[50,100,200,500,1000,2000].find(m=>m*s>46)||2000;$("scale").style.width=m*s+"px";$("scale").firstChild.textContent=m>=1000?m/1000+" 公里":m+" 公尺"}
// 周邊設施：[圖示字, 顏色]；資料是 OpenStreetMap，離纜車 900 公尺內
const RPT={park:["P","#1d5fc4"],wc:["WC","#0f766e"],food:["🍴","#c2410c"],cafe:["☕","#9a5b1f"],rent:["🎿","#7c3aed"],info:["i","#0369a1"],aid:["✚","#b91c1c"],bus:["🚌","#1e6fc0"],rail:["🚉","#374151"],stay:["🛏","#7a5230"],shop:["🛍","#a21caf"],view:["👁","#4d7c0f"]},RPN=()=>({park:"停車場",wc:"廁所",food:"餐廳",cafe:"咖啡",rent:"租借",info:"詢問處",aid:"診所・醫院",bus:"公車站",rail:"車站",stay:"住宿",shop:"商店",view:"展望點"});
const rLL=o=>[RZ.o[0]-o.y/RZ.o[3],RZ.o[1]+o.x/RZ.o[2]],rNear=o=>RZ.lifts.map(l=>[l,dist([o.x,o.y],l.p[0])]).sort((a,b)=>a[1]-b[1])[0],rPn=o=>o.n||o.e?rNm(o):RPN()[o.t];
function rPoi(i){const o=RZ.po[i];if(!o)return;const s=rSub(o),[l,d]=rNear(o),[la,lo]=rLL(o).map(v=>v.toFixed(6));st.sel={t:"rp",i};sheet(`<div data-peek><div class="hd"><div><span class="tag" style="background:${RPT[o.t][1]}">${RPN()[o.t]}</span><h2>${esc(rPn(o))}</h2>${s?`<div class="mut">${esc(s)}</div>`:""}</div>${X}</div><div class="acts"><a class="bt p" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${la},${lo}">導航到這裡</a><a class="bt" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${la},${lo}">在 Google 地圖看</a>${rBack}</div></div><p>離${esc(rNm(l))}山下站直線 ${dtx(d)}。</p>${o.c?`<p>約 ${o.c} 個車位。</p>`:""}<p class="mut">位置來自 OpenStreetMap，營業時間和今年有沒有開要看官網。</p>`,{mini:false});fly({x:o.x,y:o.y,s:Math.max(V.s,.35)});draw()}
const rPois=()=>{const L=RZ.po.map((o,i)=>[o,i]);if(!L.length)return"";const N=RPN();return`<h3>山下設施</h3>${Object.keys(RPT).map(t=>{const q=L.filter(([o])=>o.t==t);return q.length?`<details><summary>${N[t]}（${q.length}）</summary>${q.map(([o,i])=>`<button class="row" data-a="ro" data-v="${i}"><span><b>${esc(rPn(o))}</b><span class="mut">離纜車直線 ${dtx(rNear(o)[1])}${o.c?`・約 ${o.c} 個車位`:""}</span></span></button>`).join("")}</details>`:""}).join("")}`};
// 二世谷的電話和基地在別的雪場沒用，另外寫

function rTap(p){for(const h of hits.slice().reverse())if(Math.abs(p[0]-h.x)<=h.w+3&&Math.abs(p[1]-h.y)<=h.h+3)return h.t=="rr"?rRun(h.i):h.t=="rl"?rLift(h.i):h.t=="rp"?rPoi(h.i):0;const u=U(...p);let b=[15/V.s,null];RZ.lifts.forEach((o,i)=>{const d=lineD(u,o.p);if(d<b[0])b=[d,()=>rLift(i)]});RZ.runs.forEach((o,i)=>{const d=lineD(u,o.p)+2/V.s;if(d<b[0])b=[d,()=>rRun(i)]});if(b[1])b[1]();else if(st.sel)rPage()}
function rSearch(q){const n=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/\s/g,""),k=n(q);return RZ.runs.map((o,i)=>[o,i]).filter(([o])=>n(o.n+o.e).includes(k)).slice(0,30).map(([o,i])=>`<button class="row" data-a="rr" data-v="${i}"><span class="ic gw">${rLv(o.l)}</span><span><b>${esc(rNm(o))}</b><span class="mut">${esc(rR(RZ.k).n)}・${rNum(o)}</span></span></button>`).join("")}
// 全部雪場地圖
function mPage(){rOut();const seen=new Set();sheet(`<div data-peek><div class="hd"><div><h2>各雪場雪道圖</h2><div>北海道 ${RM.length+1} 個雪場，每條雪道都有坡度和長度</div></div>${X}</div>${fwTip()}<div class="acts">${NS4.map(z=>`<button class="bt p" data-a="nz" data-v="${z}">${RN[z]}</button>`).join("")}</div></div>${RGS.filter(g=>g.id!="me").map(g=>{const L=g.r.filter(r=>rHas(r.k)&&!seen.has(r.k)&&seen.add(r.k));return L.length?`<h3>${g.n}</h3><div class="lg">${L.map(r=>`<button class="bt" data-a="rz" data-v="${r.k}">${esc(r.n)}</button>`).join("")}</div>`:""}).join("")}<p class="mut">打開過的雪場會存在手機裡，沒網路也能看。</p>`,{mini:false});tab("maps");fwMap();draw()}
function rAct(a,v){if(a=="rz"){rOpen(v)}else if(a=="rr")rRun(+v);else if(a=="rl")rLift(+v);else if(a=="ro")rPoi(+v);else if(a=="rv")rLive(v,1);else if(a=="rf"){st.rf=+v;rPage()}else if(a=="rp"){rPage();rFit()}else if(a=="rx"){PM.ex=0;PM.in=0;PM.sh=0;PM.k="";cancelZoomLoad();rOut();home();fit(ALL,{now:1,m:6,up:1})}}
