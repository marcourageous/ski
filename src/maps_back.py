# 各雪場地圖的外圍：大範圍地形底圖 maps/xxb.webp，道路、建築、設施加進 maps/xx.json（rd、bd、po、B）；內圖邊緣改成透明。
# 先跑 maps_around.py。python src/maps_back.py [代號…]；另外產生 hokkaido.webp（地區地圖的底圖）
import json,math,os,glob,sys,random,urllib.request
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from concurrent.futures import ThreadPoolExecutor
from maps_around import half
D="data/maps/dem2";os.makedirs(D,exist_ok=True)
def tile(t):
    z,x,y=t;p=f"{D}/{z}_{x}_{y}.png"
    if not os.path.exists(p):
        for _ in range(3):
            try:d=urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",timeout=20).read();open(p,"wb").write(d);break
            except Exception as e:er=e
        else:raise er
    a=np.asarray(Image.open(p).convert("RGB")).astype(float);return a[...,0]*256+a[...,1]+a[...,2]/256-32768
def dem(la0,lo0,la1,lo1,z):
    n=2**z;fx=lambda lo:(lo+180)/360*n;fy=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
    X0,X1,Y0,Y1=int(fx(lo0)),int(fx(lo1)),int(fy(la1)),int(fy(la0));T=[(z,x,y) for y in range(Y0,Y1+1) for x in range(X0,X1+1)]
    with ThreadPoolExecutor(12) as e:A=list(e.map(tile,T))
    W=X1-X0+1;big=np.vstack([np.hstack(A[r*W:(r+1)*W]) for r in range(Y1-Y0+1)])
    def el(la,lo):
        u=np.clip((lo+180)/360*n*256-X0*256-.5,0,big.shape[1]-1.01);v=np.clip((1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n*256-Y0*256-.5,0,big.shape[0]-1.01);i=v.astype(int);j=u.astype(int);a=u-j;b=v-i
        return big[i,j]*(1-a)*(1-b)+big[i,j+1]*a*(1-b)+big[i+1,j]*(1-a)*b+big[i+1,j+1]*a*b
    return el
def paint(H,mpp,q,line,seed=3,tree=1):
    h,w=H.shape;g=lambda v:np.convolve(np.pad(v,2,mode="edge"),[.1,.2,.4,.2,.1],"valid")
    for ax in(0,1):H=np.apply_along_axis(g,ax,H)
    gy,gx=np.gradient(H,mpp);NL=np.sqrt((gx*q)**2+(gy*q)**2+1);f=np.clip(((gx*q*.55+gy*q*.55+.63)/NL+.05)/.75,0,1)[...,None]
    col=np.array([176,202,231])*(1-f)+np.array([253,254,255])*f;rng=np.random.default_rng(seed);nz=np.asarray(Image.fromarray((rng.random((h//22+2,w//22+2))*255).astype("uint8")).resize((w,h),Image.BICUBIC)).astype(float)/255
    st=np.sqrt(gx**2+gy**2);F=((nz>.3)|(st>.16))&(H<line+nz*160)&(H>4)&(st>.02);m=np.asarray(Image.fromarray((F*255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.4))).astype(float)[...,None]/255
    col=col*(1-m*.8)+(np.array([128,170,176])*(1-f)+np.array([196,220,221])*f)*m*.8;col=np.where((H<1.5)[...,None],np.array([171,205,226]),col);im=Image.fromarray(np.clip(col,0,255).astype("uint8"))
    if tree:
        d=ImageDraw.Draw(im);random.seed(7)
        for y in range(3,h-3,6):
            for x in range(3,w-3,6):
                if F[y,x] and random.random()<.35:u=f[y,x,0];a=x+random.uniform(-2,2);b=y+random.uniform(-2,2);d.polygon([(a-1.5,b+1.5),(a+1.5,b+1.5),(a,b-2.5)],fill=(int(104+40*u),int(149+34*u),int(153+28*u)))
    return im
def simp(g,tol):
    if len(g)<3:return g
    a,b=g[0],g[-1];L=math.dist(a,b);d=[abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L if L>1e-6 else math.dist(a,p) for p in g[1:-1]];m=max(d)
    if m<tol:return [a,b]
    i=d.index(m)+1;return simp(g[:i+1],tol)[:-1]+simp(g[i:],tol)
NAT={5,12,36,37,38,39,40,44,*range(227,245),*range(272,280),*range(333,339),391,392,393,450,451,452,453}
def ref(r):  # * 開頭是國道（藍牌），其他綠牌
    r=(r or "").split(";")[0].strip()[:6];return "*"+r if r.isdigit() and int(r) in NAT else r
def fl(g):  # 第一點是絕對座標，後面都是跟前一點的差，檔案小很多
    o=[];a=b=0
    for x,y in g:x,y=round(x),round(y);o+=[x-a,y-b];a,b=x,y
    return o
AM={"parking":"park","restaurant":"food","fast_food":"food","cafe":"cafe","toilets":"wc","bus_station":"bus","clinic":"aid","hospital":"aid","hotel":"stay","guest_house":"stay","information":"info","viewpoint":"view","ski":"rent","sports":"rent","rental":"rent","convenience":"shop","gift":"shop"}
OR=["park","wc","food","cafe","rent","info","aid","bus","rail","stay","shop","view"];CAP=dict(park=14,food=14,cafe=8,wc=10,stay=12,bus=6,shop=6,rent=6,info=5,rail=6,aid=4,view=4)
def around(m,k):
    la,lo,KX,KY=m["o"];XY=lambda p:((p["lon"]-lo)*KX,(la-p["lat"])*KY);b=m["b"];rd=[];bd=[];po=[];B=[l["g"][:2] for l in m["lifts"]]
    for e in json.load(open(f"data/maps/around/{k}.json",encoding="utf8"))["elements"]:
        t=e.get("tags",{});hw=t.get("highway")
        G=[XY(p) for p in e.get("geometry",[]) if p];ty=AM.get(t.get("amenity")) or AM.get(t.get("tourism")) or AM.get(t.get("shop")) or ("bus" if hw=="bus_stop" else "rail" if t.get("railway")=="station" else None)
        if e["type"]=="relation":G=[XY(p) for w in e.get("members",[]) if w.get("role")=="outer" for p in w.get("geometry",[]) if p]
        if hw and hw!="bus_stop" and len(G)>1:
            if t.get("service") in("parking_aisle","driveway","drive-through") or t.get("access") in("private","no") or t.get("tunnel")=="yes" and hw=="service":continue
            c=0 if hw in("motorway","trunk","primary") else 1 if hw in("secondary","tertiary") else 2;L=sum(math.dist(p,q) for p,q in zip(G,G[1:]))
            if c==2 and (L<60 or min(math.dist(p,q) for p in G[::2]+[G[-1]] for l in m["lifts"] for q in(l["g"][:2],l["g"][-2:]))>1100):continue
            rd.append([c,ref(t.get("ref")) if c<2 else "",fl(simp(G,[20,24,8][c]))]);continue
        if ty:
            if t.get("access") in("private","no","permit"):continue
            p=XY(e) if "lat" in e else (sum(q[0] for q in G)/len(G),sum(q[1] for q in G)/len(G)) if G else None
            if p:
                n=(t.get("name:ja") or t.get("name") or "")[:40];en=(t.get("name:en") or "")[:50];po.append([ty,n,en if en!=n else "",round(p[0]),round(p[1]),int(t["capacity"]) if t.get("capacity","").isdigit() else 0])
        if t.get("building") and len(G)>3:
            a=abs(sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(G,G[1:])))/2
            if a>60:bd.append((a,fl(simp(G[:-1] if G[0]==G[-1] else G,3))))
    bd=[g for a,g in sorted(bd,key=lambda x:-x[0])[:160] if len(g)>=6];dn=lambda p:min(math.dist(p[3:5],q) for q in B);o=[]
    # 停車場：沒名字又很小的不要；同類同名、靠太近的只留一個；離纜車近的優先
    for p in sorted(po,key=lambda p:(OR.index(p[0]),not p[1],dn(p))):
        if sum(q[0]==p[0] for q in o)>=CAP[p[0]] or any(q[0]==p[0] and (math.dist(q[3:5],p[3:5])<45 or p[1] and q[1]==p[1] and math.dist(q[3:5],p[3:5])<250) for q in o):continue
        if not p[1] and p[0] not in("park","wc","bus"):continue
        o.append(p)
    return rd,bd,o
def one(k):
    f=f"src/maps/{k}.json";m=json.load(open(f,encoding="utf8"));la,lo,KX,KY=m["o"];b=m["b"];h=half(m);cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2;x0,y0,x1,y1=cx-h,cy-h,cx+h,cy+h
    N=512;mpp=2*h/N;el=dem(la-y1/KY,lo+x0/KX,la-y0/KY,lo+x1/KX,12 if mpp<30 else 11);X,Y=np.meshgrid(x0+(np.arange(N)+.5)*mpp,y0+(np.arange(N)+.5)*mpp)
    paint(el(la-Y/KY,lo+X/KX),mpp,2.1,1100).save(f"src/maps/{k}b.webp",quality=30,method=6)
    # 內圖：原本邊緣 300 公尺淡成底色，還原後改用透明度
    im=Image.open(f"src/maps/{k}.webp")
    if im.mode!="RGBA":
        a=np.asarray(im.convert("RGB")).astype(float);H_,W=a.shape[:2];M=(b[2]-b[0])/W;ed=np.minimum(np.minimum(np.arange(W)[None,:],np.arange(W)[::-1][None,:]),np.minimum(np.arange(H_)[:,None],np.arange(H_)[::-1][:,None]))*M
        E=np.clip(ed/300,0,1)[...,None];E=E*E*(3-2*E);c=np.clip((a-np.array([233,241,249])*(1-E))/np.maximum(E,.2),0,255);al=np.clip((E-.2)/.7,0,1)*255
        Image.fromarray(np.concatenate([c,al],2).astype("uint8"),"RGBA").save(f"src/maps/{k}.webp",quality=50,method=6)
    m["B"]=[round(v) for v in(x0,y0,x1,y1)];m["rd"],m["bd"],m["po"]=around(m,k);json.dump(m,open(f,"w",encoding="utf8",newline="\n"),ensure_ascii=False,separators=(",",":"))
    from collections import Counter
    return k,"路",len(m["rd"]),"屋",len(m["bd"]),dict(Counter(p[0] for p in m["po"])),"KB",[os.path.getsize(p)//1024 for p in(f,f"src/maps/{k}.webp",f"src/maps/{k}b.webp")]
def hokkaido():
    la0,la1,lo0,lo1=41.2,45.7,139.2,146.0;W=1000;KX=111320*math.cos(math.radians(43.4));mpp=(lo1-lo0)*KX/W;H=int((la1-la0)*111132/mpp);el=dem(la0,lo0,la1,lo1,8);X,Y=np.meshgrid(lo0+(np.arange(W)+.5)/W*(lo1-lo0),la1-(np.arange(H)+.5)/H*(la1-la0))
    paint(el(Y,X),mpp,9,900,tree=0).save("src/maps/hokkaido.webp",quality=50,method=6);return "hokkaido",W,H,os.path.getsize("src/maps/hokkaido.webp")//1024
if __name__=="__main__":
    K=sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob("src/maps/*.json"))
    if not sys.argv[1:] or "hokkaido" in K:print(*hokkaido())
    for k in K:
        if k!="hokkaido" and os.path.exists(f"data/maps/around/{k}.json"):print(*one(k),flush=True)
        elif k!="hokkaido":print(k,"缺周邊資料")
