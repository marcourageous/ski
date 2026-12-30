import json,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
R={}
for g in json.load(open('src/regions.json',encoding='utf-8')):
    for r in g['r']:R.setdefault(r['k'],(r['n'],r['p']))
R.pop('ns');U=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter","https://overpass.private.coffee/api/interpreter"]
q='[out:json][timeout:50];('+''.join(f'way["piste:type"="downhill"](around:4500,{p[0]},{p[1]});way["aerialway"](around:4500,{p[0]},{p[1]});relation["piste:type"="downhill"](around:4500,{p[0]},{p[1]});' for n,p in R.values())+');out tags geom;'
def go(u):
    try:return json.load(urllib.request.urlopen(urllib.request.Request(u,urllib.parse.urlencode({'data':q}).encode(),{"User-Agent":"ski-map/1.0"}),timeout=50))
    except Exception as e:return str(e)[:80]
for u in U:
    j=go(u)
    if isinstance(j,dict):break
    print(u,j)
json.dump(j,open('data/maps/osm.json','w',encoding='utf-8'),ensure_ascii=False)
print(len(j['elements']))
