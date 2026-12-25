const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');process.chdir((fs.mkdirSync(root+'/work/shots',{recursive:true}),root+'/work'));
exports.open=async(port,ctx)=>{const srv=http.createServer((q,r)=>{const f=path.join(root,q.url=='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('js')?'text/javascript':f.endsWith('json')?'application/json':'text/html'});r.end(d)})}).listen(port);
const b=await chromium.launch();const c=await b.newContext(ctx);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&!/fonts|ERR_/.test(m.text())&&errs.push(m.text()));await p.goto(`http://localhost:${port}/`);await p.waitForTimeout(600);
const at=async(r,c)=>{const m=await p.evaluate(()=>{const m=document.getElementById('board').getScreenCTM();return{a:m.a,e:m.e,f:m.f}});return[m.e+(c+.5)*61*m.a,m.f+(r+.5)*61*m.a]};
return{b,c,p,errs,at,done:async()=>{await b.close();srv.close()}}};
exports.puzzles=()=>JSON.parse(fs.readFileSync(root+'/puzzles.json'));
