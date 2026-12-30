# 產生 src/i18n/source.json（中文＋英文基準）。src/i18n/en.txt 介面「編號|英文」、en_data.txt 資料「中文|英文」、names.txt「名稱|中文|英文意思|日文」
import json,re,sys
from i18n_common import R,assemble,extract,MAIN
CJ=re.compile("[\u3040-\u30ff\u4e00-\u9fff]")
def h(s):
    x=0x811c9dc5;b=s.encode("utf-16-le")
    for i in range(0,len(b),2):x=((x^(b[i]|b[i+1]<<8))*16777619)&0xffffffff
    o=""
    while x:o="0123456789abcdefghijklmnopqrstuvwxyz"[x%36]+o;x//=36
    return o or "0"
M=extract(MAIN.search(assemble())[2])[1];sp=lambda f:[l.split("|") for l in R(f"src/i18n/{f}").split("\n") if l.strip()]
E={a[0]:"|".join(a[1:]).replace("⏎","\n") for a in sp("en.txt")};ED={a[0]:a[1] for a in sp("en_data.txt")};N=sp("names.txt");D=[]
def add(k,s):
    if s and CJ.search(s) and s not in [x[1] for x in D]:D.append((k,s))
o=json.loads(R("out/data.json"))
for p in o["poi"]:
    for k in("n","d","look"):add("poi",p.get(k))
for z in o["zones"]:add("zone",z["n"])
for b in o["bus"]:add("bus",b["n"][15:])
for g in json.loads(R("src/regions.json")):
    add("area",g["n"]);[add("start",b[1]) for b in g["b"]]
    for r in g["r"]:add("resort",r["n"]);add("note",r.get("nt"));add("station",(r.get("j") or [0,""])[1])
for x in json.loads(R("src/gt.json")):
    if x["k"]:add("course",x["course"]);add("gt",x["note"]);[add("src",s[1]) for s in x["src"]]
for x in json.loads(R("src/coach.json")):add("coach",x["n"]);add("coach",x["t"])
for x in json.loads(R("src/tickets.json")):add("ticket",x.get("t"));[add("area",a[0]) for a in x.get("ar",[])]
S=[];bad=0;seen=set();P=lambda s:sorted(re.findall(r"\{\d+\}|</?(?:b|small|strong)>|<br>",s))
for i,z,e,k in [(i,z,E.get(i),"ui") for i,z in M.items()]+[(h(z),z,ED.get(z),k) for k,z in D]:
    if i in seen:continue
    seen.add(i)
    if e is None:print((i+"|" if k=="ui" else "DATA ")+z.replace("\n","⏎"));bad+=1;continue
    if P(z)!=P(e):print("變數或標籤不同",i,z,"|",e);bad+=1
    S.append(dict(id=i,zh=z,en=e,t=k))
need={r["n"] for r in o["runs"] if r["n"]}|{l["n"] for l in o["lifts"]}
if need-{a[0] for a in N}:print("缺名稱",need-{a[0] for a in N});bad+=1
S+=[dict(id="n:"+a[0],zh=a[1],en=a[2],ja=a[3],t="name") for a in N]
if bad:sys.exit(f"{bad} 個要補，沒有寫入")
json.dump(S,open("src/i18n/source.json","w",encoding="utf8",newline="\n"),ensure_ascii=False,indent=0);print(len(S),"句")
