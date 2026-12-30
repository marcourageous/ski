/* ---------- 找教練 ---------- */
// 資料在 coach.json，2026-12-27 逐一看各校自己的網頁。k 雪場、l 教學語言（空的是網頁沒寫）、g 2 有平花課 1 說可以教平花 0 沒寫、of 雪場官方、p [課別,小時(0 沒寫),最低價,計價]
const CO=/*COACH*/[];_dd(CO);st.co={l:"",b:"",t:0};let coBack=null;
const COL=()=>({zh:"中文",yue:"粵語",en:"英文",ja:"日文"}),coP=([y,h,n,u])=>{const T={gt:"平花班",pv:"私人課",gr:"團體班"}[y],U={p:"每人",g:"整組","1":"1 人","2":"1–2 人"}[u],m="¥"+String(n).replace(/\B(?=(\d{3})+$)/g,",");return h?`${T} ${h} 小時 ${m} 起（${U}）`:`${T} ${m} 起（${U}）`};
function coList(){const q=st.co,K=new Map(gR().map(r=>[r.k,r]));return CO.filter(c=>c.k.some(k=>K.has(k))&&(!q.l||c.l.includes(q.l))&&(!q.b||c.b.includes(q.b))&&(!q.t||c.g)).map(c=>({c,R:c.k.filter(k=>K.has(k)).map(k=>K.get(k))})).sort((a,b)=>b.c.g-a.c.g||Math.min(...a.R.map(r=>r.m))-Math.min(...b.R.map(r=>r.m)))}
function coShow(){const q=st.co,L=coList(),N=COL(),seg=(w,cur,o)=>`<div class="seg">${o.map(([v,n])=>`<button data-a="kf" data-w="${w}" data-v="${v}" aria-pressed="${cur==v}">${n}</button>`).join("")}</div>`;st.route=null;st.sel=null;st.ftp=null;
 sheet(`<div data-peek><div class="hd"><div><h2>找教練</h2><div>${L.length?`${gRG().n}有 ${L.length} 個選擇`:"沒有符合的學校，換個條件試試"}</div></div>${X}</div>${seg("t",q.t,[[0,"全部課程"],[1,"能教平花"]])}</div>
 <div class="acts">${hBtn()}${RGS.map(g=>`<button class="chip" data-a="kf" data-w="r" data-v="${g.id}" aria-pressed="${g.id==gRG().id}">${g.n}</button>`).join("")}</div>
 ${seg("l",q.l,[["","語言不限"],...Object.entries(N)])}${seg("b",q.b,[["","單雙板都可以"],["sb","單板"],["ski","雙板"]])}
 ${L.map(({c,R})=>`<div class="co"><b>${esc(c.n)}</b>${c.g?` <span class="tag" style="background:#d6264a">${c.g>1?"有平花課":"可以教平花"}</span>`:""}<br><span class="mut">${R.map(r=>esc(r.n)).join("、")}・${c.l.length?c.l.map(x=>N[x]).join("、"):"教學語言看官網"}・${c.b.map(x=>x=="sb"?"單板":"雙板").join("、")}</span>${c.t?`<br>${esc(c.t)}`:""}<br>${c.p.length?c.p.map(coP).join("<br>"):"價格看官網"}<div class="acts"><a class="bt p" target="_blank" rel="noopener" href="${c.u}">看課程和預約</a></div></div>`).join("")}
 <p class="mut">資料來自各校網站，2026-12-27 查的。價格是查到的最低價，會隨日期和人數變，多半不含纜車票和雪具。排序是能教平花的在前，再看遠近，不代表推薦。這裡不會幫你預約，付款前先看清楚取消規定。</p>`,{mini:false});tab("coach");draw()}
function coAct(v,b){const w=b.dataset.w;if(w=="r"){st.g.r=v;st.g.b=gRG().b[0][0];st.g.t=null;gSave()}else st.co[w]=w=="t"?+v:v;coShow()}
/* ---------- 語言 ---------- */
// 每種語言後面加上現在這個語言的說法，例如 Türkçe 土耳其文
function lgN(k){if(k==LG.c)return"";try{const s=new Intl.DisplayNames([LG.c],{type:"language"}).of(k);return s&&s!=k&&s!=LG.N[k]?`<br><small>${esc(s)}</small>`:""}catch(e){return""}}
function lgPage(){st.route=null;st.sel=null;sheet(`<div data-peek><div class="hd"><div><h2>語言 / Language</h2></div>${X}</div></div><div class="lg">${Object.entries(LG.N).map(([k,n])=>`<button class="bt${k==LG.c?" p":""}" data-a="lg" data-v="${k}" lang="${k}">${n}${lgN(k)}</button>`).join("")}</div><p class="mut">雪道和纜車保留現場標示的英文名，卡片裡附翻譯和日文名。翻譯由電腦產生，緊急時以現場標示為準。</p>`,{mini:false});draw()}
