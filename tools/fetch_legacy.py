import json,urllib.request,urllib.parse,time,os,sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.makedirs('work/raw',exist_ok=True)
c=[o for o in json.load(open('data/cands.json')) if o['pad']]
def go(o):
    f='work/raw/'+o['pad'].replace('/','__')+'.txt'
    if os.path.exists(f) and os.path.getsize(f)>200: return o['pad'],'have'
    u='https://firebasestorage.googleapis.com/v0/b/sudoku-sandbox.appspot.com/o/'+urllib.parse.quote(o['pad'],safe='')+'?alt=media'
    try:
        d=urllib.request.urlopen(u,timeout=20).read(); open(f,'wb').write(d); time.sleep(.1); return o['pad'],'ok'
    except urllib.error.HTTPError as e: time.sleep(.1); return o['pad'],e.code
    except Exception as e: return o['pad'],repr(e)[:80]
with ThreadPoolExecutor(8) as ex: r=dict(ex.map(go,c))
import collections; print(collections.Counter(r.values()))
clean=[o for o in c if not o['unk'] or o['app'] in('CHESS','MIRACLE')]
print('wanted',len(clean),'legacy',sum(r[o['pad']] in('ok','have') for o in clean))
miss=[o for o in clean if r[o['pad']] not in('ok','have')]
json.dump(miss,open('data/missing.json','w'))
print(len(miss)); 
for o in miss: print(o['date'],o['pad'],o['title'],o['tags'])
