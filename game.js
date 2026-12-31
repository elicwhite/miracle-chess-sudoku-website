{
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RC=i=>[Math.floor(i/9),i%9], bits=m=>[1,2,3,4,5,6,7,8,9].filter(d=>m>>d&1), clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const fmt=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`};
const COL=['','#90c86d','#c8926f','#ca6d99'];

/* ---------- icons ---------- */
const svg=(w,h,b)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${b}</svg>`;
const STARP='M12 1.6l3 7 7.6.7-5.8 5 1.8 7.4L12 17.8l-6.6 3.9 1.8-7.4-5.8-5 7.6-.7z';
const star=on=>svg(24,24,`<path d="${STARP}" fill="${on?'#f4f4f4':'#1d5063'}" stroke="#000" stroke-width="1.8" stroke-linejoin="round"/>`);
const I={
 star:svg(24,24,`<path d="${STARP}" fill="#e6e6e6"/>`),
 nonconsec:svg(136,130,`<g fill="currentColor" font-size="78" font-family="Arimo,Arial,sans-serif"><text x="0" y="62">1</text><text x="46" y="94">2</text><text x="92" y="126">3</text></g><path d="M34 100L106 28" stroke="#1f3542" stroke-width="16"/><path d="M34 100L106 28" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>`),
 knight:svg(104,126,`<path fill="currentColor" d="M24 125C20 104 32 88 54 68 46 68 40 70 32 72 26 80 18 84 10 80 3 76-1 68 1 61 8 48 20 38 36 20L38 7 47 11 54 0 62 11C88 24 104 56 103 88Q103 106 100 125Z"/>`),
 king:svg(116,138,`<path fill="currentColor" d="M54 0h7v8h7v6h-7v8c5 8 9 14 10 22 8-9 20-13 31-8 14 6 17 22 10 36l-9 26H13L4 72C-3 58 0 42 14 36c11-5 23-1 31 8 1-8 5-14 9-22v-8h-7V8h7zM10 92h97l1 45Q58 133 10 137z"/>`),
 queen:svg(130,130,`<path fill="currentColor" d="M22 124L6 42l27 34L42 24l23 48 23-48 9 52 27-34-16 82Q65 118 22 124z"/><g fill="currentColor"><circle cx="7" cy="34" r="8"/><circle cx="41" cy="15" r="9"/><circle cx="89" cy="15" r="9"/><circle cx="123" cy="34" r="8"/></g>`),
 thermos:svg(110,130,`<g fill="currentColor"><circle cx="38" cy="96" r="30"/></g><path d="M38 96V26H92" fill="none" stroke="currentColor" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>`),
 cages:svg(120,130,`<path d="M10 14H110V116H10Z" fill="none" stroke="currentColor" stroke-width="7" stroke-dasharray="17 11"/><text x="24" y="66" font-size="46" fill="currentColor" font-family="Arimo,Arial,sans-serif">15</text>`),
 arrows:svg(120,130,`<circle cx="32" cy="98" r="24" fill="none" stroke="currentColor" stroke-width="8"/><path d="M50 80L104 24M70 20h36v36" fill="none" stroke="currentColor" stroke-width="8"/>`),
 sandwich:svg(130,130,`<g fill="currentColor"><path d="M10 52Q12 18 65 18t55 34z"/><rect x="6" y="62" width="118" height="14" rx="7"/><path d="M10 86h110v10q0 18-18 18H28Q10 114 10 96z"/></g>`),
 other:svg(120,130,`<path d="M16 100L60 30l44 70" fill="none" stroke="currentColor" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><circle cx="60" cy="86" r="9" fill="currentColor"/>`),
 fill:`<svg viewBox="0 0 48 48" width="50" height="50" aria-hidden="true"><g fill="currentColor" font-size="15.500" font-weight="700" text-anchor="middle" font-family="Arimo,Arial,sans-serif">${[1,2,3,4,5,6,7,8,9].map(d=>`<text x="${9+(d-1)%3*15}" y="${14.500+Math.floor((d-1)/3)*15}">${d}</text>`).join('')}</g></svg>`,
 gear:`<svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M20 2h8l1.200 5.600 3.800 1.600 4.800-3.200 5.700 5.700-3.200 4.800 1.600 3.800L47.500 20v8l-5.600 1.200-1.600 3.800 3.200 4.800-5.700 5.700-4.800-3.200-3.800 1.600L28 47.500h-8l-1.200-5.600-3.800-1.600-4.800 3.200-5.700-5.700 3.200-4.800-1.600-3.800L.5 28v-8l5.600-1.200 1.600-3.800-3.200-4.800 5.700-5.700 4.800 3.200 3.800-1.600zM24 16a8 8 0 100 16 8 8 0 000-16z"/></svg>`,
 trash:svg(92,92,`<g fill="none" stroke="currentColor" stroke-width="2.600"><path d="M22 25.500H69V31H22zM37 25V20.500H54V25M25 35.500L34.500 75H56.500L66 35.500Z"/><path d="M38.500 42L40 69M45.500 42V69M52.500 42L51 69" stroke-width="2.800"/></g>`),
 eraser:svg(92,92,`<g fill="none" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M43.500 17L74.500 35 52.500 73.500 70 74.500M43.500 17L20 57.500Q17 63 23 67L36 74.500H52M25 51L54 68"/></g>`),
 cross:svg(92,92,`<path d="M20 28L28 20 46 38 64 20 72 28 54 46 72 64 64 72 46 54 28 72 20 64 38 46Z" fill="currentColor"/>`),
 pen:c=>svg(92,92,`<path d="M52 17L67 25.500 42 70 36.500 67.500 34 69 27.500 63 28.500 57.500Z" fill="currentColor"/><path d="M28.500 68L36.500 72 28 77Z" fill="${c}"/><path d="M34 77L69 75" stroke="${c}" stroke-width="3"/>`),
 big:svg(92,92,`<path d="M27.500 24.500L45.500 11Q47 10 49 10H54V73H66Q68.500 73 68.500 75V78.500Q68.500 81 66 81H30Q28 81 28 78.500V75Q28 73 30 73H45V21.500L31 30Q28 31.500 27.500 28.500Z" fill="currentColor"/>`),
 corner:svg(92,92,`<g fill="currentColor" font-size="20" text-anchor="middle" font-family="Arimo,Arial,sans-serif"><text x="16" y="24">1</text><text x="46" y="53">5</text><text x="46" y="82">8</text></g>`),
 centre:svg(92,92,`<text x="46" y="53" fill="currentColor" font-size="20" text-anchor="middle" font-family="Arimo,Arial,sans-serif">158</text>`),
 undo:svg(122,114,`<path fill="currentColor" d="M0 35L35 0V20C92 22 122 42 122 71 122 92 102 108 74 114 94 101 104 88 100 72 95 54 70 49 35 49V71Z"/>`),
 redo:svg(122,114,`<path transform="matrix(-1 0 0 1 122 0)" fill="currentColor" d="M0 35L35 0V20C92 22 122 42 122 71 122 92 102 108 74 114 94 101 104 88 100 72 95 54 70 49 35 49V71Z"/>`)
};
const multi=on=>{const p='110010101';let s=on?'<rect width="92" height="92" rx="9" fill="#e6e6e6"/>':'';for(let i=0;i<9;i++)s+=`<rect x="${4.500+i%3*28.500}" y="${4.500+Math.floor(i/3)*28.500}" width="26" height="26" rx="2" fill="${on?(+p[i]?'#424242':'#9e9e9e'):(+p[i]?'#e1e1e1':'#7c7c7c')}"/>`;return svg(92,92,s)};

/* ---------- board drawing ---------- */
const U=61;
function hsl(hex){let h=hex.replace('#','');if(h.length<6)h=[...h].slice(0,3).map(c=>c+c).join('');const [r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);if([r,g,b].some(isNaN))return[0,0,1];
 const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;let H=0;if(d)H=M==r?((g-b)/d+6)%6:M==g?(b-r)/d+2:(r-g)/d+4;return[H*60,d?d/(1-Math.abs(2*l-1)):0,l]}
// puzzles were drawn for a white page: move their colours to the dark board
function tone(hex,line){if(!hex)return'none';const [h,s,l]=hsl(hex);if(s<.12)return l>.95?(line?'#dcdcdc':'#424242'):l<.2?(line?'#0b0b0b':'#111'):line?'#777':'#5d5d5d';return`hsl(${h.toFixed(0)} ${(Math.min(s,.75)*(line?70:48)).toFixed(0)}% ${line?50:38}%)`}
function draw(el,p,live){
 const D=p.draw,sp=p.spec;let x0=0,y0=0,x1=9,y1=9;const ext=(y,x,m=.35)=>{if(x<0)x0=Math.min(x0,x-m);if(x>9)x1=Math.max(x1,x+m);if(y<0)y0=Math.min(y0,y-m);if(y>9)y1=Math.max(y1,y+m)};
 for(const m of[...(D.u||[]),...(D.o||[])])if(m[7])ext(m[0],m[1]);
 for(const a of[...(D.a||[]),...(D.l||[])])a[0].forEach(q=>ext(q[0],q[1],.15));
 const size=Math.max(x1-x0,y1-y0)*U+6,cx=(x0+x1)/2*U,cy=(y0+y1)/2*U;
 el.setAttribute('viewBox',`${cx-size/2} ${cy-size/2} ${size} ${size}`);
 let s='';const cell=(i,c,f,o='')=>`<rect class="${c}" x="${i%9*U}" y="${Math.floor(i/9)*U}" width="${U}" height="${U}" fill="${f}"${o}/>`;
 for(let i=0;i<81;i++)s+=cell(i,'b','#424242');
 const mark=m=>{const[y,x,w,h,r,bg,bd,t,fs]=m,full=w>=.9&&h>=.9&&!r,out=y<0||y>9||x<0||x>9,small=r&&w<.5;let q='';
  const white=bg&&hsl(bg)[2]>.95,edge=(Math.abs(y%1)<.02)!=(Math.abs(x%1)<.02);
  if(bg||bd){if(small&&!t)q+=`<circle cx="${x*U}" cy="${y*U}" r="${w*U/2}" fill="${hsl(bg||'#fff')[1]>.12?tone(bg):white?'#e6e6e6':hsl(bg||'#fff')[2]<.3?'#080808':'#8a8a8a'}" stroke="${white?'#111':'#b5b5b5'}" stroke-width="1.600"/>`;
   else if(!(out&&white)&&!(white&&!r&&!edge)){const f=white&&!r?'#424242':tone(bg||'#ffffff'),sw=r&&white||bd&&!full&&hsl(bd)[2]<.9&&!white?`stroke="${tone(bd||'#aaaaaa',1)}" stroke-width="2.500"`:'';
    q+=`<rect x="${(x-w/2)*U}" y="${(y-h/2)*U}" width="${w*U}" height="${h*U}" rx="${r?Math.min(w,h)*U/2:0}" fill="${f}" ${sw}/>`}}
  if(t){const z=clamp((fs||.35)*U,13,30)*(t.length>3&&!out?.8:1);q+=`<text x="${x*U}" y="${y*U+z*.36}" font-size="${z}" text-anchor="middle" fill="#dcdcdc"${out?' stroke="#242424" stroke-width="7" stroke-linejoin="round" paint-order="stroke"':''}>${esc(t)}</text>`}
  return q};
 const wide=m=>m[2]>=.9&&m[3]>=.9&&!m[4];
 for(const m of[...(D.u||[]),...(D.o||[])])if(wide(m)&&!(m[0]<0||m[0]>9||m[1]<0||m[1]>9))s+=mark([...m.slice(0,7),'']);
 if(live)for(let i=0;i<81;i++)s+=cell(i,'k','none')+'';
 if(live)for(let i=0;i<81;i++)s+=cell(i,'f','#424242',' opacity="0"');
 const pts=w=>w.map(q=>q[1]*U+','+q[0]*U).join(' ');
 for(const m of D.u||[])if(!wide(m)&&!(m[4]&&hsl(m[5]||'#fff')[2]>.95))s+=mark(m);
 for(const[w,c,t]of D.l||[])s+=`<polyline points="${pts(w)}" fill="none" stroke="${tone(c,t<.15)}" stroke-opacity="${t<.15?.95:.9}" stroke-width="${Math.max(2,t*U)}" stroke-linecap="round" stroke-linejoin="round"/>`;
 for(const[w,c,t,hl]of D.a||[]){const b=w[w.length-1],a=w[w.length-2],an=Math.atan2(b[0]-a[0],b[1]-a[1]),L=hl*U,tw=Math.max(2.200,t*U*.8),X=b[1]*U,Y=b[0]*U,co=tone(c,1);
  s+=`<polyline points="${pts(w)}" fill="none" stroke="#8d8d8d" stroke-width="${tw}" stroke-linejoin="round"/><path d="M${X-L*Math.cos(an-.6)} ${Y-L*Math.sin(an-.6)}L${X} ${Y}L${X-L*Math.cos(an+.6)} ${Y-L*Math.sin(an+.6)}" fill="none" stroke="#8d8d8d" stroke-width="${tw}" stroke-linejoin="round" stroke-linecap="round"/>`}
 for(const m of D.u||[])if(!wide(m)&&m[4]&&hsl(m[5]||'#fff')[2]>.95)s+=mark(m);
 for(const[t,cs]of D.g||[]){const S=new Set(cs),k=5;let d='';for(const i of cs){const[r,c]=RC(i),X=c*U,Y=r*U,h=(a,b)=>a>=0&&a<9&&b>=0&&b<9&&S.has(a*9+b),u=h(r-1,c),dn=h(r+1,c),l=h(r,c-1),rt=h(r,c+1);
   if(!u)d+=`M${X+(l?0:k)} ${Y+k}H${X+U-(rt?0:k)}`;if(!dn)d+=`M${X+(l?0:k)} ${Y+U-k}H${X+U-(rt?0:k)}`;if(!l)d+=`M${X+k} ${Y+(u?0:k)}V${Y+U-(dn?0:k)}`;if(!rt)d+=`M${X+U-k} ${Y+(u?0:k)}V${Y+U-(dn?0:k)}`;
   if(u&&l&&!h(r-1,c-1))d+=`M${X} ${Y+k}H${X+k}V${Y}`;if(u&&rt&&!h(r-1,c+1))d+=`M${X+U-k} ${Y}V${Y+k}H${X+U}`;if(dn&&l&&!h(r+1,c-1))d+=`M${X} ${Y+U-k}H${X+k}V${Y+U}`;if(dn&&rt&&!h(r+1,c+1))d+=`M${X+U-k} ${Y+U}V${Y+U-k}H${X+U}`}
  s+=`<path d="${d}" fill="none" stroke="#c4c4c4" stroke-width="1.500" stroke-dasharray="4.500 3.500"/>`;
  if(t){const[r,c]=RC(Math.min(...cs)),w=t.length*8.500+3;s+=`<rect x="${c*U+2}" y="${r*U+2}" width="${w}" height="15" fill="#424242"/><text x="${c*U+3}" y="${r*U+14.500}" font-size="14.500" fill="#e0e0e0">${esc(t)}</text>`}}
 let g='';for(let i=1;i<9;i++)g+=`M${i*U} 0V${9*U}M0 ${i*U}H${9*U}`;s+=`<path d="${g}" stroke="#000" stroke-opacity=".2" stroke-width="2" fill="none"/>`;
 const reg=Array(81);(sp.regions||Array.from({length:9},(_,b)=>Array.from({length:9},(_,i)=>(Math.floor(b/3)*3+Math.floor(i/3))*9+b%3*3+i%3))).forEach((q,k)=>q.forEach(i=>reg[i]=k));
 g='';for(let i=0;i<81;i++){const[r,c]=RC(i);if(c<8&&reg[i]!=reg[i+1])g+=`M${c*U+U} ${r*U}v${U}`;if(r<8&&reg[i]!=reg[i+9])g+=`M${c*U} ${r*U+U}h${U}`}
 s+=`<path d="${g}" stroke="#000" stroke-width="3" stroke-linecap="square" fill="none"/><rect x="0" y="0" width="${9*U}" height="${9*U}" fill="none" stroke="#000" stroke-width="4"/>`;
 for(const m of D.o||[])s+=wide(m)&&!(m[0]<0||m[0]>9||m[1]<0||m[1]>9)?(m[7]?mark([m[0],m[1],m[2],m[3],0,'','',m[7],m[8]]):''):mark(m);
 for(const m of D.u||[])if(wide(m)&&m[7])s+=mark([m[0],m[1],m[2],m[3],0,'','',m[7],m[8]]);
 for(let i=0;i<81;i++)s+=`<g class="t" transform="translate(${i%9*U} ${Math.floor(i/9)*U})"></g>`;
 if(live)s+='<g id="ring"></g>';
 el.innerHTML=s;el._t=[...el.querySelectorAll('.t')];el._f=[...el.querySelectorAll('.f')];el._k=[...el.querySelectorAll('.k')];el._s=Array(81).fill('');el._sum=new Set((D.g||[]).filter(g=>g[0]).map(g=>Math.min(...g[1])));
}
const POS={1:[0],2:[0,2],3:[0,2,6],4:[0,2,6,8],5:[0,1,2,6,8],6:[0,1,2,6,7,8],7:[0,1,2,3,6,7,8],8:[0,1,2,3,5,6,7,8],9:[0,1,2,3,4,5,6,7,8]};
function paintCell(el,i,given,d,cor,cen,x,bad){
 const sig=[given,d,cor,cen,x,bad,set.large].join();if(el._s[i]===sig)return;el._s[i]=sig;let s='';const v=given||d;
 if(v)s=`<text x="30.300" y="46" font-size="43.500" text-anchor="middle" fill="${bad?'#ef8379':given?'#e0e0e0':'#b7deea'}">${v}</text>`;
 else{const f=set.large?22:17.400,n=bits(cor),px=[8.300,29.700,51],py=set.large?[17.500,38,57]:[15,36,54];
  n.forEach((q,j)=>{const p=POS[n.length][j];s+=`<text x="${px[p%3]}" y="${py[Math.floor(p/3)]+(p==0&&el._sum.has(i)?14:0)}" font-size="${f}" text-anchor="middle" fill="#b7deea">${q}</text>`});
  const m=bits(cen);if(m.length)s+=`<text x="30.300" y="36.500" font-size="${Math.min(set.large?23:18.500,92/m.length)}" text-anchor="middle" fill="#b7deea">${m.join('')}</text>`}
 if(x)s+=`<path d="M12 12L49 49M49 12L12 49" stroke="#d8d8d8" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>`;
 el._t[i].innerHTML=s}

/* ---------- saved progress: this browser first, then the viewer's private store ---------- */
const KEY='mce1:';let save={},set={seen:true,match:true,errors:true,dual:false,large:false,clock:true};
const ls={get(k){try{return JSON.parse(localStorage.getItem(KEY+k))}catch{return null}},put(k,v){try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch{}}};
Object.assign(set,ls.get('set')||{});save=ls.get('save')||{};
let col=null;const dirty=new Set();let busy=false,flushT=0;
const better=(a,b)=>{if(!a)return b;if(!b)return a;const n=(b.t||0)>(a.t||0)?b:a,o=n===a?b:a;return{...n,done:!!(a.done||b.done),best:Math.min(a.best||1e9,b.best||1e9)%1e9||0,...(n.g===undefined&&o.g?{}:{})}};
function touch(id){ls.put('save',save);dirty.add(id);clearTimeout(flushT);flushT=setTimeout(flush,4000)}
async function flush(){if(!col||busy)return;busy=true;try{for(const id of[...dirty]){dirty.delete(id);const v=id=='settings'?{id,set}:{id,...save[id]};try{await col.doc('p-'+id).set(JSON.parse(JSON.stringify(v)))}catch{dirty.add(id);break}}}finally{busy=false}}
async function cloud(){if(!self.claude?.use)return;try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const c=db.collection('data/users/'+id),q=await c.get();
  if(q.metadata?.fromCache&&!q.docs.length)return;
  for(const d of q.docs){const v=d.data();if(!v||!v.id)continue;if(v.id=='settings'){if(!ls.get('set')&&v.set)Object.assign(set,v.set);continue}const{id:k,...r}=v;const m=better(save[k],r);if(JSON.stringify(m)!=JSON.stringify(r))dirty.add(k);if(!(P&&P.id==k))save[k]=m;else save[k]={...save[k],done:m.done,best:m.best}}
  for(const k in save)if(!q.docs.some(d=>d.data()?.id==k))dirty.add(k);
  col=c;ls.put('save',save);flush();if(scene=='list')renderList();if(scene=='home')renderHome()}catch{}}

