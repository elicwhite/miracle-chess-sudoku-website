import json,subprocess,time,urllib.parse,os
S=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
os.makedirs(S+'work/sp',exist_ok=True)
m=json.load(open(S+'data/missing2.json'));ok=0;bad=[]
for c in m:
    f=S+'work/sp/'+c['pad'].replace('/','__')+'.txt'
    if os.path.exists(f) and os.path.getsize(f)>200: ok+=1;continue
    r=subprocess.run(['curl','-sSL','-m','15','-A','puzzle-import','-o',f,'-w','%{http_code}','https://sudokupad.app/api/puzzle/'+urllib.parse.quote(c['pad'],safe='/')],capture_output=True,text=True)
    if r.stdout!='200' or os.path.getsize(f)<200: bad.append((c['title'],c['pad'],r.stdout,r.stderr[:120],open(f,errors='replace').read()[:80] if os.path.exists(f) else ''))
    else: ok+=1
    if len(bad)>4 and ok==0: break
    time.sleep(.5)
print(ok,'ok');[print(b) for b in bad]
