// Browser journeys A to J from the implementation brief. Run with: npm run test:e2e
const test=require('node:test'),assert=require('node:assert/strict');
const {serve,open,load}=require('./helpers');
async function withPage(o,fn){const r=await open(o);try{await fn(r)}finally{await r.browser.close()}}
let srv,base;
test.before(async()=>{srv=await serve(0);base='http://127.0.0.1:'+srv.address().port});
test.after(()=>srv.close());
const NOW='2026-12-18T10:00:00'; // a Friday
async function onboard(page,a){
  await page.click('[data-obnext]');
  await page.click(`[data-obpick=goal][data-v=${a.goal}]`);await page.waitForTimeout(450);
  if(a.unit==='lb')await page.click('[data-obunit=lb]');
  await page.click(`[data-obpick=sex][data-v=${a.sex}]`);
  await page.fill('#obAge',String(a.age));
  if(a.unit==='lb'){await page.fill('#obFt',String(a.ft));await page.fill('#obIn',String(a.inch));await page.fill('#obLb',String(a.lb))}
  else{await page.fill('#obH',String(a.h));await page.fill('#obW',String(a.w))}
  await page.click('[data-obnext]');
}
async function finishSetup(page,o={}){
  await page.click(`[data-obpick=act][data-v="${o.act||1.375}"]`);await page.waitForTimeout(450);
  if(o.days){for(const i of [0,1,2,3,4,5,6]){const on=await page.locator(`[data-obday="${i}"]`).getAttribute('aria-pressed')==='true';if(on!==o.days.includes(i))await page.click(`[data-obday="${i}"]`)}}
  await page.click('[data-obnext]');
  await page.click(`[data-obpick=equip][data-v=${o.equip||'gym'}]`);await page.waitForTimeout(450);
  await page.click(`[data-obpick=diet][data-v=${o.diet||'hp'}]`);await page.waitForSelector('[data-obdone]',{timeout:6000});await page.waitForTimeout(300);
}
const state=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('pulse.v1')));

test('A: new user setup builds a plan and lands on Today',()=>withPage({now:NOW},async({page,errors,failed})=>{
  await load(page,base,null);
  await onboard(page,{goal:'muscle',sex:'m',age:38,h:180,w:86});
  await finishSetup(page,{equip:'db',days:[0,2,4]});
  const res=await page.locator('#obw').innerText();
  assert.match(res,/calories a day/);assert.match(res,/first weekly recap arrives on Monday 28 December/);
  await page.click('[data-obdone]');await page.waitForTimeout(500);
  const S=await state(page);
  assert.equal(S.plan.start,'2026-12-18');assert.deepEqual(S.plan.days,['dbupper',null,'dblower',null,'db',null,null]);
  assert.ok(S.settings.kcal>=1500);
  const today=await page.locator('#v-today').innerText();
  assert.match(today,/Up next · Today/);assert.match(today,/Dumbbell total body/);
  assert.match(today,/0 of 1 planned session/); // Mon and Wed were before the start
  assert.doesNotMatch(today,/Streak freeze/); // no streak yet
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  }));

test('B: safety edge case, a 15-year-old asking to lose fat gets no targets',()=>withPage({now:NOW},async({page,errors,failed})=>{
  await load(page,base,null);
  await onboard(page,{goal:'lose',sex:'f',age:15,h:160,w:45});
  const t=await page.locator('#obw').innerText();
  assert.match(t,/A plan that fits your age/);assert.match(t,/under-18s/);
  assert.equal(await page.locator('[data-obpick=goal][data-v=lose]').count(),0);
  await page.click('[data-obpick=goal][data-v=fit]');await page.waitForTimeout(450);
  await finishSetup(page,{equip:'bw'});
  const res=await page.locator('#obw').innerText();
  assert.match(res,/Not set/);assert.doesNotMatch(res,/1,200/);
  await page.click('[data-obdone]');await page.waitForTimeout(400);
  const S=await state(page);
  assert.equal(S.settings.kcal,null);assert.equal(S.settings.targetWeight,null);assert.equal(S.profile.goal,'fit');
  assert.match(await page.locator('#v-today').innerText(),/kcal eaten/);
  assert.deepEqual(errors,[]);}));