/* ---------- scenes and layout ---------- */
let all=[],pack='miracle',scene='home',P=null,sortBy=ls.get('sort')||0,openRow=null,rowsTop={};
const SORT=['Difficulty','Number','Type','Unsolved','In Progress'];
function layout(){
 const W=innerWidth,H0=innerHeight,u=Math.min(W/588,H0/1045),H=H0/u,x=clamp((H-1045)/235,0,1),e=Math.max(0,H-1280)/2,L=(a,b)=>a+(b-a)*x,y=(i,v)=>$(i).style.top=v+'px',h=(i,v)=>$(i).style.height=v+'px';
 const st=$('stage');st.style.transform=`translate(${(W-588*u)/2}px,0) scale(${u})`;st.style.height=H+'px';
 // home
 h('hband',L(210,300)+e);y('h1',L(26,84)+e/2);y('sub',L(100,160)+e/2);const a0=L(240,340)+e,as=L(330,420);y('art',a0);h('art',as);$('art').style.width=as+'px';$('art').style.left=(588-as)/2+'px';const b0=a0+as+L(26,36);y('pk-miracle',b0);y('pk-chess',b0+122);y('pk-plain',b0+244);const c0=b0+244+118;for(const i of['b-about','b-set0'])y(i,c0);$('b-about').style.left='22px';$('b-set0').style.left='330px';document.querySelector('claude-share').style.top=L(20,40)+'px';
 // list
 const t=L(76,169);h('lband',t+77);y('l-back',L(8,38));y('total',t);y('st1',t+76);const a=t+89,b=H-L(96,130);y('rows',a);h('rows',b-a);y('detail',a);h('detail',b-a);y('tbg',a);h('tbg',b-a);y('st2',b);y('b-sort',b+12);
 const hh=b-a,q=Math.max(0,hh-560);$('best').style.top=509+Math.min(24,q*.08)+'px';$('b-cancel').style.top=hh-58-Math.min(48,Math.max(12,(hh-690)*.3+12))+'px';$('b-play').style.top=hh-58-77-Math.min(48,Math.max(12,(hh-690)*.3+12))+'px';
 // game
 const g=L(14,91)+e/2,gb=L(156,309)+e;for(const i of['g-back','g-set','g-help','g-fill'])y(i,g);y('time',g+3);y('icons',g+L(76,91));h('gband',gb);const bt=gb+L(14,22);y('board',bt);
 const t1=bt+555+L(26,64),t2=t1+102,t3=t2+L(112,122);document.querySelectorAll('[data-r]').forEach(n=>n.style.top={1:t1,2:t2,3:t3}[n.dataset.r]+(+n.dataset.o||0)+'px');
 // popup
 y('pop',L(20,88)+e/2);$('pop').style.maxHeight=H-L(40,196)-e+'px';if($('pop').classList.contains('on'))fit();
}
function show(s){scene=s;for(const n of['home','list','game'])$(n).classList.toggle('on',n==s);hot()}
function fadeTo(f){const F=$('fade');F.classList.add('on');setTimeout(()=>{f();requestAnimationFrame(()=>setTimeout(()=>F.classList.remove('on'),60))},matchMedia('(prefers-reduced-motion:reduce)').matches?0:320)}
const inPack=k=>all.filter(p=>p.pack==k),earned=l=>l.reduce((n,p)=>n+(save[p.id]?.done?p.stars:0),0);
const PACK={miracle:['king','Miracle Sudoku'],chess:['knight','Chess Sudoku'],plain:['nonconsec','No Extra Rules']};
function renderHome(){for(const k in PACK){const l=inPack(k);$('pk-'+k).innerHTML=I[PACK[k][0]]+`<span>${PACK[k][1]}</span><small>${l.length?l.filter(p=>save[p.id]?.done).length+' / '+l.length:''}</small>`}}
function fitText(n,max,size){n.style.fontSize=size+'px';const w=n.scrollWidth;if(w>max)n.style.fontSize=Math.max(17,size*max/w)+'px'}
// the original shrinks long type names to one common width
const kindSize=k=>{const c=kindSize.c||(kindSize.c=document.createElement('canvas').getContext('2d'));c.font='29px Arimo,"Liberation Sans",Arial,sans-serif';return Math.max(18,Math.min(29,29*328/c.measureText(k).width))};
// a game counts as in progress while its grid has something in it, so a cleared one is back to not started
const going=p=>{const s=save[p.id];return!!s?.g&&!s.fin&&/[1-9a-z]/.test(s.g)};
const starsOf=p=>star(!!save[p.id]?.done).repeat(p.stars);
function sorted(){const l=inPack(pack),t=(a,b)=>a.stars-b.stars||a.n-b.n;return l.sort([t,(a,b)=>a.n-b.n,(a,b)=>a.spec_n-b.spec_n||a.kind.localeCompare(b.kind)||t(a,b),(a,b)=>!!save[a.id]?.done-!!save[b.id]?.done||t(a,b),(a,b)=>going(b)-going(a)||going(a)&&(save[b.id].t||0)-(save[a.id].t||0)||t(a,b)][sortBy])}
function renderList(){const l=inPack(pack);$('total').innerHTML=I.star+`<span>${earned(l)} <small>/ ${l.reduce((n,p)=>n+p.stars,0)}</small></span>`;$('b-sort').innerHTML=I.star+`<span>${SORT[sortBy]}</span>`;$('b-sort').setAttribute('aria-label','Sorted by '+SORT[sortBy]+'. Change order');
 $('rows').innerHTML=sorted().map(p=>`<button class="row" data-id="${esc(p.id)}" aria-label="Puzzle ${p.n}, ${esc(p.kind)}, ${p.stars} stars${save[p.id]?.done?', solved':''}${going(p)?', in progress':''}"><b>Puzzle #${p.n}</b><i style="font-size:${kindSize(p.kind).toFixed(1)}px">${esc(p.kind)}</i><span class="stars">${starsOf(p)}</span>${going(p)?'<em>In progress</em>':''}</button>`).join('')}
