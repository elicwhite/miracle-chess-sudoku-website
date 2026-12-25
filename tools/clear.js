// The Fill notes button, and digits clearing themselves from notes in their row, column and box.
const L=require('./lib.js');(async()=>{const t=await L.open(8161,{viewport:{width:1280,height:860}});const{p,at}=t;let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
const go=async title=>{const P=L.puzzles().find(q=>q.title==title);await p.goto('http://localhost:8161/');await p.waitForTimeout(400);await p.click('#pk-'+P.pack);await p.click(`.row[data-id="${P.id}"]`);await p.click('#b-play');await p.waitForTimeout(1300);await p.click('.pill');await p.waitForTimeout(550);return P};
const all=()=>p.evaluate(()=>[...document.querySelectorAll('#board .t')].map(n=>n.textContent)),click=async(r,c,o)=>p.mouse.click(...await at(r,c),o),box=(r,c)=>Math.floor(r/3)*3+Math.floor(c/3);
await go('The Miracle Sudoku');await p.click('#g-fill');let a=await all();
// givens: 1 at row 5 column 3, 2 at row 6 column 7
ok('every empty cell filled',a.every(x=>x.length>0));ok('row, column and box',!a[4*9+8].includes('1')&&!a[2].includes('1')&&!a[3*9].includes('1'));
ok("king's and knight's moves",!a[5*9+3].includes('1')&&!a[2*9+1].includes('1'));ok('neighbours not consecutive',!a[4*9+1].includes('2')&&!a[5*9+6-1].includes('3')&&!a[5*9+6-1].includes('1'));ok('an unaffected cell keeps all nine',a[0]=='123456789');
await p.screenshot({path:'shots/fill.png'});
const before=await all();await click(0,0);await p.click('.dig[data-d="7"]');a=await all();
const seen=i=>{const r=Math.floor(i/9),c=i%9;return r==0||c==0||box(r,c)==0};
ok('digit placed',a[0]=='7');ok('gone from its row, column and box',a.every((x,i)=>i==0||!seen(i)||!x.includes('7')));ok('nothing else changed',a.every((x,i)=>i==0||x==(seen(i)?before[i].replace('7',''):before[i])));
await p.click('#b-undo');ok('one undo brings digit and notes back',JSON.stringify(await all())==JSON.stringify(before));await p.click('#b-redo');
await p.click('#t-corner');await click(8,8);await p.click('.dig[data-d="4"]');ok('note removed by hand',!(await all())[80].includes('4'));
const mid=await all();await p.click('#g-fill');a=await all();ok('second press does not bring it back',!a[80].includes('4'));ok("second press clears the king's, knight's and consecutive ones",!a[1*9+2].includes('7')&&!a[1].includes('6')&&!a[1].includes('8')&&mid[1].includes('6'));
// centre notes are cleared too
await p.click('#t-trash');await p.waitForTimeout(500);await p.click('.pill:has-text("Clear")');await p.waitForTimeout(500);await p.click('#t-centre');await click(0,5);await p.click('.dig[data-d="8"]');await p.click('.dig[data-d="3"]');await p.click('#t-big');await click(0,8);await p.click('.dig[data-d="8"]');ok('centre notes cleared',(await all())[5]=='3');
await p.click('.dig[data-d="8"]');await click(8,0);await p.keyboard.press('f');a=await all();ok('F key fills, existing notes kept',a[5]=='3'&&a[0]=='123456789');
// a digit typed over the notes, irregular boxes, and a rule that binds only the 9s
const N=await go("New Year's Miracle");await p.click('#g-fill');const b0=await all(),g=N.spec.regions.find(q=>q.includes(0)),free=g.find(i=>N.given[i]=='.');await click(Math.floor(free/9),free%9);await p.keyboard.press(N.sol[free]);a=await all();ok('irregular boxes',g.every(i=>i==free||N.given[i]!='.'||!a[i].includes(N.sol[free]))&&b0[g.find(i=>i!=free)].includes(N.sol[free]));
await go('Miracle Once Again');await click(4,4);await p.keyboard.press('5');await p.click('#g-fill');a=await all();ok('5 leaves a knight\'s move alone',a[2*9+3].includes('5'));await p.keyboard.press('9');await p.click('#g-fill');a=await all();ok('9 clears a knight\'s move',!a[2*9+3].includes('9'));
console.log(t.errs);await t.done();process.exit(bad||t.errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
