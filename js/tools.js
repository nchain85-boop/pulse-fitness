/* ---------- Open Food Facts ---------- */
const OFF='https://world.openfoodfacts.org',OFFC={};let offT=0,offLast=0,offHits=[];
const OFF_FIELDS='code,product_name,brands,nutriments,serving_quantity,serving_size';
function offItem(p){const n=p.nutriments||{},kcal=+n['energy-kcal_100g']||(+n.energy_100g?+n.energy_100g/4.184:0);return {code:p.code,name:[p.product_name,p.brands?.split(',')[0]].filter(Boolean).join(' · ').slice(0,70)||'Unnamed product',kcal:Math.round(kcal),p:+(+n.proteins_100g||0).toFixed(1),c:+(+n.carbohydrates_100g||0).toFixed(1),f:+(+n.fat_100g||0).toFixed(1),serv:+p.serving_quantity||0,servTxt:p.serving_size||''}}
// Online search with honest states: searching, results, nothing found, offline, can't reach, server error. Each failure offers Retry.
function offBox(inner){return `<div class="offh">From Open Food Facts (online). What you type is sent to their database to search. <a href="${FAM.PRIVACY}#food-search" target="_blank" rel="noopener">Privacy</a></div>${inner}`}
function offSearch(q,now){clearTimeout(offT);const box=$('#offBox');if(!box)return;if(!q||q.length<3){box.innerHTML='';return}
  if(OFFC[q]){offRender(q);return}
  if(navigator.onLine===false){box.innerHTML=offBox(`<div class="empty">You're offline, so online search is paused. The built-in foods above still work.<br><button class="btn alt sm" data-offretry="${esc(q)}" style="margin-top:8px">Try again</button></div>`);return}
  box.innerHTML=offBox(`<div class="empty" role="status"><span class="spin sm" aria-hidden="true"></span> Searching Open Food Facts…</div>`);
  const wait=now?0:Math.max(700,6500-(Date.now()-offLast));
  offT=setTimeout(async()=>{offLast=Date.now();let msg;
    try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),12000);const r=await fetch(`${OFF}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=15&fields=${OFF_FIELDS}`,{signal:ctl.signal});clearTimeout(to);
      if(!r.ok)msg=`Open Food Facts didn't respond properly (error ${r.status}). It may be busy. Try again in a minute.`;
      else{const j=await r.json();OFFC[q]=(j.products||[]).map(offItem).filter(x=>x.kcal>0);offRender(q);return}}
    catch(e){msg=e.name==='AbortError'?'Open Food Facts took too long to answer. Try again in a moment.':navigator.onLine===false?'You went offline. The built-in foods above still work.':'Couldn\u2019t reach Open Food Facts. Your network or this browser may be blocking it. The built-in foods above still work.'}
    const b=$('#offBox'),cur=($('#fSearch')?.value||'').toLowerCase().trim();if(b&&cur===q)b.innerHTML=offBox(`<div class="empty" role="alert">${msg}<br><button class="btn alt sm" data-offretry="${esc(q)}" style="margin-top:8px">Try again</button></div>`)},wait)}
function offRender(q){const box=$('#offBox'),cur=($('#fSearch')?.value||'').toLowerCase().trim();if(!box||cur!==q)return;offHits=OFFC[q]||[];
  box.innerHTML=offBox(offHits.length?`<div class="flist" style="max-height:none">${offHits.map((o,i)=>`<button class="fopt press" data-offi="${i}"><span><b>${esc(o.name)}</b><br><small class="muted">per 100 g · ${o.p}g protein · ${o.c}g carbs</small></span><span>${o.kcal} kcal</span></button>`).join('')}</div>`:`<div class="empty">No products found online for “${esc(q)}”.</div>`)}
