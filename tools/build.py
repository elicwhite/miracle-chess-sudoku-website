"""Decode puzzles, extract their rules as data, prove one solution each."""
import json,re,math,os,sys,time
from multiprocessing import Pool
from ortools.sat.python import cp_model
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
def rawload(p):
    f=S+'work/raw/'+p.replace('/','__')+'.txt'
    if not os.path.exists(f): f=S+'work/raw_pad/'+p.replace('/','__')+'.json'
    return json.load(open(f))
cell=lambda y,x:(math.floor(y+1e-9),math.floor(x+1e-9))
ing=lambda c:0<=c[0]<9 and 0<=c[1]<9
def path(wp):
    """cells crossed by a polyline drawn through cell centres"""
    out=[]
    for i in range(len(wp)):
        if i==0: pts=[wp[0]]
        else:
            a,b=wp[i-1],wp[i]; n=max(1,round(max(abs(b[0]-a[0]),abs(b[1]-a[1]))*4))
            pts=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(1,n+1)]
        for y,x in pts:
            c=cell(y,x)
            # only count a cell when the line comes near its middle
            if max(abs(y-c[0]-.5),abs(x-c[1]-.5))<=.3 and (not out or out[-1]!=c): out.append(c)
    return out
def rgb(h):
    h=(h or '').lstrip('#')
    if len(h) in(3,4): h=''.join(ch*2 for ch in h)
    if len(h)==8:
        try: t=int(h[6:],16)/255; return tuple(round(int(h[i:i+2],16)*t+255*(1-t)) for i in(0,2,4))
        except ValueError: return (255,255,255)
    try: return tuple(int(h[i:i+2],16) for i in(0,2,4))
    except: return (255,255,255)
