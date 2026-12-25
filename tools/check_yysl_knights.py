"""YYSL Knights keeps its setter's solution: check that it fits every rule, including a legal shading."""
import json,os
from ortools.sat.python import cp_model
P={p['title']:p for p in json.load(open(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'+'puzzles.json'))}
def base(s,king,knight):
    g=[s[i*9:i*9+9] for i in range(9)];ok=all(len(set(r))==9 for r in g) and all(len({g[r][c] for r in range(9)})==9 for c in range(9)) and all(len({g[b//3*3+i//3][b%3*3+i%3] for i in range(9)})==9 for b in range(9))
    mv=([(1,1),(1,-1)] if king else[])+([(1,2),(2,1),(1,-2),(2,-1)] if knight else[])
    return ok and all(not(0<=r+a<9 and 0<=c+b<9) or g[r][c]!=g[r+a][c+b] for r in range(9) for c in range(9) for a,b in mv),g
p=P['YYSL Knights'];ok,g=base(p['sol'],0,1);print('yysl base',ok)
s=p['sol'];cages=[c[1][0] for c in p['draw']['g']];dots=[(a,b) for _,a,b in p['spec']['dots']]
print('dots consecutive',all(abs(int(s[a])-int(s[b]))==1 for a,b in dots))
m=cp_model.CpModel();x=[m.NewBoolVar(f'x{i}') for i in range(81)]
for a,b in dots:m.Add(x[a]+x[b]==1)
for r in range(8):
    for c in range(8):
        q=[x[r*9+c],x[r*9+c+1],x[r*9+c+9],x[r*9+c+10]];m.Add(sum(q)>=1);m.Add(sum(q)<=3)
for i in cages:
    seen=[]
    for dr,dc in((0,1),(1,0),(0,-1),(-1,0)):
        r,c=i//9+dr,i%9+dc;prev=None
        while 0<=r<9 and 0<=c<9:
            j=r*9+c;same=m.NewBoolVar('');m.Add(x[j]==x[i]).OnlyEnforceIf(same);m.Add(x[j]!=x[i]).OnlyEnforceIf(same.Not())
            v=same
            if prev is not None:
                v=m.NewBoolVar('');m.AddMinEquality(v,[same,prev])
            seen.append(v);prev=v;r+=dr;c+=dc
    m.Add(1+sum(seen)==int(s[i]))
def comps(v,k):
    left={i for i in range(81) if v[i]==k};out=[]
    while left:
        st=[left.pop()];co=set(st)
        while st:
            i=st.pop()
            for j in([i-9,i+9]+([i-1] if i%9 else[])+([i+1] if i%9<8 else[])):
                if j in left:left.discard(j);co.add(j);st.append(j)
        out.append(co)
    return out
nb=lambda i:[j for j in([i-9,i+9]+([i-1] if i%9 else[])+([i+1] if i%9<8 else[])) if 0<=j<81]
sv=cp_model.CpSolver();sv.parameters.max_time_in_seconds=20
for it in range(400):
    st=sv.Solve(m)
    if st not in(2,4):print('no shading',sv.StatusName(st));break
    v=[sv.Value(q) for q in x];bad=False
    for k in(0,1):
        cs=comps(v,k)
        if len(cs)>1:
            bad=True
            for co in cs:
                other=[i for i in range(81) if v[i]==k and i not in co]
                bd={j for i in co for j in nb(i)}-co;lit=(lambda q:q if k else q.Not())
                # if co all k and some other cell k, boundary must contain k
                m.AddBoolOr([lit(x[i]).Not() for i in co]+[lit(x[j]) for j in bd]+[lit(x[other[0]]).Not()])
    if not bad:print('shading found after',it);print('\n'.join(''.join('#.'[v[r*9+c]] for c in range(9)) for r in range(9)));break
