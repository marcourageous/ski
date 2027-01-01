/* ---------- 找粉雪：前一晚新雪、氣溫、風和開不開一起看 ---------- */
// 雪花 1–5 是這個 App 自己訂的（2026-12-27），等實滑回饋再調。新雪算前一天 17 點到當天 9 點
const PWS=[[20,5],[12,4],[7,3],[3,2]],PWD=5,AM={h:"",at:0,s:{},o:{}};st.pw=0;st.pd=0;
const pDn=d=>["今天","明天","後天"][d]||(x=>`${x.getUTCMonth()+1}/${x.getUTCDate()}`)(new Date(addDay(d)+"T12:00Z")),pFl=n=>`<span class="pwf" role="img" aria-label="${estimateLabel()} ${n}/5">${"❄\uFE0E".repeat(n)}<i>${"❄\uFE0E".repeat(5-n)}</i></span>`;
// Reports describe snow surface at the stated time, not remaining untouched snow or lift safety.
function nsReports(d=0){
 if(d!==0)return [];
 const out=[];
 for(const k of Object.keys(AID)){
  const group=LV.wx?.[k];if(!Array.isArray(group))continue;
  const p=group.filter(v=>v&&recent(v.t,12*36e5)&&jpDay(v.t)===day()&&typeof v.q==="string"&&v.q.trim())
   .sort((a,b)=>b.t-a.t||Number(!!b.top)-Number(!!a.top))[0];
  if(p)out.push({k,p,pow:/^(粉雪|パウダー(?:スノー)?|powder(?: snow)?)$/i.test(p.q.trim())})
 }
 return out
}
function resortSnow(k,d=0){
 const v=OS.snow[k];
 return d===0&&v&&recent(v.t,12*36e5)&&jpDay(v.t)===day()?v:null
}
const powderSignal=o=>o.local?.pow??(o.reports?.length?o.reports.some(x=>x.pow):o.pw>=3);
function localNote(k,d=0){
 const v=resortSnow(k,d);
 if(!v)return "";
 const title=v.pow===true?"官方回報粉雪":v.pow===false?"官方回報非粉雪":"官方";
 const period=k==="ki"?"山頂"+" 24 h":"昨晚至今";
 return `<b>${title}</b>${v.cm==null?"":" · "+period+" "+v.cm+" cm"} · ${stamp(v.t).slice(11,16)} JST`
}
function powderNote(o){
 if(["ki","ko"].includes(o?.r?.k)&&o.d===0&&!o.cl)return `<span class="snowReport" data-snow="${o.r.k}">${localNote(o.r.k)}</span>`;
 const rows=o?.reports?.filter(x=>x.pow);
 if(!rows?.length)return "";
 const t=rows.map(x=>stamp(x.p.t).slice(11,16)).sort();
 const times=t[0]===t.at(-1)?t[0]:t[0]+"–"+t.at(-1);
 return `<span class="snowReport"><b>官方回報粉雪</b> · ${rows.length}/4 · ${times} JST</span>`
}
function pEval(r,d,now,night){const o=gEval(r,d,now,night),f=forecastOf(r);o.pw=0;o.pn=[];
 if(!o.cl)o.local=resortSnow(r.k,d);
 // A 24 h total cannot be substituted for an overnight amount.
 if(r.k==="ko"&&o.local?.cm!=null){o.direct=true;o.snow=o.local.cm}
 if(r.k=="ns"&&!o.cl)o.reports=nsReports(d);if(o.cl||!f||!f.c)return o;const i0=f.t.indexOf(addDay(d-1)+"T17:00"),i9=f.t.indexOf(addDay(d)+"T09:00");if(i0<0||i9-i0!==16||o.snow==null)return o;
 for(let i=i0;i<=i9+3;i++)if(!Number.isFinite(f.c[i])||i<i9&&(!Number.isFinite(f.g[i])||f.g[i]<0))return o;
 let sn=0,tw=0,g=0,tm=-99;for(let i=i0;i<=i9+3;i++){tm=Math.max(tm,f.c[i]);if(i<i9){const s=f.s[i]||0;sn+=s;tw+=s*f.c[i];g=Math.max(g,f.g[i]||0)}}
 // 今天以測站實測為準：預報常低估。凌晨 3 點到早上 9 點的「過去 12 小時」才算得到昨晚的雪
 const q=!d&&r.j&&r.j[2]<=13&&AM.h.slice(0,8)==addDay(0).replace(/-/g,"")&&+AM.h.slice(8)>=3&&+AM.h.slice(8)<=9?(AM.s[r.j[0]]||[])[0]:null;if(o.direct){tw=(sn?tw/sn:f.c[i9])*o.snow;sn=o.snow}else if(q!=null&&q>sn){o.ms=q;o.msHour=AM.h.slice(8,10);tw=sn?tw/sn*q:f.c[i9]*q;sn=q}
 // 前一天白天風大到多半沒開，雪還留著
 let lo=0,lw=0;for(let h=0;h<17;h++){const i=f.t.indexOf(addDay(d-1)+"T"+String(h).padStart(2,"0")+":00");if(i>=0){lo+=f.s[i]||0;if(h>=9&&h<16&&f.g[i]>=WSTOP)lw++}}
 let n=(PWS.find(([v])=>sn>=v)||[0,1])[1];if(sn>=3){tw/=sn;if(tm>0){n-=2;o.pn.push("會升到 0 度以上，雪變濕重")}else if(tw>-3){n--;o.pn.push("偏暖，雪比較重")}else o.pn.push("夠冷，雪偏乾");if(g>=WSTOP){n--;o.pn.push("夜裡風大，表面可能被吹硬")}}
 o.snow=sn;o.tn=f.c[i9];if(lo>=5&&lw>=4){n=Math.min(5,n+1);o.lo=lo;o.pn.push("前一天風大多半沒開，上層可能還留著沒滑過的雪")}o.dd=(PWS.find(([v])=>sn>=v)||[0,1])[1]-n;o.pw=Math.max(1,n);return o}
