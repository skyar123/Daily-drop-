/* Private cross-device sync for Daily Drop, kept strictly separate from Friends.
   Opt-in only. Saves a single compressed progress snapshot at private/{uid}/sync/main,
   which firestore.rules locks to that single Google account (never Friends members or helpers). */
const SYNC=(()=>{
const ON_KEY='daily-drop-sync-on',V='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const WHY={
  late:'Sync timed out. Everything stays saved on this device.',
  'permission-denied':'Private sync rules aren\'t published in Firebase yet. Publish the updated firestore.rules in Firebase console first.',
  unavailable:'Can\'t reach Firebase right now. Everything stays saved on this device.',
  'auth/network-request-failed':'Can\'t reach Google right now.',
  'auth/unauthorized-domain':'Firebase doesn\'t know this address yet. Add it under Authentication, Settings, Authorized domains.',
  'auth/operation-not-allowed':'Google sign-in isn\'t switched on in Firebase yet.',
  'auth/popup-blocked':'The Google window was blocked. Trying full-page sign-in instead.',
  'auth/popup-closed-by-user':'The Google window closed before sign-in finished.',
  'auth/operation-not-supported-in-this-environment':'Switching to full-page Google sign-in.',
  'auth/cancelled-popup-request':''
};
const why=e=>!navigator.onLine?'Offline. Changes stay on this device and sync when you\'re back.':WHY[e?.code]??'Sync paused for now. Changes stay saved on this device.';
const soon=p=>Promise.race([p,new Promise((_,no)=>setTimeout(no,15e3,{code:'late'}))]);

let F=null,onUI=()=>{},onMerged=()=>{},timer=0,busy=false,lastRemote='',lastMsg='',lastAt=0;
const enabled=()=>{try{return localStorage.getItem(ON_KEY)==='1'}catch{return false}};
const setEnabled=v=>{try{if(v)localStorage.setItem(ON_KEY,'1');else localStorage.removeItem(ON_KEY)}catch{}};
const available=()=>!!(window.FIREBASE&&!window.claude);

async function init(){
  if(F)return F;
  if(!available())return null;
  const[a,u,f]=await Promise.all(['app','auth','firestore-lite'].map(x=>import(V+x+'.js')));
  const cfg=window.FIREBASE.sameOriginAuth?{...window.FIREBASE,authDomain:location.host}:window.FIREBASE;
  const app=a.getApps().length?a.getApp():a.initializeApp(cfg);
  const auth=u.getAuth(app),db=f.getFirestore(app);
  u.getRedirectResult(auth).catch(e=>{if(e?.code)lastMsg=why(e);onUI()});
  await auth.authStateReady();
  F={auth,db,u,f,
    signIn:async()=>{
      const g=new u.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});
      try{return await u.signInWithPopup(auth,g)}
      catch(e){
        if(e?.code==='auth/popup-blocked'||e?.code==='auth/operation-not-supported-in-this-environment'){
          return u.signInWithRedirect(auth,g);
        }
        throw e;
      }
    }};
  u.onAuthStateChanged(auth,usr=>{
    if(usr&&enabled())syncNow().catch(()=>{});
    onUI();
  });
  return F;
}

const refOf=uid=>F.f.doc(F.db,'private',uid,'sync','main');
const uid=()=>F?.auth?.currentUser?.uid||'';
const email=()=>F?.auth?.currentUser?.email||'';

async function syncNow(forcePush=false){
  if(!available()||!enabled())return{ok:false};
  const ctx=await soon(init());
  if(!ctx||!uid())return{ok:false,needSignIn:true};
  if(busy)return{ok:true};
  busy=true;
  lastMsg='Syncing';onUI();
  try{
    const snap=await soon(ctx.f.getDoc(refOf(uid())));
    let remote='';
    let brought=0;
    if(snap.exists()){
      const d=snap.data();
      if(typeof d?.code==='string'){
        remote=d.code;
        lastRemote=remote;
        try{
          const res=await STORE.merge(remote,{silent:true});
          brought=res.drops||0;
          if(brought>0)onMerged();
        }catch{}
      }
    }
    const localCode=await STORE.pack();
    if(localCode.length<=200000&&(forcePush||localCode!==remote)){
      await soon(ctx.f.setDoc(refOf(uid()),{code:localCode,at:ctx.f.serverTimestamp()}));
      lastRemote=localCode;
    }
    lastAt=Date.now();
    lastMsg='Synced';
    busy=false;onUI();
    return{ok:true,brought};
  }catch(e){
    lastMsg=why(e);
    busy=false;onUI();
    return{ok:false,error:lastMsg};
  }
}

function schedulePush(){
  if(!available()||!enabled()||!uid())return;
  clearTimeout(timer);
  timer=setTimeout(()=>{syncNow(true).catch(()=>{})},1500);
}

async function turnOn(){
  if(!available())return{ok:false,error:'Sync works on the website copy.'};
  setEnabled(true);
  try{
    if(F&&!F.auth.currentUser){
      lastMsg='Finish in the Google window.';onUI();
      await F.signIn();
    }else{
      lastMsg='Connecting';onUI();
      const ctx=await soon(init());
      if(!ctx.auth.currentUser){
        lastMsg='Finish in the Google window.';onUI();
        await ctx.signIn();
      }
    }
    if(!F?.auth?.currentUser)return{ok:false};
    return await syncNow(true);
  }catch(e){
    lastMsg=why(e);
    if(e?.code==='auth/popup-closed-by-user'||e?.code==='auth/cancelled-popup-request')setEnabled(false);
    onUI();
    return{ok:false,error:lastMsg};
  }
}

function turnOff(){
  clearTimeout(timer);
  setEnabled(false);
  lastMsg='Off. Everything stays saved on this device.';
  onUI();
}

async function wipeCloud(){
  if(!available())return{ok:false};
  const ctx=await soon(init());
  if(!ctx||!uid())return{ok:false,error:'Sign in first to remove your cloud copy.'};
  try{
    await soon(ctx.f.deleteDoc(refOf(uid())));
    lastRemote='';
    setEnabled(false);
    lastMsg='Cloud copy deleted. Everything stays on this device.';
    onUI();
    return{ok:true};
  }catch(e){
    lastMsg=why(e);onUI();
    return{ok:false,error:lastMsg};
  }
}

function start(opts={}){
  onUI=opts.onUI||(()=>{});
  onMerged=opts.onMerged||(()=>{});
  STORE.onWrite(schedulePush);
  if(available()&&enabled()){
    init().then(ctx=>{if(ctx&&uid())syncNow().catch(()=>{})}).catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&available()&&enabled()&&uid())syncNow().catch(()=>{})});
  addEventListener('online',()=>{if(available()&&enabled()&&uid())syncNow(true).catch(()=>{})});
}

const status=()=>({available:available(),on:enabled(),signedIn:!!uid(),email:email(),busy,msg:lastMsg,at:lastAt});
return{start,status,turnOn,turnOff,syncNow,wipeCloud,init};
})();
