"""Special rules for the SudokuPad imports. Loaded by customs.py."""
import json,math,os
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
R=range(9);inb=lambda r,c:0<=r<9 and 0<=c<9
raw=lambda p:json.load(open(S+'work/raw_pad/'+p.replace('/','__')+'.json'))
def lines(p,f=lambda l:True):
    from build import path
    return [path(l['wayPoints']) for l in raw(p)['lines'] if f(l)]
KN=[(1,2),(2,1),(1,-2),(2,-1)]
def both(*fs): return lambda *a:[f(*a) for f in fs]
def linepairs(p,ok): 
    def f(m,b,x,adj,pair,distinct):
        for l in lines(p):
            for u,v in zip(l,l[1:]): pair(u,v,ok)
    return f
def noratio(m,b,x,adj,pair,distinct):
    for p,q in adj: pair(p,q,lambda u,v:u!=2*v and v!=2*u)
def blankcages(p):
    def f(m,b,x,adj,pair,distinct):
        for c in raw(p)['cages']:
            if c.get('cells') and not str(c.get('value') or '').strip().isdigit(): distinct([tuple(q) for q in c['cells']])
    return f
def corners(m,b,x,adj,pair,distinct):   # one 9-cell and one 6-cell diagonal thermometer from column 1
    D=[(i,i) for i in R]
    for p,q in zip(D,D[1:]): pair(p,q,lambda u,v:u<v)
    k=[m.new_bool_var('') for _ in range(3)]; m.add_exactly_one(k)
    for i,t in enumerate(k):
        L=[(i+1+j,j) for j in range(6) if inb(i+1+j,j)]
        if len(L)<6: m.add(t==0); continue
        for p,q in zip(L,L[1:]): m.add(x[p]<x[q]).only_enforce_if(t)
def nm(m,b,x,adj,pair,distinct):
    for r in R:
        for c in R:
            for a,d in KN:
                if inb(r+a,c+d): pair((r,c),(r+a,c+d),lambda u,v:u+v not in(5,15))
def torus(m,b,x,adj,pair,distinct):
    for r in R:
        for c in R:
            N={((r+a)%9,(c+d)%9) for a,d in KN+[(-a,-d) for a,d in KN]}
            for q in N: m.add_at_most_one(b[r,c,9],b[*q,9])
            m.add(sum(b[*q,1] for q in N)>=2).only_enforce_if(b[r,c,1])
def golden(m,b,x,adj,pair,distinct):
    from build import extract
    a=extract(raw('sjk13nc1vf'),{'arrow'},'')['arrows'][0]; c=sorted(map(tuple,a['circle'])); pth=[tuple(q) for q in a['path']]
    if math.dist(c[0],pth[0])<math.dist(c[-1],pth[0]): c=c[::-1]
    L=c+pth
    for p,q in zip(L,L[1:]): pair(p,q,lambda u,v:abs(u-v)>=4)
def pi2(m,b,x,adj,pair,distinct):
    for r in R:
        for c in R:
            for a,d in KN:
                if inb(r+a,c+d) and (r+a)//3==r//3 and (c+d)//3==c//3: pair((r,c),(r+a,c+d),lambda u,v:abs(u-v)!=1)
def daniel(m,b,x,adj,pair,distinct):
    X=set()
    for o in raw('cveeva5iz3')['overlays']:
        if str(o.get('text') or '').upper()=='X':
            y,z=o['center']; X.add(frozenset(((round(y)-1,int(z)),(round(y),int(z))) if abs(y%1)<.01 else ((int(y),round(z)-1),(int(y),round(z)))))
    for p,q in adj:
        if frozenset((p,q)) not in X: pair(p,q,lambda u,v:u+v!=10)
    for r in R:
        for c in R:
            for a,d in((1,1),(1,-1)):
                if inb(r+a,c+d):
                    for v in(2,4,6,8): m.add_at_most_one(b[r,c,v],b[r+a,c+d,v])
            if r//3==1==c//3:
                for a,d in KN+[(-a,-d) for a,d in KN]:
                    if inb(r+a,c+d): pair((r,c),(r+a,c+d),lambda u,v:(u-v)%2==1)
def posdiag(ok):
    def f(m,b,x,adj,pair,distinct):
        for r in range(8):
            for c in range(1,9): pair((r,c),(r+1,c-1),ok)
    return f
