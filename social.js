/* Friends: the group feed. Modeled on the Social tab in Oat and About.
   The hard rule: this file only gets the helpers in APP's pub. It never opens saved progress. What goes out is the name you pick, your level, words you type,
   the public name of a drop, level or achievement you chose to share, and, if you tap Add mine, how many drops you read this week.
   Two places it can keep things: a Claude page's shared store, or your own Firebase project (config.js and firestore.rules). Both use the same small set of calls:
   get, list, add, set, del. The records are people, posts, replies, reacts, together, reports, members and mods. A new field has to be added to firestore.rules too. */
const SOCIAL=(()=>{
let U,B=null,state='new',name='',mod=false,oops='',posts=[],people={},max=15,busy=false,day=-1,sent=-1;
const $=i=>document.getElementById(i),box=()=>$('group');
const WHY={late:'That took too long.','permission-denied':'Firebase said no. The rules may not be published yet.','not-found':'The Firebase database isn\'t set up yet.','auth/network-request-failed':'Can\'t reach Google right now.','auth/unauthorized-domain':'Firebase doesn\'t know this address yet. Add it under Authentication, Settings, Authorized domains.','auth/operation-not-allowed':'Google sign-in isn\'t switched on in Firebase yet.','auth/popup-blocked':'The Google window was blocked. Switching to full-page sign-in.','auth/operation-not-supported-in-this-environment':'Switching to full-page Google sign-in.','auth/popup-closed-by-user':'The Google window closed before you finished.','auth/cancelled-popup-request':''};
const why=e=>!navigator.onLine?'You\'re offline. Friends needs the internet.':WHY[e?.code]??'Something went wrong. Try again in a minute.';
const soon=p=>Promise.race([p,new Promise((_,no)=>setTimeout(no,15e3,{code:'late'}))]);
const ago=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?'just now':m<60?m+' min ago':m<1440?Math.floor(m/60)+' h ago':new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'})};
const kindOf=ref=>({badge:'win',level:'win',drop:'learn',day:'answer'}[ref.split('/')[0]]||'chat');

/* ---- the two places ---- */
async function inClaude(){const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]),uid=user&&await user.id();if(!db||!uid)return null;
  return{kind:'claude',uid,get:async p=>{const s=await db.doc(p).get();return s.exists?s.data():null},
    list:async(c,o={})=>{let q=db.collection(c);if(o.eq)q=q.where(o.eq[0],'==',o.eq[1]);if(o.desc)q=q.orderBy('at','desc');const l=(await q.limit(o.max||300).get()).docs.map(d=>({...d.data(),id:d.id}));return o.in?l.filter(x=>o.in[1].includes(x[o.in[0]])):l},
    add:(c,x)=>db.collection(c).add({...x,at:Date.now()}),set:(p,x)=>db.doc(p).set({...x,at:Date.now()}),del:p=>db.doc(p).delete()}}
async function onFirebase(){const V='https://www.gstatic.com/firebasejs/13.5.1/firebase-',[a,u,f]=await Promise.all(['app','auth','firestore-lite'].map(x=>import(V+x+'.js')));
  const cfg=window.FIREBASE.sameOriginAuth?{...window.FIREBASE,authDomain:location.host}:window.FIREBASE;
  const app=a.getApps().length?a.getApp():a.initializeApp(cfg),auth=u.getAuth(app),db=f.getFirestore(app),plain=d=>{const x=d.data();return{...x,id:d.id,at:x.at?.toMillis?.()||0}},now=()=>({at:f.serverTimestamp()});
  u.getRedirectResult(auth).catch(e=>{if(e?.code)oops=why(e)});
  await auth.authStateReady();
  return{kind:'firebase',get uid(){return auth.currentUser?.uid||''},
    in:()=>{const g=new u.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});return u.signInWithPopup(auth,g).catch(e=>{if(e?.code==='auth/popup-blocked'||e?.code==='auth/operation-not-supported-in-this-environment')return u.signInWithRedirect(auth,g);throw e})},out:()=>u.signOut(auth),
    get:async p=>{const s=await f.getDoc(f.doc(db,p));return s.exists()?plain(s):null},
    list:async(c,o={})=>{const w=[];if(o.eq)w.push(f.where(o.eq[0],'==',o.eq[1]));if(o.in)w.push(f.where(o.in[0],'in',o.in[1]));if(o.desc)w.push(f.orderBy('at','desc'));w.push(f.limit(o.max||300));return(await f.getDocs(f.query(f.collection(db,c),...w))).docs.map(plain)},
    add:(c,x)=>f.addDoc(f.collection(db,c),{...x,...now()}),set:(p,x)=>f.setDoc(f.doc(db,p),{...x,...now()}),del:p=>f.deleteDoc(f.doc(db,p)),
    delMany:async ps=>{for(let i=0;i<ps.length;i+=400){const b=f.writeBatch(db);ps.slice(i,i+400).forEach(p=>b.delete(f.doc(db,p)));await b.commit()}}}}

