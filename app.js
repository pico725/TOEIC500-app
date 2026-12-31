'use strict';
const LEVELS=['基礎','頻出','必須','発展'];
const levelOrder=(a,b)=>LEVELS.indexOf(a.level)-LEVELS.indexOf(b.level)||a.order-b.order;
const W=[...window.WORDS].sort(levelOrder), byId=new Map(W.map(w=>[w.id,w])), K='toeic700_preview_v1';
const $=s=>document.querySelector(s), main=$('#main'), detail=$('#detail'), dc=$('#detailContent');
const E=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const icons={home:'<path d="m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10"/>',book:'<path d="M12 5v16M3 4c3-1 6 0 9 2 3-2 6-3 9-2v15c-3-1-6 0-9 2-3-2-6-3-9-2z"/>',practice:'<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/>',review:'<path d="M20 7a9 9 0 1 0 1 8M20 3v5h-5"/>',chart:'<path d="M4 20h16M6 16V9M12 16V4M18 16v-5"/>',spell:'<path d="M4 19 12 4l8 15M7 14h10"/>',headphones:'<path d="M4 13V9a8 8 0 0 1 16 0v4M4 12h4v7H4zM16 12h4v7h-4z"/>',reading:'<path d="M6 3h12l3 3v15H3V3zM7 8h10M7 12h10M7 16h7"/>',check:'<path d="m5 12 4 4 10-10"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.5 3.2 2 .9 2.7-1.7 2 3.4-2.4 2.1v2.2l2.4 2.1-2 3.4-2.7-1.7-2 .9-.5 3.2h-4l-.5-3.2-2-.9-2.7 1.7-2-3.4 2.4-2.1v-2.2L2.8 8.8l2-3.4 2.7 1.7 2-.9z"/>'};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[n]+'</svg>';
function blank(){return {v:{},book:{},grammar:{},reading:{},part2:{},days:{}}}
function migrateLegacy(){
 const old=JSON.parse(localStorage.getItem('toeic1000_rebuilt')||'null');if(!old||typeof old!=='object')return null;
 const out=blank();out.modeV={choice:{},spell:{}};
 const legacyByIndex=new Map(W.filter(w=>Number.isInteger(w.legacyIndex)).map(w=>[w.legacyIndex,w.id]));
 const v2=[305,161,162,198,324,234,17,195,302,356,0,375,199,163,398,395,128,129,317,338,381,397,214,270,111,164,130,281,215,88,131,329,89,18,1,235,153,132,90,112,226,91,236,396,228,165,303,325,290,196,166,388,330,387,390,133,359,367,237,78,272,289,271,238,19,20,21,311,167,331,308,361,332,92,134,227,22,255,318,23,135,2,216,93,113,239,273,24,154,58,25,155,114,3,84,59,223,60,14,261,115,61,190,291,79,4,339,262,26,116,340,357,319,117,136,101,27,326,137,168,224,240,200,391,62,312,197,169,170,63,64,118,119,127,65,320,66,67,68,15,52,138,282,201,363,241,242,378,260,364,345,171,172,392,382,243,244,245,292,202,293,353,376,203,229,204,294,336,368,205,206,263,230,306,389,369,102,207,28,69,70,156,173,139,120,174,5,264,140,256,80,103,265,87,217,309,274,295,141,275,327,175,346,341,176,276,266,177,6,121,277,383,218,377,283,284,333,296,191,157,347,208,370,192,257,337,178,231,71,29,81,142,30,219,350,304,82,365,179,285,122,180,354,193,194,348,342,31,220,267,379,94,181,95,393,334,96,355,313,351,328,143,358,144,286,297,394,371,182,183,246,385,158,209,184,145,372,123,247,32,33,298,278,7,232,16,258,104,34,213,321,335,35,105,185,36,72,53,73,146,186,314,37,233,187,210,38,307,54,74,39,280,40,259,41,322,352,57,42,349,75,76,85,77,55,315,147,97,188,124,148,43,299,106,44,344,56,8,45,159,46,107,47,248,108,109,98,149,249,150,373,221,386,287,250,251,222,300,380,268,384,125,323,252,253,211,310,212,360,366,189,301,399,316,362,343,126,279,254,151,83,374,9,10,225,160,152,11,48,49,12,288,99,50,269,100,51,110,86,13,588,416,418,671,697,572,526,543,544,651,517,652,422,630,480,672,527,550,695,528,681,423,444,624,445,642,617,653,497,446,625,504,505,647,428,402,403,506,654,485,673,469,490,578,655,467,535,670,529,698,609,674,656,483,589,530,518,507,590,470,675,591,573,508,545,637,676,531,471,657,574,699,429,472,473,430,599,575,509,484,510,474,400,640,511,658,618,560,619,677,536,551,486,481,561,610,600,666,498,555,562,447,499,643,644,567,633,448,568,552,537,431,592,432,579,475,667,468,449,433,638,580,450,604,696,451,659,605,565,668,606,687,476,593,678,569,679,594,404,452,424,634,532,639,453,519,660,410,626,406,661,425,520,615,502,500,521,512,522,690,576,645,491,454,538,411,607,616,611,455,412,434,662,556,501,581,663,487,488,435,595,664,477,570,436,533,648,419,553,513,665,514,456,482,646,413,492,680,457,601,458,503,631,515,632,546,547,523,612,548,493,459,549,534,620,582,583,686,401,417,539,584,621,684,602,635,571,563,650,554,437,566,414,438,540,682,608,692,596,557,627,597,628,636,689,688,489,585,669,629,407,405,408,622,586,603,460,461,494,558,516,598,691,693,685,564,683,694,613,614,420,577,495,415,426,439,496,409,421,623,462,559,478,649,440,463,587,525,464,465,441,479,541,542,442,427,443,524,641,466,773,801,787,727,741,874,862,735,848,853,875,809,868,810,763,863,815,833,811,704,839,705,745,887,764,744,840,736,854,823,792,709,710,831,832,754,711,719,858,812,824,759,700,701,706,765,760,702,728,888,774,707,788,737,897,882,712,802,870,841,775,852,883,713,742,803,821,855,761,799,729,884,895,723,738,879,886,864,753,739,776,892,724,820,800,793,714,766,825,836,781,889,842,871,755,743,746,834,856,703,715,826,747,730,798,891,816,767,794,768,804,777,732,896,716,805,756,769,872,778,772,865,835,838,748,717,817,749,818,779,740,770,876,771,789,733,782,731,750,849,783,857,718,827,784,762,843,859,720,873,860,890,828,877,721,898,780,813,867,725,850,861,893,829,785,819,807,722,894,708,808,846,790,885,830,795,757,786,751,847,734,880,869,758,726,866,814,796,851,881,822,878,844,845,752,791,899,797,806,837,996,969,970,942,958,944,995,950,974,902,936,937,994,999,932,988,916,981,922,987,904,913,907,966,927,903,928,961,972,989,962,923,955,938,983,905,933,979,978,935,908,984,951,992,973,985,900,939,929,945,924,956,998,946,917,964,990,959,952,968,976,949,931,953,909,982,911,930,980,993,947,954,997,960,971,948,918,934,919,910,925,915,940,943,906,926,921,957,901,920,977,963,912,941,986,914,967,975,965,991], v1=[-1,-1,261,286,323,47,270,638,142,214,306,138,263,706,248,-1,136,236,-1,-1,-1,431,156,-1,-1,60,190,-1,17,403,96,34,312,-1,157,-1,150,55,213,-1,94,-1,-1,31,-1,85,162,-1,118,354,497,-1,119,147,173,-1,448,167,249,-1,153,114,-1,-1,298,-1,-1,89,0,585,-1,14,103,-1,278,242,687,241,-1,159,101,-1,-1,-1,186,262,-1,258,226,-1,77,122,-1,-1,-1,-1,56,-1,827,340,610,59,779,293,144,97,386,227,407,-1,-1,5,255,209,-1,-1,199,38,208,58,-1,-1,-1,283,-1,88,-1,91,112,418,433,-1,216,78,-1,172,-1,174,259,207,-1,201,416,200,93,121,-1,238,192,145,-1,573,-1,-1,-1,-1,-1,-1,102,-1,-1,6,-1,-1,-1,-1,105,422,128,-1,135,66,-1,70,-1,-1,-1,-1,-1,-1,-1,74,-1,-1,-1,-1,-1,720,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,257,178,421,-1,-1,181,-1,-1,-1,-1,-1,-1,-1,234,-1,-1,-1,-1,-1,-1,518,761,-1,429,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,778,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,228,792,-1,505,-1,-1,229,-1,599,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,526,815,528,617,824,-1,-1,578,-1,530,-1,-1,-1,-1,825,-1,-1,871,-1,284,619,-1,-1,-1,983,623,-1,-1,-1,567,-1,568,-1,314,-1,-1,-1,-1,-1,859,-1,-1,-1,828,-1,-1,609,-1,590,-1,-1,-1,-1,-1,-1,-1,347,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,855,-1,-1,379,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,264,376,593,247,428,-1,52,630,-1,98,364,545,-1,154,-1,84,193,53,-1,551,695,363,-1,196,267,372,-1,348,318,481,334,624,117,858,394,194,289,191,282,325,332,483,273,-1,432,177,490,344,-1,-1,341,326,529,232,391,350,731,87,304,643,268,253,736,303,485,143,37,-1,-1,27,80,-1,-1,198,155,-1,291,243,-1,25,-1,-1,-1,235,-1,-1,848,543,381,-1,-1,-1,81,36,271,-1,-1,-1,-1,-1,588,787,671,195,302,356,-1,-1,-1,317,-1,166,-1,744,-1,832,625,331,-1,308,-1,-1,-1,-1,319,-1,438,168,224,-1,197,535,-1,-1,-1,-1,378,-1,260,-1,382,-1,589,507,591,-1,508,557,-1,627,-1,-1,473,430,-1,575,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,511,-1,-1,-1,377,-1,560,-1,333,-1,296,-1,804,-1,-1,-1,-1,561,-1,365,-1,-1,-1,-1,-1,-1,669,-1,-1,-1,-1,-1,-1,-1,-1,-1,355,-1,-1,-1,-1,358,-1,-1,817,-1,-1,-1,-1,-1,-1,-1,385,-1,-1,-1,-1,-1,-1,-1,-1,-1,552,-1,-1,-1,-1,-1,-1,-1,-1,-1,733,-1,-1,-1,-1,-1,973,-1,-1,-1,187,-1,-1,592,-1,-1,-1,-1,307,-1,280,-1,985,-1,-1,475,322,-1,667,-1,-1,-1,-1,468,-1,349,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,449,-1,-1,-1,-1,-1,-1,-1,203,29,-1,28,294,237,250,205,-1,40,111,175,754,392,163,606,246,450,57,618,315,328,604,470,125,176,158,329,499,297,574,188,600,295,361,184,65,292,183,92,300,141,-1,335,276,-1,321,-1,221,-1,-1,636,498,-1,-1,277,345,-1,-1,134,338,123,339,30,113,245,-1,266,336,274,342,337,476,375,-1,210,446,71,202,218,285,346,265,206,313,24,-1,171,373,743,164,668,749,41,115,139,256,537,-1,387,810,517,370,182,471,739,444,637,854,388,766,451,252,-1,324,320,-1,120,107,-1,357,-1,75,215,826,95,233,146,-1,565,856,165,244,82,-1,169,170,64,-1,-1,659,-1,287,18,367,550,-1,137,353,230,-1,781,309,-1,-1,371,-1,7,104,-1,-1,-1,44,-1,-1,-1,-1,-1,-1,161,131,90,116,217,-1,133,272,445,642,311,-1,-1,886,-1,-1,-1,327,-1,-1,-1,-1,-1,-1,-1,380,-1,-1,-1,-1,999,644,657,867,633,-1,803,562,-1,857,369,877,865,710,423,838,666,352,764,770,536,509,351,484,748,-1,398,-1,831,-1,-1,699,-1,-1,696,397,697,698,-1,-1,689,-1,896,-1,393,-1,-1,-1,-1,-1,-1,-1,672,675,368,-1,676,389,-1,-1,677,-1,-1,-1,-1,359,384,-1,651,396,390,681,653,654,655,-1,656,-1,-1,-1,-1,-1,-1,640,-1,658,383,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1];
 const copy=(arr,mode,status,written=false)=>{
  for(let i of Array.isArray(arr)?arr:[]){
   if(!Number.isInteger(i))continue;
   if(!written){if(!old.vocabularyV2)i=v1[i];if(!old.vocabularyOrderV3)i=v2[i];}
   const id=legacyByIndex.get(i);if(!id)continue;
   out.modeV[mode][id]=status;
   if(mode==='choice')out.v[id]={attempts:0,correct:0,wrong:0,streak:0,due:0,last:status==='known',legacy:true};
  }
 };
 copy(old.known,'choice','known');copy(old.wrong,'choice','review');
 copy(old.writtenKnown,'spell','known',true);copy(old.writtenWrong,'spell','review',true);
 if(/^\d{4}-\d{2}-\d{2}$/.test(old.lastStudyDate||'')){
 const d=new Date(old.lastStudyDate+'T12:00:00');let n=Math.min(36500,Math.max(0,Number(old.streakDays)||0));
 for(let i=0;i<n;i++){const key=[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');out.days[key]={vocab:0,correct:0,legacyStudy:true};d.setDate(d.getDate()-1);}
 }
 out.migratedFrom='toeic1000_rebuilt';return out;
}
let st=blank();try{let a=JSON.parse(localStorage.getItem(K)||'null');if(a&&typeof a==='object')st={...blank(),...a};else{const legacy=migrateLegacy();if(legacy){st=legacy;localStorage.setItem(K,JSON.stringify(st));}}}catch{}
if(!st.modeV){st.modeV={choice:{},spell:{}};for(const [id,x] of Object.entries(st.v)){if(x.manual||x.streak>=3||x.last===true)st.modeV.choice[id]='known';else if(x.attempts||x.wrong)st.modeV.choice[id]='review'}}
let storageOK=true;function save(){try{localStorage.setItem(K,JSON.stringify(st))}catch{storageOK=false}}
const now=()=>Date.now(), dayKey=()=>{let d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const DAY=86400000, spacing=[1,3,7,14,30];
function record(w,ok){let x=st.v[w.id]||{attempts:0,correct:0,wrong:0,streak:0,due:0};x.attempts++;if(ok){x.correct++;x.streak++;x.due=now()+DAY*spacing[Math.min(x.streak-1,4)]}else{x.wrong++;x.streak=0;x.manual=false;x.due=now()}x.last=ok;st.v[w.id]=x;let d=st.days[dayKey()]||{vocab:0,correct:0};d.vocab++;d.correct+=Number(ok);st.days[dayKey()]=d;save()}
function recordPractice(kind,id,ok){let x=st[kind][id]||{attempts:0,correct:0};x.attempts++;x.correct+=Number(ok);st[kind][id]=x;let d=st.days[dayKey()]||{vocab:0,correct:0};d.practice=(d.practice||0)+1;st.days[dayKey()]=d;save()}
function counts(){let v=Object.values(st.v),a=v.reduce((n,x)=>n+x.attempts,0),c=v.reduce((n,x)=>n+x.correct,0);return {seen:v.length,master:Object.values(st.modeV.choice).filter(x=>x==='known').length,wrong:v.filter(x=>x.wrong&&x.streak<2&&!x.manual).length,due:v.filter(x=>x.due<=now()).length,acc:a?Math.round(c/a*100):0,attempts:a,today:st.days[dayKey()]?.vocab||0}}
function shuffle(xs){let a=[...xs];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function scoreState(w){let x=st.v[w.id];return (x?.manual||x?.streak>=3)?'習得済み':x?'要復習':'未学習'}
// Store the last word-list position separately from learning records.
const LIST_KEY='toeic3000_list_position_v1', LIST_PAGE_SIZE=20;
function loadListPosition(){
 try{
  const value=JSON.parse(localStorage.getItem(LIST_KEY)||'null');
  if(value&&typeof value==='object'){
   return {stage:['all',...LEVELS].includes(value.stage)?value.stage:'all',page:Number.isSafeInteger(value.page)&&value.page>=0?Math.floor(value.page*(value.pageSize===LIST_PAGE_SIZE?1:10/LIST_PAGE_SIZE)):0,active:value.active===true};
  }
 }catch{}
 return {stage:'all',page:0,active:false};
}
const lastList=loadListPosition();
let view=lastList.active?'list':'home', list={stage:lastList.stage,query:'',page:lastList.page,mode:'all'}, setup={stage:'all',unit:'all',mode:'choice',count:20,order:'ordered',pool:'new',direction:'en-ja'}, session=null;
const tabs=[['home','ホーム','home'],['words','単語','book'],['practice','実戦','practice'],['review','復習','review'],['stats','記録','chart']];
function nav(){ $('#nav').innerHTML=''; }
function header(ey,title,desc){return '<p class="eyebrow">'+ey+'</p><h1 class="title">'+title+'</h1><p class="muted">'+desc+'</p>'}
function btn(label,act,cls=''){return '<button class="action '+cls+'" data-act="'+act+'">'+label+'</button>'}
function mode(title,desc,ic,act){return '<button class="mode" data-act="'+act+'"><span class="mode-icon">'+icon(ic)+'</span><b>'+title+'</b><small>'+desc+'</small></button>'}
function progress(n,total){return '<div class="progress" role="progressbar" aria-valuenow="'+Math.round(n/total*100)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+Math.min(100,n/total*100)+'%"></i></div>'}
function saveListPosition(){
 try{localStorage.setItem(LIST_KEY,JSON.stringify({stage:list.stage,page:list.page,pageSize:LIST_PAGE_SIZE,active:view==='list'}))}catch{}
}
function go(v){if(detail.open)detail.close();detail.className='';view=v;render();saveListPosition();window.scrollTo(0,0)}
function render(){nav();switch(view){case'home':home();break;case'words':setupView();break;case'list':wordList();break;case'setup':setupView();break;case'grammarpage':grammarPage();break;case'settings':settingsPage();break;case'quiz':quiz();break;case'result':result();break;default:home()}}
function mastered(w){return st.modeV.choice[w.id]==='known'}
function streak(){let d=new Date(),n=0;d.setHours(12,0,0,0);let key=()=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');const done=k=>{let x=st.days[k];return !!(x&&(x.vocab||x.practice||x.legacyStudy))};if(!done(key()))d.setDate(d.getDate()-1);while(done(key())){n++;d.setDate(d.getDate()-1)}return n}
// Pause the silent home animation when the app is in the background.
document.addEventListener('visibilitychange',()=>{
 const video=main.querySelector('.streak-walk');
 if(!video)return;
 if(document.hidden)video.pause();
 else if(!matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(()=>{});
});
// Lightweight rounded, slanted display digits, no external fonts or network.
const HUD_DIGITS=[
'M14 0H86Q100 0 100 14V106Q100 120 86 120H14Q0 120 0 106V14Q0 0 14 0ZM37 28Q32 28 32 34V86Q32 92 37 92H63Q68 92 68 86V34Q68 28 63 28Z',
'M10 24L40 0H78Q86 0 86 8V112Q86 120 78 120H54Q46 120 46 112V35L12 54Q6 56 6 50V31Q6 27 10 24Z',
'M14 0H86Q100 0 100 14V48Q100 59 88 65L34 92H92Q100 92 100 100V112Q100 120 92 120H8Q0 120 0 112V82Q0 71 12 65L68 37V28H33V40H0V14Q0 0 14 0Z',
'M10 0H86Q100 0 100 14V49L88 60L100 71V106Q100 120 86 120H10Q0 120 0 110V87H32V92H68V73H36V47H68V28H32V34H0V10Q0 0 10 0Z',
'M48 0H82Q90 0 90 8V73H100V101H90V112Q90 120 82 120H64Q56 120 56 112V101H8Q0 101 0 93V72ZM56 37L30 73H56Z',
'M9 0H91Q100 0 100 9V28H33V45H86Q100 45 100 59V106Q100 120 86 120H14Q0 120 0 106V88H32V92H68V72H8Q0 72 0 64V8Q0 0 9 0Z',
'M14 0H86Q100 0 100 14V34H68V28H32V47H86Q100 47 100 61V106Q100 120 86 120H14Q0 120 0 106V14Q0 0 14 0ZM32 72V92H68V72Z',
'M7 0H93Q100 0 100 7V28L56 112Q52 120 45 120H20Q13 120 17 111L60 28H8Q0 28 0 20V8Q0 0 7 0Z',
'M14 0H86Q100 0 100 14V48L90 60L100 72V106Q100 120 86 120H14Q0 120 0 106V72L10 60L0 48V14Q0 0 14 0ZM32 28V47H68V28ZM32 73V92H68V73Z',
'M14 0H86Q100 0 100 14V106Q100 120 86 120H14Q0 120 0 106V86H32V92H68V73H14Q0 73 0 59V14Q0 0 14 0ZM32 28V47H68V28Z'
];
function hudNumber(digits){
 const width=digits.length*110+22;
 return '<svg x="23" y="172" width="414" height="240" viewBox="0 0 '+width+' 120" preserveAspectRatio="none"><g transform="translate(32 0) skewX(-15)" fill-rule="evenodd">'+[...digits].map((d,i)=>'<path transform="translate('+i*110+' 0)" d="'+HUD_DIGITS[Number(d)]+'"/>').join('')+'</g></svg>';
}
// One shuffled deck per seven app launches. No repeat across deck boundaries.
const STREAK_THEMES=['spring','summer','autumn','winter','stars','letters','orange'];
const STREAK_THEME_KEY='toeic3000_streak_theme_deck_v1';
function nextStreakTheme(){
 let previous=null,remaining=[];
 try{
  const saved=JSON.parse(localStorage.getItem(STREAK_THEME_KEY)||'null');
  if(saved&&STREAK_THEMES.includes(saved.previous))previous=saved.previous;
  if(saved&&Array.isArray(saved.remaining))remaining=[...new Set(saved.remaining.filter(x=>STREAK_THEMES.includes(x)&&x!==previous))];
 }catch{}
 if(!remaining.length){
  remaining=shuffle(STREAK_THEMES);
  if(remaining[0]===previous){const swap=1+Math.floor(Math.random()*(remaining.length-1));[remaining[0],remaining[swap]]=[remaining[swap],remaining[0]];}
 }
 const selected=remaining.shift();
 try{localStorage.setItem(STREAK_THEME_KEY,JSON.stringify({previous:selected,remaining}))}catch{}
 return selected;
}
const launchStreakTheme=nextStreakTheme();
function streakBanner(n){
 const digits=String(n).padStart(2,'0'),label=n===1?'day':'days';
 const theme=launchStreakTheme,asset='streak-theme-'+theme;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const media=reduced?'<img class="streak-walk-still" src="'+asset+'-poster.jpg" alt="">':'<video class="streak-walk" src="'+asset+'.mp4" poster="'+asset+'-poster.jpg" autoplay muted loop playsinline webkit-playsinline preload="auto" disablepictureinpicture disableremoteplayback aria-hidden="true"></video>';
 return '<section class="new-streak video-streak theme-'+theme+'" data-streak-theme="'+theme+'" aria-label="連続学習日数 '+n+'日"><div class="streak-video-pane">'+media+'</div><svg class="streak-counter" viewBox="0 0 1000 500" aria-hidden="true"><text x="50" y="112" font-size="74" letter-spacing="4" class="streak-title">STREAK</text><path d="M51 133H571L563 144H43Z"/>'+hudNumber(digits)+'<text x="438" y="410" font-size="47" class="streak-days">'+label+'</text></svg></section>';
}
function home(){let c=counts(),pct=Math.round(c.master/3000*100);main.innerHTML=
streakBanner(streak())+
'<section class="card home-progress"><h2>学習進捗</h2><div class="home-stat"><div class="home-learned"><strong>'+c.master.toLocaleString()+'</strong><span>/ 3,000語 習得</span></div><span class="home-pct">'+pct+'%</span></div>'+progress(c.master,3000)+'</section>'+
'<section class="card home-levels"><h2>レベル別の習得状況</h2>'+LEVELS.map(lv=>{let group=W.filter(w=>w.level===lv),n=group.filter(mastered).length,total=group.length;return '<div class="home-level-row"><b class="home-level-tag">'+lv+'</b><div><span>'+n.toLocaleString()+' / '+total.toLocaleString()+'語</span>'+progress(n,Math.max(1,total))+'</div></div>'}).join('')+'</section>'}
function words(){main.innerHTML=header('VOCABULARY','英単語','3,000語を3段階・60ユニットに分類。')+
'<section class="card setup"><div class="row"><b>単語学習</b><span class="pill">3,000語</span></div><p class="muted" style="margin:10px 0 16px">基礎から順番に学習するか、レベルと問題形式を選択できます。</p><div class="stack">'+btn('問題を解く','setup')+btn('単語一覧を開く','list','secondary')+'</div></section><h2 class="section-title">レベル別の進捗</h2><section class="card">'+['A','B','C'].map((a,i)=>{let seen=W.filter(w=>w.stage===a&&st.v[w.id]).length;return '<div class="barrow"><div class="row"><b>'+a+' '+['基礎','頻出','応用'][i]+'</b><span>'+seen+' / 1,000語</span></div>'+progress(seen,1000)+'</div>'+btn(a+'を学習','stage-'+a,'ghost')}).join('')+'</section><h2 class="section-title">単語一覧・検索</h2><div class="mode-grid">'+mode('全単語','英語・日本語で検索','book','list')+mode('保存した単語','お気に入りをまとめて確認','review','saved')+'</div>'}
function stageOptions(sel,levels=LEVELS){return ['all',...levels].map(id=>'<option value="'+id+'" '+(id===sel?'selected':'')+'>'+(id==='all'?'すべてのレベル':id)+'</option>').join('')}
function testPool(){let record=st.modeV[setup.mode];return W.filter(w=>(setup.stage==='all'||w.level===setup.stage)&&(setup.pool==='new'?!record[w.id]:setup.pool==='review'?record[w.id]==='review':setup.pool==='master'?record[w.id]==='known':true))}
function setupView(){let all=W.filter(w=>setup.stage==='all'||w.level===setup.stage),rec=st.modeV[setup.mode],m=all.filter(w=>rec[w.id]==='known').length,r=all.filter(w=>rec[w.id]==='review').length,n=all.length-m-r,p=Math.round(m/all.length*100),pm=m/all.length*100,pr=r/all.length*100,opts=[['new','未学習',n],['review','復習',r],['master','習得済み',m]];
 if(![10,20,50,all.length].includes(setup.count))setup.count=20;
 main.innerHTML='<h1 class="old-title">単語テスト</h1>'+testDashboard(m,r,n,opts,'pool-',true,setup.stage)+
 '<div class="old-form"><div class="field"><label>出題形式</label><div class="segment">'+[['choice','4択式'],['spell','記述式']].map(([k,t])=>'<button data-act="format-'+k+'" class="'+(setup.mode===k?'selected':'')+'">'+t+'</button>').join('')+'</div></div><div class="field"><label for="num">出題数</label><select id="num">'+[10,20,50,all.length].map(x=>'<option value="'+x+'" '+(setup.count===x?'selected':'')+'>'+x.toLocaleString()+'問</option>').join('')+'</select></div><div class="field"><label for="order">復習・習得済みの出題順</label><select id="order"><option value="ordered" '+(setup.order==='ordered'?'selected':'')+'>単語一覧の順番</option><option value="random" '+(setup.order==='random'?'selected':'')+'>ランダム</option></select></div>'+(setup.mode==='choice'?'<div class="field"><label for="direction">出題方向</label><select id="direction"><option value="en-ja" '+(setup.direction==='en-ja'?'selected':'')+'>英語 → 日本語</option><option value="ja-en" '+(setup.direction==='ja-en'?'selected':'')+'>日本語 → 英語</option></select></div>':'')+'</div>'}
function testDashboard(m,r,n,opts,prefix,hasLevel,stage,levelId='stage'){let total=m+r+n,p=total?Math.round(m/total*100):0,pm=m/Math.max(total,1)*100,pr=r/Math.max(total,1)*100;return '<section class="card test-summary">'+(hasLevel?'<div class="field"><label for="'+levelId+'">学習レベル</label><select id="'+levelId+'">'+stageOptions(stage,levelId==='grammarStage'?['入門','初級','中級','上級']:LEVELS)+'</select></div>':'')+'<div class="donut" style="--done:'+pm+'%;--rev:'+(pm+pr)+'%" role="img" aria-label="習得済み'+m+'問、要復習'+r+'問、未学習'+n+'問"><div><span>'+p+'</span><small>%</small></div></div><div class="test-legend"><div><strong>'+m+'</strong><span><i class="status-dot green"></i>習得済</span></div><div><strong>'+r+'</strong><span><i class="status-dot red"></i>要復習</span></div><div><strong>'+n+'</strong><span><i class="status-dot gray"></i>未学習</span></div></div><div class="test-pools">'+opts.map(([k,label,c])=>'<button class="pool-btn" data-act="'+prefix+k+'" '+(c===0?'disabled':'')+'>'+label+' '+c.toLocaleString()+'問</button>').join('')+'</div></section>'}
function wordList(){main.innerHTML='<h1 class="old-title">単語一覧</h1><div class="old-list-controls"><select id="filterStage" aria-label="学習レベル">'+stageOptions(list.stage)+'</select><select id="pageSelect" aria-label="ページ"></select></div><div id="results"></div>';renderList()}
function filtered(){return W.filter(w=>list.stage==='all'||w.level===list.stage)}
function posTag(p){if(!p||p==='未確認')return '品詞未確認';return p.replaceAll('名詞','名').replaceAll('動詞','動').replaceAll('形容詞','形').replaceAll('副詞','副').replaceAll('前置詞','前').replaceAll('接続詞','接')}
function renderList(){let a=filtered(),pages=Math.max(1,Math.ceil(a.length/LIST_PAGE_SIZE));list.page=Math.max(0,Math.min(list.page,pages-1));saveListPosition();let part=a.slice(list.page*LIST_PAGE_SIZE,(list.page+1)*LIST_PAGE_SIZE);$('#pageSelect').innerHTML=Array.from({length:pages},(_,i)=>'<option value="'+i+'" '+(i===list.page?'selected':'')+'>'+(i+1)+'ページ目</option>').join('');
 $('#results').innerHTML=(part.length?part.map(w=>'<article class="old-word-card card"><div class="word-card-top"><h2 class="word-heading">'+E(w.word)+'</h2><button type="button" class="word-audio-btn" data-speak-word="'+E(w.word)+'" aria-label="'+E(w.word)+'の発音を再生" title="発音を再生"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4.03v8.05A4.5 4.5 0 0 0 16.5 12zM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54z"/></svg></button></div><div class="word-meaning">'+meaningHTML(w)+'</div>'+'<div class="word-reading-row"><p class="word-reading">読み方：'+E(w.kana||'準備中')+'</p>'+(w.example?'<button type="button" class="word-example-toggle" data-example-toggle aria-expanded="false" aria-controls="word-example-'+E(w.id)+'"><span>例文を表示</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></button>':'')+'</div>'+(w.example?'<div class="word-example" id="word-example-'+E(w.id)+'" hidden>'+E(w.example)+'<small>'+E(w.exampleJP)+'</small></div>':'')+'</article>').join(''):'<div class="card list-empty">該当する単語がありません</div>')+'<div class="pagination"><button class="chip" data-act="prevpage" '+(list.page===0?'disabled':'')+'>前へ</button><span class="muted">'+(list.page+1)+' / '+pages+'</span><button class="chip" data-act="nextpage" '+(list.page>=pages-1?'disabled':'')+'>次へ</button></div>'}
function showWord(id){detail.className='';let w=byId.get(+id);if(!w)return;dc.innerHTML='<div class="row"><span class="pill">'+w.stage+' / Unit '+w.unit+'</span><button class="close" data-act="closedetail" aria-label="閉じる">×</button></div><h2>'+E(w.word)+'</h2><p class="muted">'+E(w.pos)+(w.ipa?'　/'+E(w.ipa)+'/':'')+'</p><h3 style="font-size:21px;line-height:1.6">'+E(w.jp)+'</h3>'+(w.kana?'<p class="muted">発音の目安：'+E(w.kana)+'</p>':'')+(w.example?'<div class="example">'+E(w.example)+'<br><small>'+E(w.exampleJP)+'</small></div>':'<p class="small-note">追加語の発音・例文は正式版で追加します。</p>')+'<p class="muted">'+E(w.cat)+' ・ '+scoreState(w)+'</p><div class="stack" style="margin-top:16px">'+btn('この単語を学習する','single-'+w.id)+btn(st.book[w.id]?'保存を解除':'単語を保存','toggle-'+w.id,'ghost')+'</div>';if(!detail.open)detail.showModal()}
function grammarStatus(i){let x=st.grammar[i];if(!x)return 'new';return x.last!==undefined?(x.last?'known':'review'):x.correct?'known':'review'}
let grammarCount=10,grammarStage='all',grammarOrder=st.grammarOrder==='ordered'?'ordered':'random';
const GRAMMAR_LEVELS=window.GRAMMAR_LEVELS;
const GRAMMAR_RANK=new Map(window.GRAMMAR_ORDER.map((id,rank)=>[id,rank]));
function orderGrammar(questions,order=grammarOrder){return order==='ordered'?[...questions].sort((a,b)=>GRAMMAR_RANK.get(a.id)-GRAMMAR_RANK.get(b.id)):shuffle(questions)}
function grammarIds(){return window.GRAMMAR.map((_,i)=>i).filter(i=>grammarStage==='all'||GRAMMAR_LEVELS[i]===grammarStage)}
function grammarPage(){let ids=grammarIds(),m=ids.filter(i=>grammarStatus(i)==='known').length,r=ids.filter(i=>grammarStatus(i)==='review').length,n=ids.length-m-r;let nums=[...new Set([10,20,ids.length])].filter(x=>x<=ids.length&&x>0).sort((a,b)=>a-b);if(!nums.includes(grammarCount))grammarCount=nums.includes(10)?10:nums[0];main.innerHTML='<h1 class="old-title">文法テスト</h1>'+testDashboard(m,r,n,[['new','未学習',n],['review','復習',r],['master','習得済み',m]],'grammar-pool-',true,grammarStage,'grammarStage')+'<div class="old-form"><div class="field"><label for="grammarCount">出題数</label><select id="grammarCount">'+nums.map(x=>'<option value="'+x+'" '+(grammarCount===x?'selected':'')+'>'+x+'問</option>').join('')+'</select></div><div class="field"><label for="grammarOrder">出題順</label><select id="grammarOrder"><option value="ordered" '+(grammarOrder==='ordered'?'selected':'')+'>並び順</option><option value="random" '+(grammarOrder==='random'?'selected':'')+'>ランダム</option></select></div></div>'}
function practice(){main.innerHTML='<h1 class="old-title">読解・応答練習</h1><section class="card"><h2>Part 7　実用文読解</h2><p class="muted">メール、案内、配送通知から情報を探す練習。</p><div class="stack" style="margin-top:14px">'+window.READING.map((r,i)=>btn(r.title+'（3問）','read-'+i,'ghost')).join('')+'</div></section><section class="card" style="margin-top:12px"><h2>Part 2　応答表現</h2><p class="muted">文字で質問の意図を読み取り、自然な応答を選びます。試作版の音声は未収録です。</p><div style="margin-top:14px">'+btn('応答練習 8問','part2','secondary')+'</div></section>'}
function review(){let c=counts();let dated=W.filter(w=>st.v[w.id]?.due<=now()), mistakes=W.filter(w=>st.v[w.id]?.wrong&&st.v[w.id].streak<2), marked=W.filter(w=>st.book[w.id]);main.innerHTML=header('REVIEW','復習','忘れる前に繰り返す。誤答はすぐ復習対象になります。')+'<div class="grid3"><div class="stat"><strong>'+dated.length+'</strong><small>復習日が到来</small></div><div class="stat"><strong>'+mistakes.length+'</strong><small>苦手語</small></div><div class="stat"><strong>'+marked.length+'</strong><small>保存済み</small></div></div><h2 class="section-title">復習トレーニング</h2><div class="stack"><section class="card"><h3 style="margin:0 0 7px">今日の復習</h3><p class="muted">1・3・7・14・30日間隔で復習日を設定します。</p><div style="margin-top:13px">'+(dated.length?btn('復習を開始（最大20問）','due'):'<p class="small-note">現在、復習期限が来た単語はありません。</p>')+'</div></section><section class="card"><h3 style="margin:0 0 7px">間違えた単語</h3><p class="muted">苦手な単語をもう一度学習する。</p><div style="margin-top:13px">'+(mistakes.length?btn('苦手語を学習','mistakes'):'<p class="small-note">間違えた単語がここへ追加されます。</p>')+'</div></section><section class="card"><h3 style="margin:0 0 7px">保存した単語</h3><p class="muted">単語一覧から☆を押して保存できます。</p><div style="margin-top:13px">'+btn('保存済み一覧','saved','secondary')+'</div></section></div>'}
function stats(){let c=counts(),day=st.days[dayKey()]||{vocab:0,correct:0};main.innerHTML=header('PROGRESS','学習記録','このプレビュー内の実際の回答データです。')+'<div class="grid3"><div class="stat"><strong>'+c.seen+'</strong><small>学習語数</small></div><div class="stat"><strong>'+c.acc+'%</strong><small>正答率</small></div><div class="stat"><strong>'+c.master+'</strong><small>習得</small></div></div><h2 class="section-title">語彙の学習進捗</h2><section class="card">'+['A','B','C'].map((s,i)=>{let group=W.filter(w=>w.stage===s),n=group.filter(w=>st.v[w.id]).length;return '<div class="barrow"><div class="row"><b>'+s+' '+['基礎','頻出','応用'][i]+'</b><span>'+n+'/1000</span></div>'+progress(n,1000)+'</div>'}).join('')+'</section><h2 class="section-title">実戦の記録</h2><section class="card">'+[['grammar','文法 Part 5'],['reading','読解 Part 7'],['part2','応答・文字予習']].map(([k,label])=>{let v=Object.values(st[k]),a=v.reduce((n,x)=>n+x.attempts,0),ok=v.reduce((n,x)=>n+x.correct,0);return '<div class="barrow"><div class="row"><b>'+label+'</b><span>'+ok+' / '+a+' 問正解</span></div>'+progress(ok,a||1)+'</div>'}).join('')+'</section><p class="small-note">習得は3回連続正解を目安にしています。学習記録からTOEICスコアを推定・保証するものではありません。'+(!storageOK?' 現在のブラウザでは保存できません。':'')+'</p>'}
function meaningHTML(w){let parts=w.senses||[{pos:w.pos,jp:w.jp}];return '<div class="pos-list">'+parts.map((p,i)=>(i?'<span class="pos-separator">｜</span>':'')+'<span class="pos-row">'+(p.pos?'<span class="pos-tag">'+E(posTag(p.pos))+'</span>':'')+'<span class="pos-meaning">'+E(p.jp)+'</span></span>').join('')+'</div>'}
function makeChoice(w,direction='en-ja'){let pool=W.filter(a=>a.id!==w.id&&a.jp!==w.jp&&a.word.toLowerCase()!==w.word.toLowerCase()&&!(w.jp.startsWith(a.jp)||a.jp.startsWith(w.jp)));let used=new Set([direction==='en-ja'?w.jp:w.word.toLowerCase()]);let opts=[{text:direction==='en-ja'?w.jp:w.word,w,ok:true}];for(let a of shuffle(pool)){let key=direction==='en-ja'?a.jp:a.word.toLowerCase();if(!used.has(key)){used.add(key);opts.push({text:direction==='en-ja'?a.jp:a.word,w:a,ok:false})}if(opts.length===4)break}return shuffle(opts)}
function beginVocab(pool,mode='choice',count=20,random=false){if(!pool.length)return go('words');if(mode!=='spell')mode='choice';let dir=mode==='spell'?'ja-en':setup.direction;let ordered=random?shuffle(pool):[...pool].sort(levelOrder);session={type:'vocab',mode,direction:dir,pool:setup.pool,items:ordered.slice(0,count).map(w=>({w,opts:null})),index:0,answers:[],answered:false,selected:null};go('quiz')}
function beginGrammar(pool='all'){let questions=window.GRAMMAR.map((x,i)=>({id:i,question:x[0],opts:shuffle(x.slice(1,5).map((text,j)=>({text,ok:j===x[5]}))),tag:x[6],explain:x[7]})).filter(x=>(grammarStage==='all'||GRAMMAR_LEVELS[x.id]===grammarStage)&&(pool==='all'||grammarStatus(x.id)===(pool==='master'?'known':pool==='review'?'review':'new')));if(!questions.length)return go('grammarpage');session={type:'grammar',mode:'choice',pool,items:orderGrammar(questions).slice(0,grammarCount),order:grammarOrder,index:0,answers:[],answered:false,selected:null};go('quiz')}
function beginReading(i){let r=window.READING[i];session={type:'reading',mode:'choice',items:r.questions.map((x,j)=>({id:i+'-'+j,question:x[0],opts:shuffle(x.slice(1,5).map((text,k)=>({text,ok:k===x[5]}))),tag:r.title,passage:r.passage,explain:x[6]})),index:0,answers:[],answered:false};go('quiz')}
function beginPart2(){session={type:'part2',mode:'choice',items:window.PART2.map((x,i)=>({id:i,question:x[0],opts:shuffle(x.slice(1,4).map((text,j)=>({text,ok:j===0}))),tag:'Part 2 文字予習',explain:x[4]})),index:0,answers:[],answered:false};go('quiz')}
function quiz(){let s=session;if(!s)return go('home');let it=s.items[s.index],isV=s.type==='vocab',w=it.w,mode=s.mode,ans=s.answers[s.index],dir=s.direction||'en-ja';
 if(isV&&mode==='choice'&&!it.opts)it.opts=makeChoice(w,dir);let kind=s.pool==='review'?'復習テスト':s.pool==='master'?'習得済み単語テスト':s.pool==='new'?'未学習テスト':'テスト';
 let prompt=isV?(mode==='spell'?'次の日本語に合う英単語を入力してください。':dir==='en-ja'?'次の英単語の意味を選んでください。':'次の日本語に合う英単語を選んでください。'):'次の英文の空欄に入る語を選んでください。';
 let word=isV?(dir==='en-ja'?'<b>'+E(w.word)+'</b>':meaningHTML(w)):E(it.question);
 let body='<section class="original-test"><h1 class="old-title">'+(isV?'単語テスト':'文法テスト')+'</h1><div class="original-qheader"><b>'+(mode==='spell'?'記述式・':'4択式・')+kind+'</b><span class="original-pill">問題 '+(s.index+1)+' / '+s.items.length+'</span></div>'+progress(s.index,s.items.length)+'<div class="original-question"><div class="original-muted">'+prompt+'</div><div class="original-qword '+(isV&&dir==='ja-en'?'meaning-q':!isV?'grammar-q':'')+'">'+word+'</div>'+(isV&&dir==='en-ja'?'<div class="original-muted">読み方：'+E(w.kana||'準備中')+'</div>':'')+'</div>';
 if(mode==='choice'){body+='<div class="original-options">'+it.opts.map((o,j)=>'<button class="original-choice '+(s.selected===j?'selected ':'')+(s.answered&&o.ok?'good':'')+'" data-choice="'+j+'" '+(s.answered?'disabled':'')+'>'+(isV&&dir==='en-ja'?meaningHTML(o.w):'<span class="plain-answer">'+E(o.text)+'</span>')+'</button>').join('')+'</div>'}
 else{body+='<input id="writtenAnswer" class="original-written" type="text" aria-label="英単語を入力してください" placeholder="英単語を入力してください" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" value="'+(s.answered?E(ans.typed):'')+'" '+(s.answered?'disabled':'')+'>'}
 if(s.answered){let correct=isV?w.word:it.opts.find(x=>x.ok).text;body+='<div class="original-result"><b class="'+(ans.ok?'good':'bad')+'">'+(ans.ok?'正解！':'不正解')+'</b>'+(isV?'<p><b>'+E(w.word)+'</b><br>'+meaningHTML(w)+(mode==='spell'?'<p>あなたの回答：'+E(ans.typed)+'</p>':'')+'<span class="original-muted">読み方：'+E(w.kana||'準備中')+'</span></p>'+(w.example?E(w.example)+'<br><span class="original-muted">'+E(w.exampleJP)+'</span>':''):'<p><b>正解：'+E(correct)+'</b></p><p>'+E(it.explain)+'</p>')+'</div>'}
 let disabled=!s.answered&&(mode==='spell'||s.selected===null||s.selected===undefined);
 let label=s.answered?(s.index+1>=s.items.length?'結果を見る':'次の問題へ'):'回答する';
 body+='<button id="originalSubmit" class="original-submit" data-act="'+(s.answered?'next':'submit-answer')+'" '+(disabled?'disabled':'')+'>'+label+'</button></section>';main.innerHTML=body;
}
function settingsPage(){
 const row=(id,name,desc,key)=>'<label class="audio-setting-row" for="'+id+'"><span class="audio-setting-label"><b>'+name+'</b><small>'+desc+'</small></span><input class="audio-switch" id="'+id+'" type="checkbox" role="switch" '+(AppSound.get(key)?'checked':'')+'><span class="audio-switch-ui" aria-hidden="true"></span></label>';
 main.innerHTML='<h1 class="old-title">設定</h1><section class="card audio-settings"><h2>サウンド</h2>'+row('audioBgm','BGM','学習中のバックグラウンド音楽','bgm')+row('audioSfx','効果音','選択・正解・不正解のサウンド','sfx')+'</section><section class="card bgm-track-card"><h2>BGMセレクト</h2><div class="bgm-track-list" role="radiogroup" aria-label="BGMの曲">'+BGM_TRACKS.map((t,i)=>'<label class="bgm-track-row"><input type="radio" name="bgmTrack" value="'+t.id+'" '+(AppSound.get('track')===t.id?'checked':'')+'><span class="bgm-track-index" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><span class="bgm-track-name"><b>'+t.title+'</b><small>'+t.desc+'</small></span><span class="bgm-track-indicator" aria-hidden="true"></span></label>').join('')+'</div></section><p class="audio-note">曲を選ぶと切り替わります（BGMがONの場合）。設定はこの端末に保存されます。BGMは最初の操作後に再生されます。</p><p class="audio-note">音楽提供：<a href="https://bgmer.net/" target="_blank" rel="noopener">BGMer</a>（Quiet Focusを除く）</p>';
}
function normalize(x){return x.trim().toLowerCase().normalize('NFKC').replace(/[’‘]/g,"'").replace(/\s+/g,' ')}
function spellingOK(x,w){let a=normalize(x),b=normalize(w.word);let alias={a:['an'],afterwards:['afterward'],toward:['towards'],advisor:['adviser'],cafe:['café'],resume:['résumé'],theater:['theatre'],color:['colour'],favorite:['favourite'],travelers:['travellers'],traveler:['traveller'],organize:['organise'],analyze:['analyse'],jewelry:['jewellery'],email:['e-mail'],cellphone:['cell phone']};return a===b||(alias[b]||[]).includes(a)}
function answer(ok,details={}){if(!session||session.answered)return;let s=session,it=s.items[s.index];s.answered=true;if(s.type==='vocab'||s.type==='grammar')AppSound.play(ok?'correct':'wrong');s.answers.push({ok,...details});if(s.type==='vocab'){st.modeV[s.mode][it.w.id]=ok?'known':'review';record(it.w,ok)}else{recordPractice(s.type,it.id,ok);st[s.type][it.id].last=ok;save()}quiz()}
function result(){let s=session;if(!s)return go('home');let c=s.answers.filter(x=>x.ok).length,wrong=s.items.filter((it,i)=>s.answers[i]&&!s.answers[i].ok);main.innerHTML='<h1 class="old-title">'+(s.type==='grammar'?'文法テスト':'単語テスト')+'</h1><section class="card"><h2>テスト終了</h2><p>出題数：'+s.answers.length+'問</p><p>今回の正解：'+c+'問</p><p>今回の間違い：'+wrong.length+(s.type==='vocab'?'語':'問')+'</p><button class="action" data-act="retry" '+(wrong.length?'':'disabled')+'>間違えた'+(s.type==='vocab'?'単語':'問題')+'をもう一度テスト</button><button class="action secondary" data-act="'+(s.type==='grammar'?'grammarpage':'words')+'" style="margin-top:10px">テスト画面に戻る</button></section>'}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b||b.disabled)return;if(b.hasAttribute('data-example-toggle')){const example=document.getElementById(b.getAttribute('aria-controls'));if(!example)return;const expanded=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!expanded));example.hidden=expanded;b.querySelector('span').textContent=expanded?'例文を表示':'例文を隠す';return}if(b.dataset.nav){go(b.dataset.nav);return}if(b.dataset.choice!==undefined){let j=+b.dataset.choice;if(session&&!session.answered){session.selected=j;if(session.type==='vocab'||session.type==='grammar')AppSound.play('select');document.querySelectorAll('.original-choice').forEach((x,i)=>{x.classList.toggle('selected',i===j);x.setAttribute('aria-pressed',String(i===j))});$('#originalSubmit').disabled=false}return}
let act=b.dataset.act;if(!act)return;if(act.startsWith('grammar-pool-')){beginGrammar(act.slice(13));return}if(act.startsWith('pool-')){setup.pool=act.slice(5);beginVocab(testPool(),setup.mode,setup.count,setup.pool!=='new'&&setup.order==='random');return}if(act.startsWith('format-')){setup.mode=act.slice(7);setupView();return}if(act.startsWith('stage-')){setup.stage=act.slice(-1);setup.unit='all';go('setup');return}if(act.startsWith('read-')){beginReading(+act.slice(5));return}if(act.startsWith('single-')){beginVocab([byId.get(+act.slice(7))],'card',1);return}if(act.startsWith('toggle-')){let id=act.slice(7);if(st.book[id])delete st.book[id];else st.book[id]=true;save();showWord(id);if(view==='list')renderList();return}
switch(act){
case'home':case'words':case'grammarpage':case'setup':case'settings':go(act);break;
case'daily':beginVocab(W,'choice',10);break;
case'list':list.mode='all';go('list');break;
case'saved':list={stage:'all',query:'',page:0,mode:'saved'};go('list');break;case'learned':list={stage:'all',query:'',page:0,mode:'mastered'};go('list');break;
case'showall':case'showsaved':case'showwrong':list.mode=act==='showall'?'all':act==='showsaved'?'saved':'mistakes';list.page=0;wordList();break;
case'prevpage':list.page--;renderList();window.scrollTo(0,0);break;
case'nextpage':list.page++;renderList();window.scrollTo(0,0);break;
case'begin':beginVocab(testPool(),setup.mode,setup.count,setup.order==='random');break;
case'grammar':beginGrammar();break;
case'reading':beginReading(0);break;
case'part2':beginPart2();break;
case'due':beginVocab(W.filter(w=>st.v[w.id]?.due<=now()),'choice',20,true);break;
case'mistakes':beginVocab(W.filter(w=>st.v[w.id]?.wrong&&st.v[w.id].streak<2),'choice',20,true);break;
case'quit':go(session?.type==='vocab'?'words':session?.type==='grammar'?'grammarpage':'practice');break;
case'submit-answer':if(session&&!session.answered){let s=session,it=s.items[s.index];if(s.mode==='spell'){let t=$('#writtenAnswer')?.value||'';if(!t.trim())return;answer(spellingOK(t,it.w),{typed:t})}else if(s.selected!==null&&s.selected!==undefined){answer(it.opts[s.selected].ok,{selected:s.selected})}}break;
case'next':if(!session.answered)return;if(session.index+1===session.items.length){go('result')}else{session.index++;session.answered=false;session.selected=null;quiz();window.scrollTo(0,0)}break;
case'retry':{let s=session,missed=s.items.filter((it,i)=>!s.answers[i].ok);if(!missed.length)break;if(s.type==='vocab'){setup.pool='review';beginVocab(missed.map(it=>it.w),s.mode,missed.length)}else{session={...s,pool:'review',items:(s.type==='grammar'?orderGrammar(missed,s.order):shuffle(missed)).map(it=>({...it,opts:shuffle(it.opts)})),index:0,answers:[],answered:false,selected:null};go('quiz')}break}
case'closedetail':detail.close();break;
case'license':detail.className='';dc.innerHTML='<div class="row"><b>データの出典・利用条件</b><button class="close" data-act="closedetail" aria-label="閉じる">×</button></div><p class="license">NGSL 1.2 (Browne, Culligan & Phillips)／TSL 1.2 (Browne & Culligan) の公開語彙リストを参照して選定・再構成。関連データは CC BY-SA 4.0。既存のユーザー提供データの権利は変更しません。</p><p><a href="LICENSE-DATA.txt" target="_blank">出典・利用条件の詳細</a></p>';if(!detail.open)detail.showModal();break;
}});
$('#menu').addEventListener('click',()=>{detail.className='menu-sheet';let items=[['home','ホーム','home'],['list','単語一覧','book'],['words','単語テスト','spell'],['grammarpage','文法テスト','practice'],['settings','設定','settings']];dc.innerHTML='<div class="menu-head"><strong>TOEIC 3000</strong><button class="close" data-act="closedetail" aria-label="閉じる">×</button></div><div class="navmenu">'+items.map(([v,n,i])=>'<button data-act="'+v+'" class="menu-item"><span>'+icon(i)+'</span>'+n+'</button>').join('')+'</div>';if(!detail.open)detail.showModal()});
document.addEventListener('change',e=>{if(e.target.name==='bgmTrack'&&e.target.checked){AppSound.set('track',e.target.value);return;}switch(e.target.id){case'audioBgm':AppSound.set('bgm',e.target.checked);break;case'audioSfx':AppSound.set('sfx',e.target.checked);break;case'stage':setup.stage=e.target.value;setup.unit='all';setupView();break;case'unit':setup.unit=e.target.value;break;case'format':setup.mode=e.target.value;break;case'num':setup.count=+e.target.value;break;case'grammarStage':grammarStage=e.target.value;grammarPage();break;case'grammarCount':grammarCount=+e.target.value;break;case'grammarOrder':grammarOrder=e.target.value==='ordered'?'ordered':'random';st.grammarOrder=grammarOrder;save();break;case'direction':setup.direction=e.target.value;break;case'order':setup.order=e.target.value;break;case'filterStage':list.stage=e.target.value;list.page=0;renderList();break;case'pageSelect':list.page=+e.target.value;renderList();window.scrollTo(0,0);break}});
document.addEventListener('input',e=>{if(e.target.id==='writtenAnswer'&&session&&!session.answered)$('#originalSubmit').disabled=!e.target.value.trim()});
document.addEventListener('keydown',e=>{if(e.target.id==='writtenAnswer'&&e.key==='Enter'&&!e.isComposing&&session&&!session.answered&&!$('#originalSubmit').disabled){e.preventDefault();$('#originalSubmit').click()}});

let speechEngineWarmed=false;
let speechVoice=null;
function loadEnglishVoice(){
 if(!('speechSynthesis' in window))return;
 const voices=window.speechSynthesis.getVoices();
 speechVoice=voices.find(v=>/^en-US$/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang))||null;
}
if('speechSynthesis' in window){
 loadEnglishVoice();
 window.speechSynthesis.addEventListener?.('voiceschanged',loadEnglishVoice);
}
function makeWordUtterance(word,volume=1){
 const u=new SpeechSynthesisUtterance(String(word));
 u.lang='en-US';u.rate=0.88;u.pitch=1;u.volume=volume;
 if(speechVoice)u.voice=speechVoice;
 return u;
}
function speakEnglishWord(word){
 if(!word||!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return;
 const synth=window.speechSynthesis;
 if(synth.speaking||synth.pending)synth.cancel();
 synth.resume();
 const playActual=()=>{const actual=makeWordUtterance(word,1);actual.onstart=()=>AppSound.duck(true);actual.onend=actual.onerror=()=>AppSound.duck(false);synth.speak(actual);};
 if(!speechEngineWarmed){
  speechEngineWarmed=true;
  const warmup=makeWordUtterance('uh',0);
  warmup.onend=playActual;
  warmup.onerror=()=>playActual();
  synth.speak(warmup);
 }else{
  playActual();
 }
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-speak-word]'); if(!button)return;
 e.preventDefault(); e.stopPropagation(); speakEnglishWord(button.getAttribute('data-speak-word'));
});


render();
