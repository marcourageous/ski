# 各雪場範圍的地形磚（AWS Terrain Tiles z13），並行下載
import json,math,os,urllib.request
from concurrent.futures import ThreadPoolExecutor
exec(open('src/maps_pick.py',encoding='utf-8').read())
T=set();Z=13;n=2**Z
for k,b in BB.items():
    f=lambda la,lo:(int((lo+180)/360*n),int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n))
    a,c=f(b[2],b[1]),f(b[0],b[3])
    for x in range(a[0]-0,c[0]+1):
        for y in range(a[1],c[1]+1):T.add((x,y))
os.makedirs('data/maps/dem',exist_ok=True)
def g(t):
    p=f'data/maps/dem/{t[0]}_{t[1]}.png'
    if os.path.exists(p):return 0
    for _ in range(3):
        try:
            d=urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{t[0]}/{t[1]}.png',timeout=20).read();open(p,'wb').write(d);return 1
        except Exception as e:x=e
    print(t,x);return -1
with ThreadPoolExecutor(12) as e:r=list(e.map(g,T))
print('磚',len(T),'失敗',r.count(-1))