// 開車 1 小時大約要多 4 公分才划算
const measuredTime=o=>o.msHour?o.msHour+":00 JST":"";
const withTime=(o,label)=>[measuredTime(o),label].filter(Boolean).join(" · ");
const estimateLabel=()=>"新雪評分";
const pScore=o=>(o.s>0?0:o.s<0?-500:-1000)+Math.min(30,o.snow||0)*5-(o.dd||0)*20-o.r.m*.3-(o.s==1&&!o.soft?15:0)-(o.r.ex||o.r.lt?45:0)-(o.r.sm?10:0);
const pRank=(d,now)=>gR().filter(r=>r.m<=st.g.max).map(r=>pEval(r,d,now)).sort((a,b)=>pScore(b)-pScore(a)),pBest=L=>L.find(o=>gEligible(o)&&o.pw&&o.local?.pow!==false&&(!o.reports?.length||powderSignal(o)));
// 氣象廳測站實測（每小時）和天氣說明。測站多半在山下，山上通常更多
const pJmaPending=new Map();
function pJma(){
 const id=gRG().id;
 if(pJmaPending.has(id))return pJmaPending.get(id);
 const task=pJmaRead().finally(()=>pJmaPending.delete(id));
 pJmaPending.set(id,task);return task
}
function snowHour(t){
 const h=new Date(t+324e5-9e5).toISOString().slice(0,13).replace(/\D/g,"");
 return h.slice(0,8)+(+h.slice(8)>9?"09":h.slice(8))
}
async function pJmaRead(){const h=snowHour(Date.now()),B="https://www.jma.go.jp/bosai/",get=async u=>{const c=new AbortController(),k=setTimeout(()=>c.abort(),9000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(k)}},J=[];
 if(AM.h!=h)J.push(get(`${B}amedas/data/map/${h}0000.json`).then(j=>{const s={},v=x=>x&&x[1]===0&&Number.isFinite(x[0])?x[0]:null;RGS.forEach(g=>g.r.forEach(r=>{const q=r.j&&j[r.j[0]];if(q)s[r.j[0]]=[v(q.snow12h),v(q.snow24h),v(q.snow)]}));if(h===snowHour(Date.now())){AM.s=s;AM.h=h}}));
 for(const o of new Set(gR().map(r=>r.jo)))if(!AM.o[o]||Date.now()-AM.o[o].got>18e5)J.push(get(`${B}forecast/data/overview_forecast/${o}.json`).then(j=>{AM.o[o]={a:gStr(j.targetArea),t:gStr(j.reportDatetime).replace("T"," "),x:String(j.text||"").slice(0,1500).trim(),got:Date.now()}}));
 await Promise.allSettled(J)}
