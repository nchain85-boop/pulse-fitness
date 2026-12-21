/* ---------- load saved data ---------- */
/* Safe, additive migration of saved data. Nothing is deleted: new fields are filled in, and a plan that
   breaks the safety rules is corrected with the old values kept in safetyPrev and a notice shown on Today. */
function migrate(o){
  if(!o||!o.settings)return o;
  o.sessions=o.sessions||[];o.food=o.food||[];o.weights=o.weights||[];o.custom=o.custom||[];
  if(!o.started){const ds=[...o.sessions.map(x=>x.date),...o.food.map(x=>x.date),...o.weights.map(x=>x.date)].filter(Boolean).sort();o.started=ds[0]||dkey()}
  // Existing plans get today as their start, so planned rest days only count towards streaks from now on.
  if(o.plan&&!o.plan.start)o.plan.start=dkey();
  if(o.profile&&(o.v||1)<2){
    const P=o.profile,a={...P,age:String(P.age),height:String(P.height),weight:String(P.weight)},s=PL.assess(a),t=PL.targets(a),G=o.settings;
    const fl=s.minor?0:Math.max(PL.SAFETY.floorKcal[P.sex]||1500,Math.round(PL.bmr(a)));
    const unsafe=s.minor&&(G.kcal!=null||P.goal==='lose')||(P.goal==='lose'&&!s.loseAllowed)||(!s.minor&&G.kcal!=null&&G.kcal<fl)||(!s.minor&&G.targetWeight&&G.targetWeight<s.minWeight);
    if(unsafe){
      o.safetyPrev={date:dkey(),goal:P.goal,kcal:G.kcal,protein:G.protein,targetWeight:G.targetWeight,days:o.plan?.days};
      P.goal=t.goal;G.kcal=t.kcal;G.protein=t.protein;G.targetWeight=t.tw;
      if(o.plan)o.plan.days=PL.buildWeek(P,PL.selFromDays(o.plan.days));
      o.safetyNotice=t.notes.length?t.notes:['Your calorie target was below the safe minimum for you, so it has been raised.'];
    }
  }
  if((o.v||1)<2){o._quiet=true;o.v=2}
  return o;
}
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
if(!S||!S.settings){S=fresh();seedDemo()}else{const before=JSON.stringify(S);S=migrate(S);if(JSON.stringify(S)!==before){try{localStorage.setItem(KEY+'.pre-v2',before)}catch(e){}save()}}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-eqf],[data-planmeal],[data-edfood],[data-exprog],[data-planedit],[data-qa],[data-fcat],[data-offretry],[data-bpart],[data-bpick],[data-bmv],[data-brm],[data-escale],[data-emeal],[data-filefor],[data-editwk],[data-delwk],[data-delhabit],[data-units],[data-hist],[data-showcard],[data-move],[data-offi],[data-servg],[data-tog],[data-thm],[data-accent],[data-water],[data-habit],[data-pickhabit],[data-portion],[data-ftab],[data-fi],[data-star],[data-smeal],[data-delmeal],[data-copy],[data-savemeal],[data-guide],[data-swap],[data-tset],[data-tmode],[data-share],[data-feel],[data-act],[data-start],[data-filter],[data-day],[data-add],[data-del],[data-plan],[data-range],[data-meal],[data-food],[data-tick],[data-wkopen],[data-mealmenu],#clearDemo');
  if(!t)return;const d=t.dataset;
  if(t.id==='clearDemo'){ask('This removes the sample data. Then a few quick questions build your own plan.',()=>{S=freshKeep(S,true);save();applyTheme();render();openOb()},'Remove sample data',{safe:true,title:'Set up your own plan?'});return}
  if(d.eqf){$('#v-train').dataset.eq=d.eqf;rTrain();$(`#v-train [data-eqf="${d.eqf}"]`)?.focus();return}
  if(d.wkopen){vib(6);workoutSheet(d.wkopen);return}
  if(d.mealmenu){mealMenu(d.mealmenu);return}
  if(t.closest('#sheet')&&(d.planmeal||d.copy!==undefined||d.start))closeSheet();
  if(d.planmeal){const p=S.plan?.diet||'bal',day=tab==='eat'?eatDay:dkey();applyPlan(p,day,d.planmeal);return}
  if(d.edfood){foodEditSheet(d.edfood);return}
  if(d.exprog){exProgSheet(d.exprog);return}
  if(d.planedit){closeSheet();openOb(+d.planedit);return}
  if(d.fcat){fCat=d.fcat;listFoods('');$(`#sheet [data-fcat="${CSS.escape(d.fcat)}"]`)?.focus();return}
  if(d.offretry){delete OFFC[d.offretry];offSearch(d.offretry,true);return}
  if(d.bpart){bld.part=d.bpart;$$('#sheet [data-bpart]').forEach(b=>{b.classList.toggle('on',b===t);b.setAttribute('aria-pressed',b===t)});listPick();return}
  if(d.bpick){pickEx(d.bpick);$(`#bList [data-bpick="${CSS.escape(d.bpick)}"]`)?.focus();return}
  if(d.bmv!==undefined){readBuild();const i=+d.bmv,j=i+ +d.d;[bld.ex[i],bld.ex[j]]=[bld.ex[j],bld.ex[i]];drawBuild(`[data-bmv="${j}"][data-d="${d.d}"]`);return}
  if(d.brm!==undefined){readBuild();const i=+d.brm,gone=bld.ex.splice(i,1)[0];drawBuild('[data-act=bAdd]');toast(`Removed ${exName(gone[0])}`,()=>{bld.ex.splice(i,0,gone);drawBuild()});return}
  if(d.escale){const k=+d.escale;['eK','eP','eC','eF'].forEach(id=>{const el=$('#'+id);el.value=Math.round((+el.value||0)*k)});markDirty();toast(`Scaled by ${k}×. Save to keep it.`);return}
  if(d.emeal){$$('#sheet [data-emeal]').forEach(b=>{b.classList.toggle('on',b===t);b.setAttribute('aria-pressed',b===t)});markDirty();return}
  if(d.filefor){$('#'+d.filefor)?.click();return}

  if(d.showcard){const h=S.todayHidden=S.todayHidden||['quick'],i=h.indexOf(d.showcard);if(i<0)h.push(d.showcard);else h.splice(i,1);save();t.classList.toggle('on',i>=0);vib(6);render();return}
  if(d.move){const o=todayOrder(),i=o.indexOf(d.move),j=i+ +d.dir;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];S.todayOrder=o;save();customSheet();render();return}
  if(d.offi!==undefined){servingSheet(offHits[+d.offi]);return}
  if(d.servg){$('#servG').value=d.servg;servCalc();return}
  if(d.tog){S.settings[d.tog]=S.settings[d.tog]===false;save();t.classList.toggle('on',S.settings[d.tog]!==false);t.setAttribute('aria-pressed',S.settings[d.tog]!==false);if(d.tog==='sound')beep(880,.08);else vib(30);return}
  if(d.hist!==undefined){sesSheet(+d.hist);return}
  if(d.units){S.settings.unit=d.units;save();vib(6);$$('#sheet [data-units]').forEach(b=>{b.classList.toggle('on',b===t);b.setAttribute('aria-pressed',b===t)});toast(d.units==='lb'?'Using lb, ft and fl oz':'Using kg, cm and litres');render();return}
  if(d.thm){S.settings.theme=d.thm;save();applyTheme();vib(6);$$('#sheet [data-thm]').forEach(b=>{b.classList.toggle('on',b===t);b.setAttribute('aria-pressed',b===t)});return}
  if(d.accent){S.settings.accent=d.accent;save();applyTheme();vib(10);$$('#sheet [data-accent]').forEach(b=>{b.classList.toggle('on',b===t);b.setAttribute('aria-pressed',b===t)});toast(`Accent colour: ${ACCENTS[d.accent][2]}`);render();return}
  if(d.water){ensureWH();const k=dkey(),v=+d.water;S.water[k]=Math.max(0,(S.water[k]||0)+v);save();vib(v>0?12:6);const before=S.water[k]-v;if(v>0)beep(1200,.05);render();if(v>0){const g=$('#v-today .wglass');if(g){g.classList.add('splash');const [gx,gy]=centerOf(g);setTimeout(()=>burst(gx,gy-10,{n:10,speed:2.5,cols:['#4dabf7','#a5d8ff','#d0ebff'],up:2,g:.18,r:2.2}),380)}}if(v>0&&before<S.settings.water&&S.water[k]>=S.settings.water){toast('Water goal reached!')}return}
  if(d.habit){ensureWH();const k=dkey(),a=S.habitLog[k]=S.habitLog[k]||[],i=a.indexOf(d.habit);if(i<0){a.push(d.habit);vib(12)}else a.splice(i,1);save();if(i<0&&S.habits.every(h=>a.includes(h))){confetti();toast('All habits done today!')}render();return}
  if(d.pickhabit){const i=S.habits.indexOf(d.pickhabit);if(i<0)S.habits.push(d.pickhabit);else S.habits.splice(i,1);save();t.classList.toggle('on',i<0);vib(6);render();return}
  if(d.portion){portion=+d.portion;drawPortion();$('#sheet [data-portion].on')?.focus();return}
  if(d.ftab){fTab=d.ftab;const q=$('#fSearch');if(q)q.value='';listFoods('');return}
  if(d.fi){portionPanel({...shown[+d.fi]});return}
  if(d.qa){portion=1;addFood({...shown[+d.qa]},true);t.animate?.([{transform:'scale(.9)'},{transform:'none'}],{duration:250});return}
  if(d.star){const o=shown[+d.star],i=S.favs.findIndex(x=>x.name===o.name);if(i<0){S.favs.unshift({name:o.name,kcal:o.kcal,p:o.p,c:o.c,f:o.f||0});toast('Added to favourites')}else S.favs.splice(i,1);save();vib(6);listFoods();return}
  if(d.smeal){const m=S.savedMeals[+d.smeal];const k=1,n0=S.food.length;m.items.forEach(x=>addFood({...x},true));const added=S.food.slice(n0);if(k!==1){added.forEach(f=>{f.kcal=Math.round(f.kcal*k);f.p=Math.round(f.p*k);f.c=Math.round(f.c*k);f.f=Math.round((f.f||0)*k)});save();render()}const ids=new Set(added.map(f=>f.id));toast(`Added ${m.name}`,()=>{S.food=S.food.filter(x=>!ids.has(x.id));save();render()});return}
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
  if(d.feel!==undefined){recordFeel(+d.feel,d.ws);return}
  if(d.start){vib(10);startWorkout(d.start);return}
  if(d.day){eatDay=d.day;rEat();return}
  if(d.add){foodSheet(d.add);return}
  if(d.del){delFood(d.del);return}
  if(d.range){chartRange=+d.range;rProgress();return}
  if(d.meal){addMeal=d.meal;$$('#sheet [data-meal]').forEach(b=>{b.classList.toggle('on',b===t);b.setAttribute('aria-pressed',b===t)});const fa=$('#sheet [data-act=fAdd]');if(fa)fa.textContent=`Add to ${addMeal.toLowerCase()}`;return}
  if(d.plan){const day=d.pday||(tab==='eat'?eatDay:dkey()),n=dayFood(day).length,p=PLANS.find(x=>x.id===d.plan);if(n)ask(`This replaces the ${n} item${n>1?'s':''} already logged for this day with the ${p.name.toLowerCase()} plan.`,()=>applyPlan(d.plan,day),'Replace');else applyPlan(d.plan,day);return}
  if(d.tick){const [i,j]=d.tick.split('.'),st=live.sets[i][j];st.done=!st.done;t.classList.toggle('on',st.done);vib(st.done?[8,20,14]:6);sprog();if(st.done){const now=Date.now();live.combo=(now-(live.lastTick||0)<240000)?(live.combo||0)+1:0;live.lastTick=now;const [cx,cy]=centerOf(t);burst(cx,cy,{n:14+Math.min(live.combo,8)*2,speed:4+Math.min(live.combo,6)*.4,cols:['#6fd38f','#2f8a4c',...fxCols().slice(0,2)]});pop(live.combo);if(live.combo>=2){const c=document.createElement('div');c.className='combo';c.textContent=`${live.combo+1}× streak`;t.closest('.set').appendChild(c);setTimeout(()=>c.remove(),900)}}else live.combo=0;saveLive();t.setAttribute('aria-pressed',st.done);if(st.done){const w=getW(live.id);startRest(w.tag==='Cardio'?20:w.tag==='Strength'?75:30);revealNext()}return}
  switch(d.act){
    case 'onboard':openOb();break;
    case 'plan':planSheet();break;
    case 'redoPlan':closeSheet();openOb();break;
    case 'settings':settingsSheet();break;
    case 'targets':targetsSheet();break;
    case 'safeOk':delete S.safetyNotice;save();render();break;
    case 'allBadges':allBadges=!allBadges;rProgress();$('#v-progress [data-act=allBadges]')?.focus();break;
    case 'adaptYes':adaptAccept();break;
    case 'adaptNo':{const a=S.adapt?.[dkey(weekStart())];if(a){a.status='declined';save()}toast('Your plan stays as it is this week');render();break}
    case 'adaptOk':{const a=S.adapt?.[dkey(weekStart())];if(a){a.status='seen';save()}render();break}
    case 'adaptUndo':adaptUndo();break;
    case 'bAdd':readBuild();bld.pick=true;drawBuild('#bSearch');break;
    case 'bBack':bld.pick=false;drawBuild('[data-act=bAdd]');break;
    case 'bCustomAdd':{const n=$('#bCustom').value.trim().slice(0,40);if(!n)break;if(!bld.ex.some(e=>e[0]===n))bld.ex.push([n,3,10,0]);$('#bCustom').value='';markDirty();listPick();toast(`Added ${n}`);const b=$('#bwrap .btn.wide[data-act=bBack]');if(b)b.textContent=`Done · ${PL.plural(bld.ex.length,'exercise')}`;break}
    case 'fBack':foodBack();break;
    case 'fAdd':{if(!fPick)break;const o=fPick;addFood(o);foodBack();break}
    case 'eSave':foodEditSave();break;
    case 'eDel':{const i=S.food.findIndex(f=>f.id===edId);if(i<0)break;const x=S.food[i];S.food.splice(i,1);save();closeSheet();toast(`Deleted ${x.name}`,()=>{S.food.splice(i,0,x);save();render()});render();break}
    case 'eSwap':{const i=S.food.findIndex(f=>f.id===edId);if(i<0)break;const x=S.food[i];S.food.splice(i,1);save();render();closeSheet();foodSheet(x.meal);toast(`Removed ${x.name}. Pick what you had instead.`,()=>{S.food.splice(i,0,x);save();render()});break}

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
    case 'trimKcal':{const fl=safeFloor();if(!S.settings.kcal||S.settings.kcal-100<fl){toast(`Your target is already near the safe minimum of ${fl.toLocaleString()} kcal`);break}S.settings.kcal-=100;save();closeSheet();toast(`New target: ${S.settings.kcal.toLocaleString()} kcal`);render();break}
    case 'food':foodSheet();break;
    case 'train':go('train');break;
    case 'weight':weightSheet();break;
    case 'build':buildSheet();break;
    case 'close':closeSheet();break;
    case 'sheetX':tryCloseSheet();break;
    case 'keepEdit':$('#discard').hidden=true;break;
    case 'discard':closeSheet();break;
    case 'quit':ask('Leave this workout? Sets you ticked will not be saved.',closeSession,'Leave');break;
    case 'finish':finishWorkout();break;
    case 'customFood':{const n=$('#cName').value.trim(),k=+$('#cK').value,er=$('#cErr'),bad=foodCheck(k,+$('#cP').value||0,+$('#cC').value||0,0);if(!n||$('#cK').value===''||bad){er.textContent=!n?'Add a name for the food.':bad||'Enter the calories (0 or more).';break}er.textContent='';addFood({name:n,kcal:k,p:+$('#cP').value||0,c:+$('#cC').value||0,f:0});$('#cName').value=$('#cK').value=$('#cP').value=$('#cC').value='';break}
    case 'saveBuild':saveBuild();break;
    case 'saveGoals':{const G=S.settings,P=S.profile,minor=P&&+P.age<18,er=$('#gErr'),fail=m=>{er.textContent=m};
      G.name=$('#gName').value.trim().slice(0,30);
      if(!minor){const kv=$('#gKcal').value,fl=safeFloor();if(kv!==''){const k=+kv;if(!(k>=fl)){fail(`Calories can\u2019t go below ${fl.toLocaleString()} kcal, the safe minimum for you.`);break}if(k>6000){fail('Enter up to 6,000 kcal.');break}G.kcal=Math.round(k)}
        const pv=$('#gProt').value;if(pv!==''){const pp=+pv;if(!(pp>=10&&pp<=400)){fail('Enter protein between 10 and 400 g.');break}G.protein=Math.round(pp)}
        const tv=$('#gWt').value;if(tv!==''){const kg=fromW(tv),sa=P?PL.assess(P):null;if(!(kg>=30&&kg<=300)){fail(IMP()?'Enter a goal weight between 66 and 661 lb.':'Enter a goal weight between 30 and 300 kg.');break}if(sa&&kg<sa.minWeight){fail(`A goal under ${wFmt(sa.minWeight)} would be below a healthy weight for your height.`);break}if(+tv!==+toW(G.targetWeight||0,.1))G.targetWeight=kg}}
      {const wk=+$('#gWeek').value;if(!(wk>=1&&wk<=14)){fail('Enter between 1 and 14 workouts a week.');break}G.weekly=Math.round(wk)}
      {const wv=+$('#gWater').value,shown=IMP()?Math.round(G.water/29.5735):G.water;if(wv!==shown){const ml=Math.round(IMP()?wv*29.5735:wv);if(!(ml>=500&&ml<=6000)){fail(IMP()?'Enter water between 17 and 203 fl oz.':'Enter water between 500 and 6,000 ml.');break}G.water=ml}}
      save();vib(10);closeSheet();toast('Targets saved');render();break}
    case 'logWeight':if(logWeight($('#wIn').value))$('#wIn').value='';break;
    case 'logWeightSheet':if(logWeight($('#wSheet').value))closeSheet();break;
    case 'saveFile':backupSheet();break;
    case 'backupGo':backupGo();break;
    case 'backupFamilyGo':backupFamilyGo();break;
    case 'backupFamily':backupFamily();break;
    case 'install':doInstall();break;
    case 'customToday':customSheet();break;
    case 'planOff':S.planPromptOff=true;save();toast('You can build a plan any time from the You tab');render();break;
    case 'scan':openScanner();break;
    case 'scanClose':stopScanner();break;
    case 'scanLookup':lookupCode($('#scanCode').value);break;
    case 'addServ':{const g=+$('#servG').value||0;if(g<=0){toast('Enter an amount in grams');break}const k=g/100,o=servO;closeSheet();addFood({name:`${o.name} (${g} g)`,kcal:Math.round(o.kcal*k),p:Math.round(o.p*k),c:Math.round(o.c*k),f:Math.round(o.f*k)},true);break}
    case 'nagLater':S.backupNag=dkey(weekStart());save();render();break;
    case 'export':{const txt=backupText();(navigator.clipboard?.writeText(txt)||Promise.reject()).then(()=>{S.lastBackup=dkey();save();toast('Backup copied. Paste it somewhere safe.')},()=>openSheet(`<h2>Your backup</h2><p class="muted">Select all and copy this text.</p><textarea readonly>${esc(txt)}</textarea><button class="btn wide" data-act="close" style="margin-top:10px">Done</button>`));break}
    case 'import':openSheet(`<h2>Restore backup</h2><textarea id="impT" placeholder="Paste your backup text here"></textarea><button class="btn wide" style="margin-top:10px" data-act="doImport">Restore</button>`);break;
    case 'doImport':{restoreText($('#impT').value);break}
    case 'reset':ask('This deletes every workout, meal and weigh-in stored on this phone. Your display settings stay.',()=>{S=freshKeep(S);save();applyTheme();toast('All data erased');render()});break;
  }
});
document.addEventListener('input',e=>{if(e.target.id==='bSearch'){bld.q=e.target.value;listPick()}if(e.target.dataset?.bf){const [i,k]=e.target.dataset.bf.split('.');bld.ex[+i][+k]=+k===3?(fromW(e.target.value)||0):+e.target.value}if(e.target.id==='fSearch')listFoods(e.target.value);if(e.target.id==='exSearch')listEx(e.target.value);if(['tW','tR','tN'].includes(e.target.id))tmTotal();if(e.target.id==='servG')servCalc();});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('.celebrate'))return;if($('#sheet').classList.contains('on'))tryCloseSheet();else if($('#tmr').classList.contains('on')){if($('#tmr').dataset.k==='scan')stopScanner();else closeTimer()}else if($('#ob').classList.contains('on')){if(ob.safety){ob.safety=false;rOb()}else if(S.profile)closeOb();else{S.obSkipped=true;save();closeOb();render()}}else if(live)ask('Leave this workout? Sets you ticked will not be saved.',closeSession,'Leave')});

