import json,heapq,math
D=json.load(open("out/data.json",encoding="utf8")); adj={}
for e in D["edges"]: adj.setdefault(e[0],[]).append(e)
P={p["id"]:p for p in D["poi"]}
def bus():
    out={}
    for b in D["bus"]:
        for i,(s,m,_) in enumerate(b["s"]):
            for s2,m2,_ in b["s"][i+1:]:
                if s2!=s: out.setdefault(D["stops"][s][1],[]).append((D["stops"][s2][1],[d+m for d in b["d"]],m2-m,b["n"],s,s2))
    return out
BU=bus()
hm=lambda s:int(s.split(":")[0])*60+int(s.split(":")[1])
def go(a,b,t0,maxl=2,upper=True,usebus=True):
    q=[(t0*60,a)];d={a:t0*60};pr={}
    while q:
        t,u=heapq.heappop(q)
        if t>d[u]: continue
        if u==b: break
        def rel(v,nt,e):
            if nt<d.get(v,1e9): d[v]=nt;pr[v]=(u,e,t,nt);heapq.heappush(q,(nt,v))
        for e in adj.get(u,[]):
            c=e[4]; nt=t
            if e[2]==0 and D["runs"][e[3]]["l"]>maxl: continue
            if e[2]==1:
                l=D["lifts"][e[3]]
                if l["up"] and not upper: continue
                nt=max(t,hm(l["o"])*60)
                if nt>hm(l["c"])*60: continue
                c+=180
            rel(e[1],nt+c,e)
        if usebus:
            for v,dep,m,n,s,s2 in BU.get(u,[]):
                x=[q_ for q_ in dep if q_*60>=t+60]
                if x: rel(v,(x[0]+m)*60,("bus",n,s,s2))
    if b not in d: return None
    legs=[];c=b
    while c!=a:
        u,e,t,nt=pr[c]
        k=("bus",e[1]+" "+D["stops"][e[2]][0]+"→"+D["stops"][e[3]][0]) if e[0]=="bus" else ("lift",D["lifts"][e[3]]["n"]) if e[2]==1 else ("ski",D["runs"][e[3]]["n"] or "連絡道") if e[2]==0 else ("walk","") if e[2]in(2,4) else ("link","")
        if legs and legs[-1][:2]==list(k): legs[-1][2]+=(nt-t)/60
        else: legs.append([*k,(nt-t)/60])
        c=u
    return round((d[b]-t0*60)/60),[(k,n,round(m,1)) for k,n,m in legs[::-1] if k!="link"]
if __name__=="__main__":
    f=lambda i:P[i]["v"]
    T=[("park","parahut",540,dict(usebus=False,maxl=3)),("parahut","park",600,dict(usebus=False,maxl=3)),("park","parahut",540,{}),("park","parahut",540,dict(usebus=False)),("parahut","park",840,{}),("parahut","park",840,dict(usebus=False)),("park","h308",540,{}),("park","h308",540,dict(usebus=False)),("h308","park",780,dict(usebus=False)),("park","greenleaf",540,dict(usebus=False)),("greenleaf","park",780,dict(usebus=False)),("park","nest",540,{}),("nest","park",600,dict(maxl=1)),("park","kingbell",540,{}),("kingbell","park",600,dict(maxl=1)),("park","parahut",540,dict(upper=False)),("lookout","park",800,dict(usebus=False)),("park","dotbase",540,{}),("dotbase","park",540,{}),("parahut","nook",600,dict(maxl=1)),("angon","park",870,{})]
    for a,b,t,k in T: print(a,b,k,go(f(a),f(b),t,**k))
    # reachability
    dead=[l["n"] for l in D["lifts"] if not go(l["b"],f("park"),600,3)]
    print("lift tops without way home:",dead); print("lift bottoms unreachable:",[l["n"] for l in D["lifts"] if not go(f("park"),l["a"],540,3)])
    print("lift tops, green only stuck:",[l["n"] for l in D["lifts"] if not go(l["b"],f("park"),600,1)])
    print("pois unreachable:",[p["id"] for p in D["poi"] if not p.get("noroute") and not go(f("park"),p["v"],540,3)])
