# 建置：python src/build_html.py。需要 node；第一次先在這個資料夾執行 npm i
import base64,os,hashlib,json,re,sys
from i18n_common import R,assemble,extract,MAIN
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(",",":"));JF=lambda p:json.load(open(p,encoding="utf8"))
t="data:image/webp;base64,"+base64.b64encode(open("out/terrain.webp","rb").read()).decode()
LN={"zh-Hant":"繁體中文","zh-Hans":"简体中文","en":"English","ja":"日本語","ko":"한국어","th":"ไทย","vi":"Tiếng Việt","id":"Bahasa Indonesia","ms":"Bahasa Melayu","hi":"हिन्दी","fr":"Français","de":"Deutsch","es":"Español","pt":"Português","it":"Italiano","nl":"Nederlands","sv":"Svenska","fi":"Suomi","pl":"Polski","cs":"Čeština","ru":"Русский","uk":"Українська","tr":"Türkçe","ar":"العربية"}
MK=sorted(f[:-5] for f in os.listdir("src/maps") if f.endswith(".json"));h=assemble();assert h.count('/*VER*/')==1;h=h.replace('/*VER*/',JF('package.json')['version']);SK=os.environ.get("STATS_KEY","").strip()
if SK:  # 匿名統計的公開寫入金鑰，只在正式建置時放進去；沒設就完全不送
    assert re.fullmatch(r"phc_\w+",SK) and h.count('const PH={k:""')==1;h=h.replace('const PH={k:""','const PH={k:"'+SK+'"')
m=MAIN.search(h);js,M=extract(m[2]);S=JF("src/i18n/source.json");I={x["id"] for x in S};miss={k:v for k,v in M.items() if k not in I}
if miss:sys.exit(f"有 {len(miss)} 句還沒有英文，先執行 python src/i18n_source.py 看缺哪些")
Z=dict(M);Z.update({x["id"]:x["zh"] for x in S if x["t"]=="name"});Z.update({"j:"+x["id"][2:]:x["ja"] for x in S if x["t"]=="name"})
FXD={k:[dict(i=i,n=o["n"],e=o["e"],l=o["l"],ps=o["ps"]) for i,o in sorted(enumerate(JF(f"src/maps/{k}.json")["runs"]),key=lambda x:-(x[1].get("ps") or [0])[0]) if o.get("ps") and o["ps"][0]>=200 and 8<o["ps"][1]<=13 and o["l"]!=3][:4] for k in MK}
for k,v in (("/*ZH*/{}",J(Z)),("/*REGIONS*/[]",J(JF("src/regions.json"))),("/*GT*/[]",J([x for x in JF("src/gt.json") if x["k"]])),("/*NAV*/{}",J(JF("src/nav.json"))),("/*PLACES*/{}",J(JF("src/places.json"))),("/*PWORDS*/{}",J(JF("src/place_words.json"))),("/*TILES*/[]",J(JF("src/maps_tiles.json"))),("/*COACH*/[]",J(JF("src/coach.json"))),("/*RM*/[]",J(MK)),("/*ROADS*/{}",J(JF("src/roads.json"))),("/*TICKETS*/[]",J(JF("src/tickets.json"))),("/*FX*/{}",J(FXD)),("/*HOURS*/{}",J(JF("src/hours.json"))),("/*RLK*/{}",J(JF("src/liftlink.json"))),("/*HAND*/[]",J(JF("src/fonts/zh-Hant.json")["f"])),("/*RO*/{}",J(JF("src/runs_official.json"))),("/*DATA*/null",R("out/data.json").replace("</","<\\/")),("/*TERRAIN*/",t)):
    assert js.count(k)==1,k;js=js.replace(k,v)
h=h[:m.start(2)]+js+h[m.end(2):]
SHIPPED=set("ar cs de es fi fr hi id it ja ko ms nl pl pt ru sv th tr uk vi".split())
# 語言檔 lang/xx.js；缺的句子用英文，完成不到 97% 的語言先不放
os.makedirs("dist/lang",exist_ok=True);EN={x["id"]:x["en"] for x in S};L={"en":EN}
from opencc import OpenCC
c=OpenCC("tw2sp");L["zh-Hans"]={x["id"]:c.convert(x["zh"]) for x in S}
for l in LN:
    if os.path.exists(f"src/i18n/{l}.json"):
        o=JF(f"src/i18n/{l}.json");n=sum(k in o for k in EN)
        # 已經上線的語言（SHIPPED）不因為加了新句子就拿掉，缺的照樣用英文
        if n>=len(EN)*.97 or l in SHIPPED:L[l]={k:o.get(k,v) for k,v in EN.items()}
        else:print("未完成，先不放：",l,n,"/",len(EN))
        if n<len(EN)*.97 and l in L:print("翻譯未完成，缺的用英文：",l,n,"/",len(EN))
