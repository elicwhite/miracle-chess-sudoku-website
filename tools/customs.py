R=range(9)
def magic(cells):  # 3x3 list of cells
    def f(m,b,x,adj,pair,distinct):
        distinct([c for r in cells for c in r])
        for t in list(cells)+list(zip(*cells))+[[cells[i][i] for i in range(3)],[cells[i][2-i] for i in range(3)]]: m.add(sum(x[c] for c in t)==15)
    return f
mid=[[(r,c) for c in(3,4,5)] for r in(3,4,5)]
def nosum(m,b,x,adj,pair,distinct):
    for p,q in adj: pair(p,q,lambda u,v:u+v not in(5,10))
def noratio(m,b,x,adj,pair,distinct):
    for p,q in adj: pair(p,q,lambda u,v:u!=2*v and v!=2*u)
def dutch(m,b,x,adj,pair,distinct):
    for s in range(1,16):
        d=[(r,s-r) for r in R if 0<=s-r<9]; distinct(d)
        for p,q in zip(d,d[1:]): pair(p,q,lambda u,v:abs(u-v)>=4)
def index(m,b,x,adj,pair,distinct):
    for r in R:
        for c in R:
            for v in range(1,10): m.add(b[r,c,v]==b[r,v-1,c+1])
def both(*fs): return lambda *a:[f(*a) for f in fs]
def lines_same(m,b,x,adj,pair,distinct):
    o=[((1,3),(2,2),(3,1)),((1,5),(2,6),(3,7)),((5,7),(6,6),(7,5)),((7,3),(6,2),(5,1))]
    e=[((6,3),(5,2)),((6,4),(5,3)),((2,3),(3,2)),((3,3),(4,2)),((2,4),(3,5)),((2,5),(3,6)),((5,6),(6,5)),((5,5),(4,6))]
    for ls,ok in((o,(1,3,5,7,9)),(e,(2,4,6,8))):
        for l in ls:
            m.add_exactly_one(b[*l[0],v] for v in ok)
            for p,q in zip(l,l[1:]): pair(p,q,lambda u,v:u==v)
def disjoint(m,b,x,adj,pair,distinct):
    for i in range(3):
        for j in range(3): distinct([(i+3*a,j+3*c) for a in range(3) for c in range(3)])
def diagdist(m,b,x,adj,pair,distinct):
    for r in R:
        for c in R:
            for k in range(1,9):
                for e in(1,-1):
                    if r+k<9 and 0<=c+e*k<9:
                        for v in range(k+1,10): m.add_at_most_one(b[r,c,v],b[r+k,c+e*k,v])
def gambit(m,b,x,adj,pair,distinct):
    for y,z in((0,2),(2,2),(0,6),(0,7),(3,7),(3,8),(5,7),(5,5),(7,8),(8,3)):
        m.add(x[y,z]==sum(x[y+i,z+j] for i in(1,-1) for j in(1,-1) if 0<=y+i<9 and 0<=z+j<9))
def raw(p):
    import json,os; return json.load(open(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'work/raw/'+p+'.txt'))
def knightsums(m,b,x,adj,pair,distinct):
    for o in raw('bqmqD4gF9q')['overlays']:
        t=str(o['text']).strip()
        if t.isdigit():
            r,c=int(o['center'][0]),int(o['center'][1])
            m.add(int(t)==sum(x[r+i,c+j] for i,j in((1,2),(2,1),(-1,2),(-2,1),(1,-2),(2,-1),(-1,-2),(-2,-1)) if 0<=r+i<9 and 0<=c+j<9))
def sequel(m,b,x,adj,pair,distinct):
    g={(int(u['center'][0]),int(u['center'][1])) for u in raw('Fb3fH2MB6n')['underlays'] if u['width']==1}
    for p,q in adj:
        if p in g and q in g: pair(p,q,(lambda u,v:abs(u-v)==2) if p[0]==q[0] else (lambda u,v:abs(u-v)==3))
def primes(m,b,x,adj,pair,distinct):
    P={p for p in range(11,100) if all(p%k for k in range(2,p) if k*k<=p)}
    for r,c in((0,0),(1,3),(2,6),(3,0),(4,3),(5,6),(6,0),(7,3),(8,6)): pair((r,c),(r,c+1),lambda u,v:10*u+v in P)
def ineq(m,b,x,adj,pair,distinct):
    for o in raw('22J3G2G6p2')['overlays']:
        y,z=o['center']; t=str(o['text']).strip()
        if z%1==0: p,q=(int(y),int(z)-1),(int(y),int(z))
        else: p,q=(int(y)-1,int(z)),(int(y),int(z))
        if t in('>','v','V','∨','˅'): m.add(x[p]>x[q])
        elif t in('<','^','∧','˄','Ʌ','Λ'): m.add(x[p]<x[q])
        else: raise ValueError('sign '+t)
def triomino(m,b,x,adj,pair,distinct):
    # sum of three divisible by 3 in every straight run of three
    for r in R:
        for c in R:
            for dy,dx in((0,1),(1,0),(1,1),(1,-1)):
                if r+2*dy<9 and 0<=c+2*dx<9:
                    k=m.new_int_var(1,9,''); m.add(x[r,c]+x[r+dy,c+dx]+x[r+2*dy,c+2*dx]==3*k)
    a=m.new_bool_var('')
    for i in range(8): m.add(x[i,i]<x[i+1,i+1]).only_enforce_if(a); m.add(x[i,i]>x[i+1,i+1]).only_enforce_if(~a)
CUSTOM={
 '9TDrQ7MTFQ':dict(tags=['knight']),'qN2tTDBBLT':dict(tags=['king']),
 'F4nDB4d9h7':dict(fn=nosum),'BLJqNdB389':dict(fn=nosum),'hfpFTGNLrr':dict(fn=dutch),'2ftJ4jLbDG':dict(fn=index),
 '4RQ9rbpmjT':dict(fn=magic([[(r,c) for c in(1,4,7)] for r in(1,4,7)])),
 'jMnJTDq86t':dict(fn=magic(mid)),'HhPLM3MnRH':dict(fn=magic(mid)),'HGN6gMR3pM':dict(fn=magic(mid)),
 'NRTGGTJhn8':dict(fn=both(magic(mid),lines_same)),'6B6T8TLbFH':dict(fn=disjoint,drop=['diag']),
 'MFRjh3MF9t':dict(fn=diagdist),'PTD4mDNqnJ':dict(fn=gambit),'bqmqD4gF9q':dict(fn=knightsums,drop=['knight']),
 'Fb3fH2MB6n':dict(fn=sequel),'rLNbnB6FnD':dict(fn=noratio),'22J3G2G6p2':dict(fn=ineq),'dHq6Q9nhhd':dict(fn=triomino),
 'DGHdjmJQnH':dict(fn=both(primes,magic([[(0,0),(1,3),(2,6)],[(3,0),(4,3),(5,6)],[(6,0),(7,3),(8,6)]]))),
 'D9M8r6LMp7':dict(spec=dict(thermos=[[(0,2),(0,1),(0,0),(1,0),(2,0),(3,0),(3,1),(3,2)],[(2,4),(2,3)],[(2,4),(2,5)],[(2,4),(3,4),(4,4),(5,4)],[(5,7),(5,8)],[(5,7),(5,6),(6,6),(7,6),(8,6),(8,7),(8,8)]]),drop=['thermo']),
 'Rn6FtF2n9j':dict(drop=['king','queen']),
}
from customs_sp import CUSTOM_SP
CUSTOM.update(CUSTOM_SP)