/* ---- getting in ---- */
const says=(h,p,b='')=>box().innerHTML=`<div class="card jo"><h2>${h}</h2><p>${p}</p>${b}<p class="msg" id="so-m" role="status">${U.esc(oops)}</p></div>`;
async function open(){if(state==='new'){state='wait';says('Opening your group','One moment.');
    try{B=window.claude?.use?await soon(inClaude()):window.FIREBASE?await soon(onFirebase()):null}catch(e){oops=why(e);B=null}
    if(!B){state='off';return off()}return enter()}
  if(state==='in'){level();if(day!==CLUB.today(new Date(),U.DROPS.length))home();else{feed();together()}}else if(state==='off')off()}
// Friends see your level next to your name, so it goes up when you do
const level=()=>{const lv=U.lvl().i;if(lv!==sent){sent=lv;B.set('people/'+B.uid,{name,lv}).catch(()=>{sent=-1})}};
const off=()=>says('Your group isn\'t on yet','Friends can join once this app has its own website. Until then, tap anything above to send it as a picture or a text.');
async function enter(){oops='';if(!B.uid){state='door';return door()}
  try{if(B.kind==='firebase'&&!await soon(B.get('members/'+B.uid))){state='code';return code()}
    const p=await soon(B.get('people/'+B.uid));if(!p){state='name';return naming()}name=p.name;mod=B.kind==='firebase'&&!!await soon(B.get('mods/'+B.uid).catch(()=>null));
    sent=p.lv;level();state='in';home()}
  catch(e){state='oops';oops=why(e);says('That didn\'t open','',`<button data-soc="again">Try again</button>`)}}
const door=()=>says('Learn it with your people','See what friends picked up today, cheer them on, and answer the same question.',`<button class="go" data-soc="in">Sign in with Google</button><p class="sub">Your email isn't shown to anyone. You pick the name people see. Posts stay until you delete them, and you can remove your profile anytime.</p>`);
const code=()=>says('What\'s the invite code?','The person who sent you here has it. You only need it once.',`<label for="so-c" class="vh">Invite code</label><input id="so-c" maxlength="80" autocomplete="off" autocapitalize="none" spellcheck="false"><div class="row"><button class="go" data-soc="code">Come in</button><button data-soc="out">Sign out</button></div>`);
const naming=()=>says(name?'Change your name':'Pick a name','It\'s what your friends will see, along with your level. It doesn\'t have to be your real name.',`<label for="so-n" class="vh">Name</label><input id="so-n" maxlength="40" autocomplete="nickname" value="${U.esc(name)}"><div class="row"><button class="go" data-soc="name">Use this name</button>${name?'<button data-soc="home">Cancel</button>':''}</div>`);

/* ---- the group ---- */
function home(){const q=day=CLUB.today(new Date(),U.DROPS.length),d=U.cardOf('day/'+q);
  box().innerHTML=`<div class="row" style="justify-content:space-between;margin-top:14px"><p>You're here as <b>${U.esc(name)}</b></p><button class="text" data-soc="rename">Change</button></div>
  ${B.kind==='claude'?'<p class="note">This copy lives in Claude, so for now it\'s just you. Friends can join once the app has its own website.</p>':''}
  <div class="card" style="--c:${d.c}"><p class="sub">Everyone gets the same question today</p><h2>${U.esc(d.t)}</h2><div><button class="go" data-soc="write" data-r="day/${q}">Answer</button></div></div>
  <div id="so-g"></div><div id="so-r"></div>
  <div class="row" style="margin-top:16px;justify-content:space-between"><h2>Latest</h2><div class="row"><button data-soc="write" data-r="">Say something</button><button data-soc="feed">Check for new</button></div></div><div id="so-l"></div>${B.kind==='firebase'?'<div class="row" style="margin-top:18px;gap:16px"><button class="text" data-soc="out">Sign out</button><button class="text" data-soc="forget">Remove my profile</button></div>':''}`;
  feed().then(()=>{if(mod)reports()});together()}
