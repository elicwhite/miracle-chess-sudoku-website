// A solver that only takes steps a person could follow. It knows named sudoku techniques, looks for the simplest one that
// works, and keeps the steps that lead to the next digit. A candidate is cell*9+digit-1.
const cellOf=n=>Math.floor(n/9),dig=n=>n%9+1,node=(i,d)=>i*9+d-1,R=i=>Math.floor(i/9),K=i=>i%9;
const BITS=Array.from({length:1024},(_,m)=>[1,2,3,4,5,6,7,8,9].filter(d=>m>>d&1)),cnt=m=>BITS[m].length;
const CODE={cell:20,row:1,col:2,box:3,diag:4,cage:5,knight:6,king:7,queen:8,seq:9,thermo:10,dot:11,xv:12,green:13,pal:14,renban:15,special:16};
const page=require('fs').readFileSync(__dirname+'/../game.js','utf8'),MAINSRC=page.slice(page.indexOf('const beside='),page.indexOf('const threes='));
const mainRules=P=>new Function('P',MAINSRC+';return MAIN')(P);
const box9=()=>Array.from({length:9},(_,b)=>Array.from({length:9},(_,i)=>(Math.floor(b/3)*3+Math.floor(i/3))*9+b%3*3+i%3));
function build(P,rules){const sp=P.spec,N=729,inc=new Uint8Array(N*N),units=[],groups=[];
 const put=(a,b,c)=>{if(!inc[a*N+b])inc[a*N+b]=inc[b*N+a]=c};
 const pair=(i,j,f,c)=>{for(let d=1;d<10;d++)for(let e=1;e<10;e++)if(!f(d,e))put(node(i,d),node(j,e),c)};
 const apart=(q,c)=>{for(const i of q)for(const j of q)if(i<j)pair(i,j,(d,e)=>d!=e,c)};
 for(let i=0;i<81;i++)for(let d=1;d<10;d++)for(let e=d+1;e<10;e++)put(node(i,d),node(i,e),CODE.cell);
 for(let k=0;k<9;k++){units.push({kind:'row',n:'row '+(k+1),s:'r'+(k+1),c:Array.from({length:9},(_,i)=>k*9+i)},{kind:'col',n:'column '+(k+1),s:'c'+(k+1),c:Array.from({length:9},(_,i)=>i*9+k)})}
 (sp.regions||box9()).forEach((q,b)=>units.push({kind:'box',n:(sp.regions?'region ':'box ')+(b+1),s:(sp.regions?'region ':'box ')+(b+1),c:q}));
 units.forEach(u=>apart(u.c,CODE[u.kind]));
 for(const k of sp.diag||[]){const c=Array.from({length:9},(_,i)=>k?i*9+8-i:i*10);units.push({kind:'diag',n:k?'the diagonal from top right to bottom left':'the diagonal from top left to bottom right',s:'the diagonal',c});apart(c,CODE.diag)}
 for(const[t,cs]of sp.cages||[])if(cs.length<=9){apart(cs,CODE.cage);if(cs.length==9)units.push({kind:'cage',n:'the nine-cell cage at '+rc(Math.min(...cs)),s:'the cage',c:cs})}
 for(const cs of sp.apart||[]){apart(cs,CODE.cage);if(cs.length==9)units.push({kind:'cage',n:'the nine-cell cage at '+rc(Math.min(...cs)),s:'the cage',c:cs})}
 const hop=(ds,c,only)=>{for(let i=0;i<81;i++)for(const[a,b]of ds){const r=R(i)+a,k=K(i)+b;if(r>=0&&r<9&&k>=0&&k<9)for(const d of only||BITS[1022])put(node(i,d),node(r*9+k,d),c)}};
 const KN=[[1,2],[2,1],[1,-2],[2,-1]],KG=[[1,1],[1,-1]];
 if(sp.knight||sp.nines)hop(KN,CODE.knight,sp.nines&&[9]);if(sp.king||sp.nines)hop(KG,CODE.king,sp.nines&&[9]);
 if(sp.queen)hop(Array.from({length:8},(_,k)=>[[k+1,k+1],[k+1,-k-1]]).flat(),CODE.queen,sp.queen);
 const near=[];for(let i=0;i<81;i++){if(K(i)<8)near.push([i,i+1]);if(R(i)<8)near.push([i,i+9])}
 if(sp.nonconsec)for(const[a,b]of near)pair(a,b,(d,e)=>Math.abs(d-e)!=1,CODE.seq);
 const G=(o)=>{o.id=groups.length;groups.push(o)};
 for(const t of sp.thermos||[]){for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++)pair(t[i],t[j],sp.slow?(d,e)=>d<=e:(d,e)=>e-d>=j-i,CODE.thermo);G({t:'thermo',cells:t,lvl:1,slow:!!sp.slow})}
 for(const[t,a,b]of sp.dots||[]){pair(a,b,t=='w'?(d,e)=>Math.abs(d-e)==1:(d,e)=>d==2*e||e==2*d,CODE.dot);G({t:'dot',col:t,cells:[a,b],lvl:1})}
 for(const[t,a,b]of sp.xv||[]){pair(a,b,(d,e)=>d+e==t,CODE.xv);G({t:'xv',tot:t,cells:[a,b],lvl:1})}
 for(const t of sp.whispers||[]){for(let i=1;i<t.length;i++)pair(t[i-1],t[i],(d,e)=>Math.abs(d-e)>=5,CODE.green);G({t:'green',cells:[...new Set(t)],lvl:1})}
 for(const t of sp.palindromes||[])for(let i=0;i<t.length>>1;i++){pair(t[i],t[t.length-1-i],(d,e)=>d==e,CODE.pal);G({t:'pal',cells:[t[i],t[t.length-1-i]],lvl:1})}
 for(const q of sp.renbans||[]){const t=[...new Set(q)];for(const i of t)for(const j of t)if(i<j)pair(i,j,(d,e)=>d!=e&&Math.abs(d-e)<t.length,CODE.renban);if(t.length>1&&t.length<9)G({t:'renban',cells:t,lvl:t.length<4?1:2})}
 const sum=(o,tot,cs,co)=>G({...o,cells:cs,sums:[[tot,cs.map((_,i)=>[i,co?co[i]:1])]],lvl:o.lvl||(cs.length<4?1:cs.length<6?2:3)});
 for(const[t,cs]of sp.cages||[])if(cs.length<9)sum({t:'cage',tot:t},t,cs);
 for(const[ci,pa]of sp.arrows||[])sum({t:'arrow',circle:ci,path:pa},0,[...ci,...pa],[...(ci.length==2?[10,1]:[1]),...pa.map(()=>-1)]);
 for(const[t,cs]of sp.little||[])sum({t:'little',tot:t},t,cs);
 // the 45 rule: a row, column or box (or two or three in a line) adds up to 45 each, so cages can pin down the leftover cells
 if(sp.cages){const L=[];for(const kind of['row','col','box']){const u=units.filter(q=>q.kind==kind);for(let a=0;a<9;a++)for(let n=1;n<4;n++){if(a+n>9||kind=='box'&&sp.regions&&n>1)break;if(kind=='box'&&n==2&&a%3==2)continue;if(kind=='box'&&n==3&&a%3)continue;L.push(u.slice(a,a+n))}
   if(kind=='box'&&!sp.regions)for(let a=0;a<6;a++)L.push([u[a],u[a+3]])}
  const seen=new Set();for(const us of L){const Q=new Set(us.flatMap(u=>u.c));let tot=45*us.length;const left=new Set(Q),out=[];const cov=new Set();for(const[t,cs]of sp.cages){if(cs.some(i=>cov.has(i)))continue;const i=cs.filter(q=>Q.has(q)),o=cs.filter(q=>!Q.has(q));if(!i.length||o.length>i.length||o.length>3)continue;tot-=t;i.forEach(q=>{left.delete(q);cov.add(q)});o.forEach(q=>{out.push(q);cov.add(q)})}
   const cs=[...left,...out];if(!cs.length||cs.length>3||left.size==Q.size)continue;const key=cs.join();if(seen.has(key))continue;seen.add(key);
   sum({t:'45',lvl:cs.length==1?2:3,us,inn:[...left],out},tot,cs,[...[...left].map(()=>1),...out.map(()=>-1)])}}
 // rules that only one puzzle has come from the solver's own model
 const ex=Buffer.from(rules.ex,'base64');let special=0,extra=0;
 for(let a=0;a<N;a++)for(let b=0;b<N;b++){const x=ex[a*92+(b>>3)]>>(b&7)&1;if(x&&!inc[a*N+b]){inc[a*N+b]=CODE.special;special++}}
 const MAIN=mainRules(P);for(const k of P.main||[])if(MAIN[k])for(let a=0;a<N;a++)for(let b=0;b<N;b++){const i=cellOf(a),j=cellOf(b);if(i!=j&&!inc[a*N+b]&&MAIN[k](dig(a),dig(b),R(i),K(i),R(j),K(j))){inc[a*N+b]=inc[b*N+a]=CODE.special;special++}}
 const only=[];if((P.main||[]).includes('threes'))for(let i=0;i<9;i++){only.push([i*10,1<<i+1|1<<9-i]);for(let j=i+1;j<9;j++)pair(i*10,j*10,(d,e)=>i==4||j==4||(d==i+1)==(e==j+1),CODE.special)}
 const known=new Set(groups.filter(g=>g.sums).map(g=>g.sums[0][0]+'|'+g.sums[0][1].map(([i,c])=>g.cells[i]+':'+c).sort().join()));
 const own=[];for(const[t,co]of rules.sums){const q=co.filter(x=>x[1]);if(!q.length)continue;const k=s=>s*t+'|'+q.map(([i,c])=>i+':'+s*c).sort().join();if(!known.has(k(1))&&!known.has(k(-1))&&!known.has(('-'+k(1)).replace('-0','0')))own.push([t,q])}
 if(own.length==8&&own.every(([t,q])=>t==15&&q.length==3)){const cs=[...new Set(own.flatMap(([,q])=>q.map(x=>x[0])))].sort((a,b)=>a-b);G({t:'magic',cells:cs,sums:own.map(([t,q])=>[t,q.map(([i,c])=>[cs.indexOf(i),c])]),lvl:1})}
 else for(const[t,q]of own){if(q.length>9||q.every(x=>x[1]==0))continue;G({t:'own',cells:q.map(x=>x[0]),sums:[[t,q.map((x,i)=>[i,x[1]])]],lvl:q.length<6?2:3})}
 for(const[t,cs]of sp.sandwich||[])G({t:'sandwich',tot:t,cells:cs,lvl:2});
 if((P.main||[]).includes('threes'))for(let i=0;i<81;i++)for(const[a,b]of[[0,1],[1,0],[1,1],[1,-1]]){const r=R(i)+2*a,c=K(i)+2*b;if(r<9&&c>=0&&c<9)G({t:'threes',cells:[i,i+a*9+b,i+2*(a*9+b)],mod:3,lvl:1})}
 // strong sets: exactly one candidate of each is true
 const sets=[];for(let i=0;i<81;i++)sets.push({k:'c',cell:i,nodes:[0,1,2,3,4,5,6,7,8].map(d=>i*9+d)});
 for(const u of units)for(let d=1;d<10;d++)sets.push({k:'u',u,d,nodes:u.c.map(i=>node(i,d))});
 for(const s of rules.sets){const cs=[...new Set(s.map(cellOf))];if(cs.length==1)continue;const ds=[...new Set(s.map(dig))];sets.push({k:'x',nodes:s,cs,ds})}
 if((P.main||[]).includes('antiRatio'))for(let b=0;b<9;b++)for(let l=0;l<3;l++)for(let q=0;q<3;q++){const r0=Math.floor(b/3)*3,c0=b%3*3,h=[0,1,2].map(i=>(r0+l)*9+c0+i),w=[0,1,2].map(i=>(r0+i)*9+c0+l),A=[1,2,3].map(x=>x+3*q),Z=[q+1,q+4,q+7];sets.push({k:'x',cs:h,ds:Z,nodes:h.flatMap(i=>Z.map(d=>node(i,d)))},{k:'x',cs:w,ds:A,nodes:w.flatMap(i=>A.map(d=>node(i,d)))})}
 // an even or odd cell is a strong set inside one cell
 const base=new Uint16Array(81).fill(1022),shape={};for(const s of rules.sets){const cs=[...new Set(s.map(cellOf))];if(cs.length==1){let m=0;s.forEach(n=>m|=1<<dig(n));base[cs[0]]&=m;shape[cs[0]]=m}}
 for(const[i,m]of only){base[i]&=m;shape[i]=m}if((P.main||[]).includes('antiRatio'))for(const i of[0,8,72,80]){base[i]&=~8;shape[i]=1022&~8}
 sets.forEach((s,i)=>s.id=i);const setsOf=Array.from({length:N},()=>[]);sets.forEach(s=>s.nodes.forEach(n=>setsOf[n].push(s.id)));
 const weak=Array.from({length:N},(_,a)=>{const o=[];for(let b=0;b<N;b++)if(inc[a*N+b])o.push(b);return Uint16Array.from(o)});
 const conf=new Uint16Array(N*81);for(let a=0;a<N;a++)for(const b of weak[a])conf[a*81+cellOf(b)]|=1<<dig(b);
 units.forEach((u,i)=>u.i=i);const sid=(u,d)=>81+u.i*9+d-1;return{sid,memo:groups.map(()=>new Map()),P,inc,units,groups,sets,setsOf,weak,conf,base,shape,special}}
