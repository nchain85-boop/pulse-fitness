// The Pulse family: You points to Pulse Rest.
const test=require('node:test'),assert=require('node:assert/strict');
const {serve,open,load}=require('./helpers');
let srv,base;
test.before(async()=>{srv=await serve(0);base='http://127.0.0.1:'+srv.address().port});
test.after(()=>srv.close());

test('You shows a card for Pulse Rest',async()=>{
  const {browser,page}=await open();
  try{
    await load(page,base,null);
    if(await page.locator('[data-obskip]').isVisible())await page.click('[data-obskip]'); // look around with sample data
    await page.waitForTimeout(300);
    await page.click('#tabs [data-tab=you]');await page.waitForTimeout(300);
    const card=page.locator('#v-you .family');
    assert.match(await card.innerText(),/Pulse Rest/);
    assert.equal(await card.locator('a[href="https://nchain85-boop.github.io/pulse-rest/"]').count(),1);
  }finally{await browser.close()}
});
