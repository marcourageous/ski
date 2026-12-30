# 各語言固定用語，和「混進別國文字、漏翻英文」的檢查
import re
GL=dict(
th="lift=ลิฟต์; run=สโลป; gondola=กอนโดลา; ground tricks=กราวด์ทริก; rider=นักสโนว์บอร์ด; powder=หิมะพาวเดอร์; shuttle=รถรับส่ง; base=ฐานเขา; resort=สกีรีสอร์ต; groomed=ปรับหิมะเรียบแล้ว; coach=โค้ช; route=เส้นทาง; lift ticket=ตั๋วลิฟต์; gust=ลมกระโชก",
ko="lift=리프트; run=슬로프; gondola=곤돌라; ground tricks=그라운드 트릭; rider=라이더; powder=파우더; shuttle=셔틀버스; base=베이스; resort=스키장; groomed=압설; lift ticket=리프트권",
ja="lift=リフト; run=コース; gondola=ゴンドラ; ground tricks=グラトリ; rider=ライダー; powder=パウダー; shuttle=シャトルバス; base=ベース; resort=スキー場; groomed=圧雪; lift ticket=リフト券; steepest=最大斜度; average slope=平均斜度; coach=コーチ; beginner=初級; intermediate=中級; advanced=上級; new snow=新雪; base station=山麓駅; top station=山頂駅; gust=突風; lap=1本. Write natural です・ます Japanese as on a Japanese ski resort site; buttons and labels as short nouns",
hi="lift=लिफ़्ट; run=रन; gondola=गोंडोला; ground tricks=ग्राउंड ट्रिक; rider=राइडर; powder=पाउडर स्नो; shuttle=शटल बस; base=बेस; resort=स्की रिज़ॉर्ट; coach=कोच; lift ticket=लिफ़्ट टिकट",
ar="lift=مصعد التزلج (plural مصاعد); run=مسار (plural مسارات); gondola=تلفريك; ground tricks=الحركات الأرضية; rider=متزلج; powder=ثلج بودرة; shuttle=حافلة النقل; base=سفح الجبل; resort=منتجع; coach=مدرب; lift ticket=تذكرة المصاعد",
ru="lift=подъёмник; run=трасса; gondola=гондола; ground tricks=граунд-трюки; rider=райдер; powder=пухляк; shuttle=шаттл; base=подножие; resort=курорт; lift ticket=ски-пасс",
uk="lift=підйомник; run=траса; gondola=гондола; ground tricks=граунд-трюки; rider=райдер; powder=пухкий сніг; shuttle=шатл; base=підніжжя; resort=курорт; lift ticket=скіпас",
vi="lift=cáp treo; run=đường trượt; gondola=cáp treo cabin; ground tricks=ground trick; rider=người trượt; powder=tuyết bột; shuttle=xe đưa đón; base=chân núi; resort=khu trượt tuyết; lift ticket=vé cáp treo",
id="lift=lift; run=jalur ski; gondola=gondola; ground tricks=ground trick; rider=pemain snowboard; powder=salju bubuk; shuttle=bus antar-jemput; base=kaki gunung; resort=resor ski; lift ticket=tiket lift",
ms="lift=lif ski; run=laluan ski; gondola=gondola; ground tricks=ground trick; rider=peluncur; powder=salji serbuk; shuttle=bas ulang-alik; base=kaki gunung; resort=resort ski; lift ticket=tiket lif",
fr="lift=remontée mécanique; run=piste; gondola=télécabine; ground tricks=ground tricks; rider=rider; powder=poudreuse; shuttle=navette; base=bas des pistes; resort=station; lift ticket=forfait",
de="lift=Lift; run=Piste; gondola=Gondel; ground tricks=Ground-Tricks; rider=Fahrer; powder=Pulverschnee; shuttle=Shuttlebus; base=Talstation; resort=Skigebiet; lift ticket=Skipass",
es="lift=remonte; run=pista; gondola=telecabina; ground tricks=ground tricks; rider=rider; powder=nieve polvo; shuttle=autobús lanzadera; base=base; resort=estación; lift ticket=forfait",
pt="lift=teleférico; run=pista; gondola=gôndola; ground tricks=ground tricks; rider=praticante; powder=neve fofa; shuttle=ônibus de traslado; base=base; resort=estação de esqui; lift ticket=passe",
it="lift=impianto; run=pista; gondola=cabinovia; ground tricks=ground trick; rider=rider; powder=neve fresca; shuttle=navetta; base=base; resort=comprensorio; lift ticket=skipass",
nl="lift=lift; run=piste (plural pistes); gondola=gondel; ground tricks=ground tricks; rider=rider; powder=poedersneeuw; shuttle=pendelbus; base=dal; resort=skigebied; lift ticket=skipas",
sv="lift=lift; run=pist; gondola=gondol; ground tricks=ground tricks; rider=åkare; powder=pudersnö; shuttle=skidbuss; base=dalstation; resort=skidort; lift ticket=liftkort",
fi="lift=hissi; run=rinne; gondola=gondolihissi; ground tricks=ground trickit; rider=laskija; powder=puuteri; shuttle=bussi; base=ala-asema; resort=hiihtokeskus; lift ticket=hissilippu",
pl="lift=wyciąg; run=trasa; gondola=gondola; ground tricks=ground tricki; rider=rider; powder=puch; shuttle=autobus wahadłowy; base=dolna stacja; resort=ośrodek narciarski; lift ticket=karnet",
cs="lift=vlek/lanovka; run=sjezdovka; gondola=kabinka; ground tricks=ground triky; rider=jezdec; powder=prašan; shuttle=kyvadlový autobus; base=úpatí; resort=středisko; lift ticket=skipas",
tr="lift=lift; run=pist; gondola=gondol; ground tricks=ground trick; rider=kayakçı; powder=toz kar; shuttle=servis otobüsü; base=dağ eteği; resort=kayak merkezi; lift ticket=lift bileti")
SC=dict(th="\u0e00-\u0e7f",ko="\uac00-\ud7a3\u1100-\u11ff\u3130-\u318f",ja="\u3040-\u30ff\u3400-\u9fff々",hi="\u0900-\u097f\u200d\u200c",ar="\u0600-\u06ff\u200e\u200f",ru="\u0400-\u04ff",uk="\u0400-\u04ff",vi="\u1e00-\u1eff\u0300-\u036f")
VI=re.compile("[ạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]")
def foreign(s,l):
    s=s.replace("札幌市中央区南3条西4丁目12","")
    if re.search("[^\u0000-\u024f\u2000-\u2bff\u3000-\u3002\u3008-\u301f\ufe0e\uff00-\uffef\u2212"+SC.get(l,"")+"]",s) or l!="vi" and VI.search(s):return True
    if l in("th","ko","ja","hi","ar","ru","uk") and re.search("[\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f]",s.replace("Café","")):return True
    k="\u0620-\u064a" if l=="ar" else SC.get(l) if l!="vi" else None  # 一個字裡一半拉丁一半別的字母
    return bool(k and l!="ja" and l!="ko" and re.search(f"[a-z][{k}]|[{k}][a-z]",re.sub(r"\{\d+\}|<[^>]*>","",s)))
