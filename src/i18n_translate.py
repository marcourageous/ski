# 用自己家的模型翻譯 src/i18n/source.json。python src/i18n_translate.py <秒數上限> <語言…>；可中斷，做過的不重做
import json,re,sys,time,os,urllib.request
URL=os.environ["LLM_URL"]  # OpenAI 相容的 /v1/chat/completions
L=dict(ja="Japanese",ko="Korean",th="Thai",vi="Vietnamese",id="Indonesian",ms="Malay",hi="Hindi",fr="French",de="German",es="Spanish",pt="Brazilian Portuguese",it="Italian",nl="Dutch",sv="Swedish",fi="Finnish",pl="Polish",cs="Czech",ru="Russian",uk="Ukrainian",tr="Turkish",ar="Arabic")
NL={"ja","ko","th","hi","ru","uk","ar"}
SRC=json.load(open("src/i18n/source.json",encoding="utf8"));T0=time.time();LIM=float(sys.argv[1])
P=lambda s:sorted(re.findall(r"\{\d+\}|</?(?:b|small|strong)>|<br>",s))
CJ=re.compile("[\u4e00-\u9fff]")
from i18n_terms import GL,foreign,left
def ok(x,s,l):
    if not s or P(s)!=P(x["en"]):return False
    if foreign(s,l) or x["t"]!="name" and left(s,l):return False
    if l!="ja" and CJ.search(s.replace("札幌市中央区南3条西4丁目12","")):return False
    if x["id"]=="j2vvy0" and "札幌市中央区南3条西4丁目12" not in s:return False
    if l!="ja" and re.search("[\u3040-\u30ff]",s):return False
    if len(s)>max(40,len(x["en"])*2.4) or "|" in s:return False
    n=lambda t:sorted(re.findall(r"\d{3,}",re.sub(r"\{\d+\}","",t)))
    if x["t"]!="name" and l not in("hi","ar") and len(n(x["en"]))!=len(n(s)) and not re.search(r"\d[.,\u00a0\u202f ]\d{3}",s):return False
    return True
def ask(sys_,user,mt):
    b=dict(model="qwen4-35b-a3b-balanced",messages=[dict(role="system",content=sys_),dict(role="user",content=user)],temperature=.2,max_tokens=mt,chat_template_kwargs=dict(enable_thinking=False))
    r=urllib.request.Request(URL,json.dumps(b).encode(),{"Content-Type":"application/json"});return json.load(urllib.request.urlopen(r,timeout=180))["choices"][0]["message"]["content"]
def lines(t):return {int(a):b.strip().replace("⏎","\n") for a,b in re.findall(r"(?m)^\s*(\d+)\|(.*)$",t)}
PL="Hirafu,Hanazono,Annupuri,Niseko,Village,Sapporo,Otaru,Furano,Asahikawa,Hakodate,Tomamu,Rusutsu,Kiroro,Mt. Yotei".split(",")
for l in sys.argv[2:]:
    fn=f"src/i18n/{l}.json";o=json.load(open(fn,encoding="utf8")) if os.path.exists(fn) else {}
    for x in SRC:  # 規則變嚴後，不合格的舊翻譯重做
        if x["id"] in o and not ok(x,o[x["id"]],l):del o[x["id"]]
    save=lambda:json.dump(o,open(fn,"w",encoding="utf8",newline="\n"),ensure_ascii=False,indent=0)
    if l in NL and "_pl" not in o:
        g=lines(ask(f"You localise Japanese place names into {L[l]}. Output only lines 'number|name in {L[l]} script'.","\n".join(f"{i}|{p}" for i,p in enumerate(PL)),500));o["_pl"]={p:g[i] for i,p in enumerate(PL) if i in g};save()
    gl="; ".join(f"{a}={b}" for a,b in o.get("_pl",{}).items())
    S=f"""You are a professional localiser of ski-resort apps. Translate from English to {L[l]} for a mobile map app used by skiers and snowboarders in Japan. The Chinese original is given for meaning.
Rules: output only lines 'number|translation', one per input, same numbers. Keep {{0}} {{1}} placeholders, <b> </b> <small> </small> <strong> </strong> <br> tags, ⏎ and all numbers exactly; you may reorder placeholders. Keep leading punctuation such as '·', ',' or '('. Short, natural, friendly, polite UI wording; no added words. Never output Chinese characters{'' if l!='ja' else ' that are not normal Japanese'}.
Terms: lift=ski lift (not elevator); gondola=ski gondola; run=ski run/piste; base=bottom of the ski area; ground tricks=snowboard flatground tricks (use the term riders use{', グラトリ' if l=='ja' else ''}); powder=powder snow; groomed=prepared piste; gust=wind gust; crowds=how busy; draw again=pick another at random; hearts=rating symbols; edge/switch/press/ollie/butter=snowboard terms, keep English if riders do. Official green/red/black runs are colours.
Every ordinary word must be translated; never leave English words such as lift, run, base, shuttle, resort in the text unless the glossary says so. Glossary (always use these): {GL.get(l,'')}
Write only in the script of {L[l]}, plus Latin for proper names. Proper names stay in Latin letters: names of single lifts and runs, hotels and brands (Ace Gondola, King Gondola, Family, Paradise, Colly's Folly, Park Hotel, Hirafu Welcome Center, .Base, Open-Meteo, YouTube, OpenStreetMap).{' Place names: '+gl+'.' if gl else ''}
For lines marked [name] give a short natural name with the same meaning."""
    todo=[x for x in SRC if x["id"] not in o]
    for size in(36,12,4,1,1):
        todo=[x for x in todo if x["id"] not in o]
        for i in range(0,len(todo),size):
            if time.time()-T0>LIM:save();print(l,len(o),"時間到");sys.exit()
            B=todo[i:i+size]
            u="\n".join(f"{j}|{'[name] ' if x['t']=='name' else ''}{x['en']}  (zh: {x['zh']})".replace("\n","⏎") for j,x in enumerate(B))
            try:g=lines(ask(S,u,min(7000,400+sum(len(x['en']) for x in B)*2)))
            except Exception as e:print(l,"ERR",str(e)[:80]);time.sleep(3);continue
            for j,x in enumerate(B):
                s=re.sub(r"^\[[^\]]*\]\s*|\s*\(zh:.*\)$","",g.get(j,""));e=x["en"]
                if e[0]==" " and s:s=" "+s
                if e[-1]==" " and s:s+=" "
                if l=="th":s=re.sub(r"([\u0e00-\u0e7f])(\{)",r"\1 \2",re.sub(r"(\})([\u0e00-\u0e7f])",r"\1 \2",s))
                if ok(x,s,l):o[x["id"]]=s
            save()
        save()
    print(l,len([x for x in SRC if x["id"] in o]),"/",len(SRC),round(time.time()-T0),"s 缺",[x["en"][:50] for x in SRC if x["id"] not in o][:8],flush=True)
