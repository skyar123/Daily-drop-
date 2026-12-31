/* The News page. Two parts:
   PICKS  studies written up by hand in plain words. Each one was checked against its summary in PubMed.
   the live list  the newest articles from named journals, straight from PubMed, when there's internet.
   What gets in: published in a peer-reviewed journal, listed in PubMed, and not taken back. No blogs, no press releases, no opinion pieces.
   A pick is:
   pm    PubMed number      doi  the study's permanent address
   on    topic, from TOPICS     k  what kind of study, from KINDS
   t     the finding in everyday words     title  the study's real title     who  first author     j  journal     y  year
   ask   what they wanted to know     found  what they found, with no more certainty than the study has
   care  what to be careful about     q  the kind of question a grad class would ask     see  a drop that goes with it
   If a study is ever taken back, take it out of here. */
const NEWS=(()=>{
const TOPICS={kids:'Kids and families',money:'Money and housing',mind:'Mental health',old:'Older adults',job:'The job itself'};
const KINDS={trial:['Fair test','People were put in groups by chance, then compared.'],review:['Study of studies','It gathers many studies and says what they show together.'],talk:['Interviews','Long talks with a small group, to learn what something was like.'],data:['Big survey','Numbers collected from lots of people over time.']};
const PICKS=[
{pm:'43127700',doi:'10.1176/appi.ps.20260061',on:'job',k:'trial',t:'Training peer workers built skills. It didn\'t change how work felt',title:'Building Peer Support Workforce Capacity: Findings From a Cluster-Randomized Trial Evaluating the SHARE! PeerKit',who:'Brown',j:'Psychiatric Services',y:2026,
 ask:'Peer workers have been through hard times themselves and now help others. Does a 60-hour class make them better at it?',
 found:'The study had 272 peer workers from 164 workplaces. The ones who took the class did a lot better when they were asked how they\'d handle tough moments at work.',
 care:'They were tested four months in, by talking through made-up situations. Their mental health, relationships, and work performance came out about the same as the people still waiting for the class.',
 q:'If someone answers well in an interview, does that mean they\'ll do well on a hard day?',see:'d97'},
{pm:'42087321',doi:'10.1176/appi.ps.20250293',on:'money',k:'trial',t:'After the keys: helping veterans find their "why" again',title:'Motivational Interviewing and Cognitive-Behavioral Therapy to Aid Community Integration for Veterans With Past Homelessness',who:'Reddy',j:'Psychiatric Services',y:2026,
 ask:'Getting a home doesn\'t fix feeling stuck or alone. Can 12 talking sessions help veterans get their drive back once they\'re housed?',
 found:'Sixty veterans were put in two groups by chance. The ones who got the sessions had more motivation after 12 weeks than the ones who got the usual help. They held on to it later.',
 care:'Sixty people is small. The summary is clear about motivation, but it says more work is needed before that turns into changes in daily life.',
 q:'What does a person need after they get a home, and whose job is it to help with that?',see:'d75'},
{pm:'40899991',doi:'10.1177/07067437251372188',on:'money',k:'trial',t:'Housing First wasn\'t linked to who kept going back to jail',title:'Trajectories of Incarceration Over Six Years Among People with Mental Illness and Experiences of Homelessness: Predictive Factors Among Participants in a Randomized Trial of Housing First',who:'Luong',j:'Canadian Journal of Psychiatry',y:2026,
 ask:'Housing First gives people a home without making them get sober or treated first. Over the years, does it go with less time in jail?',
 found:'It followed 559 people in Toronto who had a mental illness and no home. About 1 in 10 were jailed a lot, year after year. Getting Housing First didn\'t go with which pattern a person fell into.',
 care:'This doesn\'t mean Housing First failed. Keeping people housed is its main job, and this study asked about something else.',
 q:'Is it fair to judge a housing program by jail numbers?',see:'d97'},
{pm:'40703848',doi:'10.1177/10780874251314838',on:'money',k:'review',t:'Housing First for teens: a popular idea with only seven studies',title:'Housing First for Youth Who Experience Homelessness: A Systematic Review',who:'Woodhall-Melnik',j:'Urban Affairs Review',y:2025,
 ask:'Housing First started with adults. People now call it the best model for young people too. Has anyone checked?',
 found:'The authors could find only seven studies that measured how young people did. Those suggest that it can help them stay housed.',
 care:'Seven is very few. The authors say it needs fair tests, studies that last longer, and more talking with young people.',
 q:'What should a city do when an idea is popular but the proof is thin?',see:'d96'},
{pm:'38418998',doi:'10.1186/s12916-024-03260-y',on:'mind',k:'review',t:'Peer support for mental health: hopeful, but the studies are shaky',title:'The effectiveness, implementation, and experiences of peer support approaches for mental health: a systematic umbrella review',who:'Cooper',j:'BMC Medicine',y:2024,
 ask:'More places now pay people who\'ve had mental health problems to support others. What do we know about it?',
 found:'This one looked at 35 reviews, so it\'s a study of studies of studies. The results were mixed. Peer support may help with depression, mostly around having a baby, and with feeling able to handle things. Peer workers often had low pay and unclear jobs.',
 care:'Nearly all of the reviews, 97 in 100, were rated low quality or worse. A big pile of weak studies is still weak.',
 q:'If a job helps people but pays badly, what is the agency really saying about it?',see:'d101'},
{pm:'41508312',doi:'10.1176/appi.ps.20240545',on:'mind',k:'review',t:'Does it matter if you keep the same helpers? Often, for people with schizophrenia',title:'Continuity of Care and Patient Outcomes in Populations With Schizophrenia: A Systematic Review',who:'Cooper',j:'Psychiatric Services',y:2026,
 ask:'Schizophrenia can make it hard to tell what\'s real. Do people who have it do better when their care is steady and doesn\'t keep breaking off?',
 found:'In more than 6 out of 10 of the 29 studies, steadier care went with doing better. For staying out of the hospital, it was closer to half of the studies.',
 care:'The studies didn\'t agree on what "steady care" means. And people who are doing well may find it easier to keep showing up.',
 q:'Which came first here, the steady care or the doing better? How could you find out?',see:'d93'},
{pm:'41865647',doi:'10.1016/j.archger.2026.106219',on:'old',k:'review',t:'Lonely people were more likely to become frail',title:'Social isolation, loneliness and the risk of Frailty status: a meta-analysis of observational studies',who:'Zhao',j:'Archives of Gerontology and Geriatrics',y:2026,
 ask:'Frail means the body gets weak and is slow to bounce back. Is that more likely for people who feel lonely or don\'t see many others?',
 found:'It put together 8 studies with 78,769 people. Both went with a higher risk of being frail. The link was stronger for feeling lonely than for being on your own a lot.',
 care:'These studies watched people. They didn\'t test a fix. Being weak can also keep someone at home, which can make them lonely.',
 q:'What\'s the difference between being alone and being lonely, and how would you ask about it?',see:'d23'},
{pm:'42681865',doi:'10.1080/26408066.2026.2725613',on:'kids',k:'review',t:'Screen time isn\'t one thing. What kids watch, and who\'s with them, matters',title:'Screen Time and Child Wellbeing in Low-Income Families: A Systematic Review',who:'Manisha',j:'Journal of Evidence-Based Social Work',y:2026,
 ask:'What does screen time do for young kids in families without much money?',
 found:'It looked at 30 articles. Shows about kindness went with kinder kids, and violent shows went with more behavior problems. Learning shows helped preschoolers from low-income families more than kids from richer ones. Watching together looked like a good idea.',
 care:'The summary doesn\'t say how strong any of these links were, or how good the 30 articles were.',
 q:'How would you talk about screens with a tired parent without making them feel judged?',see:'d15'},
{pm:'40748955',doi:'10.1080/26408066.2025.2542452',on:'job',k:'trial',t:'One online session for students who are nervous about their first placement',title:'A Web-Based Single-Session Intervention of Growth Mindsets for Reducing Practicum-Related Anxiety Among Social Work and Counseling Trainees: A Pilot Randomized Controlled Trial',who:'Wang',j:'Journal of Evidence-Based Social Work',y:2026,
 ask:'Can one web lesson about learning from mistakes calm students who are about to start working with real people?',
 found:'Students who did the lesson felt less worried right after it. Eight weeks later, they felt more ready and more sure of themselves.',
 care:'Only 37 students took part. And the summary tells how the lesson group changed over time, not whether it did better than the other group. People often get calmer with practice anyway.',
 q:'Why isn\'t "they got better" enough to say the lesson worked?',see:'d98'},
{pm:'42743762',doi:'10.1016/j.chiabu.2026.108302',on:'money',k:'talk',t:'What happened when child welfare gave families cash',title:'Caregiver perceptions of a child welfare-based unconditional cash assistance program: A qualitative study',who:'Lyons',j:'Child Abuse and Neglect',y:2026,
 ask:'What is it like to get $500 a month for a year, with no strings, from the same system that looks into your family?',
 found:'Researchers talked with 40 parents and caregivers who got the money. Many were suspicious at first. They worried it was a way to watch them. Later, most were glad they had it. They said it eased money stress, paid for basics, and gave them more time with their kids.',
 care:'These are 40 people\'s own words, and all of them got the money. It tells you what it was like. It can\'t tell you if cash lowers abuse or neglect.',
 q:'Why might a family not trust help from child welfare, even when it\'s free money?',see:'d43'},
{pm:'41448443',doi:'10.1016/j.annepidem.2025.12.010',on:'money',k:'trial',t:'Two years of steady cash went with less stress and better sleep',title:'Improvements in stress and sleep following 24-months of Guaranteed Income, results from a randomized trial among Black women in Georgia',who:'Stanhope',j:'Annals of Epidemiology',y:2026,
 ask:'If women with very low incomes get steady cash for two years, does it change their stress and sleep?',
 found:'The women who got the money, picked by lottery, reported less distress and better sleep than the women who didn\'t. They didn\'t sleep more hours. They slept better.',
 care:'Far fewer women in the group without money answered the later surveys, about 12 in 100 against 41 in 100. The ones who answered may be different from the ones who didn\'t.',
 q:'How could losing track of people make a fair test less fair?',see:'d98'},
{pm:'41476321',doi:'10.1176/appi.ps.20250118',on:'money',k:'review',t:'Which kinds of outreach help people without homes who use drugs?',title:'Outreach Models for Substance Use Disorder in Homeless Populations: A Systematic Review and Network Meta-Analysis',who:'Ghafouri',j:'Psychiatric Services',y:2026,
 ask:'There are many ways to reach out to people without homes who have a substance use disorder. Do some work better than others?',
 found:'Across 35 studies, one came out on top, called the community reinforcement approach. It tries to make life without drugs feel better than life with them. Combining two kinds of close, steady support also looked good after two years.',
 care:'Even the top approach had a small effect, and the likely range included no effect at all. The studies were also very different from each other.',
 q:'If something ranks first but might not work at all, what would you tell your agency?',see:'d47'},
{pm:'40577698',doi:'10.1177/10775595251352200',on:'kids',k:'trial',t:'A home program kept more kids with their parents',title:'Enhancing Family Stability: Child Removal and CPS Re-Referral Outcomes Through the Family-Based Recovery Program',who:'Restrepo',j:'Child Maltreatment',y:2026,
 ask:'Can treating a parent\'s substance use at home, along with the bond between parent and child, keep families together?',
 found:'After 18 months, 14 in 100 pairs of parents and children in the program had been separated by child welfare. In the usual kind of help, it was 24 in 100.',
 care:'New reports to child welfare were about the same in both groups. And this looked at part of the data from a bigger study.',
 q:'Fewer kids were removed, but the reports didn\'t drop. What could explain both?',see:'d65'},
{pm:'41397204',doi:'10.1080/26408066.2025.2600555',on:'kids',k:'trial',t:'A guide for grandparents raising kids helped with the basics',title:'A Statewide Cluster Randomized Trial to Test the Impact of the Ohio Kinship and Adoption Navigator (OhioKAN) Program on Caregiver and Child Outcomes',who:'Kaye',j:'Journal of Evidence-Based Social Work',y:2026,
 ask:'When relatives or adoptive parents get a person who helps them find services, does life get easier?',
 found:'They surveyed 1,728 caregivers in Ohio. The ones offered the program found it easier to reach help, had fewer unmet needs, and got along better with the kids. Some of that lasted a year.',
 care:'The gains were small. And there was no difference in how the children were doing, how safe they were, or whether they had a lasting home.',
 q:'If caregivers feel better but the kids look the same, did it work? Who gets to say?',see:'d90'},
{pm:'41397439',doi:'10.1542/peds.2025-073491',on:'kids',k:'trial',t:'Nurse visits in Korea went with less depression in new moms',title:'Six-Month Outcomes of a Nurse Home Visiting Program in Korea: A Randomized Trial',who:'Khang',j:'Pediatrics',y:2026,
 ask:'Do nurse visits, starting in pregnancy, help moms who are facing hard things?',
 found:'About 800 women were put in two groups by chance. Six months after birth, the visited moms were less likely to have signs of depression, and they were a bit more involved with their babies.',
 care:'Most of the differences were small, and moms didn\'t breastfeed any longer. It was in Korea, with Korea\'s health care, so it might go differently somewhere else.',
 q:'What would you need to know before trying this in your county?',see:'d62'},
{pm:'42574787',doi:'10.1016/j.chiabu.2026.108259',on:'kids',k:'review',t:'Classes on sexual violence change what kids know. Do they change what kids do?',title:'School-based sexual violence prevention: A systematic review',who:'Queiroz',j:'Child Abuse and Neglect',y:2026,
 ask:'Do school programs that teach about consent and sexual violence work?',
 found:'In 18 fair tests, students often learned more, and their attitudes got better. There was less proof that their behavior changed, and that proof was often weak.',
 care:'Many studies didn\'t follow students for long, and some students dropped out along the way. So we don\'t know much about what lasts.',
 q:'Why is it so much easier to change what people know than what they do?',see:'d100'},
{pm:'39828926',doi:'10.1177/15248380241313051',on:'kids',k:'review',t:'Online bullying and mental health: a real link, but a weak one',title:'Cyberbullying Victimization and Mental Health Symptoms Among Children and Adolescents: A Meta-Analysis of Longitudinal Studies',who:'Lee',j:'Trauma, Violence, and Abuse',y:2026,
 ask:'When kids are bullied online, does their mental health get worse over time?',
 found:'It put together 27 studies that followed 13,497 kids and teens over time. Being bullied online went with more mental health problems later. The link was weak, but it was steady across the studies.',
 care:'The newest studies in it came out in 2021, and apps change fast. A weak link on average can still hide kids who were hurt very badly.',
 q:'How do you take a weak average seriously without scaring every parent?',see:'d71'},
{pm:'41643238',doi:'10.1016/j.chiabu.2026.107923',on:'job',k:'review',t:'Computers that guess which kids are at risk aren\'t ready to be trusted alone',title:'Prediction models for maltreatment risk: TRIPOD/PROBAST compliance, calibration, and fairness-A systematic review',who:'Ahmed',j:'Child Abuse and Neglect',y:2026,
 ask:'Some child welfare offices use computer models to guess risk. How good are the models, and are they fair?',
 found:'It looked at 14 studies. The models were fairly good at sorting higher risk from lower risk. But few had been tested in new places, and checks for fairness were uneven.',
 care:'Sorting people well isn\'t the same as being right about one family. Many of these studies also left out details you\'d need to judge them.',
 q:'If the records a computer learns from are unfair, what will the computer learn?',see:'d39'},
{pm:'40819337',doi:'10.1177/15248380251358223',on:'mind',k:'review',t:'Hard childhoods and adult mental health, across 15 countries',title:'Prospective Longitudinal Associations Between Adverse Childhood Experiences and Adult Mental Health Outcomes: Systematic Review and Meta-Analysis',who:'Thurston',j:'Trauma, Violence, and Abuse',y:2026,
 ask:'If you follow people over time, do hard things in childhood go with mental health problems later?',
 found:'Across 62 studies, yes. The link was strongest for PTSD. It was there for anxiety and depression too. For depression, violence and abuse mattered more than other hard things at home.',
 care:'Nearly all the studies came from richer countries. And higher odds for a group can\'t tell you what will happen to one person.',
 q:'How would you explain this to a parent who had a hard childhood and is scared for their kid?',see:'d34'},
{pm:'41277466',doi:'10.1177/15248380251383938',on:'mind',k:'review',t:'A well-known trauma therapy looks promising for kids hurt again and again',title:'Effectiveness of Trauma-Focused Cognitive Behavioral Therapy for Youth with Complex Trauma Exposure: A Systematic Review',who:'Morelli',j:'Trauma, Violence, and Abuse',y:2026,
 ask:'TF-CBT is a talking therapy for kids after trauma. Does it work for kids who were hurt many times, by people close to them?',
 found:'It looked at 21 groups of young people, 1,728 in all. The authors rated the therapy "probably" helpful for PTSD signs in these kids. For a more complicated kind of PTSD, they rated it only "possibly" helpful.',
 care:'"Probably" and "possibly" are official ratings here, and neither one means proven. The therapy was mostly doable and well liked, but some smaller studies showed how hard this work can be.',
 q:'What would you tell a family when the best answer is "probably"?',see:'d86'},
{pm:'40542642',doi:'10.1080/01634372.2025.2522986',on:'old',k:'review',t:'Memory problems are common in senior housing',title:'Prevalence of Mild Cognitive Impairment and Alzheimer\'s Disease and Related Dementias Among Older Residents of Publicly Subsidized Housing in the United States: Systematic-Review and Meta-Analysis',who:'Park',j:'Journal of Gerontological Social Work',y:2026,
 ask:'How many older people in low-cost public housing in the US have trouble with memory or thinking?',
 found:'It put together 10 studies. About 1 in 4 had mild trouble with thinking or memory. About 1 in 7 had dementia.',
 care:'It\'s only 10 studies, and they didn\'t agree closely on how common dementia was. The authors say better ways to check are needed.',
 q:'If you ran one of these buildings, what would you change tomorrow?',see:'d83'},
{pm:'42732758',doi:'10.1016/j.cpr.2026.102801',on:'job',k:'review',t:'Burnout in child protection isn\'t only about self-care',title:'Burnout and secondary traumatic stress in child protection workers: Untangling the role of personal and work-related factors using meta-analysis',who:'Roest',j:'Clinical Psychology Review',y:2026,
 ask:'What goes along with burnout in people who do child protection work?',
 found:'Across 84 studies, burnout was lower where workers had support from their boss, their team, and their agency. It was higher with too much work, stress about their role, and work that crowded out family. Self-care and friends went with less burnout too.',
 care:'Most of the studies looked at just one moment in time. So we can\'t say that good support causes less burnout, only that they go together.',
 q:'If the agency is part of the problem, is it fair to tell workers to do more self-care?',see:'d35'},
{pm:'42105333',doi:'10.1093/sw/swag025',on:'job',k:'data',t:'Are social work jobs getting better? Some of it, and not for everyone',title:'Tracing Job Quality and Equity in the Social Work Profession',who:'Cho',j:'Social Work',y:2026,
 ask:'How have pay, hours, and benefits for social workers changed over 40 years?',
 found:'Pay and full-time work got better on the whole. But the risk of low pay went up, and fewer workers got benefits through their job. Gaps by race got worse, and Black social workers faced a higher risk of poor-quality jobs.',
 care:'A national survey can show a pattern. It can\'t show why it happened, or what one job near you is like.',
 q:'What would you ask about in a job interview after reading this?',see:'d39'}];

/* ---- the live list ---- */
// Named journals only. Each one is peer-reviewed. The names are how PubMed writes them.
const JOURNALS=['Soc Work','Health Soc Work','J Evid Based Soc Work (2019)','Res Soc Work Pract','Child Youth Serv Rev','Child Abuse Negl','Child Maltreat','Soc Work Health Care','Soc Work Public Health','J Gerontol Soc Work','J Soc Work End Life Palliat Care','Trauma Violence Abuse','Campbell Syst Rev','Psychiatr Serv'];
const QUERY=`(${JOURNALS.map(j=>`"${j}"[ta]`).join(' OR ')}) AND hasabstract AND english[la] NOT retracted publication[pt] NOT expression of concern[pt] NOT protocol[ti] NOT (letter[pt] OR editorial[pt] OR comment[pt] OR news[pt] OR published erratum[pt] OR introductory journal article[pt])`;
const API='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/',KEEP='daily-drop-news-2',SHOWN='daily-drop-news-shown',FRESH=3*36e5;
// Only says what kind of study it is when PubMed or the title says so. Otherwise it stays quiet
const kindOf=(p,t)=>/review|meta-analysis/i.test(p.join())||/\b(systematic|scoping|umbrella|literature) review|meta-(analysis|synthesis|review)/i.test(t)?'review':/randomized controlled trial/i.test(p.join())||/randomi[sz]ed/i.test(t)?'trial':/qualitative|interviews/i.test(t)?'talk':'';
const days=x=>((x.history||[]).find(h=>h.pubstatus==='entrez')?.date||'').slice(0,10).replaceAll('/','-');
const plain=s=>{const d=new DOMParser().parseFromString(String(s||''),'text/html');return(d.body.textContent||'').replace(/\s*[\u2013\u2014]\s*/g,': ').replace(/\s+/g,' ').trim().replace(/\.$/,'').slice(0,320)};
async function once(tool,q){const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(API+tool+'?'+new URLSearchParams({db:'pubmed',retmode:'json',...q}),{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}}
// PubMed is sometimes too busy for a moment, so try one more time before giving up
const ask=(tool,q)=>once(tool,q).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>once(tool,q)));
const saved=()=>{try{const x=JSON.parse(localStorage.getItem(KEEP));return Array.isArray(x?.l)&&x.l.length?x:null}catch{return null}};
// Asks PubMed again after three hours or on a new day. It sends the search above and nothing about the reader.
// Gives back {l: list, newest first, day, old: true if it couldn't refresh}. In the list, on is the day PubMed added it
async function latest(day){const k=saved(),age=Date.now()-k?.at;if(k?.day===day&&age>=0&&age<FRESH)return k;
  try{const ids=(await ask('esearch.fcgi',{term:QUERY,retmax:80,datetype:'edat',reldate:60})).esearchresult.idlist.filter(i=>/^\d{1,9}$/.test(i));if(!ids.length)throw Error('none');
    const r=(await ask('esummary.fcgi',{id:ids.join(',')})).result;
    const l=ids.map(i=>r[i]).filter(x=>x?.title&&!/retract/i.test((x.pubtype||[]).join())).map(x=>{const t=plain(x.title);return{pm:String(x.uid),t,j:plain(x.fulljournalname||x.source).split(/ ?[:(]/)[0],on:days(x),k:kindOf(x.pubtype||[],t)}}).filter(x=>/^\d+$/.test(x.pm)&&x.t).sort((a,b)=>a.on<b.on?1:a.on>b.on?-1:0);
    if(!l.length)throw Error('none');const n={day,at:Date.now(),l};try{localStorage.setItem(KEEP,JSON.stringify(n));localStorage.removeItem('daily-drop-news-1')}catch{}return n}
  catch(e){if(k)return{...k,old:true};throw e}}

/* ---- something different each time ---- */
const mix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
// One study at random. It goes through all of them before any comes back. Which ones were shown stays on this device
let shown=[];
function deal(){try{const x=JSON.parse(localStorage.getItem(SHOWN));if(Array.isArray(x))shown=x}catch{}
  let left=PICKS.filter(p=>!shown.includes(p.pm));if(!left.length){const last=shown.at(-1);shown=[];left=PICKS.filter(p=>p.pm!==last)}
  const p=mix(left)[0];shown.push(p.pm);try{localStorage.setItem(SHOWN,JSON.stringify(shown))}catch{}return p}
return{TOPICS,KINDS,PICKS,JOURNALS,latest,mix,deal}})();
if(typeof module!=='undefined')module.exports=NEWS;