LS=""
# 各雪場地圖：maps/xx.js + maps/xx.webp，打開才讀
os.makedirs("dist/maps",exist_ok=True)
for k in MK:
    s="skiMap("+R(f"src/maps/{k}.json").rstrip()[:-1].replace("</","<\\/")+',"bi":"'+base64.b64encode(open(f"src/maps/{k}b.webp","rb").read()).decode()+'"});\n';LS+=s;open(f"dist/maps/{k}.js","w",encoding="utf8",newline="\n").write(s);b=open(f"src/maps/{k}.webp","rb").read();LS+=hashlib.sha1(b).hexdigest();open(f"dist/maps/{k}.webp","wb").write(b)
b=open("src/maps/hokkaido.webp","rb").read();LS+=hashlib.sha1(b).hexdigest();open("dist/maps/hokkaido.webp","wb").write(b)
for f in os.listdir("dist/maps"):
    if re.match(r"t\d",f):os.remove("dist/maps/"+f)
for k in JF("src/maps_tiles.json"):b=open(f"src/maps/t{k}.webp","rb").read();LS+=hashlib.sha1(b).hexdigest();open(f"dist/maps/t{k}.webp","wb").write(b)
for l,o in L.items():
    s="skiLang("+J({**o,"_hand":JF(f"src/fonts/{l}.json")["f"]})+");\n";LS+=s;open(f"dist/lang/{l}.js","w",encoding="utf8",newline="\n").write(s)
for f in os.listdir("dist/lang"):
    if f[:-3] not in L:os.remove("dist/lang/"+f)
h=h.replace("/*LV*/",hashlib.sha1(LS.encode()).hexdigest()[:8]);h=h.replace('/*LANGS*/{"zh-Hant":"繁體中文"}',J({k:n for k,n in LN.items() if k=="zh-Hant" or k in L}))
open("dist/index.html","w",encoding="utf8",newline="\n").write(h)
from guide import build as guide
LS+=guide()
v=hashlib.sha1((h+LS).encode()).hexdigest()[:10]
open("dist/sw.js","w",newline="\n").write(r"""const scope=self.registration.scope;
const prefix="niseko-"+encodeURIComponent(scope)+"-", C=prefix+"%s";
const core=["./","index.html","manifest.json","icon.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(core.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>
 Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const req=e.request;
 if(req.method!=="GET"||!req.url.startsWith(scope))return;
 const path=req.url.slice(scope.length).split("?")[0];
 if(path&&!core.includes(path)&&!/^guide(-en)?\.html$/.test(path)&&!/^(lang|maps)\/[a-zA-Z0-9-]+\.(js|webp)$/.test(path))return;
 const ready=caches.open(C);
 const net=fetch(req).then(r=>{
  if(!r.ok)throw Error("Unavailable");
  return r;
 });
 const write=net.then(r=>{const copy=r.clone();return ready.then(c=>c.put(req,copy))});
 e.waitUntil(write.catch(()=>{}));
 e.respondWith(ready.then(async c=>{
  const old=await c.match(req,{ignoreSearch:!path||path==="index.html"});
  if(!old)return net;
  return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),2500))]);
 }));
});
"""%v)
json.dump(dict(name="雪場看板 Yukiban",short_name="Yukiban",start_url="./",display="standalone",background_color="#dfeaf5",theme_color="#0e2338",icons=[dict(src="icon.png",sizes="512x512",type="image/png")]),open("dist/manifest.json","w",encoding="utf8"),ensure_ascii=False)
from PIL import Image,ImageDraw
i=Image.new("RGB",(512,512),"#0f5ea8"); d=ImageDraw.Draw(i); d.polygon([(40,430),(256,90),(472,430)],fill="#fff"); d.polygon([(256,90),(300,160),(262,190),(228,150),(205,170)],fill="#bcd8f2"); d.line([(300,430),(250,340),(310,270),(262,190)],fill="#1457c8",width=22,joint="curve"); d.line([(90,400),(256,110)],fill="#ea6a1a",width=12); i.save("dist/icon.png",optimize=True)
import shutil;shutil.copyfile("src/cover.png","dist/cover.png")
print("index.html KB",len(h.encode())//1024)
print("語言",len(L)+1,"種")
