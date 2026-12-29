"""Add the puzzles in data/logic_masters.json to the end of puzzles.json as the pack "plain" (run after export.py).
Their only rules are a knight's move (K), a king's move (G) and non-consecutive neighbours (N). Solves every one and stops unless
it has exactly one solution. Givens were read from the puzzle pictures on Logic Masters Germany; the rules text is our own wording."""
import json,os,sys
from concurrent.futures import ThreadPoolExecutor
from ortools.sat.python import cp_model
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
RULE={'K':('knight',"Cells a chess knight's move apart cannot contain the same digit."),'G':('king',"Cells a chess king's move apart cannot contain the same digit."),'KG':(None,"Cells a chess knight's move or king's move apart cannot contain the same digit."),'N':('nonconsec','Orthogonally adjacent cells cannot contain consecutive digits.')}
KIND={'K':'Knight Sudoku','G':'King Sudoku','N':'Non-Consecutive Sudoku','KG':'King Knight Sudoku','KN':'Non-Consecutive Knight Sudoku','KGN':'Miracle Sudoku'}
def solve(x):
    r,g=x['rules'],x['given'];assert len(g)==81 and r in KIND,x['id']
    m=cp_model.CpModel();V=[[m.new_bool_var('') for _ in range(9)] for _ in range(81)]
    for c in range(81): m.add_exactly_one(V[c])
    for q in range(9):
        for u in([q*9+i for i in range(9)],[i*9+q for i in range(9)],[(q//3*3+i//3)*9+q%3*3+i%3 for i in range(9)]):
            for d in range(9): m.add_exactly_one(V[c][d] for c in u)
    far=([(1,1),(1,-1)] if 'G' in r else[])+([(1,2),(2,1),(1,-2),(2,-1)] if 'K' in r else[])
    for y in range(9):
        for x0 in range(9):
            for a,b in far:
                if y+a<9 and 0<=x0+b<9:
                    for d in range(9): m.add_at_most_one(V[y*9+x0][d],V[(y+a)*9+x0+b][d])
            for a,b in((0,1),(1,0)) if 'N' in r else():
                if y+a<9 and x0+b<9:
                    A,B=V[y*9+x0],V[(y+a)*9+x0+b]
                    for d in range(8): m.add_at_most_one(A[d],B[d+1]);m.add_at_most_one(A[d+1],B[d])
    for c,ch in enumerate(g):
        if ch!='.': m.add(V[c][int(ch)-1]==1)
    s=cp_model.CpSolver();s.parameters.num_workers=1;s.parameters.max_time_in_seconds=60
    assert s.solve(m) in(cp_model.OPTIMAL,cp_model.FEASIBLE),x['id']+' has no solution'
    sol=[next(d for d in range(9) if s.value(V[c][d])) for c in range(81)]
    m.add_bool_or(V[c][sol[c]].Not() for c in range(81));assert s.solve(m)==cp_model.INFEASIBLE,x['id']+' may have a second solution'
    return ''.join(str(d+1) for d in sol)
def record(x,sol,n):
    r=x['rules'];spec={RULE[k][0]:1 for k in 'KGN' if k in r};g=81-x['given'].count('.')
    text=['Normal sudoku rules apply.']+[RULE[k][1] for k in(['KG'] if 'K' in r and 'G' in r else[k for k in 'KG' if k in r])+(['N'] if 'N' in r else[])]
    stars=min(8,max(1,2*x['level']-(g>=14)))
    return dict(id='lmd-'+x['id'],pack='plain',title=x['title'],by=x['by'],date=x['date'],kind=KIND[r],stars=stars,given=x['given'],sol=sol,rules=' '.join(text),spec=spec,draw={},lmd=x['lmd'],**({'pad':x['pad']} if 'pad' in x else {}),proof='unique',n=n)
if __name__=='__main__':
    D=json.load(open(S+'data/logic_masters.json'));old=[p for p in json.load(open(S+'puzzles.json')) if p['pack']!='plain']
    with ThreadPoolExecutor(os.cpu_count()) as ex: sols=list(ex.map(solve,D))
    assert not {p['given'] for p in old}&{x['given'] for x in D} and len({(x['given'],x['rules']) for x in D})==len(D),'a puzzle is there twice'
    out=old+[record(x,s,n+1) for n,(x,s) in enumerate(zip(D,sols))]
    with open(S+'puzzles.json','w') as f: f.write('[\n'+',\n'.join(json.dumps(p,ensure_ascii=False,separators=(',',':')) for p in out)+'\n]\n')
    print(len(old),'+',len(D),'=',len(out))
