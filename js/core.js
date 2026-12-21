/* ---------- helpers ---------- */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const uid=()=>Math.random().toString(36).slice(2,9);
const exName=n=>String(n).replace(' (sec)','');
const fmtT=s=>Math.floor(s/60)+':'+pad(Math.floor(s%60));
const DAYS=['S','M','T','W','T','F','S'];
const vib=n=>{try{if(window.S_ON?.haptics!==false&&navigator.userActivation?.hasBeenActive!==false)navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const icon={
 today:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 train:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>',
 eat:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M17 3c-2 2-2 6 0 8v10"/></svg>',
 progress:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
 goals:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
 plus:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 play:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M8 5v14l11-7z"/></svg>',
 check:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" width="22" height="22"><path d="M5 12l5 5 9-10"/></svg>',
 x:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" width="18" height="18"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 flame:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-9.5z"/></svg>',
 muscle:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14c0-5 2-9 5-10l2 3-3 2 1 3c3-1 6 0 7 3 1 4-3 6-7 6s-5-3-5-7z"/></svg>',
 heart:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/><path d="M4 12h4l2-3 3 6 2-3h5"/></svg>',
 balance:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 4v16M5 20h14M6 8h12M6 8l-3 6a3 3 0 0 0 6 0zM18 8l-3 6a3 3 0 0 0 6 0z"/></svg>',
 leaf:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19l8-8"/></svg>',
 home:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/></svg>',
 body:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="4.5" r="2"/><path d="M5 9h14M12 9v6l-3 6M12 15l3 6"/></svg>',
 walk:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="13" cy="4" r="2"/><path d="M10 21l2-6-3-3 2-5 3 3 3 1M9 12l-3 2"/></svg>',
 chair:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3v10h10v8M7 13v8M7 9h9"/></svg>',
 bolt:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>',
 arrow:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" width="22" height="22"><path d="M15 5l-7 7 7 7"/></svg>',
 barcode:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M10 8v8M13 8v8M16 8v8"/></svg>',
 trophy:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/></svg>',
 snow:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>',
 drop:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
 cal:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
 lock:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
 gear:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
 scale:'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="4"/><path d="M9 9a4 4 0 0 1 6 0l-3 3"/></svg>'
};

/* ---------- catalogue ---------- */
const EQ_LABEL={gym:'Gym',db:'Dumbbells',none:'No equipment'};
const LIB=[
 {id:'full',eq:'db',name:'Full body strength',tag:'Strength',min:45,col:'#d6336c',ex:[['Goblet squat',3,10,16],['Push-up',3,12,0],['Dumbbell row',3,10,14],['Romanian deadlift',3,10,20],['Plank (sec)',3,40,0]]},
 {id:'upper',eq:'gym',name:'Upper body push & pull',tag:'Strength',min:40,col:'#d6336c',ex:[['Bench press',4,8,40],['Pull-up',3,6,0],['Overhead press',3,10,20],['Seated cable row',3,12,35],['Bicep curl',3,12,10]]},
 {id:'legs',eq:'gym',name:'Leg day',tag:'Strength',min:50,col:'#d6336c',ex:[['Back squat',4,6,60],['Walking lunge',3,12,12],['Leg press',3,12,90],['Calf raise',3,15,30],['Hamstring curl',3,12,25]]},
 {id:'hiit',eq:'none',name:'20-minute HIIT',tag:'Cardio',min:20,col:'#f76707',ex:[['Burpees (sec)',4,40,0],['Mountain climbers (sec)',4,40,0],['Jump squats (sec)',4,40,0],['High knees (sec)',4,40,0]]},
 {id:'core',eq:'none',name:'Core blast',tag:'Core',min:15,col:'#7048e8',ex:[['Dead bug',3,12,0],['Side plank (sec)',3,30,0],['Bicycle crunch',3,20,0],['Hollow hold (sec)',3,30,0]]},
 {id:'db',eq:'db',name:'Dumbbell total body',tag:'Strength',min:40,col:'#d6336c',ex:[['Dumbbell squat',3,12,12],['Dumbbell floor press',3,10,14],['One-arm row',3,10,14],['Reverse lunge',3,10,10],['Shoulder press',3,10,10]]},
 {id:'bw',eq:'none',name:'Bodyweight full body',tag:'Strength',min:30,col:'#d6336c',ex:[['Squat',3,15,0],['Push-up',3,10,0],['Glute bridge',3,15,0],['Table row',3,8,0],['Plank (sec)',3,40,0]]},
 {id:'dbupper',eq:'db',name:'Dumbbell upper body',tag:'Strength',min:40,col:'#d6336c',ex:[['Dumbbell floor press',4,10,14],['One-arm row',4,10,14],['Shoulder press',3,10,10],['Bicep curl',3,12,8],['Tricep dip',3,10,0]]},
 {id:'dblower',eq:'db',name:'Dumbbell lower body',tag:'Strength',min:40,col:'#d6336c',ex:[['Goblet squat',4,10,16],['Romanian deadlift',4,10,16],['Reverse lunge',3,10,10],['Glute bridge',3,15,0],['Calf raise',3,15,0]]},
 {id:'bwupper',eq:'none',name:'Bodyweight upper body',tag:'Strength',min:30,col:'#d6336c',ex:[['Push-up',4,10,0],['Table row',4,8,0],['Tricep dip',3,10,0],['Plank (sec)',3,40,0],['Side plank (sec)',2,30,0]]},
 {id:'express',eq:'none',name:'10-minute express',tag:'Quick',min:10,col:'#f76707',ex:[['Jump squats (sec)',3,30,0],['Push-up',3,10,0],['Mountain climbers (sec)',3,30,0],['Plank (sec)',2,40,0]]},
 {id:'tabata',eq:'none',name:'Tabata burner',tag:'Cardio',min:12,col:'#f76707',ex:[['Burpees (sec)',8,20,0],['High knees (sec)',8,20,0]]},
 {id:'run',eq:'none',name:'Run intervals',tag:'Cardio',min:25,col:'#f76707',ex:[['Easy jog (sec)',1,300,0],['Fast run (sec)',6,60,0],['Walk recovery (sec)',6,90,0]]},
 {id:'glutes',eq:'none',name:'Glutes & legs at home',tag:'Strength',min:30,col:'#d6336c',ex:[['Squat',4,15,0],['Glute bridge',4,15,0],['Reverse lunge',3,12,0],['Calf raise',3,20,0],['Side plank (sec)',2,30,0]]},
 {id:'arms',eq:'gym',name:'Arms & shoulders',tag:'Strength',min:35,col:'#d6336c',ex:[['Overhead press',3,10,20],['Lateral raise',3,12,6],['Bicep curl',3,12,10],['Tricep dip',3,10,0],['Face pull',3,15,15]]},
 {id:'yoga',eq:'none',name:'Yoga for recovery',tag:'Recovery',min:20,col:'#2f8a4c',ex:[['Downward dog (sec)',3,40,0],["Child's pose (sec)",2,60,0],['Cat-cow',2,10,0],['Hip 90/90',2,8,0],['Thoracic rotation',2,10,0]]},
 {id:'mob',eq:'none',name:'Mobility flow',tag:'Recovery',min:15,col:'#2f8a4c',ex:[['Cat-cow',2,10,0],["World's greatest stretch",2,6,0],['Hip 90/90',2,8,0],['Thoracic rotation',2,10,0]]}
];
const FOODS=[
 ['Oats, 1 cup cooked',158,6,27,3],['Greek yogurt, 170g',100,17,6,0],['Banana',105,1,27,0],['Apple',95,0,25,0],['Blueberries, 1 cup',84,1,21,0],
 ['Egg, large',72,6,0,5],['Scrambled eggs, 2',182,12,2,14],['Wholegrain toast, slice',80,4,14,1],['Peanut butter, 1 tbsp',94,4,3,8],['Avocado, half',120,1,6,11],
 ['Chicken breast, 150g',248,46,0,5],['Salmon fillet, 150g',310,34,0,19],['Lean beef mince, 150g',300,32,0,18],['Tofu, 150g',120,13,3,7],['Tuna, can',120,26,0,1],
 ['Brown rice, 1 cup',216,5,45,2],['Pasta, 1 cup cooked',220,8,43,1],['Sweet potato, medium',112,2,26,0],['Potatoes, 200g',160,4,36,0],['Quinoa, 1 cup',222,8,39,4],
 ['Mixed salad',40,2,7,0],['Broccoli, 1 cup',55,4,11,1],['Roast vegetables, 1 cup',120,3,18,5],['Lentil soup, bowl',230,14,34,4],['Chickpeas, 1 cup',269,15,45,4],
 ['Protein shake',130,25,4,2],['Protein bar',200,20,22,7],['Almonds, 30g',170,6,6,15],['Hummus, 2 tbsp',70,2,4,5],['Dark chocolate, 2 squares',110,1,8,8],
 ['Milk, glass',122,8,12,5],['Oat milk latte',130,3,17,5],['Orange juice, glass',112,2,26,0],['Pizza slice',285,12,36,10],['Burger',540,30,40,28],
 ['Chicken wrap',420,30,40,14],['Sushi, 8 pieces',350,14,60,5],['Burrito bowl',650,35,75,20],['Cottage cheese, 1 cup',206,28,8,9],['Rice cakes, 2',70,2,15,0]
];
// Meal plans are built from the sourced food list in foods.js (USDA values), then scaled to the person's target.
const PLANS=[
 {id:'bal',name:'Balanced',col:'#ff5a36',meals:{Breakfast:['Porridge oats, cooked with water, 1 bowl','Blueberries, 1 cup','Greek yogurt, plain, 0%, 170g'],Lunch:['Wholemeal pitta, 1 large','Chicken breast, cooked, 150g','Hummus, 2 tbsp','Romaine lettuce, 2 cups'],Dinner:['Salmon fillet, cooked, 150g','Sweet potato, baked, medium','Broccoli, cooked, 1 cup'],Snacks:['Apple, medium','Almonds, 30g']}},
 {id:'hp',name:'High protein',col:'#8a4fff',meals:{Breakfast:['Eggs, scrambled, 2','Wholemeal bread, 1 slice','Greek yogurt, plain, 0%, 170g'],Lunch:['Chicken breast, cooked, 150g','Brown rice, cooked, 1 cup','Romaine lettuce, 2 cups'],Dinner:['Lean beef mince, cooked, 150g','Potatoes, boiled, 200g','Broccoli, cooked, 1 cup'],Snacks:['Cottage cheese, 1 cup','Banana, medium']}},
 {id:'pb',name:'Plant-based',col:'#2f8a4c',meals:{Breakfast:['Porridge oats, cooked with water, 1 bowl','Peanut butter, 1 tbsp','Banana, medium'],Lunch:['Lentils, cooked, 1 cup','Wholemeal bread, 1 slice','Tomato, medium'],Dinner:['Tofu, firm, 150g','Quinoa, cooked, 1 cup','Mixed vegetables, frozen, cooked, 1 cup'],Snacks:['Hummus, 2 tbsp','Carrot, medium','Almonds, 30g']}}
];
const FOODIX=new Map(FOODDB.map(r=>[r[0],r]));
// A food from the sourced list as a log entry shape.
function PF(name){const r=FOODIX.get(name)||FOODS.find(f=>f[0]===name);return r?{name:r[0],kcal:r[1],p:r[2],c:r[3],f:r[4]}:{name,kcal:0,p:0,c:0,f:0}}
const MEALS=['Breakfast','Lunch','Dinner','Snacks'];

/* ---------- state ---------- */
const KEY='pulse.v1';
const fresh=()=>({v:2,started:dkey(),settings:{name:'',kcal:2100,protein:140,weekly:4,targetWeight:75,unit:'kg'},custom:[],sessions:[],food:[],weights:[],best:0,demo:false});
// Fresh data that keeps the person's display settings. keepSetup also keeps their choice to skip setup (used by Start fresh).
function freshKeep(o,keepSetup){const n=fresh(),g=o?.settings||{};['name','unit','theme','accent','sound','haptics'].forEach(k=>{if(g[k]!==undefined)n.settings[k]=g[k]});if(keepSetup){['obSkipped','planPromptOff'].forEach(k=>{if(o[k])n[k]=o[k]})}return n}
let S;
function syncToggles(){window.S_ON={haptics:S.settings.haptics!==false}}
// All Pulse apps share one web address, so they share the phone's storage allowance. If saving fails, say so once
// rather than losing changes without a word.
let saveWarned=false;
function save(){syncToggles();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(!saveWarned&&typeof toast==='function'){saveWarned=true;toast("Your phone couldn't save that. Free up some space, then save a backup.")}}famPublish()}
// Share which days you trained (yes/no only) and this week's count with the other Pulse apps on this phone. Sample data is never shared.
function famPublish(){if(typeof FAM==='undefined'||!S)return;try{if(S.demo){FAM.forget('pulse');return}
  const k=dkey(),cut=FAM.addDays(k,-120),days={};let from=S.started||k;
  S.sessions.forEach(s=>{if(!s.date)return;if(s.date<from)from=s.date;if(s.date>=cut)days[s.date]={trained:1}});
  const ws=dkey(weekStart()),n=S.sessions.filter(s=>s.date>=ws&&s.date<=k).length,goal=S.settings.weekly||0;
  FAM.publish('pulse',{line:days[k]?'Workout done today ✓':goal?`${n} of ${goal} workouts this week`:`${n} workout${n===1?'':'s'} this week`,from,days})}catch(e){}}
function seedDemo(){
  S.demo=true;const t=new Date();S.started=dkey(addDays(t,-28));
  for(let i=27;i>=1;i--){
    const d=dkey(addDays(t,-i));
    if([1,3,5].includes(addDays(t,-i).getDay())||(i<6&&i%2===0)){
      const w=LIB[(i*7)%LIB.length];S.sessions.push({id:uid(),date:d,name:w.name,tid:w.id,dur:w.min*60-120+i*13,sets:w.ex.reduce((a,e)=>a+e[1],0),vol:w.ex.reduce((a,e)=>a+e[1]*e[2]*e[3],0),ex:w.ex.map(e=>({n:e[0],sets:[...Array(e[1])].map(()=>({r:e[2],kg:Math.max(0,e[3]-(i>14&&e[3]?2:0))}))}))});newPRs(S.sessions.at(-1).ex,d);
    }
    if(i<20){const p=PLANS[i%3];for(const m of MEALS)p.meals[m].forEach((n,j)=>{if((i+j)%5===0)return;S.food.push({id:uid(),date:d,meal:m,...PF(n)})})}
    if(i%3===0)S.weights.push({date:d,kg:+(79.6-(27-i)*0.09+Math.sin(i)*0.3).toFixed(1)});
  }
  const today=dkey();[...PLANS[0].meals.Breakfast.map(n=>[n,'Breakfast']),...PLANS[1].meals.Lunch.map(n=>[n,'Lunch'])].forEach(([n,m])=>S.food.push({id:uid(),date:today,meal:m,...PF(n)}));
  S.best=streakInfo().cur;save();
}

/* ---------- derived ---------- */
const dayFood=k=>S.food.filter(f=>f.date===k);
const sum=(a,p)=>a.reduce((s,x)=>s+(+x[p]||0),0);
// Food only keeps a streak alive if it was logged on that day (entries without `at` predate this check and count).
const active=k=>S.sessions.some(s=>s.date===k)||S.food.some(f=>f.date===k&&(!f.at||f.at===k))||(S.water?.[k]>0)||(S.habitLog?.[k]?.length>0);
// Days on or after the plan start with no workout planned are rest days. They never break a streak.
const restDay=k=>!!(S.plan&&S.plan.start&&k>=S.plan.start&&!S.plan.days[(parseKey(k).getDay()+6)%7]);
function streakInfo(){return PL.streak({active,rest:restDay,today:new Date()})}
// When tracking began: the plan start, else first use. Recaps only cover full weeks from here.
function trackStart(){return S.plan?.start||S.started||dkey()}
function weekStart(d=new Date()){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());const off=(x.getDay()+6)%7;return addDays(x,-off)}
const allWorkouts=()=>[...S.custom,...LIB];
// Finds a workout by id, including generated short versions (id 'short-<base>').
function getW(id){if(!id)return null;if(id.startsWith('short-')){const b=allWorkouts().find(w=>w.id===id.slice(6));return b?PL.shortVersion(b):null}return allWorkouts().find(w=>w.id===id)||null}

