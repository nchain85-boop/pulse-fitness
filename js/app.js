/* ---------- load saved data ---------- */
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
if(!S||!S.settings){S=fresh();seedDemo()}
/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-editwk],[data-delwk],[data-delhabit],[data-units],[data-hist],[data-showcard],[data-move],[data-offi],[data-servg],[data-tog],[data-thm],[data-accent],[data-water],[data-habit],[data-pickhabit],[data-portion],[data-ftab],[data-fi],[data-star],[data-smeal],[data-delmeal],[data-copy],[data-savemeal],[data-guide],[data-swap],[data-tset],[data-tmode],[data-share],[data-feel],[data-act],[data-start],[data-filter],[data-day],[data-add],[data-del],[data-plan],[data-range],[data-meal],[data-food],[data-tick],#clearDemo');
  if(!t)return;const d=t.dataset;
  if(t.id==='clearDemo'){ask('This removes the sample data so you can start tracking your own.',()=>{S=freshKeep(S,true);save();applyTheme();toast('Fresh start. Let\u2019s go!');render()},'Start fresh');return}
  if(d.showcard){const h=S.todayHidden=S.todayHidden||['quick'],i=h.indexOf(d.showcard);if(i<0)h.push(d.showcard);else h.splice(i,1);save();t.classList.toggle('on',i>=0);vib(6);render();return}
  if(d.move){const o=todayOrder(),i=o.indexOf(d.move),j=i+ +d.dir;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];S.todayOrder=o;save();customSheet();render();return}
  if(d.offi!==undefined){servingSheet(offHits[+d.offi]);return}
  if(d.servg){$('#servG').value=d.servg;servCalc();return}
  if(d.tog){S.settings[d.tog]=S.settings[d.tog]===false;save();t.classList.toggle('on',S.settings[d.tog]!==false);t.setAttribute('aria-pressed',S.settings[d.tog]!==false);if(d.tog==='sound')beep(880,.08);else vib(30);return}
  if(d.hist!==undefined){sesSheet(+d.hist);return}
  if(d.units){S.settings.unit=d.units;save();vib(6);toast(d.units==='lb'?'Using lb, ft and fl oz':'Using kg, cm and litres');render();return}
  if(d.thm){S.settings.theme=d.thm;save();applyTheme();vib(6);rGoals();return}
  if(d.accent){S.settings.accent=d.accent;save();applyTheme();vib(10);rGoals();return}
  if(d.water){ensureWH();const k=dkey(),v=+d.water;S.water[k]=Math.max(0,(S.water[k]||0)+v);save();vib(v>0?12:6);const before=S.water[k]-v;if(v>0)beep(1200,.05);render();if(v>0){const g=$('#v-today .wglass');if(g){g.classList.add('splash');const [gx,gy]=centerOf(g);setTimeout(()=>burst(gx,gy-10,{n:10,speed:2.5,cols:['#4dabf7','#a5d8ff','#d0ebff'],up:2,g:.18,r:2.2}),380)}}if(v>0&&before<S.settings.water&&S.water[k]>=S.settings.water){toast('Water goal reached!')}return}
  if(d.habit){ensureWH();const k=dkey(),a=S.habitLog[k]=S.habitLog[k]||[],i=a.indexOf(d.habit);if(i<0){a.push(d.habit);vib(12)}else a.splice(i,1);save();if(i<0&&S.habits.every(h=>a.includes(h))){confetti();toast('All habits done today!')}render();return}
  if(d.pickhabit){const i=S.habits.indexOf(d.pickhabit);if(i<0)S.habits.push(d.pickhabit);else S.habits.splice(i,1);save();t.classList.toggle('on',i<0);vib(6);render();return}
  if(d.portion){portion=+d.portion;$$('#sheet [data-portion]').forEach(b=>b.classList.toggle('on',b===t));listFoods();return}
  if(d.ftab){fTab=d.ftab;const q=$('#fSearch');if(q)q.value='';listFoods('');return}
  if(d.fi){addFood({...shown[+d.fi]});t.animate?.([{transform:'scale(.95)'},{transform:'none'}],{duration:250});return}
  if(d.star){const o=shown[+d.star],i=S.favs.findIndex(x=>x.name===o.name);if(i<0){S.favs.unshift({name:o.name,kcal:o.kcal,p:o.p,c:o.c,f:o.f||0});toast('Added to favourites')}else S.favs.splice(i,1);save();vib(6);listFoods();return}
  if(d.smeal){const m=S.savedMeals[+d.smeal];const k=portion,n0=S.food.length;m.items.forEach(x=>addFood({...x},true));const added=S.food.slice(n0);if(k!==1){added.forEach(f=>{f.kcal=Math.round(f.kcal*k);f.p=Math.round(f.p*k);f.c=Math.round(f.c*k);f.f=Math.round((f.f||0)*k)});save();render()}const ids=new Set(added.map(f=>f.id));toast(`Added ${m.name}`,()=>{S.food=S.food.filter(x=>!ids.has(x.id));save();render()});return}
  if(d.delmeal){S.savedMeals.splice(+d.delmeal,1);save();listFoods();return}
  if(d.editwk){buildSheet(d.editwk);return}
  if(d.delwk){const i=S.custom.findIndex(w=>w.id===d.delwk);if(i<0)return;const w=S.custom[i];ask(`Delete ${w.name}? Your past sessions of it stay in your history.`,()=>{S.custom.splice(i,1);save();toast('Workout deleted',()=>{S.custom.splice(i,0,w);save();render()});render()},'Delete');return}
  if(d.delhabit){const id=d.delhabit;S.custHabits=S.custHabits.filter(h=>h[0]!==id);S.habits=S.habits.filter(h=>h!==id);save();habitSheet();render();return}
  if(d.copy!==undefined){copyFrom(eatDay,d.copy||null);return}
  if(d.savemeal){const items=dayFood(eatDay).filter(x=>x.meal===d.savemeal);openSheet(`<h2>Save ${d.savemeal.toLowerCase()}</h2><p class="muted" style="margin-top:0">${esc(items.map(x=>x.name).join(', '))}</p><label class="f">Name<input id="smName" value="My ${d.savemeal.toLowerCase()}"></label><button class="btn wide" data-act="doSaveMeal" data-m="${d.savemeal}">Save meal</button>`);return}
  if(d.guide){guideSheet(d.guide,d.slot!==undefined&&live?+d.slot:null);return}
  if(d.swap){swapEx(+d.swap,d.n);return}
  if(d.tset){const [i,j]=d.tset.split('.');timedSet(+i,+j);return}
  if(d.tmode){tmMode=d.tmode;tmCfg={...TPRE[tmMode]};timerSetup();return}
  if(d.share==='streak'&&t.id==='flame'){const n=Date.now();flameTaps=(n-flameT<1500)?flameTaps+1:1;flameT=n;burst(...centerOf(t),{n:8,speed:3,cols:['#ffd43b','#ff8a3d','#fff']});if(flameTaps>=5){flameTaps=0;closeSheet();fireworks(6);toast('🎆 You found the fireworks!');return}clearTimeout(flameTO);flameTO=setTimeout(()=>{if(flameTaps<5){const st=streakInfo();shareSheet('streak',{cur:st.cur,best:S.best})}},450);return}
  if(d.share){vib(8);if(d.share==='workout')shareSheet('workout',S.sessions.at(-1));else if(d.share==='streak'){const st=streakInfo();shareSheet('streak',{cur:st.cur,best:S.best})}else shareSheet('week',recap(parseKey(d.ws)));return}
  if(d.feel!==undefined){adjustPlan(+d.feel);return}
  if(d.start){vib(10);startWorkout(d.start);return}
  if(d.filter){$('#v-train').dataset.f=d.filter;rTrain();return}
  if(d.day){eatDay=d.day;rEat();return}
  if(d.add){foodSheet(d.add);return}
  if(d.del){delFood(d.del);return}
  if(d.range){chartRange=+d.range;rProgress();return}
  if(d.meal){addMeal=d.meal;$$('#sheet [data-meal]').forEach(b=>{b.classList.toggle('on',b===t);b.setAttribute('aria-pressed',b===t)});return}
  if(d.food){const f=FOODS[+d.food];addFood({name:f[0],kcal:f[1],p:f[2],c:f[3],f:f[4]});t.animate?.([{transform:'scale(.95)',background:'var(--hot)'},{transform:'none'}],{duration:300});return}
  if(d.plan){const day=d.pday||eatDay,n=dayFood(day).length,p=PLANS.find(x=>x.id===d.plan);if(n)ask(`This replaces the ${n} item${n>1?'s':''} already logged for this day with the ${p.name.toLowerCase()} plan.`,()=>applyPlan(d.plan,day),'Replace');else applyPlan(d.plan,day);return}
  if(d.tick){const [i,j]=d.tick.split('.'),st=live.sets[i][j];st.done=!st.done;t.classList.toggle('on',st.done);vib(st.done?[8,20,14]:6);sprog();if(st.done){const now=Date.now();live.combo=(now-(live.lastTick||0)<240000)?(live.combo||0)+1:0;live.lastTick=now;const [cx,cy]=centerOf(t);burst(cx,cy,{n:14+Math.min(live.combo,8)*2,speed:4+Math.min(live.combo,6)*.4,cols:['#6fd38f','#2f8a4c',...fxCols().slice(0,2)]});pop(live.combo);if(live.combo>=2){const c=document.createElement('div');c.className='combo';c.textContent=`${live.combo+1}× streak`;t.closest('.set').appendChild(c);setTimeout(()=>c.remove(),900)}}else live.combo=0;saveLive();if(st.done){const w=allWorkouts().find(x=>x.id===live.id);startRest(w.tag==='Cardio'?20:w.tag==='Strength'?75:30);revealNext()}return}
  switch(d.act){
    case 'onboard':openOb();break;
    case 'recap':recapSheet();break;
    case 'history':histSheet();break;
    case 'histDate':{const x=S.sessions[histI],v=$('#hDate').value;if(!x||!/^\d{4}-\d{2}-\d{2}$/.test(v)||v>dkey()){toast('Pick a date up to today');break}x.date=v;rebuildPRs();save();vib(8);toast('Date changed');render();histSheet();break}
    case 'histDel':{const i=histI,x=S.sessions[i];if(!x)break;ask(`Delete ${x.name} from ${parseKey(x.date).toLocaleDateString(undefined,{day:'numeric',month:'short'})}? Your streaks and records will be recalculated.`,()=>{S.sessions.splice(i,1);rebuildPRs();save();render();toast('Workout deleted',()=>{S.sessions.splice(i,0,x);rebuildPRs();save();render()})},'Delete');break}
    case 'timer':timerSetup();break;
    case 'habits':habitSheet();break;
    case 'addHabit':{const n=$('#hNew').value.trim().slice(0,40);if(!n)break;const id='h'+uid();S.custHabits.push([id,n,'⭐']);S.habits.push(id);save();habitSheet();render();break}
    case 'doSaveMeal':{const items=dayFood(eatDay).filter(x=>x.meal===d.m).map(({name,kcal,p,c,f})=>({name,kcal,p,c,f}));const n=$('#smName').value.trim()||'My meal';S.savedMeals.unshift({id:uid(),name:n.slice(0,40),items});save();closeSheet();toast(`Saved "${n}". Find it under Meals when adding food.`);break}
    case 'lib':libSheet();break;
    case 'tmStart':tmTotal();if(tmCfg.work<5||tmCfg.rounds<1){toast('Set a work time and rounds');break}runTimer(tmMode==='emom'?emomPhases(tmCfg):intervalPhases(tmCfg),tmMode==='emom'?'EMOM':tmMode==='tabata'?'Tabata':'Intervals');break;
    case 'tmClose':closeTimer();break;
    case 'tmSkip':if(TM&&!TM.paused){TM.end=performance.now()}break;
    case 'tmPause':if(TM){if(TM.paused){TM.end=performance.now()+TM.left*1000;TM.paused=false;$('#tmPauseB').textContent='Pause'}else{TM.left=Math.max(0,(TM.end-performance.now())/1000);TM.paused=true;$('#tmPauseB').textContent='Resume'}}break;
    case 'copyTxt':navigator.clipboard?.writeText(shareText).then(()=>toast('Caption copied'),()=>toast('Copy is blocked here'));break;
    case 'copyImg':copyImg();break;
    case 'nativeShare':nativeShare();break;
    case 'trimKcal':S.settings.kcal=Math.max(1200,S.settings.kcal-100);save();closeSheet();toast(`New target: ${S.settings.kcal} kcal`);render();break;
    case 'food':foodSheet();break;
    case 'train':go('train');break;
    case 'weight':weightSheet();break;
    case 'build':buildSheet();break;
    case 'close':closeSheet();break;
    case 'quit':ask('Leave this workout? Sets you ticked will not be saved.',closeSession,'Leave');break;
    case 'finish':finishWorkout();break;
    case 'customFood':{const n=$('#cName').value.trim(),k=+$('#cK').value;if(!n||!k){toast('Add a name and calories');break}addFood({name:n,kcal:k,p:+$('#cP').value||0,c:+$('#cC').value||0,f:0});$('#cName').value=$('#cK').value=$('#cP').value=$('#cC').value='';break}
    case 'saveBuild':{const n=$('#bName').value.trim();const ex=$('#bEx').value.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const m=l.match(/^(.*?)\s+(\d+)\s*x\s*(\d+)(?:\s+(\d+(?:\.\d+)?))?\s*$/i);return m?[m[1],+m[2],+m[3],+(fromW(m[4]||0)||0)]:[l,3,10,0]});
      if(!n||!ex.length){toast('Add a name and at least one exercise');break}
      const w={id:d.id||'c'+uid(),name:n,tag:$('#bTag').value,min:+$('#bMin').value||30,col:'#1d1613',ex},oi=S.custom.findIndex(x=>x.id===w.id);if(oi>=0)S.custom[oi]=w;else S.custom.unshift(w);save();closeSheet();toast(oi>=0?'Workout updated':'Workout saved');rTrain();break}
    case 'saveGoals':{const G=S.settings;G.name=$('#gName').value.trim().slice(0,30);G.kcal=Math.max(1200,+$('#gKcal').value||G.kcal);G.protein=Math.max(10,+$('#gProt').value||G.protein);G.weekly=Math.min(14,Math.max(1,+$('#gWeek').value||G.weekly));{const tv=$('#gWt').value;if(+tv!==+toW(G.targetWeight,.1))G.targetWeight=fromW(tv)||G.targetWeight}{const wv=+$('#gWater').value,shown=IMP()?Math.round(G.water/29.5735):G.water;if(wv!==shown)G.water=Math.min(6000,Math.max(500,Math.round(IMP()?wv*29.5735:wv)||G.water))}save();vib(10);toast('Targets saved');render();break}
    case 'logWeight':if(logWeight($('#wIn').value))$('#wIn').value='';break;
    case 'logWeightSheet':if(logWeight($('#wSheet').value))closeSheet();break;
    case 'saveFile':saveBackupFile();break;
    case 'install':doInstall();break;
    case 'customToday':customSheet();break;
    case 'planOff':S.planPromptOff=true;save();toast('You can build a plan any time from Goals');render();break;
    case 'scan':openScanner();break;
    case 'scanClose':stopScanner();break;
    case 'scanLookup':lookupCode($('#scanCode').value);break;
    case 'addServ':{const g=+$('#servG').value||0;if(g<=0){toast('Enter an amount in grams');break}const k=g/100,o=servO;closeSheet();addFood({name:`${o.name} (${g} g)`,kcal:Math.round(o.kcal*k),p:Math.round(o.p*k),c:Math.round(o.c*k),f:Math.round(o.f*k)},true);break}
    case 'nagLater':S.backupNag=dkey(weekStart());save();render();break;
    case 'export':{const txt=JSON.stringify(S);(navigator.clipboard?.writeText(txt)||Promise.reject()).then(()=>{S.lastBackup=dkey();save();toast('Backup copied. Paste it somewhere safe.')},()=>openSheet(`<h2>Your backup</h2><p class="muted">Select all and copy this text.</p><textarea readonly>${esc(txt)}</textarea><button class="btn wide" data-act="close" style="margin-top:10px">Done</button>`));break}
    case 'import':openSheet(`<h2>Restore backup</h2><textarea id="impT" placeholder="Paste your backup text here"></textarea><button class="btn wide" style="margin-top:10px" data-act="doImport">Restore</button>`);break;
    case 'doImport':{restoreText($('#impT').value);break}
    case 'reset':ask('This deletes every workout, meal and weigh-in stored on this phone. Your display settings stay.',()=>{S=freshKeep(S);save();applyTheme();toast('All data erased');render()});break;
  }
});
document.addEventListener('input',e=>{if(e.target.id==='fSearch')listFoods(e.target.value);if(e.target.id==='exSearch')listEx(e.target.value);if(['tW','tR','tN'].includes(e.target.id))tmTotal();if(e.target.id==='servG')servCalc();});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('#sheet').classList.contains('on'))closeSheet();else if($('#tmr').classList.contains('on')){if($('#tmr').dataset.k==='scan')stopScanner();else closeTimer()}else if($('#ob').classList.contains('on')){if(S.profile)closeOb();else{S.obSkipped=true;save();closeOb();render()}}else if(live)ask('Leave this workout? Sets you ticked will not be saved.',closeSession,'Leave')});

