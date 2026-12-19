// Unit tests for the plan engine. Run with: node --test tests/
const test=require('node:test'),assert=require('node:assert/strict');
const PL=require('../js/plan.js');
const A=(o)=>({goal:'lose',sex:'f',age:30,height:165,weight:65,act:1.375,days:3,equip:'db',diet:'bal',...o});

test('the audit case: 15-year-old underweight girl choosing Lose fat gets no restriction',()=>{
  const t=PL.targets(A({age:15,height:160,weight:45,act:1.2}));
  assert.equal(t.kcal,null);assert.equal(t.protein,null);assert.equal(t.tw,null);
  assert.notEqual(t.goal,'lose');assert.ok(t.safety.minor);assert.ok(t.notes.join(' ').includes('under-18s'));
});
test('minors are never offered weight loss, whatever their BMI',()=>{
  for(const w of [45,70,110]){const s=PL.assess(A({age:16,height:170,weight:w}));assert.equal(s.loseAllowed,false);assert.ok(!s.allowedGoals.includes('lose'))}
});
test('minors can still build muscle or get fitter, without a calorie target',()=>{
  const t=PL.targets(A({age:17,goal:'muscle',sex:'m',height:178,weight:68}));assert.equal(t.goal,'muscle');assert.equal(t.kcal,null);
});
test('age 18 counts as an adult',()=>{assert.equal(PL.assess(A({age:18})).minor,false)});
test('underweight adults cannot get a fat-loss plan and stay at maintenance or above',()=>{
  const a=A({age:25,height:170,weight:52});// BMI 18.0
  const s=PL.assess(a);assert.ok(s.underweight);assert.equal(s.loseAllowed,false);
  const t=PL.targets(a);assert.equal(t.goal,'fit');assert.ok(t.kcal>=Math.round(t.tdee/50)*50-50);assert.ok(t.tw>=52);
});
test('BMI exactly 18.5 is not underweight, but near the floor blocks loss',()=>{
  const h=170,w=53.5;const s=PL.assess(A({height:h,weight:w}));
  assert.equal(s.underweight,false);assert.equal(s.nearFloor,true);assert.equal(s.loseAllowed,false);
});
test('goal weight never goes below BMI 18.5 for any adult',()=>{
  for(let w=56;w<=140;w+=3){const a=A({height:170,weight:w}),t=PL.targets(a);if(t.tw!=null)assert.ok(t.tw/(1.7*1.7)>=18.5-1e-9,`w=${w} tw=${t.tw}`)}
});
test('healthy adult losing fat: deficit at most 500 kcal and 20%, above the floor',()=>{
  const a=A({sex:'f',age:30,height:165,weight:68,act:1.55}),t=PL.targets(a);
  assert.equal(t.goal,'lose');assert.ok(t.tdee-t.kcal<=525);assert.ok(t.kcal>=1200);assert.ok(t.kcal>=t.bmr);
});
test('sex-specific floors: men never below 1,500, unspecified never below 1,500, women never below 1,200',()=>{
  const small={age:60,height:150,weight:50,act:1.2,goal:'lose'};
  assert.ok(PL.targets(A({...small,sex:'m'})).kcal>=1500);assert.ok(PL.targets(A({...small,sex:'x'})).kcal>=1500);assert.ok(PL.targets(A({...small,sex:'f'})).kcal>=1200);
});
test('never below estimated resting energy (BMR)',()=>{
  for(const w of [60,80,100,140]){const t=PL.targets(A({sex:'m',age:40,height:180,weight:w,act:1.2}));assert.ok(t.kcal>=t.bmr-25,`w=${w}`)}
});
test('high BMI: realistic first goal and protein based on a reference weight',()=>{
  const a=A({sex:'m',age:45,height:175,weight:130,act:1.2}),t=PL.targets(a);
  assert.ok(t.safety.highBmi);assert.ok(t.tw<130&&t.tw>=120);assert.ok(t.protein<=Math.round(25*1.75*1.75*1.8/5)*5+5);assert.ok(t.notes.some(n=>n.includes('GP')));
});
test('muscle building: surplus capped at 300 kcal',()=>{
  const t=PL.targets(A({goal:'muscle',sex:'m',age:38,height:180,weight:86,act:1.375}));assert.ok(t.kcal-t.tdee<=325);assert.ok(t.kcal>t.tdee);assert.equal(t.tw,88.5);
});
test('validation catches invalid and boundary inputs',()=>{
  assert.equal(PL.validateAbout({age:'12'}).age,'Pulse is for ages 13 and over.');
  assert.equal(PL.validateAbout({age:'13'}).age,'');assert.equal(PL.validateAbout({age:'100'}).age,'');assert.ok(PL.validateAbout({age:'101'}).age);
  assert.ok(PL.validateAbout({age:'30.5'}).age);assert.ok(PL.validateAbout({height:'119'}).height);assert.equal(PL.validateAbout({height:'120'}).height,'');
  assert.ok(PL.validateAbout({weight:'400'}).weight);assert.equal(PL.validateAbout({weight:'300'}).weight,'');assert.equal(PL.validateAbout({age:''}).age,'');
  assert.equal(PL.aboutComplete({sex:'m',age:'30',height:'175',weight:'75'}),true);assert.equal(PL.aboutComplete({sex:'',age:'30',height:'175',weight:'75'}),false);
});
test('week: chosen days are used, dumbbell muscle plan is all dumbbell sessions',()=>{
  const d=PL.buildWeek({goal:'muscle',equip:'db'},[0,2,4]);assert.deepEqual(d,['dbupper',null,'dblower',null,'db',null,null]);
  const d2=PL.buildWeek({goal:'muscle',equip:'db'},[1,3,5,6]);assert.equal(d2.filter(Boolean).length,4);assert.equal(d2[0],null);assert.ok(d2.filter(Boolean).every(x=>x.startsWith('db')));
});
test('week: home users never get gym-only workouts',()=>{
  const gymOnly=['upper','legs','arms'];
  for(const goal of ['lose','muscle','fit','keep'])for(const eq of ['db','bw'])for(let n=2;n<=6;n++){const d=PL.buildWeek({goal,equip:eq},PL.setDayCount([],n));assert.ok(!d.some(x=>gymOnly.includes(x)),`${goal} ${eq} ${n}`);assert.equal(d.filter(Boolean).length,n)}
});
test('setDayCount keeps chosen days and stays within 2 to 6',()=>{
  assert.deepEqual(PL.setDayCount([1,3],3).length,3);assert.ok(PL.setDayCount([1,3],3).includes(1));
  assert.equal(PL.setDayCount([0,1,2,3,4,5],7).length,6);assert.equal(PL.setDayCount([0,1,2],1).length,2);
});
test('week one: days before the start are not missed',()=>{
  const fri=new Date(2026,11,18),days=['db',null,'db',null,'db',null,null];
  const st=PL.weekStrip({days,start:'2026-12-18',sessions:new Set(),today:fri});
  assert.equal(st[0].missed,false);assert.equal(st[0].before,true);assert.equal(st[2].missed,false);assert.equal(st[4].planned,true);
  assert.equal(PL.plannedThisWeek(days,'2026-12-18',fri),1);
});
test('recaps only cover full weeks after the start',()=>{
  const start='2026-12-18';// a Friday
  assert.equal(PL.recapEligible(start,'2026-12-14',new Date(2026,11,21)),false);
  assert.equal(PL.recapEligible(start,'2026-12-21',new Date(2026,11,27)),false);
  assert.equal(PL.recapEligible(start,'2026-12-21',new Date(2026,11,28)),true);
  assert.equal(PL.lastEligibleWeek(start,new Date(2026,11,22)),null);
  assert.equal(PL.firstRecapDate(start),'2026-12-28');assert.equal(PL.firstRecapDate('2026-12-14'),'2026-12-21');
});
test('gentle streak: planned rest days do not break it, a freeze covers one miss a week',()=>{
  const today=new Date(2026,11,18);const act=new Set(['2026-12-18','2026-12-16','2026-12-14']);const rest=new Set(['2026-12-17','2026-12-15']);
  const s=PL.streak({active:k=>act.has(k),rest:k=>rest.has(k),today});assert.equal(s.cur,5);
  const s2=PL.streak({active:k=>act.has(k),today});assert.equal(s2.cur,2);assert.equal(s2.frozen.size,1);// old behaviour without rest days
  const s3=PL.streak({active:k=>false,rest:k=>true,today});assert.equal(s3.cur,0);
});
test('finish line never claims 0 kg for bodyweight sessions',()=>{
  const l=PL.finishLine({vol:0,sets:6,bodyweight:true});assert.ok(!/0 kg/.test(l));assert.equal(l,'6 sets of bodyweight work done.');
  assert.equal(PL.finishLine({first:true,vol:0,sets:3}),'First workout done. The first one is the hardest.');
  assert.ok(PL.finishLine({prs:1,sets:3}).startsWith('1 new personal record'));
  assert.equal(PL.finishLine({vol:1250,sets:12,unit:'kg'}),'1,250 kg lifted across 12 sets.');
});
test('plural and nice axis',()=>{
  assert.equal(PL.plural(1,'minute'),'1 minute');assert.equal(PL.plural(2,'minute'),'2 minutes');assert.equal(PL.plural(1,'glass','glasses'),'1 glass');
  assert.equal(PL.niceMax(2970),3000);assert.equal(PL.niceMax(1485),1500);assert.equal(PL.niceMax(0),1);
});
test('short on time keeps the main lifts with 2 sets',()=>{
  const w={id:'db',name:'Dumbbell total body',tag:'Strength',min:40,ex:[['Dumbbell squat',3,12,12],['Dumbbell floor press',3,10,14],['One-arm row',3,10,14],['Reverse lunge',3,10,10]]};
  const s=PL.shortVersion(w);assert.equal(s.ex.length,3);assert.ok(s.ex.every(e=>e[1]===2));assert.equal(s.base,'db');assert.equal(s.ex[0][0],'Dumbbell squat');assert.ok(s.note.length>10);
});
test('adaptive week: too hard reduces by one, too easy adds one, never past limits',()=>{
  let r=PL.adaptWeek({days:4,last:{planned:4,done:3,feel:-1}});assert.equal(r.newDays,3);assert.ok(r.changes[0].text.includes('too hard'));
  r=PL.adaptWeek({days:2,last:{planned:2,done:1,feel:-1}});assert.equal(r.newDays,null);assert.equal(r.deload,true);
  r=PL.adaptWeek({days:3,last:{planned:3,done:3,feel:1}});assert.equal(r.newDays,4);
  r=PL.adaptWeek({days:6,last:{planned:6,done:6,feel:1}});assert.equal(r.newDays,null);
});
test('adaptive week: missed sessions are not punished in one week, two weeks of struggle lighten the plan',()=>{
  let r=PL.adaptWeek({days:4,last:{planned:4,done:1,feel:null},history:[{planned:4,done:1}]});assert.equal(r.newDays,null);
  r=PL.adaptWeek({days:4,last:{planned:4,done:1},history:[{planned:4,done:1},{planned:4,done:0}]});assert.equal(r.newDays,3);assert.ok(!/fail|lazy|miss/i.test(r.changes[0].text));
});
test('adaptive week: deload after four full weeks, explained progression otherwise',()=>{
  const full={planned:3,done:3};let r=PL.adaptWeek({days:3,last:{...full,feel:0},history:[full,full,full,full]});assert.equal(r.deload,true);
  r=PL.adaptWeek({days:3,last:{...full,feel:0},history:[full,full,full,full],lastDeload:3});assert.equal(r.deload,false);
  r=PL.adaptWeek({days:3,last:{...full,feel:0},history:[full],progressed:['Goblet squat']});assert.equal(r.changes[0].kind,'progress');assert.ok(r.changes[0].text.includes('Goblet squat'));
  r=PL.adaptWeek({days:3,last:{planned:0,done:0}});assert.equal(r.changes[0].kind,'none');
});
