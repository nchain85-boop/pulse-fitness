/* ---------- plan engine: pure logic, no DOM ----------
   Everything here is deterministic and tested in tests/plan.test.js.
   Loaded in the browser as a classic script (exposes the global PL) and in Node with require(). */
var PL=(function(){
  /* ---- dates (local, so this file has no dependency on core.js) ---- */
  const pad=n=>String(n).padStart(2,'0');
  const K=(d)=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const P=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
  const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
  const WS=(d)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());return add(x,-((x.getDay()+6)%7))};
  const dayIdx=d=>(d.getDay()+6)%7; // 0 = Monday

  /* ---- safety rules ----
     These are conservative guardrails, not clinical advice. Sources:
     - Adult BMI below 18.5 is underweight (WHO). Adult BMI cut-offs do not apply under 18; the NHS uses
       age- and sex-specific centiles for children and teenagers, so Pulse does not set calorie or weight
       targets for under-18s.
     - A safe rate of weight loss is about 0.5 to 1 kg a week (NHS). A deficit of about 500 kcal a day gives
       roughly 0.5 kg a week, so Pulse never sets a deficit larger than 500 kcal or 20% of energy needs.
     - Without medical supervision, intake should not usually go below about 1,200 kcal a day for women and
       1,500 kcal for men (US National Institutes of Health; Harvard Health). Pulse uses 1,500 when sex is
       not given, and never sets a target below the person's estimated resting energy (BMR).
     - Energy needs use the Mifflin-St Jeor equation, which is validated for adults only. */
  const SAFETY={minAge:13,adultAge:18,maxAge:100,bmiUnder:18.5,bmiHigh:40,
    floorKcal:{m:1500,f:1200,x:1500},maxDeficit:500,maxDeficitPct:.2,maxSurplus:300,surplusPct:.1,
    nearFloorKg:2,proteinPerKg:{lose:1.8,muscle:1.8,fit:1.4,keep:1.4},proteinRefBmi:25};
  const LIMITS={age:[13,100],height:[120,230],weight:[30,300]};

  const num=v=>v===''||v==null?NaN:+v;
  function bmi(hCm,wKg){const h=num(hCm)/100,w=num(wKg);return h>0&&w>0?w/(h*h):NaN}
  const weightAtBmi=(b,hCm)=>b*Math.pow(num(hCm)/100,2);

  /* Returns field errors for the About you step. Empty string = fine. Untouched empty fields return ''. */
  function validateAbout(a,imp){
    const e={sex:'',age:'',height:'',weight:''},age=num(a.age),h=num(a.height),w=num(a.weight);
    if(a.age!==''&&a.age!=null){if(!Number.isFinite(age)||age!==Math.floor(age))e.age='Enter your age in whole years.';else if(age<LIMITS.age[0])e.age='Pulse is for ages 13 and over.';else if(age>LIMITS.age[1])e.age='Enter an age up to 100.'}
    if(a.height!==''&&a.height!=null&&!(h>=LIMITS.height[0]&&h<=LIMITS.height[1]))e.height=imp?'Enter a height between 3 ft 11 in and 7 ft 6 in.':'Enter a height between 120 and 230 cm.';
    if(a.weight!==''&&a.weight!=null&&!(w>=LIMITS.weight[0]&&w<=LIMITS.weight[1]))e.weight=imp?'Enter a weight between 66 and 661 lb.':'Enter a weight between 30 and 300 kg.';
    return e;
  }
  function aboutComplete(a){const e=validateAbout(a);return !!a.sex&&a.age!==''&&a.height!==''&&a.weight!==''&&!e.age&&!e.height&&!e.weight}
  function aboutMissing(a){const m=[];if(!a.sex)m.push('sex');if(a.age==='')m.push('age');if(a.height==='')m.push('height');if(a.weight==='')m.push('weight');return m}

  /* Safety assessment for a set of answers. */
  function assess(a){
    const age=num(a.age),b=bmi(a.height,a.weight),w=num(a.weight);
    const minor=age<SAFETY.adultAge,under=!minor&&b<SAFETY.bmiUnder;
    const minW=Math.ceil(weightAtBmi(SAFETY.bmiUnder,a.height)*2)/2;
    const nearFloor=!minor&&!under&&(w-minW)<SAFETY.nearFloorKg;
    const loseAllowed=!minor&&!under&&!nearFloor;
    let reason='';
    if(minor)reason='Pulse doesn\u2019t set weight-loss plans or calorie targets for under-18s. Bodies are still growing, and adult formulas don\u2019t apply.';
    else if(under)reason='Your BMI is below the healthy range (under 18.5), so Pulse won\u2019t set a weight-loss plan.';
    else if(nearFloor)reason='You\u2019re already close to the lower end of a healthy weight for your height, so Pulse won\u2019t set a weight-loss plan.';
    return {age,bmi:b,minor,underweight:under,nearFloor,loseAllowed,minWeight:minW,highBmi:b>=SAFETY.bmiHigh,reason,
      allowedGoals:['lose','muscle','fit','keep'].filter(g=>g!=='lose'||loseAllowed)};
  }
  function bmr(a){const w=num(a.weight),h=num(a.height),age=num(a.age),sx=a.sex==='m'?5:a.sex==='f'?-161:-78;return 10*w+6.25*h-5*age+sx}

  /* Targets with every guardrail applied. kcal, protein and tw are null when Pulse should not set them. */
  function targets(a){
    const s=assess(a),notes=[];let goal=a.goal;
    if(goal==='lose'&&!s.loseAllowed){goal='fit';notes.push(s.reason)}
    const w=num(a.weight),base=bmr(a),tdee=base*(+a.act||1.2);
    if(s.minor){
      notes.push('Calorie targets aren\u2019t set for under-18s. Eat regular, balanced meals and snacks, and talk to a GP or school nurse if you have questions about food or weight.');
      return {kcal:null,protein:null,tw:null,tdee:null,bmr:null,goal,notes,safety:s};
    }
    const floor=Math.max(SAFETY.floorKcal[a.sex]||SAFETY.floorKcal.x,Math.round(base));
    let kcal=tdee;
    if(goal==='lose')kcal=tdee-Math.min(SAFETY.maxDeficit,tdee*SAFETY.maxDeficitPct);
    if(goal==='muscle')kcal=tdee+Math.min(SAFETY.maxSurplus,tdee*SAFETY.surplusPct);
    kcal=Math.round(kcal/50)*50;
    if(kcal<floor){kcal=Math.ceil(floor/50)*50;if(goal==='lose')notes.push('Your target is set at a safe minimum, so weight loss may be slower than 0.5 kg a week.')}
    // Protein per kg, using the weight at BMI 25 when BMI is above 30 so the target isn't inflated.
    const refW=s.bmi>30?weightAtBmi(SAFETY.proteinRefBmi,a.height):w;
    const protein=Math.round(refW*(SAFETY.proteinPerKg[goal]||1.4)/5)*5;
    let tw=w;
    if(goal==='lose')tw=Math.max(s.minWeight,w*.93);
    if(goal==='muscle')tw=w*1.03;
    tw=Math.round(tw*2)/2;
    if(s.underweight)notes.push('Your calories are set to at least maintenance. If you\u2019re worried about your weight or eating, please talk to your GP.');
    if(s.highBmi)notes.push('With a BMI of 40 or more, your GP can offer extra support alongside this plan.');
    return {kcal,protein,tw,tdee:Math.round(tdee),bmr:Math.round(base),goal,notes,safety:s};
  }

  /* ---- training days and weekly plan ---- */
  const SPREAD={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};
  const PREF=[0,2,4,1,3,5,6]; // order to add days in when the count goes up
  function setDayCount(sel,n){
    n=Math.min(6,Math.max(2,n));let s=[...new Set(sel||[])].filter(i=>i>=0&&i<7).sort((a,b)=>a-b);
    if(!s.length)return [...SPREAD[n]];
    while(s.length<n){const i=PREF.find(d=>!s.includes(d));s.push(i);s.sort((a,b)=>a-b)}
    while(s.length>n){ // drop the day whose removal leaves the most even spread
      let best=0,bestGap=-1;s.forEach((d,i)=>{const t=s.filter((_,j)=>j!==i),gaps=t.map((x,j)=>((t[(j+1)%t.length]-x+7)%7)||7),g=Math.min(...gaps);if(g>bestGap){bestGap=g;best=i}});s.splice(best,1)}
    return s;
  }
  const TYPES={muscle:{2:'SS',3:'SSS',4:'SSSS',5:'SSSSM',6:'SSSSSM'},lose:{2:'SC',3:'SCS',4:'SCSC',5:'SCSCS',6:'SCSCSM'},
    fit:{2:'SC',3:'SCK',4:'SCSC',5:'SCSKC',6:'SCSCKM'},keep:{2:'SM',3:'SCM',4:'SCSM',5:'SCSKM',6:'SCSCKM'}};
  const STR={gym:['upper','legs','full'],db:['dbupper','dblower','db'],bw:['bwupper','glutes','bw']};
  const STR2={gym:['full','db'],db:['db','dbupper'],bw:['bw','glutes']};
  /* sel: weekday indices (0 = Mon). Returns 7 slots of workout ids or null. */
  function buildWeek(a,sel){
    const n=Math.min(6,Math.max(2,(sel&&sel.length)||+a.days||3));sel=sel&&sel.length===n?[...sel].sort((x,y)=>x-y):setDayCount(sel,n);
    const types=((TYPES[a.goal]||TYPES.keep)[n]).split(''),sCount=types.filter(t=>t==='S').length,eq=STR[a.equip]?a.equip:'bw';
    const rot=sCount<=2?STR2[eq]:STR[eq];let si=0,ci=0,mi=0;const days=Array(7).fill(null);
    sel.forEach((d,i)=>{const t=types[i];days[d]=t==='S'?rot[si++%rot.length]:t==='C'?['hiit','run'][ci++%2]:t==='K'?'core':['mob','yoga'][mi++%2]});
    return days;
  }
  const selFromDays=days=>days.map((x,i)=>x?i:-1).filter(i=>i>=0);

  /* ---- week one and recaps ---- */
  // Status of each day this week for the week strip. sessions: set of date keys with a workout.
  function weekStrip(o){ // {days, start, sessions:Set, today:Date}
    const ws=WS(o.today),tk=K(o.today);
    return [...Array(7)].map((_,i)=>{const d=add(ws,i),k=K(d),done=o.sessions.has(k),planned=!!(o.days&&o.days[i]);
      const before=o.start&&k<o.start;
      return {k,i,done,planned:planned&&!before,before:!!before&&!done,today:k===tk,past:k<tk,missed:planned&&!before&&!done&&k<tk}});
  }
  function plannedThisWeek(days,start,today){const ws=WS(today);return [...Array(7)].filter((_,i)=>days&&days[i]&&(!start||K(add(ws,i))>=start)).length}
  // A recap covers a full Monday-to-Sunday week that began on or after the tracking start and has ended.
  function recapEligible(start,wsKey,today){if(!start)return false;return wsKey>=start&&K(add(P(wsKey),7))<=K(today)}
  function firstRecapDate(start){const s=P(start),ws=WS(s);return K(K(s)===K(ws)?add(ws,7):add(ws,14))}
  function lastEligibleWeek(start,today){const ws=add(WS(today),-7);return recapEligible(start,K(ws),today)?K(ws):null}

  /* ---- gentle streak ----
     A day keeps the streak if anything was logged. A planned rest day with nothing logged doesn't break it
     and counts once the streak carries on past it. One missed day a week is covered by a streak freeze. */
  function streak(o){ // {active:k=>bool, rest:k=>bool, today:Date}
    let d=o.today,cur=0,pend=[];const frozen=new Set(),restKept=new Set(),usedWk=new Set();
    const todayDone=o.active(K(d));if(!todayDone)d=add(d,-1);
    for(let i=0;i<4000;i++){const k=K(d);
      if(o.active(k)){cur+=1+pend.length;pend.forEach(x=>restKept.add(x));pend=[];d=add(d,-1);continue}
      if(o.rest&&o.rest(k)){pend.push(k);d=add(d,-1);continue}
      const wk=K(WS(d)),prev=add(d,-1);
      if(cur>0&&!usedWk.has(wk)&&o.active(K(prev))){usedWk.add(wk);frozen.add(k);d=prev;continue}
      break}
    const thisWk=K(WS(o.today));
    return {cur,todayDone,frozen,restKept,freezeUsed:[...frozen].some(k=>K(WS(P(k)))===thisWk)};
  }

  /* ---- copy helpers ---- */
  const plural=(n,one,many)=>`${Number(n).toLocaleString('en-GB')} ${n===1?one:(many||one+'s')}`;
  // Finish-screen line chosen from what actually happened, most meaningful first.
  function finishLine(c){ // {first, prs, streak, milestone, weekDone, weekPlanned, vol, unit, sets, bodyweight, short}
    if(c.first)return 'First workout done. The first one is the hardest.';
    if(c.prs>0)return `${plural(c.prs,'new personal record')} today. Nice work.`;
    if(c.milestone)return `${c.streak}-day streak. Keep it going.`;
    if(c.weekPlanned&&c.weekDone>=c.weekPlanned)return c.weekDone===c.weekPlanned?'That\u2019s every planned session this week.':`That\u2019s ${plural(c.weekDone,'session')} this week, more than planned.`;
    if(c.short)return 'Short on time, and you still showed up.';
    if(c.vol>0)return `${Number(c.vol).toLocaleString('en-GB')} ${c.unit||'kg'} lifted across ${plural(c.sets,'set')}.`;
    if(c.bodyweight)return `${plural(c.sets,'set')} of bodyweight work done.`;
    return `${plural(c.sets,'set')} done.`;
  }
  // Round chart axes to friendly numbers: 0, half, max.
  function niceMax(v){if(!(v>0))return 1;const p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;const s=[1,1.5,2,2.5,3,4,5,6,8,10].find(x=>x>=f-1e-9);return s*p}

  /* ---- short on time ----
     Keeps the main lifts (the first exercises of the workout), at most 3 of them, 2 sets each, so the main
     goal of the session stays the same in about 15 minutes. Timed and cardio moves keep their length. */
  function shortVersion(w,minutes){
    minutes=minutes||15;const isSec=n=>/\(sec\)/.test(n);
    const keep=w.ex.slice(0,w.tag==='Cardio'?w.ex.length:3).map(e=>{const sec=isSec(e[0]);return [e[0],w.tag==='Cardio'?Math.max(1,Math.ceil(e[1]/2)):Math.min(2,e[1]),e[2],e[3]]});
    return {...w,id:'short-'+w.id,base:w.id,name:w.name+` (${minutes} min)`,min:minutes,ex:keep,short:true,
      note:`The same main moves in about ${minutes} minutes: ${keep.length} exercise${keep.length===1?'':'s'}, ${w.tag==='Cardio'?'half the rounds':'2 sets each'} and shorter rests. Warm up for a minute first.`};
  }

  /* ---- adaptive week ----
     Looks at last week and suggests at most one small, explained change. Never more than one session up
     or down, never below 2 or above 6, and the person can accept, decline or undo it. */
  function adaptWeek(i){ // {days, goal, last:{planned,done,feel}, history:[{planned,done}] newest first incl. last, lastDeload:weeksAgo|null, progressed:[names]}
    const L=i.last||{},n=i.days,out={changes:[],newDays:null,deload:false};
    if(!L.planned){out.changes.push({kind:'none',text:'Your plan stays the same this week. Pulse will suggest changes once you have a full week of training.'});return out}
    const full=w=>w.planned>0&&w.done>=w.planned,h=i.history||[L];
    const recentFull=h.slice(0,4).length>=4&&h.slice(0,4).every(full);
    const struggling=h.slice(0,2).length>=2&&h.slice(0,2).every(w=>w.planned>0&&w.done<w.planned/2);
    if(L.feel===-1){
      if(n>2){out.newDays=n-1;out.changes.push({kind:'days',from:n,to:n-1,text:`You said last week felt too hard, so this week has one fewer session (${n-1} instead of ${n}).`})}
      else{out.deload=true;out.changes.push({kind:'deload',text:'You said last week felt too hard. This week is lighter: one fewer set on each exercise.'})}
    }else if(recentFull&&!(i.lastDeload!=null&&i.lastDeload<6)){
      out.deload=true;out.changes.push({kind:'deload',text:'Four strong weeks in a row. This week is a lighter recovery week: one fewer set on each exercise, so you come back stronger.'});
    }else if(struggling&&n>2){
      out.newDays=n-1;out.changes.push({kind:'days',from:n,to:n-1,text:`The last two weeks had fewer sessions than planned, so this week fits in one fewer (${n-1} sessions). You can add it back any time.`});
    }else if(L.feel===1&&full(L)){
      if(n<6){out.newDays=n+1;out.changes.push({kind:'days',from:n,to:n+1,text:`You said last week felt too easy and you did every session, so this week adds one (${n+1} sessions).`})}
      else out.changes.push({kind:'progress',text:'You\u2019re already training 6 days a week, so Pulse will raise the weights rather than add a day.'});
    }
    if(full(L)&&(i.progressed||[]).length&&!out.deload){const p=i.progressed.slice(0,3);out.changes.push({kind:'progress',text:`You completed every planned set of ${p.join(', ')}${i.progressed.length>3?' and more':''}, so the targets go up a small step next time.`})}
    if(!out.changes.length)out.changes.push({kind:'none',text:'Last week went to plan, so this week stays the same.'});
    return out;
  }
  const deloadSets=s=>Math.max(1,s-1);

  return {SAFETY,LIMITS,bmi,validateAbout,aboutComplete,aboutMissing,assess,bmr,targets,SPREAD,setDayCount,buildWeek,selFromDays,
    weekStrip,plannedThisWeek,recapEligible,firstRecapDate,lastEligibleWeek,streak,plural,finishLine,niceMax,shortVersion,adaptWeek,deloadSets,
    _d:{K,P,add,WS,dayIdx}};
})();
if(typeof module!=='undefined')module.exports=PL;