/* ---------- personal plan ---------- */
const GOALS=[{id:'lose',t:'Lose fat',s:'Burn fat and keep muscle',i:'flame'},{id:'muscle',t:'Build muscle',s:'Get stronger and add size',i:'muscle'},{id:'fit',t:'Get fitter',s:'More energy and stamina',i:'heart'},{id:'keep',t:'Stay healthy',s:'Keep a steady routine',i:'balance'}];
const ACTS=[{id:1.2,t:'Mostly sitting',s:'Desk job, little walking',i:'chair'},{id:1.375,t:'Lightly active',s:'Some walking most days',i:'walk'},{id:1.55,t:'Active',s:'On your feet a lot',i:'body'},{id:1.725,t:'Very active',s:'Physical job or sport',i:'bolt'}];
const EQUIP=[{id:'gym',t:'Full gym',s:'Barbells, machines, cables',i:'train'},{id:'db',t:'Dumbbells at home',s:'A pair of adjustable dumbbells',i:'home'},{id:'bw',t:'No equipment',s:'Bodyweight only, anywhere',i:'body'}];
const DIETS=[{id:'bal',t:'Balanced',s:'A bit of everything',i:'balance'},{id:'hp',t:'High protein',s:'More meat, fish, eggs, dairy',i:'muscle'},{id:'pb',t:'Plant-based',s:'No meat or fish',i:'leaf'}];
const SPREAD={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};
const WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
function calcTargets(a){
  const w=+a.weight,h=+a.height,age=+a.age,sx=a.sex==='m'?5:a.sex==='f'?-161:-78;
  const tdee=(10*w+6.25*h-5*age+sx)*(+a.act);
  const kcal=Math.max(1200,Math.round(tdee*({lose:.8,muscle:1.1}[a.goal]||1)/50)*50);
  const protein=Math.round(w*({lose:2,muscle:1.8}[a.goal]||1.6)/5)*5;
  const tw=Math.round(w*({lose:.93,muscle:1.03}[a.goal]||1)*2)/2;
  return {kcal,protein,tw,tdee:Math.round(tdee)};
}
function buildWeek(a){
  const n=+a.days;let types={2:'SS',3:'SCS',4:'SSCS',5:'SSCSM',6:'SSCSKM'}[n].split('');
  if(a.goal==='lose'&&n>=5)types[1]='C';
  if(a.goal==='muscle'&&n>=4)types=types.map(t=>t==='C'?'S':t);
  if(a.goal==='fit'&&n>=3)types[types.length-1]=n>=5?'C':types[types.length-1];
  const rot=a.equip==='gym'?(n>=4?['upper','legs','full']:['full']):a.equip==='db'?['db','bw']:['bw'];
  let si=0;const days=Array(7).fill(null);
  SPREAD[n].forEach((d,i)=>{const t=types[i];days[d]=t==='S'?rot[si++%rot.length]:t==='C'?'hiit':t==='K'?'core':'mob'});
  return days;
}
function planFor(d){if(!S.plan)return null;const id=S.plan.days[(d.getDay()+6)%7];return id?allWorkouts().find(w=>w.id===id)||null:null}
function weekRows(days=S.plan.days,animDelay=false){const td=(new Date().getDay()+6)%7;return `<div class="week">${days.map((id,i)=>{const w=id&&allWorkouts().find(x=>x.id===id);return `<div class="wrow ${w?'':'off'} ${i===td&&!animDelay?'today':''}" style="animation-delay:${animDelay?i*.07:0}s"><span class="d">${WD[i]}</span>${w?`<div class="sw"><i style="background:${w.col}"></i><div><b>${esc(w.name)}</b><br><small class="muted">${w.min} min</small></div></div>`:'<b>Rest</b>'}</div>`}).join('')}</div>`}
function planBase(p){return MEALS.reduce((s,m)=>s+p.meals[m].reduce((a,i)=>a+FOODS[i][1],0),0)}
function applyPlan(id,day){
  const p=PLANS.find(x=>x.id===id),k=Math.min(1.8,Math.max(.6,S.settings.kcal/planBase(p))),r=v=>Math.round(v*k);
  const tag=Math.abs(k-1)<.08?'':` ×${k.toFixed(1)}`;
  const old=S.food;S.food=S.food.filter(x=>x.date!==day);
  for(const m of MEALS)for(const i of p.meals[m]){const f=FOODS[i];S.food.push({id:uid(),date:day,at:dkey(),meal:m,name:f[0]+tag,kcal:r(f[1]),p:r(f[2]),c:r(f[3]),f:r(f[4])})}
  save();vib(15);toast(`${p.name} plan added`,()=>{S.food=old;save();render()});render();window.scrollTo({top:0,behavior:'smooth'});
}
/* onboarding flow */
const ob={step:0,dir:1,a:{goal:'',sex:'',age:'',height:'',weight:'',act:'',days:3,equip:'',diet:''}};
const OBN=7;
function openOb(){if(S.profile)Object.assign(ob.a,S.profile);ob.step=S.profile?1:0;ob.dir=1;$('#ob').classList.add('on');document.body.style.overflow='hidden';rOb()}
function closeOb(){$('#ob').classList.remove('on');document.body.style.overflow=''}
function optList(list,key){return `<div class="opts">${list.map(o=>`<button class="opt ${String(ob.a[key])===String(o.id)?'on':''}" data-obpick="${key}" data-v="${o.id}"><span class="oi">${icon[o.i]}</span><span><b>${o.t}</b><span>${o.s}</span></span></button>`).join('')}</div>`}
function obValid(){const a=ob.a;return [true,!!a.goal,a.sex&&+a.age>=13&&+a.age<=100&&+a.height>=120&&+a.height<=230&&+a.weight>=30&&+a.weight<=300,!!a.act,true,!!a.equip,!!a.diet][ob.step]}
function rOb(){
  const a=ob.a,st=ob.step,w=$('#obw');
  if(st===0){w.innerHTML=`<div class="hello step"><div class="logo">${icon.flame}</div><h2>Your plan in under a minute.</h2><p class="lead" style="margin:0">Answer 6 quick questions. Pulse works out your calories and protein and builds a weekly workout and meal plan around you.</p>
    <ul class="ticks"><li>${icon.check}Free, no account, no ads</li><li>${icon.check}Workouts for gym, home or no equipment</li><li>${icon.check}Meals scaled to your targets</li></ul></div>
    <div class="foot"><button class="btn wide" data-obnext>Build my plan</button><button class="link" data-obskip>Look around first</button></div>`;return}
  if(st===OBN){
    w.innerHTML=`<div class="building"><div class="spin"></div><h2 style="font-size:26px">Building your plan…</h2><p class="muted" id="bmsg">Working out your calories</p></div>`;
    const msgs=['Matching workouts to your equipment','Scaling meals to your targets'];let i=0;const iv=setInterval(()=>{const m=$('#bmsg');if(m&&msgs[i])m.textContent=msgs[i++]},550);
    setTimeout(()=>{clearInterval(iv);ob.step=OBN+1;rOb()},1700);return;
  }
  if(st===OBN+1){
    const t=calcTargets(a),days=buildWeek(a),dp=DIETS.find(d=>d.id===a.diet);
    ob.result={t,days};
    w.innerHTML=`<div class="step res"><h2>Here's your plan${S.settings.name?', '+esc(S.settings.name):''}.</h2><p class="lead">${esc(GOALS.find(g=>g.id===a.goal).t)}, ${a.days} sessions a week. You can change anything later in Goals.</p>
     <div class="big"><div><b data-count="${t.kcal}">0</b><span>calories a day</span></div><div style="animation-delay:.08s"><b data-count="${t.protein}">0</b><span>grams of protein</span></div><div style="animation-delay:.16s"><b data-count="${a.days}">0</b><span>workouts a week</span></div><div style="animation-delay:.24s"><b>${toW(t.tw,1)}</b><span>goal weight, ${wU()}</span></div></div>
     <h3 style="font-size:20px;margin:6px 0 10px">Your week</h3>${weekRows(days,true)}
     <div class="card" style="margin-top:14px"><b style="font:700 18px Outfit">${esc(dp.t)} meal plan</b><p class="muted" style="margin:4px 0 0">Each day's meals are scaled to ${t.kcal.toLocaleString()} kcal. Fill a day's log in one tap from Today or Eat.</p></div>
     <p class="muted" style="font-size:13px">Targets use the Mifflin-St Jeor formula and are a starting point, not medical advice. Adjust after two weeks based on your weight trend.</p></div>
     <div class="foot"><button class="btn wide" data-obdone>Start my plan</button></div>`;
    animate(w);return;
  }
  const head=`<div class="topb"><button class="back" data-obback aria-label="${S.profile&&st<=1?'Close':'Back'}">${icon.arrow}</button><div class="bar"><i style="width:${(st/(OBN))*100}%"></i></div><span class="muted">${st}/${OBN-1}</span></div>`;
  let body='';
  if(st===1)body=`<h2>What's your main goal?</h2><p class="lead">This sets your calories and the kind of training.</p>${optList(GOALS,'goal')}`;
  if(st===2)body=`<h2>About you</h2><p class="lead">Used only on this phone to work out your daily energy needs.</p>
    <label class="f">Sex<div class="chips" style="padding:0">${[['m','Male'],['f','Female'],['x','Prefer not to say']].map(([v,l])=>`<button class="chip ${a.sex===v?'on':''}" data-obpick="sex" data-v="${v}">${l}</button>`).join('')}</div></label>
    <div class="seg" role="group" aria-label="Units" style="width:100%;display:grid;grid-template-columns:1fr 1fr;margin:4px 0 10px">${[['kg','cm and kg'],['lb','ft and lb']].map(([k,l])=>`<button class="${wU()===k?'on':''}" data-obunit="${k}" aria-pressed="${wU()===k}">${l}</button>`).join('')}</div>
    ${IMP()?(()=>{const ti=a.height?Math.round(+a.height/2.54):'';return `<label class="f">Age<input id="obAge" data-ob="age" type="number" inputmode="numeric" value="${esc(a.age)}" placeholder="30"></label><div class="g3"><label class="f">Height ft<input id="obFt" data-obi="ft" type="number" inputmode="numeric" value="${ti===''?'':Math.floor(ti/12)}" placeholder="5"></label><label class="f">and in<input id="obIn" data-obi="in" type="number" inputmode="numeric" value="${ti===''?'':ti%12}" placeholder="9"></label><label class="f">Weight lb<input id="obLb" data-obi="lb" type="number" inputmode="decimal" value="${a.weight?Math.round(+a.weight*2.20462):''}" placeholder="165"></label></div>`})():`<div class="g3"><label class="f">Age<input id="obAge" data-ob="age" type="number" inputmode="numeric" value="${esc(a.age)}" placeholder="30"></label><label class="f">Height cm<input id="obH" data-ob="height" type="number" inputmode="numeric" value="${esc(a.height)}" placeholder="175"></label><label class="f">Weight kg<input id="obW" data-ob="weight" type="number" inputmode="decimal" value="${esc(a.weight)}" placeholder="75"></label></div>`}`;
  if(st===3)body=`<h2>How active is your day?</h2><p class="lead">Not counting workouts.</p>${optList(ACTS,'act')}`;
  if(st===4)body=`<h2>How many days a week can you train?</h2><p class="lead">Be realistic. Consistency beats intensity.</p>
    <div class="stepper"><button data-obdays="-1" aria-label="Fewer">−</button><b id="obDays">${a.days}</b><button data-obdays="1" aria-label="More">+</button></div>
    <div class="wkdots" id="obDots">${dotsFor(a.days)}</div>`;
  if(st===5)body=`<h2>Where will you train?</h2><p class="lead">We'll pick exercises to match.</p>${optList(EQUIP,'equip')}`;
  if(st===6)body=`<h2>How do you like to eat?</h2><p class="lead">Your meal plan starts from this.</p>${optList(DIETS,'diet')}`;
  w.innerHTML=head+`<div class="step ${ob.dir<0?'backward':''}">${body}</div><div class="foot"><button class="btn wide" data-obnext ${obValid()?'':'disabled style="opacity:.45"'}>Continue</button></div>`;
}
function dotsFor(n){const set=SPREAD[n];return WD.map((d,i)=>`<div class="dot ${set.includes(i)?'done':''}">${d[0]}</div>`).join('')}
function refreshNext(){const b=$('#obw [data-obnext]');if(!b)return;const ok=obValid();b.disabled=!ok;b.style.opacity=ok?'':'.45'}
$('#ob').addEventListener('input',e=>{const k=e.target.dataset.ob;if(k)ob.a[k]=e.target.value;
  if(e.target.dataset.obi){const ft=+($('#obFt')?.value||0),inch=+($('#obIn')?.value||0),lb=+($('#obLb')?.value||0);ob.a.height=ft||inch?String(Math.round((ft*12+inch)*2.54)):'';ob.a.weight=lb?String(+(lb/2.20462).toFixed(1)):''}
  refreshNext()});