const pSt=r=>{const s=AM.h.slice(0,8)===day().replace(/-/g,"")&&r.j&&AM.s[r.j[0]];return s&&s[1]!=null?`<div class="row"><span class="ic gw"><b>${s[1]} cm</b></span><span><b>${r.j[1]}測站</b><span class="mut">離${r.n} ${r.j[2]} 公里・12 小時 ${s[0]??"—"}・積雪 ${s[2]??"—"} 公分</span></span></div>`:""};
// 官方只給日文的雪質，常見的翻掉
const snQ=q=>({粉雪:"乾粉雪",パウダースノー:"乾粉雪",新雪:"新雪",圧雪:"壓過的雪",湿雪:"濕雪",アイスバーン:"冰面",ザラメ雪:"粗粒雪"})[q]||q;
function pNs(d,now){
 const rows=nsReports(d);
 let h=rows.map(({k,p})=>`<div class="row"><span class="ic">${tg(k)}</span><span><b style="display:inline">${esc(snQ(p.q))}</b> · ${stamp(p.t).slice(11)}${p.d!=null&&p.d!==""?`<span class="mut" style="display:block">24 小時新雪 ${esc(p.d)} 公分</span>`:""}</span></div>`).join("");
 if(h)h=`<h3>二世谷雪場自己量的</h3>${h}<p class="mut">雪質是回報當時的狀況，不代表雪道還有未滑過的粉雪。</p>`;
 if(!d&&fresh()&&LV.day==day()&&now>=510&&now<930){const R=pwRuns();if(R.length)h+=`<h3>今天沒壓雪的雪道</h3><p>${R.map(g=>`${esc(g.n)}（${RN[g.r]}）${lv(g.l)}`).join("、")}</p><p class="mut">官方標示沒壓雪，新雪比較可能留著。安努普利沒公布。</p>`}return h}
