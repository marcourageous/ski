import json,os,re,subprocess,tempfile
R=lambda p:open(p,encoding="utf8").read()
def assemble():
    h=R("src/template.html").replace("/*ART*/",R("src/art.js"),1)
    for a in ("FLAT","CAM","GO","HOURS","JOURNEY","POWDER","PLACE","COACH","BOARD","RESORT","TICKET","PMAP","PLAN","STAT","FOOD","FOLLOW","NAV2","RESCUE","HANDJS"):h=h.replace(f"/*{a}*/\n",R(f"src/{a.lower().removesuffix('js').removesuffix("2")}.js")+"\n",1)
    return h
MAIN=re.compile(r"(<script>\n)([\s\S]*?)(</script>)")
def extract(js):  # 中文句子換成編號，回傳新程式和 {編號: 中文}
    d=tempfile.mkdtemp();F=lambda n:os.path.join(d,n);open(F("i.js"),"w",encoding="utf8",newline="\n").write(js)
    subprocess.run(["node","src/i18n.mjs",F("i.js"),F("o.js"),F("m.json")],check=True,stdout=subprocess.DEVNULL);return R(F("o.js")),json.loads(R(F("m.json")))