function servingSheet(o){
  const g0=o.serv||100;
  openSheet(`<h2 style="font-size:22px">${esc(o.name)}</h2><p class="muted" style="margin-top:-4px">Per 100 g: ${o.kcal} kcal · ${o.p}g protein · ${o.c}g carbs · ${o.f}g fat${o.servTxt?`<br>Serving: ${esc(o.servTxt)}`:''}</p>
   <label class="f">How much did you have? (grams)<input id="servG" type="number" inputmode="decimal" value="${g0}"></label>
   <div class="chips" style="padding:0 0 10px">${[...new Set([o.serv,50,100,150,200].filter(Boolean))].map(g=>`<button class="chip" data-servg="${g}">${g} g</button>`).join('')}</div>
   <div class="kpis" id="servK"></div>
   <div class="chips" style="padding:0 0 10px">${MEALS.map(m=>`<button class="chip ${m===addMeal?'on':''}" data-meal="${m}" aria-pressed="${m===addMeal}">${m}</button>`).join('')}</div>
   <button class="btn wide" data-act="addServ">Add to log</button>`);
  servO=o;servCalc();
}
let servO=null;
function servCalc(){const g=+$('#servG')?.value||0,k=g/100,o=servO;if(!$('#servK'))return;$('#servK').innerHTML=`<div class="kpi" style="background:var(--bg)"><b>${Math.round(o.kcal*k)}</b><span>kcal</span></div><div class="kpi" style="background:var(--bg)"><b>${Math.round(o.p*k)}g</b><span>protein</span></div><div class="kpi" style="background:var(--bg)"><b>${Math.round(o.c*k)}g</b><span>carbs</span></div>`}
/* barcode scanner */
let scanStream=null,scanLoop=0;
async function openScanner(){
  const el=$('#tmr');el.dataset.k='scan';el.innerHTML=`<div class="tm-wrap"><div style="display:flex;justify-content:space-between;align-items:center"><button class="btn sm" style="background:rgba(255,255,255,.18)" data-act="scanClose">Close</button><b>Scan a barcode</b><span style="width:60px"></span></div>
   <div class="scanbox"><video id="scanV" playsinline muted></video><div class="scanline"></div></div><p id="scanMsg" style="text-align:center;opacity:.85">Point your camera at the barcode.</p>
   <div class="row2" style="margin-top:auto;flex-wrap:nowrap"><input id="scanCode" inputmode="numeric" placeholder="Or type the barcode number" style="flex:1;background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)"><button class="btn" style="background:#fff;color:#1d1613" data-act="scanLookup">Find</button></div></div>`;
  showLayer(el);closeSheet();
  const msg=t=>{const m=$('#scanMsg');if(m)m.textContent=t};
  if(!('BarcodeDetector' in window)){msg('Camera scanning is not supported in this browser. Type the barcode number below.');return}
  try{scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});const v=$('#scanV');v.srcObject=scanStream;await v.play();
    const det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});
    const loop=async()=>{if(!scanStream)return;try{const r=await det.detect(v);if(r[0]){vib([30,40,30]);beep(1320,.08);lookupCode(r[0].rawValue);return}}catch(e){}scanLoop=setTimeout(loop,280)};loop();
  }catch(e){msg('The camera is not available here. Type the barcode number below.')}
}
function stopScanner(){clearTimeout(scanLoop);scanStream?.getTracks().forEach(t=>t.stop());scanStream=null;hideLayer($('#tmr'));delete $('#tmr').dataset.k}
async function lookupCode(code){code=String(code||'').replace(/\D/g,'');if(code.length<8){toast('Enter a valid barcode');return}
  const m=$('#scanMsg');if(m)m.textContent='Looking it up…';clearTimeout(scanLoop);
  try{const r=await fetch(`${OFF}/api/v2/product/${code}.json?fields=${OFF_FIELDS}`);const j=await r.json();if(j.status!==1||!j.product)throw 'nf';const o=offItem(j.product);stopScanner();if(!o.kcal){toast('Found it, but it has no nutrition data. Add it as your own food.');return}servingSheet(o)}
  catch(e){if(m)m.textContent=e==='nf'?`No product found for ${code}. Try again or add it as your own food.`:'Lookup failed. Check your connection, or use the installed app.';if(scanStream)scanLoop=setTimeout(()=>openScannerLoopResume(),1500)}}
function openScannerLoopResume(){if(!scanStream)return;const v=$('#scanV');const det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});const loop=async()=>{if(!scanStream)return;try{const r=await det.detect(v);if(r[0]){lookupCode(r[0].rawValue);return}}catch(e){}scanLoop=setTimeout(loop,280)};loop()}
/* ---------- food sanity limits ----------
   One logged item over 5,000 kcal or 500 g of a macro is almost always a typo (an extra zero), and it would distort
   the day's totals and charts, so it is refused with a clear message. */
const FOOD_MAX={kcal:5000,g:500};
function foodCheck(k,p,c,f){if(!(k>=0))return 'Enter the calories (0 or more).';if(k>FOOD_MAX.kcal)return `That's more than ${FOOD_MAX.kcal.toLocaleString()} kcal for one item. Check the number, or log it as smaller parts.`;
  if([p,c,f].some(x=>x<0))return 'Protein, carbs and fat can\u2019t be below 0.';if([p,c,f].some(x=>x>FOOD_MAX.g))return `That's more than ${FOOD_MAX.g} g for one item. Check the numbers.`;return ''}