test('B2: underweight adult choosing lose is offered other goals; validation explains Continue',()=>withPage({now:NOW},async({page,errors,failed})=>{
  await load(page,base,null);
  await page.click('[data-obnext]');await page.click('[data-obpick=goal][data-v=lose]');await page.waitForTimeout(450);
  assert.match(await page.locator('#obHint').innerText(),/Add your sex, age, height and weight/);
  await page.fill('#obAge','5');await page.locator('#obAge').blur();
  assert.match(await page.locator('#err-age').innerText(),/13 and over/);
  await page.click('[data-obpick=sex][data-v=f]');await page.fill('#obAge','30');await page.fill('#obH','170');await page.fill('#obW','50');
  await page.click('[data-obnext]');
  assert.match(await page.locator('#obw').innerText(),/safer goal/);
  assert.equal(await page.locator('[data-obpick=goal][data-v=lose]').count(),0);
  assert.deepEqual(errors,[]);}));

test('F2: tapping Continue right after a pick never skips a question',()=>withPage({now:NOW},async({page,errors,failed})=>{
  await load(page,base,null);
  await onboard(page,{goal:'fit',sex:'m',age:40,h:178,w:80});
  await page.click('[data-obpick=act][data-v="1.2"]');await page.click('[data-obnext]');
  await page.waitForTimeout(600);
  assert.match(await page.locator('#obw h2').innerText(),/Which days can you train/);
  }));

function demoState(over={}){return {v:2,started:'2026-11-01',settings:{name:'Sam',kcal:2200,protein:150,weekly:3,targetWeight:80,unit:'kg',water:2500},profile:{goal:'muscle',sex:'m',age:35,height:180,weight:82,act:1.375,days:3,equip:'gym',diet:'bal'},plan:{days:['upper',null,'legs',null,'full',null,null],diet:'bal',start:'2026-11-02'},custom:[],sessions:[],food:[],weights:[],best:0,demo:false,obSkipped:true,...over}}

test('C: first workout, early-finish check, contextual finish copy and Up next moves on',()=>withPage({now:NOW},async({page,errors,failed})=>{
  await load(page,base,demoState());
  await page.click('#v-today [data-start=full]');await page.waitForTimeout(400);
  await page.click('[data-tick="0.0"]');await page.click('#sess [data-act=finish]');
  assert.match(await page.locator('#sheet').innerText(),/Finish early\?/);
  await page.click('#askYes');await page.waitForTimeout(3200);
  const fin=await page.locator('#sheet').innerText();
  assert.match(fin,/First workout done/);assert.doesNotMatch(fin,/0 kg/);
  await page.click('#sheet [data-act=close]');await page.waitForTimeout(300);
  const today=await page.locator('#v-today').innerText();
  assert.match(today,/Done today/);assert.match(today,/Next: Monday/);
  assert.equal(await page.locator('#v-today .hero-wk[data-start=full]').count(),0);
  assert.deepEqual(errors,[]);}));

test('D: food log with portion picker, quick add and undo',()=>withPage({now:NOW},async({page,errors,failed})=>{
  await load(page,base,demoState());
  await page.click('#tabs [data-tab=eat]');await page.click('#v-eat [data-add=Lunch]');
  await page.fill('#fSearch','banana');await page.waitForTimeout(300);
  await page.click('#flist [data-fi="0"]');
  assert.match(await page.locator('#fpanel').innerText(),/How much/);
  await page.click('#fpanel [data-portion="2"]');await page.click('[data-act=fAdd]');await page.waitForTimeout(300);
  let S=await state(page);assert.equal(S.food.length,1);assert.match(S.food[0].name,/Banana.*\(2×\)/);assert.equal(S.food[0].kcal,210);
  await page.click('#toastU');await page.waitForTimeout(200);
  S=await state(page);assert.equal(S.food.length,0);
  await page.click('#flist [data-qa="0"]');await page.waitForTimeout(200);
  S=await state(page);assert.equal(S.food.length,1);assert.equal(S.food[0].kcal,105);
  // online search error is honest and offers retry
  await page.fill('#fSearch','oat bar');await page.waitForFunction(()=>/Test oat bar|No products/.test(document.querySelector('#offBox')?.innerText||''),null,{timeout:9000});
  assert.match(await page.locator('#offBox').innerText(),/Test oat bar|No products/);
  assert.deepEqual(errors,[]);}));

