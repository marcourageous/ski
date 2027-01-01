/* ---------- 雪票：票價和怎麼買 ---------- */
// tickets.json，2026-12-27 逐一看雪場官網。s 每段 [開始,結束(空=沒寫),大人 1 日券,線上價(0=沒有),兒童(-1 免費 0 沒寫),[小時,價格,線上價]]；ar 單區票，順序同 s
// b 官方購票頁、u 官方票價頁、dep [卡片費,退不退]、fa 幾歲以下免費、fp 學齡前 fe 小學生以下 fm 中學生以下免費、ly 上一季的價錢、rt 纜車來回
// DEAL：以後談到 app 專屬優惠就填 {雪場代號:{u:"購票網址",t:"說明"}}，按鈕和標籤會自己出現。現在沒有任何合作
const TK=/*TICKETS*/[],DEAL={};_dd(TK);const TKK=Object.fromEntries(TK.map(x=>[x.k,x])),yen=n=>"¥"+String(n).replace(/\B(?=(\d{3})+$)/g,",");let tkB="",tkOn="";
const tkI=x=>{const t=addDay(0);let i=x.s.findIndex(s=>(!s[0]||s[0]<=t)&&(!s[1]||t<=s[1]));return i},tkS=x=>x.s[tkI(x)],md=s=>`${+s.slice(5,7)}/${+s.slice(8)}`;
const tkLow=x=>{const s=tkS(x);return s?s[3]||s[2]:0},tkK=x=>x.rt?"纜車來回":"1 日券";
// 一行：雪場頁和清單共用
function tkLine(k){const x=TKK[k],s=x&&tkS(x);if(!x)return "";if(!s||!s[2])return "票價看官網";return `${tkK(x)} ${yen(s[2])}${s[3]&&s[3]<s[2]?`，線上 ${yen(s[3])}`:""}${x.ly?"（上一季）":""}`}
const tkBtn=(r,p)=>TKK[r.k]?`<button class="bt${p?" p":""}" data-a="tk" data-v="${r.k}">雪票</button>`:"";
function tkShow(){const L=gR().filter(r=>TKK[r.k]);st.route=null;st.sel=null;st.ftp=null;tkB=tkOn="";
 sheet(`<div data-peek><div class="hd"><div><h2>雪票價格和怎麼買</h2><div>今天大人 1 日券，都是官網的價錢</div></div>${X}</div>${fwTip()}</div>
 <div class="acts">${hBtn()}${RGS.map(g=>`<button class="chip" data-a="tw" data-v="${g.id}" aria-pressed="${g.id==gRG().id}">${g.n}</button>`).join("")}</div>
 ${L.map(r=>{const x=TKK[r.k];return `<button class="row" data-a="tk" data-v="${r.k}"><span><b>${esc(r.n)}</b>${DEAL[r.k]?' <span class="tag" style="background:#d6264a">app 優惠</span>':""}<span class="mut">${tkLine(r.k)}・${x.b?"可以線上買":"現場買"}</span></span></button>`}).join("")}
 <details class="fo" data-k="tick"><summary>${"說明和資料來源"}</summary><p class="mut">2026-12-27 逐一在雪場官網查的，含稅。價錢和營業日可能改，付款前以官網為準。這裡不賣票，也沒有抽成。</p></details>`,{mini:false});tab("tick");if(!RZ)fwMap();draw()}
