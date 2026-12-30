/* ---------- 匿名使用統計（PostHog） ---------- */
// PH.k 是專案的公開寫入金鑰，原始碼裡一律空著，空的就完全不送；正式建置才從 STATS_KEY 放進去。PH.h 不是這個網域也不送，所以 fork、預覽和本機開啟都不會混進統計
// 只送：開啟、按了哪個功能、看了哪個雪場、介面語言、選的地區、是不是裝到主畫面、版本、分享代號（?from=）
// 不送：住處、地址、定位、行程、搜尋的字。編號是手機自己產生的亂數，跟人無關；使用者可以關掉，瀏覽器要求不追蹤（GPC、DNT）時預設就是關的
const PH={k:"",u:"https://us.i.posthog.com/i/v0/e/",h:"marcourageous.github.io",v:"/*VER*/"},PHF=["go","flat","pow","coach","tick","plan","maps","cam","wc","food","bus","up","new","rest"];
let phOff=0,phId="";try{const n=localStorage.getItem("nskNo");phOff=n=="1"||n!="0"&&(navigator.globalPrivacyControl||navigator.doNotTrack=="1")?1:0}catch(e){}
const phFrom=()=>{const m=/[?&](?:from|utm_source)=([a-z0-9_-]{1,20})(?:&|$)/i.exec(globalThis.location?.search||"");return m?m[1].toLowerCase():""};
function track(ev,f){if(!PH.k||phOff||globalThis.location?.hostname!==PH.h||/(?:[?&])qa=1(?:&|$)/.test(globalThis.location?.search||"")||navigator.onLine===false||f&&!(ev=="resort"?/^[a-z]{2}$/.test(f):PHF.includes(f)))return false;try{phId=phId||localStorage.getItem("nskId");if(!phId){phId=crypto.randomUUID();localStorage.setItem("nskId",phId)}}catch(e){return false}
 fetch(PH.u,{method:"POST",referrerPolicy:"no-referrer",credentials:"omit",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({api_key:PH.k,event:ev,distinct_id:phId,properties:{...(f?{[ev=="resort"?"resort":"feature"]:f}:{}),...(phFrom()?{from:phFrom()}:{}),app:PH.v,lang:LG.c,region:st.g.r=="me"?"me":gRG().id,installed:matchMedia("(display-mode:standalone)").matches,$process_person_profile:false,$geoip_disable:true,$ip:"0.0.0.0"}})}).catch(()=>{});return true}
const phNote=()=>PH.k?`<h3>匿名統計</h3><p class="mut">我們會記按了哪個功能、介面語言和選的地區，用來決定下一版做什麼。不記住處、地址、定位和行程。</p><p class="mut">也記看了哪個雪場、App 版本和分享連結的代號。瀏覽器要求不追蹤時，預設不送。</p><div class="acts"><button class="bt" data-a="zz">${phOff?"打開匿名統計":"關掉匿名統計"}</button></div>`:"";
function phAct(){phOff=phOff?0:1;try{if(phOff){localStorage.setItem("nskNo","1");localStorage.removeItem("nskId");phId=""}else localStorage.setItem("nskNo","0")}catch(e){}say(phOff?"已關掉匿名統計":"已打開匿名統計");home()}
