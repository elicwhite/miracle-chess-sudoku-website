import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from build import *
M={o['pad']:o for o in json.load(open(S+'data/missing2.json'))}
R={}
for k in range(4):
    for o in json.load(open(S+f'data/sp_{k}.json')): R[o['pad']]=o
def viol(sol,s):
    x={(r,c):int(sol[r*9+c]) for r in range(9) for c in range(9)};e={}
    adj=[((r,c),(r+a,c+b)) for r in range(9) for c in range(9) for a,b in((0,1),(1,0)) if ing((r+a,c+b))]
    def add(k,v):
        if v:e[k]=v[:4]
    add('regions',[g for g in s['regions'] if len({x[tuple(c)] for c in g})<9])
    add('nonconsec',[p for p in adj if abs(x[p[0]]-x[p[1]])==1] if s.get('nonconsec') else[])
    for t,ds in(('knight',[(1,2),(2,1),(1,-2),(2,-1)]),('king',[(1,1),(1,-1)])):
        if s.get(t): add(t,[(r,c) for r in range(9) for c in range(9) for a,b in ds if ing((r+a,c+b)) and x[r,c]==x[r+a,c+b]])
    add('cages',[(k['sum'],k['cells'][0],sum(x[tuple(c)] for c in k['cells'])) for k in s.get('cages',[]) if sum(x[tuple(c)] for c in k['cells'])!=k['sum'] or len({x[tuple(c)] for c in k['cells']})<len(k['cells'])])
    add('thermos',[t for t in s.get('thermos',[]) if any(not x[tuple(a)]<x[tuple(b)] for a,b in zip(t,t[1:]))])
    add('arrows',[a for a in s.get('arrows',[]) if int(''.join(str(x[tuple(c)]) for c in a['circle']))!=sum(x[tuple(c)] for c in a['path'])])
    add('pal',[p for p in s.get('palindromes',[]) if [x[tuple(c)] for c in p]!=[x[tuple(c)] for c in p][::-1]])
    add('whisp',[p for p in s.get('whispers',[]) if any(abs(x[tuple(a)]-x[tuple(b)])<5 for a,b in zip(p,p[1:]))])
    add('renban',[[x[tuple(c)] for c in p] for p in s.get('renbans',[]) if max(x[tuple(c)] for c in p)-min(x[tuple(c)] for c in p)!=len({tuple(c) for c in p})-1])
    add('dots',[(t,p,q,x[tuple(p)],x[tuple(q)]) for t,p,q in s.get('dots',[]) if not(abs(x[tuple(p)]-x[tuple(q)])==1 if t=='w' else 2 in(x[tuple(p)]/x[tuple(q)],x[tuple(q)]/x[tuple(p)]))])
    add('xv',[(t,p,q,x[tuple(p)]+x[tuple(q)]) for t,p,q in s.get('xv',[]) if x[tuple(p)]+x[tuple(q)]!=t])
    add('little',[(t,c[0],sum(x[tuple(q)] for q in c)) for t,c in s.get('little',[]) if t!=sum(x[tuple(q)] for q in c)])
    if s.get('diag'): add('diag',[k for k in s['diag'] if len({x[i,i if k==0 else 8-i] for i in range(9)})<9])
    e['neg']=[k for k in('dotneg','xvneg') if s.get(k)]
    return e
if __name__=='__main__':
    for p,o in R.items():
        if o['status']!='unique':
            print('##',p,o['title'],'|',o['status'],o['tags'],{k:(len(v) if isinstance(v,list) else v) for k,v in o['spec'].items()} if 'spec' in o else '');print(M[p]['rules'])
            if o.get('known'):print('  VIOL',viol(o['known'],o['spec']))
