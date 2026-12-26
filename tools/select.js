// Selecting cells highlights the cells that every selected one sees. The five grids are read off a recording of the original (S selected, # lit).
const L=require('./lib.js');(async()=>{const t=await L.open(8163,{viewport:{width:402,height:874},deviceScaleFactor:2});const{p,at}=t;let bad=0;const ok=(n,v,x='')=>{console.log(v?'ok  ':'FAIL',n,v?'':x);if(!v)bad++};
const SEEN=[[5,6,`......#.. ......#.. ......#.. .....#### ....#.### ######S## ....#.#.# .....###. ......#..`],
 [4,6,`......#.. ......#.. ......#.. ......### ....#.S## ....#.S## ......#.. ......#.. ......#..`],
 [3,6,`......#.. ......#.. ......#.. ......S## ....#.S## ......S## ......#.. ......#.. ......#..`],
 [4,7,`......... ......... ......#.. ......S## ....#.SS# ......S## ......#.. ......... .........`],
 [5,8,`......... ......... ......... ......S## ......SS# ......S#S ......#.. ......... .........`]];
const grid=()=>p.evaluate(()=>{const o=Array.from({length:9},()=>Array(9).fill('.')),U=+document.querySelector('#board').viewBox.baseVal.width/9;for(const r of document.querySelectorAll('#board rect')){const f=r.getAttribute('fill'),k={'#2f4d61':'#','#25647a':'S','#257b79':'='}[f];if(k&&+r.getAttribute('opacity'))o[Math.floor((+r.getAttribute('y')+U/2)/U)][Math.floor((+r.getAttribute('x')+U/2)/U)]=k}return o.map(r=>r.join('')).join(' ')});
const go=async P=>{await p.goto('http://localhost:8163/');await p.waitForTimeout(300);await p.click('#pk-'+P.pack);await p.click(`.row[data-id="${P.id}"]`);await p.click('#b-play');await p.waitForTimeout(1000);if(await p.$('#pop.on'))await p.click('.pill:has-text("Close")');await p.waitForTimeout(500)};
const free=(P,l)=>l.every(([r,c])=>P.given[r*9+c]=='.'),K=L.puzzles().find(P=>P.pack=='chess'&&P.spec.knight&&!P.spec.king&&!P.spec.queen&&!P.spec.diag&&!P.spec.regions&&!P.spec.cages&&!P.spec.apart&&free(P,SEEN));
await go(K);await p.click('#t-multi');for(const[r,c,want]of SEEN){await p.mouse.click(...await at(r,c));const g=await grid();ok(`after r${r+1}c${c+1}`,g==want,'\n'+g.replaceAll(' ','\n'));if(r==4&&c==7)await p.screenshot({path:'shots/select.png'})}
// taking a cell out widens it again, and nothing selected means nothing lit
await p.mouse.click(...await at(5,8));ok('one taken out again',await grid()==SEEN[3][2],await grid());await p.keyboard.press('Escape');ok('nothing selected',!/[#S]/.test(await grid()));
// cells with nothing in common, and a drag
await p.mouse.click(...await at(0,0));await p.mouse.click(...await at(4,4));await p.mouse.click(...await at(8,8));ok('three far apart have nothing in common',!(await grid()).includes('#'),await grid());await p.keyboard.press('Escape');await p.click('#t-big');
let[x,y]=await at(0,0);await p.mouse.move(x,y);await p.mouse.down();for(const c of[1,2])await p.mouse.move(...await at(0,c),{steps:4});await p.mouse.up();ok('dragging along r1c1 to r1c3',await grid()=='SSS###### ###...... ###...... ......... ......... ......... ......... ......... .........',await grid());
ok('the page can\'t slide sideways',await p.evaluate(()=>{document.body.scrollLeft=200;document.documentElement.scrollLeft=200;return document.body.scrollLeft+document.documentElement.scrollLeft})==0);
// the setting turns it off
await p.click('#g-set');await p.waitForTimeout(500);await p.click('.set:has-text("Highlight seen cells")');await p.keyboard.press('Escape');await p.waitForTimeout(500);ok('the setting turns it off',!(await grid()).includes('#'));
console.log(t.errs);await t.done();process.exit(bad||t.errs.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
