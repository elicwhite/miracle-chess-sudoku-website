import json,re,sys,collections,os
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
B=S+'work/dl/ctc-sudokus/data/'
P=json.load(open(B+'puzzles.json'))['items']; R=json.load(open(B+'rules.json')); S=json.load(open(B+'solutions.json'))
PAT=[
 ('normal',r"^(normal|classic|standard)[^.]*(rules?|rlues)[^.]*(app?l[yi]|aplly)[^.]*$|^\(?(ie|i\.e\.)?\s*place the digits (from )?1( through|-| to |–)\s*9[^.]*$"),
 ('knight',r"knight"),('king',r"\b(?:anti-?)?king'?s?\b(?! cobra)"),('queen',r"queen"),
 ('nonconsec',r"non-?consecutive|(cannot|can't|not|never|may not)[^.]*consecutive|consecutive[^.]*(cannot|can't|not|never)"),
 ('thermo',r"thermo"),('killer',r"\bcages?\b|killer"),('arrow',r"\barrows?\b"),('sandwich',r"sandwich|between the 1 and the 9"),
 ('kropki',r"(white|black) (dot|circle)"),('xv',r"\b[xv]\b[^.]*sum|sum to (5|10)"),('diag',r"diagonals?\b[^.]*(repeat|1 to 9|1-9|once)"),
 ('parity',r"(grey|gray|shaded|square|circle)[^.]*(even|odd)"),('little',r"outside the grid[^.]*diagonal"),
 ('palin',r"palindrom"),('renban',r"(purple|pink|magenta) line|renban"),('whisper',r"green line|whisper"),
]
out=[]
for p in P:
    r=' '.join(R.get(str(p[0]),'').split()).replace('’',"'").lower()
    sents=[s.strip() for s in re.split(r"(?<!ie)(?<!eg)(?<!i\.e)[.;!]\s*",r) if s.strip()]
    tags=set(); unk=[]
    for s in sents:
        hit=[t for t,pt in PAT if re.search(pt,s)]
        if hit: tags.update(hit)
        elif re.search(r"not (all|every)|digits (may|can|cannot) repeat|may repeat|can repeat|good luck|^ie |^eg ",s): tags.add('misc')
        else: unk.append(s)
    chess=tags&{'knight','king','queen','nonconsec'}
    if p[4] in('CHESS','MIRACLE') or chess:
        out.append(dict(id=p[0],date=p[1],title=p[2],setter=p[3],app=p[4],pad=p[6],diff=p[8],sol=S.get(p[6]),tags=sorted(tags-{'normal','misc'}),unk=unk,rules=' '.join(R.get(str(p[0]),'').split())))
json.dump(out,open(sys.argv[1],'w'))
clean=[o for o in out if not o['unk']]
print(len(out),'candidates;',len(clean),'fully recognised;', sum(o['app'] in('CHESS','MIRACLE') for o in clean),'of them app-tagged')
print(collections.Counter(tuple(o['tags']) for o in clean).most_common(60))
for o in clean:
    if o['app'] not in('CHESS','MIRACLE'): print(o['id'],o['title'],'|',o['setter'],'|',o['app'],o['tags'],'|',o['rules'][:260])
