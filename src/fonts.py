# 手寫看板的字型：每種語言只留看板用到的字，存成 src/fonts/xx.json（base64 woff2）。改了看板的字才要重跑
# pip install fonttools brotli；python src/fonts.py <放原始字型的資料夾>。原始字型都在 https://github.com/google/fonts/tree/main/ofl ，授權 OFL 1.1，見 src/fonts/OFL.txt
import base64,io,json,os,re,subprocess,sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from opencc import OpenCC
from i18n_common import R,extract
SRC=sys.argv[1];Y,X="YuseiMagic-Regular.ttf","LXGWMarkerGothic-Regular.ttf"
F={"ko":["Gaegu-Bold.ttf",Y],"th":["Itim-Regular.ttf"],"hi":["Kalam-Bold.ttf"],"ar":["PlaypenSansArabic_wght.ttf"],"ru":[X],"uk":[X],"vi":["Itim-Regular.ttf"]}
used=extract(re.sub(r"/\*HAND\*/","",R("src/hand.js")))[1];S={x["id"]:x for x in json.loads(R("src/i18n/source.json"))}
note={i for i,z in used.items() if len(z)>30 or z in("看地圖","去哪滑","改我的地點","＋ 我的地址","你在雪場上，先開地圖")}
ids=[i for i in used if i not in note]+[i for i,x in S.items() if x["zh"] in("比羅夫","花園","安努普利","Village","Kiroro","盤溪","Mt. Racey 夕張","Sahoro","留壽都","札幌國際","手稻","Onze","藻岩山","富良野","Tomamu","神居","旭岳","黑岳","函館七飯","準備中","停駛")]
zh=OpenCC("tw2sp");LS=["zh-Hant","zh-Hans","en"]+sorted(f[:-5] for f in os.listdir("src/i18n") if re.fullmatch(r"[a-z]{2}\.json",f))
js="""const o={};for(const l of %s){const s=new Set();for(let m=0;m<12;m++)for(let d=1;d<29;d++){const t=new Date(Date.UTC(2027,m,d,3)),k=l=="ar"?"ar-u-nu-latn":l;for(const f of[{month:"short",day:"numeric"},{weekday:"short"}])for(const c of new Intl.DateTimeFormat(k,{timeZone:"Asia/Tokyo",...f}).format(t))s.add(c)}o[l]=[...s].join("")}console.log(JSON.stringify(o))"""%json.dumps(LS)
date=json.loads(subprocess.run(["node","-e",js],capture_output=True,check=True,encoding="utf8").stdout)
os.makedirs("src/fonts",exist_ok=True);left={}
for l in LS:
    d={} if l in("zh-Hant","zh-Hans","en") else json.loads(R(f"src/i18n/{l}.json"))
    tx=[S[i]["zh"] if l=="zh-Hant" else zh.convert(S[i]["zh"]) if l=="zh-Hans" else S[i]["en"] if l=="en" else d.get(i,S[i]["en"]) for i in ids]
    need={c for c in "".join(tx)+date[l]+"ウエストMt.イーストイゾラ"*(l=="ja")+"0123456789:.,+-−–°C%/!?()abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ " if c.isprintable()};all_=set(need);out=[]
    for f in F.get(l,[Y,X]):
        t=TTFont(os.path.join(SRC,f));cs={c for c in need if ord(c) in t.getBestCmap()};need-=cs
        if not cs-{" "}:continue
        if "fvar" in t:t=instancer.instantiateVariableFont(t,{"wght":600})
        o=subset.Options();o.flavor="woff2";o.hinting=False;o.name_IDs=[0,13,14]
        s=subset.Subsetter(o);s.populate(text="".join(cs));s.subset(t);b=io.BytesIO();t.flavor="woff2";t.save(b);out.append(base64.b64encode(b.getvalue()).decode())
    left[l]="".join(sorted(need));json.dump(dict(c="".join(sorted(all_-need)),f=out),open(f"src/fonts/{l}.json","w",encoding="utf8",newline="\n"),ensure_ascii=False,indent=0);print(l,[len(x)*3//4096 for x in out],"KB","缺 "+left[l] if left[l].strip() else "")
