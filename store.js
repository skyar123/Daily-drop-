/* What you've done, saved. On this device right away. Inside Claude it also goes to a private store that only you can read.
   Records, each with u (when it last changed; the newest wins when two copies meet):
   st     flashcards and drop questions: when each comes back (FSRS numbers)
   read   which drops you've read      wk    week look backs you've done     bad  achievements, once earned they stay
   flags  things you marked to check   own   cards you made                  log  small daily counts      prefs  settings
   The progress code (pack and merge) carries all of this to another device by copy and paste.
   In the private store: p1-01 and so on hold card sets, look holds drop questions, drops holds read, wk and bad, own-<id> your cards. */
const STORE=(()=>{
const KEY='seven-a-day-1',S={st:{},own:{},flags:{},log:{},read:{},wk:{},bad:{},prefs:{cap:15,u:0}};
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o)for(const k in S)if(o[k])S[k]=k==='prefs'?{...S.prefs,...o[k]}:o[k]}catch{}
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),deep=(a,b)=>{const o={...a};for(const k in b)o[k]=obj(b[k])&&obj(o[k])?deep(o[k],b[k]):b[k];return o};
const dirty=new Map(),known=new Set();let col=null,synced=false,busy=false,retry=0,noDb=false,isReady=false,say=()=>{},changed=()=>{},written=()=>{};
const docOf=id=>/^d\d+-/.test(id)?'look':/^p\d-\d\d-/.test(id)?id.slice(0,5):'own-'+id;
function touch(doc,part){dirty.set(doc,deep(dirty.get(doc)||{},part));local();written();pump()}
async function pump(){
  if(!col||!synced||busy){if(noDb)say('Saved on this device');return}
  busy=true;
  while(dirty.size){const[d,part]=dirty.entries().next().value;dirty.delete(d);say('Saving');
    try{if(known.has(d))await col.doc(d).update(part);else{await col.doc(d).set(part);known.add(d)}retry=0;say('Saved')}
    catch(e){dirty.set(d,deep(part,dirty.get(d)||{}));if(['quota_exceeded','revoked','not_granted','capability_disabled','invalid_argument'].includes(e?.code)){say('Saved on this device only');busy=false;return}say('Saved here, will retry');setTimeout(pump,Math.min(6e4,3000*2**retry++));break}}
  busy=false}
const newer=(a,b)=>!a||(b.u||0)>=(a.u||0);
function takeIn(x){
  if(x.s)for(const c in x.s)if(newer(S.st[c],x.s[c]))S.st[c]={...x.s[c]};
  if(x.k==='own'&&x.card&&newer(S.own[x.card.id],x.card))S.own[x.card.id]={...x.card};
  if(x.k==='flags')for(const c in x.f||{})if(newer(S.flags[c],x.f[c]))S.flags[c]={...x.f[c]};
  if(x.k==='drops')for(const m of['read','wk','bad'])for(const c in x[m]||{})if(!S[m][c]||x[m][c].at<S[m][c].at)S[m][c]={...x[m][c]};
  if(x.k==='log')for(const d in x.d||{}){const o=S.log[d]||={};for(const f in x.d[d])o[f]=Math.max(o[f]||0,x.d[d][f]||0)}
  if(x.k==='prefs'&&newer(S.prefs,x))S.prefs={cap:x.cap||15,u:x.u||0}}
// Anything this device knows that the private store doesn't goes up once, after the first full read
function catchUp(have){const add=(d,p)=>dirty.set(d,deep(dirty.get(d)||{},p));
  for(const c in S.st){const d=docOf(c),r=have[d]?.s?.[c];if(!r||(r.u||0)<(S.st[c].u||0))add(d,{k:d.startsWith('own-')?'own':'set',s:{[c]:S.st[c]}})}
  for(const c in S.own){const r=have['own-'+c]?.card;if(!r||(r.u||0)<S.own[c].u)add('own-'+c,{k:'own',card:S.own[c]})}
  for(const c in S.flags){const r=have.flags?.f?.[c];if(!r||r.u<S.flags[c].u)add('flags',{k:'flags',f:{[c]:S.flags[c]}})}
  for(const m of['read','wk','bad'])for(const c in S[m])if(!have.drops?.[m]?.[c])add('drops',{k:'drops',[m]:{[c]:S[m][c]}});
  if((S.prefs.u||0)>(have.prefs?.u||0))add('prefs',{k:'prefs',...S.prefs});
  for(const d in S.log){const r=have['log-'+d.slice(0,7)]?.d?.[d]||{};if(Object.keys(S.log[d]).some(f=>(r[f]||0)<S.log[d][f]))add('log-'+d.slice(0,7),{k:'log',d:{[d]:S.log[d]}})}}
const ready=()=>{if(!isReady){isReady=true;if(noDb)say('Saved on this device')}changed()};
async function connect(onSay,onChange){say=onSay;changed=onChange;
  if(!window.claude?.use){noDb=true;ready();return}
  const slow=setTimeout(()=>{if(!synced){noDb=true;ready()}},6000);
  try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]),uid=user&&await user.id();if(!db||!uid)throw 0;
    col=db.collection('data/users/'+uid);
    col.onSnapshot(q=>{q.docs.forEach(d=>takeIn(d.data()));
      if(!q.metadata.fromCache){q.docs.forEach(d=>known.add(d.id));if(!synced){synced=true;noDb=false;clearTimeout(slow);catchUp(Object.fromEntries(q.docs.map(d=>[d.id,d.data()])));say('Saved');pump();ready()}}
      local();changed()},()=>{col=null;noDb=true;say('Saved on this device only');ready()})}
  catch{clearTimeout(slow);noDb=true;ready()}}
