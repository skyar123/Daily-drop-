/* Levels, achievements, reactions and the daily question. Plain content and small sums: no drawing, no storage, no internet.
   Points only go up. They count things you did, never right answers, speed, or days in a row. */
const CLUB=(()=>{
const LEVELS=[[0,'Curious'],[30,'Noticer'],[80,'Good listener'],[150,'Question asker'],[250,'Pattern spotter'],[400,'Strength finder'],[600,'Steady helper'],[850,'Bridge builder'],[1150,'Truth teller'],[1500,'Advocate'],[1900,'Ready for day one']];
const PTS={drop:10,check:2,look:2,card:1,cards:10};
// s comes from tally() in app.js: drops, checks, looks, cardDays
const points=s=>s.drops*PTS.drop+s.checks*PTS.check+s.looks*PTS.look+s.cards*PTS.card;
const level=n=>{let i=0;while(LEVELS[i+1]&&n>=LEVELS[i+1][0])i++;const a=LEVELS[i][0],b=LEVELS[i+1]?.[0];return{i,name:LEVELS[i][1],next:LEVELS[i+1]?.[1]||'',left:b?b-n:0,part:b?(n-a)/(b-a):1}};
// id, drawing (a drop id), name, how you get it, is it earned. Ids are letters only and never change, since shared posts point to them.
const BADGES=[
 ['first','d01','First drop','Read your first drop',s=>s.drops>=1],
 ['six','d06','Six in the bucket','Read six drops, any six',s=>s.drops>=6],
 ['week','d04','Full rainbow','Finish a week and its look back',s=>s.weeks>=1],
 ['words','d14','Ten new words','Meet ten new words',s=>s.words>=10],
 ['lots','d24','Walking dictionary','Meet forty new words',s=>s.words>=40],
 ['again','d31','Second look','Miss one, then get it later',s=>s.fixed>=1],
 ['back','d08','Came back','Open a drop after a week or more away',s=>s.back>=1],
 ['half','d36','Eighteen in','Read eighteen drops',s=>s.drops>=18],
 ['all','d05','Six weeks of drops','Read all thirty-six',s=>s.drops>=36],
 ['mid','d48','Halfway there','Read fifty-four drops',s=>s.drops>=54],
 ['whole','d108','All the way through','Read all one hundred eight',s=>s.drops>=108],
 ['hundred','d94','A hundred words','Meet one hundred new words',s=>s.words>=100],
 ['deck','d27','Card curious','Try a set of flashcards',s=>s.cards>=1],
 ['hello','d28','First hello','Post in Friends',s=>s.post>=1],
 ['cheer','d07','Good company','Cheer on ten posts',s=>s.react>=10],
 ['talk','d29','Speaks up','Answer five daily questions',s=>s.answer>=5]];
const REACT={love:['Love','<path d="M12 20S4 15 4 9.500A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.500C20 15 12 20 12 20z"/>'],cheer:['Cheer','<path d="M4 20l4.500-11 6.500 6.500zM14 4v3M19 5l-2.500 2.500M17 11h3"/>'],same:['Me too','<circle cx="8.500" cy="8" r="3"/><circle cx="16.500" cy="9" r="2.500"/><path d="M3 19c0-4 2.500-6 5.500-6s5.500 2 5.500 6M16 14c3 0 5 1.800 5 5"/>'],aha:['Aha','<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.5.400 1 1.100 1 2.100h5c0-1 .5-1.700 1-2.100A6 6 0 0 0 12 3z"/>']};
// Everyone sees the same question on the same day. It follows the calendar from START, six drops a week. Sunday repeats Saturday's.
const START=[2027,0,4],dayNo=d=>Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(...START))/864e5);
const today=(d,n)=>{const k=dayNo(d);if(k<0)return((k%n)+n)%n;const w=Math.floor(k/7),i=Math.min(5,k%7);return(w*6+i)%n};
const weekKey=d=>{const m=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7);return`${m.getFullYear()}-${String(m.getMonth()+1).padStart(2,'0')}-${String(m.getDate()).padStart(2,'0')}`};
const STEPS=[5,10,20,35,50,75,100,150,200,300,500],nextStep=n=>STEPS.find(s=>s>n)||(Math.floor(n/250)+1)*250;
return{LEVELS,PTS,points,level,BADGES,earned:s=>BADGES.filter(b=>b[4](s)).map(b=>b[0]),REACT,today,weekKey,nextStep,dayNo}})();
if(typeof module!=='undefined')module.exports=CLUB;
