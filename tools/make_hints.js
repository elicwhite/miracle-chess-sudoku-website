// Work out the hints for every puzzle: run several of `node tools/make_hints.js` side by side. Writes work/paths/.
// Delete work/paths/*.lock to redo the wording, and *.path to solve again. Add ids such as m2 c40 to redo just those.
// node tools/make_hints.js pack  joins them into hints/<k>.json, ten puzzles a file, which the page loads when a hint is asked for.
const fs=require('fs'),root=__dirname+'/../',P=JSON.parse(fs.readFileSync(root+'puzzles.json'));fs.mkdirSync(root+'work/paths',{recursive:true});
if(process.argv[2]=='pack'){fs.rmSync(root+'hints',{recursive:true,force:true});fs.mkdirSync(root+'hints');let n=0,b=0;for(let k=0;k*10<P.length;k++){const o={};P.slice(k*10,k*10+10).forEach((p,i)=>{o[p.id]=JSON.parse(fs.readFileSync(`${root}work/paths/${k*10+i}.json`)).hints;n+=o[p.id].length});const s=JSON.stringify(o);b+=s.length;fs.writeFileSync(`${root}hints/${k}.json`,s)}console.log('hints',n,'bytes',b);process.exit()}
const L=require('./logic.js'),W=require('./words.js'),O=require('./openings.js'),Ru=JSON.parse(fs.readFileSync(root+'work/rules.json')),dir=root+'work/paths/';const ids=process.argv.slice(2);
// workers share the list: each takes the next puzzle nobody has started. Solved paths are kept, so new wording doesn't need new solving.
const thin=(k,v)=>k=='set'?{set:v.id}:k=='u'?{unit:v.i}:k=='g'?{clue:v.id}:k=='base'||k=='cover'?v.map(u=>u.i):k=='pre'?undefined:v&&v.buffer?[...v]:v;
const wide=(s,M)=>{const o={...s};if(o.set)o.set=M.sets[o.set.set];if(o.u)o.u=M.units[o.u.unit];if(o.g)o.g=M.groups[o.g.clue];for(const k of['base','cover'])if(o[k])o[k]=o[k].map(i=>M.units[i]);return o};
for(let i=0;i<P.length;i++){const p=P[i];if(ids.length&&!ids.includes(p.pack[0]+p.n))continue;if(!ids.length)try{fs.closeSync(fs.openSync(dir+i+'.lock','wx'))}catch{continue}
 try{let r;const f=dir+i+'.path';if(fs.existsSync(f)&&!ids.length){const q=JSON.parse(fs.readFileSync(f)),M=L.build(p,Ru[p.id]);r={M,out:q.out.map(s=>wide(s,M)),stuck:q.stuck,ms:q.ms}}
  else{r=L.path(p,Ru[p.id],{open:O[p.id]});fs.writeFileSync(f,JSON.stringify({stuck:r.stuck,ms:r.ms,out:r.out.map(s=>Object.fromEntries(Object.entries(s).map(([k,v])=>[k,thin(k,v)])))}))}
  const H=W(p,r),M=r.M,c={};H.forEach(h=>c[h.t]=(c[h.t]||0)+1);
 // each hint: technique, question, reasoning, cells to mark, digits it places, notes it removes
 const hints=H.map(h=>[h.t,h.q,h.a,h.r,h.ns||(h.n===undefined?[]:[h.n]),h.e||[]]);
 // what each step rests on, for tools/check_hints.py
 const N=s=>M.sets[s].nodes,proof=r.out.filter(s=>s.t!='stuck'&&s.t!='hand').map(s=>({t:s.t,C:[...s.C],sets:(s.uses||[]).map(N),gs:(s.gs||[]).map(g=>{const G=M.groups[g];return{t:G.t,cells:G.cells,sums:G.sums,mod:G.mod,tot:G.tot}}),els:s.t=='hidden'||s.t=='naked'?null:s.els,n:s.n}));
 const far=[];for(let a=0;a<729;a++)for(let b=a+1;b<729;b++)if(M.inc[a*729+b]>=10&&M.inc[a*729+b]<20)far.push([a,b]);
 fs.writeFileSync(`${dir}${i}.json`,JSON.stringify({id:p.id,hints,proof,far,stuck:r.stuck,count:c}));console.log(p.pack[0]+p.n,p.title,'| hints',H.length,'| stuck',r.stuck,'| what-if',c.trial||0,'|',r.ms+'ms')}catch(e){console.log('ERR',p.pack[0]+p.n,p.title,e.message,e.stack.split('\n').slice(1,3).join())}}