/* ---------- personal plan ---------- */
const GOALS=[{id:'lose',t:'Lose fat',s:'Burn fat and keep muscle',i:'flame'},{id:'muscle',t:'Build muscle',s:'Get stronger and add size',i:'muscle'},{id:'fit',t:'Get fitter',s:'More energy and stamina',i:'heart'},{id:'keep',t:'Stay healthy',s:'Keep a steady routine',i:'balance'}];
const ACTS=[{id:1.2,t:'Mostly sitting',s:'Desk job, little walking',i:'chair'},{id:1.375,t:'Lightly active',s:'Some walking most days',i:'walk'},{id:1.55,t:'Active',s:'On your feet a lot',i:'body'},{id:1.725,t:'Very active',s:'Physical job or sport',i:'bolt'}];
const EQUIP=[{id:'gym',t:'Full gym',s:'Barbells, machines, cables',i:'train'},{id:'db',t:'Dumbbells at home',s:'A pair of adjustable dumbbells',i:'home'},{id:'bw',t:'No equipment',s:'Bodyweight only, anywhere',i:'body'}];
const DIETS=[{id:'bal',t:'Balanced',s:'A bit of everything',i:'balance'},{id:'hp',t:'High protein',s:'More meat, fish, eggs, dairy',i:'muscle'},{id:'pb',t:'Plant-based',s:'No meat or fish',i:'leaf'}];
const SPREAD=PL.SPREAD;
const WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
// Targets and the weekly plan come from the tested plan engine in plan.js, with every safety rule applied there.
function calcTargets(a){return PL.targets(a)}
function buildWeek(a,sel){return PL.buildWeek(a,sel)}
function planFor(d){if(!S.plan)return null;if(S.plan.start&&dkey(d)<S.plan.start)return null;const id=S.plan.days[(d.getDay()+6)%7];return id?getW(id):null}
function weekRows(days=S.plan.days,animDelay=false){const td=(new Date().getDay()+6)%7;return `<div class="week">${days.map((id,i)=>{const w=id&&getW(id);return `<div class="wrow ${w?'':'off'} ${i===td&&!animDelay?'today':''}" style="animation-delay:${animDelay?i*.07:0}s"><span class="d">${WD[i]}</span>${w?`<div class="sw"><i style="background:${w.col}"></i><div><b>${esc(w.name)}</b><br><small class="muted">${w.min} min · ${EQ_LABEL[w.eq]||'Any equipment'}</small></div></div>`:'<b>Rest</b>'}</div>`}).join('')}</div>`}
function planBase(p){return MEALS.reduce((s,m)=>s+p.meals[m].reduce((a,n)=>a+PF(n).kcal,0),0)}
// Scale factor for a meal plan. No calorie target (under-18s) means the plan is shown at its normal size.
function planK(p){const t=S.settings.kcal;return t?Math.min(1.8,Math.max(.6,t/planBase(p))):1}
function planItems(p,m){const k=planK(p),r=v=>Math.round(v*k),tag=Math.abs(k-1)<.08?'':` ×${k.toFixed(1)}`;return p.meals[m].map(n=>{const f=PF(n);return {name:f.name+tag,kcal:r(f.kcal),p:r(f.p),c:r(f.c),f:r(f.f)}})}
function applyPlan(id,day,onlyMeal){
  const p=PLANS.find(x=>x.id===id);
  const old=S.food;S.food=S.food.filter(x=>!(x.date===day&&(!onlyMeal||x.meal===onlyMeal)));
  for(const m of MEALS){if(onlyMeal&&m!==onlyMeal)continue;planItems(p,m).forEach(f=>S.food.push({id:uid(),date:day,at:dkey(),meal:m,plan:p.id,...f}))}
  save();vib(15);toast(onlyMeal?`${onlyMeal} logged from your plan`:`${p.name} plan added`,()=>{S.food=old;save();render()});render();if(!onlyMeal)window.scrollTo({top:0,behavior:'smooth'});
}
/* onboarding flow */
const ob={step:0,dir:1,a:{goal:'',sex:'',age:'',height:'',weight:'',act:'',days:3,sel:[0,2,4],equip:'',diet:''},touched:{},tried:false,safety:false,safeAck:'',edit:null,auto:0};
const OBN=7,WDL=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const listJoin=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
function obClearAuto(){clearTimeout(ob.auto);ob.auto=0}
// step: open straight at one question to change just that answer (plan editing). Nothing is saved until the person confirms.
function openOb(step){obClearAuto();ob.edit=null;ob.safety=false;ob.safeAck='';ob.tried=false;ob.touched={};
  if(S.profile){Object.assign(ob.a,S.profile);ob.a.sel=S.plan?.days?PL.selFromDays(S.plan.days):PL.setDayCount([],+S.profile.days||3)}
  ob.a.sel=ob.a.sel&&ob.a.sel.length?ob.a.sel:PL.setDayCount([],+ob.a.days||3);
  if(step!=null&&S.profile){ob.edit=step;ob.step=step}else ob.step=S.profile?1:0;
  ob.snap=JSON.parse(JSON.stringify(ob.a));ob.dir=1;showLayer($('#ob'));rOb()}