test('E: midweek start shows no missed days and no recap yet',()=>withPage({now:NOW},async({page,errors,failed})=>{
  await load(page,base,demoState({started:'2026-12-17',plan:{days:['upper',null,'legs',null,'full',null,null],diet:'bal',start:'2026-12-17'}}));
  const t=await page.locator('#v-today').innerText();
  assert.match(t,/0 of 1 planned session/);assert.match(t,/first weekly recap arrives on Monday 28 December/);
  assert.doesNotMatch(t,/Weekly recap ·/);
  assert.equal(await page.locator('#v-today .dot.pre').count(),3); // Mon to Wed were before the start
  }));

test('F: change one plan answer shows what changes before saving',()=>withPage({now:NOW},async({page,errors,failed})=>{
  await load(page,base,demoState());
  await page.click('#tabs [data-tab=you]');await page.click('#v-you [data-act=plan]');
  await page.click('[data-planedit="5"]');await page.click('[data-obpick=equip][data-v=bw]');await page.waitForTimeout(450);
  const r=await page.locator('#obw').innerText();assert.match(r,/What changes/);
  let S=await state(page);assert.equal(S.profile.equip,'gym');
  await page.click('[data-obsave]');await page.waitForTimeout(300);
  S=await state(page);assert.equal(S.profile.equip,'bw');
  assert.ok(S.plan.days.filter(Boolean).every(id=>['bwupper','glutes','bw'].includes(id)));
  assert.equal(S.plan.start,'2026-11-02');
  assert.deepEqual(errors,[]);}));

test('G: adaptive week suggests one change and can be accepted then undone',()=>withPage({now:'2026-12-14T09:00:00'},async({page,errors})=>{
  const sessions=['2026-12-07','2026-12-09','2026-12-11'].map(d=>({id:d,date:d,name:'x',tid:'upper',dur:1800,sets:10,vol:0,ex:[]}));
  await load(page,base,demoState({sessions,feel:{'2026-12-07':1}}));
  const t=await page.locator('#v-today').innerText();assert.match(t,/adds one \(4 sessions\)/);
  await page.click('[data-act=adaptYes]');await page.waitForTimeout(200);
  let S=await state(page);assert.equal(S.plan.days.filter(Boolean).length,4);
  await page.click('#v-today [data-act=adaptUndo]');await page.waitForTimeout(200);
  S=await state(page);assert.equal(S.plan.days.filter(Boolean).length,3);
  assert.deepEqual(errors,[]);}));

test('H: settings sheet changes units and theme, and closes with Escape and focus returns',()=>withPage({now:NOW},async({page,errors,failed})=>{
  await load(page,base,demoState());
  await page.click('#tabs [data-tab=you]');await page.click('#v-you [data-act=settings]');
  await page.click('[data-units=lb]');await page.click('[data-thm=dark]');await page.click('[data-accent=ocean]');
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark');
  assert.equal(await page.evaluate(()=>document.querySelector('.app').inert),true);
  await page.keyboard.press('Escape');await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.act),'settings');
  const S=await state(page);assert.equal(S.settings.unit,'lb');assert.equal(S.settings.accent,'ocean');
  assert.deepEqual(errors,[]);}));

for(const [w,h] of [[390,844],[768,1024],[1366,900]])for(const dark of [false,true])
test(`I: responsive ${w}x${h}${dark?' dark':''} has no horizontal overflow on any tab`,()=>withPage({now:NOW,viewport:{width:w,height:h},dark},async({page,errors,failed})=>{
  await load(page,base,demoState());
  for(const t of ['today','train','eat','progress','you']){await page.click(`#tabs [data-tab=${t}]`);await page.waitForTimeout(700);
    const over=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);assert.ok(over<=1,`${t} overflows by ${over}px`)}
  assert.deepEqual(errors,[]);}));