function openList(k){pack=k;closeDetail();renderList();show('list');$('rows').scrollTop=rowsTop[k]||0}
function openDetail(p){openRow=p;const s=save[p.id],go=going(p);rowsTop[pack]=$('rows').scrollTop;$('d-n').textContent='Puzzle #'+p.n;$('d-k').textContent=p.kind;$('d-k').style.fontSize=kindSize(p.kind)+'px';$('d-s').innerHTML=starsOf(p);$('credit').textContent=`“${p.title}” by ${p.by}`;
 draw($('pv'),p);const b=go?unpack(s.g):null;for(let i=0;i<81;i++)paintCell($('pv'),i,+p.given[i]||0,b?b.d[i]:0,0,0,0,0);
 $('best').innerHTML=s?.best?`BEST TIME<span>${fmt(s.best)}</span>`:go?`TIME SO FAR<span>${fmt(s.el||0)}</span>`:'';$('b-play').textContent=go?'Resume':'Play';$('rows').style.display='none';$('detail').style.display='block';hot()}
function closeDetail(){openRow=null;$('detail').style.display='none';$('rows').style.display='block'}

/* ---------- popup ---------- */
let popClose=null,popFrom=null;
function pop(title,body,btns,onclose){popFrom=popFrom||document.activeElement;$('ph').textContent=title;$('pop').classList.remove('hint');const T=$('txt');T.textContent='';if(typeof body=='string')body.split('\n\n').forEach(s=>{const e=document.createElement('p');e.textContent=s;T.append(e)});else T.append(...[].concat(body));
 $('btns').textContent='';for(const[l,f]of btns||[['Close']]){const b=document.createElement('button');b.className='pill';b.textContent=l;b.onclick=()=>{if(!f||f()!==false)unpop()};$('btns').append(b)}
 popClose=onclose||null;const q=$('pop');q.classList.remove('out');q.classList.add('on');$('shade').classList.add('on');T.scrollTop=0;fit();$('btns').firstChild?.focus({preventScroll:true})}
