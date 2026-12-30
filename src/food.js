/* ---------- 二世谷美食地圖（2026-12 查證，修正版 v1.10） ---------- */
// 名稱、座標、營業時間來自官網與公開地圖資訊（2026-12-27 複查）。圖示皆為 inline SVG，離線可用。
// 動畫限流約 10 fps，切背景、離開美食模式、進他區或尊重減少動態設定時自動停止。
const FCAT=[["all","全部"],["bf","早餐"],["lunch","午餐"],["dinner","晚餐"],["ramen","拉麵"],["grill","燒肉・烤肉"],["iza","居酒屋"],["sushi","壽司・海鮮"],["cafe","咖啡・甜點"],["late","夜滑後還開"]];
/* n 名稱, r 區, la/lo 座標, ic 圖示, c 分類, h 營業時間, pr 價位, bk 訂位, sg 招牌, q 排隊, lt 19:00 後還開, mt 山上 */
const FOOD=[
{n:"NEST813",r:"H",la:42.867816,lo:140.680097,ic:"bowl",c:["lunch","cafe"],h:"11:00–16:00",pr:"¥¥¥",bk:"半包廂可訂",sg:"Ace Gondola 山頂餐廳，落地窗看羊蹄山",mt:1},
{n:"ACE HILL",r:"H",la:42.86842,lo:140.68002,ic:"ramen",c:["lunch","ramen"],h:"10:00–15:30（最後點餐 15:00）",pr:"¥¥",bk:"不用訂位",sg:"山頂拉麵專門店",mt:1},
{n:"King Bell Hut",r:"H",la:42.870626,lo:140.68068,ic:"bowl",c:["lunch","ramen"],h:"10:00–15:30（最後點餐 15:00）",pr:"¥¥",bk:"不用訂位",sg:"King Gondola 山頂，北海道料理與拉麵",mt:1},
{n:"sanshoku",r:"H",la:42.8642,lo:140.7012,ic:"sun",c:["bf","lunch","cafe"],h:"早餐 8:00–11:00、午餐 11:00–15:00、下午茶 15:00–19:00",pr:"¥¥",bk:"不用訂位",sg:"Mountain Center 2F，滑前早餐和滑後小酌"},
{n:"POWDERHOOD",r:"H",la:42.861165,lo:140.699142,ic:"moon",c:["bf","lunch","dinner"],h:"早餐 8:00–10:30、午餐 10:30–15:00、晚餐 15:00–21:00（夜滑期，餐點最後點餐 20:00）",pr:"¥¥¥",bk:"晚餐建議訂位",sg:"ALPEN NODE 精釀啤酒與西式餐點",lt:1},
{n:"Hanazono EDGE",r:"Z",la:42.891697,lo:140.699667,ic:"ramen",c:["lunch","dinner","ramen","cafe"],h:"咖啡 8:00–18:00、餐廳 10:00–20:30（夜滑期）",pr:"¥¥",bk:"不用訂位",sg:"螃蟹拉麵、炸豬排咖哩，600 個座位不怕沒位",lt:1},
{n:"Café Hanazono 308",r:"Z",la:42.89314,lo:140.70014,ic:"cafe",c:["bf","cafe"],h:"8:00–19:30（非夜滑期到 16:30）",pr:"¥¥",bk:"不用訂位",sg:"Hanazono 308 裡的咖啡與甜點",lt:1},
{n:"Hana1 Café",r:"Z",la:42.8915,lo:140.69969,ic:"cafe",c:["lunch","cafe"],h:"8:00–16:00",pr:"¥",bk:"不用訂位",sg:"Hanazono 1 號纜車旁，熱三明治與可麗餅"},
{n:"The Lookout Café",r:"V",la:42.861924,lo:140.666237,ic:"cafe",c:["lunch","cafe"],h:"10:30–15:00（最後點餐 14:30）",pr:"¥¥",bk:"不用訂位",sg:"Village 山上景觀木屋咖啡，只能滑雪抵達",mt:1},
{n:"Niseko-yo 餐飲街",r:"V",la:42.845925,lo:140.683347,ic:"lantern",c:["lunch","dinner","ramen","grill","sushi","cafe"],h:"午餐約 11:30–15:00、晚餐約 17:00–22:00（咖啡約 9:30 起）",pr:"¥¥–¥¥¥",bk:"部分名店建議訂位",sg:"Village 餐飲聚落，拉麵、燒肉、壽司、披薩與咖啡集中於此",lt:1},
{n:"Nook Annupuri",r:"A",la:42.849156,lo:140.645498,ic:"grill",c:["lunch","dinner","ramen","grill"],h:"11:00–16:00（12/19–2/28 到 20:00）、烤肉角 17:00–20:00",pr:"¥¥",bk:"晚餐烤肉建議訂位",sg:"成吉思汗烤羊肉、海鮮與和牛，午餐拉麵咖哩",lt:1},
{n:"Annupuri Rest House",r:"A",la:42.848524,lo:140.646059,ic:"bowl",c:["lunch","ramen"],h:"10:00–14:30（休息區 8:30 起開放）",pr:"¥",bk:"不用訂位",sg:"美食街拉麵、咖哩、丼飯，價格親民"},
{n:"Paradise Hut",r:"A",la:42.8563,lo:140.6524,ic:"cafe",c:["lunch","cafe"],h:"10:00–16:00（最後點餐 15:30）",pr:"¥¥",bk:"不用訂位",sg:"山上小屋咖啡，只有 26 個座位",mt:1},
{n:"AFURI Setsu Niseko",r:"H",la:42.861176,lo:140.707056,ic:"ramen",c:["lunch","dinner","ramen"],h:"11:00–22:00（旺季至 22:30，最後點餐前 30 分）",pr:"¥¥",bk:"可訂位，現場常要等；僅收無現金支付",sg:"柚子鹽拉麵與餃子，鎮上少數開整天的拉麵",q:1,lt:1},
{n:"旭川拉麵 登山軒",r:"H",la:42.859888,lo:140.70271,ic:"ramen",c:["lunch","dinner","ramen"],h:"冬季通常 11:00–22:00（最後點餐約 21:30，依當日湯頭調整）",pr:"¥",bk:"不能訂位，現場排隊",sg:"味噌奶油玉米拉麵，比羅夫老牌拉麵店",q:1,lt:1},
{n:"Bang Bang",r:"H",la:42.859905,lo:140.701736,ic:"lantern",c:["dinner","iza"],h:"17:30–23:00（最後點餐 22:30），週三公休",pr:"¥¥",bk:"一定要訂位，常提前額滿",sg:"串燒居酒屋名店，吧台位常排隊",q:1,lt:1},
{n:"Green Farm Deli Cafe",r:"H",la:42.860078,lo:140.706048,ic:"sun",c:["bf","lunch","cafe"],h:"7:30–17:00",pr:"¥¥",bk:"不用訂位",sg:"早午餐、和牛漢堡、自家烘焙咖啡"},
{n:"Graubünden",r:"H",la:42.864298,lo:140.713304,ic:"cake",c:["bf","lunch","cafe"],h:"8:00–17:00（最後點餐約 16:00），週三、週四公休",pr:"¥¥",bk:"不用訂位",sg:"麵包、蛋糕與咖啡，鎮上老字號"},
{n:"Tsubara Tsubara",r:"H",la:42.864061,lo:140.712761,ic:"bowl",c:["lunch","dinner"],h:"午餐 11:30–14:30、晚餐 18:00–20:30，週三公休",pr:"¥¥",bk:"晚餐可訂位",sg:"湯咖哩午餐、鍋物晚餐",lt:1},
{n:"Kumo 雲",r:"H",la:42.862821,lo:140.698157,ic:"lantern",c:["bf","lunch","dinner","iza"],h:"早餐 7:00–10:00、午餐 11:30 起、晚餐 17:30–23:00",pr:"¥¥¥",bk:"晚餐建議訂位",sg:"Skye Niseko 1F 現代居酒屋",lt:1},
{n:"The Flats",r:"H",la:42.860233,lo:140.705848,ic:"sushi",c:["dinner","sushi","grill"],h:"17:00–23:00（最後點餐 21:00）",pr:"¥¥¥",bk:"建議訂位，吧台可現場等",sg:"牛排與江戶前壽司吧台",lt:1},
{n:"Zuma Niseko",r:"H",la:42.856659,lo:140.708646,ic:"moon",c:["dinner","iza"],h:"15:00–24:00（冬季快閃）",pr:"¥¥¥¥",bk:"一定要訂位",sg:"國際名店冬季快閃，開到半夜",lt:1},
{n:"Fujizushi Niseko",r:"H",la:42.858796,lo:140.705239,ic:"sushi",c:["lunch","dinner","sushi"],h:"11:00–21:00",pr:"¥¥¥",bk:"建議訂位",sg:"海膽、鮪魚大腹、鮭魚卵壽司",lt:1},
{n:"Ezo Seafoods Fresh",r:"H",la:42.858943,lo:140.706221,ic:"sushi",c:["dinner","sushi"],h:"冬季 17:00–20:00（純外帶海產店，無內用）",pr:"¥¥¥¥",bk:"可提前線上預訂自取，或 17:00 起現場外帶",sg:"螃蟹與北海道海鮮外帶專門店，沒有內用座位",q:1,lt:1},
{n:"An Dining",r:"H",la:42.863374,lo:140.701355,ic:"moon",c:["bf","lunch","dinner"],h:"早餐 6:30–10:00、午餐 11:30–15:00、晚餐 17:30–23:00（餐點最後點餐 21:30）",pr:"¥¥¥",bk:"一定要訂位",sg:"Ki Niseko 1F，北海道食材套餐",lt:1},
{n:"高橋牧場 Milk Kobo",r:"A",la:42.836844,lo:140.675369,ic:"cake",c:["lunch","cafe"],h:"冬季 10:00–17:30",pr:"¥",bk:"不用訂位",sg:"霜淇淋、起司塔，開車去的甜點站"}];
FOOD.forEach(f=>{const p=toXY(f.la,f.lo);f.x=p[0];f.y=p[1]});
const fdOff=(t,i,force)=>rM.matches&&!force?0:Math.abs(Math.sin(t/420+i*1.7))*-7;
const fdSteam=(t,i,force)=>rM.matches&&!force?0:(t/900+i*.37)%1;
const fdFace=`<circle cx="42" cy="58" r="2.6" fill="#2b2b33"/><circle cx="58" cy="58" r="2.6" fill="#2b2b33"/><path d="M46 64Q50 68 54 64" stroke="#2b2b33" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="36" cy="63" r="3" fill="#ff9d9d" opacity=".8"/><circle cx="64" cy="63" r="3" fill="#ff9d9d" opacity=".8"/>`;
const fdSteamSvg=`<path class="fd-steam" d="M38 26q-4-6 0-11t0-11" stroke="#9fc6e8" stroke-width="3.4" fill="none" stroke-linecap="round"/><path class="fd-steam d2" d="M50 24q-4-6 0-11t0-11" stroke="#9fc6e8" stroke-width="3.4" fill="none" stroke-linecap="round"/><path class="fd-steam d3" d="M62 26q-4-6 0-11t0-11" stroke="#9fc6e8" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
function foodIcon(ic){
 const S={
 ramen:`${fdSteamSvg}<path d="M14 44h72a36 30 0 0 1-72 0Z" fill="#d64545" stroke="#8c2b2b" stroke-width="2.5"/><ellipse cx="50" cy="44" rx="36" ry="7" fill="#f7d774"/><path d="M28 43q6-5 12 0t12 0 12 0" stroke="#e8a33d" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M64 20l14-12M70 24l16-10" stroke="#8a5a2b" stroke-width="3.4" stroke-linecap="round"/>${fdFace}`,
 grill:`${fdSteamSvg}<rect x="16" y="42" width="68" height="34" rx="9" fill="#3a3f47"/><path d="M22 52h56M22 62h56" stroke="#15181d" stroke-width="4" stroke-linecap="round"/><ellipse cx="38" cy="47" rx="11" ry="6" fill="#c94f4f"/><ellipse cx="62" cy="47" rx="11" ry="6" fill="#e0745a"/><path d="M28 76l-5 12M72 76l5 12" stroke="#3a3f47" stroke-width="4" stroke-linecap="round"/>${fdFace}`,
 sushi:`<ellipse cx="50" cy="78" rx="38" ry="9" fill="#7fb3d9"/><rect x="22" y="52" width="24" height="18" rx="8" fill="#fff" stroke="#d8e2ea" stroke-width="2"/><rect x="54" y="52" width="24" height="18" rx="8" fill="#fff" stroke="#d8e2ea" stroke-width="2"/><path d="M20 54q14-14 28 0q-14 7-28 0Z" fill="#f28c6b"/><path d="M52 54q14-14 28 0q-14 7-28 0Z" fill="#d64545"/>${fdFace}`,
 cafe:`${fdSteamSvg}<path d="M24 40h46v22a16 16 0 0 1-16 16h-14a16 16 0 0 1-16-16Z" fill="#fff" stroke="#8a5a2b" stroke-width="2.5"/><path d="M70 46h6a9 9 0 0 1 0 18h-8" fill="none" stroke="#8a5a2b" stroke-width="3.4"/><ellipse cx="47" cy="42" rx="21" ry="5" fill="#8a5a2b"/><path d="M47 34q5 4 0 8q-5-4 0-8Z" fill="#f3ead9"/>${fdFace}`,
 cake:`<path d="M22 78V52h56v26Z" fill="#f7c8d8" stroke="#d97ba6" stroke-width="2.5"/><path d="M22 52q7 10 14 0t14 0 14 0 14 0" fill="#fff"/><rect x="22" y="64" width="56" height="6" fill="#fff" opacity=".8"/><circle cx="50" cy="40" r="8" fill="#d64545"/><path d="M50 33q3-8 10-9" stroke="#3d7a4a" stroke-width="3" fill="none" stroke-linecap="round"/>${fdFace}`,
 lantern:`<path d="M50 6v8" stroke="#8a5a2b" stroke-width="3.4"/><ellipse cx="50" cy="50" rx="30" ry="36" fill="#f2b632" stroke="#b97d10" stroke-width="2.5"/><path d="M28 34q22 9 44 0M24 50h52M28 66q22-9 44 0" stroke="#d98e1b" stroke-width="2.6" fill="none"/><rect x="38" y="12" width="24" height="7" rx="3" fill="#8c2b2b"/><rect x="38" y="81" width="24" height="7" rx="3" fill="#8c2b2b"/>${fdFace}`,
 bowl:`${fdSteamSvg}<path d="M14 46h72a36 30 0 0 1-72 0Z" fill="#2f6fa8" stroke="#1d4a70" stroke-width="2.5"/><ellipse cx="50" cy="46" rx="36" ry="7" fill="#f3ead9"/><circle cx="38" cy="44" r="5" fill="#e0745a"/><circle cx="56" cy="43" r="5" fill="#7fb069"/><circle cx="66" cy="45" r="4" fill="#f2b632"/>${fdFace}`,
 sun:`<circle cx="50" cy="46" r="24" fill="#f7d774" stroke="#e8a33d" stroke-width="2.5"/>${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return`<path d="M${50+Math.cos(r)*29} ${46+Math.sin(r)*29}L${50+Math.cos(r)*38} ${46+Math.sin(r)*38}" stroke="#e8a33d" stroke-width="4" stroke-linecap="round"/>`}).join("")}<ellipse cx="50" cy="84" rx="34" ry="6" fill="#c9dcef"/>${fdFace}`,
 moon:`<path d="M66 14a34 34 0 1 0 20 50A27 27 0 0 1 66 14Z" fill="#f2d06b" stroke="#d9a62e" stroke-width="2.5"/><path d="M74 22l2.4 6 6 2.4-6 2.4L74 39l-2.4-6.2-6-2.4 6-2.4Z" fill="#fff3c4"/>${fdFace}`};
 return `<svg class="fd-ic" viewBox="0 0 100 96" aria-hidden="true">${S[ic]||S.bowl}</svg>`}
