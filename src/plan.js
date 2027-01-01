/* ---------- 行程表：先排幾天，做成一張可以截圖的小表 ---------- */
// nskPl：[{o:"2026-12-28",k:雪場代號,a:二世谷哪一區 H/Z/V/A,t:出發分鐘,n:備註}]，只存在這支手機。住處用「我的地點」，沒填就當住比羅夫
// 二世谷且住在山下：用路線規劃算接駁車；其他：開車時間。雪況、風是預報，最多看得到 6 天內
let PL=[];try{const a=JSON.parse(localStorage.getItem("nskPl")||"[]");if(Array.isArray(a))PL=a.filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.o)&&typeof x.k=="string").map(x=>({o:x.o,k:x.k,a:NS4.includes(x.a)?x.a:"A",t:Number.isFinite(x.t)?x.t:510,n:hCl(x.n||"")}))}catch(e){}
const plSave=()=>{PL.sort((a,b)=>a.o<b.o?-1:1);try{localStorage.setItem("nskPl",JSON.stringify(PL))}catch(e){}},plOff=o=>Math.round((Date.parse(o+"T00:00Z")-Date.parse(addDay(0)+"T00:00Z"))/864e5),plUp=()=>PL.filter(x=>plOff(x.o)>=0&&rR(x.k));
const plDt=o=>{const d=new Date(o+"T12:00Z");let w="";try{w=new Intl.DateTimeFormat(LG.c,{weekday:"short",timeZone:"UTC"}).format(d)}catch(e){}return[`${d.getUTCMonth()+1}/${d.getUTCDate()}`,w]};
// 從住處開車幾分；沒填住處時只有二世谷地區有數字
const plMin=x=>{if(HM)return x.k=="ns"?HM.t[x.a]:HM.t[x.k];const r=RGS.find(g=>g.id=="yotei").r.find(r=>r.k==x.k);return r?r.m.hf:null};
const plNav=x=>{const n=x.k=="ns"?x.a:x.k;return NAV[n]?`https://www.google.com/maps/dir/?api=1&travelmode=driving${HM?"&origin="+HM.la+","+HM.lo:""}&destination=${encodeURIComponent(NAV[n][0])}`:""};
// 所有行程裡的雪場都要有預報，不管在哪個地區
async function plLoad(){const K=[...new Set(plUp().map(x=>x.k))].map(rR);return K.length?gLoad(0,K):true}
function plArrival(o,m){
 const date=new Date(Date.parse(o+"T00:00Z")+m*60000);
 return (m>=1440?(date.getUTCMonth()+1)+"/"+date.getUTCDate()+" ":"")+fm(m%1440);
}
function plRow(x){const d=plOff(x.o),r=rR(x.k),m=plMin(x),o=pEval({...r,m:x.k=="ns"&&hNear()?0:m||0},d,d?540:jst()),R={x,d,r,o,go:[],back:"",nm:r.n};
 if(x.k=="ns"){R.nm=`${r.n}・${RN[x.a]}`;const h=hNear();if(h){const fd=st.fd,fh=st.fh;st.fd=d;st.fh=x.t;try{const g=solve(h,BASE[x.a][0],x.t,o2);if(g){R.go=[`${fm(x.t)} 出發，${fm(g.arr)} 到`,legTxt(g)];R.bus=g.legs.some(l=>l.k=="bus")}else R.go=["這個時間到不了，換時間"];const b=latest(BASE[x.a][0],h,{max:2,mode:"any"},true);if(g)R.back=b!=null&&b>=g.arr?`最晚 ${fm(b)} 離開`:"沒有回程"}finally{st.fd=fd;st.fh=fh}}}
 if(!R.go.length)R.go=m==null?["先填住處才算得出車程"]:[`${fm(x.t)} 出發，約 ${plArrival(x.o,x.t+m)} 到`,gDr({m})];
 // 6 天外沒有預報
 R.f=o.H.length?1:0;R.cl=!!o.cl;R.sn=o.pw?`新雪${o.snow<1?"不到 1":"約 "+Math.round(o.snow)} 公分`:"";R.c=o.pw?deg(o.tn):"";const w=R.f&&(bzOf(r,d)?"可能暴風雪":rnOf(r,d)?"可能下雨":o.s>0&&bbOf(r,d)?"大晴天":"");R.w=w||"";const e=o.s!=0&&!o.cl?cEst(o,540):null;R.p=e?`人潮${cWd(e.c)}`:"";return R}
