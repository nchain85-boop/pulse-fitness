// Pulse and Pulse Rest share the github.io origin, so Pulse's service worker must only clear its own caches.
const test=require('node:test'),assert=require('node:assert/strict');
const {serve,open}=require('./helpers');
let srv,base;
test.before(async()=>{srv=await serve(0);base='http://127.0.0.1:'+srv.address().port});
test.after(()=>srv.close());

test("sw keeps other apps' caches",async()=>{
  const {browser,page}=await open();
  try{
    // Make the caches before any worker exists on this origin, then let the app install its worker.
    await page.goto(base+'/icons/icon-192.png');
    await page.evaluate(async()=>{await caches.open('pulse-rest-1');await caches.open('pulse-v0')});
    await page.goto(base+'/index.html');
    const keys=await page.evaluate(async()=>{
      const reg=await navigator.serviceWorker.register('sw.js');
      const w=reg.installing||reg.waiting||reg.active;
      if(w.state!=='activated')await new Promise(res=>w.addEventListener('statechange',()=>{if(w.state==='activated')res()}));
      return caches.keys();
    });
    assert.ok(keys.includes('pulse-rest-1'),'other app cache kept: '+keys);
    assert.ok(!keys.includes('pulse-v0'),'old Pulse cache removed: '+keys);
  }finally{await browser.close()}
});
