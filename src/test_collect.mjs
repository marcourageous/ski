// node src/test_collect.mjs：每種官網格式用小樣本檢查；網站改版時 collect.mjs 會報錯，不會亂猜
import fs from"node:fs";import{S,kokSnow}from"../collector/collect.mjs";const N="2026-12-26 11:00";let bad=0;const t=(k,h,w,now=N)=>{let o;try{o=S[k][1](h,now)}catch(e){o={err:e.message}}const g=o.err?"ERR":[o.on,o.w,o.all].join();if(g!=w)bad++;console.log(g==w?"PASS":"FAIL",k,g,o.at||o.err||"")};
const y=(...a)=>JSON.stringify({results:a.map((s,i)=>({name:"L"+i,status:s,updateDate:"2026-12-26T00:30:00.000000Z"}))});
t("ki",y("OPERATING","OPERATION_SLOWED","STANDBY","SUSPENDED","TODAY_CLOSED"),"2,1,5");t("ki",'{"results":[]}',"ERR");
t("ki",y("NEW_STATUS"),"ERR");
t("ki",y("OPERATING","MAYBE"),"ERR");
t("ki",JSON.stringify({results:[{name:"A",status:"OPERATING"}]}),"ERR");
const mo=(q,a,b)=>`<div data-custom-field-p1= "${a}" data-custom-field-p2="${b}" data-custom-field-ql="${q}" >`;t("mo",mo(0,1,2),"2,1,3");t("mo",mo(5,5,5),"0,0,3");t("mo","<html>","ERR");
t("ru",JSON.stringify({other:{update:"1798248600"},lift:["運転中","減速運転","運行待ち","待機調査中","運休/本日営業終了"].map((stat,i)=>({nm:"L"+i,stat}))}),"2,2,5");
const ar=x=>`<span class="day"> 2026.12.26 </span>`+x.map(h=>`<p class="title">Aリフト</p>\n<p class="open-close" data-content="x">${h}</p>`).join("");t("ar",ar(["Close","10:00-16:30","10:00-10:00","13:00-16:00"]),"1,1,4");
const ko=x=>`<h3>リフト運行情報</h3><table>`+x.map(s=>`<tr><td>A</td><td>4人</td><td>1m</td><td><span class="course__detail-tag c">${s}</span></td></tr>`).join("")+"</table>";t("ko",ko(["運行中","運行予定","天候調査中","運休"]),"1,2,4");t("ko","<html>","ERR");
t("te",["運行中","運休中","運行見合わせ"].map(s=>`<p class="list-label__title x icon-lift2">A</p> <p class="list-label__text">9</p> <p class="list-label__status c">${s}</p>`).join(""),"1,1,3");
t("km",["運行中","一時見合わせ","運休"].map(s=>`<span class="today-page__lift-name">A</span><span class="today-page__lift-status x"><span class="m"></span>${s}<span>`).join(""),"1,1,3");
const tm=x=>`<div class="lift-map">`+x.map((s,i)=>`<div class="lift-name a is-${s}">A${i}</div>`).join("");t("tm",tm(["running","schedule","survey","tempstop","stopped","running"]),"2,3,6");t("tm",tm(["new"]),"ERR");t("ko",ko(["謎"]),"ERR");
t("kd",`<div class="day">2026年12月26日（土）</div> <div class="time">11:15更新</div><div class="name">ロープウェイ</div><div class="status">運行中<BR>OPEN</div><div class="name">リフト</div><div class="status">運休<BR>CLOSED</div>`,"1,0,2");
const ad=s=>`<p class="statusTxt"> ${s} </p>`;t("ad",ad("通常運行しております。"),"1,0,1");t("ad",ad("強風のため運行を見合わせております。"),"0,1,1");t("ad",ad("本日の運行は終了しました。"),"0,0,1");
t("nn",`UPDATE:2026/12/2612:00<th>リフト運行状況</th>`+["○","×"].map(s=>`<td class="title lift pair">P</td> <td>9:00</td> <td>${s}</td>`).join("")+"</table>","1,0,2");
t("ad",ad("謎"),"ERR");
t("ko",ko(["運行時間 9:00～15:20","運休"]),"1,0,2");
if(!S.ko[1](ko(["運行時間 9:00～15:20"]),N).p)bad++;
// 每條纜車：名字、狀態、時間、原因。樣本照 2026-12-30 官網的寫法
const rows=(k,h,w,now=N)=>{let g;try{g=S[k][1](h,now).L.map(r=>r.join("|")).join(" / ")}catch(e){g="ERR "+e.message}if(g!=w)bad++;console.log(g==w?"PASS":"FAIL",k,"逐條",g==w?"":g)};
rows("te",`<p class="list-label__title list-label__title--has-icon icon-lift2">パノラマ1号</p> <p class="list-label__text">9:00〜15:15</p> <p class="list-label__status open">運行中</p><p class="list-label__title x icon-gondola">エイトゴンドラ</p> <p class="list-label__text">9:00〜15:30</p> <p class="list-label__status">一時運休中</p><p class="list-label__title x icon-">スノーエスカレーター</p> <p class="list-label__text">10:00〜16:00</p> <p class="list-label__status">運行予定</p>`,"パノラマ1号|R|9:00|15:15| / エイトゴンドラ|T|9:00|15:30| / スノーエスカレーター|B|10:00|16:00|");
// 國際：文字都寫「運行時間」，真正的狀態在線條上
const kos=c=>`<svg><g id="スカイキャビン8" data-name="x" class="${c}"><polyline/></g></svg><h3>リフト運行情報</h3><table><tr><td>スカイキャビン８</td><td>8</td><td>1</td><td><span class="course__detail-tag">運行時間 9:00～15:20</span></td></tr></table>`;
rows("ko",kos("service"),"スカイキャビン8|R|9:00|15:20|");rows("ko",kos("suspend"),"スカイキャビン8|T|9:00|15:20|");rows("ko",kos("stop"),"スカイキャビン8|X|9:00|15:20|");
rows("mo",mo(0,1,4),"クワッドリフト|R|9:00|15:00| / 第1ペアリフト|D|8:30|15:30| / 第2ペアリフト|T|8:30|15:30|");
rows("fu",JSON.stringify({info:{data:"2026年12月26日(土)<br />"},lgrs:[0,1,2,3,4].map((status,i)=>({name:"L"+i,status,operating_hours:"9:00-15:20"}))}),"L0|R|9:00|15:20| / L1|X|9:00|15:20| / L2|T|9:00|15:20|w / L3|X|9:00|15:20| / L4|X|9:00|15:20|");
rows("fu",JSON.stringify({info:{},lgrs:[{name:"A",status:9,operating_hours:""}]}),"ERR 沒看過的狀態");
const mw=(s,w)=>`<span class="update-date">2026.12.26.</span><span class="update-clock"><span class="update-time">10:31</span><h3 class="white">運行状況/運行時間</h3> <ul><li> <p class="left">第4トリプルリフト</p> <p class="time">9:00〜20:30</p> <p class="right">${s}</p> <p class="text-area">${w}</p> </li></ul>`;
rows("mw",mw("○ 運行中","-"),"第4トリプルリフト|R|9:00|20:30|");rows("mw",mw("× 一時運休中","強風のため朝一より一時運休"),"第4トリプルリフト|T|9:00|20:30|w");rows("mw",mw("× 運休中","-"),"第4トリプルリフト|X|9:00|20:30|");
if(S.mw[1](mw("○ 運行中","-"),N).at!="2026-12-26 10:31"){bad++;console.log("FAIL mw at")}
rows("pp",`<p class="course-updated">更新日時：<time datetime="2026-12-26T08:30:00+09:00">x</time></p><ul class="operationList liftList"><li><span class="no">A</span><span class="info"><span class="name">第2リフトA</span> <span class="note">12/23営業開始</span></span><span class="status is-open">運行中</span></li><li><span class="info"><span class="name">第6リフト</span></span><span class="status is-closed">運休</span></li></ul>`,"第2リフトA|R|9:00|20:30| / 第6リフト|X|9:00|15:45|");
rows("on",`<h2>12月26日のリフト運行状況</h2> <time>07時45分更新</time> <ul> <li> <p>４人乗りクワッドリフト</p> <div>○</div> <span>9時～22時45分</span> </li> <li> <p>２人乗りペアリフト</p> <div>×</div> <span>10時00分～15時45分</span></li></ul>`,"4人乗りクワッドリフト|R|9:00|22:45| / 2人乗りペアリフト|X|10:00|15:45|");
const tg=s=>`<h2>12月26日(土) 本日の営業状況</h2><p class="p-list__name x-status-list__name">ペアリフト</p> </div> <span class="a-status-list-status__label">${s}</span> <span class="a-status-list-status__hours">9:00 - 20:00（最終上り19:48）</span><p class="x-status-list__name">カフェ</p><span class="a-status-list-status__label">営業中</span>`;
// 旭岳：收班後官網改寫明天的日期，今天算收班，不能變成讀不到
const adn=d=>`<p class="statusTxt">本日の運行は終了しました。</p><span class="dateTxt">${d}</span><td class="firstTime">9:00</td><td class="lastTime">3:40</td>`;
rows("ad",adn("2026/12/27"),"旭岳ロープウェイ|C|9:00|15:40|","2026-12-26 16:30");
if(S.ad[1](adn("2026/12/27"),"2026-12-26 16:30").at!=="2026-12-26 00:00"){bad++;console.log("FAIL ad 明天的日期")}
rows("tg",tg("運行中"),"ペアリフト|R|9:00|20:00|");rows("tg",tg("運休"),"ペアリフト|X|9:00|20:00|");
rows("ny",`2026.12.26 12:13 現在<td class="course">第3ペアリフト</td><td class="status">運休中</td><td class="operating-time">~</td><td class="course">第1ペアリフト</td><td class="status">運行中</td><td class="operating-time">9:00~16:30</td>`,"第3ペアリフト|X||| / 第1ペアリフト|R|9:00|16:30|");
rows("gp",`<dt>リフト運行状況</dt><dd>第１リフト　9：00～16：30<br />第２リフト　9：00～16：20※運休</dd></dl>`,"第1リフト|R|9:00|16:30| / 第2リフト|X|9:00|16:20|");
rows("pr","2026年12月26日 本日9時より今金町ピリカスキー場の営業をさせて頂きます。2026年12月26日（土）8:00現在 営業時間：9:00~16:00（最終乗車15:30）［お知らせ］ 営業中止にする場合がございます","リフト|R|9:00|15:30|");
rows("pr","2026年12月26日 本日は強風のため営業中止といたします。［お知らせ］","リフト|X|||w");
rows("nn",`UPDATE:2026/12/2612:00<th>リフト運行状況</th><td class="title lift pair">第１ペアリフト</td> <td>9:00〜16:00</td> <td>○</td><td class="title lift pair">第１ペアリフト(ナイター)</td> <td>17:00〜20:30</td> <td>○</td></table>`,"第1ペアリフト|R|9:00|20:30|");
rows("kd",`<div class="day">2026年12月26日（土）</div> <div class="time">7:00更新</div><div class="name">ロープウェイ</div><div class="status">運休(強風)<BR>CLOSED</div>`,"ロープウェイ|X|||w");
// 共用看板：不是今天寫的「今天收班」，還沒開門＝準備中，否則＝停駛；休止不算進總數
const old=(h,s="TODAY_CLOSED")=>JSON.stringify({results:[{name:"A",status:s,updateDate:"2026-12-20T00:30:00Z",start_time:h,end_time:h&&"15:00"},{name:"第4リフト（休止）",status:"SUSPENDED",updateDate:"2026-12-20T00:30:00Z"}]});
rows("sa",old(""),"A|X||| / 第4リフト(休止)|X|||");rows("sa",old("12:00"),"A|B|12:00|15:00| / 第4リフト(休止)|X|||");t("sa",old("9:00","OPERATING"),"1,0,1");
const bulletin="INFORMATION 2026年12月27日14時 現在 WEATHER 天気 <b>30</b>cm SNOWFALL 昨晩からの降雪 -12°c パウダー SNOW CONDITIONS 雪質 200cm SNOW ACCUMULATION 山頂積雪";
const report=kokSnow(bulletin);
if(report?.cm!==30||report.q!=="パウダー"||report.t!==Date.parse("2026-12-27T05:00Z")||kokSnow(bulletin.replace("30","0"))?.cm!==0||kokSnow(bulletin.replace("30","--"))?.cm!==null||kokSnow(bulletin.replace("14時","29時"))||kokSnow("<script>"+bulletin+"</script>"))bad++;
// 代讀的輸出要放在 repo 外面。放進 repo 已有的資料夾（例如 out/）時 mkdir 會失敗，整次就不讀了
const wf=fs.readFileSync(".github/workflows/status.yml","utf8"),clash=[...wf.matchAll(/^\s*mkdir\s+([^\s"$-]\S*)/gm)].map(m=>m[1]).filter(d=>fs.existsSync(d));
if(clash.length||!wf.includes('collect.mjs "$RUNNER_TEMP/')){bad++;console.log("FAIL 代讀資料夾",clash.join())}else console.log("PASS 代讀資料夾");
console.log(bad?"FAIL "+bad:"ALL PASS");process.exit(bad?1:0);
