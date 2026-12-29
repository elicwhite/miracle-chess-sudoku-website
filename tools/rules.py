"""Read every rule out of the solver's own model, so the hint paths rest on the same rules that proved each solution.
Writes work/rules.json: per puzzle, the pairs of candidates that exclude each other, the "exactly one of these" sets that are not
a plain cell, row, column or box, and the sums. A candidate is cell*9+digit-1."""
import json,os,sys,base64
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; sys.path.insert(0,S+'tools')
import build
from build import *
from customs import CUSTOM
class Stop(Exception): pass
cap={}
class Grab:
    parameters=type('x',(),{})()
    def solve(self,m): cap['m']=m; raise Stop
cp_model.CpSolver=Grab
cells=lambda q:[divmod(i,9) for i in q]
BOX=[[(b//3*3+i//3,b%3*3+i%3) for i in range(9)] for b in range(9)]
def model(p):
    s=p['spec'];d=dict(regions=[cells(r) for r in s['regions']] if 'regions' in s else BOX)
    for k in('knight','king','queen','nonconsec','diag','slow'):
        if s.get(k): d[k]=s[k]
    for k in('thermos','palindromes','whispers','renbans'):
        if s.get(k): d[k]=[cells(q) for q in s[k]]
    if s.get('cages'): d['cages']=[dict(sum=a,cells=cells(c)) for a,c in s['cages']]
    if s.get('arrows'): d['arrows']=[dict(circle=cells(a),path=cells(b)) for a,b in s['arrows']]
    for k in('dots','xv'):
        if s.get(k): d[k]=[(t,divmod(a,9),divmod(b,9)) for t,a,b in s[k]]
    for k in('even','odd'):
        if s.get(k): d[k]=cells(s[k])
    for k in('sandwich','little'):
        if s.get(k): d[k]=[(t,cells(c)) for t,c in s[k]]
    c=CUSTOM.get(p.get('pad'),{}); fn=c.get('fn')
    for k in('dotneg','xvneg'):
        if FULL.get(p.get('pad'),{}).get(k): d[k]=1
    try: solve({},d,fn)
    except Stop: pass
    return cap['m'].proto
FULL={}
def main():
    out={}
    for p in json.load(open(S+'puzzles.json')):
        pr=model(p); ex=[0]*729; sets=[]; sums=[]; other={}
        reg=[tuple(r*9+c for r,c in q) for q in ([cells(r) for r in p['spec']['regions']] if 'regions' in p['spec'] else BOX)]
        plain={tuple(i*9+v for v in range(9)) for i in range(81)}|{tuple(r*81+c*9+v for c in range(9)) for r in range(9) for v in range(9)}|{tuple(r*81+c*9+v for r in range(9)) for c in range(9) for v in range(9)}|{tuple(sorted(i*9+v for i in q)) for q in reg for v in range(9)}
        for c in pr.constraints:
            kind='at_most_one' if c.has_at_most_one() else 'exactly_one' if c.has_exactly_one() else 'linear' if c.has_linear() else 'other'
            if kind in('at_most_one','exactly_one'):
                g=sorted(getattr(c,kind).literals)
                if any(not 0<=x<729 for x in g): other[kind]=other.get(kind,0)+1; continue
                for a in g:
                    for b in g:
                        if a!=b: ex[a]|=1<<b
                if kind=='exactly_one' and tuple(g) not in plain and g not in sets: sets.append(g)
            elif kind=='linear' and not c.enforcement_literal:
                V=list(c.linear.vars);K=list(c.linear.coeffs);D=list(c.linear.domain); by={}
                for v,k in zip(V,K): by.setdefault(v//9 if 0<=v<729 else -1,{})[v%9+1]=by.get(v//9 if 0<=v<729 else -1,{}).get(v%9+1,0)+k
                if -1 in by or D[0]!=D[-1]: other['linear var/range']=other.get('linear var/range',0)+1; continue
                if len(V)==1 and K==[1] and D[0]==1: continue
                co=[];rhs=D[0];good=True
                for i,q in by.items():
                    ks=[q.get(v,0) for v in range(1,10)]; k=ks[1]-ks[0]; o=ks[0]-k
                    if any(ks[v]!=k*(v+1)+o for v in range(9)): good=False;break
                    co.append([i,k]);rhs-=o
                if good: sums.append([rhs,co])
                else: other['linear partial']=other.get('linear partial',0)+1
            else: other[kind+('/if' if c.enforcement_literal else '')]=other.get(kind+('/if' if c.enforcement_literal else ''),0)+1
        out[p['id']]=dict(ex=base64.b64encode(b''.join(x.to_bytes(92,'little') for x in ex)).decode(),sets=sets,sums=sums,other=other)
        if other: print(p['title'],other,p['spec'].keys()-{'knight','king','cages','arrows','little'})
        given=p['spec']
        n=len(given.get('cages',[]))+len(given.get('arrows',[]))+len(given.get('little',[]))
        if len(sums)!=n: print('  sums in model',len(sums),'in spec',n,p['title'])
        if sets: print('  extra sets',len(sets),p['title'])
    json.dump(out,open(S+'work/rules.json','w'))
main()