def bishopsgate(m,b,x,adj,pair,distinct):
    dark={(int(u['center'][0]),int(u['center'][1])) for u in raw('k1h02y7ke0')['underlays']}
    assert len(dark)==40 and len({(r+c)%2 for r,c in dark})==1
    par=1-(next(iter(dark))[0]+next(iter(dark))[1])%2
    for s in range(17):
        if s%2==par: distinct([(r,s-r) for r in R if inb(r,s-r)])
    for s in range(-8,9):
        if s%2==par: distinct([(r,r-s) for r in R if inb(r,r-s)])
def sortof(m,b,x,adj,pair,distinct):
    for n in R:
        cs=[(n//3*3+i//3,n%3*3+i%3) for i in range(9)]; vs=(1,3,5,7,9) if (n+1)%2 else (2,4,6,8)
        for u,v in zip(vs,vs[1:]):
            m.add(sum(i*b[*c,u] for i,c in enumerate(cs))<sum(i*b[*c,v] for i,c in enumerate(cs)))
def entropic(m,b,x,adj,pair,distinct):
    for l in lines('510jy8hqjs'):
        for i in range(len(l)-2):
            for g in((1,2,3),(4,5,6),(7,8,9)): m.add_exactly_one(b[*c,v] for c in l[i:i+3] for v in g)
        if len(l)==3:
            for v in(3,6,9): m.add_exactly_one(b[*c,v] for c in l)
def mad4(m,b,x,adj,pair,distinct):
    for v in(2,6,8):
        for s in range(17): m.add_at_most_one(b[r,s-r,v] for r in R if inb(r,s-r))
        for s in range(-8,9): m.add_at_most_one(b[r,r-s,v] for r in R if inb(r,r-s))
def chesslines(m,b,x,adj,pair,distinct):
    P=lambda v:(2-(v-1)//3,(v-1)%3)
    def mv(k):
        def ok(u,v):
            a,d=abs(P(u)[0]-P(v)[0]),abs(P(u)[1]-P(v)[1])
            return {'♔':max(a,d)==1,'♕':(a or d) and (a==d or a==0 or d==0),'♖':(a==0)!=(d==0),'♗':a==d and a>0,'♘':{a,d}=={1,2},'♙':a==1 and d==0}[k]
        return ok
    G={(int(u['center'][0]),int(u['center'][1])):u['text'] for u in raw('b193jegg4x')['underlays']}; used=set()
    for l in lines('b193jegg4x'):
        g=[c for c in l if c in G]; assert len(g)==1,(l,g); used.add(g[0])
        for p,q in zip(l,l[1:]): pair(p,q,mv(G[g[0]]))
    assert used==set(G)
def m159(m,b,x,adj,pair,distinct):
    for r in R:
        for k in(1,5,9):
            for v in range(1,10): m.add(b[r,k-1,v]==b[r,v-1,k])
def pp():
    from build import path
    L=raw('rwx8a9tkdt')['lines']
    return dict(thermos=[path(l['wayPoints']) for l in L if l['thickness']>15],renbans=[path(l['wayPoints']) for l in L if l['thickness']<15])
CUSTOM_SP={
 'kvqrdqgrr2':dict(drop=['renban'],fn=linepairs('kvqrdqgrr2',lambda u,v:abs(u-v)==1)),
 '9n35i2v0ov':dict(fn=noratio),'7cpn3mkodg':dict(drop=['thermo'],fn=corners),'e65gt211wt':dict(drop=['knight','xv'],fn=nm),
 'n837muu8j6':dict(drop=['knight'],fn=torus),'yymnj1pfww':dict(fn=blankcages('yymnj1pfww')),'sjk13nc1vf':dict(fn=golden),'rit0vqqp1o':dict(fn=blankcages('rit0vqqp1o')),
 'q7nxdos135':dict(drop=['knight','nonconsec'],fn=pi2),'rwx8a9tkdt':dict(drop=['thermo','renban'],lazy=pp),
 'cveeva5iz3':dict(drop=['king','knight'],spec=dict(xvneg=0),fn=daniel),'mgfzel558v':dict(fn=posdiag(lambda u,v:abs(u-v) in(1,8))),'z44mcyjr8y':dict(fn=posdiag(lambda u,v:u+v<=11)),
 'k1h02y7ke0':dict(fn=bishopsgate),'94c0vtokc3':dict(fn=sortof),'510jy8hqjs':dict(fn=entropic),'pblc50fmga':dict(fn=mad4),'b193jegg4x':dict(drop=['knight'],fn=chesslines),
 'james-sinclair/159-miracle':dict(fn=m159)}