/* ---------- backups ---------- */
function backupName(){return `pulse-fitness-backup-${dkey()}.json`}
// Backups carry the app id, like the other Pulse apps, so a file is never restored into the wrong one.
const backupText=()=>JSON.stringify({app:'pulse',...S});
// Backup sheet: says what the file holds and offers an optional passphrase.
function backupSheet(){openSheet(`<h2>Save a backup</h2><p class="muted">One file with your plan, workouts, food, weigh-ins, habits and settings from Pulse Fitness.</p><p class="muted fam-note">${FAM.BACKUP_NOTE}</p>${FAM.passFields()}<button class="btn wide" data-act="backupGo">Save the file</button>`,{label:'Save a backup'})}
async function backupGo(){const p=FAM.readPass();if(p===null)return;if(!p){closeSheet();saveBackupFile();return}
  try{FAM.download(await FAM.lock(backupText(),p,'pulse'),backupName().replace('.json','-locked.json'));S.lastBackup=dkey();save();closeSheet();toast('Locked backup saved to your Downloads');render()}catch(e){toast('Saving files is blocked here. Use Copy as text.')}}
function saveBackupFile(){const txt=backupText();try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=backupName();document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);S.lastBackup=dkey();save();toast('Backup saved to your Downloads');render()}catch(e){toast('Saving files is blocked here. Use Copy as text.')}
  if(window.claude?.hot)setTimeout(()=>toast('Saving files is blocked in this preview. Use Copy as text, or open the hosted app.'),2400)}
function restoreText(txt){try{const o=JSON.parse(txt);if(FAM.isLocked(o)){FAM.askPass(o,restoreText);return}if(FAM.isFamily(o))return restoreFamily(o);const other={'pulse-rest':'Pulse Rest','pulse-money':'Pulse Money'}[o&&o.app];if(other){toast(`This backup is from ${other}. Restore it there instead.`);return}
  if(!o||!o.settings||!Array.isArray(o.sessions))throw 0;delete o.app;ask('Restore this backup? It replaces everything currently stored in Pulse on this phone.',()=>{const prev=JSON.stringify(S);S=migrate({...fresh(),...o});save();applyTheme();closeSheet();toast('Backup restored',()=>{S=JSON.parse(prev);save();applyTheme();render()});render()},'Restore')}catch(err){toast('That does not look like a Pulse backup')}}
document.addEventListener('change',e=>{if(e.target.id==='restoreFile'){const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>restoreText(r.result);r.readAsText(f);e.target.value=''}});
function backupDue(){const n=S.sessions.length+S.food.length;if(S.demo||n<10)return false;if(S.backupNag===dkey(weekStart()))return false;if(!S.lastBackup)return true;return (Date.now()-parseKey(S.lastBackup))/864e5>=7}
async function askPersist(){try{if(navigator.storage?.persist&&!window.claude?.hot){const already=await navigator.storage.persisted();const ok=already||await navigator.storage.persist();if(ok!==!!S.persisted){S.persisted=ok;save()}}}catch(e){}}
/* ---------- install ---------- */
let installEvt=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;refreshInstall()});
addEventListener('appinstalled',()=>{installEvt=null;toast('Pulse is on your home screen');refreshInstall()});
function installCard(){if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return '';const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  return `<div id="instBox"><h3 class="sh">Add to home screen</h3>${installEvt?`<p class="muted" style="margin:0 0 12px">Open Pulse from your home screen like an app, even offline.</p><button class="btn wide" data-act="install">Install Pulse</button>`:ios?`<p class="muted" style="margin:0">In Safari, tap the <b>Share</b> button, then <b>Add to Home Screen</b>.</p>`:`<p class="muted" style="margin:0">In Chrome, open the menu (three dots) and choose <b>Add to Home screen</b> or <b>Install app</b>. On a computer, look for the install icon in the address bar.</p>`}</div>`}
const refreshInstall=()=>{const b=$('#instBox');if(b)b.outerHTML=installCard()};
async function doInstall(){if(!installEvt)return;installEvt.prompt();try{await installEvt.userChoice}catch(e){}installEvt=null;refreshInstall()}
/* ---------- theme ---------- */
const ACCENTS={coral:['#ff5a36','#ff8a3d','Coral'],ocean:['#1c7ed6','#22b8cf','Ocean'],forest:['#2b8a3e','#74b816','Forest'],violet:['#7048e8','#c26dd9','Violet']};
const rootTheme=document.documentElement.dataset.theme||'';
const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),toHex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const shade=(h,k)=>toHex(hexRGB(h).map(v=>v*k)),mixHex=(a,b,t)=>{const x=hexRGB(a),y=hexRGB(b);return toHex(x.map((v,i)=>v+(y[i]-v)*t))};
function applyTheme(){const G=S.settings,a=ACCENTS[G.accent]||ACCENTS.coral,r=document.documentElement;r.style.setProperty('--hot',a[0]);r.style.setProperty('--hot2',a[1]);
  // A deeper shade of the accent for buttons and accent text, so white or accent text meets 4.5:1 contrast.
  const deep=shade(a[0],.74),lite=mixHex(a[0],'#ffffff',.38);r.style.setProperty('--hotd',deep);r.style.setProperty('--hott',`light-dark(${deep},${lite})`);
  const t=G.theme||'auto';if(t==='auto'){if(rootTheme)r.dataset.theme=rootTheme;else delete r.dataset.theme}else r.dataset.theme=t;
  const mode=t!=='auto'?t:(rootTheme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));document.body.dataset.mode=mode;
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=a[0];}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>applyTheme());
/* ---------- sound, wake lock ---------- */
let AC=null,wake=null;
function beep(f=880,d=.15,n=1){if(S.settings.sound===false)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();for(let i=0;i<n;i++){const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*(d+.08);o.frequency.value=f;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.02)}}catch(e){}}
async function keepAwake(on){try{if(on&&!wake&&navigator.wakeLock){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null)}else if(!on&&wake){await wake.release();wake=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&(live||TM))keepAwake(true)});

