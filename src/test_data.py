"""python src/test_data.py : 資料與路網檢查（不需網路）"""
import json,sys
sys.path.insert(0,"src")
from routetest import D,P,go
v=lambda i:P[i]["v"]; ok=0
def t(name,c):
    global ok; print("PASS" if c else "FAIL",name); ok+=not c
names={(r["r"],r["n"]) for r in D["runs"] if r["n"]}
t("28 lift lines (Wonderland A/B 分開畫)",len(D["lifts"])==28)
t("76 named runs",len(names)==76); print("   named runs:",len(names))
t("lifts go uphill",all(l["e"][0]<l["e"][1] for l in D["lifts"]))
A,B=D["bus"]; m=lambda b,s,i:next(b["d"][i]+x[1] for x in b["s"] if x[0]==s)
t("timetable A#1 Welcome 8:00, Annupuri 8:47",m(A,"wc",0)==480 and m(A,"an",0)==527)
t("timetable A#15 Hilton 20:50",m(A,"hl",14)==1250)
t("timetable B#9 Annupuri 15:34, Welcome 16:20, Hanazono 16:43",m(B,"an",8)==934 and m(B,"wc",8)==980 and m(B,"hz",8)==1003)
t("every lift top can get home",all(go(l["b"],v("park"),600,3) for l in D["lifts"]))
t("every landmark reachable from hotel",all(go(v("park"),p["v"],540,3) for p in D["poi"] if not p.get("noroute")))
t("no-black ski-only Hirafu->Annupuri is impossible",go(v("park"),v("parahut"),540,2,usebus=False) is None)
t("green-only home from NEST813 / King Bell",all(go(v(i),v("park"),600,1) for i in("nest","kingbell")))
t("upper closed: Annupuri still reachable by bus",go(v("park"),v("parahut"),540,2,upper=False) is not None)
t("22:00 has no way to Annupuri",go(v("park"),v("parahut"),1320,2) is None)
r=go(v("park"),v("dotbase"),540); t("Park Hotel to .Base 5-15 min walk",5<=r[0]<=15)
r=lambda n:next(x for x in D["runs"] if x["r"]=="Z" and x["n"]==n); sy=next(l for l in D["lifts"] if l["n"]=="Symphony Gondola")
t("Symphony Gondola top reaches Juicy Fruit without black",go(sy["b"],r("Juicy Fruit")["i"][0],600,2,usebus=False) is not None)
import re,unicodedata
from datetime import date
HR=json.load(open("src/hours.json",encoding="utf8"));T5=re.compile(r"^\d\d:\d\d$")
g=set()
for G in json.load(open("src/regions.json",encoding="utf8")):g|={r["k"] for r in G["r"]}
t("日場夜滑：除了二世谷和停業的，每個雪場都有",set(HR)==g-{"ns","nv"})
def okh(x):
    for v in x["d"]:assert v[0]<=v[1] and T5.match(v[2]) and "14:00"<=v[2]<="17:15"
    for v in x["n"]:assert v[0]<=v[1] and T5.match(v[3]) and "17:15"<v[3]<"23:00" and not re.search("[^0-6H]",v[2])
    for k,v in x.get("x",{}).items():date.fromisoformat(k);assert v==0 or T5.match(v[0]) and (v[1]=="" or T5.match(v[1]))
    return True
t("日場夜滑：時間和日期格式正確",all(okh(x) for x in HR.values()))
K=json.load(open("src/liftlink.json",encoding="utf8"))
def digits(s): return re.findall(r"\d+",unicodedata.normalize("NFKC",s or ""))
for k,M in K.items():
    L=json.load(open(f"src/maps/{k}.json",encoding="utf8"))["lifts"];I=[i for v in M.values() for i in ([v] if isinstance(v,int) else v)]
    good=len(I)==len(set(I)) and all(0<=i<len(L) for i in I)
    # 名字裡的編號要一樣，免得第 2 對到第 3
    for n,v in M.items():
        for i in ([v] if isinstance(v,int) else v):
            a,b=digits(n),digits(L[i].get("n") or L[i].get("e"))
            if n[0]!="@" and L[i].get("n") and k not in("ko","ra","on") and a and b and a[-1]!=b[-1]:good=False;print("   編號不同",k,n,L[i]["n"])
    t(f"官網纜車對地圖 {k} {len(I)}/{len(L)}",good)
sys.exit(ok)