async function feed(){const el=$('so-l');if(!el||busy)return;busy=true;if(!posts.length)el.innerHTML='<p class="msg">Getting posts</p>';
  try{const[p,all]=await soon(Promise.all([B.list('people',{max:300}),B.list('posts',{desc:true,max})]));people=Object.fromEntries(p.map(x=>[x.id,x]));
    const ids=all.map(x=>x.id),re=[],rp=[];for(let i=0;i<ids.length;i+=30){const c=ids.slice(i,i+30),[a,b]=await soon(Promise.all([B.list('reacts',{in:['post',c],max:1000}),B.list('replies',{in:['post',c],max:1000})]));re.push(...a);rp.push(...b)}
    const was=Object.fromEntries(posts.map(x=>[x.id,x]));posts=all.map(x=>({...x,open:was[x.id]?.open,draft:was[x.id]?.draft,re:re.filter(r=>r.post===x.id),rp:rp.filter(r=>r.post===x.id).sort((a,b)=>a.at-b.at)}));list(all.length===max)}
  catch(e){if($('so-l'))$('so-l').innerHTML=`<p class="msg" role="alert">${U.esc(why(e))}</p><button data-soc="feed">Try again</button>`}busy=false}
const who=u=>people[u]||{name:'Someone',lv:0},byline=(x,end='')=>`<div class="by">${ART.dewey(who(x.uid).lv)}<span><b>${U.esc(who(x.uid).name)}</b><small>${U.esc(CLUB.LEVELS[who(x.uid).lv]?.[1]||'')}, ${ago(x.at)}</small></span>${end}</div>`;
const post=x=>{const mine=x.re.find(r=>r.uid===B.uid)?.r,hi=x.kind==='hi',open=x.open;return`<article class="post" data-p="${U.esc(x.id)}">${byline(x,`<button data-soc="dots" aria-label="More for this post">${U.ic('dots')}</button>`)}${hi?`<p>${x.uid===B.uid?'You joined. Welcome!':'Just joined. Say hi!'}</p>`:''}${x.ref?U.attach(x.ref):''}${x.text?`<p class="tx">${U.esc(x.text)}</p>`:''}
  <div class="rx">${Object.entries(CLUB.REACT).map(([k,v])=>{const n=x.re.filter(r=>r.r===k).length;return`<button data-soc="react" data-k="${k}" aria-pressed="${mine===k}" aria-label="${v[0]}, ${n}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${v[1]}</svg>${v[0]}${n?' '+n:''}</button>`}).join('')}</div>
  <button class="text" data-soc="open" style="justify-self:start" aria-expanded="${!!open}">${x.rp.length?U.some(x.rp.length,'reply').replace('replys','replies'):'Reply'}</button>
  ${open?x.rp.map(r=>`<div class="rep">${byline(r,r.uid===B.uid||x.uid===B.uid||mod?`<button data-soc="delr" data-r="${U.esc(r.id)}" aria-label="Delete this reply">${U.ic('x')}</button>`:'')}<p class="tx">${U.esc(r.text)}</p></div>`).join('')+`<div><label for="re-${U.esc(x.id)}" class="vh">Your reply</label><textarea id="re-${U.esc(x.id)}" rows="2" maxlength="500" placeholder="Your reply">${U.esc(x.draft||'')}</textarea><button data-soc="reply" style="margin-top:8px;background:#e9e3ff">Send</button></div>`:''}</article>`};
let full=false;function list(more=full){full=more;const el=$('so-l');if(!el)return;el.innerHTML=posts.length?posts.map(post).join('')+(more&&max<90?'<button data-soc="more" style="margin-top:12px">Older posts</button>':''):'<p class="msg">Nothing here yet. Share a drop or answer the question to start it off.</p>'}
const redo=x=>{const e=box().querySelector(`[data-p="${CSS.escape(x.id)}"]`);if(e)e.outerHTML=post(x)};
// The week's total. Only the sum shows, and nothing is added until someone taps.
async function together(party){const el=$('so-g');if(!el)return;try{const w=CLUB.weekKey(new Date()),l=await soon(B.list('together',{eq:['week',w],max:500})),n=l.reduce((a,x)=>a+x.n,0),mine=l.find(x=>x.id===w+'_'+B.uid)?.n||0,now=U.weekDrops(),to=CLUB.nextStep(n);if(!$('so-g'))return;
    el.innerHTML=`<div class="card" style="--c:#fff"><h2>Together this week</h2><p>${n?`${U.some(n,'drop')} read. Next stop, ${to}.`:'Be the first to add yours.'}</p><div class="pb" role="img" aria-label="${n} of ${to}"><i style="width:${n&&Math.max(4,n/to*100)}%"></i></div>${now>mine?`<div><button data-soc="add" data-n="${now}" style="background:#e9e3ff">Add mine (${now-mine})</button></div>`:mine?'<p class="sub">Yours are in.</p>':'<p class="sub">Read a drop this week and you can add it.</p>'}<p class="sub">Only the total shows, not who read what.</p></div>`;if(party)U.toast(n+' together this week')}catch{el.innerHTML=''}}
async function reports(){const el=$('so-r');try{const l=await soon(B.list('reports',{max:50}));el.innerHTML=l.length?`<div class="card" style="--c:#ffe6e6"><h2>${U.some(l.length,'post')} to look at</h2><p class="sub">Only you and your helpers see this.</p>${l.map(r=>{const p=posts.find(x=>x.id===r.post),t=r.reply?p?.rp.find(x=>x.id===r.reply)?.text:p?.text||p&&U.cardOf(p.ref)?.t;return`<div class="rep"><p>${t?U.esc(t):'An older post, or one that is already gone.'}</p><div class="row"><button data-soc="fine" data-r="${U.esc(r.id)}">Clear it</button>${t?`<button data-soc="model" data-r="${U.esc(r.id)}" data-p="${U.esc(r.post)}" data-c="${U.esc(r.reply)}">Remove it</button>`:''}</div></div>`}).join('')}</div>`:''}catch{el.innerHTML=''}}

/* ---- doing things ---- */
const SAFE='<p class="sub">Everyone in your group can read it. Keep clients out of it, even without names.</p>';
async function send({ref='',text=''}){oops='';if(state!=='in')return false;const kind=kindOf(ref);if(!text&&(!ref||kind==='answer'))return false;try{await soon(B.add('posts',{uid:B.uid,text,kind,ref}));U.did(kind==='answer'?'a':'p');if(box().isConnected&&$('so-l'))feed();return true}catch(e){oops=why(e);return false}}
async function remove(id){const x=posts.find(p=>p.id===id),kids=[...(x?.rp||[]).map(r=>'replies/'+r.id),...(x?.re||[]).map(r=>'reacts/'+r.id)];if(B.delMany){if(kids.length<=399)await B.delMany([...kids,'posts/'+id]);else{await B.delMany(kids);await B.del('posts/'+id)}}else{for(const p of kids)await B.del(p);await B.del('posts/'+id)}}
const sure=b=>{if(b.dataset.sure)return true;b.dataset.sure=1;const t=b.innerHTML;b.textContent='Sure?';b.style.width='auto';setTimeout(()=>{if(b.isConnected&&!b.disabled){delete b.dataset.sure;b.innerHTML=t}},4e3)};
const tapped=new Set(),val=i=>$(i).value.trim(),say=t=>{const m=$('so-m');if(m)m.textContent=t};
const T={
  again:()=>{state='new';open()},home,feed:()=>feed(),more:()=>{max+=15;feed()},rename:()=>naming(),
  // Straight from the tap, with nothing awaited first, or Safari blocks the window
  in:()=>{say('Finish in the Google window.');B.in().then(enter,e=>say(why(e)))},out:()=>B.out().then(()=>{name='';posts=[];state='door';door()}),
  forget:async b=>{if(!sure(b))return;b.disabled=true;try{await soon(B.del('people/'+B.uid));await B.out();name='';posts=[];sent=-1;state='door';door();U.toast('Profile removed')}catch(e){b.disabled=false;U.toast(why(e))}},
  code:async b=>{const c=val('so-c').toLowerCase().replace(/\s+/g,' ');if(!c)return;b.disabled=true;try{await soon(B.set('members/'+B.uid,{code:c}));enter()}catch(e){b.disabled=false;say(e?.code==='permission-denied'?'That code didn\'t work. Check the spelling, or ask for it again.':why(e))}},
  name:async b=>{const v=val('so-n');if(!v)return say('Type a name first.');b.disabled=true;const fresh=!name;try{await soon(B.set('people/'+B.uid,{name:v,lv:U.lvl().i}));name=v;sent=U.lvl().i;if(fresh)await soon(B.set('posts/hi_'+B.uid,{uid:B.uid,text:'',kind:'hi',ref:''})).catch(()=>{});state='in';home()}catch(e){b.disabled=false;say(why(e))}},
  write:b=>{const r=b.dataset.r,c=U.cardOf(r);U.sheet(c?U.esc(c.t):'Say something',`<label for="so-t" class="vh">Your words</label><textarea id="so-t" rows="4" maxlength="1000" placeholder="${c?'There\'s no wrong answer':'A thought, a question, something you\'re proud of'}"></textarea>${SAFE}<div class="row" style="margin-top:12px"><button class="go" data-soc="post" data-r="${r}">Post</button><button data-a="shut">Cancel</button></div><p class="msg" id="so-w" role="status"></p>`);$('so-t').focus()},
  post:async b=>{const t=val('so-t');if(!t)return;b.disabled=true;if(await send({ref:b.dataset.r,text:t})){U.shut();U.toast('Posted')}else{b.disabled=false;$('so-w').textContent=oops||'That didn\'t post. Try again.'}},
  react:async(b,x)=>{if(x.busy)return;x.busy=1;const id=x.id+'_'+B.uid,was=x.re.find(r=>r.uid===B.uid),k=b.dataset.k,on=was?.r!==k,old=x.re;x.re=[...old.filter(r=>r!==was),...(on?[{id,post:x.id,uid:B.uid,r:k}]:[])];redo(x);box().querySelector(`[data-p="${CSS.escape(x.id)}"] [data-k="${k}"]`)?.focus({preventScroll:true});
    try{await soon(on?B.set('reacts/'+id,{post:x.id,uid:B.uid,r:k}):B.del('reacts/'+id));if(on&&!was&&x.uid!==B.uid&&!tapped.has(x.id)){tapped.add(x.id);U.did('e')}}catch(e){x.re=old;redo(x);U.toast(why(e))}x.busy=0},
  open:(b,x)=>{x.open=!x.open;redo(x)},
  reply:async(b,x)=>{const t=val('re-'+x.id);if(!t)return;b.disabled=true;try{const r=await soon(B.add('replies',{post:x.id,uid:B.uid,text:t}));x.rp.push({id:r.id,post:x.id,uid:B.uid,text:t,at:Date.now()});x.draft='';redo(x)}catch(e){b.disabled=false;U.toast(why(e))}},
  delr:async(b,x)=>{if(!sure(b))return;b.disabled=true;try{await soon(B.del('replies/'+b.dataset.r));x.rp=x.rp.filter(r=>r.id!==b.dataset.r);redo(x)}catch(e){b.disabled=false;U.toast(why(e))}},
  dots:(b,x)=>{const own=x.uid===B.uid;U.sheet('This post',`<div class="row">${own||mod?`<button data-soc="del" data-r="${U.esc(x.id)}">Delete</button>`:''}${!own?`<button data-soc="hide" data-r="${U.esc(x.id)}">Hide for now</button>`:''}${!own&&B.kind==='firebase'?`<button data-soc="report" data-r="${U.esc(x.id)}">Report it</button>`:''}<button class="text" data-a="shut">Close</button></div>${!own&&B.kind==='firebase'?'<p class="sub">A report goes quietly to whoever runs the group.</p>':''}`)},
  del:async b=>{if(!sure(b))return;b.disabled=true;try{await soon(remove(b.dataset.r));posts=posts.filter(p=>p.id!==b.dataset.r);U.shut();list()}catch(e){b.disabled=false;U.toast(why(e))}},
  hide:b=>{posts=posts.filter(p=>p.id!==b.dataset.r);U.shut();list()},
  report:async b=>{b.disabled=true;try{await soon(B.set(`reports/${B.uid}_${b.dataset.r}_`,{post:b.dataset.r,reply:''}));U.toast('Thanks. Someone will take a look.')}catch(e){U.toast(e?.code==='permission-denied'?'You may have reported it already.':why(e))}U.shut()},
  fine:async b=>{b.disabled=true;await B.del('reports/'+b.dataset.r).catch(()=>{});reports()},
  model:async b=>{if(!sure(b))return;b.disabled=true;try{await soon(b.dataset.c?B.del('replies/'+b.dataset.c):remove(b.dataset.p));await B.del('reports/'+b.dataset.r);await feed();reports()}catch(e){b.disabled=false;U.toast(why(e))}},
  add:async b=>{b.disabled=true;const w=CLUB.weekKey(new Date());try{await soon(B.set(`together/${w}_${B.uid}`,{week:w,n:Math.min(60,+b.dataset.n)}));together(true)}catch(e){b.disabled=false;U.toast(why(e))}}};
document.addEventListener('input',e=>{if(e.target.id?.startsWith('re-')){const x=posts.find(p=>'re-'+p.id===e.target.id);if(x)x.draft=e.target.value}});
return{start:u=>{U=u},open,ready:()=>state==='in',why:()=>oops,post:send,tap:b=>T[b.dataset.soc]?.(b,posts.find(p=>p.id===b.closest('[data-p]')?.dataset.p))}})();