function tkCard(k){const x=TKK[k],r=rR(k),i=tkI(x),s=x.s[i],D=DEAL[k];if(st.tab!="tick"&&!tkB)tkB=RZ&&RZ.k==k?"rz":"";const ch=x.ca?`（${x.ca[0]=="–"?`${x.ca.slice(1)} 歲以下`:`${x.ca} 歲`}）`:"",fr=x.fm?"中學生以下免費":x.fe?"小學生以下免費":x.fp?"學齡前免費":x.fa?`${x.fa} 歲以下免費`:"";
 const row=(n,a,o)=>`<div class="tr"><span>${n}</span><b>${a==-1?"免費":a?yen(a):"看官網"}</b><b>${o?yen(o):"—"}</b></div>`;
 sheet(`<div data-peek><div class="hd"><div><h2>${esc(r.n)}雪票</h2><div>${tkLine(k)}</div></div>${X}</div>${fwTip()}<div class="acts">${D?`<a class="bt p" target="_blank" rel="noopener" href="${D.u}">app 優惠購票</a>`:""}${x.b?`<a class="bt${D?"":" p"}" target="_blank" rel="noopener" href="${x.b}">到官網買票</a>`:""}${x.u?`<a class="bt" target="_blank" rel="noopener" href="${x.u}">官方票價頁</a>`:""}<button class="bt" data-a="tb">所有雪場票價</button></div></div>${D?`<div class="note bl">${esc(D.t)}</div>`:""}
 ${x.ly?'<div class="note"><b>這是上一季的價錢。</b>官網還沒換成這季的。</div>':""}${s?`<h3>${s[1]?`到 ${md(s[1])} 的價錢`:"這季的價錢"}</h3><div class="tk">${`<div class="tr mut"><span></span><span>現場</span><span>線上</span></div>`}${row(`大人 ${tkK(x)}`,s[2],s[3])}${s[5]?row(`大人 ${s[5][0]} 小時券`,s[5][1],s[5][2]):""}${s[4]?row(`兒童 ${tkK(x)}${ch}`,s[4],0):""}</div>${fr&&s[4]!=-1?`<p class="mut">${fr}。</p>`:s[4]==-1?`<p class="mut">${fr}，到售票處拿免費票。</p>`:""}`:""}
 ${x.ar&&s?`<h3>只滑一區比較便宜</h3><div class="tk"><div class="tr mut"><span></span><span>現場</span><span>線上</span></div>${x.ar.map(([n,u,p])=>p[i]?`<div class="tr"><a target="_blank" rel="noopener" href="${u}">${n}</a><b>${yen(p[i][0])}</b><b>${p[i][1]?yen(p[i][1]):"—"}</b></div>`:"").join("")}</div><p class="mut">大人 1 日券。單區票不能滑到別區，練平花只待安努普利的話買單區就夠。</p>`:""}
 <h3>怎麼買</h3><ol>${x.b?`<li><b>線上：</b>按「到官網買票」，選日期和人數，用信用卡付款。</li><li>依官網寄來的說明，到雪場取票機或售票處拿卡。已經有卡的，多半能直接加值。</li><li><b>現場：</b>到雪場售票處買。</li>`:"<li><b>現場：</b>到雪場售票處買。沒查到官方的線上售票。</li>"}</ol>
 ${x.dep?`<p>${x.dep[1]?`另付卡片押金 ${yen(x.dep[0])}，還卡會退。`:`第一次線上買要加卡片費 ${yen(x.dep[0])}，不退，下次可以再用。`}</p>`:""}${x.t?`<div class="note">${esc(x.t)}</div>`:""}
 ${x.s.length>1&&i>=0&&i<x.s.length-1?`<h3>之後的價錢</h3>${x.s.slice(i+1).map(q=>`<p>${md(q[0])}–${md(q[1])}：${q[2]?`大人 ${yen(q[2])}${q[3]?`，線上 ${yen(q[3])}`:""}`:"看官網"}</p>`).join("")}`:""}
 <p class="mut">2026-12-27 在官網查的，含稅。「—」是官網沒列線上價。風大只開一部分纜車時多半不退錢，買之前先看今天開了幾條。</p>`,{mini:false});tab("tick");tkOn=k;if(!RZ)fwMap(k);draw()}
function tkAct(a,v){if(a=="tk")return tkCard(v);if(a=="tb")return tkShow();if(a=="tw"){rG0=null;st.g.r=v;st.g.b=gRG().b[0][0];st.g.t=null;gSave();return tkShow()}}
