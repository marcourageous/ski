import json,math,re,sys
sys.stdout.reconfigure(encoding='utf-8')
J=json.load(open('data/maps/osm.json',encoding='utf-8'))['elements'];RP={}
for g in json.load(open('src/regions.json',encoding='utf-8')):
    for r in g['r']:RP.setdefault(r['k'],(r['n'],r['p']))
RP.pop('ns');ND=json.load(open('out/data.json',encoding='utf-8'));LA0,LO0,KX0,KY0=ND['o']
nx=lambda la,lo:((lo-LO0)*KX0,(LA0-la)*KY0);NP=[(r['g'][i],r['g'][i+1]) for r in ND['runs']+ND['lifts'] for i in range(0,len(r['g']),2)]
OKL={'chair_lift':'c','gondola':'g','cable_car':'g','mixed_lift':'g','platter':'t','rope_tow':'t','magic_carpet':'t','t-bar':'t','j-bar':'t','drag_lift':'t'}
EL={k:dict(lift=[],run=[],area=[]) for k in RP}
D=lambda a,b:math.hypot((a[0]-b[0])*111.1,(a[1]-b[1])*111.3*math.cos(math.radians(a[0])))
seen=set()
for e in J:
    t=e.get('tags',{});g=[(p['lat'],p['lon']) for p in (e.get('geometry') or []) if p]
    if len(g)<2 or (e['type'],e['id']) in seen:continue
    seen.add((e['type'],e['id']));c=g[len(g)//2];p=nx(*c)
    if abs(p[0])<5200 and abs(p[1])<6000 and min(math.dist(p,q) for q in NP)<220:continue   # 二世谷四區已經有
    L=t.get('aerialway')
    if L and L not in OKL:continue
    if t.get('disused') or t.get('abandoned') or 'historic' in t:continue
    k=min(RP,key=lambda k:D(RP[k][1],c));d=D(RP[k][1],c)
    if d>4.4:continue
    if L:EL[k]['lift'].append((t,g))
    elif t.get('area')=='yes' or(len(g)>4 and g[0]==g[-1]):EL[k]['area'].append((t,g))
    elif t.get('piste:type')=='downhill' and t.get('piste:difficulty')!='freeride':EL[k]['run'].append((t,g))
# 離纜車和其他雪道超過 1.2 公里的是別的東西
BB={}
for k,v in EL.items():
    if not v['lift'] or not v['run']:continue
    A=[p for t,g in v['lift'] for p in g];v['run']=[x for x in v['run'] if min(D(q,p) for q in x[1][::4] for p in A)<1.6]
    P=A+[p for t,g in v['run'] for p in g];BB[k]=(min(p[0] for p in P)-.0045,min(p[1] for p in P)-.006,max(p[0] for p in P)+.0045,max(p[1] for p in P)+.006)
if __name__=='__main__':
    for k,v in EL.items():
        n={t.get('name') for t,g in v['run'] if t.get('name')};b=BB.get(k);print(k,RP[k][0],'纜車',len(v['lift']),'雪道',len(v['run']),'名稱',len(n),'面',len(v['area']),b and f"{(b[2]-b[0])*111:.1f}x{(b[3]-b[1])*81:.1f}km",sorted(n)[:3])
