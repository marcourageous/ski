# 使用說明：docs/guide.md、docs/guide-en.md → dist/guide.html、dist/guide-en.html。只認得說明書用到的寫法
import base64,html,os,re
CSS="""body{font:17px/1.65 system-ui,-apple-system,"PingFang TC","Noto Sans TC",sans-serif;color:#10233a;background:#f4f8fb;margin:0}main{max-width:680px;margin:auto;padding:18px 18px 60px}h1{font-size:25px;line-height:1.3}h2{font-size:21px;margin:38px 0 8px;padding-top:14px;border-top:3px solid #1f3f9c}table{border-collapse:collapse;width:100%;background:#fff;border-radius:12px;overflow:hidden}th,td{text-align:start;padding:10px 12px;border-bottom:1px solid #dfe8f0;vertical-align:top}th{background:#e6eef6;font-size:15px}td:last-child{font-weight:700;color:#0f5ea8}img{display:block;width:min(100%,300px);margin:14px auto;border-radius:20px;box-shadow:0 4px 18px #0e233833}li{margin:7px 0}a{color:#0f5ea8}nav{display:flex;gap:10px;flex-wrap:wrap}nav a{background:#1565d8;color:#fff;font-weight:700;text-decoration:none;border-radius:12px;padding:10px 16px}nav a+a{background:#e6eef6;color:#10233a}"""
def inline(s):
    s=html.escape(s,quote=False);s=re.sub(r"!\[([^\]]*)\]\(img/([\w-]+\.webp)\)",lambda m:f'<img alt="{m[1]}" src="data:image/webp;base64,{base64.b64encode(open("docs/img/"+m[2],"rb").read()).decode()}">',s)
    s=re.sub(r"\[([^\]]+)\]\((https://[^)\s]+)\)",r'<a href="\2" target="_blank" rel="noopener">\1</a>',s);return re.sub(r"\*\*([^*]+)\*\*",r"<b>\1</b>",s)
def page(md,lang,back,other,label):
    o=[];L=md.split("\n");i=0;t=""
    while i<len(L):
        s=L[i].strip()
        if not s:i+=1;continue
        if m:=re.match(r"(#+) (.*)",s):
            if len(m[1])==1:t=m[2]
            o.append(f"<h{len(m[1])}>{inline(m[2])}</h{len(m[1])}>");i+=1
            if len(m[1])==1:o.append(f'<nav><a href="./">{back}</a><a href="{other}">{label}</a></nav>')
        elif s[0]=="|":
            R=[]
            while i<len(L) and L[i].startswith("|"):R.append([inline(c.strip()) for c in L[i].strip().strip("|").split("|")]);i+=1
            o.append("<table><tr>"+"".join(f"<th>{c}</th>" for c in R[0])+"</tr>"+"".join("<tr>"+"".join(f"<td>{c}</td>" for c in r)+"</tr>" for r in R[2:])+"</table>")
        elif re.match(r"- |\d+\. ",s):
            k="ul" if s[0]=="-" else "ol";o.append(f"<{k}>")
            while i<len(L) and re.match(r"- |\d+\. ",L[i]):o.append("<li>"+inline(re.sub(r"^(- |\d+\. )","",L[i]))+"</li>");i+=1
            o.append(f"</{k}>")
        else:o.append("<p>"+inline(s)+"</p>");i+=1
    return f'<!doctype html><html lang="{lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(t)}</title><style>{CSS}</style><main>'+"\n".join(o)+"</main></html>\n"
def build():
    R=lambda p:open(p,encoding="utf8").read();P={"guide.html":page(R("docs/guide.md"),"zh-Hant","打開地圖","guide-en.html","English"),"guide-en.html":page(R("docs/guide-en.md"),"en","Open the map","guide.html","中文")}
    for f,s in P.items():open("dist/"+f,"w",encoding="utf8",newline="\n").write(s)
    return "".join(P.values())