# 不能留在句子裡的英文字；專有名詞（連續大寫開頭）先拿掉
B="runs|shuttles?|powder|groomed|forecast|gusts?|snowflakes?|trail"
F=dict(th=B+"|run|lifts?|gondolas?|base|resorts?|ground[- ]?tricks?|flatground|riders?|coach",vi=B+"|run|lifts?|gondolas?|base|resorts?|riders?",id=B+"|run|base|riders?|resorts?|flatground",ms=B+"|run|lifts?|base|riders?|flatground",fr=B+"|run|lifts?|gondolas?|resorts?|flatground",de="runs?|powder|groomed|gusts?|forecast",es=B+"|run|lifts?|gondolas?|resorts?|flatground",pt=B+"|run|lifts?|gondolas?|resorts?|riders?|flatground",it=B+"|run|lifts?|resorts?|flatground",nl="runs?|powder|groomed|resorts?|shuttles?|forecast",sv="runs?|powder|groomed|resorts?|shuttles?|piste|forecast",fi=B+"|run|lifts?|gondolas?|resorts?",pl=B+"|run|lifts?|resorts?|flatground",cs=B+"|run|lifts?|gondolas?|resorts?|flatground",tr=B+"|run|resorts?|riders?|flatground")
F["th"]+="|downhill|landing"
for k in("ja","ko","hi","ar","ru","uk"):F[k]=F["th"]
def left(s,l):
    s=re.sub(r"[A-Z.][\w'’.]*(?:[ -][A-Z#\d][\w'’.#]*)+","",re.sub(r"</?b>|</?small>|</?strong>|<br>"," ",s))
    return bool(l in F and re.search(r"(?<![\w'.-])("+F[l]+r")(?![\w'-])",s))
# 非拉丁文字的語言：任何殘留的英文小寫字都算漏翻（花式動作名稱和網址除外）
_left=left;AL=set("switch regular press nose tail butter ollie ollies nollie pivot frontside backside edge kwh http https www com youtube snow surf file files app code card pass box jib yen contributors".split())
def left(s,l):
    if _left(s,l):return True
    if l not in("ja","ko","th","hi","ar","ru","uk") or "Ground trick session" in s:return False
    return any(w not in AL for w in re.findall(r"(?<![A-Za-z'’.&-])[a-z]{3,}(?![A-Za-z])",re.sub(r"</?b>|</?small>|</?strong>|<br>"," ",s)))
