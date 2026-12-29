/* What you've done, saved. On this device right away. Inside Claude it also goes to a private store that only you can read.
   Records, each with u (when it last changed; the newest wins when two copies meet):
   st     flashcards and drop questions: when each comes back (FSRS numbers)
   read   which drops you've read      wk    week look backs you've done     bad  achievements, once earned they stay
   flags  things you marked to check   own   cards you made                  log  small daily counts      prefs  settings
   In the private store: p1-01 and so on hold card sets, look holds drop questions, drops holds read, wk and bad, own-<id> your cards. */
const STORE=(()=>{
const KEY='seven-a-day-1',S={st:{},own:{},flags:{},log:{},read:{},wk:{},bad:{},prefs:{cap:15,u:0}};
try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o)for(const k in S)if(o[k])S[k]=k==='prefs'?{...S.prefs,...o[k]}:o[k]}catch{}
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),deep=(a,b)=>{const o={...a};for(const k in b)o[k]=obj(b[k])&&obj(o[k])?deep(o[k],b[k]):b[k];return o};
const dirty=new Map(),known=new Set();let col=null,synced=false,busy=false,retry=0,noDb=false,isReady=false,say=()=>{},changed=()=>{};
const docOf=id=>/^d\d+-/.test(id)?'look':/^p\d-\d\d-/.test(id)?id.slice(0,5):'own-'+id;
function touch(doc,part){dirty.set(doc,deep(dirty.get(doc)||{},part));local();pump()}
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
const pad=n=>String(n).padStart(2,'0'),dayOf=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
return{S,connect,dayOf,get ready(){return isReady},
  put(id,s){S.st[id]={...s,u:Date.now()};const d=docOf(id);touch(d,{k:d.startsWith('own-')?'own':'set',s:{[id]:S.st[id]}})},
  mark(m,id){if(S[m][id])return false;S[m][id]={at:Date.now()};touch('drops',{k:'drops',[m]:{[id]:S[m][id]}});return true},
  count(f,n=1){const d=dayOf(),o=S.log[d]||={};o[f]=(o[f]||0)+n;touch('log-'+d.slice(0,7),{k:'log',d:{[d]:{...o}}})},
  flag(id){S.flags[id]={on:S.flags[id]?.on?0:1,u:Date.now()};touch('flags',{k:'flags',f:{[id]:S.flags[id]}});return!!S.flags[id].on},
  card(c){S.own[c.id]={...c,u:Date.now()};touch('own-'+c.id,{k:'own',card:S.own[c.id]})},
  cap(n){S.prefs={cap:n,u:Date.now()};touch('prefs',{k:'prefs',...S.prefs})}}})();