function unpop(){const q=$('pop');q.classList.remove('on');q.classList.add('out');setTimeout(()=>q.classList.remove('out'),460);$('shade').classList.remove('on');const f=popClose;popClose=null;(popFrom?.isConnected?popFrom:$('board')).focus?.({preventScroll:true});popFrom=null;f&&f()}
function fit(){const T=$('txt'),h=$('pop').classList.contains('hint');let f=h?41:38;do{T.style.fontSize=f+'px';T.style.lineHeight=f*(h?1.195:1.260)+'px';f-=1}while(f>=27&&T.scrollHeight>T.clientHeight+2)}
const popped=()=>$('pop').classList.contains('on');
const link=(t,u)=>{const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.textContent=t;return a};
const para=(...x)=>{const p=document.createElement('p');p.append(...x);return p};
function rulesPop(first){if(!first&&viewOf(P))keepView({rules:true});const b=[para(P.rules)];b.push(para(`“${P.title}” by ${P.by}. `,P.lmd?link('Logic Masters page',`https://logic-masters.de/Raetselportal/Raetsel/zeigen.php?chlang=en&id=${P.lmd}`):link('CTC page',`https://crackingthecryptic.com/sudoku?id=${P.ctc}`),...(P.pad?[' · ',link('SudokuPad',`https://sudokupad.app/${P.pad}`)]:[])));if(first)b.push(para('Good luck!'));
 pop((first?'Welcome to ':'')+P.kind,b,first?[['Close']]:[['Hint',()=>{hint();return false}],['Close']])}
const SET=[['seen','Highlight seen cells'],['match','Highlight matching digits'],['errors','Show clashing digits'],['dual','Corner and centre notes in one cell'],['large','Large notes'],['clock','Show timer']];
function settings(){const mk=()=>SET.map(([k,l])=>{const b=document.createElement('button');b.className='set';b.setAttribute('role','switch');b.setAttribute('aria-checked',set[k]);b.innerHTML=`<span>${l}</span><span></span>`;b.onclick=()=>{set[k]=!set[k];b.setAttribute('aria-checked',set[k]);keep()};return b});const keep=()=>{ls.put('set',set);dirty.add('settings');flush();if(P)paint()};
 pop('Settings',mk(),[['Close'],['Defaults',()=>{Object.assign(set,{seen:true,match:true,errors:true,dual:false,large:false,clock:true});keep();$('txt').replaceChildren(...mk());return false}]])}
function about(){const n=all.length,m=inPack('plain').length,u=all.filter(p=>p.proof=='unique').length;pop('About the puzzles',[para(`The ${n-m} Miracle and Chess puzzles were published on the Cracking the Cryptic channel and website between 2019 and ${all.reduce((m,p)=>p.lmd?m:Math.max(m,+p.date.slice(0,4)),0)}. The ${m} under No Extra Rules come from the puzzle portal of Logic Masters Germany. They use only knight’s move, king’s move and non-consecutive rules, alone or together. Every puzzle names its setter and links to the original.`),para(`A solver checked every rule set: ${u} have exactly one solution${n>u?`, and the other ${n-u} use the solution supplied by the setter`:''}.`),para('Stars follow the difficulty rating on the site each puzzle comes from.'),para('This is a fan-made page. It is not connected with Studio Goya or Cracking the Cryptic. The official Miracle Sudoku and Chess Sudoku apps have 100 puzzles each and hints written by Simon and Mark.')])}

