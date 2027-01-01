/* ---------- 手寫看板：把雪場官方回報寫成飯店餐廳那種白板 ---------- */
// 靈感和照片在 README。數字只用官方回報，讀不到寫「?」，不用預報補。塗鴉跟著數字變：風越大圈越多，接近 0 度雪花裡會多一滴水
const HF=/*HAND*/[],WB={k:"",x:{},at:{},auto:0};
// WBX：GitHub 代讀官網雪況的雪場。加新的要同時改 collector/collect.mjs 的 W
const WBX=["ru","ko","te","on","mw","fu","tm","km","ad","kd","nn"];
const wbSrc=k=>NS4.includes(k)||WBX.includes(k)||!!rR(k)?.y;
// 離「我的地點」最近的雪場。那裡沒有官方雪況回報就先開地圖，不拿別座山的數字代替
function wbHome(){
 if(!HM)return "";
 const k=Object.keys(NAV).filter(k=>Number.isFinite(HM.t[k])).sort((a,b)=>HM.t[a]-HM.t[b]||hKm(HM.la,HM.lo,NAV[a][1],NAV[a][2])-hKm(HM.la,HM.lo,NAV[b][1],NAV[b][2]))[0];
 return k&&HM.t[k]<=240&&wbSrc(k)?k:""
}
const wbNum=v=>v===null||v===undefined||String(v).trim()===""||!Number.isFinite(+v)?null:+v;
const wbRow=x=>({top:/peak|top|山頂/i.test(x.name),sn:x.snow_accumulation,d:x.snow_accumulation_difference,c:x.temperature,w:x.wind_speed,q:x.snow_state,sky:x.weather,t:Date.parse(x.updateDate)});
async function wbRead(k){
 if(NS4.includes(k))return live();
 if(WBX.includes(k))return gNew(OS.r[k])&&OS.wx[k]?0:statusFile();
 if(navigator.onLine===false||Date.now()-(WB.at[k]||0)<3e5)return;
 WB.at[k]=Date.now();
 try{WB.x[k]=arr(await snowFetch(YUKI+"latest-weather/backward?lang=ja&skiareaId="+rR(k).y)).map(wbRow)}catch(e){WB.at[k]=0}
}
// 看板寫的是最新一次回報。不是今天的照樣寫，但墨水變淡並註明日期；超過 36 小時就不寫了
function wbData(k){
 if(WBX.includes(k)){const o=OS.wx[k];if(!o||!recent(o.t,1296e5))return {t:0,rows:[[1,null],[0,null]]};return {t:o.t,old:jpDay(o.t)!==day(),day:o.d,u:o.u,sky:o.sky,a:o.a,rows:o.r.map(x=>[x.p,x])}}
 const L=((NS4.includes(k)?LV.wx?.[k]:WB.x[k])||[]).filter(x=>x&&recent(x.t,1296e5)),t=L.length?Math.max(...L.map(x=>x.t)):0;
 const one=f=>L.filter(f).sort((a,b)=>b.t-a.t)[0]||null,top=one(x=>x.top),base=one(x=>!x.top);
 return {t,old:!!t&&jpDay(t)!==day(),sky:(base||top||{}).sky,rows:L.length?(top?[[1,top],[0,base]]:[[2,base]]):[[1,null],[0,null]]}
}
function wbWind(w){const m=String(w??"").normalize("NFKC").match(/^\s*([NSEW]{0,3})\s*(\d+(?:\.\d+)?)(?:\s*[-~]\s*(\d+(?:\.\d+)?))?/i);if(!m&&/^[NSEW]{1,3}$/.test(w||""))return{t:w,n:0};return m?{t:(m[1]?m[1].toUpperCase()+" ":"")+m[2]+(m[3]?"–"+m[3]:""),n:Math.max(+m[2],+(m[3]||0))}:null}
// 官網用日文寫雪質和天氣。看不懂的字照原文寫，不猜
function wbSnow(q){q=String(q||"").normalize("NFKC").trim();if(!q)return "";
 for(const[re,s]of[[/^(粉雪|パウダー(スノー)?)$/,"粉雪"],[/^新雪$/,"新雪"],[/^圧雪$/,"壓實的雪"],[/^(湿雪|湿り雪|しめり雪|ぬれ雪|濡れ雪)$/,"濕雪"],[/^(しまり雪|締まり雪|締り雪)$/,"偏硬的雪"],[/^(ザラメ|ざらめ)(雪)?$/,"粗粒雪"],[/^(アイスバーン|氷)$/,"冰面"]])if(re.test(q))return s;
 return esc(q)}