function closeOb(){obClearAuto();if(ob.snap)ob.a=JSON.parse(JSON.stringify(ob.snap));hideLayer($('#ob'))}
function optList(list,key,only){return `<div class="opts" role="radiogroup">${list.filter(o=>!only||only.includes(o.id)).map(o=>`<button class="opt ${String(ob.a[key])===String(o.id)?'on':''}" role="radio" aria-checked="${String(ob.a[key])===String(o.id)}" data-obpick="${key}" data-v="${o.id}"><span class="oi" aria-hidden="true">${icon[o.i]}</span><span><b>${o.t}</b><span>${o.s}</span></span></button>`).join('')}</div>`}
function obValid(){const a=ob.a;if(ob.safety)return !!a.goal&&PL.assess(a).allowedGoals.includes(a.goal);return [true,!!a.goal,PL.aboutComplete(a),!!a.act,a.sel.length>=2&&a.sel.length<=6,!!a.equip,!!a.diet][ob.step]}
function obHintText(){if(ob.safety)return 'Choose one of these goals to continue.';const a=ob.a;switch(ob.step){
  case 1:return 'Choose a goal to continue.';
  case 2:{const m=PL.aboutMissing(a),e=PL.validateAbout(a,IMP());if(m.length)return `Add your ${listJoin(m)} to continue.`;return e.age||e.height||e.weight||''}
  case 3:return 'Choose how active your day is to continue.';
  case 4:return a.sel.length<2?'Pick at least 2 days.':'Keep at least one rest day: pick 6 days or fewer.';
  case 5:return 'Choose where you\u2019ll train to continue.';case 6:return 'Choose how you like to eat to continue.'}return ''}
