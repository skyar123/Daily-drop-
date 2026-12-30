/* Keeps a copy of the app on the device so it opens without internet. Not used inside Claude.
   It always asks the internet first, so a new version shows up right away, and uses the copy when there's no answer.
   If the page loads a new file, add it to FILES here and to the list in netlify.toml. npm test checks both. */
const NAME='daily-drop-3',FILES=['./','index.html','fsrs.js','drops.js','cards.js','art.js','club.js','news.js','store.js','config.js','sync.js','social.js','app.js','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
const FONTS=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
let slowUntil=0;
addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith('daily-drop-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>clients.claim())));
// After one slow or failed try, the rest of the page comes from the copy too, so old and new files don't mix
async function answer(r){
  const c=await caches.open(NAME),kept=await c.match(r,{ignoreSearch:r.mode==='navigate'})||(r.mode==='navigate'?await c.match('./'):undefined);
  if(kept&&(FONTS.test(r.url)||Date.now()<slowUntil))return kept;
  const net=fetch(r).then(a=>{if(a.ok||a.type==='opaque')c.put(r,a.clone()).catch(()=>{});return a});
  if(!kept)return net;
  try{const a=await Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]);if(a.status<500)return a}catch{}
  slowUntil=Date.now()+10000;net.catch(()=>{});return kept}
// Only the app's own files and its fonts. Friends, private sync, and Google sign-in always go straight to the internet
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method==='GET'&&!u.pathname.startsWith('/__/auth/')&&(r.url.startsWith(registration.scope)||FONTS.test(r.url)))e.respondWith(answer(r))});