function wbSky(q){q=String(q||"").normalize("NFKC").trim();
 for(const[re,s]of[[/^(雪|小雪|大雪)$/,"下雪！"],[/^(吹雪|暴風雪|地吹雪)$/,"暴風雪！"],[/^(晴れ?|快晴)$/,"出太陽！"],[/^(曇り?|くもり)$/,"陰天"],[/^(雨|小雨)$/,"下雨"],[/^(霧|濃霧)$/,"起霧"]])if(re.test(q))return s;
 return esc(q)}
// 纜車：開門前寫幾點開，開了寫開幾條
function wbLift(k){
 let L;
 if(NS4.includes(k)){const a=jToday();L=D.lifts.map((l,i)=>jPublished(l,i,a)).filter(x=>x.l.r==k&&x.i!==19&&x.known).map(x=>[x.s,x.v?.o])}
 else L=(gBoard(k)?.L||[]).filter(v=>!gNoCount.test(v[0])).map(v=>[gLift(v),v[2]]);
 if(!L.length)return "?";
 const on=L.filter(x=>rRun1(x[0])).length,w=L.filter(x=>x[0]=="STANDBY"&&x[1]&&hm(x[1])>jst()).map(x=>x[1]).sort((a,b)=>hm(a)-hm(b))[0];
 return on?`開 ${on}／${L.length}`:w?`${w} 開`:L.some(x=>x[0]=="STANDBY")?"準備中":"停駛"
}
const wbSvg=(w,h,p)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${p}"/></svg>`;
const wbSwirl=n=>wbSvg(58,28,"M3 11c12-5 23 3 32-1 8-4 5-11-1-9-5 2-3 8 2 8"+(n>7?"M9 20c14-5 26 3 38-1 9-3 7-11 1-10-5 1-4 7 0 7":"")+(n>12?"M2 27c10-3 18 1 27-1M34 27c6-2 12 0 18-1":""));
const wbFlake=c=>wbSvg(58,24,"M12 4v14M6 7l12 8M18 7L6 15M44 8v12M39 11l10 6M49 11l-10 6"+(c!=null&&c>-3?"M29 9c-5 7-3 11 0 11s5-4 0-11z":"M29 3v10M25 5l8 6M33 5l-8 6"));
const wbTherm=c=>wbSvg(20,28,`M7 4c0-4 6-4 6 0v12c5 3 3 10-3 10s-8-7-3-10zM10 ${Math.max(5,Math.min(20,12-c))}V22`);
// 每格寬約看板的 15%。照最長的字縮小（cqi 是看板寬度的百分之一），德文、俄文和小手機才放得下
const wbFs=(s,m)=>{const t=String(s).replace(/<[^>]*>/g," "),k=/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(t)?14.6:/[\u0400-\u04ff\u0900-\u097f]/.test(t)?22:25,n=Math.max(...t.split(/[ \n]+/).map(x=>x.length));return `max(9px,min(${m}px,${Math.round(k/n*100)/100}cqi))`};
const wbT=(s,m,c="")=>`<span class="${c}" style="font-size:${wbFs(s,m)}">${s}</span>`;
function wbDate(){const o={timeZone:"Asia/Tokyo"},l=LG.c=="ar"?"ar-u-nu-latn":LG.c,f=x=>{try{return new Intl.DateTimeFormat(l,{...o,...x}).format(new Date(Date.now()))}catch(e){return ""}};return `${f({month:"short",day:"numeric"})} <small>( ${f({weekday:"short"})} )</small>`}
const wbWhen=(t,d)=>{const s=stamp(t);return d?+s.slice(5,7)+"/"+ +s.slice(8,10): jpDay(t)===day()?s.slice(11,16):+s.slice(5,7)+"/"+ +s.slice(8,10)+" "+s.slice(11,16)};
function wbHtml(k){
 const o=wbData(k),q=`<span class="n q" aria-label="${"官方沒寫"}">?</span>`,name=NS4.includes(k)?RN[k]:rR(k).n,sky=wbSky(o.sky),A=o.a||{},N=o.rows.length,gd=wbNum(A.d);
 const c=(r,n,h,x="")=>`<div class="c${x}" style="grid-area:${r}/${n}">${h}</div>`,tilt=[-3,2,-1.5,3,-2,1.5,2.5,-2.5];
 const ink=(i,h,x="")=>`<span class="n${x}"${x?"":` dir="ltr"`} style="transform:rotate(${tilt[i%8]}deg)">${h}</span>`;
 let h=c(1,1,wbT(name,17,"ar"))+[["積雪"," cm"],["氣溫"," °C"],["風",""],["雪質",""]].map(([t,u],i)=>c(1,i+2,wbT(t,17)+(u?`<small dir="ltr">${u}</small>`:""))).join("");
 const cT=(t,i)=>ink(i*4+1,Number.isInteger(t)?`${t<0?"−":""}${Math.abs(t)}°`:`<span style="font-size:min(18px,5.2cqi)">${t<0?"−":""}${Math.abs(t)}°</span>`)+wbTherm(t),cW=(v,i)=>ink(i*4+2,`<bdi dir="ltr">${wbT(v.t.length<6?v.t.replace(" ","\u00a0"):v.t,LG.c=="ar"?17:20)}</bdi>`," t")+(o.u&&/\d/.test(v.t)?`<small dir="ltr">m/s</small>`:"")+wbSwirl(v.n),cQ=(s,i,x,t)=>ink(i*4+3,wbT(s,19)," t")+(/雪|パウダー|snow|powder/i.test(x)?wbFlake(t):"");
 // 官網沒分山上山下的項目，一格寫到底，不硬分給哪一邊
 const all=N>1?{3:wbNum(A.c)!=null&&o.rows.every(r=>wbNum(r[1]?.c)==null),4:!!wbWind(A.w)&&o.rows.every(r=>!r[1]?.w),5:!!wbSnow(A.q)&&o.rows.every(r=>!r[1]?.q)}:{};
 o.rows.forEach(([w,x],i)=>{const r=i+2,y=N>1?x||{}:{...A,...Object.fromEntries(Object.entries(x||{}).filter(([,v])=>v!==null&&v!==""))},sn=wbNum(y.sn),d=wbNum(y.d),t=wbNum(y.c),v=wbWind(y.w),s=wbSnow(y.q);
  h+=c(r,1,wbT(y.n?LG.c=="ja"&&y.j?y.j:y.n:w==1?"山頂":w?"雪場":"山下",20))+c(r,2,sn==null?q:ink(i*4,sn)+(d==null?"":`<span class="k">${wbT("新雪",13)} <bdi dir="ltr">${d>0?"+":""}${d}</bdi></span>`))+(all[3]?"":c(r,3,t==null?q:cT(t,i)))+(all[4]?"":c(r,4,v?cW(v,i):q))+(all[5]?"":c(r,5,s?cQ(s,i,y.q,t):q))});
 const n=N+1;
 for(const k of[3,4,5])if(all[k])h+=`<div class="c" style="grid-area:2/${k}/${n+1}/${k}">${k==3?cT(wbNum(A.c),0):k==4?cW(wbWind(A.w),0):cQ(wbSnow(A.q),0,A.q,wbNum(A.c))}</div>`;
 for(let i=2;i<6;i++)h+=`<b class="tp1 v" style="grid-area:1/${i}/${n+1}/${i};transform:rotate(${[.25,-.2,.15,-.3][i-2]}deg)"></b>`;
 for(let i=1;i<=n;i++){const r=`transform:rotate(${[-.15,.2,-.1,.15][i-1]}deg)`;if(i<3||!(all[3]||all[4]||all[5]))h+=`<b class="tp1 h" style="grid-area:${i}/1/${i}/6;${r}"></b>`;else for(let j=1;j<6;j++)if(!all[j])h+=`<b class="tp1 h" style="grid-area:${i}/${j}/${i}/${j+1}"></b>`}
 const note=!o.t?navigator.onLine===false?"沒有網路，讀不到官方回報":wbRead.busy?"讀取中…":"還沒有官方回報":o.old?`今天還沒回報，這是 ${wbWhen(o.t,o.day)} 的`:`${wbWhen(o.t,o.day)} 官方回報`;
 return `<div class="wbf"><div class="wbd${o.old?" old":""}"><div class="wbh"><div><div class="dt">${wbDate()}</div>${!o.old&&(sky||N>1&&gd!=null)?`<div class="sk">${[sky,N>1&&gd!=null?`${wbT("新雪",16)} <bdi dir="ltr">${gd>0?"+":""}${gd} cm</bdi>`:""].filter(Boolean).join(" · ")}</div>`:""}</div><svg class="sm" viewBox="0 0 90 92" aria-hidden="true"><path d="M45 88c-25 1-32-17-22-29 5-7 12-9 22-9s17 3 22 10c9 13 1 29-22 28zM45 50c-17 0-20-12-15-20 4-7 9-8 15-8 8 0 12 2 15 8 5 9 1 20-15 20zM29 26c1-12 9-19 21-18 6 1 11 6 13 13M28 27c10-5 24-5 34-1M63 21l9 1M23 62L7 50M7 50l-6 1M7 50l1-7M67 60l15-11M82 49l6 1M82 49l0-7M39 33v2M51 33v2M38 41c4 4 10 4 14 0M45 60v1M45 70v1"/><circle cx="74" cy="23" r="3"/></svg><div class="lf">${wbT("纜車",24)}<small>${wbLift(k)}</small></div></div><div class="wbg">${h}</div><div class="rd">${note}</div></div><div class="wbt" aria-hidden="true"><i></i><i></i><i></i></div></div>`
}
function wbFont(){
 if(wbFont.on||typeof FontFace=="undefined"||!document.fonts)return;wbFont.on=1;
 (LG.d?.["_hand"]||HF).forEach((s,i)=>{const f=new FontFace("Hand"+i,`url(data:font/woff2;base64,${s})`);document.fonts.add(f);f.load().catch(()=>{})})
}
function wbPaint(){const e=$("wb");if(st.tab!="wb"||!e)return;const h=wbHtml(WB.k);if(wbPaint.h===h)return;const y=$("sheet").offsetHeight;e.innerHTML=wbPaint.h=h;if(y!=$("sheet").offsetHeight)setMini(mini)} // 三座山的看板比較高，地圖要跟著重新置中
// stay：地圖上點出來的，地圖不要跳走
async function wbPage(k,stay){
 k=k&&(NS4.includes(k)||rR(k))?k:RZ&&wbSrc(RZ.k)?RZ.k:wbHome()||(st.me&&!RZ?NS4.map(z=>[z,hKm(st.me.lat,st.me.lon,NAV[z][1],NAV[z][2])]).sort((a,b)=>a[1]-b[1])[0][0]:"")||"H";
 cancelZoomLoad();const ns=NS4.includes(k),back=ns&&(RZ||PM.in||PM.ex);if(back)fwNs();else if(RZ&&RZ.k!=k)rOut();st.route=null;st.sel=null;st.ftp=null;st.fd=0;st.pws=null;WB.k=k;wbFont();
 // 設過地點照車程排，沒設就二世谷四區在前
 const L=[...NS4,...new Set(RGS.flatMap(g=>g.r.map(r=>r.k)).filter(k=>k!="ns"&&wbSrc(k)))];if(HM)L.sort((a,b)=>(HM.t[a]??1e9)-(HM.t[b]??1e9));if(!L.includes(k))L.unshift(k);
 wbRead.busy=1;const h=wbPaint.h=wbHtml(k);
 sheet(`<div data-peek><div class="hd"><div class="wbz" role="group" aria-label="${"手寫看板"}">${L.map(z=>`<button data-a="wbk" data-v="${z}" aria-pressed="${z==k}">${esc(NS4.includes(z)?RN[z]:rR(z).n)}</button>`).join("")}</div>${X}</div>${fwTip()}<div id="wb">${h}</div></div>
 <div class="acts">${NS4.includes(k)||!rHas(k)?`<button class="bt p" data-a="close">${"看地圖"}</button>`:`<button class="bt p" data-a="rz" data-v="${k}">${"看地圖"}</button>`}<button class="bt" data-a="wbg">${"去哪滑"}</button><button class="bt" data-a="hm">${HM?"改我的地點":"＋ 我的地址"}</button></div><p class="mut">${HM?"":"設好「我的地點」，打開 App 就先看到最近雪場的看板。數字照官方回報寫，「?」是官方沒寫。"}${WBX.includes(k)&&k!="fu"?"":" "+"官網沒寫風速的單位。"}</p>`,{mini:false});
 tab("wb");{const z=document.querySelector?.(".wbz"),b=z?.querySelector("[aria-pressed=true]");if(b)z.scrollLeft=b.offsetLeft-z.offsetLeft-60}if(!ns)fwMap(k);else if(!stay&&!back)fit(ALL,{m:6,up:1});draw();
 try{await wbRead(k)}catch(e){}
 wbRead.busy=0;wbPaint()
}
// 打開 App：設過地點就先看看板。人在不在雪場由 nav.js 的 mdStart 判斷
function wbStart(){
 const k=wbHome();if(!k)return false;
 wbPage(k);
 return true
}
function wbOnSlope(x,y,acc){
 if(![x,y].every(Number.isFinite)||!(acc<=100)||!HM||dist([x,y],toXY(HM.la,HM.lo))<400)return false;
 const {L,R}=where({x,y});return Math.min(L[0].d,R[0].d)<80
}