function obRefresh(){const b=$('#obw [data-obnext]');if(!b)return;const ok=obValid();b.setAttribute('aria-disabled',String(!ok));b.classList.toggle('dis',!ok);
  const h=$('#obHint');if(h)h.textContent=ok?'':obHintText();
  if(ob.step===2&&!ob.safety){const e=PL.validateAbout(ob.a,IMP());['age','height','weight'].forEach(k=>{const el=$('#err-'+k);if(!el)return;const m=(ob.touched[k]||ob.tried)?e[k]:'';el.textContent=m;$$(`#ob [data-errfor=${k}]`).forEach(i=>i.setAttribute('aria-invalid',m?'true':'false'))})}}
function needSafety(){const a=ob.a;if(!PL.aboutComplete(a))return false;const s=PL.assess(a),key=[a.age,a.height,a.weight,a.goal].join('|');if(ob.safeAck===key)return false;return s.minor||(a.goal==='lose'&&!s.loseAllowed)}
function obNext(){obClearAuto();if(!obValid()){ob.tried=true;obRefresh();const h=$('#obHint');h&&h.focus?.();return}
  vib(8);ob.dir=1;
  if(ob.safety){ob.safety=false;const a=ob.a;ob.safeAck=[a.age,a.height,a.weight,a.goal].join('|')}
  else if((ob.step===1||ob.step===2)&&needSafety()){ob.safety=true;rOb();$('#ob').scrollTop=0;return}
  ob.tried=false;
  if(ob.edit!=null){ob.step='review';rOb();return}
  ob.step++;rOb();$('#ob').scrollTop=0}