const plSnow=R=>R.cl?"不在營業期間":!R.f?"還沒有預報":[R.o.pw?pFl(R.o.pw):"",[R.sn,R.c].filter(Boolean).join("・"),R.w,esc(R.o.why)].filter(Boolean).join("<br>");
const plNext=()=>{for(let i=1;i<60;i++)if(!PL.some(x=>x.o==addDay(i)))return addDay(i)};
function plShow(){const pk=plPick&&rR(plPick.split(":")[0]);st.route=null;st.sel=null;st.ftp=null;st.fd=0;const L=plUp(),all=new Map();RGS.forEach(g=>g.r.forEach(r=>all.has(r.k)||all.set(r.k,r)));const op=[...all.values()].sort((a,b)=>(plMin({k:a.k,a:"H"})??1e9)-(plMin({k:b.k,a:"H"})??1e9));
 sheet(`<div data-peek><div class="hd"><div><h2>我的行程表</h2><div>${L.length?`排了 ${L.length} 天`:"先選幾天，再截圖存手機"}</div></div>${X}</div><div class="acts">${L.length?'<button class="bt p" data-a="ys">做成表格截圖</button>':""}<button class="bt${L.length?"":" p"}" data-a="ya">＋ 加一天</button></div>${fwTip()}${pk?`<div class="acts"><button class="bt p" data-a="ya" data-v="${plPick}">＋ ${plDt(plNext())[0]} ${esc(pk.n)}${plPick.includes(":")?" · "+RN[plPick.split(":")[1]]:""}</button></div>`:""}</div>
 <div class="row"><span><b>住處：${HM?esc(HM.n):"比羅夫（還沒填）"}</b><span class="mut">接駁和車程都從這裡算，只存在這支手機。</span></span><button class="bt" data-a="hm">${HM?"更改":"填住處"}</button></div>
 ${L.map(x=>{const R=plRow(x),i=PL.indexOf(x),[a,b]=plDt(x.o);return`<div class="co"><div class="ft"><b>${a} ${b}</b><select class="ps" data-i="${i}" data-w="k" aria-label="雪場">${op.map(r=>`<option value="${r.k}"${r.k==x.k?" selected":""}>${esc(r.n)}</option>`).join("")}</select>${x.k=="ns"?`<span class="mut">先到</span><select class="ps" data-i="${i}" data-w="a" aria-label="先到哪一區">${NS4.map(k=>`<option value="${k}"${k==x.a?" selected":""}>${RN[k]}</option>`).join("")}</select>`:""}<span class="mut">出發</span><input class="ps" type="time" data-i="${i}" data-w="t" value="${fm(x.t).padStart(5,"0")}" aria-label="出發時間"><span class="mut">備註</span><input class="ps" type="text" maxlength="40" data-i="${i}" data-w="n" value="${esc(x.n)}" placeholder="例如：10:00 上課" aria-label="備註"></div><p>${R.go.map(esc).join("<br>")}${R.back?`<br>${R.back}`:""}</p><p>${plSnow(R)}</p><div class="acts">${plNav(x)?`<a class="bt" target="_blank" rel="noopener" href="${plNav(x)}">從住處導航</a>`:""}<button class="bt" data-a="yd" data-v="${i}">刪掉這天</button></div></div>`}).join("")}
 <h3>不知道去哪？自動排 3 天</h3><div class="acts"><button class="bt" data-a="yp" data-v="p">粉雪優先</button><button class="bt" data-a="yp" data-v="f">平花優先</button></div>
 <p class="mut">會排明天開始的 3 天，已經排好的日子不動。雪況和風是 Open-Meteo 預報，越後面越不準，前一晚再看一次。</p>`,{mini:false});tab("plan");if(!RZ)fwMap(pk?pk.k:"");
 $("body").querySelectorAll&&$("body").querySelectorAll(".ps").forEach(e=>e.addEventListener("change",()=>plSet(+e.dataset.i,e.dataset.w,e.value)));draw()}
async function plOpen(){sheet(`<div data-peek><div class="hd"><div><h2 id="gl">讀行程和雪況…</h2></div>${X}</div></div>`,{mini:false});tab("plan");const k=++GO.k;await plLoad();if($("gl")&&k==GO.k)plShow()}
function plSet(i,w,v){const x=PL[i];if(!x)return;if(w=="k"){if(!rR(v))return;x.k=v}else if(w=="a"){if(NS4.includes(v))x.a=v}else if(w=="t"){if(!v)return;x.t=hm(v)}else if(w=="n"){x.n=hCl(v);return plSave()}plSave();return w=="k"?plOpen():plShow()}
// 自動排：用找粉雪、找平花同一套排名，只看目前選的地區
async function plAuto(m){await gLoad();let n=0;for(let d=1;d<=3;d++){const o=addDay(d);if(PL.some(x=>x.o==o))continue;const b=m=="p"?pBest(pRank(d,540)):fxRank(d,540).find(gEligible);if(!b)continue;PL.push({o,k:b.r.k,a:"A",t:510,n:""});n++}plSave();say(n?`排了 ${n} 天`:"沒有可以排的日子或雪場");return plOpen()}
// 截圖用的整頁表格：蓋住地圖和按鈕，點一下關掉
function plShot(){const L=plUp();if(!L.length)return;const e=$("shot");e.innerHTML=`<div class="sh"><h2>滑雪行程表</h2><p>住處：${HM?esc(HM.n):"比羅夫"}</p><table><thead><tr><th>日期</th><th>去哪、怎麼去</th><th>雪況（預報）</th></tr></thead><tbody>${L.map(x=>{const R=plRow(x),[a,b]=plDt(x.o);return`<tr><td><b>${a}</b><br>${b}</td><td><b>${esc(R.nm)}</b><br>${R.go.map(esc).join("<br>")}${R.back?`<br>${R.back}`:""}${x.n?`<br><b>${esc(x.n)}</b>`:""}</td><td>${plSnow(R)}${R.p?`<br>${R.p}（推估）`:""}</td></tr>`}).join("")}</tbody></table><p>${addDay(0).slice(5).replace("-","/")} ${fm(jst())} 產生。風大時接駁車和纜車會停，出門前再看官方狀態。急救 119。</p></div><button class="bt" data-a="yx">關閉</button><p class="nx">截圖後按關閉</p>`;e.style.display="block";e.scrollTop=0}
function plAct(a,v){if(a=="ya"){const[k,z]=String(v||"").split(":"),q=PL.at(-1);plPick="";PL.push({o:plNext(),k:rR(k)?k:q?q.k:"ns",a:NS4.includes(z)?z:q?q.a:"A",t:510,n:""});plSave();return plOpen()}if(a=="yd"){PL.splice(+v,1);plSave();return plShow()}if(a=="yp")return plAuto(v);if(a=="ys")return plShot();if(a=="yx"){$("shot").style.display="none"}}