const rc=i=>`r${R(i)+1}c${K(i)+1}`;

/* which digits of each cell appear in some way of completing a clue */
function support(M,g,C){const key=g.cells.map(c=>C[c]).join(),mm=M.memo[g.id];let r=mm.get(key);if(!r){r=support0(M,g,C);if(mm.size>4000)mm.clear();mm.set(key,r)}return r}
function support0(M,g,C){const n=g.cells.length,ok=new Array(n).fill(0),{conf}=M;let nodes=0;
 if(g.t=='sandwich')return sandwich(M,g,C);
 const pos=new Map(g.cells.map((c,i)=>[c,i])),v=new Array(n).fill(0),S=g.sums||[];
 const ord=(m)=>{let b=-1,k=99;for(let i=0;i<n;i++)if(!v[i]){const q=cnt(m[i]);if(q<k){k=q;b=i}}return b};
 const fits=m=>{for(let z=0;z<S.length;z++){const t=S[z][0];let lo=0,hi=0;for(const[c,cl]of g.cliques[z]){let a=0,b=0,u=0;for(const i of cl){const w=v[i]?1<<v[i]:m[i];if(!w)return false;u|=w;a+=BITS[w][0];b+=BITS[w][BITS[w].length-1]}if(cl.length>1){const U=BITS[u];if(U.length<cl.length)return false;let x=0,y=0;for(let k=0;k<cl.length;k++){x+=U[k];y+=U[U.length-1-k]}a=Math.max(a,x);b=Math.min(b,y)}lo+=Math.min(a*c,b*c);hi+=Math.max(a*c,b*c)}if(lo>t||hi<t)return false}
  if(g.mod&&v.every(Boolean)&&v.reduce((a,b)=>a+b,0)%g.mod)return false;return true};
 const go=m=>{if(++nodes>4000)return null;if(!fits(m))return false;const i=ord(m);if(i<0){for(let k=0;k<n;k++)ok[k]|=1<<v[k];return true}
  for(const d of BITS[m[i]]){v[i]=d;const q=m.slice(),nd=node(g.cells[i],d);let bad=false;for(let k=0;k<n&&!bad;k++)if(!v[k]){q[k]&=~conf[nd*81+g.cells[k]];if(!q[k])bad=true}else if(k!=i&&conf[nd*81+g.cells[k]]>>v[k]&1)bad=true;
   const r=bad?false:go(q);v[i]=0;if(r!==false)return r}return false};
 const start=g.cells.map(c=>C[c]);
 if(!g.cliques)g.cliques=S.map(([,q])=>{const left=q.map(([i,c])=>({i,c})),out=[];while(left.length){const a=left.shift(),cl=[a];for(let k=0;k<left.length;){const b=left[k];if(b.c==a.c&&cl.every(x=>conf[node(g.cells[x.i],5)*81+g.cells[b.i]]>>5&1&&conf[node(g.cells[x.i],1)*81+g.cells[b.i]]>>1&1)){cl.push(b);left.splice(k,1)}else k++}out.push([a.c,cl.map(x=>x.i)])}return out});
 for(let i=0;i<n;i++)for(const d of BITS[start[i]]){if(ok[i]>>d&1)continue;const m=start.slice();v.fill(0);v[i]=d;const nd=node(g.cells[i],d);let bad=false;for(let k=0;k<n;k++)if(k!=i){m[k]&=~conf[nd*81+g.cells[k]];if(!m[k])bad=true}m[i]=1<<d;if(bad)continue;nodes=0;const r=go(m);v[i]=0;if(r===null)ok[i]|=1<<d}
 return ok}
