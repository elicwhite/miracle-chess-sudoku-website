"""Prove the handwritten openings in openings.js: python3 tools/check_openings.py. Each puzzle is modelled from its written rules alone."""
import itertools,json,os
from ortools.sat.python import cp_model
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; P={p['id']:p for p in json.load(open(S+'puzzles.json'))}
CELLS=[(r,c) for r in range(9) for c in range(9)]; BOX=lambda b:[(b//3*3+i//3,b%3*3+i%3) for i in range(9)]
JUMPS=[(1,2),(2,1),(1,-2),(2,-1)]; KING=[(0,1),(1,0),(1,1),(1,-1)]
def grid():
    m=cp_model.CpModel(); x={(r,c,d):m.new_bool_var('') for r,c in CELLS for d in range(1,10)}
    for q in CELLS: m.add_exactly_one(x[(*q,d)] for d in range(1,10))
    for u in [[(r,c) for c in range(9)] for r in range(9)]+[[(r,c) for r in range(9)] for c in range(9)]+[BOX(b) for b in range(9)]:
        for d in range(1,10): m.add_exactly_one(x[(*q,d)] for q in u)
    return m,x
def count(m,x,sol):                                        # solutions up to two, and whether the puzzle's own is one of them
    n=0; own=False
    while n<2:
        s=cp_model.CpSolver(); s.parameters.num_workers=4; r=s.solve(m)
        if r==cp_model.INFEASIBLE: break
        g=[next(d for d in range(1,10) if s.value(x[(*q,d)])) for q in CELLS]; n+=1; own|=''.join(map(str,g))==sol
        m.add_bool_or([x[(*q,d)].Not() for q,d in zip(CELLS,g)])
    return n,own
ok=True
def say(name,v): global ok; ok&=bool(v); print('ok  ' if v else 'FAIL',name)
# Miracle Once Again
p=P['NbqQ2HhP4P']; m,x=grid(); k={q:m.new_bool_var('') for q in CELLS}
for r,c in CELLS:
    if r<8: m.add_implication(k[r,c],k[r+1,c])
    for a,b in KING+JUMPS:
        if (r+a,c+b) in k: m.add_at_most_one(x[r,c,9],x[r+a,c+b,9])
    m.add_bool_or([x[r,c,9].Not()]+[x[r+s*i,c+t*i,9] for i in range(1,9) for s in(1,-1) for t in(1,-1) if (r+s*i,c+t*i) in k])
for b in range(9): m.add(sum(k[q] for q in BOX(b))==b+1)
for d in range(1,10):
    z=[]
    for q in CELLS: w=m.new_bool_var(''); m.add_multiplication_equality(w,[k[q],x[(*q,d)]]); z.append(w)
    m.add(sum(z)==d*m.new_bool_var(''))
say('Miracle Once Again has one solution, the one in puzzles.json',count(m,x,p['sol'])==(1,True))
fit=[]
for h in (a+b+c for a in itertools.permutations([7,4,1]) for b in itertools.permutations([8,5,2]) for c in itertools.permutations([9,6,3])):
    n=[(9-h[c],c) for c in range(9)]; d=lambda a,b:(abs(a[0]-b[0]),abs(a[1]-b[1]))
    if all(max(d(a,b))>1 and sorted(d(a,b))!=[1,2] and True for a,b in itertools.combinations(n,2)) and all(any(a!=b and d(a,b)[0]==d(a,b)[1] for b in n) for a in n): fit.append(h)
say('only one order of the piles suits the 9s',fit==[(1,4,7,2,5,8,3,6,9)])
# Threes in the Corners: the second thermometer from each row, with the first on the main diagonal
p=P['7cpn3mkodg']; found=[]
for r0 in (1,2,3):
    m,x=grid(); v=lambda r,c:sum(d*x[r,c,d] for d in range(1,10))
    for r,c in CELLS:
        if r==c: m.add(x[r,c,r+1]==1)
        if p['given'][r*9+c]!='.': m.add(x[r,c,int(p['given'][r*9+c])]==1)
        for a,b in JUMPS:
            if r+a<9 and 0<=c+b<9:
                for d in range(1,10): m.add_at_most_one(x[r,c,d],x[r+a,c+b,d])
    for i in range(5): m.add(v(r0+i,i)<v(r0+i+1,i+1))
    found.append(count(m,x,p['sol']))
say('Threes in the Corners works only from r2c1, with one solution',found==[(1,True),(0,False),(0,False)])
raise SystemExit(not ok)
