// Distances are uncertainty checks against the schematic map, not a survey.
const RESCUE_AGE=120000,RESCUE_ACC=75;
function routeRisk(m){
 if(!m||![m.x,m.y].every(Number.isFinite))return "fix";
 const manual=m===st.pin, a=manual?0:m.acc;
 if(!manual&&(!Number.isFinite(a)||a<0||a>RESCUE_ACC||!Number.isFinite(m.at)||m.at>Date.now()||!recent(m.at,RESCUE_AGE)))return "fix";
 const p=[m.x,m.y];
 // The estimated outline nearly coincides with the Jumbo #3 terminal. Do not move or shrink a closure.
 if(D.zones.some(z=>lineD(p,z.p.concat([z.p[0]]))<=Math.max(a,10)))return "edge";
 if(zoneAt(p))return "inside";
 return "";
}
function holdRoute(reason){
 st.route=null;st.ftp=null;st.sel=null;st.onl=null;
 const msg=reason=="fix"?"定位過舊或誤差太大。":reason=="edge"?"定位靠近禁區示意邊界，無法判斷在哪一側。":reason=="far"?"無法確認到雪道的安全路徑。":"位置落在圖示禁區，禁止進入。";
 sheet(`<div data-peek><div class="hd"><div><h2>暫停從這裡帶路</h2><p>${msg}</p>${reason==="edge"?'<span class="bad">禁止進入</span>':""}</div>${X}</div><p>以現場標誌和巡邏隊指示為準。不要跨繩或抄近路。</p><div class="acts"><button class="bt p" data-a="help">求助 SOS</button><button class="bt" data-a="retryFix">重新定位</button><button class="bt" data-a="pk" data-w="a">選已確認的起點</button></div></div>`);
 if(!st.rq)st.rq={a:"me",b:"poi:park",mode:"any",max:2,t:jst(),back:false};
 draw();
}
function checkRouteFix(){
 if(st.sos||!st.route||st.rq?.back||st.rq?.a!=="me"||st.pin)return;
 const risk=routeRisk(st.me)||(!meEdges().length?"far":"");
 if(risk)holdRoute(risk);
}
function powderSafety(k){
 return `<div class="snowSafety">只滑開放雪道，勿跨繩。${k==="ns"?'<a target="_blank" rel="noopener noreferrer" href="https://www.niseko.ne.jp/en/niseko-avalanche-report/">官方雪崩公告與 Gate ↗</a>':"新雪評分不代表安全。"}</div>`;
}
// No server, auto-dial, storage or implicit location sharing. Each open starts a new draft.
let rescue=null;
function sosTimeOK(m){
 return m&&[m.lat,m.lon,m.acc,m.at].every(Number.isFinite)&&m.at>0&&m.at<=Date.now()&&Math.abs(m.lat)<=90&&Math.abs(m.lon)<=180&&m.acc>=0;
}
function fixText(m){
 if(!sosTimeOK(m))return "尚未定位";
 return `<div class="meta"><strong>上次定位</strong><time>${stamp(m.at)}</time><bdi dir="ltr">±${Math.ceil(m.acc)} m</bdi></div><bdi dir="ltr">${m.lat.toFixed(5)}, ${m.lon.toFixed(5)}</bdi>${recent(m.at,RESCUE_AGE)?"":" · 已過期"}`;
}
const sosJapanese=[
 String.raw`道に迷いました。助けが必要です。 / I am lost. Please help.`,
 String.raw`雪山で救助が必要です。 / Mountain emergency. I need rescue.`,
 String.raw`車が動きません。ロードサービスをお願いします。 / My vehicle is stuck. I need roadside assistance.`,
 String.raw`助けが必要です。 / Please help me.`
];
const sosLabels=()=>["迷路","雪難求救","車輛拋錨"];
function sosText(r){
 const m=r.fix,note=r.note.trim();
 const parts=[sosJapanese[r.kind]];
 if(note)parts.push(note);
 if(sosTimeOK(m)&&recent(m.at,RESCUE_AGE)){
  const a=m.lat.toFixed(5),b=m.lon.toFixed(5);
  parts.push(`GPS ±${Math.ceil(m.acc)} m · ${stamp(m.at)}`,`${a}, ${b}`);
  if(m.acc>RESCUE_ACC)parts.push(String.raw`位置は不正確です。 / Low accuracy`);
  parts.push("https://maps.google.com/?q="+a+","+b);
 }else parts.push(String.raw`現在地未確認 / Location unknown`);
 parts.push(String.raw`受信したら返信してください。 / Please reply.`);
 return parts.join("\n");
}
function sosLocals(k){
 if(k==="ns")return `<details><summary>人在二世谷？查看四區緊急電話</summary><a class="call" href="tel:0136223760">比羅夫 Grand Hirafu<span>0136-22-3760</span></a><a class="call" href="tel:0136230104">花園 Hanazono<span>0136-23-0104</span></a><a class="call" href="tel:0136442211">Niseko Village<span>0136-44-2211</span></a><a class="call" href="tel:0136582080">安努普利<span>0136-58-2080</span></a><a target="_blank" rel="noopener noreferrer" href="https://www.town.niseko.lg.jp/resources/output/contents/image/release/3161/60219/nisekorules2026-2027%28J-E%29ura.jpg">Niseko Rules 2026–27</a></details>`;
 const r=rR(k);
 return r?`<p class="mut">${esc(r.n)} · 尚無核實的巡邏隊電話。<a target="_blank" rel="noopener noreferrer" href="${esc(r.u)}">雪場官網 ↗</a></p>`:"";
}
function sosPanel(){
 const m=st.pin;
 const fix=m&&!RZ&&[m.x,m.y].every(Number.isFinite)?`<div class="meta">手動標記</div><bdi dir="ltr">${(D.o[0]-m.y/D.o[3]).toFixed(5)}, ${(D.o[1]+m.x/D.o[2]).toFixed(5)}</bdi>`:fixText(st.me);
 return `<div class="quickCall"><a class="call" href="tel:119">救護車・消防<span>119</span></a><a class="call" href="tel:110">警察・事故<span>110</span></a></div>
 <div class="helpModes">${sosLabels().map((s,i)=>`<button class="bt" data-a="sosMode" data-v="${i}" aria-pressed="false">${s}</button>`).join("")}</div>
 <div id="roadHelp" hidden><a class="call" href="tel:0570008139">JAF<span>0570-00-8139</span></a><a href="https://jaf.or.jp/common/call-road-service/web" target="_blank" rel="noopener noreferrer">JAF 線上請求道路救援 ↗</a><p class="mut">通話及救援可能收費。有人受傷請先打 119。</p></div>
 <div class="fix"><div id="fix">${fix}${m||sosTimeOK(st.me)?'<div class="mut">尚未加入訊息</div>':""}</div><div class="mut" id="fixMsg" role="status"></div></div>
 <div class="acts sosBtns"><button class="bt" data-a="sos">加入目前座標</button><button class="bt p" data-a="sosDraft">預覽求救訊息</button></div>
 <div id="rescueDraft" hidden>
 <input id="helpLandmark" autocomplete="off" maxlength="130" placeholder="地標、纜車塔號或車牌（選填）" aria-label="地標、纜車塔號或車牌（選填）">
 <div class="helpText" id="helpText" dir="auto"></div>
 <p class="mut">請選聯絡人並在訊息 App 送出。分享不會自動報警，請確認對方回覆。</p>
 <div class="acts sosBtns"><button class="bt p" data-a="sosShare">分享求救訊息</button><button class="bt" data-a="sosCopy">複製訊息</button></div>
 <div id="helpStatus" role="status"></div>
 <a class="call" href="sms:">開啟簡訊，貼上並送出 ↗</a>
 </div>`;
}
function lost(){
 closeTools();rTk++;rP=null;JY.seq++;st.route=null;st.ftp=null;st.sel=RZ?{t:"lost"}:null;
 const k=$("body").querySelector("[data-resort-help]")?.dataset?.resortHelp||RZ?.k||(st.tab==="go"&&st.g.t)||"ns";
 rescue={kind:null,note:"",fix:null,k};
 const resorts=pmAllR();
 sheet(`<div data-peek><div class="hd"><div><h2>需要幫忙嗎？</h2><div class="mut">日本境內 · 不會自動撥號或傳訊</div></div>${X}</div>${sosPanel()}</div>
 <p class="mut">情況緊急請直接撥號，不用等定位。無通訊訊號時請向附近的人求助。</p>
 <div id="snowHelp"><label>查詢雪場聯絡方式<select id="resortHelp">${resorts.map(r=>`<option value="${r.k}" ${r.k===k?"selected":""}>${esc(r.n)}</option>`).join("")}</select></label><div id="localHelp">${sosLocals(k)}</div>
 <p>不要鑽繩子，不要往樹林或山谷切。向救援人員說明看得到的雪道名稱或纜車塔號碼。</p></div>`,{sos:true});
 if(innerWidth<760){$("sheet").classList.add("full");setMini(false)}
 const r=rescue;
 $("resortHelp").onchange=e=>{$("localHelp").innerHTML=sosLocals(e.target.value)};
 $("helpLandmark").oninput=e=>{r.note=e.target.value;renderHelp(r)};
 draw();
}
function renderHelp(r){
 if(!r||r!==rescue||r.kind==null)return;
 $("helpText").textContent=sosText(r);
 $("helpStatus").textContent="";
}
function chooseHelp(i){
 const r=rescue;if(!r||![0,1,2,3].includes(i))return;
 if(i===r.kind)return;
 r.kind=i;
 $("roadHelp").hidden=i!==2;$("snowHelp").hidden=i===2;
 $("rescueDraft").hidden=false;
 $("body").querySelectorAll?.('[data-a="sosMode"]').forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.v===i)));
 renderHelp(r);
 if(innerWidth<760){$("sheet").classList.add("full");setMini(false)}
}
function sosLocate(){
 const out=$("fix"),msg=$("fixMsg"),r=rescue;
 if(!r||!out||!msg||out.busy)return;
 const btn=$("body").querySelector('[data-a="sos"]');
 const finish=message=>{out.busy=false;if(btn)btn.disabled=false;msg.textContent=message};
 const fail=()=>finish("定位沒成功");
 r.fix=null;renderHelp(r);
 if(!isSecureContext||!navigator.geolocation){out.innerHTML="尚未定位";return fail()}
 out.innerHTML="尚未定位";out.busy=true;if(btn)btn.disabled=true;
 msg.textContent="正在找你的位置…";
 try{
  navigator.geolocation.getCurrentPosition(pos=>{
   if(!r||rescue!==r)return;
   const {latitude:lat,longitude:lon,accuracy:acc}=pos.coords;
   const m={lat,lon,acc,at:pos.timestamp};
   if(!sosTimeOK(m)||!recent(m.at,RESCUE_AGE))return fail();
   r.fix=m;out.innerHTML=fixText(m);finish(acc>RESCUE_ACC?"定位誤差大，請補充地標":"");renderHelp(r);
  },fail,{enableHighAccuracy:true,maximumAge:0,timeout:15000});
 }catch(e){fail()}
}
function expireHelp(){
 const r=rescue;
 if(!r?.fix||sosTimeOK(r.fix)&&recent(r.fix.at,RESCUE_AGE))return false;
 r.fix=null;$("fix").innerHTML="尚未定位";$("fixMsg").textContent="座標過期，已從訊息移除。請重新定位。";renderHelp(r);$("helpStatus").textContent=$("fixMsg").textContent;return true;
}
async function sendHelp(copy){
 const r=rescue;if(!r||r.kind==null)return;
 if(expireHelp()){$("fixMsg").scrollIntoView?.({block:"nearest"});return}
 const text=sosText(r),status=$("helpStatus");
 if(text!==$("helpText").textContent){renderHelp(r);return}
 if(r.busy)return;
 r.busy=true;
 let msg;
 try{
  if(copy){
   if(!navigator.clipboard?.writeText)throw Error();
   await navigator.clipboard.writeText(text);msg="已複製，請貼到簡訊或通訊軟體送出。";
  }else{
   if(!navigator.share)throw Error();
   await navigator.share({text});msg="無法確認送達，請確認對方回覆。";
  }
 }catch(e){msg=e?.name==="AbortError"?"分享已取消，尚未確認送出。":copy?"請長按上方文字複製。":"無法分享，請複製訊息後傳送。"}
 finally{r.busy=false}
 if(rescue===r&&text===$("helpText").textContent){
  status.textContent=msg;status.scrollIntoView?.({block:"nearest"});
 }
}
