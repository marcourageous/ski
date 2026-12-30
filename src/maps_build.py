import os,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
exec(open('src/maps_pick.py',encoding='utf-8').read().split("if __name__")[0])
Z=13;n=2**Z;SK={'kd','nv'}
def simp(g,tol):
    if len(g)<3:return g
    a,b=g[0],g[-1];L=math.dist(a,b) or 1e-9;d=[abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L if a!=b else math.dist(a,p) for p in g[1:-1]];m=max(d)
    if m<tol:return[a,b]
    i=d.index(m)+1;return simp(g[:i+1],tol)[:-1]+simp(g[i:],tol)
DL={'novice':1,'easy':1,'intermediate':2,'advanced':3,'expert':3};S={}
for k,(la0,lo0,la1,lo1) in BB.items():
    if k in SK:continue
    o=(round((la0+la1)/2,5),round((lo0+lo1)/2,5));KX=111320*math.cos(math.radians(o[0]));KY=111132;XY=lambda p:((p[1]-o[1])*KX,(o[0]-p[0])*KY)
    x0,y0=XY((la1,lo0));x1,y1=XY((la0,lo1))
    fx=lambda lo:int((lo+180)/360*n);fy=lambda la:int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n);X0,X1,Y0,Y1=fx(lo0),fx(lo1),fy(la1),fy(la0)
    big=np.zeros((256*(Y1-Y0+1),256*(X1-X0+1)))
    for x in range(X0,X1+1):
        for y in range(Y0,Y1+1):
            a=np.asarray(Image.open(f'data/maps/dem/{x}_{y}.png').convert('RGB')).astype(float);big[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    def elev(x,y):
        lo=o[1]+np.asarray(x,float)/KX;la=o[0]-np.asarray(y,float)/KY;u=(lo+180)/360*n*256-X0*256-.5;v=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n*256-Y0*256-.5
        u0=np.clip(np.floor(u).astype(int),0,big.shape[1]-2);v0=np.clip(np.floor(v).astype(int),0,big.shape[0]-2);a=u-u0;b=v-v0
        return big[v0,u0]*(1-a)*(1-b)+big[v0,u0+1]*a*(1-b)+big[v0+1,u0]*(1-a)*b+big[v0+1,u0+1]*a*b
    el=lambda p:float(elev(*p));PL=lambda g:sum(math.dist(a,b) for a,b in zip(g,g[1:]))
    lifts=[]
    for t,g in EL[k]['lift']:
        g=[XY(p) for p in g]
        if el(g[0])>el(g[-1]):g=g[::-1]
        if PL(g)<60:continue
        nm=t.get('name') or '';en=t.get('name:en') or '';lifts.append(dict(n=nm,e=en if en!=nm else '',t=OKL[t['aerialway']],len=round(PL(g)/10)*10,z=[round(el(g[0])),round(el(g[-1]))],g=[round(c) for p in simp(g,8) for c in p]))
    R=[]
    for t,g in EL[k]['run']:
        g=[XY(p) for p in g]
        if el(g[-1])>el(g[0])+4:g=g[::-1]
        nm=t.get('name') or t.get('name:en') or '';en=t.get('name:en') or '';R.append([nm,en if en!=nm else '',DL.get(t.get('piste:difficulty'),0),g])
    ch=1
    while ch:  # 同名、頭尾相接的線併成一條
        ch=0
        for i in range(len(R)):
            for j in range(len(R)):
                if i!=j and R[i][0] and R[i][0]==R[j][0] and math.dist(R[i][3][-1],R[j][3][0])<45 and el(R[j][3][0])<=el(R[i][3][-1])+6:
                    R[i][3]=R[i][3]+R[j][3];R[i][2]=max(R[i][2],R[j][2]);R[i][1]=R[i][1] or R[j][1];del R[j];ch=1;break
            if ch:break
    runs=[]
    for nm,en,lv,g in R:
        L=PL(g)
        if L<80:continue
        c=[0]
        for a,b in zip(g,g[1:]):c.append(c[-1]+math.dist(a,b))
        s=np.arange(0,L+.01,10);xs=np.interp(s,c,[p[0] for p in g]);ys=np.interp(s,c,[p[1] for p in g]);z=elev(xs,ys);zz=np.convolve(np.pad(z,2,mode='edge'),np.ones(5)/5,'valid')
        an=lambda h,w:max(0,math.degrees(math.atan2(h,w)));w=min(10,len(zz)-1);sl=[an(zz[i]-zz[i+w],w*10) for i in range(len(zz)-w)];av=an(zz[0]-zz[-1],L)
        best=0;bd=0;i=0  # 練平花的一段：100 公尺坡度在 8–13 度之間的最長連續段
        while w==10 and i<len(sl):
            if 8<sl[i]<=13:
                j=i
                while j+1<len(sl) and 8<sl[j+1]<=13:j+=1
                ln=(j-i)*10+80;d=an(zz[i+1]-zz[min(j+9,len(zz)-1)],ln)
                if ln>best and d>8:best,bd=ln,d
                i=j
            i+=1
        r=dict(n=nm,e=en,l=lv,av=round(av),mx=max(round(max(sl)),round(av)),len=round(L/10)*10,z=[round(float(z[0])),round(float(z[-1]))],g=[round(v) for p in simp(g,4) for v in p])
        if best>=200:r['ps']=[int(min(best,L)),round(bd)]
        runs.append(r)
    runs.sort(key=lambda r:(not r['n'],-r['len']))
    json.dump(dict(k=k,o=[*o,round(KX,2),KY],b=[round(v) for v in(x0,y0,x1,y1)],lifts=lifts,runs=runs),open(f'src/maps/{k}.json','w',encoding='utf-8',newline='\n'),ensure_ascii=False,separators=(',',':'))
    MPP=max(4.5,(x1-x0)/1100,(y1-y0)/1100);W=int((x1-x0)/MPP);H_=int((y1-y0)/MPP);X,Y=np.meshgrid(x0+(np.arange(W)+.5)*MPP,y0+(np.arange(H_)+.5)*MPP);H=elev(X,Y);kk=np.exp(-np.arange(-6,7)**2/9.);kk/=kk.sum()
    for ax in(0,1):H=np.apply_along_axis(lambda v:np.convolve(np.pad(v,6,mode='edge'),kk,'valid'),ax,H)
    gy,gx=np.gradient(H,MPP);q=1.7;NL=np.sqrt((gx*q)**2+(gy*q)**2+1);f=np.clip(((gx*q*.55+gy*q*.55+.63)/NL+.05)/.75,0,1)[...,None]
    col=np.array([176,202,231])*(1-f)+np.array([253,254,255])*f;px=lambda g:[((p[0]-x0)/MPP,(p[1]-y0)/MPP) for p in g]
    cu=Image.new('L',(W,H_),0);d=ImageDraw.Draw(cu)
    for t,g in EL[k]['area']:d.polygon(px([XY(p) for p in g]),fill=255)
    for *_,g in R:d.line(px(g),fill=255,width=max(3,int(34/MPP)),joint='curve')
    for t,g in EL[k]['lift']:d.line(px([XY(p) for p in g]),fill=255,width=max(2,int(20/MPP)))
    rng=np.random.default_rng(3);nz=np.asarray(Image.fromarray((rng.random((H_//50+2,W//50+2))*255).astype('uint8')).resize((W,H_),Image.BICUBIC)).astype(float)/255
    F=(nz>.2)&~(np.asarray(cu)>0)&(H<1100+nz*160)&(H>4);m=np.asarray(Image.fromarray((F*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))).astype(float)[...,None]/255
    col=col*(1-m*.8)+(np.array([128,170,176])*(1-f)+np.array([196,220,221])*f)*m*.8;col=np.where((H<1.5)[...,None],np.array([171,205,226]),col)
    ed=np.minimum(np.minimum(np.arange(W)[None,:],np.arange(W)[::-1][None,:]),np.minimum(np.arange(H_)[:,None],np.arange(H_)[::-1][:,None]))*MPP;EF=np.clip(ed/300,0,1)[...,None];EF=EF*EF*(3-2*EF);col=col*EF+np.array([233,241,249])*(1-EF)
    im=Image.fromarray(np.clip(col,0,255).astype('uint8'));d=ImageDraw.Draw(im);random.seed(7)
    for yy in range(0,H_,8):
        for xx in range((yy//8%2)*5,W,10):
            a=xx+random.uniform(-3,3);b=yy+random.uniform(-3,3);i,j=int(b),int(a)
            if 4<i<H_-4 and 4<j<W-4 and F[i,j] and EF[i,j,0]>.45 and random.random()<.6:
                t=random.uniform(.8,1.2);h=random.randint(-12,12);u=f[i,j,0];d.polygon([(a-2.3*t,b+2.2*t),(a+2.3*t,b+2.2*t),(a,b-4*t)],fill=(int(96+40*u)+h,int(143+34*u)+h,int(147+28*u)+h));d.line([(a-t,b-1.2*t),(a,b-4*t)],fill=(226,238,240))
    im.save(f'src/maps/{k}.webp',quality=50,method=6);S[k]=(len(lifts),len(runs),sum(bool(r['n']) for r in runs),sum('ps' in r for r in runs),os.path.getsize(f'src/maps/{k}.webp')//1024,os.path.getsize(f'src/maps/{k}.json')//1024)
for k,v in S.items():print(RP[k][0],'纜車 %d 雪道 %d 有名 %d 平花坡度 %d 圖 %dK 資料 %dK'%v)
print(sum(v[4]+v[5] for v in S.values()),'KB')
for r in json.load(open('src/maps/ru.json',encoding='utf-8'))['runs'][:8]:print(r['n'],r['e'],r['l'],r['av'],r['mx'],r['len'],r.get('ps'))