/* ---------- game state ---------- */
let G,sel=new Set(),cur=-1,tool='big',prev='big',pen=1,lit=0,past=[],next=[],el=0,tick=0,solved=false,hintCells=[],warned=false,peers=[],nine=null,house=[];
const blank=()=>({d:Array(81).fill(0),c:Array(81).fill(0),m:Array(81).fill(0),k:Array(81).fill(0),x:Array(81).fill(0)});
const packS=g=>[g.d.join(''),g.c.map(v=>(v>>1).toString(36)).join(','),g.m.map(v=>(v>>1).toString(36)).join(','),g.k.join(''),g.x.join('')].join('|');
const unpack=s=>{const[d,c,m,k,x]=s.split('|'),n=t=>[...t].map(Number),b=t=>t.split(',').map(v=>parseInt(v||'0',36)<<1);return{d:n(d),c:b(c),m:b(m),k:n(k),x:n(x)}};
const val=i=>+P.given[i]||G.d[i];
function buildPeers(sp){const R=Array.from({length:81},()=>new Set()),reg=sp.regions||Array.from({length:9},(_,b)=>Array.from({length:9},(_,i)=>(Math.floor(b/3)*3+Math.floor(i/3))*9+b%3*3+i%3));
 const link=q=>q.forEach(a=>q.forEach(b=>a!=b&&R[a].add(b)));for(let k=0;k<9;k++){link(Array.from({length:9},(_,i)=>k*9+i));link(Array.from({length:9},(_,i)=>i*9+k))}reg.forEach(link);
 const off=(ds)=>{for(let i=0;i<81;i++){const[r,c]=RC(i);for(const[a,b]of ds)if(r+a>=0&&r+a<9&&c+b>=0&&c+b<9)R[i].add((r+a)*9+c+b)}};
 if(sp.knight)off([[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]);if(sp.king)off([[1,1],[1,-1],[-1,1],[-1,-1]]);
 for(const k of sp.diag||[])link(Array.from({length:9},(_,i)=>k?i*9+8-i:i*10));
 for(const[,cs]of sp.cages||[])if(cs.length<=9)link(cs);for(const cs of sp.apart||[])link(cs);
 return R}
const queen=i=>{const o=[],[r,c]=RC(i);for(let k=1;k<9;k++)for(const[a,b]of[[k,k],[k,-k],[-k,k],[-k,-k]])if(r+a>=0&&r+a<9&&c+b>=0&&c+b<9)o.push((r+a)*9+c+b);return o};
const near=i=>{const[r,c]=RC(i),o=[];if(r)o.push(i-9);if(r<8)o.push(i+9);if(c)o.push(i-1);if(c<8)o.push(i+1);return o};
const sees=(i,v)=>P.spec.queen&&P.spec.queen.includes(v)?new Set([...peers[i],...queen(i)]):v==9&&nine?nine[i]:peers[i];
function start(p,quiet){P=p;peers=buildPeers(p.spec);nine=p.spec.nines?buildPeers({...p.spec,knight:1,king:1}):null;house=buildPeers({regions:p.spec.regions});const s=save[p.id];const go=quiet?s?.g&&!s.fin:going(p);if(!quiet){if(!go)dropView(p);else if(viewOf(p))hintsFor(p).catch(()=>{})}G=go?unpack(s.g):blank();el=go?s.el||0:0;sel=new Set();cur=-1;tool=prev='big';lit=0;past=[];next=[];solved=false;hintCells=[];warned=false;
 const sp=p.spec,ic=[];for(const k of['nonconsec','knight','king','queen','cages','thermos','arrows','sandwich'])if(sp[k]||sp.nines&&(k=='knight'||k=='king'))ic.push(I[k]);const std=['nines','nonconsec','knight','king','queen','cages','thermos','arrows','sandwich','slow'];if(Object.keys(sp).some(k=>!std.includes(k))||!ic.length)ic.push(I.other);$('icons').innerHTML=ic.join('');
 draw($('board'),p,true);show('game');layout();paint();clock();if(!quiet)setTimeout(()=>rulesPop(true),420)}
function clock(){$('time').textContent=set.clock?fmt(el):''}
setInterval(()=>{const n=performance.now();if(scene=='game'&&P&&!solved&&!document.hidden){const o=Math.floor(el);el+=Math.min(1,(n-tick)/1000);if(Math.floor(el)!=o){clock();if(Math.floor(el)%15==0)store()}}tick=n},200);tick=performance.now();
function store(){if(!P||solved)return;const any=G.d.some(Boolean)||G.c.some(Boolean)||G.m.some(Boolean)||G.k.some(Boolean)||G.x.some(Boolean);const s=save[P.id]||{};if(!any&&(!s.g||s.fin))return;save[P.id]={...s,g:packS(G),el:Math.round(el),fin:false,t:Date.now()};touch(P.id)}
function hot(){self.claude?.hot?.snapshot?.(()=>({scene,pack,id:P?.id,row:openRow?.id}))}
function change(f){if(solved)return;const a=packS(G);f();const b=packS(G);if(a!=b){past.push(a);if(past.length>600)past.shift();next=[];hintCells=[];store();check()}paint()}
function step(a,b){if(!a.length||solved)return;b.push(packS(G));G=unpack(a.pop());store();paint()}
function clashes(){const bad=new Set();if(!set.errors)return bad;for(let i=0;i<81;i++){const v=val(i);if(!v)continue;for(const j of sees(i,v))if(val(j)==v){bad.add(i);bad.add(j)}
  if(P.spec.nonconsec)for(const j of near(i))if(val(j)&&Math.abs(val(j)-v)==1){bad.add(i);bad.add(j)}
  if(P.spec.even?.includes(i)&&v%2||P.spec.odd?.includes(i)&&!(v%2))bad.add(i)}return bad}
// with several cells selected, only what every one of them sees is highlighted
const seenBy=l=>l.map(i=>sees(i,val(i))).reduce((a,b)=>new Set([...a].filter(i=>b.has(i))));
function paint(){const E=$('board'),one=sel.size==1?[...sel][0]:-1,v=one>=0?val(one):0,look=one>=0?v:sel.size?0:lit,seen=set.seen&&sel.size?seenBy([...sel]):new Set(),bad=clashes();
 for(let i=0;i<81;i++){paintCell(E,i,+P.given[i]||0,G.d[i],G.c[i],G.m[i],G.x[i],bad.has(i)&&!(+P.given[i]));
  const w=val(i),hit=look&&(one<0||set.match)&&(w?w==look:(G.c[i]|G.m[i])>>look&1),f=sel.has(i)?'#25647a':hit?'#257b79':seen.has(i)?'#2f4d61':'',c=G.k[i];
  const q=E._f[i];if(f)q.setAttribute('fill',f);q.setAttribute('opacity',f?(c?.62:1):0);E._k[i].setAttribute('fill',c?COL[c]:'none');E._k[i].setAttribute('opacity',.62)}
 $('ring').innerHTML=hintCells.map(i=>`<rect x="${i%9*U+4}" y="${Math.floor(i/9)*U+4}" width="${U-8}" height="${U-8}" rx="4" fill="none" stroke="#ffe08a" stroke-width="3.500"/>`).join('');
 for(const b of document.querySelectorAll('[data-t]'))b.setAttribute('aria-pressed',b.dataset.t==tool);$('t-multi').innerHTML=multi(tool=='multi');$('t-pen').innerHTML=I.pen(COL[pen]);document.querySelectorAll('.cdot').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c==pen));
 // a digit that is on the grid nine times is done: grey, but still there to tap for highlighting
 const left=Array(10).fill(9);for(let i=0;i<81;i++)left[val(i)]--;document.querySelectorAll('.dig').forEach(b=>{const n=+b.dataset.d,done=left[n]<=0;b.classList.toggle('done',done);b.setAttribute('aria-label',done?n+', all placed':n)});
 $('b-undo').disabled=!past.length||solved;$('b-redo').disabled=!next.length||solved;clock()}

/* ---------- entering things ---------- */
const open=()=>[...sel].filter(i=>!+P.given[i]);
function digit(n){hintCells=[];if(!sel.size){lit=lit==n?0:n;return paint()}
 const c=open();if(!c.length)return;
 // with several cells selected a digit is always a note, of the kind those cells already use
 const mode=tool=='multi'?'corner':['corner','centre'].includes(tool)?tool:sel.size<2?'big':c.some(i=>!G.d[i]&&G.m[i])&&!c.some(i=>!G.d[i]&&G.c[i])?'centre':'corner';
 change(()=>{if(mode=='big'){const[i]=c;if(G.d[i]==n)G.d[i]=0;else{G.d[i]=n;for(const j of house[i]){G.c[j]&=~(1<<n);G.m[j]&=~(1<<n)}}return}
  const A=mode=='corner'?G.c:G.m,B=mode=='corner'?G.m:G.c,q=c.filter(i=>!G.d[i]);if(!q.length)return;
  if(!set.dual)q.forEach(i=>{if(B[i]){A[i]|=B[i];B[i]=0}});
  const off=q.every(i=>A[i]>>n&1);q.forEach(i=>A[i]=off?A[i]&~(1<<n):A[i]|1<<n)})}
/* Fill notes: every digit that the placed digits still allow under the puzzle's main rules. Clues such as cage totals,
   thermometers, lines and dots are left for the solver, and so are patterns like an X-wing.
   MAIN holds the grid-wide rules only a few puzzles have. Each says whether d at row r, column c clashes with e at row y, column x. */
const beside=(r,c,y,x)=>Math.abs(r-y)+Math.abs(c-x)==1,onDiag=(r,c,y,x)=>Math.abs(r-y)==Math.abs(c-x),rising=(r,c,y,x)=>r+c==y+x&&Math.abs(r-y)==1,hop=(r,c,y,x)=>Math.abs((r-y)*(c-x))==2,boxOf=(r,c)=>Math.floor(r/3)*3+Math.floor(c/3);
const befriends=(d,e,r,c,y,x)=>(d==r+1||d==c+1||d==boxOf(r,c)+1)&&(r==y&&(x==d-1)!=(e==c+1)||c==x&&(y==d-1)!=(e==r+1));
const MAIN={
 noDouble:(d,e,...q)=>beside(...q)&&(d==2*e||e==2*d),
 noFiveTen:(d,e,...q)=>beside(...q)&&(d+e==5||d+e==10),
 dutch:(d,e,r,c,y,x)=>r+c==y+x&&(d==e||Math.abs(r-y)==1&&Math.abs(d-e)<4),
 antiRatio:(d,e,r,c,y,x)=>beside(r,c,y,x)&&[2,3,4,5].some(k=>d==k*e||e==k*d)||boxOf(r,c)==boxOf(y,x)&&(r==y&&d%3==e%3||c==x&&Math.ceil(d/3)==Math.ceil(e/3)),
 eleven:(d,e,...q)=>rising(...q)&&d+e>11,
 oneOrEight:(d,e,...q)=>rising(...q)&&![1,8].includes(Math.abs(d-e)),
 disjoint:(d,e,r,c,y,x)=>d==e&&r%3==y%3&&c%3==x%3,
 distance:(d,e,r,c,y,x)=>d==e&&onDiag(r,c,y,x)&&Math.abs(r-y)<d,
 boxKnight:(d,e,r,c,y,x)=>hop(r,c,y,x)&&boxOf(r,c)==boxOf(y,x)&&Math.abs(d-e)==1,
 knightSums:(d,e,...q)=>hop(...q)&&(d+e==5||d+e==15),
 evenBishop:(d,e,...q)=>d==e&&[2,6,8].includes(d)&&onDiag(...q),
 lightBishop:(d,e,r,c,y,x)=>d==e&&(r+c)%2==0&&onDiag(r,c,y,x),
 daniel:(d,e,r,c,y,x)=>d==e&&d%2==0&&onDiag(r,c,y,x)&&Math.abs(r-y)==1||hop(r,c,y,x)&&(d-e)%2==0&&(boxOf(r,c)==4||boxOf(y,x)==4)||beside(r,c,y,x)&&d+e==10&&!P.spec.xv.some(([,a,b])=>a+b==r*9+c+y*9+x&&(a==r*9+c||b==r*9+c)),
 wrapNines:(d,e,r,c,y,x)=>{const a=Math.abs(r-y),b=Math.abs(c-x);return d==9&&e==9&&Math.min(a,9-a)*Math.min(b,9-b)==2},
 indexing:(d,e,r,c,y,x)=>r==y&&(d==x+1)!=(e==c+1),
 indexing159:(d,e,r,c,y,x)=>r==y&&(c%4==0||x%4==0)&&(d==x+1)!=(e==c+1),
 friendly:(d,e,r,c,y,x)=>befriends(d,e,r,c,y,x)||befriends(e,d,y,x,r,c),
 ordered:(d,e,r,c,y,x)=>{const b=boxOf(r,c);return b==boxOf(y,x)&&d%2==e%2&&d%2!=b%2&&(d<e)!=(r*9+c<y*9+x)}};
