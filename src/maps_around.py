# 各雪場周邊：道路、建築、停車場、餐廳、廁所、公車站（OpenStreetMap / ODbL）。python src/maps_around.py → data/maps/around/xx.json；抓過的不重抓
import json,os,math,glob,time,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
U=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter","https://overpass.private.coffee/api/interpreter"]
os.makedirs("data/maps/around",exist_ok=True)
def half(m):b=m["b"];return max(4500,2.4*max(b[2]-b[0],b[3]-b[1]))
def job(a):
    i,f=a;m=json.load(open(f,encoding="utf8"));k=m["k"];p=f"data/maps/around/{k}.json"
    if os.path.exists(p):return k,"有了"
    la,lo,KX,KY=m["o"];b=m["b"];cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2;h=half(m);LL=lambda x,y:(la-y/KY,lo+x/KX)
    s,w=LL(cx-h,cy+h);n,e=LL(cx+h,cy-h);bb=f"({s:.5f},{w:.5f},{n:.5f},{e:.5f})";s2,w2=LL(b[0]-300,b[3]+300);n2,e2=LL(b[2]+300,b[1]-300);b2=f"({s2:.5f},{w2:.5f},{n2:.5f},{e2:.5f})"
    B=[LL(l["g"][0],l["g"][1]) for l in m["lifts"]];ar=lambda r:"".join(f"(around:{r},{','.join(f'{x:.5f},{y:.5f}' for x,y in [q])})" for q in [B[0]])
    near=lambda sel,r:"".join(f"{sel}(around:{r},{x:.5f},{y:.5f});" for x,y in B)
    q=f'[out:json][timeout:60];(way[highway~"^(motorway|trunk|primary|secondary|tertiary)$"]{bb};way[highway~"^(unclassified|residential|service)$"]{b2};{near("way[building]",450)}{near("nwr[amenity~\"^(parking|restaurant|cafe|fast_food|toilets|bus_station|clinic|hospital)$\"]",900)}{near("nwr[tourism~\"^(hotel|guest_house|information|viewpoint)$\"]",900)}{near("nwr[shop~\"^(ski|sports|rental|convenience|gift)$\"]",900)}{near("node[highway=bus_stop]",900)}node[railway=station]{bb};);out tags geom;'
    for t in range(4):
        u=U[(i+t)%3]
        try:
            j=json.load(urllib.request.urlopen(urllib.request.Request(u,urllib.parse.urlencode({"data":q}).encode(),{"User-Agent":"ski-map/1.0"}),timeout=75))
            if j.get("remark"):raise Exception(j["remark"][:60])
            json.dump(j,open(p,"w",encoding="utf8"),ensure_ascii=False);return k,len(j["elements"])
        except Exception as x:er=str(x)[:70];time.sleep(3)
    return k,"ERR "+er
if __name__=="__main__":
    with ThreadPoolExecutor(3) as x:
        for r in x.map(job,enumerate(sorted(glob.glob("src/maps/*.json")))):print(*r,flush=True)