function sandwich(M,g,C){const n=9,ok=new Array(9).fill(0),m=g.cells.map(c=>C[c]);
 for(let a=0;a<9;a++)for(let b=0;b<9;b++){if(a==b||!(m[a]>>1&1)||!(m[b]>>9&1))continue;const lo=Math.min(a,b),hi=Math.max(a,b),inn=[],out=[];for(let i=0;i<9;i++)if(i>lo&&i<hi)inn.push(i);else if(i!=a&&i!=b)out.push(i);
  const all=[...inn,...out],v=[];const rec=(k,used,s)=>{if(k==inn.length&&s!=g.tot)return false;if(s>g.tot&&k<=inn.length)return false;if(k==all.length){all.forEach((i,q)=>ok[i]|=1<<v[q]);ok[a]|=2;ok[b]|=512;return true}
   let any=false;for(const d of BITS[m[all[k]]&~used]){if(d==1||d==9)continue;v[k]=d;if(rec(k+1,used|1<<d,k<inn.length?s+d:s))any=true;}return any};
  rec(0,0,0)}
 return ok}

class State{constructor(M){this.M=M;this.C=new Uint16Array(81).fill(1022);this.v=new Uint8Array(81);this.who=new Int32Array(729).fill(-1);this.steps=[]}
 copy(){const s=new State(this.M);s.C.set(this.C);s.v.set(this.v);s.who.set(this.who);return s}
 alive(n){return this.C[cellOf(n)]>>dig(n)&1}
 place(i,d){this.v[i]=d;const n=node(i,d);this.C[i]=1<<d;for(const w of this.M.weak[n])this.C[cellOf(w)]&=~(1<<dig(w))}
 homes(s){return s.nodes.filter(n=>this.alive(n))}
 done(s){return s.nodes.some(n=>this.v[cellOf(n)]==dig(n))}
 common(q){const{weak,inc}=this.M;return[...weak[q[0]]].filter(w=>this.alive(w)&&!this.v[cellOf(w)]&&q.every(x=>inc[x*729+w]))}
 step(o){const id=this.steps.length;o.id=id;o.C=this.C.slice();o.els=o.els.filter(n=>this.alive(n));if(!o.els.length)return false;
  const P=this.M.P;for(const n of o.els)if(+P.sol[cellOf(n)]==dig(n))throw Error(`${P.title}: ${o.t} removes ${dig(n)} from ${rc(cellOf(n))}`);
  o.pre=o.pre||this.premises(o);for(const n of o.els){this.C[cellOf(n)]&=~(1<<dig(n));this.who[n]=id}this.steps.push(o);return true}
 premises(o){const q=new Set();for(const s of o.uses||[])for(const n of this.M.sets[s].nodes)if(!this.alive(n)&&this.who[n]>=0)q.add(this.who[n]);
  for(const g of o.gs||[])for(const c of this.M.groups[g].cells)for(let d=1;d<10;d++)if(!this.alive(node(c,d))&&this.who[node(c,d)]>=0)q.add(this.who[node(c,d)]);return q}
}
const unitOf=(M,f)=>M.units.filter(f);
/* placements */
function singles(S){const{M}=S,o=[];for(const s of M.sets){if(S.done(s))continue;const h=S.homes(s);if(h.length==1){const n=h[0];if(!S.v[cellOf(n)])o.push({t:s.k=='c'?'naked':'hidden',set:s,n,uses:[s.id]})}else if(!h.length)throw Error(M.P.title+': empty set')}return o}
/* techniques, easiest first: each returns true if it changed anything */
const T={
 locked(S){const{M}=S;let ch=false;for(const s of M.sets){if(s.k=='c'||S.done(s))continue;const h=S.homes(s);if(h.length<2||h.length>7)continue;let q=S.common(h);if(!q.length)continue;
   const cs=h.map(cellOf);if(s.k=='u'){for(const u of M.units){if(u==s.u||!cs.every(i=>u.c.includes(i)))continue;const e=q.filter(n=>dig(n)==s.d&&u.c.includes(cellOf(n)));if(e.length){ch=S.step({t:'locked',lv:1,uses:[s.id],set:s,h,u,els:e})||ch;q=q.filter(n=>!e.includes(n))}}}
   if(q.length)for(const code of new Set(q.map(n=>dig(n)==s.d?0:1))){const e=q.filter(n=>(dig(n)==s.d?0:1)==code);ch=S.step({t:'common',lv:1.4,uses:[s.id],set:s,h,els:e})||ch}}return ch},
 clue(S,lv){const{M}=S;let ch=false;for(const g of M.groups){if(g.lvl!=lv||g.cells.every(c=>S.v[c]))continue;const ok=support(M,g,S.C),e=[];g.cells.forEach((c,i)=>{if(!S.v[c])for(const d of BITS[S.C[c]&~ok[i]])e.push(node(c,d))});if(e.length)ch=S.step({t:'clue',lv:lv+(g.cells.length>2?.5:0),gs:[g.id],g,ok,els:e})||ch}return ch},
 force(S){const{M}=S;let ch=false;for(let i=0;i<81;i++){if(S.v[i])continue;const k=cnt(S.C[i]);if(k<2||k>3)continue;const h=BITS[S.C[i]].map(d=>node(i,d)),q=S.common(h);if(q.length)ch=S.step({t:'force',lv:2,uses:[i],cell:i,h,els:q})||ch}return ch},
 naked(S,k){const{M}=S;let ch=false;const seen=new Set();for(const u of M.units){const q=u.c.filter(i=>!S.v[i]&&cnt(S.C[i])<=k&&cnt(S.C[i])>1);const go=(a,p,m)=>{if(p.length==k){if(cnt(m)!=k)return;const key=[...p].sort().join();if(seen.has(key))return;const e=[];for(const d of BITS[m]){const h=p.filter(i=>S.C[i]>>d&1).map(i=>node(i,d));for(const n of S.common(h))if(!p.includes(cellOf(n)))e.push(n)}if(e.length){seen.add(key);ch=S.step({t:'naked'+k,lv:k==2?1.6:k==3?2.4:3.5,uses:p,cells:[...p],m,u,els:[...new Set(e)]})||ch}return}
   for(let j=a;j<q.length;j++){const z=m|S.C[q[j]];if(cnt(z)<=k)go(j+1,[...p,q[j]],z)}};go(0,[],0)}return ch},
 hidden(S,k){const{M}=S;let ch=false;for(const u of M.units){const D=[];for(let d=1;d<10;d++){const s=M.sets[M.sid(u,d)];if(S.done(s))continue;const h=S.homes(s).map(cellOf);if(h.length>1&&h.length<=k)D.push([d,h,s.id])}
   const go=(a,p,cs)=>{if(p.length==k){if(cs.size!=k)return;const e=[],m=p.reduce((x,q)=>x|1<<q[0],0);for(const c of cs)for(const d of BITS[S.C[c]&~m])e.push(node(c,d));if(e.length)ch=S.step({t:'hidden'+k,lv:k==2?2:3,uses:p.map(q=>q[2]),cells:[...cs].sort((a,b)=>a-b),m,u,els:e})||ch;return}for(let j=a;j<D.length;j++){const z=new Set([...cs,...D[j][1]]);if(z.size<=k)go(j+1,[...p,D[j]],z)}};go(0,[],new Set())}return ch},
 fish(S,k){const{M}=S;let ch=false;const kinds=['row','col','box'];for(let d=1;d<10;d++)for(const A of kinds)for(const B of kinds){if(A==B)continue;const U=unitOf(M,u=>u.kind==A).map(u=>({u,s:M.sets[M.sid(u,d)]})).filter(x=>!S.done(x.s)).map(x=>({...x,h:S.homes(x.s).map(cellOf)})),V=unitOf(M,u=>u.kind==B);
   const go=(a,p,cov)=>{if(cov.size>k)return;if(p.length==k){if(cov.size!=k)return;const hs=new Set(p.flatMap(x=>x.h)),e=[...cov].flatMap(j=>V[j].c).filter(i=>!hs.has(i)&&!S.v[i]&&S.C[i]>>d&1).map(i=>node(i,d));if(e.length)ch=S.step({t:'fish'+k,lv:k==2?2.2:k==3?3.4:5,uses:p.map(x=>x.s.id),d,A,B,base:p.map(x=>x.u),cover:[...cov].map(j=>V[j]),cells:[...hs],els:e})||ch;return}
    for(let j=a;j<U.length;j++){const z=new Set(cov);U[j].h.forEach(i=>V.forEach((v,x)=>v.c.includes(i)&&z.add(x)));go(j+1,[...p,U[j]],z)}};go(0,[],new Set())}return ch},
 xyz(S){let ch=false;for(let i=0;i<81;i++){if(S.v[i]||cnt(S.C[i])!=3)continue;const w=[];for(let j=0;j<81;j++)if(j!=i&&!S.v[j]&&cnt(S.C[j])==2&&!(S.C[j]&~S.C[i]))w.push(j);
   for(const a of w)for(const b of w){if(a>=b||S.C[a]==S.C[b])continue;const z=BITS[S.C[a]&S.C[b]][0],x=BITS[S.C[a]&~(1<<z)][0],y=BITS[S.C[b]&~(1<<z)][0],I=S.M.inc;if(!I[node(i,x)*729+node(a,x)]||!I[node(i,y)*729+node(b,y)])continue;const e=S.common([node(i,z),node(a,z),node(b,z)]);if(e.length)ch=S.step({t:'xyz',lv:3.6,uses:[i,a,b],piv:i,wings:[a,b],z,x,y,els:e})||ch}}return ch},
 chain(S,depth){const{M}=S,{inc,weak,sets,setsOf}=M;let ch=false;const strong=new Map();for(const s of sets){if(S.done(s))continue;const h=S.homes(s);if(h.length!=2)continue;for(const[a,b]of[[h[0],h[1]],[h[1],h[0]]]){if(!strong.has(a))strong.set(a,[]);strong.get(a).push([b,s.id])}}
   let best=null;for(const a of strong.keys()){const from=new Map();let F=[];for(const[b,s]of strong.get(a))if(!from.has(b)){from.set(b,{s});F.push(b)}
    for(let L=1;L<=depth;L++){if(L==depth)for(const z of F){const e=S.common([a,z]).filter(n=>n!=a&&n!=z);if(!e.length)continue;const links=[];let q=z;while(q!==undefined){const f=from.get(q);links.unshift({s:f.s,on:q,off:f.off===undefined?a:f.off});q=f.p}if(new Set(links.map(l=>l.s)).size<links.length)continue;const c={t:'chain',lv:depth==2?3:2+depth*.7,uses:links.map(l=>l.s),a,z,links,els:e};const sc=links.filter(l=>sets[l.s].k=='x').length*3-e.length*.1-(links.every(l=>sets[l.s].k=='c')||links.every(l=>sets[l.s].k=='u'&&sets[l.s].d==dig(a))?2:0);if(!best||sc<best.sc)best={sc,c}}
     const X=[];for(const n of F)for(const o of weak[n])if(S.alive(o)&&strong.has(o))for(const[b,s]of strong.get(o))if(!from.has(b)&&b!=a){from.set(b,{s,off:o,p:n});X.push(b)}F=X}}
   if(best)ch=S.step(best.c);return ch},
 trial(S,max,useG,deep){const{M}=S;const L=[];let lim=max;for(let i=0;i<81;i++){if(S.v[i])continue;for(const d of BITS[S.C[i]]){if(+M.P.sol[i]==d)continue;const t=follow(S,node(i,d),lim,useG,deep);if(t&&t.len<=lim){t.n=node(i,d);t.sc=t.len+cnt(S.C[i])*.05;L.push(t);lim=Math.min(lim,t.len+1)}}}
  let ch=false;const Q=L.filter(t=>t.len<=lim).sort((a,b)=>a.sc-b.sc).map(t=>({t:'trial',lv:2.6+t.len*.45+(useG?.5:0),useG,deep,uses:t.uses,gs:t.gs,n:t.n,then:t.then,locks:t.locks,end:t.end,els:[t.n]}));for(const o of Q)o.pre=S.premises(o);for(const o of Q)ch=S.step(o)||ch;return ch}
};
/* suppose a candidate is right and follow what it forces until something breaks */
function follow(S,n0,max,useG,deep){const{M}=S,{weak,sets,setsOf,groups}=M,C=S.C.slice(),cause=new Map(),why=new Map(),order=[n0];why.set(n0,null);let end=null;
 const count=s=>{let k=0,l=-1;for(const n of sets[s].nodes)if(C[cellOf(n)]>>dig(n)&1){k++;l=n}return[k,l]};
 const drain=()=>{for(let p=drain.p||0;p<order.length&&!end;p++,drain.p=p){const n=order[p],dirty=new Set();for(const w of weak[n])if(C[cellOf(w)]>>dig(w)&1){C[cellOf(w)]&=~(1<<dig(w));cause.set(w,{n});for(const s of setsOf[w])dirty.add(s)}check(dirty)}};
 const check=dirty=>{for(const s of dirty){const[k,l]=count(s);if(!k){end={s};return}}for(const s of dirty){const[k,l]=count(s);if(k==1&&!why.has(l)){why.set(l,{s});order.push(l)}}};
 drain();
 if(!end&&useG){for(let r=0;r<12&&!end;r++){let ch=false;
  if(deep){for(const s of sets){if(end)break;const h=s.nodes.filter(n=>C[cellOf(n)]>>dig(n)&1);if(h.length<2||h.length>3)continue;const q=[...weak[h[0]]].filter(w=>C[cellOf(w)]>>dig(w)&1&&!why.has(w)&&h.every(x=>M.inc[x*729+w]));if(!q.length)continue;const pre=s.nodes.filter(n=>!h.includes(n)&&S.alive(n)),ev={s:s.id,pre,h,els:q};const dirty=new Set();for(const n of q){C[cellOf(n)]&=~(1<<dig(n));cause.set(n,ev);for(const z of setsOf[n])dirty.add(z)}ch=true;check(dirty);if(!end)drain()}if(end)break}
  for(const g of groups){if(g.cells.length>useG||g.cells.every(c=>S.v[c]))continue;if(!g.cells.some(c=>C[c]!=S.C[c]))continue;const ok=support(M,g,C),pre=[];for(const c of g.cells)for(const d of BITS[S.C[c]&~C[c]])pre.push(node(c,d));const dirty=new Set();let zero=false;const rm=[];g.cells.forEach((c,i)=>{if(!ok[i])zero=true;for(const d of BITS[C[c]&~ok[i]])rm.push(node(c,d))});if(zero){end={g:g.id,pre};break}for(const n of rm){C[cellOf(n)]&=~(1<<dig(n));cause.set(n,{g:g.id,pre});for(const s of setsOf[n])dirty.add(s)}if(rm.length){ch=true;check(dirty);if(!end)drain();if(end)break}}if(!ch)break}}
 if(!end)return null;
 const need=new Set(),uses=new Set(),gs=new Set(),seen=new Set(),locks=new Set();
 const back=n=>{if(seen.has(n))return;seen.add(n);const c=cause.get(n);if(!c)return;if(c.n!==undefined)want(c.n);else if(c.g!==undefined){gs.add(c.g);c.pre.forEach(back)}else{uses.add(c.s);locks.add(c);c.pre.forEach(back)}};
 const want=n=>{if(need.has(n))return;need.add(n);const w=why.get(n);if(w){uses.add(w.s);for(const m of sets[w.s].nodes)if(m!=n)back(m)}};
 if(end.s!==undefined){uses.add(end.s);sets[end.s].nodes.forEach(back)}else{gs.add(end.g);end.pre.forEach(back)}
 const then=order.filter(n=>need.has(n)&&n!=n0).map(n=>({n,s:why.get(n).s}));
 return{len:then.length+gs.size*.7+locks.size*.9,locks:[...locks].map(l=>({s:l.s,h:l.h})),then,uses:[...uses],gs:[...gs],end}}
