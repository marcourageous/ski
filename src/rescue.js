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
 sheet(`<div data-peek><div class="hd"><div><h2>暫停從這裡帶路</h2><p>${msg}</p>${reason==="edge"?'<span class="bad">禁止進入</span>':""}</div>${X}</div><p>以現場標誌和巡邏隊指示為準。不要跨繩或抄近路。</p><div class="acts"><button class="bt p" data-a="help">緊急電話</button><button class="bt" data-a="retryFix">重新定位</button><button class="bt" data-a="pk" data-w="a">選已確認的起點</button></div></div>`);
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
// Shown on the home page and the emergency page, never folded away.
const unofficial=()=>`<div class="note"><b>非官方的個人專案，不是雪場或救難單位的 App。</b>資料可能有錯或過期，一律以現場標誌、工作人員和巡邏隊為準。<a href="https://github.com/marcourageous/yukiban/issues/new/choose" target="_blank" rel="noopener">回報錯誤 ↗</a></div>`;
// This page must never look like help is on the way. The app alerts nobody: calling, or asking someone on the spot, does.
// Numbers and places only from each resort's own site, map or safety sheet. Checked 2027-01-02; recheck every season.
// p patrol room or direct patrol line. e the number the resort itself prints for accidents. o main line, which is not patrol.
// st patrol or first-aid stations, as written on the resort's map. Numbers seen only on travel sites are left out.
// Teine, Racey, Greenpia, Asarigawa: marks on the course map. Kokusai: 2026-27 map. Sahoro: /winter/ski "スキーパトロール室・救護室".
// Moiwa: Niseko Rules 2026-27. Kamui: "パトロール直通", /today/. Kiroro: Ski Guide 2026-27 "緊急連絡番号 … パトロール室".
// Furano: both 2026-27 maps print the ski area office (f), but the patrol line differs: pj on the Japanese map (file.jsp?id=530420),
// pe on the English one (en/ski/furano/mountain_map.jpg). Until the resort says which is right, show the office first and both lines.
// Asahidake (lost): the resort's "tasukaru map" says to call 110 when lost or in distress. Tomamu: 2026-27 map "非常時の緊急連絡". Pippu: course guide "スキー場内での事故の際は".
// Kurodake: 2025 map, "スキー場管理区域外での緊急通報先は警察へ 110".
const PATROL={
 mo:{p:"0136-59-2511"},km:{p:"0166-72-2311"},ki:{p:"0135-34-7175"},fu:{f:"0167-22-1119",pj:"090-3391-3340",pe:"080-8299-1223"},
 tm:{e:"0167-58-1220",o:"0167-58-1111"},pp:{e:"0166-85-3056",st:"Center House"},
 ru:{o:"0136-46-3331",st:"Mt. Isola (top) · Isola No.4 Quad (base) · Steamboat · Isola 2000 · Lone Pine · Highland Lodge"},
 te:{o:"011-682-6000",st:"Mt. Teine (top) · Highland Patrol Center · Olympia Patrol Station"},
 ko:{o:"011-598-4511",st:"Ski Center"},sa:{o:"0156-64-4121",st:"Gondola Station 1F"},ra:{o:"0123-57-7766",st:"Center House"},
 ar:{o:"0134-54-0101",st:"Next to Rental House"},gp:{o:"01374-5-2277",st:"Lift ticket building"},kd:{o:"01658-5-3031",out:1},
 on:{o:"0134-62-2228"},ba:{o:"011-641-0071"},mw:{o:"050-3662-8715"},tg:{o:"0134-33-7381"},cm:{o:"0166-82-5001"},ad:{o:"0166-68-9111",lost:1},
 nn:{o:"0138-67-3355"},pr:{o:"0137-83-7111"},ny:{o:"01654-2-1180"},as:{o:"0136-23-2743"}
};
const callA=(n,t)=>`<a class="call" href="tel:${n.replace(/-/g,"")}">${t}<span>${n}</span></a>`;
// No server, auto-dial, storage or implicit location sharing. Each open starts a new draft.
let rescue=null;
function sosTimeOK(m){
 return m&&[m.lat,m.lon,m.acc,m.at].every(Number.isFinite)&&m.at>0&&m.at<=Date.now()&&Math.abs(m.lat)<=90&&Math.abs(m.lon)<=180&&m.acc>=0;
}
function fixText(m){
 if(!sosTimeOK(m))return "尚未定位";
 return `<div class="meta"><strong>上次定位</strong><time>${stamp(m.at)}</time><bdi dir="ltr">±${Math.ceil(m.acc)} m</bdi></div><bdi class="xy" dir="ltr">${m.lat.toFixed(5)}, ${m.lon.toFixed(5)}</bdi>${recent(m.at,RESCUE_AGE)?"":`<div class="bad">${ago(m.at)}的位置，你可能已經移動。</div>`}`;
}
const sosJapanese=[
 String.raw`道に迷いました。助けが必要です。 / I am lost. Please help.`,
 String.raw`雪山で救助が必要です。 / Mountain emergency. I need rescue.`,
 String.raw`車が動きません。ロードサービスをお願いします。 / My vehicle is stuck. I need roadside assistance.`,
 String.raw`助けが必要です。 / Please help me.`
];
const sosLabels=()=>["迷路","受傷或受困","車輛拋錨"];
function sosText(r){
 const m=r.fix,note=r.note.trim();
 const parts=[sosJapanese[r.kind]];
 if(note)parts.push(note);
 // A friend may be able to call. 119 only works from inside Japan.
 // Lost: police (110) or fire (119) both send rescue. Hurt: 119.
 if(r.kind===0)parts.push(String.raw`日本にいる方は110番か119番に通報してください。 / If you are in Japan, please call 110 or 119 for me.`);
 if(r.kind===1)parts.push(String.raw`日本にいる方は119番に通報してください。 / If you are in Japan, please call 119 for me.`);
 if(sosTimeOK(m)){
  const a=m.lat.toFixed(5),b=m.lon.toFixed(5);
  parts.push(`GPS ±${Math.ceil(m.acc)} m · ${stamp(m.at)}`,`${a}, ${b}`);
  if(!recent(m.at,RESCUE_AGE))parts.push(String.raw`最後に確認した位置です。移動した可能性があります。 / Last known position. I may have moved.`);
  if(m.acc>RESCUE_ACC)parts.push(String.raw`位置は不正確です。 / Low accuracy`);
  parts.push("https://maps.google.com/?q="+a+","+b);
 }else parts.push(String.raw`現在地未確認 / Location unknown`);
 parts.push(String.raw`受信したら返信してください。 / Please reply.`);
 return parts.join("\n");
}
function sosLocals(k){
 if(k==="ns")return `<div class="patrols">${callA("0136-22-3760","比羅夫 Grand Hirafu")}${callA("0136-23-0104","花園 Hanazono")}${callA("0136-44-2211","Niseko Village")}${callA("0136-58-2080","安努普利")}</div><p class="mut"><a target="_blank" rel="noopener noreferrer" href="https://www.town.niseko.lg.jp/resources/output/contents/image/release/3161/60219/nisekorules2026-2027%28J-E%29ura.jpg">Niseko Rules 2026–27</a></p>`;
 const r=rR(k);if(!r)return "";
 const x=PATROL[k]||{},own=x.p||x.e,n=esc(r.n),web=`<a target="_blank" rel="noopener noreferrer" href="${esc(r.u)}">雪場官網 ↗</a>`;
 return `${x.lost?`<p><b>${"官方寫明：迷路或山難請打 110（警察）。"}</b></p>`:""}${x.f?`<div class="patrols">${callA(x.f,`${n} 雪場事務所`)}${callA(x.pj,"巡邏隊直通（日文版官方地圖）")}${callA(x.pe,"巡邏隊直通（英文版官方地圖）")}</div><p>${"兩份官方地圖的巡邏隊電話不同，我們無法確認哪支對。先打事務所；沒人接就打 119。"}</p>`:own?`<div class="patrols">${callA(own,x.p?`${n} 巡邏隊`:`${n} 緊急聯絡電話`)}</div>`:`<p>${n}：我們沒找到官方公開的巡邏隊電話，請打 119。${web}</p>`}${x.out?`<p>${"雪場範圍外出事：打 110 報警。"}</p>`:""}${x.st?`<p><b>${"巡邏站、救護室："}</b><bdi dir="ltr">${x.st}</bdi></p>`:""}${x.o?`<div class="mainLine">${callA(x.o,"雪場總機，不是巡邏隊")}</div>`:""}`;
}
// Standing in a resort: show that resort's patrol first.
function sosHere(){
 const m=st.me;if(!m||st.pin||!sosTimeOK(m)||!recent(m.at,36e5))return "";
 const k=mdOn({latitude:m.lat,longitude:m.lon,accuracy:m.acc});
 return k&&(k==="ns"||rR(k))?k:"";
}
function sosPanel(k){
 const m=st.pin;
 const fix=m&&!RZ&&[m.x,m.y].every(Number.isFinite)?`<div class="meta">手動標記</div><bdi class="xy" dir="ltr">${(D.o[0]-m.y/D.o[3]).toFixed(5)}, ${(D.o[1]+m.x/D.o[2]).toFixed(5)}</bdi>`:fixText(st.me);
 return `<div class="sosTop">這個 App 不會通知任何人。請現在打電話。</div>
 <div class="quickCall"><a class="call" href="tel:119">受傷・救護車、消防<span>119</span></a><a class="call" href="tel:110">迷路、受困・警察<span>110</span></a></div>
 <div id="snowHelp"><label>雪場巡邏隊<select id="resortHelp">${pmAllR().map(r=>`<option value="${r.k}" ${r.k===k?"selected":""}>${esc(r.n)}</option>`).join("")}</select></label><div id="localHelp">${sosLocals(k)}</div></div>
 <h3>打不通，或不能打？</h3><ul class="sosNo"><li><b>請纜車人員或附近任何人幫你打。</b>有些旅遊用 eSIM 只能上網，打不了 119。</li><li><b>完全沒有訊號：</b>iPhone 14 (iOS 17.6+) 以上在日本可以用衛星傳訊給緊急單位，要在戶外、看得到天空。在中國大陸等地買的不能用，在香港、澳門買的要 iPhone 16e 以上。<a href="https://support.apple.com/101573" target="_blank" rel="noopener noreferrer">Apple ↗</a></li></ul>
 <h3>告訴救援人員你在哪</h3><p>先打電話，不用等手機定位。說出看得到的雪道名稱或纜車塔號碼。不要鑽繩子，不要往樹林或山谷切。</p>
 <div class="fix"><div id="fix">${fix}</div><div class="mut" id="fixMsg" role="status"></div></div>
 <div class="acts sosBtns"><button class="bt" data-a="sos">重新定位</button></div>
 <details class="fo" data-k="jaf"><summary>車子拋錨，沒有人受傷</summary><div id="roadHelp">${callA("0570-00-8139","JAF")}<a href="https://jaf.or.jp/common/call-road-service/web" target="_blank" rel="noopener noreferrer">JAF 線上請求道路救援 ↗</a><p class="mut">通話及救援可能收費。有人受傷請先打 119。</p></div></details>`;
}
// Last and plain: a message to a friend is a backup, not a way to be rescued.
const sosFriend=()=>`<h3>告訴朋友我在哪</h3><div class="note red"><b>這不是求救。</b>朋友可能沒看到，也不會有人因此出動。</div>
 <div class="helpModes">${sosLabels().map((s,i)=>`<button class="bt" data-a="sosMode" data-v="${i}" aria-pressed="false">${s}</button>`).join("")}</div>
 <div id="rescueDraft" hidden>
 <input id="helpLandmark" autocomplete="off" maxlength="130" placeholder="地標、纜車塔號或車牌（選填）" aria-label="地標、纜車塔號或車牌（選填）">
 <div class="helpText" id="helpText" dir="auto"></div>
 <p class="mut">請選聯絡人並在訊息 App 送出。分享不會自動報警，請確認對方回覆。</p>
 <div class="acts sosBtns"><button class="bt" data-a="sosShare">分享訊息</button><button class="bt" data-a="sosCopy">複製訊息</button></div>
 <div id="helpStatus" role="status"></div>
 <a class="call" href="sms:">開啟簡訊，貼上並送出 ↗</a>
 </div>`;