const fdImgs={};for(const k of["ramen","grill","sushi","cafe","cake","lantern","bowl","sun","moon"]){const im=new Image();im.onload=draw;im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(foodIcon(k).replace('class="fd-ic"','xmlns="http://www.w3.org/2000/svg" width="200" height="192"'));fdImgs[k]=im}
let fdCat="all",fdSel=-1;
const fdList=()=>FOOD.map((f,i)=>[f,i]).filter(([f])=>fdCat=="all"||fdCat=="late"?fdCat=="all"||f.lt:f.c.includes(fdCat));
function fdOrigin(){
 if(st.me){const p=Number.isFinite(st.me.x)&&Number.isFinite(st.me.y)?[st.me.x,st.me.y]:Number.isFinite(st.me.lat)&&Number.isFinite(st.me.lon)?toXY(st.me.lat,st.me.lon):null;if(p)return{p,label:"從目前位置",hasOwn:true}}
 if(HM)return{p:toXY(HM.la,HM.lo),label:"從"+HM.n,hasOwn:true};
 return{p:[PO.wcenter.x,PO.wcenter.y],label:"從比羅夫中心（Welcome Center）",hasOwn:false};
}
function rFood(){

 const r=rR(RZ.k),L=RZ.po.map((o,i)=>[o,i]).filter(([o])=>o.t=="food"||o.t=="cafe");
 sheet(`<div data-peek><div class="hd"><div><h2>${esc(r.n)}美食</h2><div class="mut">${L.length} 處，來自 OpenStreetMap</div></div>${X}</div><div class="acts"><button class="bt p" data-a="fdns">看二世谷美食</button>${rBack}</div></div>
 ${L.length?L.map(([o,i])=>`<button class="row" data-a="ro" data-v="${i}"><span><b>${esc(rPn(o))}</b><span class="mut">${RPN()[o.t]}・離纜車直線 ${dtx(rNear(o)[1])}</span></span></button>`).join(""):`<p class="mut">這裡的 OpenStreetMap 沒有標記餐廳，可以直接看二世谷美食或開 Google 地圖。</p>`}
 <p class="mut">位置來自 OpenStreetMap，營業時間和今年有沒有開要看官網。</p>`,{mini:false});
 tab("maps");draw();
}
function fdOpen(){if(RZ)return rFood();fdShow()}
function fdShow(cat){fdCat=cat||fdCat;st.flt="food";st.route=null;st.sel=null;chips();
 const l=fdList();
 sheet(`<div data-peek><div class="hd"><div><h2>美食</h2><div class="mut">${l.length} 家，點地圖上的 Q 版圖示或下面清單看資訊</div></div>${X}</div>
 <div class="fd-cats">${FCAT.map(([k,n])=>`<button class="chip" data-a="fdc" data-v="${k}" aria-pressed="${fdCat==k}">${n}</button>`).join("")}</div></div>
 ${l.map(([f,i])=>`<button class="row fd-row" data-a="fdo" data-v="${i}"><span class="ic fd-bounce" style="animation-delay:${(i%5)*.18}s">${foodIcon(f.ic)}</span><span><b>${esc(f.n)}</b> <span class="fd-pr">${f.pr}</span>${f.lt?` <span class="fd-tag late">夜滑後還開</span>`:""}${f.q?` <span class="fd-tag queue">排隊名店</span>`:""}<span class="mut">${RN[f.r]}${f.mt?"・山上":""}・${f.h}</span><span class="mut">${f.sg}</span></span></button>`).join("")}
 <p class="mut">營業時間與價位是 2026-12 查的公開資訊，旺季和天氣會變，去之前再確認。距離依你的定位或「我的地點」直線估算，沒設就從比羅夫中心（Welcome Center）算。</p>`,{mini:true});
 fit(boundsOf(l.map(([f])=>[f.x,f.y])),{m:30,up:1});draw()}
