/* ---------- 即時影像（各雪場官方 YouTube 直播，2026-12-26 逐支確認在播） ---------- */
// q: 2 清楚拍到排隊 1 拍到一部分 0 拍不到；z: 鏡頭看的大約海拔；li: 看得到或就在旁邊的纜車
const CAMS=[{k:"hm",r:"H",v:"taDZzy8yMTw",n:"King Gondola 山下（Mountain Center）",d:"看得到纜車排隊",q:2,z:330,li:["King Holiday Pair","King Gondola"],p:[42.8639,140.7019]},
{k:"hb",r:"H",v:"LQ_Cv4aFuq8",n:"Ace Gondola 山下（.Base）",d:"看山下雪面和人多不多，拍不到排隊",q:0,z:290,li:["Ace Gondola","Ace Family Quad"],p:[42.8623,140.6988]},
{k:"h1",r:"H",v:"0zEQmoW6x8E",n:"Ace Gondola 山頂，羊蹄山側",d:"看山上能見度和風雪",q:0,z:800,li:["Ace Quad #3","Swinging Monkey"],p:[42.8640,140.6830]},
{k:"h2",r:"H",v:"rohRIUyUQHU",n:"Ace Gondola 山頂，安努普利側",d:"看山上能見度和風雪",q:0,z:800,li:["King Sixpack #3","Ace Pair #4"],p:[42.8640,140.6828]},
{k:"z",r:"Z",v:"1ksmiy6EsDo",n:"花園山下（Hanazono 308）",d:"看纜車站前的人潮，排隊只拍到一部分",q:1,z:300,li:["Symphony Gondola","Hanazono Hooded #1"],p:[42.8920,140.6995]},
{k:"vg",r:"V",v:"w1BuUCVYdsQ",n:"Niseko Gondola 山下",d:"看得到吊椅搭乘處，排隊只拍到一部分",q:1,z:280,li:["Niseko Gondola","Community Chair","Village Express"],p:[42.8470,140.6849]},
{k:"vu",r:"V",v:"WMAL8MGGnRg",n:"Upper Village（Green Leaf）",d:"看初學區雪面和人潮，拍不到排隊",q:0,z:320,li:["Upper Village Gondola","Banzai Chair"],p:[42.8461,140.6757]},
{k:"a",r:"A",v:"z4xJYd7931A",n:"安努普利山下",d:"看得到 Dream Quad 排隊和山下雪道",q:2,z:420,li:["Dream Quad #1","Jumbo Hooded Quad #1","Annupuri Gondola"],p:[42.8490,140.6455]}];
const CPG={H:"https://www.grand-hirafu.jp/livecam/",Z:"https://hanazononiseko.com/en/winter/resort/live-camera",V:"https://www.niseko-village.com/ja/nisekovillage/webcam/",A:"https://www.niseko.ne.jp/en/livecamera/"};
CAMS.forEach(c=>c.xy=toXY(...c.p));
// 依目的地排序：同一台纜車優先，再看高度和距離
function camsFor(v){const x=BYV[v];if(!x)return CAMS;const r=resOf(v);let xy,z,ln=[];if(x.i){xy=[x.i.x,x.i.y];z=x.i.z}else if(x.g){xy=x.g.mid;z=(x.g.z[0]+x.g.z[1])/2;const o=FL.find(q=>q.g==x.g);if(o&&FR){const y=FR.list.find(q=>q.o==o);if(y)ln=y.lf.map(l=>l.n)}}else{const l=D.lifts[x.li];ln=x.top?[]:[l.n];xy=l.p[0];z=l.e[x.top?1:0]}
 const s=c=>(c.li.some(n=>ln.includes(n))?0:2500)+Math.abs(c.z-(z||300))*3+dist(c.xy,xy)*.6-c.q*150;return CAMS.filter(c=>c.r==r).sort((a,b)=>s(a)-s(b))}
