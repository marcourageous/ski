# 縮放到一半時用的地形磚：maps/t欄-列.webp，每格經度 0.4°、緯度 0.3°（約 33 公里見方），只做雪場 30 公里內的。
# 另外產生 hokkaido.webp（最遠的總覽），並把二世谷地形圖的邊緣改成透明。
# python src/maps_tiles.py；地形來自 AWS Terrain Tiles。雜訊和樹用全圖座標算，磚和磚之間才接得起來
import json,math,os,glob,sys,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
sys.path.insert(0,"src")
from maps_back import dem,tile as raw
LA,LO,LA0,LO1=45.7,139.2,41.2,146.0;DX,DY=.4,.3;KY=111132
LAT=Image.fromarray((np.random.default_rng(3).random((420,460))*255).astype("uint8")) # 約 1.3 公里一格的雜訊
def shade(H,mpp,q,line,la,lo,tree):
    h,w=H.shape;g=lambda v:np.convolve(np.pad(v,2,mode="edge"),[.1,.2,.4,.2,.1],"valid")
    for ax in(0,1,0,1)if tree else(0,1):H=np.apply_along_axis(g,ax,H) # 磚比高程資料細，多抹一次才沒有格子
    gy,gx=np.gradient(H,mpp);NL=np.sqrt((gx*q)**2+(gy*q)**2+1);f=np.clip(((gx*q*.55+gy*q*.55+.63)/NL+.05)/.75,0,1)[...,None]
    box=((lo[0]-LO+.1)/7*460,(LA+.1-la[0])/4.7*420,(lo[1]-LO+.1)/7*460,(LA+.1-la[1])/4.7*420)
    nz=np.asarray(LAT.resize((w,h),Image.BICUBIC,box=box)).astype(float)/255;st=np.sqrt(gx**2+gy**2)
    F=((nz>.3)|(st>.16))&(H<line+nz*160)&(H>4)&(st>.02);m=np.asarray(Image.fromarray((F*255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.4))).astype(float)[...,None]/255
    col=np.array([176,202,231])*(1-f)+np.array([253,254,255])*f
    col=col*(1-m*.8)+(np.array([128,170,176])*(1-f)+np.array([196,220,221])*f)*m*.8;col=np.where((H<1.5)[...,None],np.array([171,205,226]),col)
    im=Image.fromarray(np.clip(col,0,255).astype("uint8"))
    if tree:
        d=ImageDraw.Draw(im);R=random.Random(f"{la[0]:.3f},{lo[0]:.3f}")
        for y in range(3,h-3,6):
            for x in range(3,w-3,6):
                if F[y,x] and R.random()<.35:u=f[y,x,0];a=x+R.uniform(-2,2);b=y+R.uniform(-2,2);d.polygon([(a-1.5,b+1.5),(a+1.5,b+1.5),(a,b-2.5)],fill=(int(104+40*u),int(149+34*u),int(153+28*u)))
    return im
def tile(c,r,N=1280,M=48):
    n=N+2*M;la1=LA-r*DY;lo0=LO+c*DX;py,px=DY/N,DX/N;la=(la1+M*py,la1-DY-M*py);lo=(lo0-M*px,lo0+DX+M*px)
    X,Y=np.meshgrid(lo[0]+(np.arange(n)+.5)*px,la[0]-(np.arange(n)+.5)*py);el=dem(la[1]-.02,lo[0]-.02,la[0]+.02,lo[1]+.02,11);H=el(Y,X)
    if H[M:-M,M:-M].max()<1.5:return 0
    p=f"src/maps/t{c}-{r}.webp";shade(H,DY*KY/N,2.1,1100,la,lo,1).crop((M,M,M+N,M+N)).save(p,quality=26,method=6);return os.path.getsize(p)
def hokkaido(W=2000):
    KX=111320*math.cos(math.radians(43.4));mpp=(LO1-LO)*KX/W;H=int((LA-LA0)*KY/mpp);X,Y=np.meshgrid(LO+(np.arange(W)+.5)/W*(LO1-LO),LA-(np.arange(H)+.5)/H*(LA-LA0));p="src/maps/hokkaido.webp"
    shade(dem(LA0,LO,LA,LO1,9)(Y,X),mpp,6,1000,(LA,LA0),(LO,LO1),0).save(p,quality=45,method=6);return os.path.getsize(p)
def fade():  # 二世谷：原本邊緣 300 公尺淡成底色，還原後改成 900 公尺的透明漸層
    p="out/terrain.webp";im=Image.open(p)
    if im.mode=="RGBA":return "已經是透明邊"
    b=json.load(open("out/data.json",encoding="utf8"))["b"];a=np.asarray(im.convert("RGB")).astype(float);h,w=a.shape[:2];m=(b[2]-b[0])/w
    e=np.minimum(np.minimum(np.arange(w)[None,:],np.arange(w)[::-1][None,:]),np.minimum(np.arange(h)[:,None],np.arange(h)[::-1][:,None]))*m
    E=np.clip(e/300,0,1)[...,None];E=E*E*(3-2*E);c=np.clip((a-np.array([233,241,249])*(1-E))/np.maximum(E,.25),0,255);t=np.clip((e-90)/810,0,1);t=(t*t*(3-2*t))[...,None]*255
    Image.fromarray(np.concatenate([c,t],2).astype("uint8"),"RGBA").save(p,quality=62,method=6);return os.path.getsize(p)
if __name__=="__main__":
    from concurrent.futures import ProcessPoolExecutor,ThreadPoolExecutor
    P={tuple(r["p"]) for g in json.load(open("src/regions.json",encoding="utf8")) for r in g["r"]};S=set()
    for la,lo in P:
        dy=30/111.1;dx=30/(111.3*math.cos(math.radians(la)))
        for c in range(int((lo-dx-LO)/DX),int((lo+dx-LO)/DX)+1):
            for r in range(int((LA-la-dy)/DY),int((LA-la+dy)/DY)+1):S.add((c,r))
    for f in glob.glob("src/maps/t*-*.webp"):os.remove(f)
    print("磚",len(S),flush=True);S=sorted(S);tot=0;keep=[]
    Z=2**11;T=set() # 先抓齊地形原始檔，平行產生時才不會搶同一個檔
    for c,r in S:
        la1,lo0=LA-r*DY+.06,LO+c*DX-.07;fy=lambda la:int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*Z)
        T|={(11,x,y) for x in range(int((lo0+180)/360*Z),int((lo0+DX+.14+180)/360*Z)+1) for y in range(fy(la1),fy(la1-DY-.12)+1)}
    with ThreadPoolExecutor(12) as e:list(e.map(raw,sorted(T)))
    with ProcessPoolExecutor(6) as e:
        for k,z in zip(S,e.map(tile,*zip(*S))):
            if z:keep.append(f"{k[0]}-{k[1]}");tot+=z
    json.dump(keep,open("src/maps_tiles.json","w",newline="\n"));print("做了",len(keep),"KB",tot//1024,"總覽 KB",hokkaido()//1024,"二世谷",fade())