function aboutField(id,k,label,val,mode,errFor){return `<label class="f">${label}<input id="${id}" ${k.startsWith('i:')?`data-obi="${k.slice(2)}"`:`data-ob="${k}"`} data-errfor="${errFor}" type="number" inputmode="${mode}" value="${val}" aria-describedby="err-${errFor}" autocomplete="off"></label>`}
function rOb(){
  const a=ob.a,st=ob.step,w=$('#obw');
  if(st===0){w.innerHTML=`<div class="hello step"><div class="brand"><div class="logo" aria-hidden="true">${icon.flame}</div><div><b class="bname">Pulse Fitness</b><span>Workouts, meals and habits</span></div></div><h2>Your fitness plan in under a minute.</h2><p class="lead" style="margin:0">Answer 6 quick questions. Pulse builds a weekly workout and meal plan around you, with safe calorie and protein targets.</p>
    <ul class="ticks"><li>${icon.check}Free, no account, no ads</li><li>${icon.check}Workouts for gym, home or no equipment</li><li>${icon.check}Your logs stay on this phone</li></ul></div>
    <div class="foot"><button class="btn wide" data-obnext>Build my plan</button><button class="link" data-obskip>Look around with sample data</button></div>`;focusLayer($('#ob'));return}
  if(st===OBN){
    w.innerHTML=`<div class="building" role="status"><div class="spin"></div><h2 style="font-size:26px">Building your plan…</h2><p class="muted" id="bmsg">Working out your energy needs</p></div>`;
    const msgs=['Matching workouts to your equipment','Scaling meals to your plan'];let i=0;const iv=setInterval(()=>{const m=$('#bmsg');if(m&&msgs[i])m.textContent=msgs[i++]},550);
    setTimeout(()=>{clearInterval(iv);if(ob.step===OBN){ob.step=OBN+1;rOb()}},reduceMotion()?300:1700);return;
  }
  if(st===OBN+1||st==='review'){
    const t=calcTargets(a),days=buildWeek(a,a.sel),dp=DIETS.find(d=>d.id===a.diet),gl=GOALS.find(g=>g.id===t.goal);
    ob.result={t,days};const n=a.sel.length;
    const notes=t.notes.length?`<div class="note" role="note">${t.notes.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:'';
    const kT=t.kcal==null?`<div><b>Not set</b><span>calorie target</span></div>`:`<div><b data-count="${t.kcal}">0</b><span>calories a day</span></div>`;
    const pT=t.protein==null?`<div style="animation-delay:.08s"><b>Not set</b><span>protein target</span></div>`:`<div style="animation-delay:.08s"><b data-count="${t.protein}">0</b><span>grams of protein</span></div>`;
    const wT=t.tw==null||!['lose','muscle'].includes(t.goal)?`<div style="animation-delay:.24s"><b>${t.tw==null?'Not set':'Keep'}</b><span>${t.tw==null?'goal weight':'your current weight'}</span></div>`:`<div style="animation-delay:.24s"><b>${toW(t.tw,1)}</b><span>goal weight, ${wU()}</span></div>`;
    if(st==='review'){
      const G=S.settings,old=S.plan?.days||[],ch=[];
      const f=v=>v==null?'not set':Number(v).toLocaleString();
      if(G.kcal!==t.kcal)ch.push(`Calories: ${f(G.kcal)} → ${f(t.kcal)} a day`);
      if(G.protein!==t.protein)ch.push(`Protein: ${f(G.protein)} → ${f(t.protein)} g a day`);
      if(S.profile.goal!==t.goal)ch.push(`Goal: ${esc(GOALS.find(g=>g.id===S.profile.goal)?.t||'')} → ${esc(gl.t)}`);
      if(old.join()!==days.join())ch.push(`Your week: ${PL.plural(old.filter(Boolean).length,'session')} → ${PL.plural(n,'session')}, see below`);
      if(S.plan?.diet!==a.diet)ch.push(`Meal plan: ${esc(DIETS.find(d=>d.id===S.plan?.diet)?.t||'none')} → ${esc(dp.t)}`);
      w.innerHTML=`<div class="topb"><button class="back" data-obcancel aria-label="Cancel">${icon.x}</button><b style="font:700 17px Outfit">Review the change</b><span></span></div><div class="step res"><h2>What changes</h2>
       ${ch.length?`<ul class="chg">${ch.map(c=>`<li>${c}</li>`).join('')}</ul>`:'<p class="lead">Nothing else changes. Your targets and week stay the same.</p>'}${notes}
       <h3 style="font-size:20px;margin:14px 0 10px">Your week</h3>${weekRows(days,true)}<p class="muted" style="font-size:13px">Your history, records and streak stay as they are.</p></div>
       <div class="foot"><button class="btn wide" data-obsave>Save changes</button><button class="link" data-obcancel>Cancel</button></div>`;
      animate(w);focusLayer($('#ob'));return;
    }
    w.innerHTML=`<div class="step res"><h2>Here's your plan${S.settings.name?', '+esc(S.settings.name):''}.</h2><p class="lead">${esc(gl.t)}, ${PL.plural(n,'session')} a week (${WD.filter((_,i)=>a.sel.includes(i)).join(', ')}). You can change any answer later from You.</p>${notes}
     <div class="big">${kT}${pT}<div style="animation-delay:.16s"><b data-count="${n}">0</b><span>workouts a week</span></div>${wT}</div>
     <h3 style="font-size:20px;margin:6px 0 10px">Your week</h3>${weekRows(days,true)}
     <p class="muted" style="font-size:14px">Week one starts today. Days before today don't count against you, and your first weekly recap arrives on ${fmtDayLong(PL.firstRecapDate(dkey()))}.</p>
     <div class="card" style="margin-top:14px"><b style="font:700 18px Outfit">${esc(dp.t)} meal plan</b><p class="muted" style="margin:4px 0 0">${t.kcal?`Each day's meals are scaled to about ${t.kcal.toLocaleString()} kcal.`:'Balanced meals at normal portions, with no calorie target.'} Log a whole day or one meal in a tap from Today or Eat.</p></div>
     <p class="muted" style="font-size:13px">${t.kcal?'Energy needs use the Mifflin-St Jeor formula. Targets are a starting point, not medical advice, and never go below a safe minimum. Check in after two weeks.':'Pulse doesn\u2019t give calorie targets to under-18s.'}</p></div>
     ${FAM.alsoTry('pulse')}
     <div class="foot"><button class="btn wide" data-obdone>Start my plan</button></div>`;
    animate(w);focusLayer($('#ob'));return;
  }
  const close=S.profile&&(st<=1||ob.edit!=null)&&!ob.safety;
  const head=`<div class="topb"><button class="back" data-obback aria-label="${close?'Close':'Back'}">${close?icon.x:icon.arrow}</button>${ob.edit!=null?'<span></span>':`<div class="bar" role="progressbar" aria-label="Setup progress" aria-valuemin="0" aria-valuemax="${OBN-1}" aria-valuenow="${st}"><i style="width:${(st/(OBN))*100}%"></i></div><span class="muted">${st} of ${OBN-1}</span>`}</div>`;
  let body='';
  if(ob.safety){const s=PL.assess(a);
    body=`<h2>${s.minor?'A plan that fits your age':'Let\u2019s pick a safer goal'}</h2><p class="lead">${esc(s.reason)}</p>
     ${s.minor?`<div class="note"><p>Pulse will still build your training week and meal ideas, just without calorie or weight targets. If you have questions about food, weight or growth, talk to a GP, school nurse or a trusted adult.</p></div>`:`<div class="note"><p>A healthy weight for your height starts at about ${wFmt(s.minWeight)}. Building strength or fitness is a great goal instead.</p></div>`}
     <h3 style="font-size:18px;margin:14px 0 8px">Choose a goal</h3>${optList(GOALS,'goal',s.allowedGoals)}`}
  else if(st===1)body=`<h2>What's your main goal?</h2><p class="lead">This sets your training and, for adults, your calories.${S.profile&&ob.edit==null?' Nothing changes until you finish.':''}</p>${optList(GOALS,'goal')}`;
  else if(st===2){const e=PL.validateAbout(a,IMP()),em=k=>(ob.touched[k]||ob.tried)?e[k]:'';
    body=`<h2>About you</h2><p class="lead">Used only on this phone to work out your energy needs and keep your plan safe.</p>
    <div class="f" role="group" aria-label="Sex">Sex<div class="chips" style="padding:0">${[['m','Male'],['f','Female'],['x','Prefer not to say']].map(([v,l])=>`<button class="chip ${a.sex===v?'on':''}" aria-pressed="${a.sex===v}" data-obpick="sex" data-v="${v}">${l}</button>`).join('')}</div></div>
    <div class="seg" role="group" aria-label="Units" style="width:100%;display:grid;grid-template-columns:1fr 1fr;margin:4px 0 10px">${[['kg','cm and kg'],['lb','ft and lb']].map(([k,l])=>`<button class="${wU()===k?'on':''}" data-obunit="${k}" aria-pressed="${wU()===k}">${l}</button>`).join('')}</div>
    ${aboutField('obAge','age','Age in years',esc(a.age),'numeric','age')}<p class="ferr" id="err-age" aria-live="polite">${em('age')}</p>
    ${IMP()?(()=>{const ti=a.height?Math.round(+a.height/2.54):'';return `<div class="g2">${aboutField('obFt','i:ft','Height, feet',ti===''?'':Math.floor(ti/12),'numeric','height')}${aboutField('obIn','i:in','and inches',ti===''?'':ti%12,'numeric','height')}</div><p class="ferr" id="err-height" aria-live="polite">${em('height')}</p>${aboutField('obLb','i:lb','Weight in lb',a.weight?Math.round(+a.weight*2.20462):'','decimal','weight')}<p class="ferr" id="err-weight" aria-live="polite">${em('weight')}</p>`})()
    :`${aboutField('obH','height','Height in cm',esc(a.height),'numeric','height')}<p class="ferr" id="err-height" aria-live="polite">${em('height')}</p>${aboutField('obW','weight','Weight in kg',esc(a.weight),'decimal','weight')}<p class="ferr" id="err-weight" aria-live="polite">${em('weight')}</p>`}`}
  else if(st===3)body=`<h2>How active is your day?</h2><p class="lead">Not counting workouts.</p>${optList(ACTS,'act')}`;
  else if(st===4)body=`<h2>Which days can you train?</h2><p class="lead">Tap the days that suit you. Two to six days works well, and rest days count too.</p>
    <div class="daypick" role="group" aria-label="Training days">${WD.map((d,i)=>`<button class="dpk ${a.sel.includes(i)?'on':''}" data-obday="${i}" aria-pressed="${a.sel.includes(i)}" aria-label="${WDL[i]}">${d}</button>`).join('')}</div>
    <div class="stepper"><button data-obdays="-1" aria-label="One day fewer">−</button><b id="obDays" aria-live="polite">${PL.plural(a.sel.length,'day')}</b><button data-obdays="1" aria-label="One day more">+</button></div>`;
  else if(st===5)body=`<h2>Where will you train?</h2><p class="lead">Every workout in your plan will match this. Home plans never include gym machines.</p>${optList(EQUIP,'equip')}`;
  else if(st===6)body=`<h2>How do you like to eat?</h2><p class="lead">Your meal plan starts from this.</p>${optList(DIETS,'diet')}`;
  const ok=obValid(),lbl=ob.edit!=null&&!ob.safety?'Review change':'Continue';
  w.innerHTML=head+`<div class="step ${ob.dir<0?'backward':''}">${body}</div><div class="foot"><p class="obhint" id="obHint" tabindex="-1" aria-live="polite">${ok?'':obHintText()}</p><button class="btn wide ${ok?'':'dis'}" data-obnext aria-disabled="${!ok}" aria-describedby="obHint">${lbl}</button></div>`;
  focusLayer($('#ob'));
}
$('#ob').addEventListener('input',e=>{const k=e.target.dataset.ob;if(k)ob.a[k]=e.target.value.trim();
  if(e.target.dataset.obi){const ft=$('#obFt')?.value,inch=$('#obIn')?.value,lb=$('#obLb')?.value;ob.a.height=ft||inch?String(Math.round(((+ft||0)*12+(+inch||0))*2.54)):'';ob.a.weight=lb?String(+(+lb/2.20462).toFixed(1)):''}
  obRefresh()});
$('#ob').addEventListener('focusout',e=>{const f=e.target.dataset?.errfor;if(f&&e.target.value!==''){ob.touched[f]=true;obRefresh()}});
$('#ob').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();const f=e.target.dataset.errfor;if(f)ob.touched[f]=true;obNext()}});
$('#ob').addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if('obnext' in d){obNext();return}
  if('obback' in d){obClearAuto();ob.dir=-1;if(ob.safety){ob.safety=false;rOb();return}if(S.profile&&(ob.step<=1||ob.edit!=null)){closeOb();return}ob.tried=false;ob.step=Math.max(0,ob.step-1);rOb();return}
  if('obcancel' in d){closeOb();return}
  if('obskip' in d){S.obSkipped=true;save();closeOb();render();return}
  if(d.obunit){S.settings.unit=d.obunit;save();vib(6);rOb();return}
  if(d.obpick){ob.a[d.obpick]=d.v;vib(6);$$(`#ob [data-obpick=${d.obpick}]`).forEach(b=>{b.classList.toggle('on',b===t);b.setAttribute(b.getAttribute('role')==='radio'?'aria-checked':'aria-pressed',String(b===t))});obRefresh();
    if(d.obpick==='sex')return;
    // Auto-advance after a pick, but only if the person is still on the same question. A manual Continue cancels it.
    const st=ob.step,sf=ob.safety,v=d.v,key=d.obpick;obClearAuto();
    ob.auto=setTimeout(()=>{ob.auto=0;if(ob.step===st&&ob.safety===sf&&ob.a[key]===v&&$('#ob').classList.contains('on'))obNext()},280);return}
  if(d.obday!==undefined){const i=+d.obday,s=ob.a.sel,j=s.indexOf(i);if(j<0)s.push(i);else s.splice(j,1);s.sort((x,y)=>x-y);ob.a.days=s.length;vib(6);t.classList.toggle('on',j<0);t.setAttribute('aria-pressed',String(j<0));$('#obDays').textContent=PL.plural(s.length,'day');obRefresh();return}
  if(d.obdays){const n=Math.min(6,Math.max(2,ob.a.sel.length+ +d.obdays));ob.a.sel=PL.setDayCount(ob.a.sel,n);ob.a.days=n;vib(6);rOb();const b=$('#obDays');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');return}
  if('obdone' in d){obCommit(false);return}
  if('obsave' in d){obCommit(true);return}
});
function obCommit(isEdit){
  const {t,days}=ob.result,a=ob.a,prev=JSON.stringify({profile:S.profile,plan:S.plan,settings:S.settings,weights:S.weights});
  if(S.demo)S=freshKeep(S,true);
  const oldW=S.profile?.weight;
  S.profile={goal:t.goal,sex:a.sex,age:+a.age,height:+a.height,weight:+a.weight,act:+a.act,days:a.sel.length,equip:a.equip,diet:a.diet};
  S.plan={days,diet:a.diet,start:isEdit&&S.plan?.start?S.plan.start:dkey()};
  Object.assign(S.settings,{kcal:t.kcal,protein:t.protein,weekly:a.sel.length,targetWeight:t.tw,water:Math.min(4000,Math.max(1500,Math.round(+a.weight*35/250)*250))});
  delete S.safetyNotice;
  const k=dkey();if((!isEdit||+a.weight!==+oldW)&&!S.weights.some(w=>w.date===k))S.weights.push({date:k,kg:+(+a.weight).toFixed(1)});
  ob.snap=null;save();hideLayer($('#ob'));
  if(isEdit){toast('Plan updated',()=>{Object.assign(S,JSON.parse(prev));save();render()});render();return}
  go('today');setTimeout(confetti,250);toast('Your plan is ready. Let\u2019s go!');
}
// One answer at a time: shows each answer with a Change button that opens just that question.
function planSheet(){const P=S.profile;if(!P){openOb();return}
  const rows=[[1,'Goal',GOALS.find(g=>g.id===P.goal)?.t],[2,'About you',`${P.age} years · ${IMP()?`${Math.floor(P.height/2.54/12)} ft ${Math.round(P.height/2.54)%12} in`:P.height+' cm'} · ${wFmt(P.weight)}`],[3,'Activity',ACTS.find(x=>+x.id===+P.act)?.t],[4,'Training days',WD.filter((_,i)=>S.plan?.days?.[i]).join(', ')],[5,'Equipment',EQUIP.find(x=>x.id===P.equip)?.t],[6,'Eating style',DIETS.find(x=>x.id===P.diet)?.t]];
  openSheet(`<h2>Your plan</h2><p class="muted" style="margin-top:-4px">Change one answer and Pulse shows you exactly what changes before saving.</p>
   <div class="prow-list">${rows.map(([s,l,v])=>`<div class="prow"><div><span class="muted">${l}</span><b>${esc(v||'Not set')}</b></div><button class="btn alt sm" data-planedit="${s}" aria-label="Change ${l.toLowerCase()}">Change</button></div>`).join('')}</div>
   <button class="link" data-act="redoPlan" style="margin-top:8px">Start setup again from the beginning</button>`)}
