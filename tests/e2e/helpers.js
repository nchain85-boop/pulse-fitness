// Shared helpers for the browser journeys: a tiny static server for the repo, a page factory that blocks
// outside requests (fonts, Open Food Facts) and collects console errors and failed requests.
const http=require('http'),fs=require('fs'),path=require('path');
const { chromium }=require('playwright');
const ROOT=path.resolve(__dirname,'../..');
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
function serve(port=0){return new Promise(res=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});s.listen(port,'127.0.0.1',()=>res(s))})}
async function open(o={}){
  const browser=await chromium.launch();
  const ctx=await browser.newContext({bypassCSP:!!o.bypassCSP,viewport:o.viewport||{width:390,height:844},deviceScaleFactor:1,hasTouch:!!o.touch,isMobile:!!o.mobile,colorScheme:o.dark?'dark':'light',reducedMotion:o.reducedMotion?'reduce':'no-preference',locale:o.locale||'en-GB',timezoneId:'Europe/London'});
  if(o.now)await ctx.addInitScript(`{const T=${+new Date(o.now)};const D=Date;class FD extends D{constructor(...a){super(...(a.length?a:[T+(D.now()-START)]))}static now(){return T+(D.now()-START)}};const START=D.now();window.Date=FD;}`);
  const page=await ctx.newPage(),errors=[],failed=[];page.setDefaultTimeout(4000);
  // Any Content Security Policy violation counts as an error, so tests prove the policy doesn't break the app.
  await ctx.addInitScript(()=>document.addEventListener('securitypolicyviolation',e=>console.error('CSP violation: '+e.violatedDirective+' '+e.blockedURI)));
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())});
  page.on('requestfailed',r=>{const u=r.url();if(!/fonts\.g|openfoodfacts/.test(u))failed.push(u)});
  await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await page.route(/openfoodfacts\.org/,r=>o.off?o.off(r):r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({products:[{code:'1',product_name:'Test oat bar',brands:'Brand',nutriments:{'energy-kcal_100g':400,proteins_100g:10,carbohydrates_100g:60,fat_100g:12}}]})}));
  return {browser,ctx,page,errors,failed};
}
// Loads the app with a given saved state (or none) at the server root.
async function load(page,base,state,extra){await page.goto(base+'/index.html');await page.evaluate(([s,x])=>{localStorage.clear();if(s)localStorage.setItem('pulse.v1',JSON.stringify(s));if(x)Object.entries(x).forEach(([k,v])=>localStorage.setItem(k,v))},[state,extra]);await page.goto(base+'/index.html');await page.waitForTimeout(400)}
module.exports={serve,open,load,ROOT};
