/* Tries the progress code: pack it on one made-up phone, open it on another. Run: npm test */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'..','store.js'),'utf8');
// A made-up phone: its own saved data and nothing shared with the others
function phone(saved,win={}){const mem=saved?{'seven-a-day-1':JSON.stringify(saved)}:{};
  const c={window:win,localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=v}},setTimeout,clearTimeout,console,TextEncoder,TextDecoder,Response,Blob,CompressionStream,DecompressionStream,btoa,atob};
  if(win.claude)c.claude=win.claude;vm.createContext(c);vm.runInContext(src+';this.STORE=STORE',c);c.STORE.mem=mem;return c.STORE}
const plain=x=>JSON.parse(JSON.stringify(x)),raw=o=>'DROP0.'+Buffer.from(typeof o==='string'?o:JSON.stringify(o)).toString('base64url');
const T=1.7e12,q=(u,x={})=>({due:T,s:3,d:5,e:0,i:3,n:1,l:0,t:2,last:T,first:'2027-01-04',miss:0,z:0,u,...x});
const tests={
async'everything comes across to an empty phone'(){
  const a=phone({st:{'d01-1':q(5),'p1-01-1':q(6),'cabc12':q(7)},own:{cabc12:{id:'cabc12',q:'What\'s "grit"? 🌧',a:'Sticking with it',r:'Me',u:7}},flags:{d01:{on:1,u:4}},log:{'2027-01-04':{l:2,n:3}},read:{d01:{at:T}},wk:{u1:{at:T}},bad:{first:{at:T}},prefs:{cap:20,u:9}});
  const b=phone(),code=await a.pack();assert.match(code,/^DROP1\.[\w-]+$/);const r=await b.merge(code);
  assert.deepEqual(plain(b.S),plain(a.S));assert.equal(r.drops,1);assert(b.mem['seven-a-day-1'].includes('grit'),'saved on the phone')},
async'both sides are kept, and the newer answer wins'(){
  const a=phone({read:{d01:{at:T+9},d02:{at:T}},st:{'d01-1':q(5,{n:1}),'d02-1':q(9,{n:4})},log:{'2027-01-04':{l:2}}}),b=phone({read:{d01:{at:T},d03:{at:T}},st:{'d01-1':q(8,{n:7}),'d02-1':q(1)},log:{'2027-01-04':{l:5}}});
  const r=await b.merge(await a.pack());assert.deepEqual(Object.keys(b.S.read).sort(),['d01','d02','d03']);assert.equal(b.S.read.d01.at,T);
  assert.equal(b.S.st['d01-1'].n,7);assert.equal(b.S.st['d02-1'].n,4);assert.equal(b.S.log['2027-01-04'].l,5);assert.equal(r.drops,1)},
async'spaces and line breaks from a text message are fine'(){
  const a=phone({read:{d01:{at:T}}}),b=phone(),c=await a.pack();await b.merge('  '+c.replace(/(.{20})/g,'$1\n')+' ');assert(b.S.read.d01)},
async'a cut-off or made-up code changes nothing'(){
  const a=phone({read:{d01:{at:T}},st:{'d01-1':q(5)}}),c=await a.pack(),b=phone({read:{d05:{at:T}}});
  for(const bad of['','hello','DROP1.','DROP1.abc',c.slice(0,-12),'DROP9.'+c.slice(6),raw([1]),raw(null),raw('"x"'),raw({})])await assert.rejects(b.merge(bad),undefined,bad);
  assert.deepEqual(plain(b.S.read),{d05:{at:T}})},
async'odd or unsafe pieces are left out'(){
  const b=phone(),x='<img src=x onerror=alert(1)>';
  await b.merge(raw(JSON.stringify({read:{d01:{at:T},[x]:{at:T},d02:{at:x},d03:5},st:{'d01-1':q(5),'d01-1"':q(5),'d02-1':q(5,{due:x})},bad:{first:{at:T},[x]:{at:T}},log:{'2027-01-04':{l:2,[x]:3,n:x},constructor:{l:9}},own:{cok1:{id:'other',q:'Fine',a:'Yes',u:5,extra:x},cbad:{q:5,u:5},[x]:{q:'a',a:'b',u:5}},prefs:{cap:x,u:5}}).replace('"log":{','"log":{"__proto__":{"l":9},')));
  assert.deepEqual(plain(b.S.read),{d01:{at:T}});assert.deepEqual(Object.keys(b.S.st),['d01-1']);assert.deepEqual(plain(b.S.bad),{first:{at:T}});
  assert.deepEqual(plain(b.S.log),{'2027-01-04':{l:2}});assert.deepEqual(plain(b.S.own),{cok1:{id:'cok1',q:'Fine',a:'Yes',r:'',u:5}});assert.equal(b.S.prefs.cap,15);assert.equal({}.l,undefined)},
async'inside Claude, what came in goes to the private store too'(){
  const docs={},doc=d=>({set:async x=>{docs[d]=x},update:async x=>{Object.assign(docs[d]||={},x)}}),col={doc,onSnapshot:f=>f({docs:[],metadata:{fromCache:false}})};
  const b=phone(null,{claude:{use:async k=>k==='db'?{collection:()=>col}:{id:async()=>'me'}}});await b.connect(()=>{},()=>{});
  const a=phone({read:{d01:{at:T}},st:{'d01-1':q(5)},prefs:{cap:20,u:9}});await b.merge(await a.pack());await new Promise(r=>setTimeout(r,50));
  assert(docs.drops?.read?.d01,'drops saved');assert(docs.look?.s?.['d01-1'],'questions saved')}};
(async()=>{let bad=0;for(const[n,f]of Object.entries(tests))try{await f();console.log('ok  '+n)}catch(e){bad++;console.log('NO  '+n+'\n    '+(e.message||e))}if(bad)process.exit(1)})();
