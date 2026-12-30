// 代讀各雪場官網的纜車狀態，寫成 status.js 給地圖用。node collect.mjs [輸出資料夾]
// 每個雪場：L 每條纜車、on 開幾條、w 待機或預定、all 全部、at 官網自己寫的更新時間（JST，沒寫就空白）
//   p 1＝官網只公告時間，y 1＝官網頁面就是現在的狀態（不是早上發的公告）
// L 每條：[官網寫的名字, 狀態, 開始, 結束, 原因]，狀態 R 運行、D 減速、B 準備中、T 暫停、C 今天收班、X 停駛；原因 w＝風
// 官網有些狀態只畫在動畫線條上（class），沒有文字，所以要讀 class。沒看過的狀態一律報錯，不猜。
import fs from"node:fs";import path from"node:path";import{fileURLToPath,pathToFileURL}from"node:url";
const UA={"User-Agent":"Mozilla/5.0 (ski-map status reader)"};
export const jst=(t=Date.now())=>new Date(t+324e5).toISOString().slice(0,16).replace("T"," ");
const strip=s=>s.replace(/<!--[\s\S]*?-->/g,""),txt=s=>strip(s).replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
const stamp=(s,re)=>{const m=s.match(re);if(!m)return"";const[,y,mo,d,h="00",mi="00"]=m;return`${y}-${mo.padStart(2,"0")}-${d.padStart(2,"0")} ${h.padStart(2,"0")}:${mi.padStart(2,"0")}`};
// 今天的日期沒有寫年份的官網，用今天補；不是今天就算舊的
const today=(m,d,now,time="00:00")=>{const y=+now.slice(0,4)-(+m==12&&now.slice(5,7)=="01"?1:0);return`${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")} ${time}`};
const cut=(s,a,b)=>{const i=s.indexOf(a);if(i<0)throw Error("找不到纜車表");const j=s.indexOf(b,i);return s.slice(i,j<0?undefined:j)};
export const name=s=>txt(s).normalize("NFKC").replace(/\s+/g," ").trim().slice(0,40);
const hm=(h,m)=>+h<24&&+m<60?`${+h}:${String(m).padStart(2,"0")}`:"";
// 「9:00～15:20」「9時～22時45分」都收；寫了兩段就取最早和最晚
const hours=s=>{const a=[...String(s).normalize("NFKC").matchAll(/(\d{1,2})(?::(\d{2})|時(?:(\d{1,2})分)?)/g)].map(m=>hm(m[1],m[2]||m[3]||0)).filter(Boolean);return a.length>1?[a[0],a.at(-1)]:["",""]};
const mins=t=>{const[h,m]=t.split(":");return+h*60+ +m};
const wind=s=>/強風|風のため/.test(s)?"w":"";
const row=(n,s,h=["",""],why="")=>[name(n),s,h[0],h[1],why];
const ESC=/エスカレ|ロープリフト|休止/;
// 有寫時間就照時間：還沒到＝準備中，過了＝收班
const stateAt=([,s,o,c],now)=>{if(!"RDB".includes(s)||!o||!c)return s;const n=mins(now.slice(11));return n>=mins(c)?"C":n<mins(o)?"B":s};
export function board(L,now,at,flags={}){
 if(!L.length)throw Error("找不到纜車表");
 if(L.some(r=>!r[0]||!/^[RDBTCX]$/.test(r[1])))throw Error("沒看過的狀態");
 const a=L.filter(r=>!ESC.test(r[0])).map(r=>stateAt(r,now)),n=re=>a.filter(s=>re.test(s)).length;
 return{on:n(/[RD]/),w:n(/[BT]/),all:a.length,at:at||"",...flags,L}
}
// 文字狀態。順序有意義：先看停，再看等，最後看開
const word=s=>/一時運休|見合|一時|調整/.test(s)?"T":/運休|終了|中止|CLOSED?|×|✕/i.test(s)?"X":/予定|調査|待|準備/.test(s)?"B":/減速/.test(s)?"D":/運行中|運転中|通常運行|営業中|OPEN|[○◯〇]/i.test(s)?"R":"?";
const YK={OPERATING:"R",OPERATION_SLOWED:"D",STANDBY:"B",OPERATION_TEMPORARILY_SUSPENDED:"T",TODAY_CLOSED:"C",SUSPENDED:"X"};
const yk=(j,now)=>{
 const at=j.results.map(x=>Date.parse(x.updateDate));
 if(!at.every(Number.isFinite))throw Error("缺少更新時間");
 // updateDate only moves when a status changes, so the newest one says the board is in use (y).
 const ok=x=>/^\d\d?:\d\d$/.test(x||"")?x:"";
 return board(j.results.map(x=>{const h=ok(x.start_time)&&ok(x.end_time)?[x.start_time,x.end_time]:["",""];let s=YK[x.status]||"?";
  if(s=="C"&&jst(Date.parse(x.updateDate)).slice(0,10)!=now.slice(0,10))s=h[0]&&mins(now.slice(11))<mins(h[0])?"B":"X";
  return row(x.name,s,h)}),now,at.length?jst(Math.max(...at)):"",{y:1})
};
const Y=id=>["https://web-api.yukiyama.biz/web-api/latest-facility/backward?facilityType=lift&lang=ja&skiareaId="+id,(t,now)=>yk(JSON.parse(t),now)];
// One dated snow report per resort. Never turn total snow depth or a lift schedule into snowfall.
export function kokSnow(html){
 const s=txt(html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi," ")).normalize("NFKC");
 const block=s.match(/INFORMATION\s*(.{0,350}?)SNOW CONDITIONS\s*雪質/i)?.[1];
 if(!block)return null;
 const at=stamp(block,/(\d{4})年\s*(\d{1,2})月\s*(\d{1,2})日\s*(\d{1,2})時(?:\s*(\d{2})分)?\s*現在/);
 const field=block.match(/(?:^|\s)(\d{1,3}(?:\.\d+)?)\s*cm\s*SNOWFALL\s*昨晩からの降雪/i);
 const q=block.match(/(パウダー(?:スノー)?|粉雪|圧雪|湿雪|新雪|ザラメ(?:雪)?|アイスバーン|シャーベット)\s*$/)?.[1]||"";
 if(!at||(!field&&!q))return null;
 const t=Date.parse(at.replace(" ","T")+":00+09:00");
 if(!Number.isFinite(t)||jst(t)!==at)return null;
 return {t,cm:field&&+field[1]<=300?+field[1]:null,q}
}
const all=(s,re,f)=>[...s.matchAll(re)].map(f);
// 這幾個官網的狀態頁沒寫時間，時間來自同一官網的運行時間頁（2026-12-30 查）
const winter=(d,a,b)=>a<=b?d>=a&&d<=b:d>=a||d<=b;
const tmHours=(n,d)=>{const v=/雲海/.test(n)?["9:00",winter(d,"12-26","03-31")?"15:30":"15:00"]:/トマム/.test(n)?["9:00","15:30"]:/パウダー/.test(n)?["9:30","15:30"]:/ロマンス/.test(n)?["9:00",winter(d,"12-26","03-31")?"16:30":"16:00"]:/タワー/.test(n)?["8:45",winter(d,"12-26","03-31")?"18:00":"15:30"]:/ニポ/.test(n)?["9:00",winter(d,"12-26","03-31")?"17:00":winter(d,"04-01","04-05")?"15:30":"16:00"]:["",""];return v};
const ppHours=(n,d)=>/第2/.test(n)?[d=="01-01"?"10:00":"9:00",d!="12-31"&&winter(d,"12-21","02-28")?"20:30":"16:00"]:/第6/.test(n)?[d=="01-01"?"10:00":"9:00","15:45"]:/ロープ/.test(n)?[d=="01-01"?"10:00":"9:00","15:30"]:["",""];
export const S={
ki:Y(392),sa:Y(381),ra:Y(396),ba:Y(404),
// 數字對顏色（官網圖例）：0 綠條紋運行、1 橘條紋減速、2 紫保留、3 黃待機、4 藍綠暫停、5 灰關閉
mo:["https://niseko-moiwa.jp/",(t,now)=>board([["ql","クワッドリフト"],["p1","第1ペアリフト"],["p2","第2ペアリフト"]].map(([k,n])=>{const m=t.match(new RegExp(`data-custom-field-${k}\\s*=\\s*"\\s*(\\d)`));if(!m)throw Error("格式變了");return row(n,"RDTBTC"[m[1]]||"?",k=="ql"?["9:00","15:00"]:["8:30","15:30"])}),now,"",{y:1})],
ru:["https://rusutsu.com/assets/partial/ajax/trail-and-lift/get-front.php",(t,now)=>{const j=JSON.parse(t);return board(j.lift.map(x=>row(x.nm,word(x.stat),+x.eh?[hm(x.sh,x.sm),hm(x.eh,x.em)]:["",""])),now,jst(+j.other.update*1e3))}],
ar:["https://asari-ski.com/",(t,now)=>{const s=strip(t);return board(all(s,/<p class="title">([^<]*リフト)<\/p>\s*<p class="open-close"[^>]*>([^<]*)/g,m=>{const h=hours(m[2]);return row(m[1],h[0]&&mins(h[0])<mins(h[1])?"R":h[0]||/close|運休|休/i.test(m[2])?"C":"?",h)}),now,stamp(s,/class="day">\s*(\d{4})\.(\d+)\.(\d+)/),{p:1})}],
// 文字只有時間；運行、待機、暫停、停駛畫在路線圖的線條上
ko:["https://www.sapporo-kokusai.jp/slopes/",(t,now)=>{const s=strip(t),q=cut(s,"リフト運行情報</h3>","</table>"),key=n=>name(n).replace(/\s/g,"");
 const line=new Map(all(s,/<g id="([^"]+)"[^>]*class="(service|scheduled|suspend|stop)"/g,m=>[key(m[1]),{service:"R",scheduled:"B",suspend:"T",stop:"X"}[m[2]]]));
 return board(all(q,/<td>([^<]+)<\/td>[\s\S]*?course__detail-tag[^>]*>([^<]*)/g,m=>{const h=hours(m[2]),w=word(m[2]),l=line.get(key(m[1]));return row(m[1],l||(w!="?"?w:h[0]?"R":"?"),h)}),now,"",line.size?{y:1}:{p:1})}],
te:["https://sapporo-teine.com/snow/gelande-report",(t,now)=>{const s=strip(t);return board(all(s,/list-label__title[^>]*icon-(?:lift|gondola)?\d*"[^>]*>([^<]+)<\/p>\s*<p class="list-label__text">([^<]*)<\/p>\s*<p class="list-label__status[^>]*>([^<]*)/g,m=>row(m[1],word(m[3]),hours(m[2]))),now,stamp(s,/greport__update__content">\s*(\d{4})\.(\d+)\.(\d+)\s+(\d+):(\d+)/))}],
km:["https://www.kamui-skilinks.com/today/",(t,now)=>{const s=t.replace(/<!-- -->/g,"");return board(all(s,/today-page__lift-name">([^<]+)<\/span><span class="today-page__lift-status[^>]*>.*?<\/span>([^<]+)(?:<span class="today-page__lift-hours">([^<]*))?/g,m=>row(m[1],word(m[2]),hours(m[3]||""))),now,stamp(s,/mountain-stamp"[^>]*>(\d{4})\.(\d+)\.(\d+)\s+(\d+):(\d+)/))}],
tm:["https://www.snowtomamu.jp/winter/ski/ski-slope/condition/",(t,now)=>{const s=strip(t),seen=new Set(),st=c=>/temp|suspend/.test(c)?"T":/schedule|survey|wait|prepar/.test(c)?"B":/stop|close/.test(c)?"X":/slow/.test(c)?"D":/run|open/.test(c)?"R":"?";
 return board(all(cut(s,'class="lift-map"',"\u0000"),/class="lift-name \w+ ([\w-]+)[^"]*"[^>]*>([^<]*)/g,m=>row(m[2],st(m[1]),tmHours(name(m[2]),now.slice(5,10)))).filter(r=>!seen.has(r[0])&&seen.add(r[0])),now,stamp(s,/js-lift-updated">\s*(\d{4})\.(\d+)\.(\d+)\s+(\d+):(\d+)/))}],
kd:["https://www.rinyu.co.jp/kurodake/",(t,now)=>{const s=strip(t),d=s.match(/class="day">(\d{4})年(\d+)月(\d+)日[\s\S]*?class="time">(\d+):(\d+)/);return board(all(s,/class="name">(ロープウェイ|リフト)<\/div>\s*<div class="status">([\s\S]*?)<\/div>/g,m=>row(m[1],word(txt(m[2])),["",""],wind(m[2]))),now,d?stamp(d.slice(1).join(" "),/(\d+) (\d+) (\d+) (\d+) (\d+)/):"")}],
ad:["https://asahidake.hokkaido.jp/ja/",(t,now)=>{const s=strip(t),m=s.match(/class="statusTxt">([\s\S]*?)<\/p>/);if(!m)throw Error("格式變了");
 const u=txt(m[1]),a=u.split("※")[0],k=/終了/.test(a)?"C":/運休|中止/.test(a)?"X":/見合|調整/.test(a)?"T":/待|予定/.test(a)?"B":/運行/.test(a)?"R":"?",f=txt((s.match(/class="firstTime">([\s\S]*?)<\/td>/)||[])[1]||"").match(/(\d+):(\d+)/),l=txt((s.match(/class="lastTime">([\s\S]*?)<\/td>/)||[])[1]||"").match(/(\d+):(\d+)/);
 const at=stamp(s,/dateTxt">\s*(\d{4})\/(\d+)\/(\d+)/),next=at.slice(0,10)>now.slice(0,10);
 // 收班後官網改寫明天的日期和時間，今天就是收班
 return board([row("旭岳ロープウェイ",next?"C":k,f&&l?[hm(f[1],f[2]),hm(+l[1]<12?+l[1]+12:l[1],l[2])]:["",""],wind(a))],now,next?now.slice(0,10)+" 00:00":at)}],
nn:["https://hakodate-nanae.jp/gelande/",(t,now)=>{const s=strip(t),q=cut(s,"リフト運行状況","</table>"),L=[];
 for(const m of q.matchAll(/class="title lift[^>]*>([^<]+)<\/td>\s*<td>([^<]*)<\/td>\s*<td>\s*([^<]*)/g)){const n=name(m[1]),night=/\(?ナイター\)?/.test(n),h=hours(m[2]),k=/△/.test(m[3])?"T":word(m[3]);
  // 夜場是同一條纜車的另一列：開的話，收班時間改成夜場的
  if(night){const d=L.find(r=>r[0]==n.replace(/\(?ナイター\)?/,"").trim());if(d&&k=="R"&&h[1])Object.assign(d,d[1]=="R"?{3:h[1]}:{1:k,2:h[0],3:h[1]})}else L.push(row(n,k,h))}
 return board(L,now,stamp(s,/UPDATE:\s*(\d{4})\/(\d{1,2})\/(\d{2})\s*(\d+):(\d+)/))}],
// 官網連去的「リアルタイム運行状況」。0 運行、1 運休、2 強風、3 故障、4 整備
fu:["https://furapuri.com/ski/data.json",(t,now)=>{const j=JSON.parse(t),m=String(j.info?.data||"").match(/(\d{4})年(\d+)月(\d+)日/);
 return board(j.lgrs.map(x=>row(x.name,x.status===0?"R":[-1,1,3,4].includes(x.status)?"X":x.status===2?"T":"?",hours(x.operating_hours),x.status===2?"w":"")),now,m?stamp(m.slice(1).join(" "),/(\d+) (\d+) (\d+)/):"")}],
mw:["https://sapporo-moiwa.jp/skiareainformation/",(t,now)=>{const s=strip(t),q=cut(s,"運行状況/運行時間","</ul>");return board(all(q,/class="left">([^<]+)<\/p>\s*<p class="time">([^<]*)<\/p>\s*<p class="right">([^<]*)<\/p>(?:\s*<p class="text-area">([^<]*))?/g,m=>row(m[1],word(m[3]),hours(m[2]),wind(m[4]||""))),now,stamp(s,/update-date">\s*(\d{4})\.(\d+)\.(\d+)\.?<\/span>[\s\S]{0,80}?update-time">(\d+):(\d+)/))}],
pp:["https://pippu.ski/",(t,now)=>{const s=strip(t),q=cut(s,"operationList liftList","</ul>");return board(all(q,/class="name">([^<]+)<\/span>(?:(?!<\/li>)[\s\S])*?class="status is-([\w-]+)">([^<]*)/g,m=>row(m[1],word(m[3]),ppHours(name(m[1]),now.slice(5,10)))),now,stamp(s,/course-updated">[^<]*<time datetime="(\d{4})-(\d+)-(\d+)T(\d+):(\d+)/))}],
on:["https://onze.jp/",(t,now)=>{const s=strip(t),m=s.match(/<h2>(\d+)月(\d+)日のリフト運行状況<\/h2>\s*<time>(\d+)時(\d+)分/),q=cut(s,"のリフト運行状況</h2>","</ul>");return board(all(q,/<p>([^<]+)<\/p>\s*<div>([^<]*)<\/div>\s*<span>([^<]*)/g,x=>row(x[1],/△/.test(x[2])?"T":word(x[2]),hours(x[3]))),now,m?today(m[1],m[2],now,m[3].padStart(2,"0")+":"+m[4].padStart(2,"0")):"")}],
tg:["https://tenguyama.ckk.chuo-bus.co.jp/",(t,now)=>{const s=strip(t),m=s.match(/(\d+)月(\d+)日[^<]{0,12}本日の営業状況/);return board(all(s,/status-list__name">([^<]*)<\/p>[\s\S]*?status-list-status__label">([^<]*)<\/span>(?:\s*<span class="[^"]*status__hours">([^<]*))?/g,x=>[x[1],x]).filter(([n])=>/ロープウ|リフト/.test(n)).map(([n,x])=>row(n,word(x[2]),hours(String(x[3]||"").split(/[（(]/)[0]))),now,m?today(m[1],m[2],now):"")}],
ny:["https://www.nayoro.co.jp/piyashiri/",(t,now)=>{const s=strip(t),m=s.match(/(\d{1,2}):(\d{2})\s*現在/),d=s.match(/(\d{4})\.(\d+)\.(\d+)/);return board(all(s,/<td class="course">([^<]*リフト)<\/td>\s*<td class="status">([^<]*)<\/td>\s*<td class="operating-time">([^<]*)/g,x=>row(x[1],word(x[2]),hours(x[3]))),now,d&&m?stamp([d[1],d[2],d[3],m[1],m[2]].join(" "),/(\d+) (\d+) (\d+) (\d+) (\d+)/):"")}],
gp:["https://www.gp-onuma.com/ski/",(t,now)=>{const q=cut(strip(t),"リフト運行状況</dt>","</dl>");return board(all(q.normalize("NFKC"),/(第\s*\d+\s*リフト)([^<]*)/g,m=>{const h=hours(m[2]),w=word(m[2]);return row(m[1],w=="X"||w=="T"?w:h[0]?"R":"?",h)}),now,"",{p:1,y:1})}],
pr:["https://kurplazapirika.net/news/33445/",(t,now)=>{const s=txt(t.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi," ")).normalize("NFKC"),i=s.search(/\d{4}年\d+月\d+日\s*本日/),q=i<0?"":s.slice(i).split(/\[お知らせ\]|［お知らせ］/)[0].slice(0,900);
 const o=q.match(/営業時間[::]\s*(\d+:\d+)\s*[~〜～-]\s*(\d+:\d+)(?:\(最終乗車\s*(\d+:\d+))?/),off=/(営業中止|休業|臨時休|営業を?(?:見合|中止|休)|クローズ)/.test(q);
 return board([row("リフト",off?"X":o&&/営業/.test(q)?"R":"?",o?[o[1],o[3]||o[2]]:["",""],off?wind(q):"")],now,stamp(q,/(\d{4})年(\d+)月(\d+)日[^現]{0,12}?(\d+):(\d+)現在/)||stamp(q,/(\d{4})年(\d+)月(\d+)日/),{p:1})}]};
async function one(k,now){const[u,f]=S[k],r=await fetch(u+(k=="fu"?"?c="+Date.now():""),{headers:UA,signal:AbortSignal.timeout(14000)});if(!r.ok)throw Error("HTTP "+r.status);return f(await r.text(),now)}
async function main(dir){const now=jst(),out={},bad=[],f=path.join(dir,"status.js");let old={},snow={};try{const saved=JSON.parse(fs.readFileSync(f,"utf8").match(/^skiStatus\((.*)\);?\s*$/s)[1]);old=saved.r||{};if(saved.snow?.ko&&Number.isFinite(saved.snow.ko.t)&&jst(saved.snow.ko.t).slice(0,10)===now.slice(0,10))snow.ko=saved.snow.ko}catch{}
 const weather=(async()=>{
  try{
   const r=await fetch("https://www.sapporo-kokusai.jp/",{headers:UA,signal:AbortSignal.timeout(12000)});
   const obs=r.ok&&kokSnow(await r.text());
   if(!obs||obs.t>Date.now())return "unavailable";
   if(obs.t>=(snow.ko?.t||0))snow.ko=obs;
   return jst(obs.t)
  }catch{return "unavailable"}
 })();
 await Promise.all(Object.keys(S).map(async k=>{try{out[k]={...await one(k,now),got:Date.now()}}catch(e){bad.push(k+" "+(e.cause?.code||e.message));if(["沒看過的狀態","缺少更新時間"].includes(e.message))out[k]={invalid:true,got:Date.now()};else if(old[k])out[k]=old[k]}}));
 const koSnow=await weather;
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(f+".tmp",`skiStatus(${JSON.stringify({t:Date.now(),r:out,snow})});\n`);fs.renameSync(f+".tmp",f);
 console.log(JSON.stringify({now,koSnow,ok:Object.keys(S).length-bad.length,all:Object.keys(S).length,bad}));return out}
if(import.meta.url===pathToFileURL(process.argv[1]||"").href)main(process.argv[2]||path.join(path.dirname(fileURLToPath(import.meta.url)),"../status")).then(o=>{if(process.env.V)for(const k in o)console.log(k,JSON.stringify(o[k]))});
