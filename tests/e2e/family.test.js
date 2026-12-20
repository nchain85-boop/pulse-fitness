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
