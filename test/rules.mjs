// Every rule in firestore.rules, tried by made-up people against Firebase's own emulator. Needs Java 21 or newer. To run it:
// npm i --no-save firebase @firebase/rules-unit-testing firebase-tools@14
// npx firebase emulators:exec --only firestore --project demo-rules "node test/rules.mjs"
import{initializeTestEnvironment as init,assertFails as no,assertSucceeds as yes}from'@firebase/rules-unit-testing';
import{doc,setDoc,addDoc,getDoc,getDocs,updateDoc,deleteDoc,collection,serverTimestamp as now,Timestamp,query,orderBy,limit,where}from'firebase/firestore';import fs from'fs';
const env=await init({projectId:'demo-rules',firestore:{host:'127.0.0.1',port:8080,rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
let n=0;const N=async p=>{n++;await no(p)},Y=async p=>{n++;return yes(p)},G={firebase:{sign_in_provider:'google.com'}};
const A=env.authenticatedContext('ann',G).firestore(),B=env.authenticatedContext('bob',G).firestore(),C=env.authenticatedContext('cy',G).firestore(),X=env.unauthenticatedContext().firestore(),Z=env.authenticatedContext('anon',{firebase:{sign_in_provider:'anonymous'}}).firestore();
const code=v=>env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),'club/invite'),v)),M=(c,x={})=>({code:c,at:now(),...x});
// nothing opens before the invite code, nobody can read it, and it works once per person
await N(setDoc(doc(A,'members/ann'),M('made-up drop code')));await code({code:' Made-Up Drop Code '});
for(const c of['posts','people','replies','reacts','together','reports','members','mods'])await N(getDocs(collection(A,c)));
await N(setDoc(doc(A,'people/ann'),{name:'Ann',lv:1,at:now()}));await N(addDoc(collection(A,'posts'),{uid:'ann',text:'x',kind:'chat',ref:'',at:now()}));
if((await Y(getDoc(doc(A,'members/ann')))).exists())throw Error('already in');
for(const bad of[M('wrong code here'),M(''),M(5),M('made-up drop code',{email:'made-up'}),{code:'made-up drop code'},{at:now()},M('made-up drop code',{at:Timestamp.fromMillis(0)})])await N(setDoc(doc(A,'members/ann'),bad));
await N(setDoc(doc(B,'members/ann'),M('made-up drop code')));await N(setDoc(doc(X,'members/ann'),M('made-up drop code')));await N(setDoc(doc(Z,'members/anon'),M('made-up drop code')));
for(const p of['club/invite','members/bob'])await N(getDoc(doc(A,p)));await N(setDoc(doc(A,'club/invite'),{code:'new code here'}));
for(const v of[{code:''},{code:'dro'},{},{code:7}]){await code(v);for(const t of['','dro','drop'])await N(setDoc(doc(A,'members/ann'),M(t)))}
// a four-letter code works. Once the owner empties it, nobody new gets in, and people already in stay in
const D=env.authenticatedContext('dee',G).firestore();await code({code:'Rain'});await N(setDoc(doc(D,'members/dee'),M('leaf')));await Y(setDoc(doc(D,'members/dee'),M('rain')));
await code({code:''});await Y(getDocs(collection(D,'posts')));for(const t of['','rain'])await N(setDoc(doc(A,'members/ann'),M(t)));await code({code:'made-up drop code'});
for(const[d,u]of[[A,'ann'],[B,'bob'],[C,'cy']])await Y(setDoc(doc(d,'members/'+u),M('made-up drop code')));await N(setDoc(doc(A,'members/ann'),M('made-up drop code')));await N(deleteDoc(doc(A,'members/ann')));await N(getDocs(collection(A,'members')));
// people: a name and a level, only your own
const W=(d,u,x={})=>setDoc(doc(d,'people/'+u),{name:'Ann',lv:2,at:now(),...x});await Y(W(A,'ann'));await Y(W(A,'ann',{name:'Annie',lv:3}));await Y(getDocs(collection(B,'people')));await N(getDocs(collection(X,'people')));await N(W(B,'ann'));
for(const x of[{name:''},{name:'  '},{name:'x'.repeat(41)},{name:5},{lv:-1},{lv:31},{lv:'3'},{lv:1.5},{email:'made-up'},{read:['d01']},{at:Timestamp.fromMillis(0)}])await N(W(A,'ann',x));await N(setDoc(doc(A,'people/ann'),{name:'A',at:now()}));
// posts: only what you typed and the public name of what you shared
const P=(d,id,x={},u='ann')=>setDoc(doc(d,'posts/'+id),{uid:u,text:'Made-up',kind:'chat',ref:'',at:now(),...x});let k=0;
await Y(P(A,'p1'));await Y(addDoc(collection(B,'posts'),{uid:'bob',text:'Made-up',kind:'chat',ref:'',at:now()}));for(const kind of['win','learn','answer','chat'])await Y(P(A,'k'+k++,{kind}));
for(const ref of['badge/first','level/10','drop/d01','drop/d108'])await Y(P(A,'k'+k++,{ref,text:'',kind:'win'}));await Y(P(A,'k'+k++,{ref:'day/35',kind:'answer'}));await Y(P(A,'k'+k++,{text:'x'.repeat(1000)}));
for(const x of[{uid:'bob'},{text:''},{text:' \n '},{text:'x'.repeat(1001)},{text:7},{kind:'other'},{kind:5},{ref:'day/3',text:''},{ref:'badge/First'},{ref:'https://x.example'},{ref:'drop/d01 extra'},{ref:'look/d01'},{ref:7},{read:3},{at:Timestamp.fromMillis(0)}])await N(P(A,'bad',x));
await N(P(X,'bad'));await N(P(Z,'bad',{},'anon'));await N(P(B,'bad'));await N(P(A,'p1',{text:'Changed'}));await N(updateDoc(doc(A,'posts/p1'),{text:'Changed'}));
await Y(getDocs(query(collection(B,'posts'),orderBy('at','desc'),limit(15))));await N(getDocs(collection(X,'posts')));
// welcomes: one each, no words, only your own
await Y(P(A,'hi_ann',{kind:'hi',text:''}));for(const[id,x]of[['hi_bob',{kind:'hi',text:''}],['other',{kind:'hi',text:''}],['hi_bob',{}]])await N(P(A,id,x));await Y(deleteDoc(doc(A,'posts/hi_ann')));await N(P(A,'hi_ann',{kind:'hi'}));
// reactions: one each, changeable
const R=(d,u,p,x={})=>setDoc(doc(d,`reacts/${p}_${u}`),{post:p,uid:u,r:'cheer',at:now(),...x});await Y(R(B,'bob','p1'));await Y(R(B,'bob','p1',{r:'aha'}));await Y(R(C,'cy','p1'));for(const x of[{r:'bad'},{r:''},{post:'k1'},{uid:'ann'},{x:1}])await N(R(B,'bob','p1',x));await N(R(B,'ann','p1'));await N(R(B,'bob','none'));await N(R(X,'bob','p1'));
await Y(getDocs(query(collection(A,'reacts'),where('post','in',['p1','k1']),limit(1000))));await N(deleteDoc(doc(B,'reacts/p1_cy')));await Y(deleteDoc(doc(B,'reacts/p1_bob')));await Y(deleteDoc(doc(A,'reacts/p1_cy')));
// replies: yours to delete, and the post's owner's
const Q=(d,id,u,x={})=>setDoc(doc(d,'replies/'+id),{post:'p1',uid:u,text:'Made-up',at:now(),...x});await Y(Q(B,'c1','bob'));await Y(Q(C,'c2','cy'));for(const x of[{uid:'cy'},{post:'none'},{text:''},{text:'x'.repeat(501)},{x:1}])await N(Q(B,'c3','bob',x));await N(Q(X,'c3','bob'));await N(updateDoc(doc(B,'replies/c1'),{text:'New'}));
await Y(getDocs(query(collection(A,'replies'),where('post','in',['p1']),limit(1000))));await N(deleteDoc(doc(C,'replies/c1')));await Y(deleteDoc(doc(B,'replies/c1')));await Y(deleteDoc(doc(A,'replies/c2')));
// the week's total
const T=(d,id,x={})=>setDoc(doc(d,'together/'+id),{week:'2027-01-04',n:3,at:now(),...x});await Y(T(A,'2027-01-04_ann'));await Y(T(A,'2027-01-04_ann',{n:5}));for(const x of[{n:0},{n:61},{n:'3'},{n:1.5},{week:'x'},{week:'2027-13-01'},{week:'2027-00-01'},{week:'2027-01-00'},{week:'2027-01-32'},{drops:['d01']}])await N(T(A,'2027-01-04_ann',x));await N(T(A,'2027-13-01_ann',{week:'2027-13-01'}));await N(T(A,'2027-01-04_bob'));await N(T(X,'2027-01-04_ann'));await Y(getDocs(query(collection(B,'together'),where('week','==','2027-01-04'),limit(500))));
// reports and helpers
const V=(d,u,p,reply='',x={})=>setDoc(doc(d,`reports/${u}_${p}_${reply}`),{post:p,reply,at:now(),...x});await Y(V(B,'bob','k1'));await N(V(B,'bob','k1'));await N(V(B,'ann','k2'));await N(V(B,'bob','none'));await N(V(B,'bob','k2','',{why:'x'}));await N(getDocs(collection(B,'reports')));await N(deleteDoc(doc(B,'reports/bob_k1_')));
await N(setDoc(doc(B,'mods/bob'),{at:now()}));await N(deleteDoc(doc(C,'posts/k1')));if((await Y(getDoc(doc(C,'mods/cy')))).exists())throw Error('mod');await env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),'mods/cy'),{}));await N(getDoc(doc(B,'mods/cy')));
await Y(getDocs(collection(C,'reports')));await Y(deleteDoc(doc(C,'reports/bob_k1_')));await Y(deleteDoc(doc(C,'posts/k1')));await N(deleteDoc(doc(B,'posts/p1')));await Y(deleteDoc(doc(A,'posts/p1')));
// private study sync: strictly owner-only Google sign-in, no Friends invite needed, never readable by Friends or mods
const E=env.authenticatedContext('eve',G).firestore(),S=(c,x={})=>({code:c,at:now(),...x});
if((await Y(getDoc(doc(E,'private/eve/sync/main')))).exists())throw Error('sync exists');
await Y(setDoc(doc(E,'private/eve/sync/main'),S('DROP1.abcdef1234')));
if((await Y(getDoc(doc(E,'private/eve/sync/main')))).data().code!=='DROP1.abcdef1234')throw Error('sync read');
await Y(setDoc(doc(E,'private/eve/sync/main'),S('DROP0.xyz9876543')));
await Y(updateDoc(doc(E,'private/eve/sync/main'),S('DROP1.updated12345')));
await Y(setDoc(doc(E,'private/eve/sync/main'),S('DROP1.'+'a'.repeat(199994))));
await Y(deleteDoc(doc(E,'private/eve/sync/main')));
// member (ann) owns her sync doc; other member (bob), mod (cy), non-member (eve), unauth (X), and anon (Z) are all refused
await Y(setDoc(doc(A,'private/ann/sync/main'),S('DROP1.annprogress1')));
for(const d of[B,C,E,X,Z]){await N(getDoc(doc(d,'private/ann/sync/main')));await N(setDoc(doc(d,'private/ann/sync/main'),S('DROP1.hijack1234')));await N(updateDoc(doc(d,'private/ann/sync/main'),S('DROP1.hijack1234')));await N(deleteDoc(doc(d,'private/ann/sync/main')))}
await N(getDoc(doc(Z,'private/anon/sync/main')));await N(setDoc(doc(Z,'private/anon/sync/main'),S('DROP1.anon123456')));
for(const d of[A,B,C,X,Z])await N(getDocs(collection(d,'private/ann/sync')));
// invalid sync payloads fail on both create (eve) and update (ann)
const badSync=[S('DROP1.abcdef1234',{extra:1}),{at:now()},{code:'DROP1.abcdef1234'},S(1234567890),S(['DROP1.abcd']),S(''),S('DROP1.'),S('DROP1.abc'),S('DROP1.'+'a'.repeat(199995)),S('BAD1.abcdef1234'),S('DROP2.abcdef1234'),S('drop1.abcdef1234'),S('DROP1.abcdef1234',{at:Timestamp.fromMillis(0)}),S('DROP1.abcdef1234',{at:'now'})];
for(const b of badSync){await N(setDoc(doc(E,'private/eve/sync/main'),b));await N(setDoc(doc(A,'private/ann/sync/main'),b))}
await N(updateDoc(doc(A,'private/ann/sync/main'),{code:'BAD1.abcdef1234',at:now()}));
await N(updateDoc(doc(A,'private/ann/sync/main'),{code:'DROP1.abc',at:now()}));
await N(updateDoc(doc(A,'private/ann/sync/main'),{code:'DROP1.abcdef1234',extra:1,at:now()}));
await N(updateDoc(doc(A,'private/ann/sync/main'),{code:'DROP1.abcdef1234'}));
// wrong doc ID, parent doc, and nested subcollection under private are refused even for the owner
for(const p of['private/ann/sync/other','private/ann','private/ann/sync/main/extra/x']){await N(getDoc(doc(A,p)));await N(setDoc(doc(A,p),S('DROP1.abcdef1234')));await N(deleteDoc(doc(A,p)))}
await Y(deleteDoc(doc(A,'private/ann/sync/main')));
// everything else is refused
for(const p of['club/other','progress/ann','people/ann/private/x','posts/k2/extra/x']){await N(getDoc(doc(A,p)));await N(setDoc(doc(A,p),{at:now()}))}
await env.cleanup();console.log(`RULES OK: ${n} tries`);process.exit(0);