const threes=(i,d)=>{const[r,c]=RC(i),at=(y,x)=>y<0||y>8||x<0||x>8?0:val(y*9+x);return[[0,1],[1,0],[1,1],[1,-1]].some(([a,b])=>[[1,2],[-1,1],[-2,-1]].some(([m,n])=>{const u=at(r+a*m,c+b*m),v=at(r+a*n,c+b*n);return u&&v&&(d+u+v)%3}))};
function allowed(i){const sp=P.spec,[r,c]=RC(i),main=P.main||[];let m=0;
 for(let d=1;d<10;d++){if(sp.even?.includes(i)&&d%2||sp.odd?.includes(i)&&!(d%2))continue;const S=sees(i,d);let ok=true;
  for(let j=0;j<81&&ok;j++){const e=val(j);if(!e||j==i)continue;const[y,x]=RC(j);if(e==d&&S.has(j)||sp.nonconsec&&Math.abs(d-e)==1&&beside(r,c,y,x)||main.some(k=>MAIN[k]?.(d,e,r,c,y,x)))ok=false}
  if(ok&&!(main.includes('threes')&&threes(i,d)))m|=1<<d}return m}
// cells that already have notes only lose digits, so nothing the player ruled out comes back
function fillNotes(){if(!P||solved)return;change(()=>{for(let i=0;i<81;i++){if(val(i))continue;const m=allowed(i);if(G.c[i]|G.m[i]){G.c[i]&=m;G.m[i]&=m}else G.c[i]=m}})}
function wipe(cs){for(const i of cs)if(!+P.given[i]){if(G.d[i])G.d[i]=0;else{G.c[i]=G.m[i]=0;G.x[i]=0}}}
function pick(t){if(solved)return;if(t=='pen'&&tool=='pen')pen=pen%3+1;else if(t=='multi'&&tool=='multi')tool=prev;else{if(t=='multi'&&['big','corner','centre'].includes(tool))prev=tool;if(['big','corner','centre'].includes(t))prev=t;tool=t}paint()}
function trash(){if(solved)return;pop('Start again?','Everything you have entered will be cleared. The clock keeps running, and undo brings it back.',[['Clear',()=>{change(()=>{G=blank()});dropView(P);sel.clear();lit=0;paint()}],['Cancel']])}

/* pointer: select, drag, and tool strokes */
let drag=null;const B=$('board');
function cellAt(e){const m=B.getScreenCTM();if(!m)return-1;const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()),c=Math.floor(q.x/U),r=Math.floor(q.y/U);return r<0||r>8||c<0||c>8?-1:r*9+c}
function stroke(i){const{kind,on}=drag;if(drag.done.has(i))return;drag.done.add(i);
 if(kind=='sel'){on?sel.add(i):sel.delete(i);cur=i}
 else if(kind=='erase')wipe([i]);else if(kind=='x'){if(!+P.given[i])G.x[i]=on?1:0}else if(kind=='pen')G.k[i]=on?pen:0}
B.addEventListener('pointerdown',e=>{if(solved||e.button==1)return;const i=cellAt(e);if(i<0){sel.clear();lit=0;return paint()}e.preventDefault();B.focus({preventScroll:true});try{B.setPointerCapture(e.pointerId)}catch{}hintCells=[];
 const right=e.button==2||tool=='erase',add=e.shiftKey||e.ctrlKey||e.metaKey;
 if(right)drag={kind:'erase'};else if(tool=='x')drag={kind:'x',on:!G.x[i]};else if(tool=='pen')drag={kind:'pen',on:G.k[i]!=pen};
 else if(tool=='multi'||add)drag={kind:'sel',on:!sel.has(i)};else{const same=sel.size==1&&sel.has(i);if(!same)sel.clear();drag={kind:'sel',on:true,same}}
 drag.done=new Set();drag.last=i;drag.from=packS(G);lit=0;stroke(i);paint()});
B.addEventListener('pointermove',e=>{if(!drag)return;for(const v of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const m=B.getScreenCTM().inverse(),q=new DOMPoint(v.clientX,v.clientY).matrixTransform(m);
  // corners are ignored so diagonal drags do not catch their neighbours
  const c=Math.floor(q.x/U),r=Math.floor(q.y/U);if(r<0||r>8||c<0||c>8||Math.hypot(q.x/U-c-.5,q.y/U-r-.5)>.47)continue;const i=r*9+c;if(i==drag.last)continue;
  const[r0,c0]=RC(drag.last),n=Math.max(Math.abs(r-r0),Math.abs(c-c0));for(let k=1;k<=n;k++)stroke(Math.round(r0+(r-r0)*k/n)*9+Math.round(c0+(c-c0)*k/n));drag.last=i;drag.moved=true;paint()}});
const end=()=>{if(!drag)return;const d=drag;drag=null;if(d.same&&!d.moved)sel.clear();if(d.kind!='sel'){const b=packS(G);if(b!=d.from){past.push(d.from);next=[];store();check()}}paint()};
B.addEventListener('pointerup',end);B.addEventListener('pointercancel',end);B.addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- finishing ---------- */
function check(){for(let i=0;i<81;i++)if(!val(i)){warned=false;return}
 if([...P.sol].every((c,i)=>+c==val(i)))return win();if(!warned){warned=true;pop('Not quite','The grid is full, but at least one digit is wrong. Use ? then Hint to find it.',[['Close']])}}
function win(){solved=true;sel.clear();lit=0;const s=save[P.id]||{},t=Math.max(1,Math.round(el)),rec=!s.best||t<s.best,first=!s.done;save[P.id]={...s,g:packS(G),el:t,fin:true,done:true,best:rec?t:s.best,t:Date.now()};touch(P.id);flush();paint();
 const F=B._f;F.forEach((f,i)=>{const[r,c]=RC(i);setTimeout(()=>{f.setAttribute('fill','#257b79');f.setAttribute('opacity',1);setTimeout(()=>f.setAttribute('opacity',0),260)},(r+c)*45)});
 const l=sorted(),k=l.findIndex(p=>p.id==P.id),nx=[...l.slice(k+1),...l.slice(0,k)].find(p=>!save[p.id]?.done);
 setTimeout(()=>{const st=document.createElement('p');st.innerHTML=`<span style="display:flex;gap:8px;flex-wrap:wrap">${star(true).repeat(P.stars).replace(/<svg/g,'<svg width="44" height="44"')}</span>`;
  pop('Puzzle solved!',[st,para('Time: '+fmt(t)+(rec&&!first?'\nA new best time!':s.best&&!rec?'\nBest time: '+fmt(s.best):'')),para(`“${P.title}” by ${P.by}`)],[...(nx?[['Next',()=>{fadeTo(()=>start(nx))}]]:[]),['Close',()=>leave()]])},1250)}
function leave(){store();flush();const id=P?.id;fadeTo(()=>{P=null;closeDetail();renderList();show('list');$('rows').scrollTop=rowsTop[pack]||0;document.querySelector(`[data-id="${CSS.escape(id||'')}"]`)?.scrollIntoView({block:'nearest'})})}

/* ---------- hints ----------
   Laid out like the original's: numbered steps through the whole solve, each starting with a question. They were worked out in
   advance (tools/make_hints.js) and load ten puzzles at a time. A hint is [technique, question, reasoning, cells, digits placed, notes removed]. */
