/* Checks every drop, the levels and the file lists. Run: npm test
   Errors stop things from working or break a promise the app makes. Notes are worth a look but can be fine. */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const{SOURCES,WEEKS,DROPS,EXAM}=require('../drops.js'),CLUB=require('../club.js'),NEWS=require('../news.js');
global.window={};const ART=new Function('window',rd('art.js')+';return ART')({}),LESSONS=(()=>{const w={};new Function('window',rd('cards.js'))(w);return w.LESSONS})();
const bad=[],note=[],err=(w,t)=>bad.push(w+': '+t),hm=(w,t)=>note.push(w+': '+t);
const AVOID=['holistic','navigate','leverage','ecosystem','journey','unpack','passionate','seamlessly'];
const wordsIn=t=>t.replace(/\*/g,'').trim().split(/\s+/).length;
// Reading grade (Flesch-Kincaid), a rough guess
const syl=w=>{w=w.toLowerCase().replace(/[^a-z]/g,'');if(w.length<4)return 1;w=w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'');return(w.match(/[aeiouy]{1,2}/g)||[1]).length};
const grade=t=>{const s=t.split(/[.!?]+\s/).filter(x=>x.trim()).length||1,w=t.replace(/\*/g,'').split(/\s+/).filter(x=>/[a-z]/i.test(x));return .39*w.length/s+11.8*w.reduce((a,x)=>a+syl(x),0)/w.length-15.59};
const ids=new Set(),firstUse={};let longest=0,qs=0;
WEEKS.forEach((w,i)=>{if(w.id!=='u'+(i+1))err(w.id,'weeks must be numbered in order');if(w.l.length!==6)err(w.id,'needs exactly 6 drops, has '+w.l.length);for(const k of['t','d','c','i'])if(!w[k])err(w.id,'missing '+k)});
DROPS.forEach((d,n)=>{const W=d.id,all=[d.t,d.note||'',d.hook,...d.s.flatMap(s=>[s.h,s.p]),d.ex,...d.w.flat(),...[...d.ck,d.x].filter(Boolean).flatMap(c=>[c.q,...c.o,c.w,...(c.n||[])]),d.take,d.talk];
  if(ids.has(W))err(W,'id used twice');ids.add(W);if(W!=='d'+String(n+1).padStart(2,'0'))err(W,'ids must run in order, d01, d02 and so on');
  for(const k of['t','hook','ex','take','talk'])if(!d[k])err(W,'missing '+k);
  if(!d.s?.length||d.s.length>4)err(W,'needs 1 to 4 short pages');if(!d.ck?.length||d.ck.length>2)err(W,'needs 1 or 2 questions');
  if(!ART.A[W])err(W,'no drawing in art.js');
  const met=d.w.map(x=>x[0]);if(d.w.length>4)err(W,'more than 4 new words');
  const marks=[...d.s.map(s=>s.p),d.ex].join(' ').match(/\*([^*]+)\*/g)||[];
  for(const m of marks)if(!met.includes(m.slice(1,-1).toLowerCase()))err(W,`${m} has no meaning in w`);
  for(const m of met){if(m!==m.toLowerCase())err(W,`"${m}" in w must be lower case`);if(!marks.some(x=>x.slice(1,-1).toLowerCase()===m))err(W,`"${m}" is never marked with stars in the text`);firstUse[m]??=W}
  for(const t of all){if(/[\u2013\u2014]/.test(t))err(W,'has a long dash: '+t.slice(0,50));for(const a of AVOID)if(new RegExp('\\b'+a,'i').test(t))err(W,'uses "'+a+'"');if(/\bclient named|\bmy client\b/i.test(t))err(W,'sounds like a real client')}
  if(!d.x)err(W,'needs a trickier question in x');if(!d.on?.length)err(W,'needs exam areas in on');for(const a of d.on||[])if(!EXAM.some(e=>e.id===a))err(W,'no exam area '+a);
  for(const c of[...d.ck,...(d.x?[d.x]:[])]){qs++;if(c.n?.length!==2||!c.n.every(x=>x?.trim()))err(W,'a question needs n: one line for each wrong answer, in the same order');if(/\bthe (second|third)\b/i.test(c.w))err(W,'w points to answers by order, but the app shuffles them');for(const x of c.n||[])if(wordsIn(x)>24)err(W,'a wrong-answer line is '+wordsIn(x)+' words, keep it under 25');if(c.o.length!==3)err(W,'a question needs 3 answers, right one first');if(new Set(c.o).size!==c.o.length)err(W,'two answers are the same');const L=c.o.map(x=>x.length);if(L[0]>Math.max(...L.slice(1)))longest++;if(!c.w)err(W,'a question has no explanation');if(/all of (these|the above)|none of (these|the above)/i.test(c.o.join()))err(W,'no "all of these" answers')}
  for(const[k]of d.src)if(!SOURCES[k])err(W,'unknown source '+k);if(!d.src.length)err(W,'no source');for(const[k,p]of d.src)if(SOURCES[k]?.cc&&!/\d/.test(p||''))err(W,'needs page numbers for '+k);
  for(const k of d.deck||[])if(!LESSONS.some(l=>l.id===k))err(W,'no card set '+k);
  d.s.forEach((s,i)=>{const n=wordsIn(s.p);if(n>85)err(W,`page ${i+1} is ${n} words, keep it under 85`)});
  const body=[d.hook,...d.s.map(s=>s.p),d.ex].join(' '),g=grade(body),t=wordsIn(body);if(t>330)err(W,t+' words, keep it under 330');if(g>9.5)hm(W,'reads at about grade '+g.toFixed(1));});
