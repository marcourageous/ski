// 下午三點後還有雪場今天一次都沒讀到，就開一張 issue；全部恢復後自動關掉。node unread.mjs status.js [--dry]
import fs from"node:fs";import{execFileSync}from"node:child_process";import{jst}from"./collect.mjs";
const TITLE="有雪場的官網今天讀不到",dry=process.argv.includes("--dry");
const N={ki:"Kiroro",sa:"Sahoro",ra:"Mt. Racey",ba:"盤溪",mo:"Moiwa",ru:"留壽都",ar:"朝里川",ko:"札幌國際",te:"手稻",km:"神居",tm:"Tomamu",kd:"黑岳",ad:"旭岳",nn:"函館七飯",fu:"富良野",mw:"藻岩山",pp:"比布",on:"Onze",tg:"小樽天狗山",ny:"名寄",gp:"Greenpia 大沼",pr:"Pirika"};
export function unread(o,t=Date.now()){const day=jst(t).slice(0,10);return Object.keys(N).filter(k=>{const x=o.r?.[k];return!x||x.invalid||jst(x.got||0).slice(0,10)!==day})}
if(process.argv[2]){
 const o=JSON.parse(fs.readFileSync(process.argv[2],"utf8").match(/^skiStatus\((.*)\);?\s*$/s)[1]),bad=unread(o),gh=(...a)=>dry?(console.log("gh",...a),"[]"):execFileSync("gh",a,{encoding:"utf8"});
 console.log("今天還沒讀到：",bad.map(k=>N[k]).join("、")||"沒有");
 if(+jst().slice(11,13)>=15||!bad.length){
  const open=JSON.parse(gh("issue","list","--state","open","--limit","100","--json","number,title")).find(x=>x.title===TITLE);
  if(bad.length&&!open)gh("issue","create","--title",TITLE,"--body",`${jst().slice(0,10)}：${bad.map(k=>`${N[k]}（\`${k}\`）`).join("、")}\n\n多半是官網改版或暫時停機。先打開官網看，再改 \`collector/collect.mjs\` 裡那個雪場的讀法。地圖上這些雪場暫時只用陣風預報。恢復後這張 issue 會自動關閉。`);
  if(!bad.length&&open)gh("issue","close",String(open.number),"--comment","全部雪場都讀得到了。")
 }
}