function lost(){
 closeTools();rTk++;rP=null;JY.seq++;st.route=null;st.ftp=null;st.sel=RZ?{t:"lost"}:null;
 const k=$("body").querySelector("[data-resort-help]")?.dataset?.resortHelp||RZ?.k||sosHere()||(st.tab==="go"&&st.g.t)||"ns";
 rescue={kind:null,note:"",fix:null,k};
 sheet(`<div data-peek><div class="hd"><div><h2>緊急狀況：打給誰</h2><div class="mut">日本境內的電話</div></div>${X}</div>${sosPanel(k)}</div>
 ${sosFriend()}${unofficial()}`,{sos:true});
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
 $("rescueDraft").hidden=false;
 $("body").querySelectorAll?.('[data-a="sosMode"]').forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.v===i)));
 renderHelp(r);
 if(innerWidth<760){$("sheet").classList.add("full");setMini(false)}
 // Choosing what happened is the go-ahead to look up the position. Nothing leaves the phone until they share it.
 if(!r.fix)sosLocate();
}
function sosLocate(){
 const out=$("fix"),msg=$("fixMsg"),r=rescue;
 if(!r||!out||!msg||out.busy)return;
 const btn=$("body").querySelector('[data-a="sos"]');
 const finish=message=>{out.busy=false;if(btn)btn.disabled=false;msg.textContent=message};
 // An old position with its time is better than none.
 const fail=()=>{if(!r.fix&&!st.pin&&sosTimeOK(st.me)){const{lat,lon,acc,at}=st.me;r.fix={lat,lon,acc,at};renderHelp(r)}if(r.fix)out.innerHTML=fixText(r.fix);finish("定位沒成功")};
 if(!isSecureContext||!navigator.geolocation)return fail();
 out.busy=true;if(btn)btn.disabled=true;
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
// The position stays, but its age is always in view.
function ageHelp(){
 const r=rescue,out=$("fix");if(!r?.fix||!out||out.busy)return;
 out.innerHTML=fixText(r.fix);
 if(r.kind!=null&&$("helpText").textContent!==sosText(r))renderHelp(r);
}
async function sendHelp(copy){
 const r=rescue;if(!r||r.kind==null)return;
 if(r.busy)return;
 ageHelp();
 const text=sosText(r),status=$("helpStatus");
 if(text!==$("helpText").textContent)renderHelp(r);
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