function fdCard(i){const f=FOOD[i];if(!f)return;fdSel=i;st.flt="food";st.route=null;st.sel=null;chips();
 const o=fdOrigin(),d=dist([f.x,f.y],o.p),walk=Math.max(1,Math.round(d/70));
 const distLine=f.mt?"在山上，滑過去吃，留意末班纜車。":d<=5000?`${esc(o.label)}直線 ${dtx(d)}，步行約 ${walk} 分（雪地更久）。`:`${esc(o.label)}直線 ${dtx(d)}。`;
 const navUrl=`https://www.google.com/maps/dir/?api=1&destination=${f.la},${f.lo}`;
 const mapUrl=`https://www.google.com/maps/search/?api=1&query=${f.la},${f.lo}`;
 sheet(`<div data-peek><div class="hd"><div class="pic fd-bounce">${foodIcon(f.ic)}</div><div>${tg(f.r)}<h2>${esc(f.n)}</h2><div class="mut">${f.sg}</div></div>${X}</div></div>
 <div class="fd-pop"><p><b>營業時間：</b>${f.h}</p><p><b>價位：</b>${f.pr}　<b>訂位：</b>${f.bk}</p>
 ${f.lt?`<p><span class="fd-tag late">夜滑後還開</span> 19:00 後還吃得到。</p>`:""}${f.q?`<p><span class="fd-tag queue">排隊名店</span> 尖峰常要等，提早去或先訂位。</p>`:""}
 <p class="mut">${distLine}</p>
 <div class="acts">${f.mt?"":`<a class="bt p" target="_blank" rel="noopener" href="${navUrl}">導航到這裡</a>`}<a class="bt${f.mt?" p":""}" target="_blank" rel="noopener" href="${mapUrl}">在 Google 地圖看</a>${!o.hasOwn&&!f.mt?`<button class="bt" data-a="hm">設定我的地點</button>`:""}<button class="bt" data-a="fdb">回美食清單</button></div></div>`,{mini:false});
 focus(f.x,f.y,.5);draw()}
