# 產生 src/roads.json：相鄰雪場之間的開車路線（OSRM / OpenStreetMap，ODbL）。跟 pmap.js 的 pmSet 同一套最小生成樹。python src/roads.py，路網沒變不用重跑
import json,math,time,urllib.request,os
R=json.load(open("src/regions.json",encoding="utf8"));f="src/roads.json";O=json.load(open(f,encoding="utf8")) if os.path.exists(f) else {}
HOME=(42.8612,140.7015)
NAT={5,12,36,37,38,39,40,44,*range(227,245),*range(272,280),*range(333,339),391,392,393,450,451,452,453}  # 北海道的國道編號，其他數字是道道
def name(n):
    n={k:v for k,v in n.items() if k.isdigit()}
    if not n:return ""
    k=max(n,key=n.get);return ("国道" if int(k) in NAT else "道道")+k+"号"
def edges(P,home=None):
    la=sum(p[0] for p in P.values())/len(P);lo=sum(p[1] for p in P.values())/len(P);kx=111320*math.cos(la*math.pi/180)
    N={k:((p[1]-lo)*kx,(la-p[0])*111132) for k,p in P.items()};L=list(N)
    if home:N={"_h":((home[1]-lo)*kx,(la-home[0])*111132),**N};L=list(N)
    T=[L[0]];E=[]
    while len(T)<len(L):
        d,a,b=min((math.dist(N[a],N[b]),a,b) for a in T for b in L if b not in T);T.append(b);E.append((a,b))
    return [e for e in E if "_h" not in e]
P={r["k"]:r["p"] for g in R for r in g["r"]};W=set()
for g in R:
    q={r["k"]:r["p"] for r in g["r"]};W|={tuple(sorted(e)) for e in edges(q)+edges(q,HOME)}
for a,b in sorted(W):
    k=f"{a}~{b}"
    if k in O:continue
    A,B=P[a],P[b]
    try:
        j=json.load(urllib.request.urlopen(urllib.request.Request(f"https://router.project-osrm.org/route/v1/driving/{A[1]},{A[0]};{B[1]},{B[0]}?overview=simplified&geometries=polyline&steps=true",headers={"User-Agent":"ski-map-build"}),timeout=20));x=j["routes"][0];n={}
        for s in x["legs"][0]["steps"]:
            for q in (s.get("ref") or "").split(";"):
                q=q.strip()
                if q:n[q]=n.get(q,0)+s["distance"]
        O[k]=dict(g=x["geometry"],n=name(n),m=round(x["duration"]/60))
        print(k,O[k]["m"],n)
    except Exception as e:print(k,"ERR",e)
    time.sleep(1.1)
json.dump(O,open(f,"w",encoding="utf8",newline="\n"),ensure_ascii=False,indent=0);print(len(O),"/",len(W),os.path.getsize(f)//1024,"KB")
