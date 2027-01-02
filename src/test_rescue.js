// Run after build_html.py. Only synthetic input, no real GPS, network, messages or calls.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const setup=fs.readFileSync(path.join(__dirname,"test_profiles.js"),"utf8");
const split=setup.indexOf("async function matrix");
assert(split>0);
const {T,run,box,FD,NOW,st,all,choose,reset,html,openMap}=new Function("require","__dirname","process",
 setup.slice(0,split)+"\nreturn {T,run,box,FD,NOW,st,all,choose,reset,html,openMap}")(require,__dirname,process);
const noop2=()=>{};
const el=id=>box.document.getElementById(id);
const mode=i=>run("chooseHelp("+i+")"),share=()=>run("sendHelp(false)"),copy=()=>run("sendHelp(true)");
async function test(){
 let maps=0,edges=0,seen=0,seenOpen=0,copies=[],sent=[];
 const nav=box.navigator;
 nav.share=async d=>sent.push(d.text);
 nav.clipboard={writeText:async t=>copies.push(t)};
 let pos={coords:{latitude:42.86,longitude:140.68,accuracy:9},timestamp:NOW};
 nav.geolocation={getCurrentPosition:ok=>{seen++;ok(pos)}};
 for(const {k} of all){
  reset();choose(k);T.gShow();T.lost();
  assert.equal(run("rescue.k"),k);
  assert.equal(html().includes('href="tel:0136223760'),k==="ns",k);
  assert(html().includes('href="tel:119"')&&html().includes('href="tel:110"'));
  assert(html().includes('href="sms:"')&&html().includes('href="tel:0570008139"'));
  if(T.RM.includes(k)){openMap(k);T.lost();assert(!html().includes('href="tel:0136223760'));maps++}
  // The first thing said is that the app alerts nobody, before any button. The message to a friend comes last.
  const h=html(),at=s=>{const i=h.indexOf(s);assert(i>=0,s);return i};
  assert(at("不會通知任何人")<at('tel:119')&&at('tel:119')<at('id="localHelp"')&&at('id="localHelp"')<at("請纜車人員或附近任何人幫你打")&&at("請纜車人員或附近任何人幫你打")<at("這不是求救"));
  assert(at("這不是求救")<at('data-a="sosShare"')&&h.includes("非官方")&&!/SOS|已通知|求救信號/.test(h));
  const x=run("PATROL")[k],own=x&&(x.p||x.e||x.f),tel=n=>`href="tel:${n.replace(/-/g,"")}"`;
  // Every open resort has something official. A main line is never shown as patrol.
  assert(k==="ns"||k==="nv"||x,k);
  if(k!=="ns"){
   assert.equal(h.includes("我們沒找到官方公開的巡邏隊電話，請打 119"),!own,k);if(own)assert(h.includes(tel(own)),k);
   assert.equal(h.includes("雪場總機，不是巡邏隊"),!!x?.o,k);if(x?.o)assert(h.includes(tel(x.o)+">雪場總機，不是巡邏隊<"),k);
   if(x?.st)assert(h.includes(x.st),k);
   assert.equal(h.includes("迷路或山難請打 110"),k==="ad",k);
   // Two official numbers that disagree: the office both maps print comes first, and the page says so.
   assert.equal(h.includes("兩份官方地圖的巡邏隊電話不同"),k==="fu",k);
   if(k==="fu")assert(at(tel(x.f))<at(tel(x.pj))&&at(tel(x.pj))<at(tel(x.pe))&&at(tel(x.pe))<at("先打事務所；沒人接就打 119"));
  }
  seenOpen+=seen;
 }
 assert.equal(seenOpen+seen+copies.length+sent.length,0);
 // The numbers themselves, so a typing slip cannot go out.
 const P=run("PATROL");assert.deepEqual(Object.fromEntries(Object.keys(P).filter(k=>P[k].p||P[k].e).sort().map(k=>[k,P[k].p||P[k].e])),{ki:"0135-34-7175",km:"0166-72-2311",mo:"0136-59-2511",pp:"0166-85-3056",tm:"0167-58-1220"});
 assert.deepEqual([P.fu.f,P.fu.pj,P.fu.pe],["0167-22-1119","090-3391-3340","080-8299-1223"]);
 assert(Object.values(P).flatMap(x=>[x.p,x.e,x.o,x.f,x.pj,x.pe]).filter(Boolean).every(n=>/^0\d{1,4}-\d{1,4}-\d{4}$/.test(n)&&[10,11].includes(n.replace(/-/g,"").length)));
 console.log(all.length,"cards,",maps,"local maps, silent open");
 reset();st.pin=null;
 const blocked=m=>{
  st.me=m;T.whereCard(m);T.openRoute("me","poi:park");
  assert(!st.route,"route on unreliable fix");assert.equal(T.meEdges().length,0);
 };
 for(const z of T.D.zones)for(const [x,y] of z.p)for(const [u,v] of [[20,0],[-20,0],[0,20],[0,-20]]){
  blocked({x:x+u,y:y+v,acc:55,at:NOW});edges++;
 }
 const held=[];
 for(const l of T.D.lifts){
  const [x,y]=l.p[0];st.me={x,y,acc:5,at:NOW};
  if(run("routeRisk(st.me)"))held.push(l.n);
 }
 console.log(edges,"edge cases held;",T.D.lifts.length,"terminals; uncertain",held);
 assert.deepEqual(held,["Jumbo Pair #3"]);
 const [x,y]=T.D.lifts.find(l=>!held.includes(l.n)).p[0];
 for(const [acc,at] of [[550,NOW],[5,NOW-3600000],[5,NOW+500],[5,undefined],[NaN,NOW]]){
  blocked({x,y,acc,at});
 }
 // Choosing what happened looks up the position once, without another button.
 reset();st.pin={x:0,y:0};T.lost();assert.equal(seen,0);mode(1);
 assert.equal(seen,1);assert(!sent.length);
 el("helpLandmark").oninput({target:{value:"TEST A"}});
 await share();await copy();
 assert.equal(sent[0],copies[0]);assert.equal(sent[0],el("helpText").textContent);
 assert.match(sent[0],/雪山.*\nTEST A\n日本にいる方は119番.*call 119 for me\.\nGPS ±9 m.*\n42.86000, 140.68000/);
 assert(!/已送達|已送出/.test(el("helpStatus").textContent));
 mode(0);assert.match(el("helpText").textContent,/110番か119番.*call 110 or 119 for me/);
 mode(2);await share();assert.match(sent[1],/ロードサービス/);assert(!/119番/.test(sent[1]));
 // An old position stays, says when it is from, and says the person may have moved.
 assert(!/Last known/.test(sent[1]));
 FD.t+=480000;run("ageHelp()");assert.match(el("fix").innerHTML,/8 分鐘前的位置，你可能已經移動/);
 await share();assert.equal(sent.length,3);assert.match(sent[2],/42\.86000, 140\.68000/);assert.match(sent[2],/Last known position\. I may have moved/);
 assert.equal(sent[2],el("helpText").textContent);sent.pop();FD.t-=480000;
 reset();T.lost();pos.coords.accuracy=550;mode(0);await share();
 assert.match(sent[2],/Low accuracy/);assert(!sent[2].includes("TEST A"));
 // A failed or stale new reading keeps the last position.
 pos.timestamp-=3600000;T.sosLocate();assert.match(el("helpText").textContent,/42\.86000/);
 nav.geolocation.getCurrentPosition=(ok,no)=>no({code:1});
 reset();st.me=null;T.lost();mode(1);assert.match(el("helpText").textContent,/Location unknown/);assert.match(el("fixMsg").textContent,/定位沒成功/);
 // The map's own last position is used when a new one fails, with its time.
 reset();st.pin=null;st.me={lat:42.87,lon:140.66,acc:20,at:NOW-1800000,x:0,y:0};T.lost();mode(1);
 assert.match(el("helpText").textContent,/42\.87000, 140\.66000/);assert.match(el("helpText").textContent,/Last known position/);st.me=null;
 nav.share=async()=>{throw {name:"AbortError"}};await share();
 assert.match(el("helpStatus").textContent,/取消/);
 delete nav.share;await share();assert.match(el("helpStatus").textContent,/無法分享/);
 delete nav.clipboard;await copy();assert.match(el("helpStatus").textContent,/長按/);
 let late;nav.geolocation.getCurrentPosition=ok=>{late=ok};T.sosLocate();
 T.lost();nav.geolocation.getCurrentPosition=noop2;mode(2);pos.timestamp=NOW;late(pos);assert.equal(run("rescue.fix"),null);
 assert.equal(sent.length,3);
 console.log("PASS offline SOS, explicit consent, expiry, cancellation, fallback, delayed GPS");
}
test().catch(e=>{console.error(e);process.exitCode=1});
