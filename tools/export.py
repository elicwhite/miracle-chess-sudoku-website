"""Merge solver results into puzzles.json for the page (one record per line)."""
import json,re,sys,os,glob
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
sys.path.insert(0,S+'tools')
from build import rawload
res={}
for f in sys.argv[2:]:
    for o in json.load(open(S+f)):
        k=o['pad']; 
        if k not in res or res[k]['status']!='unique': res[k]=o
extra=[]
for v,t in(('king','King'),('queen','Queen')):
    p=S+f'data/res_{v}.json'
    if os.path.exists(p):
        o=json.load(open(p))[0]; o['key']=o['pad']+'-'+v; o['title']+=f' ({t})'; extra.append(o)
if 'Rn6FtF2n9j' in res: res['Rn6FtF2n9j']['title']+=' (Knight)'
# setter's solutions that solve.py could not settle; check_openings.py has since proved the first one unique
KNOWN_OK={'NbqQ2HhP4P','6QfQ4hB79q','Pbh6rNGPdg','2QrQPp6qPp'}|set(json.load(open(S+'data/known_ok.json')) if os.path.exists(S+'data/known_ok.json') else [])
KIND={'hfpFTGNLrr':'Dutch Miracle Sudoku','dHq6Q9nhhd':'Miracle Triomino Sudoku','2ftJ4jLbDG':'Miracle Indexing Sudoku','4RQ9rbpmjT':'Miracle Magic Square Sudoku','BLJqNdB389':'Miracle Junior Sudoku','NbqQ2HhP4P':'Miracle Circles Sudoku','6QfQ4hB79q':'Anti Ratio Miracle Sudoku','Pbh6rNGPdg':'Friendly Indexing Miracle Sudoku','6B6T8TLbFH':'Disjoint Knight Sudoku','MFRjh3MF9t':'Kings and Queens Sudoku','bqmqD4gF9q':'Knight Sums King Sudoku','PTD4mDNqnJ':'King Sums Sudoku','Fb3fH2MB6n':'Difference Knight Sudoku','F4nDB4d9h7':'No Five or Ten King Knight Sudoku','DGHdjmJQnH':'Prime Magic King Sudoku','Qd8gJRm7Fh':'Full Rank King Sudoku','2QrQPp6qPp':'Yin Yang Knight Sudoku',
 'jMnJTDq86t':'Magic Square Knight Sudoku','HhPLM3MnRH':'Magic Square Thermo Knight Sudoku','HGN6gMR3pM':'Magic Square Thermo King Sudoku','NRTGGTJhn8':'Magic Square Knight Sudoku'}
KIND.update(json.load(open(S+'data/kinds.json')) if os.path.exists(S+'data/kinds.json') else {})
NAMES=[('killer','Killer'),('thermo','Thermo'),('arrow','Arrow'),('sandwich','Sandwich'),('little','Little Killer'),('diag','Diagonal'),('kropki','Kropki'),('xv','XV'),('palin','Palindrome'),('renban','Renban'),('whisper','Whispers'),('parity','Even Odd')]
STAR={'EASY':2,'MEDIUM':4,'HARD':6,'VERY HARD':8,'':4,None:4}
n=lambda c:c[0]*9+c[1]
def hx(v):
    """any css hex colour -> #rrggbb over white; fully clear -> ''"""
    h=str(v or '').lstrip('#')
    if not re.fullmatch('[0-9a-fA-F]{3,8}',h): return ''
    if len(h) in(3,4): h=''.join(c*2 for c in h)
    if len(h)==8:
        a=int(h[6:],16)/255
        if a==0: return ''
        h=''.join('%02x'%round(int(h[i:i+2],16)*a+255*(1-a)) for i in(0,2,4))
    return '#'+h[:6]
