# 讀網頁的小工具（maps_rusutsu.py 用）
import re,html,json,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
UA={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36","Accept-Language":"ja,en;q=0.8"}
def get(u):
    try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=20).read().decode('utf8','replace')
    except Exception as e:return 'ERR '+str(e)
def txt(h):return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',re.sub(r'(?s)<(script|style).*?</\1>','',h))))
pages=0