$('#ob').addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if('obnext' in d){if(!obValid())return;vib(8);ob.dir=1;ob.step++;rOb();$('#ob').scrollTop=0;return}
  if('obback' in d){ob.dir=-1;if(S.profile&&ob.step<=1){closeOb();return}ob.step=Math.max(0,ob.step-1);rOb();return}
  if('obskip' in d){S.obSkipped=true;save();closeOb();render();return}
  if(d.obunit){S.settings.unit=d.obunit;save();vib(6);rOb();return}
  if(d.obpick){ob.a[d.obpick]=d.v;vib(6);if(d.obpick==='sex'){$$('#ob [data-obpick=sex]').forEach(b=>b.classList.toggle('on',b===t));refreshNext();return}
    $$(`#ob [data-obpick=${d.obpick}]`).forEach(b=>b.classList.toggle('on',b===t));refreshNext();setTimeout(()=>{if(ob.a[d.obpick]===d.v&&obValid()&&$('#ob').classList.contains('on')){ob.dir=1;ob.step++;rOb()}},280);return}
  if(d.obdays){ob.a.days=Math.min(6,Math.max(2,+ob.a.days+ +d.obdays));vib(6);const b=$('#obDays');b.textContent=ob.a.days;b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');$('#obDots').innerHTML=dotsFor(ob.a.days);return}
  if('obdone' in d){
    const {t,days}=ob.result,a=ob.a;
    if(S.demo)S=freshKeep(S,true);
    S.profile={...a,age:+a.age,height:+a.height,weight:+a.weight,act:+a.act,days:+a.days};
    S.plan={days,diet:a.diet};
    Object.assign(S.settings,{kcal:t.kcal,protein:t.protein,weekly:+a.days,targetWeight:t.tw,water:Math.min(4000,Math.max(1500,Math.round(+a.weight*35/250)*250))});
    const k=dkey();if(!S.weights.some(w=>w.date===k))S.weights.push({date:k,kg:+(+a.weight).toFixed(1)});
    save();closeOb();go('today');setTimeout(confetti,250);toast('Your plan is ready. Let\u2019s go!');
  }
});

/* ---------- boot ---------- */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({tab,eatDay,live,ob:$('#ob').classList.contains('on')?{step:Math.min(ob.step,OBN-1),a:ob.a}:null}));
function start(d){
  applyTheme();syncToggles();askPersist();
  d=d||{};if(d.eatDay)eatDay=d.eatDay;
  go(TITLES[location.hash.slice(1)]?location.hash.slice(1):(d.tab||'today'),false);
  if(!d.live){try{const L=JSON.parse(localStorage.getItem(LIVE_KEY));if(L&&L.id&&allWorkouts().some(w=>w.id===L.id)){d.live=L;setTimeout(()=>toast('Your workout is still running.'),600)}}catch(e){}}
  if(d.live&&d.live.id)startWorkout(d.live.id,d.live);
  else if(d.ob){Object.assign(ob.a,d.ob.a);$('#ob').classList.add('on');document.body.style.overflow='hidden';ob.step=d.ob.step;rOb()}
  else if(!S.profile&&!S.obSkipped)openOb();
}
hot?.ready?hot.ready(start):start(hot?.data);
if('serviceWorker' in navigator&&location.protocol==='https:'&&!hot){navigator.serviceWorker.register('sw.js').catch(()=>{})}
