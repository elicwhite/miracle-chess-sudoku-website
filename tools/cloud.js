// Saves with a stand-in for the page's private store: play on one "device", open on a second with empty localStorage.
const L=require('./lib.js');(async()=>{const store={};const ok=(n,v)=>console.log(v?'ok  ':'FAIL',n);
const mk=async port=>{const t=await L.open(port,{viewport:{width:392,height:853}});await t.p.exposeFunction('__set',(k,v)=>{store[k]=v});await t.p.exposeFunction('__all',()=>Object.entries(store));
await t.p.addInitScript(()=>{const snap=(id,d)=>({id,exists:true,data:()=>Object.freeze(d)});window.claude={use:async n=>n=='user'?{id:async()=>'u1'}:n=='db'?{collection:p=>({get:async()=>({metadata:{fromCache:false},docs:(await __all()).map(([k,d])=>snap(k,d))}),doc:i=>({set:async d=>{if(p!='data/users/u1')throw 1;await __set(i,d)}})})}:null}});await t.p.reload();await t.p.waitForTimeout(700);return t};
const P=L.puzzles().find(q=>q.title=='The Miracle Sudoku');
const go=async t=>{await t.p.click('#pk-miracle');await t.p.waitForTimeout(300);await t.p.click(`.row[data-id="${P.id}"]`)};
const a=await mk(8141);await go(a);await a.p.click('#b-play');await a.p.waitForTimeout(1300);await a.p.click('.pill');await a.p.waitForTimeout(500);await a.p.mouse.click(...await a.at(0,0));await a.p.keyboard.press('4');await a.p.waitForTimeout(5000);
ok('saved to store '+Object.keys(store),Object.keys(store).includes('p-'+P.id));
const b=await mk(8142);await go(b);ok('second device offers Resume',await b.p.textContent('#b-play')=='Resume');await b.p.click('#b-play');await b.p.waitForTimeout(1300);await b.p.click('.pill');await b.p.waitForTimeout(500);
ok('digit carried over',await b.p.evaluate(()=>document.querySelectorAll('#board .t')[0].textContent)=='4');console.log(a.errs,b.errs);await a.done();await b.done()})();
