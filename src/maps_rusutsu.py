import re,json
exec(open('src/maps_web.py',encoding='utf-8').read().split('pages=')[0])
import sys;sys.stdout.reconfigure(encoding='utf-8')
t=txt(get("https://rusutsu.com/trail-map/"));nk=lambda s:re.sub(r'コース|・|\s|第','',s)
O={}
D=json.load(open('src/maps/ru.json',encoding='utf-8'));names={nk(r['n']):r['n'] for r in D['runs']}
for m in re.finditer(r'距離 ([\d,]+)m 斜度 平均 (\d+)°\s*[/／]\s*最大 (\d+)° レベル (\S+)',t):
    seg=t[max(0,m.start()-420):m.start()];p=seg.rfind('レベル ');seg=seg[p+4:] if p>=0 else seg
    w=re.findall(r'\S+',seg);w=[x for x in w if x not in('初級','中級','上級','最上級','非圧雪','ナイター')]
    w=[x for x in w if re.search('コース|トレイル',x) and len(x)<22][:1] or w
    if w:O[nk(w[0])]=(w[0],int(m[2]),int(m[3]),int(m[1].replace(',','')),m[4])
AL={'イゾラグランド':'イゾラグランド'};hit=0;miss=[]
for r in D['runs']:
    q=nk(r['n']);v=O.get(q) or O.get({'イゾラグランド':'イゾラグラン','イゾラグランド迂回':'イゾラグラン迂回','フーボルコーズ':'フーボル','AcrossB':'アクロスB','イーストヴィヴァルディ':'イーストビバルディ'}.get(q))
    if v:r.update(av=v[1],mx=v[2],len=v[3],of=1,l={'初級':1,'中級':2,'上級':3,'最上級':3}.get(v[4],r['l']));hit+=1
    else:miss.append(r['n'])
json.dump(D,open('src/maps/ru.json','w',encoding='utf-8',newline='\n'),ensure_ascii=False,separators=(',',':'))
print(len(O),'對到',hit,'沒對到',miss,'官方剩',[v[0] for k,v in O.items() if k not in names])
