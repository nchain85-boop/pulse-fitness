// The Pulse family: You points to Pulse Rest and Pulse Money; backups are tagged so the apps can tell them apart.
const test=require('node:test'),assert=require('node:assert/strict');
const {serve,open,load}=require('./helpers');
let srv,base;
test.before(async()=>{srv=await serve(0);base='http://127.0.0.1:'+srv.address().port});
test.after(()=>srv.close());

test('You lists Pulse Rest and Pulse Money',async()=>{
  const {browser,page}=await open();
  try{
    await load(page,base,null);
    if(await page.locator('[data-obskip]').isVisible())await page.click('[data-obskip]'); // look around with sample data
    await page.waitForTimeout(300);
    await page.click('#tabs [data-tab=you]');await page.waitForTimeout(300);
    const you=page.locator('#v-you');
    assert.equal(await you.locator('.family').count(),2);
    for(const app of ['rest','money'])assert.equal(await you.locator(`.family a[href="https://nchain85-boop.github.io/pulse-${app}/"]`).count(),1,app);
    assert.match(await page.evaluate(()=>backupText()),/^\{"app":"pulse"/);
    await page.evaluate(()=>restoreText(JSON.stringify({app:'pulse-money',settings:{},spends:[]})));
    assert.match(await page.locator('#toastT').innerText(),/from Pulse Money/);
  }finally{await browser.close()}
});

const day=n=>{const d=new Date(2026,11,19-n,12);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ses=d=>({id:'s'+d,date:d,name:'Full body',tid:'x',dur:1800,sets:10,vol:1000,ex:[]});
const ME=()=>({v:2,started:day(16),obSkipped:true,settings:{name:'',kcal:2100,protein:140,weekly:3,targetWeight:75,unit:'kg'},custom:[],food:[],weights:[],best:0,demo:false,
  sessions:[...Array(8)].map((_,i)=>ses(day(2*i+2)))});
const restDays={};for(let i=0;i<=16;i++)restDays[day(i)]={sleep:(i+1)%2===0?540:480,mood:i%2===0?4.5:3};

test('Today shows Rest and Money, insights, and Pulse shares training days',async()=>{
  const {browser,page,errors}=await open({now:'2026-12-19T10:00'});
  try{
    await load(page,base,ME(),{'pulse-family.v1':JSON.stringify({v:1,apps:{'pulse-rest':{line:'Slept 8h 00m · on schedule',days:restDays,updated:new Date('2026-12-19T08:00').toISOString()}}})});
    const t=await page.locator('#v-today').innerText();
    assert.match(t,/Across Pulse/);assert.match(t,/Slept 8h 00m/);assert.match(t,/Try it for spending and bills/);
    assert.match(t,/nights after a training day have been about 1h 0m longer/);
    const mine=await page.evaluate(()=>JSON.parse(localStorage.getItem('pulse-family.v1')).apps.pulse);
    assert.equal(mine.days[day(2)].trained,1);assert.equal(mine.from,day(16));assert.match(mine.line,/of 3 workouts this week/);
    await page.click('#tabs [data-tab=you]');await page.waitForTimeout(300);
    const y=await page.locator('#v-you').innerText();assert.match(y,/Workout time/);assert.match(y,/Mon, Wed, Fri at 6pm/);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

test('sample data is not shared and a family backup restores every app',async()=>{
  const {browser,page}=await open();
  try{
    await load(page,base,null);
    assert.equal(await page.evaluate(()=>!!JSON.parse(localStorage.getItem('pulse-family.v1')||'{"apps":{}}').apps.pulse),false);
    await page.evaluate(()=>restoreText(JSON.stringify({app:'pulse-family',v:1,apps:{pulse:{settings:{},sessions:[]},'pulse-rest':{entries:[]}}})));
    assert.match(await page.locator('#sheet').innerText(),/Pulse Fitness, Pulse Rest/);
  }finally{await browser.close()}
});
