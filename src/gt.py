# 平花玩家推薦資料（全日本），產生 src/gt.json。2026-12-27 查。改這裡再執行 python src/gt.py
# kind: pro 平花職業選手、blog 平花玩家部落格、qa 知恵袋回答、review 滑過的人寫的評論（內文真的提到平花）、video 有人在那裡練的影片、official 雪場官方（不算玩家，不計分）
# many: 來源寫到「很多人在這練平花」或「高手多」。course 是來源點名的雪道，空的表示只推薦整個雪場
import json,os
PRO=("pro","えばにー（平花職業選手）影片","https://www.youtube.com/watch?v=auOpWwjm0NU","")
MA=("blog","平花玩家部落格 ll-ll style","http://www.ll-ll---style-snowboard---ll-ll.com/66_1.html","約 2016")
MJ=("blog","平花玩家まめじぇふ部落格","https://www.mamejeff.com/entry/okumino-skislopes/","2021")
A4=("blog","ASHITA10ki 部落格","https://a4ta10ki.com/hokkaido-gratley/","2019")
Q=("qa","知恵袋回答","https://detail.chiebukuro.yahoo.co.jp/qa/question_detail/q13251052358","2021")
Q2=("qa","知恵袋回答（另一位）",Q[2],"2021")
Q9=("qa","知恵袋回答","https://detail.chiebukuro.yahoo.co.jp/qa/question_detail/q1122856126","2009")
QF=("qa","知恵袋回答","https://detail.chiebukuro.yahoo.co.jp/qa/question_detail/q1223555167","2009")
RV=lambda y,n=1:("review",f"SURF&SNOW 評論"+(f" {n} 則" if n>1 else ""),"https://surfsnow.jp/search/list/spl_review01.php?code%5B0%5D=004018",y)
VN=("video","Noya32 在這裡練平花的影片","https://www.youtube.com/watch?v=ipm5TRigUwQ","2022–2023")
# (雪場, 縣, app 雪場代號, 點名雪道, 重點, 很多人練, 玩家來源, 其他來源)
R=[
("二世谷 安努普利","北海道","ns:A","","人比較少，雪道整體偏寬。",0,[Q,VN],[]),
("留壽都","北海道","ru","East、Isola 山區","中緩坡多、雪面比較不容易亂。專程來練平花的人不多。",0,[Q,Q2],[]),
("Kiroro","北海道","ki","余市區","余市區有又寬又長的緩坡。",0,[A4],[]),
("手稻","北海道","te","約 6 公里初級長雪道、Olympia 區","Olympia 區有夜滑。",0,[A4],[]),
("Onze","北海道","on","","練平花的人多，程度也高。",1,[A4,Q2],[]),
("札幌國際","北海道","ko","","高手多，雪道整體偏寬。",1,[Q2,RV("2023")],[]),
("比布","北海道","pp","","雪面好練。",0,[RV("2024")],[]),
("Canmore","北海道","cm","","坡度剛好，纜車快。",0,[RV("2023")],[]),
("栂池","長野","","鐘の鳴る丘","很寬的緩坡，很多人在這練。偏平，高轉數要往上面一段。",1,[PRO,MA,Q9,RV("2025")],[]),
("白馬五龍","長野","","とおみ","約 1 公里，夜滑前會重新壓雪。",0,[PRO,MA],[]),
("黑姬高原","長野","","","緩坡多。",0,[RV("2025")],[]),
("岩原","新潟","","下半部","又寬又緩，很多人練平花和刻滑。",1,[PRO,RV("2022–2025",6)],[]),
("妙高杉之原","新潟","","","聽說高手多，回答的人自己沒滑過。",1,[Q9],[]),
("赤倉溫泉","新潟","","","聽說高手多，回答的人自己沒滑過。",1,[Q9],[]),
("Tambara","群馬","","","",0,[PRO],[]),
("川場","群馬","","白鳥スカイライン","1,850 公尺、最陡 24°，雪場說平花玩家常來。",0,[],[("official","川場官方雪道介紹","https://www.kawaba.co.jp/gelande/course/","2026")]),
("尾瀨戶倉","群馬","","","",0,[RV("2022")],[]),
("寶台樹","群馬","","","緩坡多。",0,[RV("2022")],[]),
("Hunter Mountain 鹽原","栃木","","","有寬的緩坡。",0,[RV("2023–2025",2)],[]),
("Nekoma（舊 Alts 磐梯）","福島","","","寬、緩，有自然小跳台。",0,[QF],[]),
("鷲岳（Washitopia）","岐阜","","パノラマ","1,800 公尺，從頭到尾都是緩坡。假日人多。",0,[PRO,MJ],[]),
("Whitepia 高鷲（Washitopia）","岐阜","","センターウェイ","1,300 公尺，短但寬，不擠。",0,[PRO,MJ],[]),
("高鷲 Snow Park","岐阜","","パノラマ、ダイヤモンド","パノラマ又寬又緩，適合練新招；ダイヤモンド緩急都有。",0,[MJ],[]),
("明寶","岐阜","","α5000、第 1 Quad 沿線","最長 5 公里，又寬又緩。",0,[MJ],[]),
("Chao 御岳","岐阜","","イースト","3,000 公尺都是適合的坡度。資料很舊，這季有沒有營業還沒查到。",0,[MA,Q9],[]),
("JAM 勝山","福井","","","有適合平花的緩坡。",0,[RV("2022–2025",2)],[]),
("Hachi・Hachikita","兵庫","","","很寬，評論說是平花聖地。",1,[RV("2022")],[]),
]
def hearts(many,src):
    n=len(src)
    for s in src:
        if s[0]=="review" and " 則" in s[1]:n+=1  # 多則評論最多算兩份
    return min(5,1+min(3,n)+(1 if many and n>=2 else 0))
o=[dict(n=n,pref=p,k=k,course=c,note=t,many=m,h=hearts(m,s),src=[list(x) for x in s+e]) for n,p,k,c,t,m,s,e in R]
json.dump(o,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"gt.json"),"w",encoding="utf8",newline="\n"),ensure_ascii=False,indent=1)
if __name__=="__main__":
    for x in o:print(x["h"],x["pref"],x["n"],x["course"])