const camBtn=(v,ret)=>`<button class="bt" data-a="cam" data-v="${esc(v)}" data-r="${esc(ret)}">即時影像</button>`;
const CB={};
function camSheet(v,ret,k){const all=v=="all",L=all?CAMS:camsFor(v),on=k?CAMS.find(c=>c.k==k):all?null:L[0],r=all?on&&on.r:resOf(v);Object.assign(CB,{v,ret});
 const w=r?LV.wx[r]||[]:[],b=w.find(q=>!q.top),p=w.find(q=>q.top),wl=(n,q)=>q?`<b>${n}</b> ${esc(q.c??"—")}°C・風 ${esc(q.w||"—")}・積雪 ${esc(q.sn??"—")} 公分・24 小時新雪 ${esc(q.d??"—")} 公分${q.q?"・"+esc(q.q):""}<span class="mut">（${ago(q.t)}更新）</span>`:"";
 const li=r&&allLive()?D.lifts.map((l,i)=>[l,i]).filter(([l])=>l.r==r):[],n=jst(),op=li.filter(([l,i])=>operating(i)&&!off(l,i)&&n>=hm(l.o)&&n<hm(l.c));
 sheet(`<div data-peek${on?` data-cz="${on.r}"`:""}><div class="hd"><div>${r?tg(r):""}<h2>${all?"即時影像":esc(nm(v))+" 現在的樣子"}</h2>${on?`<div class="mut">${on.n}：${on.d}</div>`:'<div class="mut">8 支官方鏡頭，點一支播放</div>'}</div>${X}</div>${all?fwTip():""}</div>
 ${on?`<div style="position:relative;padding-top:56.25%;background:#0e2338;border-radius:12px;overflow:hidden;margin:8px 0"><iframe title="${on.n}" src="https://www.youtube-nocookie.com/embed/${on.v}?autoplay=1&mute=1&playsinline=1&rel=0" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="mut">播不出來？<a href="https://www.youtube.com/watch?v=${on.v}" target="_blank" rel="noopener">用 YouTube 開</a>，或看<a href="${CPG[on.r]}" target="_blank" rel="noopener">官方影像頁</a>。影片會用流量，關掉這頁就停。</p>`:""}
 <div class="acts">${ret?'<button class="bt p" data-a="camback">回上一頁</button>':""}${ret=="f"&&FR&&FR.list[fIdx]?'<button class="bt d" data-a="fbad" data-v="busy">人太多，換一條</button>':""}</div>
 ${b||p?`<h3>雪況</h3><p>${wl("山下",b)}</p>${p?`<p>${wl("山頂",p)}</p>`:""}`:""}
 ${li.length?`<h3>纜車</h3><p>現在開 ${op.length}／${li.length}：${op.map(([l])=>l.n).join("、")||"都沒開"}</p>`:""}
 <h3>${all?"全部鏡頭":"這區的鏡頭"}</h3>${L.map(c=>`<button class="row" data-a="camsel" data-k="${c.k}"><span class="ic">${tg(c.r)}</span><span><b>${c.n}${c==on?"（播放中）":""}</b><span class="mut">${c.d}</span></span></button>`).join("")}${all?"":'<button class="row" data-a="cam" data-v="all" data-r=""><span class="ic"></span><span><b>看四區全部鏡頭</b></span></button>'}
 <details class="fo" data-k="cam"><summary>${"說明和資料來源"}</summary><p class="mut">沒有任何一區公布等候時間，排隊要自己看畫面判斷。路線時間每台纜車只抓約 3 分鐘排隊，隊伍長的話要再加。</p></details>`)}
function camBack(){const r=CB.ret||"",k=r.slice(2);if(r=="f")fShow();else if(r=="r")runRoute();else if(r[0]=="v"){const x=BYV[k];x.i?poiCard(x.i):x.g?runCard(x.g):liftCard(x.li)}else home()}