/* ---------- timers ---------- */
let TM=null,tmRAF=0;
const TPRE={interval:{work:40,rest:20,rounds:8},tabata:{work:20,rest:10,rounds:8},emom:{work:60,rest:0,rounds:10}};
let tmMode='tabata',tmCfg={...TPRE.tabata};
function timerSetup(){
  openSheet(`<h2>Interval timer</h2><div class="seg" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr)">${['interval','tabata','emom'].map(m=>`<button class="${m===tmMode?'on':''}" data-tmode="${m}">${m==='emom'?'EMOM':m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>
   <p class="muted" style="margin:0 0 12px">${tmMode==='tabata'?'20 seconds all-out, 10 seconds rest, 8 rounds. About 4 minutes (no rest after the last round).':tmMode==='emom'?'Start a set at the top of every minute. Rest for whatever is left.':'Set your own work and rest times.'}</p>
   <div class="g3"><label class="f">Work (sec)<input id="tW" type="number" inputmode="numeric" value="${tmCfg.work}"></label><label class="f">Rest (sec)<input id="tR" type="number" inputmode="numeric" value="${tmCfg.rest}" ${tmMode==='emom'?'disabled':''}></label><label class="f">Rounds<input id="tN" type="number" inputmode="numeric" value="${tmCfg.rounds}"></label></div>
   <p class="muted" id="tTot" style="margin-top:0"></p><button class="btn wide" data-act="tmStart">Start timer</button>`);
  tmTotal();
}
function tmTotal(){const w=+$('#tW').value||0,r=tmMode==='emom'?0:+$('#tR').value||0,n=+$('#tN').value||0;tmCfg={work:w,rest:r,rounds:n};$('#tTot').textContent=`Total ${fmtT(w*n+r*Math.max(0,n-1))}, after a 5 second get-ready.`}
function runTimer(phases,title,onDone){
  closeSheet();TM={phases,i:0,end:0,paused:false,left:phases[0].s,title,onDone,last:-1};
  const el=$('#tmr');el.innerHTML=`<div class="tm-wrap"><div style="display:flex;justify-content:space-between;align-items:center"><button class="btn sm" style="background:rgba(255,255,255,.18)" data-act="tmClose">Close</button><span id="tmRound" style="font-weight:600"></span></div>
   <h2 style="margin-top:18px;font-size:22px;opacity:.9">${esc(title)}</h2>
   <div class="tm-ring"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" class="tb"/><circle cx="100" cy="100" r="88" class="tf" id="tmArc" stroke-dasharray="553" stroke-dashoffset="0"/></svg><div class="tm-mid"><div id="tmPhase">Get ready</div><b id="tmLeft">0</b><div id="tmNext" class="tm-next"></div></div></div>
   <div class="g2" style="margin-top:auto"><button class="btn" style="background:rgba(255,255,255,.2)" data-act="tmSkip">Skip</button><button class="btn" style="background:#fff;color:#1d1613" data-act="tmPause" id="tmPauseB">Pause</button></div></div>`;
  showLayer(el);keepAwake(true);beep(660,.1);
  TM.end=performance.now()+TM.left*1000;cancelAnimationFrame(tmRAF);tmRAF=requestAnimationFrame(tmLoop);tmPhase();
}
function tmPhase(){const p=TM.phases[TM.i],nx=TM.phases[TM.i+1],el=$('#tmr');el.dataset.k=p.k;$('#tmPhase').textContent=p.label;$('#tmNext').textContent=nx?`Next: ${nx.label}${nx.s?' · '+fmtT(nx.s):''}`:'Last one!';const W=TM.phases.filter(x=>x.k==='work').length;$('#tmRound').textContent=p.round&&W>1?`Round ${p.round} of ${W}`:''}
function tmLoop(t){
  if(!TM)return;if(TM.paused){tmRAF=requestAnimationFrame(tmLoop);return}
  const p=TM.phases[TM.i],left=Math.max(0,(TM.end-t)/1000),sec=Math.ceil(left);
  $('#tmLeft').textContent=p.s>=60?fmtT(sec):sec;$('#tmArc').style.strokeDashoffset=553*(1-left/p.s);
  if(sec!==TM.last){TM.last=sec;if(sec<=3&&sec>0){beep(sec===1?990:770,.09);vib(30)}}
  if(left<=0){TM.i++;if(TM.i>=TM.phases.length){const cb=TM.onDone;beep(1046,.18,3);vib([80,60,80]);closeTimer();if(cb)cb();else{confetti();toast('Timer done. Great work!')}return}
    const n=TM.phases[TM.i];TM.end=t+n.s*1000;TM.last=-1;beep(n.k==='work'?1046:520,.22);vib(n.k==='work'?[60,40,60]:60);tmPhase()}
  tmRAF=requestAnimationFrame(tmLoop);
}
function closeTimer(){TM=null;cancelAnimationFrame(tmRAF);hideLayer($('#tmr'));if(!live)keepAwake(false)}
function intervalPhases(c,label='Work'){const ph=[{k:'prep',s:5,label:'Get ready'}];for(let r=1;r<=c.rounds;r++){ph.push({k:'work',s:c.work,label,round:r});if(c.rest&&r<c.rounds)ph.push({k:'rest',s:c.rest,label:'Rest',round:r})}return ph}
function emomPhases(c){const ph=[{k:'prep',s:5,label:'Get ready'}];for(let r=1;r<=c.rounds;r++)ph.push({k:'work',s:c.work,label:'Go',round:r});return ph}
function timedSet(i,j){const n=live.names[i],st=live.sets[i][j],sec=+st.r||30;runTimer([{k:'prep',s:3,label:'Get ready'},{k:'work',s:sec,label:n.replace(' (sec)','')}],`Set ${j+1}`,()=>{if(!live)return;st.done=true;saveLive();const b=$(`[data-tick="${i}.${j}"]`);b&&b.classList.add('on');sprog();const w=getW(live.id);startRest(w.tag==='Cardio'||w.tag==='Quick'?20:30)})}

/* ---------- workout session ---------- */
let live=null,tick=null,restEnd=0,restTick=null;
// The live session is saved on every change so a reload or Android closing the tab doesn't lose it.
const LIVE_KEY='pulse.live';
function saveLive(){try{if(live)localStorage.setItem(LIVE_KEY,JSON.stringify({id:live.id,t0:live.t0,names:live.names,sets:live.sets}));else localStorage.removeItem(LIVE_KEY)}catch(e){}}
// Bodyweight exercises have no weight in the catalogue; returns undefined for names it doesn't know.
function defKg(n){let k;LIB.forEach(w=>w.ex.forEach(e=>{if(e[0]===n)k=Math.max(k||0,e[3])}));return k}
// A deload week (from the adaptive week) takes one set off each exercise.
function deloadOn(){const a=S.adapt?.[dkey(weekStart())];return !!(a&&a.status==='accepted'&&a.deload)}
function workoutEx(w){return deloadOn()?w.ex.map(e=>[e[0],PL.deloadSets(e[1]),e[2],e[3]]):w.ex}
function startWorkout(id,restore,force){
  const w=getW(id);if(!w)return;
  if(!restore&&!force&&!live&&S.sessions.some(x=>x.date===dkey()&&x.tid===(w.base||w.id))){ask(`You already did ${w.name.replace(/ \(\d+ min\)$/,'')} today. Start it again? It will be saved as another workout.`,()=>startWorkout(id,null,true),'Start again',{safe:true});return}
  const exs=workoutEx(w);
  if(!restore){const sug=exs.map(suggest);live={id,t0:Date.now(),names:exs.map(e=>e[0]),sets:exs.map((e,i)=>sug[i].sets||[...Array(e[1])].map(()=>({r:e[2],kg:e[3],done:false})))}}
  else{live=restore;live.names=live.names||w.ex.map(e=>e[0])}
  saveLive();
  const s=$('#sess');
  s.innerHTML=`<header><div class="row"><button class="btn sm" style="background:rgba(255,255,255,.15)" data-act="quit">Close</button><button class="btn sm" data-act="finish">Finish</button></div>
   <h2 style="margin-top:14px">${esc(w.name)}</h2>${w.note?`<p class="snote">${esc(w.note)}</p>`:''}${deloadOn()?'<p class="snote">Recovery week: one set fewer on each exercise.</p>':''}<div class="clock" id="clock" role="timer" aria-label="Workout time">0:00</div><div class="sbar"><i id="sprog"></i></div></header>
   ${workoutEx(w).map((e,i)=>exBlock(w,i)).join('')}
   <div style="padding:6px 16px 120px"><button class="btn wide" data-act="finish">Finish workout</button></div>`;
  if(!s.classList.contains('on'))s.scrollTop=0;showLayer(s);focusLayer(s);keepAwake(true);
  s.querySelectorAll('.ex .fig').forEach(animateFigure);
  clearInterval(tick);tick=setInterval(()=>{const c=$('#clock');if(c&&live)c.textContent=fmtT((Date.now()-live.t0)/1000)},500);sprog();
}
// Bodyweight moves (no weight in the plan and none logged before) get no weight column.
function isBW(n,i){const dk=defKg(n),L=lastFor(n),setKg=live?.sets?.[i]?.some(x=>+x.kg>0);return !setKg&&(dk===0||dk===undefined&&!(L&&L.sets.some(x=>+x.kg>0)))&&!(L&&L.sets.some(x=>+x.kg>0))}
function exBlock(w,i){
  const e=workoutEx(w)[i],n=live.names[i],sec=isSec(n),bw=!sec&&isBW(n,i),sg=n===e[0]?suggest(e):{note:''};
  return `<div class="ex" id="ex${i}"><div class="exh"><button class="mini press" data-guide="${esc(n)}" data-slot="${i}" aria-label="How to do ${esc(n)}">${figSVG(exInfo(n)[0],7)}</button>
    <div><h3 style="margin:0">${esc(n.replace(' (sec)',''))}</h3><button class="howto" data-guide="${esc(n)}" data-slot="${i}">How to · Swap</button></div></div>
    ${sg.note?`<p class="last">${sg.note}</p>`:''}${S.prs?.[n]?`<p class="last">Record: ${fmtPR(S.prs[n])}</p>`:''}
    <div class="sethead"><span>Set</span><span>${sec?'Seconds':'Reps'}</span><span>${sec?'Timer':bw?'':wU()}</span><span>Done</span></div>
    ${live.sets[i].map((st,j)=>`<div class="set"><span class="n">${j+1}</span><input type="number" inputmode="numeric" value="${st.r}" data-si="${i}.${j}.r" aria-label="Set ${j+1} ${sec?'seconds':'reps'}">${sec?`<button class="btn alt sm" style="min-height:44px" data-tset="${i}.${j}" aria-label="Start timer for set ${j+1}">▶ Start</button>`:bw?'<span class="bwtag">Bodyweight</span>':`<input type="number" inputmode="decimal" value="${st.kg===''||!+st.kg?'':toW(st.kg)}" placeholder="–" data-si="${i}.${j}.kg" aria-label="Set ${j+1} weight in ${wU()}">`}<button class="tick ${st.done?'on':''}" data-tick="${i}.${j}" aria-label="Set ${j+1} done" aria-pressed="${!!st.done}">${icon.check}</button></div>`).join('')}</div>`;
}
function swapEx(i,n){
  const w=getW(live.id),was=live.names[i];live.names[i]=n;
  const L=lastFor(n);live.sets[i]=live.sets[i].map((x,j)=>{const l=L&&(L.sets[j]||L.sets.at(-1));const dk=defKg(n);return l?{r:l.r,kg:l.kg,done:false}:{r:isSec(n)?(isSec(was)?x.r:30):(isSec(was)?10:x.r),kg:isSec(n)?0:dk!==undefined?dk:x.kg,done:false}});saveLive();
  $('#ex'+i).outerHTML=exBlock(w,i);animateFigure($('#ex'+i+' .fig'));closeSheet();sprog();toast(`Swapped to ${n.replace(' (sec)','')}`);
}
function sprog(){const all=live.sets.flat(),d=all.filter(x=>x.done).length;$('#sprog').style.width=(d/all.length*100)+'%'}
function closeSession(){live=null;saveLive();clearInterval(tick);stopRest();keepAwake(false);hideLayer($('#sess'))}
function finishWorkout(force){
  const w=getW(live.id),all=live.sets.flat(),done=all.filter(x=>x.done);
  if(!done.length){toast('Tick at least one set first');return}
  // A gentle check when most sets are still open, in case Finish was tapped by mistake.
  if(!force&&done.length<all.length/2){ask(`You've ticked ${done.length} of ${PL.plural(all.length,'set')}. Finish now and save what you did?`,()=>finishWorkout(true),'Finish and save',{safe:true,title:'Finish early?',no:'Keep going'});return}
  const dur=Math.max(60,Math.round((Date.now()-live.t0)/1000));
  const ex=workoutEx(w).map((e,i)=>({n:live.names?.[i]||e[0],sets:live.sets[i].filter(x=>x.done).map(x=>({r:+x.r||0,kg:+x.kg||0}))})).filter(e=>e.sets.length);
  const ses={id:uid(),date:dkey(),ts:Date.now(),name:w.name,tid:w.base||w.id,dur,sets:done.length,vol:Math.round(done.reduce((a,x)=>a+(+x.r||0)*(+x.kg||0),0)),ex};
  if(w.short)ses.short=true;
  const allPR=newPRs(ex,ses.date),prs=allPR.filter(p=>!p.first);S.prCount=(S.prCount||0)+allPR.length;
  S.sessions.push(ses);save();closeSession();confetti();vib([20,40,20]);
  const st=streakInfo(),bdg=checkBadges(true),ws=weekStart(),wkDone=S.sessions.filter(x=>parseKey(x.date)>=ws).length;
  const line=PL.finishLine({first:S.sessions.length===1,prs:prs.length,streak:st.cur,milestone:MILES.includes(st.cur),weekDone:wkDone,weekPlanned:S.plan?PL.plannedThisWeek(S.plan.days,S.plan.start,new Date()):0,vol:volD(ses.vol),unit:wU(),sets:ses.sets,bodyweight:!ses.vol,short:!!w.short});
  const k3=ses.vol?`<b data-count="${volD(ses.vol)}">0</b><span>${wU()} lifted</span>`:`<b data-count="${Math.round(dur/60)}">0</b><span>${Math.round(dur/60)===1?'minute':'minutes'}</span>`;
  const nx=nextPlanned(true);
  const showSheet=()=>openSheet(`<div class="trophy"><h2 style="margin:0;font:800 30px Outfit;color:#fff">Nice work!</h2><p>${esc(w.name)} done in ${fmtT(dur)}.</p></div><p class="motto">${esc(line)}</p><div class="kpis"><div class="kpi thump" style="animation-delay:.35s"><b data-count="${ses.sets}">0</b><span>${ses.sets===1?'set':'sets'}</span></div><div class="kpi thump" style="animation-delay:.6s">${k3}</div><div class="kpi thump" style="animation-delay:.85s"><b data-count="${st.cur}">0</b><span>day streak</span></div></div>${prs.length?`<div class="prs"><h3>New personal records</h3>${prs.map(p=>`<div class="prrow"><span>${icon.trophy.replace('<svg','<svg class="ico" aria-hidden="true" style="color:var(--hott)"')} ${esc(exName(p.n))}</span><b>${fmtPR(p)}</b></div>`).join('')}</div>`:''}${bdg.length?`<div class="badges" style="margin-bottom:14px">${bdg.map(b=>medal(b,true)).join('')}</div>`:''}${nx?`<p class="muted" style="text-align:center;margin:0 0 12px">Next up: ${esc(nx.w.name)}, ${nx.label.toLowerCase()}.</p>`:''}<div class="g2"><button class="btn alt" data-share="workout">Share</button><button class="btn" data-act="close">Done</button></div>`,{label:'Workout complete'});
  const show=()=>{showSheet();$$('#sheet .thump').forEach((k,i)=>setTimeout(()=>{const b=k.querySelector('[data-count]');countUp(b,+b.dataset.count);vib(14);beep(300+i*120,.06)},350+i*250))};
  if(prs.length)celebrate(prs,show);else show();
  if([25,50,100,250].includes(S.sessions.length))setTimeout(()=>{fireworks(8);toast(`Workout number ${S.sessions.length}! Incredible.`)},800);
  render();
}
function celebrate(prs,then){const el=document.createElement('div');el.className='celebrate';el.innerHTML=`<div class="tro">${icon.trophy.replace('<svg','<svg width="120" height="120" style="color:#fff"')}</div><h2>New record${prs.length>1?'s':''}!</h2>${prs.slice(0,3).map(p=>`<p>${esc(p.n.replace(' (sec)',''))}</p><b>${fmtPR(p)}</b>`).join('')}<p style="opacity:.7;font-size:14px;margin-top:14px">Tap to continue</p>`;document.body.appendChild(el);vib([30,50,30,50,80]);beep(784,.12);setTimeout(()=>beep(1046,.2),140);setTimeout(confetti,200);let done=false;const fin=()=>{if(done)return;done=true;el.style.transition='opacity .3s';el.style.opacity='0';setTimeout(()=>el.remove(),300);then()};el.addEventListener('click',fin);setTimeout(fin,2600)}
// Counts against the clock, so a phone that slows timers with the screen off still ends rest on time.
const restLeft=()=>Math.max(0,Math.ceil((restEnd-Date.now())/1000));
function restTickFn(){const l=restLeft();$('#restT').textContent=fmtT(l);if(l<=3&&l>0&&l!==restTickFn.last){$('#rest').classList.add('pulse');beep(700,.06);vib(25)}restTickFn.last=l;if(l<=0){vib([60,60,60]);beep(1046,.2);stopRest();goPunch()}}
function startRest(sec){restEnd=Date.now()+sec*1000;$('#rest').classList.add('on');$('#restT').textContent=fmtT(sec);clearInterval(restTick);$('#rest').classList.remove('pulse');restTickFn.last=-1;restTick=setInterval(restTickFn,250)}
// After a tick, scroll so the next open set isn't hidden behind the rest banner.
function revealNext(){requestAnimationFrame(()=>{const n=$('#sess .tick:not(.on)'),r=$('#rest');if(!n||!r)return;const nb=n.getBoundingClientRect().bottom,rt=innerHeight-r.offsetHeight-24;if(nb>rt)$('#sess').scrollBy({top:nb-rt+12,behavior:'smooth'})})}
function goPunch(){if(!live)return;const g=document.createElement('div');g.className='gopunch';g.textContent='GO';document.body.appendChild(g);setTimeout(()=>g.remove(),900)}
function stopRest(){clearInterval(restTick);$('#rest').classList.remove('on','pulse')}
$('#restPlus').addEventListener('click',()=>{restEnd+=15000;$('#rest').classList.remove('pulse');$('#restT').textContent=fmtT(restLeft())});
$('#restSkip').addEventListener('click',stopRest);
$('#sess').addEventListener('input',e=>{const k=e.target.dataset.si;if(!k||!live)return;const [i,j,p]=k.split('.');live.sets[i][j][p]=p==='kg'?(e.target.value===''?'':(fromW(e.target.value)||0)):e.target.value;saveLive()});


/* ---------- Pulse family: one backup for every app, and calendar reminders ---------- */
function backupFamily(){openSheet(`<h2>Back up every Pulse app</h2><p class="muted">One file with everything stored on this phone by ${FAM.ORDER.filter(a=>localStorage.getItem(FAM.APPS[a].store)).map(a=>FAM.APPS[a].name).join(', ')||'your Pulse apps'}.</p><p class="muted fam-note">${FAM.BACKUP_NOTE}</p>${FAM.passFields()}<button class="btn wide" data-act="backupFamilyGo">Save the file</button>`,{label:'Back up every Pulse app'})}
async function backupFamilyGo(){const p=FAM.readPass();if(p===null)return;try{const n=await FAM.backupAllFile(p);S.lastBackup=dkey();save();closeSheet();render();toast(`${p?'Locked backup':'Backup'} of ${n} Pulse app${n===1?'':'s'} saved to your Downloads`)}catch(e){toast('Saving files is blocked here.')}}
function restoreFamily(f){const names=FAM.summary(f);if(!names.length){toast('That backup is empty');return}
  ask(`This family backup has ${names.join(', ')}. Restoring replaces what each of those apps has stored on this phone.`,()=>{FAM.restoreAll(f);location.reload()},'Restore all',{title:'Restore every app?'})}
const BYDAY=['MO','TU','WE','TH','FR','SA','SU'],DAYSETS={1:['WE'],2:['TU','TH'],3:['MO','WE','FR'],4:['MO','TU','TH','FR'],5:['MO','TU','WE','TH','FR'],6:['MO','TU','WE','TH','FR','SA']};
function pulseReminders(){const url=location.href.split('#')[0],w=S.settings.weekly||3;
  const days=S.plan?.days?BYDAY.filter((_,i)=>S.plan.days[i]):w>=7?null:DAYSETS[w]||DAYSETS[3];
  const dayNames=days&&days.length<7?days.map(d=>WD[BYDAY.indexOf(d)]).join(', '):'Every day';
  const list=[];if(!days||days.length)list.push({label:'Workout time',when:`${dayNames} at 6pm`,title:'Pulse: workout time',details:"Today's workout is ready in Pulse.",time:'18:00',days:days&&days.length<7?days:undefined,url,file:'pulse-workout'});
  list.push({label:'Log your meals',when:'Every evening at 7:30pm',title:'Pulse: log your meals',details:"Log what you've eaten today. A quick look keeps your streak going.",time:'19:30',url,file:'pulse-meals'});return list}
function remindersCard(){if(S.demo)return '';const list=pulseReminders();FAM.bindReminders(list);return `<div class="card"><h2>Reminders</h2>${FAM.remindersHTML(list)}</div>`}
