// Run after build_html.py. Only synthetic input, no real GPS, network, messages or calls.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const setup=fs.readFileSync(path.join(__dirname,"test_profiles.js"),"utf8");
const split=setup.indexOf("async function matrix");
assert(split>0);
const {T,run,box,FD,NOW,st,all,choose,reset,html,openMap}=new Function("require","__dirname","process",
 setup.slice(0,split)+"\nreturn {T,run,box,FD,NOW,st,all,choose,reset,html,openMap}")(require,__dirname,process);
const el=id=>box.document.getElementById(id);
const mode=i=>run("chooseHelp("+i+")"),share=()=>run("sendHelp(false)"),copy=()=>run("sendHelp(true)");
async function test(){
 let maps=0,edges=0,seen=0,copies=[],sent=[];
 const nav=box.navigator;
 nav.share=async d=>sent.push(d.text);
 nav.clipboard={writeText:async t=>copies.push(t)};
 let pos={coords:{latitude:42.86,longitude:140.68,accuracy:9},timestamp:NOW};
 nav.geolocation={getCurrentPosition:ok=>{seen++;ok(pos)}};
 for(const {k} of all){
  reset();choose(k);T.gShow();T.lost();
  assert.equal(run("rescue.k"),k);
  assert.equal(html().includes('href="tel:0136'),k==="ns",k);
  assert(html().includes('href="tel:119"')&&html().includes('href="tel:110"'));
  assert(html().includes('href="sms:"')&&html().includes('href="tel:0570008139"'));
  if(T.RM.includes(k)){openMap(k);T.lost();assert(!html().includes('href="tel:0136'));maps++}
  for(const i of [0,1,2]){
   mode(i);assert.equal(el("roadHelp").hidden,i!==2);
   assert.equal(el("snowHelp").hidden,i===2);
   assert.match(el("helpText").textContent,/Location unknown/);
  }
 }
 assert.equal(seen+copies.length+sent.length,0);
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
 reset();st.pin={x:0,y:0};T.lost();mode(1);
 assert(!el("helpText").textContent.includes("maps.google"));
 T.sosLocate();assert.equal(seen,1);assert(!sent.length);
 el("helpLandmark").oninput({target:{value:"TEST A"}});
 await share();await copy();
 assert.equal(sent[0],copies[0]);assert.equal(sent[0],el("helpText").textContent);
 assert.match(sent[0],/雪山.*\nTEST A\nGPS ±9 m.*\n42.86000, 140.68000/);
 assert(!/已送達|已送出/.test(el("helpStatus").textContent));
 mode(2);await share();assert.match(sent[1],/ロードサービス/);
 FD.t+=120001;await share();assert.equal(sent.length,2);
 assert(!el("helpText").textContent.includes("42.86000"));
 assert.match(el("helpStatus").textContent,/過期/);
 reset();T.lost();mode(0);pos.coords.accuracy=550;T.sosLocate();await share();
 assert.match(sent[2],/Low accuracy/);assert(!sent[2].includes("TEST A"));
 pos.timestamp-=3600000;T.sosLocate();assert.match(el("helpText").textContent,/Location unknown/);
 nav.geolocation.getCurrentPosition=(ok,no)=>no({code:1});T.sosLocate();mode(1);
 assert.match(el("helpText").textContent,/Location unknown/);
 nav.share=async()=>{throw {name:"AbortError"}};await share();
 assert.match(el("helpStatus").textContent,/取消/);
 delete nav.share;await share();assert.match(el("helpStatus").textContent,/無法分享/);
 delete nav.clipboard;await copy();assert.match(el("helpStatus").textContent,/長按/);
 let late;nav.geolocation.getCurrentPosition=ok=>{late=ok};T.sosLocate();
 T.lost();mode(2);pos.timestamp=NOW;late(pos);assert.equal(run("rescue.fix"),null);
 assert.equal(sent.length,3);
 console.log("PASS offline SOS, explicit consent, expiry, cancellation, fallback, delayed GPS");
}
test().catch(e=>{console.error(e);process.exitCode=1});