def extract(d,tags,rules):
    r=rules.lower().replace('’',"'"); s={}
    has=lambda t:t in tags
    s['regions']=[[tuple(c) for c in g] for g in d.get('regions',[]) if len(g)==9]
    if len(s['regions'])!=9: s['regions']=[[(b//3*3+i//3,b%3*3+i%3) for i in range(9)] for b in range(9)]
    for t in('knight','king','nonconsec'):
        if has(t): s[t]=1
    if has('queen'): s['queen']=[3,6,9] if re.search(r'3, ?6',r) else [9]
    und=d.get('underlays',[]); ovr=d.get('overlays',[]); marks=und+ovr
    circ=[m for m in marks if m.get('rounded') and m.get('width',0)>=.45]
    lines=[l for l in d.get('lines',[]) if len(l.get('wayPoints') or[])>1]
    cages=[c for c in d.get('cages',[]) if c.get('cells') and re.fullmatch(r'\d+',str(c.get('value') or ''))]
    if has('killer'): s['cages']=[dict(sum=int(c['value']),cells=[tuple(x) for x in c['cells']]) for c in cages]
    s['blank_cages']=sum(1 for c in d.get('cages',[]) if c.get('cells') and not re.fullmatch(r'\d+',str(c.get('value') or '')))
    isdiag=lambda l:sorted(map(tuple,(l['wayPoints'][0],l['wayPoints'][-1]))) in ([(0,0),(9,9)],[(0,9),(9,0)])
    for l in lines:
        if isdiag(l): s.setdefault('diag',[]).append(0 if [0,0] in l['wayPoints'] else 1)
    if 'diag' in s: s['diag']=sorted(set(s['diag']))
    if not re.search(r'diagonal[^.]*(repeat|1 to 9|1-9|once|different)|(repeat|1 to 9|1-9|once|different)[^.]*diagonal',r): s.pop('diag',None)
    ls=[l for l in lines if not isdiag(l)]
    if has('arrow'):
        A=[]
        for a in d.get('arrows',[]):
            w=a.get('wayPoints') or[]
            if len(w)<2: continue
            y,x=w[0]
            if not(0<=y<=9 and 0<=x<=9): continue
            near=sorted(circ,key=lambda m:max(abs(m['center'][0]-y)-m['height']/2,abs(m['center'][1]-x)-m['width']/2,0)*10+math.dist(m['center'],(y,x)))
            if not near: raise ValueError('arrow without circle')
            m=near[0]; cy,cx=m['center']
            hh=max(1,round(m['height']+.1)); ww=max(1,round(m['width']+.1))
            cc=[(math.floor(cy-hh/2+.5+i),math.floor(cx-ww/2+.5+j)) for i in range(hh) for j in range(ww)]
            if any(not ing(c) for c in cc): raise ValueError('arrow circle outside')
            A.append(dict(circle=cc,path=[c for c in path([[cy,cx]]+w if hh==ww==1 else w) if c not in cc]))
        s['arrows']=A
    if has('thermo'):
        T=[];pend=[]; B={cell(*m['center']) for m in circ if len(set(rgb(m.get('backgroundColor'))))<=1 or True}
        for l in ls:
            p=path(l['wayPoints'])
            if len(p)<2: continue
            if p[0] in B and p[-1] not in B: T.append(p)
            elif p[-1] in B and p[0] not in B: T.append(p[::-1])
            elif p[0] in B: T.append(p)
            else: pend.append(p)
        for _ in range(4):
            for p in pend[:]:
                on={c for t in T for c in t}
                if p[0] in on: T.append(p);pend.remove(p)
                elif p[-1] in on: T.append(p[::-1]);pend.remove(p)
        s['thermos']=T; s['slow']=1 if re.search(r'slow|not decrease|same or increase|stay the same',r) else 0
        if pend and not(tags&{'palin','whisper','renban'}): raise ValueError('loose thermo line')
        used={tuple(map(tuple,p)) for p in T}|{tuple(map(tuple,p[::-1])) for p in T}
        ls=[l for l in ls if tuple(path(l['wayPoints'])) not in used]
    for l in ls:
        p=path(l['wayPoints']); R,G,Bb=rgb(l.get('color'))
        if len(p)<2: continue
        grey=max(R,G,Bb)-min(R,G,Bb)<25
        if has('palin') and grey: s.setdefault('palindromes',[]).append(p)
        elif has('whisper') and G>R+15 and G>Bb+15: s.setdefault('whispers',[]).append(p)
        elif has('renban') and R>G+15 and Bb>G+15: s.setdefault('renbans',[]).append(p)
        elif not has('thermo'): s['loose']=s.get('loose',0)+1
    for m in marks:
        y,x=m['center']; t=str(m.get('text') or '').strip()
        edge=(abs(y%1)<.01)!=(abs(x%1)<.01) and 0<y<9 and 0<x<9
        if edge:
            a,b=(((round(y)-1,cell(y,x)[1]),(round(y),cell(y,x)[1])) if abs(y%1)<.01 else ((cell(y,x)[0],round(x)-1),(cell(y,x)[0],round(x))))
            if has('xv') and t.upper() in('X','V'): s.setdefault('xv',[]).append([10 if t.upper()=='X' else 5,a,b])
            elif has('kropki') and m.get('rounded') and m.get('width',1)<.55:
                s.setdefault('dots',[]).append(['b' if sum(rgb(m.get('backgroundColor')))<200 else 'w',a,b])
    neg=lambda w:re.search(r'\ball\b[^.]*('+w+r')[^.]*(given|shown|marked)|('+w+r')[^.]*\ball\b[^.]*(given|shown|marked)|negative constraint',r) and not re.search(r'not (all|every)[^.]*('+w+')',r)
    if 'xv' in s and neg(r"x'?s|v'?s|xv|x or v|x and v"): s['xvneg']=1
    if 'dots' in s and neg('dots?'): s['dotneg']=1
    if has('parity'):
        sq=[cell(*m['center']) for m in marks if not m.get('rounded') and m.get('width',0)>=.5 and sum(rgb(m.get('backgroundColor')))<740 and ing(cell(*m['center']))]
        ci=[cell(*m['center']) for m in marks if m.get('rounded') and m.get('width',0)>=.5 and ing(cell(*m['center']))]
        ev=re.search(r'even',r); od=re.search(r'odd',r)
        if ev and not od: s['even']=sorted(set(sq+ci))
        elif od and not ev: s['odd']=sorted(set(sq+ci))
        else: s['even']=sorted(set(sq)); s['odd']=sorted(set(ci))
    if has('sandwich'):
        for m in ovr:
            t=str(m.get('text') or '').strip(); y,x=m['center']
            if t.isdigit():
                if (y<0 or y>9) and 0<x<9: s.setdefault('sandwich',[]).append([int(t),[(i,int(x)) for i in range(9)]])
                elif (x<0 or x>9) and 0<y<9: s.setdefault('sandwich',[]).append([int(t),[(int(y),i) for i in range(9)]])
    if has('little'):
        for a in d.get('arrows',[]):
            w=a.get('wayPoints') or[]
            if len(w)!=2 or (0<=w[0][0]<=9 and 0<=w[0][1]<=9): continue
            dy=1 if w[1][0]>w[0][0] else -1; dx=1 if w[1][1]>w[0][1] else -1
            y,x=w[1]; c=cell(y+dy*.5,x+dx*.5); q=[]
            while ing(c): q.append(c); c=(c[0]+dy,c[1]+dx)
            tx=sorted([m for m in ovr if str(m.get('text') or '').strip().isdigit()],key=lambda m:math.dist(m['center'],w[0]))
            if tx and math.dist(tx[0]['center'],w[0])<1 and q: s.setdefault('little',[]).append([int(tx[0]['text']),q])
    return s
def solve(giv,s,custom=None,limit=25,known=None):
    m=cp_model.CpModel(); R=range(9)
    b={(r,c,v):m.new_bool_var('') for r in R for c in R for v in range(1,10)}
    x={(r,c):sum(v*b[r,c,v] for v in range(1,10)) for r in R for c in R}
    for r in R:
        for c in R: m.add_exactly_one(b[r,c,v] for v in range(1,10))
        for v in range(1,10):
            m.add_exactly_one(b[r,c,v] for c in R); m.add_exactly_one(b[c,r,v] for c in R)
    for g in s['regions']:
        for v in range(1,10): m.add_exactly_one(b[c[0],c[1],v] for c in g)
    for (r,c),v in giv.items(): m.add(b[r,c,v]==1)
    def off(ds,vals=range(1,10)):
        for r in R:
            for c in R:
                for dy,dx in ds:
                    if ing((r+dy,c+dx)):
                        for v in vals: m.add_at_most_one(b[r,c,v],b[r+dy,c+dx,v])
    if s.get('knight'): off([(1,2),(2,1),(1,-2),(2,-1)])
    if s.get('king'): off([(1,1),(1,-1)])
    if s.get('queen'): off([(k,k*e) for k in range(1,9) for e in(1,-1)],s['queen'])
    pair=lambda p,q,ok:[m.add_at_most_one(b[*p,u],b[*q,v]) for u in range(1,10) for v in range(1,10) if not ok(u,v)]
    adj=[((r,c),(r+dy,c+dx)) for r in R for c in R for dy,dx in((0,1),(1,0)) if ing((r+dy,c+dx))]
    if s.get('nonconsec'):
        for p,q in adj: pair(p,q,lambda u,v:abs(u-v)!=1)
    def distinct(cs):
        for v in range(1,10): m.add_at_most_one(b[*c,v] for c in cs)
    for k in s.get('cages',[]):
        m.add(sum(x[c] for c in k['cells'])==k['sum'])
        if len(k['cells'])<=9: distinct(k['cells'])
    for t in s.get('thermos',[]):
        for p,q in zip(t,t[1:]): pair(p,q,(lambda u,v:u<=v) if s.get('slow') else (lambda u,v:u<v))
    for a in s.get('arrows',[]):
        n=len(a['circle']); m.add(sum(x[c] for c in a['path'])==sum(10**(n-1-i)*x[c] for i,c in enumerate(a['circle'])))
    for k in s.get('diag',[]): distinct([(i,i) if k==0 else (i,8-i) for i in R])
    for p in s.get('palindromes',[]):
        for i in range(len(p)//2): pair(p[i],p[-1-i],lambda u,v:u==v)
    for p in s.get('whispers',[]):
        for i,j in zip(p,p[1:]): pair(i,j,lambda u,v:abs(u-v)>=5)
    for p in s.get('renbans',[]):
        cs=list(dict.fromkeys(p)); distinct(cs); lo=m.new_int_var(1,10-len(cs),'')
        for c in cs: m.add(x[c]>=lo); m.add(x[c]<=lo+len(cs)-1)
    dk={}
    for t,p,q in s.get('dots',[]):
        pair(p,q,(lambda u,v:abs(u-v)==1) if t=='w' else (lambda u,v:u==2*v or v==2*u)); dk[frozenset((p,q))]=1
    if s.get('dotneg'):
        for p,q in adj:
            if frozenset((p,q)) not in dk: pair(p,q,lambda u,v:not(abs(u-v)==1 or u==2*v or v==2*u))
    dk={}
    for t,p,q in s.get('xv',[]): pair(p,q,lambda u,v,t=t:u+v==t); dk[frozenset((p,q))]=1
    if s.get('xvneg'):
        for p,q in adj:
            if frozenset((p,q)) not in dk: pair(p,q,lambda u,v:u+v not in(5,10))
    for c in s.get('even',[]): m.add_exactly_one(b[*c,v] for v in(2,4,6,8))
    for c in s.get('odd',[]): m.add_exactly_one(b[*c,v] for v in(1,3,5,7,9))
    for t,cs in s.get('sandwich',[]):
        for i in R:
            for j in R:
                if i!=j:
                    lo,hi=min(i,j),max(i,j); m.add(sum(x[cs[k]] for k in range(lo+1,hi))==t).only_enforce_if(b[*cs[i],1],b[*cs[j],9])
    for t,cs in s.get('little',[]): m.add(sum(x[c] for c in cs)==t)
    if custom: custom(m,b,x,adj,pair,distinct)
    sv=cp_model.CpSolver(); sv.parameters.num_workers=int(os.environ.get('W','1')); sv.parameters.max_time_in_seconds=float(os.environ.get('LIM',limit))
    if known:
        for i,ch in enumerate(known): m.add_hint(b[i//9,i%9,int(ch)],1)
    st=sv.solve(m)
    if st==cp_model.INFEASIBLE: return 0,None
    if st not in(cp_model.OPTIMAL,cp_model.FEASIBLE): return -1,None
    g=''.join(str(next(v for v in range(1,10) if sv.value(b[r,c,v]))) for r in R for c in R)
    m.add_bool_or([~b[i//9,i%9,int(ch)] for i,ch in enumerate(g)])
    m.clear_hints(); st=sv.solve(m)
    return (1 if st==cp_model.INFEASIBLE else 2 if st in(cp_model.OPTIMAL,cp_model.FEASIBLE) else -2),g
def meta_solution(d):
    for c in d.get('cages',[]):
        v=str(c.get('value') or '')
        if v.lower().startswith('solution:'): return re.sub(r'\s','',v[9:])
    return (d.get('metadata') or {}).get('solution')
try: from customs import CUSTOM
except ImportError: CUSTOM={}
def job(o):
    t=time.time()
    try:
        d=rawload(o['pad'])
        if (len(d['cells']),len(d['cells'][0]))!=(9,9): return dict(o,status='not 9x9')
        giv={(r,c):int(x['value']) for r,row in enumerate(d['cells']) for c,x in enumerate(row) if str(x.get('value') or '').isdigit() and 1<=int(x['value'])<=9}
        tags=set(o['tags'])|set(CUSTOM.get(o['pad'],{}).get('tags',[])); tags-=set(CUSTOM.get(o['pad'],{}).get('drop',[]))
        s=extract(d,tags,o['rules']); s.update(CUSTOM.get(o['pad'],{}).get('spec',{})); lz=CUSTOM.get(o['pad'],{}).get('lazy'); s.update(lz() if lz else {}); known=meta_solution(d)
        if known and not re.fullmatch('[1-9]{81}',known): known=None
        n,g=solve(giv,s,CUSTOM.get(o['pad'],{}).get('fn'),known=known)
        return dict(o,status={1:'unique',2:'multiple',0:'none',-1:'timeout',-2:'solved-unproven'}[n],solution=g,known=known,match=(known==g if known and g else None),spec=s,giv=len(giv),secs=round(time.time()-t,1),drawn={k:len(d.get(k) or[]) for k in('lines','arrows','underlays','overlays')})
    except Exception as e: return dict(o,status='error '+repr(e)[:90])
if __name__=='__main__':
    if os.environ.get('SP'): c=[o for o in json.load(open(S+'data/missing2.json')) if not o['unk'] or o['pad'] in CUSTOM]
    else:
        c=[o for o in json.load(open(S+'data/cands.json')) if o['pad'] and (not o['unk'] or o['app'] in('CHESS','MIRACLE')) and (os.path.exists(S+'work/raw/'+o['pad'].replace('/','__')+'.txt') and os.path.getsize(S+'work/raw/'+o['pad'].replace('/','__')+'.txt')>200 or os.path.exists(S+'work/raw_pad/'+o['pad'].replace('/','__')+'.json'))]
    only=set(sys.argv[2:]); c=[o for o in c if not only or o['pad'] in only]
    with Pool(int(os.environ.get('N','4'))) as p: res=p.map(job,c,chunksize=1)
    json.dump(res,open(S+sys.argv[1],'w'))
    import collections; print(collections.Counter(r['status'].split()[0] for r in res), 'mismatch', [r['title'] for r in res if r.get('match') is False])
    for r in res:
        if r['status']!='unique': print(r['pad'],'|',r['title'],'|',r['app'],'|',r['status'],'|',r['tags'],'| g',r.get('giv'),'| known',bool(r.get('known')),r.get('drawn'),r.get('secs'),'|',' / '.join(r['unk'])[:170])
