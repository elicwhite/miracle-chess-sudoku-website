"""Check every hint on its own: python tools/check_hints.py <part> <of>. Using only the cells, areas and clues a step rests on, and the
rules read out of the solver's model, each digit it removes must be impossible, and each digit it places must be the only one."""
import json,os,sys,base64,time
from ortools.sat.python import cp_model
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
P=json.load(open(S+'puzzles.json')); RU=json.load(open(S+'work/rules.json')); part,of=int(sys.argv[1]),int(sys.argv[2])
steps=claims=0; bad=[]; missing=0; t0=time.time()
for ix in range(part,len(P),of):
    f=f'{S}work/paths/{ix}.json'
    if not os.path.exists(f): missing+=1; continue
    d=json.load(open(f)); p=P[ix]; ex=base64.b64decode(RU[p['id']]['ex']); far={}
    for a,b in d['far']: far.setdefault(a,set()).add(b); far.setdefault(b,set()).add(a)
    clash=lambda a,b: ex[a*92+(b>>3)]>>(b&7)&1 or b in far.get(a,())
    filled=set(i for i in range(81) if p['given'][i]!='.')
    for h in d['hints']:                                   # the page's own copy: right digits, nothing needed removed, every cell filled once
        for n in h[4]:
            if int(p['sol'][n//9])!=n%9+1 or n//9 in filled: bad.append((p['title'],'wrong or repeated digit',h[1]))
            filled.add(n//9)
        if any(int(p['sol'][n//9])==n%9+1 for n in h[5]): bad.append((p['title'],'removes the right digit',h[1]))
        if 'undefined' in h[1]+h[2] or 'NaN' in h[1]+h[2] or not h[2] and h[0]!='stuck': bad.append((p['title'],'text',h[1],h[2]))
    if len(filled)!=81: bad.append((p['title'],'does not reach the end',len(filled)))
    for s in d['proof']:
        steps+=1; C=s['C']; alive=lambda n:C[n//9]>>(n%9+1)&1
        if s['els'] is None:                               # a digit: every other option in its area or cell must already be ruled out
            q=[n for n in s['sets'][0] if alive(n)]; claims+=1
            if q!=[s['n']]: bad.append((p['title'],s['t'],q))
            continue
        for e in s['els']:
            claims+=1; m=cp_model.CpModel(); v={}
            def var(n):
                if n not in v: v[n]=m.new_bool_var('')
                return v[n]
            for st in s['sets']: m.add_exactly_one([var(n) for n in st if alive(n)])
            for g in s['gs']:
                for c in g['cells']: m.add_exactly_one([var(c*9+k) for k in range(9) if C[c]>>(k+1)&1])
                x=lambda c:sum((k+1)*v[c*9+k] for k in range(9) if c*9+k in v)
                for t,co in g.get('sums') or []: m.add(sum(k*x(g['cells'][i]) for i,k in co)==t)
                if g.get('mod'): z=m.new_int_var(0,30,''); m.add(sum(x(c) for c in g['cells'])==g['mod']*z)
                if g['t']=='sandwich':
                    for i in range(9):
                        for j in range(9):
                            a,b=v.get(g['cells'][i]*9),v.get(g['cells'][j]*9+8)
                            if i!=j and a is not None and b is not None: m.add(sum(x(g['cells'][k]) for k in range(min(i,j)+1,max(i,j)))==g['tot']).only_enforce_if(a,b)
            m.add(var(e)==1); L=list(v)
            for i,a in enumerate(L):
                for b in L[:i]:
                    if clash(a,b): m.add_at_most_one(v[a],v[b])
            sv=cp_model.CpSolver(); sv.parameters.num_workers=1; sv.parameters.max_time_in_seconds=10
            if sv.solve(m)!=cp_model.INFEASIBLE: bad.append((p['title'],s['t'],e//9,e%9+1))
print(json.dumps(dict(puzzles=len(range(part,len(P),of))-missing,missing=missing,steps=steps,claims=claims,bad=len(bad),seconds=round(time.time()-t0)))); [print(b) for b in bad[:12]]