function fdAct(a,v){if(a=="fdc")fdShow(v);else if(a=="fdo")fdCard(+v);else if(a=="fdb")fdShow();else if(a=="fdns"){rOut();fdShow()}}
function fdPaint(){if(st.flt!="food"||st.route||RZ)return;const s=V.s,z=s<.09?34:s<.16?40:s<.35?48:s<.8?58:72;
 for(const[f,i]of fdList()){const q=S(f.x,f.y);if(!vis(q,70))continue;const sel=i==fdSel,zz=sel?z*1.35:z,y=q[1]-3.5;
  cx.fillStyle="#00000033";cx.beginPath();cx.ellipse(q[0],q[1]+3,zz*.32,zz*.1,0,0,TAU);cx.fill();
  fxJobs.push(t=>{const cx=fxCtx,y=q[1]+fdOff(t,i);
  const im=fdImgs[f.ic];if(im.complete&&im.naturalWidth)cx.drawImage(im,q[0]-zz/2,y-zz*.92,zz,zz*.96);
  if(!rM.matches){const ph=fdSteam(t,i);cx.strokeStyle=`rgba(217,107,43,${.88*(1-ph)})`;cx.lineWidth=2.6;cx.lineCap="round";
   for(const dx of[-zz*.16,0,zz*.16]){cx.beginPath();const sy=y-zz*.95-ph*16;cx.moveTo(q[0]+dx,sy);cx.quadraticCurveTo(q[0]+dx-4,sy-6,q[0]+dx,sy-12);cx.stroke()}}
  });
  if(sel||s>.22)pill(q[0],q[1]+20,f.n,{bg:"#0e2338e6",f:11.5,hit:{t:"food",i},force:sel});
  hits.push({x:q[0],y:y-zz*.45,w:zz*.5,h:zz*.55+4,t:"food",i})}}
