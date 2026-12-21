// Automated accessibility checks with axe-core on each tab, the setup flow and the main sheets,
// plus checks that background content is inert behind overlays and touch targets are at least 44px.
const test=require('node:test'),assert=require('node:assert/strict'),path=require('path');
const {serve,open,load}=require('./helpers');
const AXE=require.resolve('axe-core/axe.min.js');
let srv,base;
test.before(async()=>{srv=await serve(0);base='http://127.0.0.1:'+srv.address().port});
test.after(()=>srv.close());
async function withPage(o,fn){const r=await open({...o,bypassCSP:true});try{await fn(r)}finally{await r.browser.close()}}
const S0={v:2,started:'2026-11-01',settings:{name:'Sam',kcal:2200,protein:150,weekly:3,targetWeight:80,unit:'kg',water:2500},profile:{goal:'muscle',sex:'m',age:35,height:180,weight:82,act:1.375,days:3,equip:'gym',diet:'bal'},plan:{days:['upper',null,'legs',null,'full',null,null],diet:'bal',start:'2026-11-02'},custom:[],sessions:[{id:'a',date:'2026-12-16',name:'Leg day',tid:'legs',dur:2400,sets:4,vol:900,ex:[{n:'Back squat',sets:[{r:6,kg:60}]}]}],food:[{id:'f',date:'2026-12-18',meal:'Lunch',name:'Apple, medium',kcal:95,p:0,c:25,f:0}],weights:[{date:'2026-12-10',kg:82.4},{date:'2026-12-17',kg:82}],prs:{'Back squat':{k:'kg',v:60,date:'2026-12-16'}},best:2,demo:false,obSkipped:true};
async function axe(page,label){
  await page.addScriptTag({path:AXE});
  const r=await page.evaluate(async()=>{const res=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},resultTypes:['violations']});return res.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>`${v.id}: ${v.nodes.slice(0,3).map(n=>n.target.join(' ')).join(' | ')}`)});
  assert.deepEqual(r,[],`${label}: ${r.join('\n')}`);
}
for(const dark of [false,true])
test(`axe: every tab${dark?' (dark)':''} has no serious or critical issues`,()=>withPage({now:'2026-12-18T10:00:00',dark,reducedMotion:true},async({page,errors})=>{
  await load(page,base,S0);
  for(const t of ['today','train','eat','progress','you']){await page.click(`#tabs [data-tab=${t}]`);await page.waitForTimeout(300);await axe(page,t)}
  assert.deepEqual(errors,[]);
}));
test('axe: setup flow, food sheet, workout and builder',()=>withPage({now:'2026-12-18T10:00:00',reducedMotion:true},async({page})=>{
  await load(page,base,null);await axe(page,'welcome');
  await page.click('[data-obnext]');await page.click('[data-obpick=goal][data-v=fit]');await page.waitForTimeout(450);await axe(page,'about you');
  await page.click('[data-obskip]').catch(()=>{});
  await load(page,base,S0);
  await page.click('[data-act=food]').catch(async()=>{await page.click('#tabs [data-tab=eat]');await page.click('#v-eat [data-add=Lunch]')});await page.waitForTimeout(300);await axe(page,'food sheet');
  await page.keyboard.press('Escape');await page.click('#tabs [data-tab=train]');await page.click('#v-train [data-act=build]');await page.waitForTimeout(300);await axe(page,'builder');
  await page.click('[data-act=bAdd]');await page.waitForTimeout(200);await axe(page,'builder picker');
}));
test('overlays make the background inert and return focus; targets are at least 44px',()=>withPage({now:'2026-12-18T10:00:00',reducedMotion:true},async({page})=>{
  await load(page,base,S0);
  await page.focus('#v-today [data-start]');await page.keyboard.press('Enter');await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.querySelector('.app').inert&&document.querySelector('nav.tabs').inert),true);
  assert.equal(await page.evaluate(()=>!!document.activeElement.closest('#sess')),true);
  // Tab never leaves the workout
  for(let i=0;i<40;i++)await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>!!document.activeElement.closest('#sess,#rest')),true);
  await page.click('#sess [data-act=quit]');await page.click('#askYes');await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>document.querySelector('.app').inert),false);
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset?.start||''),'full');
  const small=await page.evaluate(()=>[...document.querySelectorAll('#v-today button, nav.tabs button')].filter(b=>b.offsetParent&&!b.closest('.chips')).map(b=>{const r=b.getBoundingClientRect();return [b.textContent.trim().slice(0,20)||b.getAttribute('aria-label'),Math.round(r.width),Math.round(r.height)]}).filter(([,w,h])=>w<44||h<44));
  assert.deepEqual(small,[]);
}));
test('numbers are read as real values, not digit reels',()=>withPage({now:'2026-12-18T10:00:00'},async({page})=>{
  await load(page,base,S0);await page.waitForTimeout(600);
  const t=await page.evaluate(()=>{const b=document.querySelector('#v-today .rings .mid b');return {vh:b.querySelector('.vh')?.textContent,hidden:b.querySelector('.odw')?.getAttribute('aria-hidden')}});
  assert.equal(t.vh,'2,105');assert.equal(t.hidden,'true');
}));

// Stricter pass added after the Dec 2026 audit: best-practice rules at every impact level (including the
// "region" landmark rule) on every tab, and every icon either labelled (role="img") or hidden from screen readers.
test('axe best practice on every tab; every svg labelled or hidden',()=>withPage({now:'2026-12-19T10:00:00',reducedMotion:true},async({page})=>{
  await load(page,base,S0);
  for(const t of ['today','train','eat','progress','you']){await page.click(`#tabs [data-tab=${t}]`);await page.waitForTimeout(250);await page.addScriptTag({path:AXE});
    const r=await page.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice'],resultTypes:['violations']})).violations.map(v=>v.impact+' '+v.id+': '+v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(' | ')));
    assert.deepEqual(r,[],t);
    const bare=await page.evaluate(()=>[...document.querySelectorAll('svg')].filter(s=>s.getAttribute('role')!=='img'&&!s.closest('[aria-hidden=true]')&&s.getClientRects().length).map(s=>s.parentElement.outerHTML.slice(0,80)));
    assert.deepEqual(bare,[],t+': unlabelled svg')}
}));