/* The progress code. DROP1 is squeezed, DROP0 is plain for older browsers. A code can come from anywhere, so clean() keeps only what it knows. */
const toText=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const toBytes=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const through=async(b,s)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer());
async function pack(){const b=new TextEncoder().encode(JSON.stringify(S));return typeof CompressionStream==='undefined'?'DROP0.'+toText(b):'DROP1.'+toText(await through(b,new CompressionStream('deflate')))}
function clean(o){
  const n=(x,lo,hi)=>typeof x==='number'&&x>=lo&&x<=hi,when=x=>n(x,1,4e12),u=x=>when(x)?Math.min(x,Date.now()):0,str=x=>typeof x==='string'?x.slice(0,900):'';
  const each=(m,id,f)=>{const r={};if(obj(m))for(const k of Object.keys(m))if(id.test(k)&&obj(m[k])){const v=f(m[k],k);if(v)r[k]=v}return r};
  const LIM={due:[1,4e12],s:[.001,4e4],d:[1,10],e:[0,4e4],i:[0,4e4],n:[0,1e5],l:[0,1e5],t:[0,3],last:[1,4e12],miss:[0,1],z:[0,1]},ITEM=/^(d\d{2,3}-\d|p\d-\d\d-\d{1,2}|c[a-z0-9]{2,20})$/,at=x=>when(x.at)&&{at:x.at};
  return{st:each(o.st,ITEM,x=>{const r={u:u(x.u)};for(const k in LIM)if(n(x[k],...LIM[k]))r[k]=x[k];if(/^\d{4}-\d\d-\d\d$/.test(x.first))r.first=x.first;return(r.z||['due','s','d','n','l','t','last'].every(k=>k in r))&&r}),
    own:each(o.own,/^c[a-z0-9]{2,20}$/,(x,id)=>{const r={id,r:str(x.r),u:u(x.u)};if(x.gone)r.gone=1;if(Array.isArray(x.o)&&x.o.length===3)Object.assign(r,{s:str(x.s),o:x.o.map(str),w:str(x.w)});else Object.assign(r,{q:str(x.q),a:str(x.a)});return(r.gone||(r.o?r.s&&r.o.every(Boolean):r.q&&r.a))&&r}),
    flags:each(o.flags,/^(d\d{2,3}|p\d-\d\d-\d{1,2}|c[a-z0-9]{2,20})$/,x=>({on:x.on?1:0,u:u(x.u)})),
    log:each(o.log,/^\d{4}-\d\d-\d\d$/,x=>{const r={};for(const k of Object.keys(x))if(/^[a-z]$/.test(k)&&n(x[k],0,1e4))r[k]=x[k];return r}),
    read:each(o.read,/^d\d{2,3}$/,at),wk:each(o.wk,/^u\d{1,2}$/,at),bad:each(o.bad,/^[a-z]{2,12}$/,at),prefs:obj(o.prefs)&&n(o.prefs.cap,1,200)?{cap:o.prefs.cap,u:u(o.prefs.u)}:null}}
// Adds a code to what's here. Nothing is erased: reading adds up, and the newer answer wins. Throws if the code is no good, and changes nothing.
async function merge(code,opts={}){
  const m=String(code).replace(/\s+/g,'').match(/^DROP([01])\.([\w-]{4,2000000})$/);if(!m)throw Error('not a code');
  let b=toBytes(m[2]);if(m[1]==='1')b=await through(b,new DecompressionStream('deflate'));
  const o=JSON.parse(new TextDecoder().decode(b));if(!obj(o))throw Error('not a code');
  const x=clean(o);if(!['st','own','flags','log','read','wk','bad'].some(k=>Object.keys(x[k]).length))throw Error('nothing in it');
  const had=Object.keys(S.read).length;
  takeIn({s:x.st});for(const c in x.own)takeIn({k:'own',card:x.own[c]});takeIn({k:'flags',f:x.flags});takeIn({k:'drops',read:x.read,wk:x.wk,bad:x.bad});takeIn({k:'log',d:x.log});if(x.prefs)takeIn({k:'prefs',...x.prefs});
  local();if(!opts.silent)written();if(col&&synced){catchUp({});pump()}
  return{drops:Object.keys(S.read).length-had}}
const pad=n=>String(n).padStart(2,'0'),dayOf=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
return{S,connect,dayOf,pack,merge,onWrite:fn=>{written=fn||(()=>{})},get ready(){return isReady},
  put(id,s){S.st[id]={...s,u:Date.now()};const d=docOf(id);touch(d,{k:d.startsWith('own-')?'own':'set',s:{[id]:S.st[id]}})},
  mark(m,id){if(S[m][id])return false;S[m][id]={at:Date.now()};touch('drops',{k:'drops',[m]:{[id]:S[m][id]}});return true},
  count(f,n=1){const d=dayOf(),o=S.log[d]||={};o[f]=(o[f]||0)+n;touch('log-'+d.slice(0,7),{k:'log',d:{[d]:{...o}}})},
  flag(id){S.flags[id]={on:S.flags[id]?.on?0:1,u:Date.now()};touch('flags',{k:'flags',f:{[id]:S.flags[id]}});return!!S.flags[id].on},
  card(c){S.own[c.id]={...c,u:Date.now()};touch('own-'+c.id,{k:'own',card:S.own[c.id]})},
  cap(n){S.prefs={cap:n,u:Date.now()};touch('prefs',{k:'prefs',...S.prefs})}}})();