const LADDER=[S=>T.locked(S),S=>T.clue(S,1),S=>T.naked(S,2),S=>T.force(S),S=>T.hidden(S,2),S=>T.fish(S,2),S=>T.clue(S,2),S=>T.naked(S,3),S=>T.trial(S,1),S=>T.chain(S,2),S=>T.hidden(S,3),S=>T.chain(S,3),S=>T.trial(S,2,3),S=>T.fish(S,3),S=>T.xyz(S),S=>T.clue(S,3),S=>T.naked(S,4),S=>T.trial(S,3,4),S=>T.chain(S,4),S=>T.trial(S,5,5),S=>T.chain(S,5),S=>T.trial(S,7,6),S=>T.trial(S,10,5,true),S=>T.trial(S,60,9,true)];

/* does a step still follow from a (possibly poorer) state? */
function holds(o,S){const{M}=S,H=s=>S.homes(M.sets[s]),els=o.els.filter(n=>S.alive(n));if(!els.length)return false;const I=(a,b)=>M.inc[a*729+b];
 const cells=o.cells||[];switch(o.t.replace(/\d/,'')){
 case'locked':case'common':case'force':{const h=H(o.uses[0]);return h.length>1&&els.every(e=>!h.includes(e)&&h.every(x=>I(x,e)))}
 case'naked':return cells.every(i=>!(S.C[i]&~o.m))&&els.every(e=>cells.every(i=>!(S.C[i]>>dig(e)&1)||I(node(i,dig(e)),e)));
 case'hidden':return o.uses.every(s=>H(s).every(n=>cells.includes(cellOf(n))));
 case'fish':return o.uses.every(s=>H(s).every(n=>o.cover.some(u=>u.c.includes(cellOf(n)))));
 case'xyz':return !(S.C[o.piv]&~(1<<o.x|1<<o.y|1<<o.z))&&!(S.C[o.wings[0]]&~(1<<o.x|1<<o.z))&&!(S.C[o.wings[1]]&~(1<<o.y|1<<o.z));
 case'chain':return o.links.every(l=>H(l.s).every(n=>n==l.on||n==l.off));
 case'clue':{const ok=support(M,o.g,S.C);return els.every(n=>!(ok[o.g.cells.indexOf(cellOf(n))]>>dig(n)&1))}
 case'trial':{const t=follow(S,o.n,1e9,o.useG,o.deep);if(!t)return false;o.next=t;return true}}return false}