def enc(s):
    o={}
    for k in('knight','king','nonconsec','queen','diag','slow'):
        if s.get(k): o[k]=s[k]
    std=[sorted(b//3*27+b%3*3+i//3*9+i%3 for i in range(9)) for b in range(9)]
    rg=sorted(sorted(n(c) for c in g) for g in s['regions'])
    if rg!=sorted(std): o['regions']=rg
    if s.get('cages'): o['cages']=[[c['sum'],[n(x) for x in c['cells']]] for c in s['cages']]
    if s.get('arrows'): o['arrows']=[[[n(x) for x in a['circle']],[n(x) for x in a['path']]] for a in s['arrows']]
    for k in('thermos','palindromes','whispers','renbans'):
        if s.get(k): o[k]=[[n(x) for x in p] for p in s[k]]
    for k in('dots','xv'):
        if s.get(k): o[k]=[[t,n(a),n(b)] for t,a,b in s[k]]
    for k in('even','odd'):
        if s.get(k): o[k]=[n(x) for x in s[k]]
    for k in('sandwich','little'):
        if s.get(k): o[k]=[[t,[n(x) for x in c]] for t,c in s[k]]
    return o
NOT_CHESS={'Qd8gJRm7Fh'}  # 'ranKING' was matched as a king rule
def rules_for(o):
    v=o.get('key','').rsplit('-',1)[-1] if o['pad']=='Rn6FtF2n9j' else None
    if o['pad']=='Rn6FtF2n9j':
        r={'king':"Identical digits cannot be a chess king's move apart.",'queen':"9s cannot be a chess queen's move apart."}.get(v,"Identical digits cannot be a chess knight's move apart.")
        return 'Normal sudoku rules apply. '+r+' The setter made this grid to work with three different chess rules, so it appears here as three levels.'
    if o['title'].strip()=='Antiknight' and not re.search('knight',o['rules'],re.I): return "Normal sudoku rules apply. Cells a chess knight's move apart cannot contain the same digit."
    if o['pad']=='k1h02y7ke0':
        t=re.sub(r'\s*\(Please note[^)]*\)\.?','',o['rules']); assert t!=o['rules']; return t.replace('white squares','light squares').replace('each white diagonal','each light diagonal')
    return o['rules']
# grid-wide rules that only a few puzzles have: names are the keys of MAIN in game.js (plus 'threes')
MAIN={'rLNbnB6FnD':'noDouble','9n35i2v0ov':'noDouble','F4nDB4d9h7':'noFiveTen','BLJqNdB389':'noFiveTen','hfpFTGNLrr':'dutch','6QfQ4hB79q':'antiRatio','z44mcyjr8y':'eleven','mgfzel558v':'oneOrEight',
 '6B6T8TLbFH':'disjoint','MFRjh3MF9t':'distance','q7nxdos135':'boxKnight','e65gt211wt':'knightSums','pblc50fmga':'evenBishop','k1h02y7ke0':'lightBishop','cveeva5iz3':'daniel','n837muu8j6':'wrapNines',
 '2ftJ4jLbDG':'indexing','james-sinclair/159-miracle':'indexing159','Pbh6rNGPdg':'friendly','94c0vtokc3':'ordered','dHq6Q9nhhd':'threes'}
APART={'yymnj1pfww','rit0vqqp1o'}  # cages with no total whose digits still may not repeat
def spec_for(o,s,G):
    e=enc(s)
    if o['pad']=='NbqQ2HhP4P': e.pop('king');e.pop('knight');e['nines']=1  # its king and knight rules bind only the 9s
    if o['pad'] in APART: e['apart']=[g[1] for g in G if not g[0]]; assert e['apart']
    return e
def chess_ok(sol,s):
    M=([(1,1),(1,-1)] if s.get('king') else[])+([(1,2),(2,1),(1,-2),(2,-1)] if s.get('knight') else[])
    return all(sol[r*9+c]!=sol[(r+a)*9+c+b] for r in range(9) for c in range(9) for a,b in M if r+a<9 and 0<=c+b<9)
out=[]
for o in list(res.values())+extra:
    ok=o['status']=='unique' or (o['pad'] in KNOWN_OK and o.get('known'))
    if not ok or o['pad'] in NOT_CHESS: continue
    d=rawload(o['pad']); s=o['spec']; sol=o['solution'] if o['status']=='unique' else o['known']
    giv=''.join(str(x.get('value')) if str(x.get('value') or '').isdigit() and 1<=int(x['value'])<=9 else '.' for r in d['cells'] for x in r)
    assert chess_ok(sol,s),o['title']
    assert all(g in('.',sol[i]) for i,g in enumerate(giv)),o['title']
    cs=d.get('cellSize') or 64; rnd=lambda w:[[round(a,2),round(b,2)] for a,b in w]
    draw={}
    L=[[rnd(l['wayPoints']),hx(l.get('color')) or '#CFCFCF',round((l.get('thickness') or 2)/cs,3)] for l in d.get('lines',[]) if len(l.get('wayPoints') or[])>1]
    A=[[rnd(l['wayPoints']),hx(l.get('color')) or '#CFCFCF',round((l.get('thickness') or 2)/cs,3),l.get('headLength') or .3] for l in d.get('arrows',[]) if len(l.get('wayPoints') or[])>1]
    def mk(m):
        t=str(m.get('text') or '').strip(); 
        if not t and not hx(m.get('backgroundColor')) and not hx(m.get('borderColor')): return None
        return [round(m['center'][0],2),round(m['center'][1],2),round(m.get('width',.25),2),round(m.get('height',.25),2),1 if m.get('rounded') else 0,hx(m.get('backgroundColor')),hx(m.get('borderColor')),t,round((m.get('fontSize') or 16)/cs,2),hx(m.get('color'))]
    U=[x for x in map(mk,d.get('underlays',[])) if x]; V=[x for x in map(mk,d.get('overlays',[])) if x]
    G=[[str(c.get('value') or ''),[n(x) for x in c['cells']]] for c in d.get('cages',[]) if c.get('cells') and not c.get('hidden') and not str(c.get('value') or '').lower().startswith(('title','author','rules','solution'))]
    if o['pad']=='k1h02y7ke0':  # BISHOPSGATE: its white squares must be the light ones on a dark board
        dk={(int(u[0]),int(u[1])) for u in U}; assert len(dk)==40
        U=[[r+.5,c+.5]+U[0][2:] for r in range(9) for c in range(9) if (r,c) not in dk]
    for k,v in(('l',L),('a',A),('u',U),('o',V),('g',G)):
        if v: draw[k]=v
    tags=set(o['tags'])
    if o['pad']=='Rn6FtF2n9j': tags={o.get('key','x-knight').split('-')[1]}
    if s.get('queen'): tags.add('queen')
    chess=[t for t in('king','knight','queen') if s.get(t)]
    nc=bool(s.get('nonconsec')); pack='miracle' if nc or o['app']=='MIRACLE' else 'chess'
    ex=[nm for t,nm in NAMES if t in tags and not(t=='diag' and not s.get('diag')) and not(t=='kropki' and not s.get('dots')) and not(t=='xv' and not s.get('xv')) and not(t=='little' and not s.get('little'))]
    if o['pad'] in KIND: kind=KIND[o['pad']]
    elif nc and s.get('king') and s.get('knight'): kind=' '.join(ex+['Miracle Sudoku'])
    else: kind=' '.join((['Non-Consecutive'] if nc else[])+ex+[{'king':'King','knight':'Knight','queen':'Queen'}[c] for c in chess]+['Sudoku'])
    g=81-giv.count('.'); st=STAR.get(o['diff'],4); st+=1 if g==0 and st<8 else 0; st-=1 if g>=14 else 0
    out.append(dict(id=o.get('key',o['pad']).replace('/','__'),pack=pack,title=o['title'].strip(),by=(o['setter'] or 'Unknown').replace('Michell Lee','Mitchell Lee'),date=o['date'],kind=kind,stars=max(1,st),given=giv,sol=sol,rules=rules_for(o),spec=spec_for(o,s,G),draw=draw,ctc=o['id'],pad=o['pad'],proof='unique' if o['status']=='unique' or o['pad']=='NbqQ2HhP4P' else 'setter'))
    if o['pad'] in MAIN: out[-1]['main']=[MAIN[o['pad']]]
out.sort(key=lambda p:(p['pack']!='miracle',p['date'],p['id']))
c={}
for p in out: c[p['pack']]=c.get(p['pack'],0)+1; p['n']=c[p['pack']]
with open(sys.argv[1],'w') as f: f.write('[\n'+',\n'.join(json.dumps(p,ensure_ascii=False,separators=(',',':')) for p in out)+'\n]\n')
import collections
print(c,os.path.getsize(sys.argv[1])); 
for k,v in collections.Counter((p['pack'],p['kind']) for p in out).most_common(80): print(v,k)