test('J: existing v1 data migrates without losing history, and unsafe targets are corrected',async()=>{
  const old0={settings:{name:'Kim',kcal:1200,protein:90,weekly:3,targetWeight:42,unit:'kg'},profile:{goal:'lose',sex:'f',age:15,height:160,weight:45,act:1.375,days:3,equip:'bw',diet:'bal'},plan:{days:['bw',null,'hiit',null,'bw',null,null],diet:'bal'},custom:[],sessions:[{id:'a',date:'2026-12-01',name:'Bodyweight full body',tid:'bw',dur:1500,sets:12,vol:0,ex:[{n:'Squat',sets:[{r:15,kg:0}]}]}],food:[{id:'f',date:'2026-12-01',meal:'Lunch',name:'Apple',kcal:95,p:0,c:25,f:0}],weights:[{date:'2026-12-01',kg:45}],best:4,demo:false};
  await withPage({now:NOW},async({page,errors})=>{const old=old0;
  await load(page,base,old);
  const S=await state(page);
  assert.equal(S.sessions.length,1);assert.equal(S.food.length,1);assert.equal(S.best,4);
  assert.equal(S.settings.kcal,null);assert.equal(S.profile.goal,'fit');assert.equal(S.safetyPrev.kcal,1200);
  assert.equal(S.started,'2026-12-01');assert.ok(S.plan.start);
  assert.ok(await page.evaluate(()=>!!localStorage.getItem('pulse.v1.pre-v2')));
  assert.match(await page.locator('#v-today').innerText(),/We updated your plan/);
  assert.deepEqual(errors,[]);});});

test('K: one-tap meal from the plan, edit it, and a 15-minute workout logs as the base workout',()=>withPage({now:NOW},async({page,errors})=>{
  await load(page,base,demoState());
  await page.click('#v-today [data-planmeal=Breakfast]');await page.waitForTimeout(200);
  let S=await state(page);assert.ok(S.food.length>=2);assert.ok(S.food.every(f=>f.meal==='Breakfast'&&f.plan==='bal'));
  await page.click('#tabs [data-tab=eat]');await page.click('#v-eat [data-edfood]');
  await page.fill('#eK','123');await page.click('[data-act=eSave]');await page.waitForTimeout(200);
  S=await state(page);assert.ok(S.food.some(f=>f.kcal===123));
  await page.click('#tabs [data-tab=today]');await page.click('#v-today [data-start="short-full"]');await page.waitForTimeout(300);
  assert.equal(await page.locator('#sess .ex').count(),3);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)await page.click(`[data-tick="${i}.${j}"]`);
  await page.click('#restSkip').catch(()=>{});
  await page.click('#sess [data-act=finish]');await page.waitForTimeout(3200);
  S=await state(page);const ses=S.sessions.at(-1);assert.equal(ses.tid,'full');assert.equal(ses.short,true);
  assert.match(await page.locator('#sheet').innerText(),/First workout done|Short on time/);
  assert.deepEqual(errors,[]);
}));
test('rolling numbers keep full digit width when they start inside a scaled-up card',()=>withPage({now:NOW},async({page})=>{
  await load(page,base,null);
  const r=await page.evaluate(async()=>{
    const k=document.createElement('div');k.className='kpi';k.style.transform='scale(.4)';
    const b=document.createElement('b');k.appendChild(b);document.body.appendChild(k);
    countUp(b,15);await new Promise(res=>setTimeout(res,100));k.style.transform='';
    const ref=document.createElement('b');ref.style.cssText='display:inline-block;font:800 26px Outfit';ref.textContent='5';k.appendChild(ref);
    const ods=[...b.querySelectorAll('.od')].map(o=>parseFloat(o.style.width));
    return {ods,ref:ref.offsetWidth};
  });
  assert.equal(r.ods.length,2);
  for(const w of r.ods)assert.ok(w>r.ref*0.6,`digit box ${w}px is clipped (a "5" is ${r.ref}px)`);
}));