function replay(S,list,goal){const W=S.copy();for(const o of list){if(!holds(o,W))return false;o.els.forEach(n=>W.C[cellOf(n)]&=~(1<<dig(n)))}const h=W.homes(goal.set);return h.length==1&&h[0]==goal.n}
/* the whole path: digits, and only the eliminations that lead to them */
function path(P,rules,opt={}){const M=build(P,rules),S=new State(M),out=[],t0=Date.now();
 for(let i=0;i<81;i++)if(+P.given[i])S.place(i,+P.given[i]);
 for(let i=0;i<81;i++)S.C[i]&=M.base[i]|(S.v[i]?1022:0);
 let last=0,stuck=0;
 for(const[t,q,a,put]of opt.open||[]){const ns=[...put.matchAll(/r(\d)c(\d)=(\d)/g)].map(m=>node((m[1]-1)*9+(m[2]-1),+m[3]));for(const n of ns)if(+P.sol[cellOf(n)]!=dig(n))throw Error(P.title+': wrong digit in the opening');out.push({t:'hand',hint:[t,q,a],ns,C:S.C.slice(),v:S.v.slice()});for(const n of ns)S.place(cellOf(n),dig(n))}
 const blockers=(S,n,s)=>s.nodes.filter(m=>m!=n).map(m=>m);
 const put=(p,S)=>{const d=dig(p.n),i=cellOf(p.n);if(+P.sol[i]!=d)throw Error(P.title+': wrong digit');out.push({t:p.t,n:p.n,set:p.set,uses:p.uses,C:S.C.slice(),v:S.v.slice(),who:S.who.slice(),q:p.q});S.place(i,d);last=d};
 const score=(S,p)=>{const s=p.set,open=s.k=='u'?s.u.c.filter(i=>!S.v[i]).length:9;if(open==1)return-5;if(p.t=='naked')return 5;return(s.k=='x'?4:s.u.kind=='box'?0:s.u.kind=='row'||s.u.kind=='col'?1.5:2.5)+open*.35-(dig(p.n)==last?1.5:0)};
 while(S.v.some(v=>!v)){let ps=singles(S);if(ps.length){ps.sort((a,b)=>score(S,a)-score(S,b));put(ps[0],S);continue}
  const W=S.copy();W.who.fill(-1);let found=null;
  for(let guard=0;guard<400&&!found;guard++){let ch=false;for(const f of LADDER){if(f(W)){ch=true;break}}if(!ch)break;const q=singles(W);if(q.length){const need=p=>{const N=new Set(),st=[...W.premises(p)];while(st.length){const x=st.pop();if(N.has(x))continue;N.add(x);st.push(...W.steps[x].pre)}return[...N].sort((a,b)=>a-b)};
    const c=q.map(p=>{const N=need(p);return{p,N,c:N.reduce((a,x)=>a+W.steps[x].lv,0)+score(W,p)*.15}}).sort((a,b)=>a.c-b.c);found=c[0]}
   if(opt.limit&&Date.now()-t0>opt.limit)break}
  if(!found){stuck++;let b=-1,k=10;for(let i=0;i<81;i++)if(!S.v[i]&&cnt(S.C[i])<k){k=cnt(S.C[i]);b=i}out.push({t:'stuck',cell:b,C:S.C.slice(),v:S.v.slice(),n:node(b,+P.sol[b])});S.place(b,+P.sol[b]);continue}
  // drop steps that turn out not to be needed, by replaying without them
  let N=found.N.map(x=>W.steps[x]),sure=replay(S,N,found.p);if(!sure){N=W.steps.slice();sure=replay(S,N,found.p)}
  if(sure)for(let size=N.length>40?N.length>>1:1;size;size>>=1)for(let k=N.length-size;k>=0;k-=size){const M2=N.filter((_,i)=>i<k||i>=k+size);if(replay(S,M2,found.p))N=M2}
  replay(S,N,found.p);for(const st of N){if(st.next){Object.assign(st,{then:st.next.then,locks:st.next.locks,end:st.next.end,uses:st.next.uses,gs:st.next.gs});delete st.next}}
  // a clue can rule out a lot at once: say only what is needed
  const whole=N.map(st=>st.els);{const W2=S.copy();const need=new Set();const at=[];for(const st of N){at.push(W2.C.slice());st.els.forEach(n=>W2.C[cellOf(n)]&=~(1<<dig(n)))}
   const want=(o,C)=>{for(const x of o.uses||[])for(const n of M.sets[x].nodes)if(!(C[cellOf(n)]>>dig(n)&1))need.add(n);for(const g of o.gs||[])for(const c of M.groups[g].cells)for(let d=1;d<10;d++)if(!(C[c]>>d&1))need.add(node(c,d))};
   want(found.p,W2.C);for(let k=N.length-1;k>=0;k--){const st=N[k];if(new Set(st.els.map(cellOf)).size>9){const e=st.els.filter(n=>need.has(n));if(e.length){st.els=e;st.some=true}}want(st,at[k])}}
  if(sure&&!replay(S,N,found.p)){N.forEach((st,i)=>st.els=whole[i]);replay(S,N,found.p)}N.forEach(st=>{if(st.next){Object.assign(st,{then:st.next.then,locks:st.next.locks,end:st.next.end,uses:st.next.uses,gs:st.next.gs});delete st.next}});
  for(const st of N){st.C=S.C.slice();st.v=S.v.slice();st.who=S.who.slice();const k=out.length;st.els.forEach(n=>{if(S.alive(n)){S.C[cellOf(n)]&=~(1<<dig(n));S.who[n]=k}});out.push(st)}
  put(found.p,S)}
 return{M,out,stuck,ms:Date.now()-t0}}
module.exports={build,path,holds,support,follow,State,CODE,rc,node,cellOf,dig,BITS,cnt,R,K,T};
