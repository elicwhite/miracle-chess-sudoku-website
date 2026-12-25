import fs from 'fs';import {fileURLToPath} from 'url';const S=fileURLToPath(new URL('../work/',import.meta.url)),D=S+'dl/sudokupad-penpa-import/src/sudokupad/';
const {loadFPuzzle:L}=await import(D+'fpuzzlesdecoder.js'),{PuzzleZipper:Z}=await import(D+'puzzlezipper.js');
const J=s=>{if(typeof s=='object')return s;try{return JSON.parse(s)}catch{return JSON.parse(Z.unzip(s))}};
fs.mkdirSync(S+'raw_pad',{recursive:true});
let n=0;for(const f of fs.readdirSync(S+'sp')){try{const t=fs.readFileSync(S+'sp/'+f,'utf8').trim(),m=t.match(/^(scl|ctc|fpuzzles|fpuz)([\s\S]*)$/);let b=m[2];if(/%[0-9A-F]{2}/i.test(b))b=decodeURIComponent(b);let j=L.decompressPuzzle(b);if(!j||j.length<b.length*.5)j=b;
 let o=J(j);if(m[1].startsWith('f'))o=J(L.parseFPuzzle(o));if(!o.cells)throw Error('no cells '+JSON.stringify(o).slice(0,120));fs.writeFileSync(S+'raw_pad/'+f.replace('.txt','.json'),JSON.stringify(o));n++}catch(e){console.log(f,String(e).slice(0,200))}}
console.log(n,'decoded');
