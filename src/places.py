# 北海道的飯店、民宿、車站、機場和市町村名單 → src/places.json，「我的地點」不用連線就能找。
# 重抓：python src/places.py（讀 OpenStreetMap 的 Overpass，約 10 秒）。別名和中文說法在 src/place_words.json
import json,re,sys,time,unicodedata,urllib.parse,urllib.request
BOX="(41.3,139.3,45.6,145.9)";T='"tourism"~"^(hotel|guest_house|hostel|apartment|chalet|motel)$"'
def q(s):
    for i in range(3):
        try:
            r=urllib.request.Request("https://overpass-api.de/api/interpreter",urllib.parse.urlencode({"data":"[out:json][timeout:60];"+s}).encode(),{"User-Agent":"ski-map-build"})
            return json.load(urllib.request.urlopen(r,timeout=90))["elements"]
        except Exception as e:
            if i==2:raise
            print("再試一次",e);time.sleep(15)
# 有些飯店只標成建築（例如柏悅），二世谷的公寓式住宿也是
B='"building"="hotel"';NB='"building"="apartments"]["name:en"]["name"';NX="(42.7,140.4,43.0,140.95)"
A=q(f'(nwr[{T}]["name"]{BOX};nwr[{B}]["name"]{BOX};nwr[{NB}]{NX};nwr["railway"~"^(station|tram_stop)$"]["name"]{BOX};nwr["aeroway"="aerodrome"]["iata"]{BOX};node["place"~"^(city|town|village)$"]["name"]{BOX};);out center tags;')
M=q(f'rel["boundary"="administrative"]["admin_level"="7"]{BOX}->.m;foreach.m->.r(.r out tags;.r map_to_area->.a;(nwr(area.a)[{T}]["name"];nwr(area.a)[{B}]["name"];nwr(area.a)[{NB}];nwr(area.a)["railway"~"^(station|tram_stop)$"]["name"];nwr(area.a)["aeroway"="aerodrome"]["iata"];);out ids;);')
# 青森那一側也在方框裡，只留北海道：靠市町村名單篩掉
AOMORI=set("むつ市 外ヶ浜町 今別町 大間町 佐井村 東通村 風間浦村 中泊町 横浜町 六ヶ所村 平内町 五所川原市 蓬田村 野辺地町 つがる市 青森市".split())
C=[];at={};cur=None
for e in M:
    if e["type"]=="relation" and "tags" in e and e["tags"].get("admin_level")=="7":
        cur=e["tags"]["name"]
        if cur not in C:C.append(cur)
    else:at.setdefault((e["type"],e["id"]),C.index(cur))  # 跨界的用第一個
# 先轉半形再清符號，不然全形「｜」會變成欄位分隔
cl=lambda s:re.sub(r"\s+"," ",re.sub(r"[<>&\"`|;\n\\]"," ",unicodedata.normalize("NFKC",s or "").replace("'","’"))).strip()[:60]
O=[];seen={}
for e in A:
    t=e["tags"];la=e.get("lat") or e["center"]["lat"];lo=e.get("lon") or e["center"]["lon"]
    k="s" if "railway" in t else "a" if "aeroway" in t else "c" if "place" in t else "h"
    n=cl(t["name"]);city=at.get((e["type"],e["id"]))
    if k=="c":
        if n not in C:continue
        city=C.index(n)
    if city is None or C[city] in AOMORI:continue
    if t.get("railway")=="station" and not n.endswith("駅"):n+="駅"
    alt=[]
    for x in("name:en","name:ja","name:zh-Hant","name:zh","alt_name","alt_name:en","old_name","old_name:en","name:ja-Hira","name:ja-Latn","name:ja_rm","int_name","official_name","short_name"):
        for v in(t.get(x) or "").split(";"):
            v=cl(v)
            if v and not(x.startswith(("name:ja-L","name:ja_r")) and v==v.lower()) and v.lower() not in [y.lower() for y in [n,*alt]]:alt.append(v)
    if any(abs(la-a)<.006 and abs(lo-b)<.008 for a,b in seen.get((n,k),[])):continue  # 同一棟、上下行月台只留一個
    seen.setdefault((n,k),[]).append((la,lo));O.append((n,";".join(alt[:5]),city,round(la*1e4),round(lo*1e4),k))
use=sorted({o[2] for o in O});ix={c:i for i,c in enumerate(use)}
O.sort(key=lambda o:("cash".index(o[5]),o[3],o[4],o[0]))
if len(O)<1500:sys.exit(f"只有 {len(O)} 筆，可能沒抓完整，不寫入")
json.dump({"c":[C[i] for i in use],"p":"\n".join("|".join(map(str,(n,a,ix[c],la,lo,k))) for n,a,c,la,lo,k in O)},open("src/places.json","w",encoding="utf8",newline="\n"),ensure_ascii=False,indent=0)
print(len(O),"筆",len(use),"個市町村")
