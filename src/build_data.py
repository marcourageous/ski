"""OSM + DEM + official timetable -> out/data.json, out/terrain.webp"""
import os,json,math,random,heapq,glob,re,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
LAT0,LON0=42.866,140.670
KX=111320*math.cos(math.radians(LAT0)); KY=111132
def XY(lat,lon): return ((lon-LON0)*KX, (LAT0-lat)*KY)      # metres, x east, y south
W,E,N,S=140.6215,140.7205,42.9150,42.8200
x0,y0=XY(N,W); x1,y1=XY(S,E)
# ---------- DEM ----------
Z=14; n=2**Z
tx=range(14591,14598); ty=range(6025,6032)
big=np.zeros((256*len(ty),256*len(tx)))
for i,x in enumerate(tx):
    for j,y in enumerate(ty):
        a=np.asarray(Image.open(f"data/dem_{x}_{y}.png").convert("RGB")).astype(float)
        big[j*256:(j+1)*256,i*256:(i+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
def dempx(x,y):
    lon=LON0+x/KX; lat=LAT0-y/KY
    return (lon+180)/360*n*256-tx[0]*256-.5, (1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*n*256-ty[0]*256-.5
def elev(x,y):
    u,v=dempx(np.asarray(x,float),np.asarray(y,float)); u0=np.floor(u).astype(int); v0=np.floor(v).astype(int); a=u-u0; b=v-v0
    return big[v0,u0]*(1-a)*(1-b)+big[v0,u0+1]*a*(1-b)+big[v0+1,u0]*(1-a)*b+big[v0+1,u0+1]*a*b
osm=json.load(open("data/osm_overpass-api.de.json",encoding="utf8"))["elements"]
osm2=json.load(open("data/osm2.json",encoding="utf8"))["elements"]
G=lambda e:[XY(p["lat"],p["lon"]) for p in e["geometry"]]
# ---------- lifts ----------
LIFTS={ # osm id: name, zh/resort, type, minutes, open, close, approx flag, upper, points
22650058:("Ace Gondola","H","g",5,"8:30","19:00",0,0),194602318:("King Gondola","H","g",6,"8:30","19:00",0,0),
22650015:("Ace Family Quad","H","c",3,"8:30","19:00",0,0),22650040:("King Holiday Pair","H","c",6,"8:30","19:00",0,0),
22650071:("Ace Quad #3","H","c",5,"8:40","15:15",0,1),22650153:("King Sixpack #3","H","c",5,"8:30","15:15",0,1),
22650190:("Swinging Monkey","H","c",4,"8:40","15:15",0,1),22650074:("Ace Pair #4","H","c",5,"9:00","15:00",0,1),
22650086:("King Single #4","H","c",4,"8:50","15:00",0,1),
1109178099:("Symphony Gondola","Z","g",5,"8:30","20:00",0,0),22650115:("Hanazono Hooded #1","Z","c",6,"8:30","14:45",0,0),
22650110:("Hanazono Quad #2","Z","c",3,"8:40","15:15",0,1),22650107:("Hanazono Hooded Quad #3","Z","c",5,"8:40","15:15",0,1),
22650208:("Niseko Gondola","V","g",9,"8:30","15:15",0,1),194602316:("Shin Mori-no Gondola","V","g",4,"8:30","15:45",0,0),
967692896:("Village Express","V","g",3,"9:00","19:00",0,0),967692897:("Upper Village Gondola","V","g",1,"8:30","19:00",0,0),
194602319:("Community Chair","V","c",6,"8:30","19:00",0,0),506403453:("Banzai Chair","V","c",4,"8:30","16:15",0,0),
194602310:("Country Road Chair","V","c",7,"8:40","15:00",1,1),22650078:("Wonderland Chair A","V","c",5,"8:50","15:00",1,1),
457906857:("Wonderland Chair B","V","c",5,"8:50","15:00",1,1),
457906860:("Annupuri Gondola","A","g",10,"8:30","15:15",0,1),159119369:("Jumbo Hooded Quad #1","A","c",6,"8:30","19:30",0,0),
690316044:("Dream Quad #1","A","c",4,"8:30","17:30",0,0),457906871:("Jumbo Pair #2","A","c",6,"8:40","15:15",0,1),
457906859:("Jumbo Pair #3","A","c",4,"8:45","15:15",0,1),194602314:("Jumbo Pair #4","A","c",4,"8:50","15:00",1,1)}
lifts=[]
for e in osm:
    if e["id"] in LIFTS and "aerialway" in e["tags"]:
        g=G(e); a,b=elev(*g[0]),elev(*g[-1])
        if a>b: g=g[::-1]
        nm,r,t,m,o,c,ap,up=LIFTS[e["id"]]
        L=sum(math.dist(p,q) for p,q in zip(g,g[1:]))
        lifts.append(dict(n=nm,r=r,t=t,m=m,o=o,c=c,ap=ap,up=up,g=[g[0],g[-1]] if len(g)<4 or nm!="Village Express" else g,len=round(L),e=[round(float(min(a,b))),round(float(max(a,b)))]))
print("lifts",len(lifts)); assert len(lifts)==len(LIFTS)
# ---------- runs ----------
LV={"H":dict(Family=1,Sennoki=1,Alpen=2,Onsenzawa=3,Super=3,Green=1,Furiko=2,Shirakaba=1,Center=2,Large=3,Kogen=1,Boyo=1,Kokutai=2,Konayuki=3,Holiday=1,Miharashi=3,Rinkan=2,Jumbo=2,Dynamic=3,Renraku=1),
"Z":{"Youtei Sunset":2,"Parallel":2,"Mango Salad":1,"Crystal Garden":2,"Setsuzoku":2,"Stairway to Heaven":2,"Stomping Ground":2,"Silver Dream":2,"Legend of Shinya":3,"Colly's Folly":2,"Juicy Fruit":1},
"V":{"Wonderland":2,"Ukairo":2,"Snorkel":3,"Joppin":3,"Zangi":3,"Konbu":3,"Superstition":3,"Dabesa":1,"Nekko no Kabe":2,"Junkyard":2,"Jagaimo":3,"Namara":2,"Enchantment":1,"Make Sense":1,"Unforgettable":1,"Misoshiru":3,"Cruiser":1,"Pure Magic":1,"Koguma":2,"Banzai":1,"Don't Blink":2,"Yard Sale":3,"Next Stage":1,"Shaky Knees":1,"Final Fling":1,"Ageimo":1,"Boomerang":1,"Hinode Ski Run":1,"Ritz Ski Run":1},
"A":{"Champion":3,"Panorama":2,"Utopia":2,"Silver":2,"S-ji":2,"Shirakaba":2,"Paradise":1,"Family":1,"Junior":1,"Merchen":3,"Challenge":3,"Dynamic":2,"Fukayuki-rinkan":3}}
LV["H"].update({"King area access pass":1,"Beginners access":1,"Ni-kabe":3})
REN={'"S" ji':"S-ji","Don't Bliink":"Don't Blink","King Area Access Pass":"King area access pass","Utopia;Shirakaba":"Utopia","Hanazono Park":"Stomping Ground","Beginners Access":"Beginners access","Free Ride Park":""}
DROP={"Strawberry Fields","Blueberry Fields","Shitakkeroad","Beginner Ski Area"}
DL={"novice":1,"easy":1,"intermediate":2,"advanced":3,"expert":3,"freeride":3}
def resort(name,p):
    c=[]
    for r in LV:
        if name in LV[r]:
            d=min(min(math.dist(p,l["g"][0]),math.dist(p,l["g"][-1])) for l in lifts if l["r"]==r); c.append((d,r))
    if c: return min(c)[1]
    return min((min(math.dist(p,l["g"][0]),math.dist(p,l["g"][-1])),l["r"]) for l in lifts)[1]
runs=[];areas=[]
for e in osm:
    t=e["tags"]
    if t.get("piste:type") not in("downhill","connection","snow_park") or e["type"]!="way": continue
    lon=[p["lon"] for p in e["geometry"]]; lat=[p["lat"] for p in e["geometry"]]
    if max(lon)<140.6405 or min(lon)>140.712 or max(lat)<42.838: continue        # Moiwa etc.
    if min(lon)<140.637: continue
    nm=t.get("name:en") or t.get("name") or ""; nm=REN.get(nm,nm)
    if nm in DROP or t.get("piste:difficulty")=="freeride": continue
    if not re.match(r"^[\x20-\x7e]*$",nm): nm=""
    g=G(e); mid=g[len(g)//2]; r=resort(nm,mid)
    lv=LV[r].get(nm) or DL.get(t.get("piste:difficulty"),1)
    if nm and nm not in LV[r]: print("unlisted",nm,r); nm=""
    if t.get("area")=="yes" or (g[0]==g[-1] and len(g)>5): areas.append(g); continue
    za,zb=float(elev(*g[0])),float(elev(*g[-1]))
    if zb>za+4: g=g[::-1]; za,zb=zb,za
    runs.append(dict(n=nm,r=r,l=lv,g=g,z=[za,zb]))
have={(x["r"],x["n"]) for x in runs}
print("runs",len(runs),"areas",len(areas),"missing official:",[(r,k) for r in LV for k in LV[r] if (r,k) not in have])
# ---------- roads/buildings/bus ----------
roads=[];walk=[]
for e in osm+osm2:
    h=e["tags"].get("highway")
    if h and e["type"]=="way" and "geometry" in e:
        g=G(e); walk.append(g)
        if h in("primary","secondary","tertiary","trunk"): roads.append(dict(k=2,g=g))
        elif h in("residential","unclassified","service"): roads.append(dict(k=1 if h!="service" else 0,g=g))
bld={}
for e in osm2:
    if "building" in e["tags"] and "geometry" in e and e["type"]=="way": bld[e["id"]]=G(e)
bld=list(bld.values())
bus=json.load(open("data/bus.json",encoding="utf8"))["elements"]
def chain(rel):
    ways=[[XY(p["lat"],p["lon"]) for p in m["geometry"]] for m in rel["members"] if m["type"]=="way" and m.get("role","") in("","forward","backward")]
    out=ways[0][:]
    if len(ways)>1 and min(math.dist(out[0],ways[1][0]),math.dist(out[0],ways[1][-1]))<min(math.dist(out[-1],ways[1][0]),math.dist(out[-1],ways[1][-1])): out=out[::-1]
    gaps=0
    for w in ways[1:]:
        if math.dist(out[-1],w[0])>math.dist(out[-1],w[-1]): w=w[::-1]
        gaps=max(gaps,math.dist(out[-1],w[0])); out+=w[1:] if out[-1]==w[0] else w
    return out,gaps
rel={e["id"]:e for e in bus}
la,ga=chain(rel[14761635]); lb,gb=chain(rel[14762183]); print("bus chain gap m",round(ga),round(gb),len(la),len(lb))
T=lambda s:[int(a)*60+int(b) for a,b in (x.split(":") for x in s.split())]
A0=T("7:40 8:20 9:00 9:40 10:40 11:40 12:40 13:40 14:40 15:20 16:00 17:00 18:00 19:00 20:00")
B0=T("8:00 9:00 10:00 11:00 12:00 13:00 14:00 15:00 15:30 16:00 16:30 17:00 18:00 19:00 20:00")
STN={"hz":("Hanazono",42.8929,140.7002),"wc":("Hirafu Welcome Center",42.8623,140.6988),"kg":("Hirafu King Gondola",42.8639,140.7019),"hi":("Hirafu Intersection",42.8598,140.7060),
"bz":("Niseko Village Banzai Chair",42.8450,140.6737),"gl":("The Green Leaf",42.8461,140.6757),"hl":("Hilton Niseko Village",42.8470,140.6849),"an":("Annupuri Ski Resort",42.8490,140.6455),"nr":("Niseko Northern Resort",42.8501,140.6442),"ir":("Ikoino Yuyado Iroha",42.8498,140.6413)}
LA=[("hz",0),("hi",16),("wc",20),("kg",24),("hi",29),("bz",42),("gl",45),("hl",50),("an",67),("nr",70),("ir",73)]
LB=[("ir",0),("nr",1),("an",4),("bz",16),("gl",20),("hl",25),("hi",42),("kg",44),("wc",50),("hi",54),("hz",73)]
def cut(line,stops):
    """position of each stop along line, monotonic"""
    pos=[];k=0
    for s,_ in stops:
        p=XY(*STN[s][1:]); best=None
        for i in range(k,len(line)):
            d=math.dist(p,line[i])
            if best is None or d<best[0]-1: best=(d,i)
            elif best[0]<70 and d>450: break
        pos.append(best[1]); k=best[1]
        if best[0]>90: print("stop far",s,round(best[0]))
    return pos
busl=[]
for nm,line,st,dep in(("A 往安努普利",la,LA,A0),("B 往花園",lb,LB,B0)):
    busl.append(dict(n="United Shuttle "+nm,g=line,s=[[s,m,p] for (s,m),p in zip(st,cut(line,st))],d=dep))
# ---------- POI ----------
P=json.load(open("src/poi.json",encoding="utf8"))
for p in P: p["x"],p["y"]=XY(p.pop("lat"),p.pop("lon")); p["z"]=round(float(elev(p["x"],p["y"])))
# ---------- graph ----------
nodes=[];nz=[];idx={}
def node(p,key=None):
    k=key or (round(p[0],1),round(p[1],1))
    if k not in idx: idx[k]=len(nodes); nodes.append(p); nz.append(float(elev(*p)))
    return idx[k]
edges=[]  # a,b,type,ref,sec : 0 ski,1 lift,2 walk,3 link(ski-ish)
SP={1:4.0,2:4.6,3:4.2}
runv=[]
for ri,r in enumerate(runs):
    g=[r["g"][0]]
    for q in r["g"][1:]:
        d=math.dist(g[-1],q); k=int(d//45)
        a=g[-1]; g+= [(a[0]+(q[0]-a[0])*i/(k+1),a[1]+(q[1]-a[1])*i/(k+1)) for i in range(1,k+1)]+[q]
    ids=[node(p) for p in g]; r["ids"]=ids; runv+=[(i,ri) for i in ids]
    flat=r["z"][0]-r["z"][1]<5
    for a,b in zip(ids,ids[1:]):
        if a==b: continue
        d=math.dist(nodes[a],nodes[b]); v=SP[r["l"]] if nz[a]-nz[b]>d*.04 else 2.5
        edges.append((a,b,0,ri,d/v))
        if flat: edges.append((b,a,0,ri,d/1.2))
NP=lambda:np.array(nodes)
rv=np.array([i for i,_ in runv]); rr=np.array([r for _,r in runv]); rp=NP()[rv]
def near(p,rad,k,skip=None):
    d=np.hypot(rp[:,0]-p[0],rp[:,1]-p[1]); out={}
    for j in np.argsort(d):
        if d[j]>rad: break
        if rr[j]==skip: continue
        if rr[j] not in out: out[int(rr[j])]=(int(rv[j]),float(d[j]))
        if len(out)>=k: break
    return list(out.values())
def link(a,b,d,typ=3):
    if a==b: return
    up=nz[b]-nz[a]; edges.append((a,b,typ,-1,d/(2.2 if up<-d*.05 else .9)+max(0,up)*6+4))
for ri,r in enumerate(runs):
    for v,d in near(r["g"][-1],70,4,ri):
        if nz[v]<nz[r["ids"][-1]]+4: link(r["ids"][-1],v,d)
    for v,d in near(r["g"][0],70,4,ri):
        if nz[v]>nz[r["ids"][0]]-4: link(v,r["ids"][0],d)
for li,l in enumerate(lifts):
    a=node(l["g"][0],("L",li,0)); b=node(l["g"][-1],("L",li,1)); l["a"],l["b"]=a,b
    edges.append((a,b,1,li,l["m"]*60))
    for v,d in near(l["g"][0],130,8):
        if nz[v]>nz[a]-5: link(v,a,d)
        if d<90: link(a,v,d)
    for v,d in near(l["g"][-1],130,8):
        if nz[v]<nz[b]+7: link(b,v,d)
for i,l in enumerate(lifts):
    for j,m in enumerate(lifts):
        if i==j: continue
        for p,q in((l["b"],m["a"]),(l["b"],m["b"]),(l["a"],m["a"])):
            d=math.dist(nodes[p],nodes[q])
            if d<170 and nz[q]-nz[p]<12: link(p,q,d,2)
# official "Passageway between Niseko Village and Hirafu"
LI={l["n"]:l for l in lifts}
for a,b in((LI["Niseko Gondola"]["b"],LI["Ace Quad #3"]["b"]),):
    d=math.dist(nodes[a],nodes[b]); print("passage m",round(d),"dz",round(nz[b]-nz[a]))
    edges.append((a,b,4,0,d/1.0+max(0,nz[b]-nz[a])*6)); edges.append((b,a,4,0,d/1.0+max(0,nz[a]-nz[b])*6))
# 官方雪道圖：Colly's Folly 下來直接接 Juicy Fruit（中途站旁，實測線之間有 50 公尺缺口）
RI={r["n"]:r for r in runs if r["r"]=="Z"}
link(RI["Colly's Folly"]["ids"][-1],RI["Juicy Fruit"]["ids"][0],math.dist(RI["Colly's Folly"]["g"][-1],RI["Juicy Fruit"]["g"][0]))
# walking network on roads
wi={};wp=[];wa={}
def wn(p):
    k=(round(p[0]),round(p[1]))
    if k not in wi: wi[k]=len(wp); wp.append(p); wa[wi[k]]=[]
    return wi[k]
for g in walk:
    d=[g[0]]
    for q in g[1:]:
        a=d[-1]; k=int(math.dist(a,q)//40); d+=[(a[0]+(q[0]-a[0])*i/(k+1),a[1]+(q[1]-a[1])*i/(k+1)) for i in range(1,k+1)]+[q]
    ids=[wn(p) for p in d]
    for a,b in zip(ids,ids[1:]):
        L=math.dist(wp[a],wp[b]); wa[a].append((b,L)); wa[b].append((a,L))
WP=np.array(wp)
def snap(p):
    d=np.hypot(WP[:,0]-p[0],WP[:,1]-p[1]); j=int(np.argmin(d)); return j,float(d[j])
hubs=[]
for i,p in enumerate(P): p["v"]=node((p["x"],p["y"]),("P",i)); hubs.append(("P",p["v"],p.get("mtn",0)))
stopn={}
for s,(nm,la_,lo_) in STN.items(): stopn[s]=node(XY(la_,lo_),("S",s)); hubs.append(("S",stopn[s],0))
base=[l["a"] for l in lifts if nz[l["a"]]<420]
hubs+=[("L",a,0) for a in base]
paths=[]
def wsec(d,up): return d/1.05+max(0,up)*7+20
for i,(k,v,mt) in enumerate(hubs):
    p=nodes[v]; s,sd=snap(p); dist={s:0};prev={};q=[(0,s)]
    while q:
        d,u=heapq.heappop(q)
        if d>dist[u] or d>1500: continue
        for w,L in wa[u]:
            if d+L<dist.get(w,1e9): dist[w]=d+L; prev[w]=u; heapq.heappush(q,(d+L,w))
    for (k2,v2,mt2) in hubs[i+1:]:
        if v==v2 : continue
        sl=math.dist(p,nodes[v2])
        if sl>1000: continue
        t,td=snap(nodes[v2]); rd=dist.get(t,1e9)+sd*1.2+td*1.2; use=None
        if sd<130 and td<130 and rd<max(3.2*sl,200) and not(mt or mt2):
            c=t;pa=[]
            while c!=s: pa.append(wp[c]); c=prev[c]
            use=(rd,[p]+pa[::-1]+[nodes[v2]])
        if (use is None or sl<140) and sl<260 and (use is None or sl*1.25<use[0]): use=(sl*1.25,[p,nodes[v2]])
        if not use: continue
        up=nz[v2]-nz[v]; pi=len(paths); paths.append(use[1])
        edges.append((v,v2,2,pi,wsec(use[0],up))); edges.append((v2,v,2,-2-pi,wsec(use[0],-up)))
for i,p in enumerate(P):
    if p.get("noroute"): continue
    for v,d in near((p["x"],p["y"]),p.get("rad",260),4):
        edges.append((v,p["v"],2,-1,wsec(d*1.15,nz[p["v"]]-nz[v]))); edges.append((p["v"],v,2,-1,wsec(d*1.15,nz[v]-nz[p["v"]])))
    for l in lifts:
        for v in(l["a"],l["b"]):
            d=math.dist(nodes[v],(p["x"],p["y"]))
            if d<200: edges.append((v,p["v"],2,-1,wsec(d*1.15,nz[p["v"]]-nz[v]))); edges.append((p["v"],v,2,-1,wsec(d*1.15,nz[v]-nz[p["v"]])))
best={}
for a,b,t,r,s in edges:
    k=(a,b,t,r if t in(0,1) else 0)
    if k not in best or s<best[k][4]: best[k]=(a,b,t,r,s)
edges=list(best.values()); print("nodes",len(nodes),"edges",len(edges),"paths",len(paths))
# ---------- off-limits (approximate: gap between resorts' runs) ----------
def seg(o,u,items):
    best=1e9
    for g in items:
        for p,q in zip(g,g[1:]):
            ex,ey=q[0]-p[0],q[1]-p[1]; den=u[0]*ey-u[1]*ex
            if abs(den)<1e-9: continue
            t=((p[0]-o[0])*ey-(p[1]-o[1])*ex)/den; k=((p[0]-o[0])*u[1]-(p[1]-o[1])*u[0])/den
            if t>30 and -.02<=k<=1.02: best=min(best,t)
    return best
def zone(line,t0,t1,items,m1,m2,cap):
    a,b=line[-1],line[0]; L=math.dist(a,b); d=((b[0]-a[0])/L,(b[1]-a[1])/L); u=(d[1],-d[0])
    if u[0]<0: u=(-u[0],-u[1])
    A_=[];B_=[]
    for k in range(29):
        f=t0+(t1-t0)*k/28; o=(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f); r=min(seg(o,u,items)-m2,cap*min(1,.35+min(f-t0,t1-f)*6))
        if r>m1+40: A_.append((o[0]+u[0]*m1,o[1]+u[1]*m1)); B_.append((o[0]+u[0]*r,o[1]+u[1]*r))
    return A_+B_[::-1]
gR=lambda r:[x["g"] for x in runs if x["r"]==r]; gL=lambda r:[l["g"] for l in lifts if l["r"]==r]
zones=[dict(n="春の滝 禁區",g=zone(LI["Niseko Gondola"]["g"],.05,.86,gR("H")+gL("H"),25,60,800)),
 dict(n="湯の沢 禁區",g=zone(LI["Annupuri Gondola"]["g"],.10,.97,gR("V")+gL("V"),150,60,900))]
print("zones",[(z["n"],len(z["g"])) for z in zones])
# ---------- output ----------
R=lambda g:[round(c) for p in g for c in p]
R1=lambda g:[round(c,1) for p in g for c in p]
def simp(g,tol):
    if len(g)<3: return g
    a,b=g[0],g[-1]; L=math.dist(a,b) or 1e-9
    d=[abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L if a!=b else math.dist(a,p) for p in g[1:-1]]; m=max(d)
    if m<tol: return [a,b]
    i=d.index(m)+1; return simp(g[:i+1],tol)[:-1]+simp(g[i:],tol)
inb=lambda g:any(x0<p[0]<x1 and y0<p[1]<y1 for p in g)
D=dict(b=[round(v) for v in(x0,y0,x1,y1)],o=[LAT0,LON0,KX,KY],
 lifts=[dict(n=l["n"],r=l["r"],t=l["t"],m=l["m"],o=l["o"],c=l["c"],ap=l["ap"],up=l["up"],len=l["len"],e=l["e"],g=R(l["g"]),a=l["a"],b=l["b"]) for l in lifts],
 runs=[dict(n=r["n"],r=r["r"],l=r["l"],g=R1(simp(r["g"],1.5)),z=[round(v) for v in r["z"]],i=r["ids"]) for r in runs],
 roads=[dict(k=r["k"],g=R(simp(r["g"],3))) for r in roads if inb(r["g"])],bld=[R(simp(b[:-1],1)) for b in bld if len(b)>3],
 bus=[dict(n=b["n"],g=R(b["g"]),s=b["s"],d=b["d"]) for b in busl],stops={s:[STN[s][0],stopn[s]] for s in STN},
 zones=[dict(n=z["n"],g=R(simp(z["g"],12))) for z in zones],poi=P,nodes=R(nodes),nz=[round(z) for z in nz],edges=[[a,b,t,r,round(s)] for a,b,t,r,s in edges],paths=[R(simp(p,3)) for p in paths])
for p in P: p["x"]=round(p["x"]);p["y"]=round(p["y"])
json.dump(D,open("out/data.json","w",encoding="utf8"),ensure_ascii=False,separators=(",",":"))
print("data KB",len(open("out/data.json",encoding="utf8").read())//1024)
if "--noterrain" in sys.argv: sys.exit()
# ---------- terrain ----------
MPP=4.0; w=int((x1-x0)/MPP); h=int((y1-y0)/MPP)
X,Y=np.meshgrid(x0+(np.arange(w)+.5)*MPP,y0+(np.arange(h)+.5)*MPP); H=elev(X,Y)
k=np.exp(-np.arange(-9,10)**2/18.); k/=k.sum()
for ax in(0,1): H=np.apply_along_axis(lambda v:np.convolve(np.pad(v,9,mode="edge"),k,"valid"),ax,H)
gy,gx=np.gradient(H,MPP); s=1.7
nx,ny,nzv=-gx*s,-gy*s,np.ones_like(H); L=np.sqrt(nx**2+ny**2+1); lx,ly,lz=-.55,-.55,.63
sh=(nx*lx+ny*ly+nzv*lz)/L; f=np.clip((sh+.05)/.75,0,1)[...,None]
col=np.array([176,202,231])*(1-f)+np.array([253,254,255])*f
def px(g): return [((p[0]-x0)/MPP,(p[1]-y0)/MPP) for p in g]
fm=Image.new("L",(w,h),0); d=ImageDraw.Draw(fm); nf=0
for e in osm2:
    t=e["tags"]
    if (t.get("natural")=="wood" or t.get("landuse")=="forest") and "geometry" in e and len(e["geometry"])>3: d.polygon(px(G(e)),fill=255); nf+=1
cut_=Image.new("L",(w,h),0); d=ImageDraw.Draw(cut_)
for a in areas: d.polygon(px(a),fill=255)
for r in runs: d.line(px(r["g"]),fill=255,width=int((34 if r["n"] else 20)/MPP),joint="curve")
for l in lifts: d.line(px(l["g"]),fill=255,width=int(22/MPP))
for r in roads: d.line(px(r["g"]),fill=255,width=int((16 if r["k"] else 10)/MPP))
for b in bld: d.polygon(px(b),fill=255); d.line(px(b+[b[0]]),fill=255,width=6)
F=np.asarray(fm)>0; C=np.asarray(cut_)>0; print("forest cover",F.mean().round(2),"polys",nf)
rng=np.random.default_rng(3); nzz=np.asarray(Image.fromarray((rng.random((h//60+2,w//60+2))*255).astype("uint8")).resize((w,h),Image.BICUBIC)).astype(float)/255
lim=880+nzz*160; F2=(F|((H>330)&(nzz>.22)))&~C&(H<lim)
bx,by=XY(42.8745,140.6590)
m=np.asarray(Image.fromarray((F2*255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.6))).astype(float)[...,None]/255
tint=np.array([128,170,176])*(1-f)+np.array([196,220,221])*f
col=col*(1-m*.8)+tint*m*.8
ed=np.minimum(np.minimum(np.arange(w)[None,:],np.arange(w)[::-1][None,:]),np.minimum(np.arange(h)[:,None],np.arange(h)[::-1][:,None]))*MPP
EF=np.clip(ed/420,0,1)[...,None]; EF=EF*EF*(3-2*EF); F2=F2&(EF[...,0]>.45); col=col*EF+np.array([233,241,249])*(1-EF)
base=Image.fromarray(np.clip(col,0,255).astype("uint8")); d=ImageDraw.Draw(base); random.seed(7); cnt=0
for yy in range(0,h,8):
    for xx in range((yy//8%2)*5,w,10):
        a=xx+random.uniform(-3,3); b=yy+random.uniform(-3,3); i,j=int(b),int(a)
        if 4<i<h-4 and 4<j<w-4 and F2[i,j] and F2[min(h-1,i+2),j] and random.random()<((.82 if F[i,j] else .62) if H[i,j]<750 else .5 if H[i,j]<880 else .22):
            t=random.uniform(.8,1.25); k=random.randint(-12,12); q=f[i,j,0]
            d.polygon([(a-2.3*t,b+2.2*t),(a+2.3*t,b+2.2*t),(a,b-4*t)],fill=(int(96+40*q)+k,int(143+34*q)+k,int(147+28*q)+k)); d.line([(a-1.0*t,b-1.2*t),(a,b-4*t)],fill=(226,238,240)); cnt+=1
base.save("out/terrain.webp",quality=62,method=6); print("terrain",w,h,"trees",cnt,os.path.getsize("out/terrain.webp")//1024,"KB")