/* ---------- boot ---------- */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({tab,eatDay,live,ob:$('#ob').classList.contains('on')?{step:Math.min(ob.step,OBN-1),a:ob.a}:null}));
function start(d){famPublish();
  applyTheme();syncToggles();askPersist();if(S._quiet){delete S._quiet;checkBadges(true);save()}
  d=d||{};if(d.eatDay)eatDay=d.eatDay;
  {const h=location.hash.slice(1)==='goals'?'you':location.hash.slice(1);go(TITLES[h]?h:(d.tab||'today'),false)}
  if(!d.live){try{const L=JSON.parse(localStorage.getItem(LIVE_KEY));if(L&&L.id&&getW(L.id)){d.live=L;setTimeout(()=>toast('Your workout is still running.'),600)}}catch(e){}}
  if(d.live&&d.live.id)startWorkout(d.live.id,d.live);
  else if(d.ob){Object.assign(ob.a,d.ob.a);showLayer($('#ob'));ob.step=d.ob.step;rOb()}
  else if(!S.profile&&!S.obSkipped)openOb();
}
hot?.ready?hot.ready(start):start(hot?.data);
if('serviceWorker' in navigator&&location.protocol==='https:'&&!hot){navigator.serviceWorker.register('sw.js').catch(()=>{})}