const TERMS={
 fullhouse:['Full house','A row, column or box with one empty cell left. The missing digit goes there.'],
 hidden:['Hidden single','A digit with only one place left in a row, column or box. The cell’s other notes can hide it. To spot one, pick a box and a digit, then rule out every cell that can’t hold it.'],
 naked:['Naked single','A cell with only one digit left. Look for cells that see many different digits: the ones in their row, column and box, plus any chess or clue rule.'],
 locked:['Locked candidates','When every place for a digit in one box is in the same row or column, the digit is locked there. It can’t go anywhere else in that row or column. It works the other way round too, from a row or column into a box. Two such cells are often called a pointing pair.'],
 common:['Common peer','Two cells are peers if a digit in one rules it out in the other: same row, column or box, or a chess move apart. A cell that is a peer of every place a digit can go can’t hold that digit. Rules like non-consecutive do the same to the digits either side of it.'],
 force:['Cell forcing','When a cell is down to two or three digits, try each one. If they all rule out the same digit in another cell, that digit goes, even though you don’t know yet which one is right.'],
 naked2:['Naked pair','Two cells that see each other and hold the same two digits. Those digits must go in those cells, so every other cell that sees both loses them.'],
 naked3:['Naked triple','Three cells that see each other and share only three digits between them. No cell needs all three. Every other cell that sees them loses those digits.'],
 naked4:['Naked quad','Four cells that see each other and share only four digits between them. Every other cell that sees them loses those digits.'],
 hidden2:['Hidden pair','Two digits that fit in only the same two cells of a row, column or box. Those cells can’t hold anything else. To spot one, look for two digits that appear in few notes, in the same places.'],
 hidden3:['Hidden triple','Three digits that fit in only the same three cells of a row, column or box. Those cells can’t hold anything else.'],
 twobox:['Multiple lines','When a digit is locked into the same two lines in two boxes, those boxes use up both lines. Everywhere else on those lines loses the digit. It is also called a double pointing pair.'],
 xwing:['X-wing','When a digit has only two places in each of two rows, and they share the same two columns, the four cells make the corners of an X. The digit is in one diagonal or the other, so both columns lose it everywhere else. It also works with rows and columns swapped.'],
 swordfish:['Swordfish','An X-wing with three rows and three columns. When a digit in three rows fits in only the same three columns, those columns lose it everywhere else.'],
 ywing:['Y-wing','A middle cell with two digits sees two other cells with two digits each. Each of those shares one digit with the middle, and they share a third digit with each other. Whatever the middle is, one of the two is that third digit. It is also called an XY-wing.'],
 xyz:['XYZ-wing','A Y-wing where the middle cell holds all three digits. One of the three cells must be the digit they share, so any cell that sees all three loses it.'],
 wwing:['W-wing','Two cells hold the same two digits, and a row, column or box where one of those digits has only two places links them. They can’t both be the linking digit, so at least one of them is the other digit.'],
 skyscraper:['Skyscraper','Take one digit with two places in each of two rows. If two of those places share a column, the digit must be at one of the other two ends. Any cell that sees both ends loses it. It also works with rows and columns swapped.'],
 kite:['Two-string kite','Take one digit with two places in a row and two in a column. If one end of each sees the other, the digit must be at one of the far ends. Any cell that sees both far ends loses it.'],
 turbot:['Turbot fish','Take one digit with two places in each of two areas. If one place in the first sees one in the second, the digit must be at one of the other two ends. Any cell that sees both ends loses it.'],
 xchain:['X-chain','A chain through one digit, using rows, columns and boxes where it has only two places. If one end is wrong, the other must be right, so any cell that sees both ends loses the digit.'],
 xychain:['XY-chain','A chain of cells with two digits each. If the first cell isn’t the end digit, each cell forces the next until the last one is. Any cell that sees both ends loses that digit.'],
 aic:['Alternating chain','A chain of “if this isn’t true, that must be”, through cells with two digits and digits with two places. One of its two ends has to be true, so whatever clashes with both can go.'],
 trial:['What if','Suppose a digit is right and follow what it forces. If something breaks, such as a row with no place for a digit, it was wrong. This is proof by contradiction, and long versions are often called bifurcation. Try it on cells with few options that affect a lot of others.'],
 thermo:['Thermometer limits','Digits rise from the bulb, so each cell needs room for the ones before and after it. On a thermometer of five cells the bulb is at most 5 and the tip is at least 5.'],
 dot:['Kropki dots','A white dot joins consecutive digits. A black dot joins a digit and its double, so 5, 7 and 9 can never touch one.'],
 xv:['X and V','An X joins two digits that add up to 10, so neither can be 5. A V joins two that add up to 5, so they are 1 and 4 or 2 and 3.'],
 green:['German whispers','Neighbours on a green line differ by at least 5. So low digits (1 to 4) and high digits (6 to 9) take turns, and 5 never fits. A 4 only goes next to 9, and a 6 only next to 1.'],
 pal:['Palindrome','The line reads the same in both directions, so cells the same distance from its middle match. Whatever one of them can’t be, the other can’t be either.'],
 renban:['Renban line','The line holds a run of consecutive digits in any order, with no repeats. Digits that are too far from the others on the line can go.'],
 cage:['Killer combinations','A cage has only a few sets of digits that make its total. Work out the sets, then drop digits that are in none of them. The shortest lists come from very high and very low totals.'],
 arrow:['Arrow sums','The digits along the arrow add up to the circle. So the circle is at least the smallest the arrow can add up to, and no digit on the arrow can push the total over 9.'],
 little:['Little killer','A clue outside the grid gives the total along a diagonal. Digits can repeat there if no other rule stops them. Compare the total with the smallest and largest the cells can make.'],
 r45:['The 45 rule','Every row, column and box adds up to 45. If cages cover nearly all of one, subtract their totals to find the cells left over or sticking out.'],
 circles:['Counting circles','Each digit in a circle appears in exactly that many circles. So the number of circles is the sum of the different digits used in them. Compare it with 45, the sum of 1 to 9.'],
 magic:['Magic square','In a three by three magic square of 1 to 9, every row, column and main diagonal adds up to 15. The middle is always 5 and the corners are always even.'],
 sandwich:['Sandwich sums','The clue is the total of the digits between the 1 and the 9 in that row or column. Zero means they are next to each other, and 35 means they are at the two ends.'],
 special:['This puzzle’s own rule','This step uses a rule that only a few puzzles have. Use ? to read it again.']};
