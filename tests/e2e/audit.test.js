// Ecosystem audit fixes (Dec 2026): food limits, eating support, backups with a passphrase, privacy and family links, CSP.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs');
const {serve,open,load}=require('./helpers');
async function withPage(o,fn){const r=await open(o);try{await fn(r)}finally{await r.browser.close()}}
let srv,base;
test.before(async()=>{srv=await serve(0);base='http://127.0.0.1:'+srv.address().port});
test.after(()=>srv.close());
const day=n=>{const d=new Date(2026,11,19-n,12);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ME=()=>({v:2,started:day(10),obSkipped:true,settings:{name:'',kcal:2100,protein:140,weekly:3,targetWeight:75,unit:'kg'},custom:[],food:[],weights:[{date:day(3),kg:80}],sessions:[],best:0,demo:false});

test('custom food: 99,999 kcal is refused with a clear message, 450 kcal is added',()=>withPage({now:'2026-12-19T10:00'},async({page,errors})=>{
  await load(page,base,ME());
  await page.click('#tabs [data-tab=eat]');await page.click('#v-eat [data-add=Lunch]');await page.click('#sheet summary:has-text("Add your own food")');
  await page.fill('#cName','Pizza');await page.fill('#cK','99999');await page.click('[data-act=customFood]');
  assert.match(await page.locator('#cErr').innerText(),/more than 5,000 kcal/);
  assert.equal(await page.evaluate(()=>S.food.length),0);
  await page.fill('#cK','450');await page.click('[data-act=customFood]');await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>S.food.length),1);assert.equal(await page.evaluate(()=>S.food[0].kcal),450);
  assert.deepEqual(errors,[]);
}));

test('eating support is shown next to calorie and weight tools, by country',()=>withPage({now:'2026-12-19T10:00'},async({page})=>{
  await load(page,base,ME());
  await page.click('#tabs [data-tab=eat]');await page.waitForTimeout(200);
  const eat=await page.locator('.support-note').innerText();assert.match(eat,/Food and body worries/);assert.match(eat,/Beat/);
  await page.click('#tabs [data-tab=progress]');await page.waitForTimeout(200);
  assert.equal(await page.locator('#v-progress .support-note').count(),1);
}));
test('eating support follows the phone region (Ireland: Bodywhys)',()=>withPage({now:'2026-12-19T10:00',locale:'en-IE'},async({page})=>{
  await load(page,base,ME());await page.click('#tabs [data-tab=eat]');await page.waitForTimeout(200);
  assert.match(await page.locator('.support-note').innerText(),/Bodywhys/);
}));

test('backup sheet explains the file; a locked backup needs its passphrase to restore',()=>withPage({now:'2026-12-19T10:00'},async({page})=>{
  await load(page,base,{...ME(),sessions:[{id:'s1',date:day(1),name:'Full body',tid:'x',dur:1800,sets:10,vol:1000,ex:[]}]});
  await page.click('#tabs [data-tab=you]');await page.click('[data-act=settings]');await page.click('[data-act=saveFile]');
  assert.match(await page.locator('#sheet').innerText(),/readable text/);
  await page.click('.fam-lock summary');await page.fill('#famPass','a long passphrase');await page.fill('#famPass2','a long passphrase');
  const [dl]=await Promise.all([page.waitForEvent('download'),page.click('[data-act=backupGo]')]);
  assert.equal(dl.suggestedFilename(),'pulse-fitness-backup-2026-12-19-locked.json');
  const txt=fs.readFileSync(await dl.path(),'utf8');assert.ok(!/sessions|Full body/.test(txt),'contents are encrypted');
  await page.evaluate(()=>{S.sessions=[];save()});
  await page.evaluate(t=>restoreText(t),txt);
  await page.waitForSelector('#famUnlock');await page.fill('#famUnlock','a long passphrase');await page.click('[data-famunlock]');
  await page.waitForSelector('#askYes');await page.click('#askYes');await page.waitForTimeout(200);
  assert.equal(await page.evaluate(()=>S.sessions.length),1);
}));

test('privacy notice and family home are linked; search says it uses Open Food Facts',()=>withPage({now:'2026-12-19T10:00'},async({page})=>{
  await load(page,base,ME());
  await page.click('#tabs [data-tab=you]');await page.waitForTimeout(200);
  assert.equal(await page.locator('#v-you a[href="https://nchain85-boop.github.io/pulse/"]').count(),1);
  await page.click('[data-act=settings]');
  assert.match(await page.locator('#sheet').innerText(),/Open Food Facts/);
  assert.ok(await page.locator('#sheet a[href="https://nchain85-boop.github.io/pulse/privacy.html"]').count()>=1);
}));

test('the streak flame is a real button and the page runs under its Content Security Policy',()=>withPage({now:'2026-12-19T10:00'},async({page,errors})=>{
  await load(page,base,ME());
  assert.equal(await page.locator('#flame').evaluate(el=>el.tagName),'BUTTON');
  assert.ok(await page.evaluate(()=>!!document.querySelector('meta[http-equiv="Content-Security-Policy"]')));
  for(const t of ['train','eat','progress','you','today']){await page.click(`#tabs [data-tab=${t}]`);await page.waitForTimeout(120)}
  assert.deepEqual(errors.filter(e=>/CSP/.test(e)),[]);
}));
