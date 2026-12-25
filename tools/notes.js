// Fill notes on every puzzle at several stages of solving: the right digit must always survive,
// notes the player removed must stay removed, and every special rule must rule something out.
const L=require('./lib.js');(async()=>{const t=await L.open(8160,{viewport:{width:500,height:900}});
const src=require('fs').readFileSync(__dirname+'/../game.js','utf8').replace(/^\{/,'').replace(/\}\s*$/,'').replace("fetch('puzzles.json')","new Promise(()=>{})");
const r=await t.p.evaluate(async src=>{const all=await(await fetch('puzzles.json')).json();const T=new Function(src+';return{set(p,d){P=p;save={};start(p,true);G=blank();d.forEach((v,i)=>{if(!+p.given[i])G.d[i]=v})},allowed:i=>allowed(i),fill:()=>fillNotes(),G:()=>G,main(m){P.main=m}}')();
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;const lost=[],back=[],idle=new Set(all.flatMap(p=>p.main||[]));let boards=0;
for(const p of all)for(const f of[0,.15,.4,.7]){const d=[...p.sol].map((c,i)=>+p.given[i]||(rnd()<f?+c:0));T.set(p,d);boards++;const A=[];for(let i=0;i<81;i++)A.push(d[i]?0:T.allowed(i));
 A.forEach((m,i)=>{if(!d[i]&&!(m>>p.sol[i]&1))lost.push([p.title,i,p.sol[i]])});
 if(p.main){const m=p.main;T.main([]);for(let i=0;i<81;i++)if(!d[i]&&T.allowed(i)!=A[i])m.forEach(k=>idle.delete(k));T.main(m)}
 T.fill();const G=T.G();for(let i=0;i<81;i++)if(!d[i]&&G.c[i]!=A[i])back.push([p.title,i,'first fill']);
 const cut=[];for(let i=0;i<81;i++)if(!d[i]&&rnd()<.3){const m=G.c[i]&-G.c[i];if(m!=G.c[i]){G.c[i]&=~m;cut.push([i,m])}}T.fill();for(const[i,m]of cut)if(T.G().c[i]&m)back.push([p.title,i,'came back'])}
return{boards,lost,back,idle:[...idle]}},src);
console.log(JSON.stringify(r),t.errs);console.log(!r.lost.length&&!r.back.length&&!r.idle.length&&!t.errs.length?'ok   notes on every puzzle':'FAIL notes');await t.done()})().catch(e=>{console.error(e);process.exit(1)});