function pShow(){const d=st.pd,now=jst(),L=pRank(d,now),b=pBest(L),W=pDn(d),B=Array.from({length:PWD},(_,i)=>{const x=pBest(pRank(i,now));return x?x.pw:1}),mx=Math.max(...B),nx=mx>(b?b.pw:1)?B.indexOf(mx):-1,no=!L.some(o=>o.pw),ns=gR().some(r=>r.k=="ns"&&r.m<=st.g.max),sm=gR().map(r=>r.j&&r.j[0]),ST=gR().filter((r,i)=>sm.indexOf(sm[i])==i).map(pSt).join(""),O=[...new Set(gR().map(r=>r.jo))].map(o=>AM.o[o]).filter(Boolean),top=L.find(o=>o.pw>2&&!o.s&&!o.late);
 const note=powderNote(L.find(o=>o.r.k==="ns")),report=note?`<div>${esc(rR("ns").n)} ${note}</div>`:"";
 sheet(`<div data-peek data-resort-help="${b?.r.k||""}"><div class="hd"><div>${report}<h2>${!L.length?"這個車程內沒有雪場":no?"讀不到雪的預報":!b?`${W}沒有適合的雪場`:(b.pw>2||b.local?.pow===true)?`${W}粉雪首選 ${b.r.n}`:`${W}新雪不多，${b.r.n}好一點`}</h2><div>${b?`${estimateLabel()} ${pFl(b.pw)} ${b.direct?localNote(b.r.k)+" · ":b.ms?withTime(b,`測站過去 12 小時實測新雪 ${b.ms} 公分。`):`夜間新雪${b.snow<1?"不到 1":"約 "+Math.round(b.snow)} 公分（預報）。`}${b.local?.pow===true&&b.pw<2?"":b.pw<2?`${b.r.n}在這範圍算好的，不用為了雪跑遠。`:b.pn.join("，")+"。"}`:!L.length?"把下面的車程放寬。":no?"等有網路再試。":esc(L[0].why)}</div></div>${X}</div>${fwTip()}${powderSafety(b?.r.k)}${b?`<p>${gDr(b.r)}。${esc(b.why)}。${b.live?"":"出門前先確認有沒有營業。"}</p>`:""}${top&&(!b||top.pw>b.pw)?`<div class="note">${top.r.n}雪更多（約 ${Math.round(top.snow)} 公分），但${esc(top.why)}。</div>`:""}<div class="acts">${b?`${gNav(b.r,1)}${rBtn(b.r)}${tkBtn(b.r)}<a class="bt" target="_blank" rel="noopener" href="${b.r.u}">${gU(b.r)}</a><button class="bt" data-a="gt" data-v="${b.r.k}">看每小時的風</button>`:""}<button class="bt" data-a="cw">人潮・停車場</button>${nx>=0?`<button class="bt" data-a="gd" data-v="${nx}">${pDn(nx)}雪更好</button>`:""}</div></div>
 <div class="acts">${hBtn()}${RGS.map(g=>`<button class="chip" data-a="gr" data-v="${g.id}" aria-pressed="${g.id==gRG().id}">${g.n}</button>`).join("")}</div>
 ${originNote()}${gRG().b.length>1||gOrigin()?`<div class="seg">${gRG().b.map(x=>`<button data-a="gb" data-v="${x[0]}" aria-pressed="${!gOrigin()&&x[0]==gB()[0]}">從${esc(x[1])}</button>`).join("")}</div>`:""}
 <div class="seg">${B.map((n,i)=>`<button data-a="gd" data-v="${i}" aria-pressed="${d==i}">${pDn(i)}<br><small>❄\uFE0E ${n}</small></button>`).join("")}</div>${d>2?'<p class="mut">三天後的雪量常會變，前一晚再看一次。</p>':""}
 <h3>各雪場</h3><div class="seg">${[[60,"1 小時內"],[90,"90 分內"],[120,"2 小時內"],[180,"3 小時內"]].map(([v,n])=>`<button data-a="gm" data-v="${v}" aria-pressed="${st.g.max==v}">${n}</button>`).join("")}</div>
 ${foldList(L.map(o=>`<button class="row" data-a="pm" data-v="${o.r.k}"><span class="ic gw">${gTag(o)}${o.s>0?"<br>"+cTag(cEst(o,now)):""}</span><span><b>${o.r.n}${o.r.sm?" <small>小雪場</small>":o.r.lt?" <small>只開部分</small>":o.r.ex?" <small>高手限定</small>":""}</b>${powderNote(o)}<span class="mut">${o.pw?`${pFl(o.pw)} ${o.snow<1?"不到 1":"約 "+Math.round(o.snow)} 公分${o.direct?" · "+"官方":o.ms?"（實測）":"（預報）"}・早上 ${deg(o.tn)}・`:""}${gDr(o.r)}・${esc(o.why)}</span></span></button>`),9,"powL")}
 ${ns?pNs(d,now):""}
 ${ST||O.length?`<details class="fo" data-k="jma"><summary>${"氣象站和氣象廳資料"}</summary>${ST?`<h3>氣象站實測：過去 24 小時新雪</h3>${ST}<p class="mut">日本氣象廳，${+AM.h.slice(8,10)} 點的資料。測站在山下，山上通常更多。</p>`:""}
 ${O.length?`<h3>氣象廳天氣說明</h3>${O.map(o=>`<details><summary>${esc(o.a)}（日文，${esc(o.t.slice(5))}）</summary><p style="white-space:pre-line">${esc(o.x)}</p></details>`).join("")}`:""}</details>`:""}
 <details class="fo" data-k="pow"><summary>${"說明和資料來源"}</summary><p class="mut">雪花怎麼算：前一天 17 點到早上 9 點的新雪，3 公分 2 級、7 公分 3 級、12 公分 4 級、20 公分 5 級；偏暖或夜裡陣風 ${WSTOP} 以上會扣，前一天風大沒開、雪還留著會加。今天的雪量，附近測站量到的比預報多就用實測。推薦也算開車時間，1 小時大約要多 4 公分才划算。這是我訂的標準，不是官方評分。預報：Open-Meteo，山上實際雪量可能差很多。</p></details>`,{mini:false});tab("pow");pmShow();draw()}
async function powder(){PM.ex=0;st.fx=0;st.route=null;st.sel=null;st.ftp=null;st.fd=0;st.pw=1;st.pd=0;sheet(`<div data-peek><div class="hd"><div><h2 id="gl">看哪裡有新雪…</h2></div>${X}</div></div>`,{mini:false});tab("pow");pmShow();draw();const k=++GO.k;await Promise.all([gLoad(),live(),gOff(),pJma()]);if($("gl")&&st.pw&&k==GO.k)pShow()}