let hintFiles={},hintView={};
// what the hint popup last showed for a puzzle, so ? can go back to it. The latest one outlives a reload
const viewOf=p=>{if(!hintView[p.id]){const v=ls.get('view');if(v?.id==p.id)hintView[p.id]=v}return hintView[p.id]};
const keepView=o=>ls.put('view',hintView[P.id]={...viewOf(P),id:P.id,...o}),dropView=p=>{if(viewOf(p)){delete hintView[p.id];ls.put('view',null)}};
const hintsFor=async p=>{const k=Math.floor(all.indexOf(p)/10);hintFiles[k]=hintFiles[k]||fetch(`hints/${k}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{delete hintFiles[k];throw e});return(await hintFiles[k])[p.id]};
// mistakes come first: reasoning on from a wrong digit only makes things worse
function mistake(){const wrong=[],lost=[];let full=true;for(let i=0;i<81;i++){if(G.d[i]&&G.d[i]!=+P.sol[i])wrong.push(i);if(!val(i)){const m=G.c[i]|G.m[i];if(!m)full=false;else if(!(m>>P.sol[i]&1))lost.push(i)}}
 if(wrong.length)return{text:wrong.length==1?'One of the digits you have placed is wrong.':`${wrong.length} of the digits you have placed are wrong.`,more:wrong.length==1?'It is marked on the grid.':'They are marked on the grid.',cells:wrong};
 if(full&&lost.length)return{text:lost.length==1?'One cell no longer has the right digit in its notes.':`${lost.length} cells no longer have the right digit in their notes.`,more:(lost.length==1?'It is':'They are')+' marked on the grid. Work out what else could go there.',cells:lost}}
// a hint is done when its digits are in, or its digits are out of the notes. One that only asks for a thought never is
const hintDone=h=>h[4].length?h[4].every(n=>val(Math.floor(n/9))):h[5].length>0&&h[5].every(n=>{const i=Math.floor(n/9),m=G.c[i]|G.m[i];return val(i)||m&&!(m>>n%9+1&1)});
// the first step the grid doesn't show yet, and the digit it leads to
function hintNext(H){let to=H.findIndex(h=>h[4].length&&!hintDone(h));if(to<0)return[H.length-1,H.length-1];let k=to;while(k&&!H[k-1][4].length)k--;while(k<to&&hintDone(H[k]))k++;return[k,to]}
// go back to the last hint seen, unless the grid has moved on since then
function hintStart(H){const v=viewOf(P)||{},[k,to]=hintNext(H);if(!H[v.k])return{k};if(v.next==k&&(v.was||!hintDone(H[v.k])))return v;
 let n=v.k>=k&&v.k<=to?v.k:k;while(n<to&&hintDone(H[n]))n++;return n==v.k?v:{k:n}}
const seeHint=(H,k,why,term)=>keepView({k,why,term,next:hintNext(H)[0],was:hintDone(H[k]),rules:false,bad:''});
async function hint(direct){const bad=mistake();if(bad){const id=bad.cells.join(),tell=()=>{hintCells=bad.cells;paint();keepView({bad:id});pop('Hint',bad.text+'\n\n'+bad.more,[['Close']])};
  if(viewOf(P)?.bad==id){keepView({rules:false});return tell()}keepView({rules:false});return pop('Hint',bad.text,[['Show me',()=>{tell();return false}],['Close']])}
 const p=P;let H;try{H=await hintsFor(p)}catch{return P==p&&pop('Hint','The hints did not load. Check your connection and try again.',[['Try again',()=>{hint();return false}],['Close']])}
 if(P==p&&scene=='game'&&popped()!=!!direct&&!solved){const v=hintStart(H);showHint(H,v.k,v.why,v.term)}}
const help=()=>{const v=viewOf(P);v&&!v.rules&&!solved?hint(true):rulesPop(false)};
function showHint(H,k,why=false,term=false,from='Next'){const[t,q,a,cells]=H[k],T=TERMS[t];seeHint(H,k,why,term);
 // mark the cells the visible text talks about, so they are easy to find once the hint is closed
 const named=s=>[...s.matchAll(/r(\d)c(\d)/g)].map(m=>(m[1]-1)*9+(m[2]-1));hintCells=[...new Set([...named(q),...(why?cells:[])])];paint();
 const tap=(txt,cls,open,f)=>{const b=document.createElement('button');b.className=cls;b.textContent=txt;b.setAttribute('aria-expanded',open);b.onclick=f;return b},B=[];
 if(T){B.push(para(tap(T[0],'term',term,()=>showHint(H,k,why,!term,'term'))));if(term){const d=para(T[1]);d.className='def';B.push(d)}}
 B.push(para(q));if(a)B.push(why?para('('+a+')'):para(tap('Show the reasoning','why',false,()=>showHint(H,k,true,term,'why'))));const key=P.id+'#'+k,told=ls.get('rc');if(/r\dc\d/.test(q+(why?a:''))&&(!told||told==key)){ls.put('rc',key);const n=para('r4c6 means row 4, column 6.');n.className='def';B.push(n)}
 pop('Hint #'+(k+1),B,[['Previous',()=>{k?showHint(H,k-1,false,false,'Previous'):rulesPop(false);return false}],['Next',()=>{showHint(H,k+1,false,false,'Next');return false}],['Close']]);
 $('pop').classList.add('hint');const N=[...$('btns').children];N[1].disabled=k==H.length-1;fit();
 (from=='term'?$('txt').querySelector('.term'):from=='why'?N[1].disabled?N[2]:N[1]:from=='Previous'?N[0]:N[1].disabled?N[2]:N[1])?.focus({preventScroll:true})}

/* ---------- buttons and keys ---------- */
{const T=[['trash',22,1,I.trash,'Clear the grid'],['multi',124,1,'','Select several cells'],['erase',226,1,I.eraser,'Eraser'],['x',328,1,I.cross,'Mark a cell with an X'],['pen',430,1,'','Highlighter'],['big',22,2,I.big,'Digits'],['corner',124,2,I.corner,'Corner notes'],['centre',226,2,I.centre,'Centre notes']];
 $('tools').innerHTML=T.map(([k,x,r,ic,l])=>`<button class="tool" id="t-${k}" ${k=='trash'?'':`data-t="${k}"`} data-r="${r}" style="left:${x}px" aria-label="${l}" title="${l}">${ic}</button>`).join('')+[1,2,3].map(c=>`<button class="cdot" data-c="${c}" data-r="1" data-o="${(c-1)*30.500}" style="--c:${COL[c]}" aria-label="${['Green','Orange','Pink'][c-1]} highlighter"></button>`).join('')+`<button class="undo" id="b-undo" data-r="2" data-o="7" style="left:347px" aria-label="Undo">${I.undo}</button><button class="undo" id="b-redo" data-r="2" data-o="7" style="left:433px" aria-label="Redo">${I.redo}</button>`+[1,2,3,4,5,6,7,8,9].map(n=>`<button class="dig" data-d="${n}" data-r="3" style="left:${18.500+(n-1)*62.250}px">${n}</button>`).join('');}
$('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!P)return;if(b.id=='t-trash')trash();else if(b.dataset.t)pick(b.dataset.t);else if(b.dataset.d)digit(+b.dataset.d);else if(b.dataset.c){pen=+b.dataset.c;tool='pen';paint()}else if(b.id=='b-undo')step(past,next);else if(b.id=='b-redo')step(next,past)});
$('g-set').innerHTML=I.gear;$('g-fill').innerHTML=I.fill;$('g-fill').onclick=fillNotes;$('g-set').onclick=$('b-set0').onclick=settings;$('g-help').onclick=help;$('prules').onclick=()=>rulesPop(false);$('icons').onclick=()=>rulesPop(false);$('g-back').onclick=()=>leave();$('l-back').onclick=()=>openRow?(closeDetail(),$('rows').scrollTop=rowsTop[pack]||0):(renderHome(),show('home'));
$('b-about').onclick=about;for(const k in PACK)$('pk-'+k).onclick=()=>all.length&&openList(k);
$('rows').onclick=e=>{const b=e.target.closest('.row');if(b)openDetail(all.find(p=>p.id==b.dataset.id))};$('b-cancel').onclick=()=>{closeDetail();$('rows').scrollTop=rowsTop[pack]||0;hot()};$('b-play').onclick=()=>{const p=openRow;fadeTo(()=>start(p))};
$('b-sort').onclick=()=>{sortBy=(sortBy+1)%SORT.length;ls.put('sort',sortBy);closeDetail();renderList();$('rows').scrollTop=0};
$('shade').onclick=()=>popped()&&!solved&&unpop();
addEventListener('keydown',e=>{if(popped()){if(e.key=='Escape'&&!solved)unpop();return}if(scene=='list'){if(e.key=='Escape')$('l-back').click();return}if(scene!='game'||!P||solved)return;
 const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey,n=/^(Digit|Numpad)([1-9])$/.exec(e.code);const stop=()=>e.preventDefault();
 if(mod&&k=='z'){stop();return e.shiftKey?step(next,past):step(past,next)}if(mod&&k=='y'){stop();return step(next,past)}if(mod&&k=='a'){stop();for(let i=0;i<81;i++)sel.add(i);return paint()}if(mod||e.altKey)return;
 if(n){stop();return digit(+n[2])}
 const a={arrowup:[-1,0],arrowdown:[1,0],arrowleft:[0,-1],arrowright:[0,1]}[k];if(a){stop();const[r,c]=RC(cur<0?40:cur);const i=cur<0?40:(r+a[0]+9)%9*9+(c+a[1]+9)%9;if(!e.shiftKey)sel.clear();sel.add(i);cur=i;lit=0;return paint()}
 if(k==' '){if(document.activeElement?.tagName=='BUTTON'&&document.activeElement.matches(':focus-visible'))return;stop();const m=['big','corner','centre'];return pick(m[(m.indexOf(tool)+1)%3])}
 if(k=='delete'||k=='backspace'){stop();return change(()=>wipe(sel))}if(k=='escape'){sel.clear();lit=0;return paint()}
 if(k=='z')return change(()=>{const q=open().filter(i=>!G.d[i]),m=1<<1|1<<9,off=q.every(i=>G.m[i]==m);q.forEach(i=>{G.m[i]=off?0:m;if(!set.dual)G.c[i]=0})});
 if(k=='x')return change(()=>{const q=open(),off=q.every(i=>G.x[i]);q.forEach(i=>G.x[i]=off?0:1)});if(k=='c')return change(()=>{const q=[...sel],off=q.every(i=>G.k[i]==pen);q.forEach(i=>G.k[i]=off?0:pen)});
 if(k=='f')return fillNotes();
 const t={q:'multi',w:'erase',e:'x',r:'pen',a:'big',s:'corner',d:'centre'}[k];if(t)pick(t)});
addEventListener('resize',layout);document.addEventListener('visibilitychange',()=>{if(document.hidden&&scene=='game'){store();flush()}});addEventListener('pagehide',()=>{if(scene=='game')store()});

/* ---------- boot ---------- */
layout();renderHome();
fetch('puzzles.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(l=>{all=l;all.forEach(p=>p.spec_n=Object.keys(p.spec).length);
 const m=all.find(p=>p.title=='The Miracle Sudoku');if(m){draw($('art'),m);const A=buildPeers(m.spec),i=38;$('art').querySelectorAll('.b').forEach((q,j)=>q.setAttribute('fill',j==i?'#25647a':A[i].has(j)?'#2f4d61':'#424242'));for(let j=0;j<81;j++)paintCell($('art'),j,+m.given[j]||0,0,0,0,0,0)}
 renderHome();cloud();
 const go=d=>{if(scene!='home'||!d?.scene||d.scene=='home')return;pack=d.pack||pack;const p=all.find(q=>q.id==d.id);if(d.scene=='game'&&p&&save[p.id]?.g&&!save[p.id].fin)start(p,true);else{openList(pack);const r=all.find(q=>q.id==d.row);if(r)openDetail(r)}};
 self.claude?.hot?.ready?self.claude.hot.ready(go):go(self.claude?.hot?.data)}).catch(()=>{$('sub').textContent='The puzzles did not load. Reload the page to try again.'});
document.fonts?.ready.then(()=>{if(scene=='list')renderList()});
}