if(longest/qs>.45)err('questions',`the right answer is the longest one ${longest} times out of ${qs}, so people could guess`);
const bi=CLUB.BADGES.map(b=>b[0]);if(new Set(bi).size!==bi.length)err('club','badge id used twice');for(const b of CLUB.BADGES){if(!/^[a-z]{2,12}$/.test(b[0]))err('club','badge id '+b[0]+' must be 2 to 12 small letters');if(!ids.has(b[1]))err('club',b[0]+' points to a missing drawing')}
CLUB.LEVELS.forEach((l,i,a)=>{if(i&&l[0]<=a[i-1][0])err('club','levels must go up')});
// News: every study needs a way to look it up, and a line on what to be careful about
{const pms=new Set(),dois=new Set();for(const p of NEWS.PICKS){const W='news '+p.pm;
  for(const k of['pm','doi','on','k','t','title','who','j','y','ask','found','care','q','see'])if(!p[k])err(W,'missing '+k);
  if(!/^\d{6,9}$/.test(p.pm))err(W,'pm should be a PubMed number');if(!/^10\.\d{4,9}\/\S+$/.test(p.doi))err(W,'doi should start with 10. and have no spaces');
  if(pms.has(p.pm)||dois.has(p.doi))err(W,'the same study twice');pms.add(p.pm);dois.add(p.doi);
  if(!NEWS.TOPICS[p.on])err(W,'no topic '+p.on);if(!NEWS.KINDS[p.k])err(W,'no kind '+p.k);if(!ids.has(p.see))err(W,'no drop '+p.see);
  const mine=[p.t,p.ask,p.found,p.care,p.q];for(const t of[...mine,p.title]){if(/[\u2013\u2014]/.test(t))err(W,'has a long dash: '+t.slice(0,50))}for(const t of mine)for(const a of AVOID)if(new RegExp('\\b'+a,'i').test(t))err(W,'uses "'+a+'"');
  if(/\b(proves?|proven that|cures?|guarantee)/i.test([p.t,p.found].join(' ')))err(W,'says more than one study can');
  const n=wordsIn([p.ask,p.found,p.care].join(' ')),g=grade([p.ask,p.found,p.care].join(' '));if(n>170)err(W,n+' words, keep it under 170');if(g>9.5)hm(W,'reads at about grade '+g.toFixed(1))}}
{const seen=new Set(NEWS.PICKS.map(()=>NEWS.deal().pm));if(seen.size!==NEWS.PICKS.length)err('news','a study came back before the others had a turn')}
// Offline: the list sw.js keeps has to match the files that go online
const kept=[...(rd('sw.js').match(/FILES=\[([^\]]*)\]/)?.[1]||'').matchAll(/'([^']+)'/g)].map(m=>m[1]).filter(f=>f!=='./');
for(const f of kept)if(!fs.existsSync(path.join(root,f)))err('sw.js',f+' is on the offline list but missing');
if(/addAll|FILES/.test(rd('sw.js'))&&!rd('netlify.toml').includes(' sw.js '))err('files','sw.js is not on the list in netlify.toml');
// Everything the page loads has to be on the list of files that go online, and nothing private may be
const html=rd('index.html'),need=[...html.matchAll(/(?:src|href)="([\w.-]+\.(?:js|png|webmanifest))"/g)].map(m=>m[1]);
if(fs.existsSync(path.join(root,'netlify.toml'))){const t=rd('netlify.toml');for(const f of need){if(!kept.includes(f))err('sw.js',f+' is not on the offline list');if(!fs.existsSync(path.join(root,f)))err('files',f+' is missing');if(!t.includes(f))err('files',f+' is not on the list in netlify.toml')}if(/sources|\.pdf|\.txt/.test((t.match(/for f in ([^;]+);/)||[])[1]||''))err('files','netlify.toml would put study files online')}
for(const f of['index.html','app.js','social.js','sync.js','club.js','news.js','store.js','README.md','AGENTS.md','content/PLAN.md']){const t=rd(f);if(/[\u2013\u2014]/.test(t))err(f,'has a long dash');for(const a of AVOID)if(new RegExp('>[^<]*\\b'+a,'i').test(t))err(f,'uses "'+a+'"')}
console.log(`${WEEKS.length} weeks, ${DROPS.length} drops, ${qs} questions, ${Object.keys(firstUse).length} words. Right answer is longest ${longest} of ${qs} times.`);
if(note.length)console.log('\nWorth a look:\n  '+note.join('\n  '));
if(bad.length){console.log('\nTo fix:\n  '+bad.join('\n  '));process.exit(1)}console.log('\nAll good.');
