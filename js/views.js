/* ---------- tabs ---------- */
const TABS=[['today','Today'],['train','Train'],['eat','Eat'],['progress','Progress'],['you','You']];
const TITLES={today:['Today',''],train:['Train','Pick a session and press play.'],eat:['Eat','Log meals or use a plan.'],progress:['Progress','Your trend over time.'],you:['You','Your plan, targets and settings.']};
let tab='today';
$('#tabs').insertAdjacentHTML('beforeend',TABS.map(([k,l])=>`<button data-tab="${k}">${icon[k==='you'?'goals':k]}<span>${l}</span></button>`).join(''));
function go(t,push=true){
  if(!TITLES[t])t='today';const order=TABS.map(x=>x[0]),dir=order.indexOf(t)-order.indexOf(tab);tab=t;
  $$('.view').forEach(v=>{const on=v.id==='v-'+t;v.classList.toggle('on',on);v.classList.remove('sl','sr');if(on&&dir){void v.offsetWidth;v.classList.add(dir>0?'sl':'sr')}});
  $$('#tabs button').forEach((b,i)=>{const on=b.dataset.tab===t;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');if(on){$('#pill').style.left=`${i*20}%`}});
  render();
  if(push&&location.hash!=='#'+t)history.replaceState(null,'','#'+t);
  window.scrollTo({top:0,behavior:'smooth'});
}
document.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t.matches?.('[role=button]')){e.preventDefault();t.click()}});
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){vib(8);const sv=b.querySelector('svg');sv.classList.remove('flo');void sv.getBoundingClientRect();sv.classList.add('flo');go(b.dataset.tab)}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);go(h==='goals'?'you':h,false)});
{const m0=document.querySelector('main'),ptr=document.createElement('div');ptr.className='ptr';ptr.innerHTML=icon.flame;document.querySelector('.app').prepend(ptr);let y0=null,dy=0;
 m0.addEventListener('touchstart',e=>{y0=(tab==='today'&&scrollY<=0)?e.touches[0].clientY:null;dy=0},{passive:true});
 m0.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);const d=Math.min(dy*.5,90);$('#v-today').style.transform=`translateY(${d}px)`;ptr.style.opacity=Math.min(1,d/60);ptr.style.transform=`translateX(-50%) scale(${.5+Math.min(d,80)/80*.7},${.5+Math.min(d,80)/80*1})`},{passive:true});
 m0.addEventListener('touchend',()=>{if(y0==null)return;y0=null;const v=$('#v-today');v.style.transition='transform .45s cubic-bezier(.3,1.5,.5,1)';v.style.transform='';setTimeout(()=>v.style.transition='',460);ptr.style.opacity=0;if(dy>140){vib(15);pop(5);render()}},{passive:true});}
{let sx=0,sy=0,ok=false;const m=document.querySelector('main');
 m.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;ok=!e.target.closest('.chips,.plans,.item,.seg,input,textarea,.scroll')},{passive:true});
 m.addEventListener('touchend',e=>{if(!ok)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>70&&Math.abs(dy)<45){const o=TABS.map(x=>x[0]),i=o.indexOf(tab)+(dx<0?1:-1);if(i>=0&&i<o.length){vib(6);go(o[i])}}},{passive:true});}

/* ---------- render ---------- */
function render(){
  const st=streakInfo();if(st.cur>S.best){S.best=st.cur;save()}
  checkBadges();
  if(MILES.includes(st.cur)&&st.todayDone&&S.mileShown!==st.cur&&!S.demo){S.mileShown=st.cur;save();setTimeout(()=>streakFlare(st.cur),500)}
  $('#streakN').textContent=st.cur;const fl=$('#flame');fl.setAttribute('aria-label',`${PL.plural(st.cur,'day')} streak. Share it`);fl.classList.toggle('lit',st.todayDone);fl.classList.remove('t1','t2','t3');if(st.cur>=30)fl.classList.add('t3');else if(st.cur>=7)fl.classList.add('t2');else if(st.cur>=3)fl.classList.add('t1');fl.querySelector('svg').style.transform=`scale(${1+Math.min(st.cur,30)/30*.45})`;
  {const hr=new Date().getHours();$('header.top').dataset.tod=hr<5||hr>=21?'night':hr<11?'morning':hr<17?'day':'evening'}
  const [t,s]=TITLES[tab];$('#title').textContent=t;
  const h=new Date().getHours();
  $('#sub').textContent=tab==='today'?((h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(S.settings.name?', '+S.settings.name:'')+'.'):s;
  $('#demo').innerHTML=S.demo&&tab==='today'?`<div class="banner" role="region" aria-label="Sample data"><span>This is sample data.</span><button id="clearDemo">Start my plan</button></div>`:'';
  ({today:rToday,train:rTrain,eat:rEat,progress:rProgress,you:rYou})[tab]();
}
function rings(list,center){const R=[70,53,36];return `<div class="rings"><svg viewBox="0 0 156 156" aria-hidden="true">${list.map(([v,m,c],i)=>{const r=R[i],C=2*Math.PI*r,p=Math.min(v/m,1);return `<circle class="bgc" cx="78" cy="78" r="${r}" style="stroke:color-mix(in srgb,${c} 16%,var(--card))"/><circle class="fg" cx="78" cy="78" r="${r}" stroke="${c}" style="color:${c}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C*(1-p)+(p>0?0:0)}"/>`}).join('')}</svg><div class="mid">${center}</div></div>`}
function ring(val,max,col,label,sub){
  const r=62,c=2*Math.PI*r,p=Math.min(val/max,1);
  return `<div class="ring"><svg viewBox="0 0 150 150"><circle class="bgc" cx="75" cy="75" r="${r}"/><circle class="fg" cx="75" cy="75" r="${r}" stroke="${col}" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c*(1-p)}"/></svg><div class="mid"><b>${label}</b><small>${sub}</small></div></div>`;
}
function animate(root){requestAnimationFrame(()=>requestAnimationFrame(()=>{
  root.querySelectorAll('[data-off]').forEach(c=>c.style.strokeDashoffset=c.dataset.off);
  root.querySelectorAll('[data-w]').forEach(b=>b.style.width=b.dataset.w);
  root.querySelectorAll('[data-h]').forEach(b=>b.style.height=b.dataset.h);
  root.querySelectorAll('[data-count]').forEach(el=>countUp(el,+el.dataset.count));
}));[...root.children].forEach((c,i)=>{if(c.matches('.card,.kpis,.quick,.g2,h2,.plans,.hero-wk')){c.classList.remove('stag');void c.offsetWidth;c.style.animationDelay=Math.min(i,8)*55+'ms';c.classList.add('stag')}});animCovers(root)}
function statBar(lab,val,max,unit,col){if(max==null)return `<div class="stat"><div class="lab"><span>${lab}</span><b>${Math.round(val).toLocaleString()}${unit||' kcal'} <span class="muted">no target</span></b></div></div>`;const p=Math.min(val/max*100,100);return `<div class="stat"><div class="lab"><span>${lab}</span><b>${Math.round(val).toLocaleString()} / ${max.toLocaleString()}${unit}</b></div><div class="bar" role="progressbar" aria-label="${lab}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.round(val)}"><i style="background:${col}" data-w="${p}%"></i></div></div>`}

const TODAY_CARDS=[['water','Water'],['habits','Daily habits'],['week','This week'],['meals',"Today's meals"],['quick','Quick actions']];
function todayOrder(){const o=(S.todayOrder||[]).filter(k=>TODAY_CARDS.some(c=>c[0]===k));TODAY_CARDS.forEach(c=>{if(!o.includes(c[0]))o.push(c[0])});return o}
function customSheet(){const o=todayOrder(),h=S.todayHidden||['quick'];openSheet(`<h2>Customise Today</h2><p class="muted" style="margin-top:0">Your rings and next workout always stay at the top. Choose what shows below them, and in what order.</p>
  <div class="custlist">${o.map((k,i)=>`<div class="cust"><button class="tog ${h.includes(k)?'':'on'}" data-showcard="${k}" style="flex:1"><span>${TODAY_CARDS.find(c=>c[0]===k)[1]}</span><i></i></button><button class="star" data-move="${k}" data-dir="-1" aria-label="Move up" ${i?'':'disabled style="opacity:.3"'}>↑</button><button class="star" data-move="${k}" data-dir="1" aria-label="Move down" ${i<o.length-1?'':'disabled style="opacity:.3"'}>↓</button></div>`).join('')}</div>
  <button class="btn wide" style="margin-top:12px" data-act="close">Done</button>`)}
let prevRing=null;
// The next planned session from today on: today's if nothing is done yet, otherwise the next planned day.
function nextPlanned(skipToday){if(!S.plan)return null;const t=new Date(),doneToday=S.sessions.some(s=>s.date===dkey(t));
  for(let i=0;i<8;i++){if(i===0&&(skipToday||doneToday))continue;const d=addDays(t,i),w=planFor(d);if(w)return {w,d,label:i===0?'Today':i===1?'Tomorrow':d.toLocaleDateString(undefined,{weekday:'long'})}}return null}
function heroBtn(w,label){return `<button class="hero-wk cov press" style="--c:${w.col}" data-start="${w.id}"><div><div class="hk">${label?esc(label)+' · ':''}${esc(w.tag)} · ${w.min} min · ${esc(EQ_LABEL[w.eq]||'Any equipment')}</div><h3>${esc(w.name)}</h3><div class="hk">${PL.plural(w.ex.length,'exercise')}</div><span class="go">${icon.play} Start</span></div><div class="figwrap">${figSVG(coverPat(w),7)}</div></button>`}
function shortLink(w){return w.min>20&&w.tag!=='Recovery'?`<button class="link" data-start="short-${w.id}" style="margin-top:8px">Short on time? Do a 15-minute version</button>`:''}
function upNextCard(){
  const k=dkey(),todays=S.sessions.filter(s=>s.date===k),done=todays.length>0;
  const doneList=done?todays.map(s=>`<div class="item"><div class="in"><div><b>${esc(s.name)}</b><br><small>${fmtT(s.dur)} · ${PL.plural(s.sets,'set')}</small></div><span style="color:var(--good)" role="img" aria-label="Done">${icon.check}</span></div></div>`).join(''):'';
  if(S.plan){
    const tp=planFor(new Date());
    if(tp&&!done)return `<div class="card upnext"><h2>Up next · Today</h2>${deloadOn()?'<p class="muted" style="margin:-4px 0 10px">Recovery week: one set fewer on each exercise.</p>':''}${heroBtn(tp)}${shortLink(tp)}</div>`;
    const nx=nextPlanned(true);
    const nxt=nx?`<div class="nextrow"><span class="sw"><i style="background:${nx.w.col}"></i></span><div><span class="muted">Next: ${esc(nx.label)}</span><b>${esc(nx.w.name)}</b><small class="muted">${nx.w.min} min · ${esc(EQ_LABEL[nx.w.eq]||'')}</small></div></div>`:'';
    if(done)return `<div class="card upnext"><h2>Done today</h2>${doneList}${nxt}<p class="muted" style="margin:10px 0 0">${tp?'That\u2019s today\u2019s planned session. Rest up.':'Bonus session on a rest day. Nice.'}</p></div>`;
    return `<div class="card upnext"><h2>Rest day</h2><p class="muted" style="margin:-4px 0 12px">No workout planned today. Recovery is part of the plan, and rest days never break your streak.</p>${nxt}<button class="btn ghost sm" data-start="mob" style="margin-top:12px">Try a 15-min mobility flow</button></div>`;
  }
  const pick=LIB.filter(w=>w.tag!=='Recovery')[(new Date().getDate())%12];
  if(done)return `<div class="card upnext"><h2>Done today</h2>${doneList}<p class="muted" style="margin:10px 0 0">Come back tomorrow for your next session.${S.profile?'':' A personal plan picks it for you.'}</p></div>`;
  return `<div class="card upnext"><h2>Suggested for today</h2>${heroBtn(pick)}${shortLink(pick)}</div>`;
}
function weekCard(){
  const G=S.settings,st=streakInfo(),t=new Date();
  const strip=PL.weekStrip({days:S.plan?.days,start:S.plan?.start||S.started,sessions:new Set(S.sessions.map(s=>s.date)),today:t});
  const done=strip.filter(x=>x.done).length,planned=S.plan?PL.plannedThisWeek(S.plan.days,S.plan.start,t):G.weekly;
  const dots=strip.map(x=>{const st2=x.done?'done':x.before?'pre':x.planned?(x.missed?'planned missed':'planned'):'';const lab=`${WDL[x.i]}: ${x.done?'workout done':x.before?'before your plan started':x.planned?(x.past?'planned, not done':'planned'):'rest'}`;return `<div class="dot ${st2} ${x.today?'today':''}" role="img" aria-label="${lab}">${'MTWTFSS'[x.i]}</div>`}).join('');
  const lw=PL.lastEligibleWeek(trackStart(),t),fr=PL.firstRecapDate(trackStart());
  let foot='';
  if(st.cur>0)foot=st.freezeUsed?`${icon.snow.replace('<svg','<svg class="ico" aria-hidden="true"')} Streak freeze used this week. It\u2019s back on Monday.`:`${icon.snow.replace('<svg','<svg class="ico" aria-hidden="true"')} Streak freeze ready. If you miss a day this week, your streak is safe.`;
  else foot='Log a workout, a meal, water or a habit today to start a streak.';
  const recapNote=!lw&&fr>dkey(t)?`<div class="muted" style="margin-top:6px">Your first weekly recap arrives on ${fmtDayLong(fr)}.</div>`:'';
  return `<div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">This week</h2><span class="muted">${planned&&done>planned?`${PL.plural(done,'workout')}. Goal beaten!`:planned&&done===planned?`${done} of ${planned}. Goal hit!`:`${done} of ${PL.plural(planned,S.plan?'planned session':'workout')}`}</span></div>
    <div class="dots" style="margin-top:12px">${dots}</div><div class="muted" style="margin-top:10px">${foot}</div>${S.plan?'<div class="muted" style="margin-top:4px">Planned rest days never break your streak.</div>':''}${recapNote}</div>`;
}
// One-tap logging from the meal plan: a whole meal, or the whole day. Logged items can be edited or swapped.
function mealsCard(k,f){
  if(!S.plan)return '';const p=PLANS.find(x=>x.id===(S.plan.diet||'bal'));if(!p)return '';
  const rows=MEALS.map(m=>{const got=f.filter(x=>x.meal===m),items=planItems(p,m);
    return `<div class="pmeal"><div><b>${m}</b><small class="muted">${got.length?`Logged · ${sum(got,'kcal').toLocaleString()} kcal`:esc(items.map(x=>x.name.split(',')[0]).join(', '))+` · ${sum(items,'kcal')} kcal`}</small></div>${got.length?`<span style="color:var(--good)" role="img" aria-label="${m} logged">${icon.check}</span>`:`<div class="row2" style="gap:6px;flex-wrap:nowrap"><button class="btn ghost sm" data-add="${m}" aria-label="Swap ${m.toLowerCase()}">Swap</button><button class="btn alt sm" data-planmeal="${m}" aria-label="Ate this ${m.toLowerCase()}">Ate this</button></div>`}</div>`}).join('');
  return `<div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Today's meals</h2>${f.length?'':`<button class="btn alt sm" data-plan="${p.id}" data-pday="${k}">Log whole day</button>`}</div><p class="muted" style="margin:4px 0 8px">Your ${esc(p.name.toLowerCase())} plan${S.settings.kcal?`, scaled to about ${S.settings.kcal.toLocaleString()} kcal`:''}. Tap a logged item on Eat to change it.</p>${rows}</div>`;
}
function rToday(){ensureWH();
  const k=dkey(),f=dayFood(k),kc=sum(f,'kcal'),G=S.settings,pr=Math.round(sum(f,'p')),wt=S.water?.[k]||0;
  const ws=weekStart();
  const el=$('#v-today');
  const B={week:weekCard(),water:waterCard(k),habits:habitCard(k),meals:mealsCard(k,f),quick:`
  <div class="quick">
    <button class="qbtn" data-act="food">${icon.eat}Log food</button>
    <button class="qbtn" data-act="train">${icon.train}Workout</button>
    <button class="qbtn" data-act="weight">${icon.scale}Weigh in</button></div>`};
  const order=todayOrder();
  const hasK=G.kcal!=null,hasP=G.protein!=null,left=hasK?G.kcal-kc:0;
  const ringList=[...(hasK?[[kc,G.kcal,'var(--hot)']]:[]),...(hasP?[[pr,G.protein,'var(--sea)']]:[]),[wt,G.water||2500,'var(--aqua)']];
  const lw=PL.lastEligibleWeek(trackStart(),new Date()),rc=lw&&S.recapSeen!==dkey(ws)?recap(parseKey(lw)):null;
  const sn=S.safetyNotice;
  el.innerHTML=`
  ${sn?`<div class="card note-card" role="note"><h2>We updated your plan</h2>${sn.map(x=>`<p class="muted" style="margin:0 0 8px">${esc(x)}</p>`).join('')}<div class="row2"><button class="btn alt sm" data-act="plan">Review my plan</button><button class="btn ghost sm" data-act="safeOk">Got it</button></div></div>`:''}
  <div class="card"><div class="hero">${rings(ringList,hasK?`<b data-count="${Math.abs(left)}">0</b><small>${left>=0?'kcal left':'kcal over'}</small>`:`<b data-count="${kc}">0</b><small>kcal eaten</small>`)}
    <div class="legend">${hasK?`<div class="lg"><i style="background:var(--hot)"></i><div><b>${kc.toLocaleString()} <span>/ ${G.kcal.toLocaleString()} kcal</span></b></div></div>`:`<div class="lg"><i style="background:var(--line)"></i><div><b>${kc.toLocaleString()} kcal <span>no target</span></b></div></div>`}${hasP?`<div class="lg"><i style="background:var(--sea)"></i><div><b>${pr}g <span>/ ${G.protein}g protein</span></b></div></div>`:''}<div class="lg"><i style="background:var(--aqua)"></i><div><b>${fmtWater(wt)} <span>/ ${fmtWater(G.water||2500)} water</span></b></div></div></div></div></div>
  ${S.demo?'':FAM.homeScreenBanner('Pulse Fitness')}
  ${upNextCard()}
  ${adaptCard()}
  ${rc&&(rc.workouts+rc.logged>0||S.plan)?`<button class="card press recap-card" data-act="recap"><div class="muted" style="color:inherit;opacity:.75">Weekly recap · ${wkLabel(parseKey(lw))}</div><h2 style="margin:6px 0 4px">${recapHeadline(rc)}</h2><span class="rlink">See your week →</span></button>`:''}
  ${backupDue()?`<div class="card" style="border:2px dashed var(--hot)"><h2>Back up your progress</h2><p class="muted" style="margin:-4px 0 12px">${S.lastBackup?'It has been over a week since your last backup.':'You have not saved a backup yet.'} It takes one tap and keeps your history safe.</p><div class="g2"><button class="btn" data-act="saveFile">Save backup</button><button class="btn ghost" data-act="nagLater">Later</button></div></div>`:''}
  ${S.profile||S.planPromptOff||S.demo?'':`<div class="card" style="background:linear-gradient(160deg,#0f5e63,#0b3f43);color:#fff"><h2>Get your personal plan</h2><p style="margin:0 0 12px;opacity:.9">Answer 6 quick questions and Pulse sets safe targets and builds your week.</p><div class="row2"><button class="btn" data-act="onboard" style="background:#fff;color:#0f5e63">Build my plan</button><button class="btn" data-act="planOff" style="background:rgba(255,255,255,.15);color:#fff">Not now</button></div></div>`}
  ${order.filter(x=>!(S.todayHidden||['quick']).includes(x)).map(x=>B[x]).join('')}
  ${S.demo?'':FAM.strip('pulse')+FAM.insightsCard('pulse')}
  <button class="link" data-act="customToday" style="margin:4px 0 10px">Customise Today</button>`;
  const nowR=[hasK?kc/G.kcal:0,hasP?pr/G.protein:0,wt/(G.water||2500)];if(prevRing){nowR.forEach((v,i)=>{if(prevRing[i]<1&&v>=1&&(i===2||(i===0?hasK:hasP)))setTimeout(()=>ringBurst(ringList.length===3?i:i===2?ringList.length-1:0,i),1200)})}prevRing=nowR;
  animate(el);
}
function ringBurst(i,kind=i){const c=$$('#v-today .rings circle.fg')[i];const R=$('#v-today .rings');if(!c||!R)return;const [x,y]=centerOf(R),rad=[70,53,36][i]*R.clientWidth/156;c.classList.add('flash');R.classList.add('spin');setTimeout(()=>R.classList.remove('spin'),900);for(let a=0;a<24;a++){const an=a/24*Math.PI*2;burst(x+Math.cos(an)*rad,y+Math.sin(an)*rad,{n:2,speed:2,k:'star',r:3,g:.02,life:36,cols:[getComputedStyle(c).stroke,'#ffe066']})}vib([20,40,20]);beep(880,.1);setTimeout(()=>beep(1320,.16),120);toast(['Calorie goal reached!','Protein goal hit!','Water goal reached!'][kind])}
const TRAIN_GROUPS=[['Strength','Strength'],['Cardio','Cardio and quick'],['Core','Core'],['Recovery','Recovery and mobility']];
// Library rows have one action: open the workout, then pick the full or 15-minute version there.
function wkRow(w){return `<button class="lrow press" data-wkopen="${w.id}">${cover(w)}<div><h3>${esc(w.name)}</h3><div class="muted">${w.min} min · ${PL.plural(w.ex.length,'exercise')} · <span class="eqtag eq-${w.eq||'any'}" style="margin:0;padding:0;background:none">${esc(EQ_LABEL[w.eq]||'Any equipment')}</span></div></div><span class="chev" aria-hidden="true">›</span></button>`}
function workoutSheet(id){const w=getW(id);if(!w)return;const canShort=w.min>20&&w.tag!=='Recovery';
  openSheet(`<div class="row2 wkd" style="gap:14px;align-items:center">${cover(w)}<div><h2 style="margin:0">${esc(w.name)}</h2><p class="muted" style="margin:4px 0 0">${esc(w.tag)} · ${w.min} min · ${esc(EQ_LABEL[w.eq]||'Any equipment')}</p></div></div>
   <ul class="wkd-ex">${w.ex.map(e=>`<li><span>${esc(exName(e[0]))}</span><span>${e[1]} × ${e[2]}${isSec(e[0])?' sec':''}${+e[3]?` · ${toW(e[3])} ${wU()}`:''}</span></li>`).join('')}</ul>
   <button class="btn wide" data-start="${w.id}">${icon.play} Start · ${w.min} min</button>${canShort?`<button class="btn alt wide" data-start="short-${w.id}" style="margin-top:8px">Short on time? Do 15 minutes</button>`:''}`);animCovers($('#sheet'))}
function rTrain(){
  const el=$('#v-train'),eqF=el.dataset.eq||(S.profile?.equip==='bw'?'none':S.profile?.equip==='db'?'db':'all');
  const fits=w=>eqF==='all'||w.eq===eqF||(eqF==='db'&&w.eq==='none')||w.eq===undefined;
  const lib=LIB.filter(fits),groups=TRAIN_GROUPS.map(([k,l])=>[l,lib.filter(w=>k==='Cardio'?['Cardio','Quick'].includes(w.tag):w.tag===k)]).filter(g=>g[1].length);
  const recent=S.sessions.slice(-3).reverse();
  el.innerHTML=`${S.plan?`<div class="card"><div class="row2" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Your week</h2><button class="btn alt sm" data-act="plan">Edit plan</button></div>${weekRows()}</div>`:''}
  <div class="quick" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:14px"><button class="qbtn" data-act="timer" style="background:var(--card)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>Interval timer</button><button class="qbtn" data-act="lib" style="background:var(--card)">${icon.body}Exercise guides</button></div>
  <div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Your workouts</h2><button class="btn alt sm" data-act="build">${icon.plus.replace('<svg','<svg width="16" height="16" aria-hidden="true"')} New</button></div>
   ${S.custom.length?`<div class="wks">${S.custom.map(w=>`<div class="wkr"><button class="wk press" data-start="${w.id}">${cover(w)}<div><h3>${esc(w.name)}</h3><div class="muted">${esc(w.tag)} · ${w.min} min · ${PL.plural(w.ex.length,'exercise')}</div></div><span class="go" aria-hidden="true">${icon.play}</span></button><button class="shortb" data-editwk="${w.id}" aria-label="Edit ${esc(w.name)}">Edit</button></div>`).join('')}</div>`:'<p class="muted" style="margin:8px 0 0">Build your own from the exercise list: pick moves, set sets and reps, and save it here.</p>'}</div>
  <div class="card"><h2 style="margin-bottom:6px">Workout library</h2><div class="seg" role="group" aria-label="Equipment" style="width:100%;display:grid;grid-template-columns:repeat(4,1fr);margin-bottom:6px">${[['all','All'],['gym','Gym'],['db','Dumbbells'],['none','None']].map(([k,l])=>`<button class="${eqF===k?'on':''}" data-eqf="${k}" aria-pressed="${eqF===k}">${l}</button>`).join('')}</div>
   <p class="muted" style="margin:0 0 4px;font-size:14px">${eqF==='all'?'Every workout.':eqF==='gym'?'Workouts that need gym equipment.':eqF==='db'?'Workouts for dumbbells or no equipment.':'Workouts you can do anywhere, no equipment.'}</p>
   ${groups.map(([l,list])=>`<h3 class="grp">${l}</h3><div class="lrows">${list.map(wkRow).join('')}</div>`).join('')}</div>
  <div class="card"><div class="row2" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Recent sessions</h2>${S.sessions.length?`<button class="btn alt sm" data-act="history">All history</button>`:''}</div>${recent.length?recent.map(s=>`<button class="row2 hrow" data-hist="${S.sessions.indexOf(s)}"><div><b>${esc(s.name)}</b><br><span class="muted">${fmtDayShort(s.date)}</span></div><span class="muted">${fmtT(s.dur)} · ${PL.plural(s.sets,'set')}</span></button>`).join(''):'<div class="empty">No sessions yet. Press play on any workout and your sessions will show here.</div>'}</div>`;
  animate(el);
}
let eatDay=dkey();
function itemRow(x){return `<div class="item" data-id="${x.id}"><span class="del" aria-hidden="true">Delete</span><div class="in"><button class="itm" data-edfood="${x.id}"><b>${esc(x.name)}</b><small>${x.kcal} kcal · ${x.p}g protein</small></button><button class="x" data-del="${x.id}" aria-label="Delete ${esc(x.name)}">${icon.x}</button></div></div>`}
function mealMenu(m){const it=dayFood(eatDay).filter(x=>x.meal===m),yk=dkey(addDays(parseKey(eatDay),-1)),yHas=S.food.some(x=>x.date===yk&&x.meal===m);
  openSheet(`<h2>${m}</h2><div class="mmenu">${it.length?`<button class="btn alt wide" data-savemeal="${m}">Save as a meal you can add in one tap</button>`:''}${yHas?`<button class="btn alt wide" data-copy="${m}">Copy ${m.toLowerCase()} from the day before</button>`:''}${!it.length&&S.plan?`<button class="btn alt wide" data-planmeal="${m}">Log ${m.toLowerCase()} from my meal plan</button>`:''}<button class="btn alt wide" data-add="${m}">Add a food</button></div>`)}
function rEat(){ensureWH();
  const el=$('#v-eat'),f=dayFood(eatDay),G=S.settings,kc=sum(f,'kcal');
  const days=[...Array(7)].map((_,i)=>addDays(new Date(),-i)),yk=dkey(addDays(parseKey(eatDay),-1)),yFood=S.food.filter(x=>x.date===yk);
  const mine=S.plan?.diet||S.profile?.diet,plans=[...PLANS].sort((a,b)=>(b.id===mine)-(a.id===mine));
  el.innerHTML=`<div class="card" style="padding:12px 14px"><div class="chips" role="group" aria-label="Day">${days.map(d=>{const k=dkey(d);return `<button class="chip ${k===eatDay?'on':''}" data-day="${k}" aria-pressed="${k===eatDay}">${k===dkey()?'Today':k===dkey(addDays(new Date(),-1))?'Yesterday':d.toLocaleDateString(undefined,{weekday:'short',day:'numeric'})}</button>`}).join('')}</div>
   ${statBar('Calories',kc,G.kcal,'','var(--hot)')}${statBar('Protein',sum(f,'p'),G.protein,'g','var(--sea)')}</div>
  <div class="card">${MEALS.map(m=>{const it=f.filter(x=>x.meal===m),yHas=yFood.some(x=>x.meal===m);return `<div class="meal"><div class="meal-h"><h2 class="h3">${m} <span class="muted">${sum(it,'kcal').toLocaleString()} kcal</span></h2><div class="row2 mbtns">${it.length||yHas||S.plan?`<button class="btn ghost sm mdots" data-mealmenu="${m}" aria-label="More options for ${m.toLowerCase()}">⋯</button>`:''}<button class="btn alt sm" data-add="${m}" aria-label="Add food to ${m.toLowerCase()}">+ Add</button></div></div>
    ${it.length?it.map(itemRow).join(''):'<div class="empty">Nothing logged.</div>'}</div>`}).join('')}
    ${f.length?'<div class="muted" style="margin-top:6px">Tap an item to change it, or swipe it left to delete.</div>':''}${!f.length&&yFood.length?`<button class="btn alt wide" style="margin-top:12px" data-copy="">Copy all of the day before</button>`:''}</div>
  <h2 style="margin:4px 4px 10px;font-size:20px">Meal plans</h2>
  <div class="plans">${plans.map(p=>`<div class="plan ${p.id===mine?'mine':''}" style="--pc:${p.col}">${p.id===mine?'<span class="ptag">Your plan</span>':''}<h3>${p.name}</h3><div class="muted" style="font-size:14px">${G.kcal?`Scaled to about ${G.kcal.toLocaleString()} kcal a day`:'Normal portions'}</div><ul>${MEALS.map(m=>`<li><b>${m}:</b> ${p.meals[m].map(n=>esc(n.split(',')[0])).join(', ')}</li>`).join('')}</ul><button class="btn sm ${p.id===mine?'':'alt'}" data-plan="${p.id}">Use for ${eatDay===dkey()?'today':'this day'}</button></div>`).join('')}</div>`;
  el.insertAdjacentHTML('beforeend',eatSupport());
  bindSwipe(el);animate(el);
}
// Gentle signposting next to calorie and weight tools. Shown always, never triggered by what someone logs.
function eatSupport(){return `<div class="card support-note"><h2>Food and body worries</h2><p class="muted">Targets are a rough guide, not rules. If counting calories or weighing yourself starts to feel stressful or controlling, it's OK to stop tracking, and support is available: ${FAM.eatingHelp()}.</p></div>`}
let chartRange=7,allBadges=false;
function rProgress(){
  const el=$('#v-progress'),st=streakInfo(),n=S.sessions.length;
  const totalMin=Math.round(sum(S.sessions,'dur')/60),earned=BADGES.filter(b=>S.badges?.[b[0]]),locked=BADGES.filter(b=>!S.badges?.[b[0]]);
  const showB=allBadges?BADGES:[...earned,...locked.slice(0,3)];
  const lw=PL.lastEligibleWeek(trackStart(),new Date());
  const hasK=S.food.length>0,hasW=S.weights.length>1;
  el.innerHTML=`<div class="kpis"><div class="kpi"><b data-count="${st.cur}">0</b><span>day streak</span></div><div class="kpi"><b data-count="${S.best}">0</b><span>best streak</span></div><div class="kpi"><b data-count="${n}">0</b><span>${n===1?'workout':'workouts'}</span></div></div>
  <div class="g2" style="margin-bottom:14px"><button class="btn alt" data-act="recap">${lw?'Weekly recap':'About recaps'}</button><button class="btn alt" data-share="streak">Share streak</button></div>
  ${n?`<div class="card"><h2>Workouts per week</h2><svg class="chart" id="cW" role="img" aria-label="Workouts per week for the last 8 weeks"></svg><div class="muted">${PL.plural(totalMin,'minute')} trained in total. The dashed line is your weekly goal.</div></div>`:`<div class="card empty-card"><h2>Workouts per week</h2><p class="muted">Your weekly bars and total training time will show here.</p><p><b>First goal:</b> finish one workout. ${S.plan?'Your first planned session is on the Today tab.':'Any workout on the Train tab counts.'}</p></div>`}
  ${hasK?`<div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Calories</h2><div class="seg" role="group" aria-label="Range">${[7,30].map(r=>`<button class="${r===chartRange?'on':''}" data-range="${r}" aria-pressed="${r===chartRange}">${r} days</button>`).join('')}</div></div><svg class="chart" id="cK" role="img" aria-label="Calories eaten per day"></svg><div class="muted">${S.settings.kcal?`The dashed line is your ${S.settings.kcal.toLocaleString()} kcal target.`:'Calories you logged each day.'}</div></div>`:`<div class="card empty-card"><h2>Calories</h2><p class="muted">A daily calorie line will show here once you log food.</p><p><b>First goal:</b> log one meal${S.plan?', or tap Ate this on Today':''}.</p></div>`}
  <div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Body weight</h2><button class="btn alt sm" data-act="weight">Weigh in</button></div>${hasW?`<svg class="chart" id="cB" role="img" aria-label="Body weight trend"></svg>`:''}<div class="muted">${S.weights.length?`Latest ${wFmt(S.weights.at(-1).kg)}${S.settings.targetWeight?`, goal ${wFmt(S.settings.targetWeight)}`:''}.`:''} ${hasW?'':'Weigh in on two different days to see your trend line.'}</div></div>
  ${S.weights.length||hasK?eatSupport():''}
  ${insightsCard()}
  <div class="card"><h2>Personal records</h2>${Object.keys(S.prs||{}).length?Object.entries(S.prs).sort((a,b)=>a[1].date<b[1].date?1:-1).slice(0,8).map(([nm,p])=>`<button class="prrow press" data-exprog="${esc(nm)}"><span>${esc(exName(nm))}<br><small class="muted">${fmtDayShort(p.date)}</small></span><b>${fmtPR(p)} ›</b></button>`).join('')+'<p class="muted" style="margin:8px 0 0;font-size:14px">Tap an exercise to see its history and next target.</p>':'<div class="empty">Finish a workout to set your first records. Every exercise gets its own progress page.</div>'}</div>
  <div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Badges</h2><span class="muted">${earned.length} of ${BADGES.length} earned</span></div>${earned.length?'':'<p class="muted" style="margin:6px 0 0">Your first badges are close. Here are the next ones to go for.</p>'}<div class="badges" style="margin-top:12px">${showB.map(b=>medal(b,S.badges?.[b[0]])).join('')}</div>${locked.length>3?`<button class="link" data-act="allBadges">${allBadges?'Show fewer':'Show all '+BADGES.length+' badges'}</button>`:''}</div>
  <div class="card"><h2>Streak calendar</h2>${calendar()}<div class="muted" style="margin-top:8px">Light: food, water or habits logged. Bright: workout done. Blue: a streak freeze. Ring: a planned rest day that kept your streak.</div></div>`;
  animate(el);requestAnimationFrame(drawCharts);
}
// Counts only. Pulse never claims one habit causes another.
function insightsCard(){ensureWH();const list=S.habits.map(id=>allHabits().find(h=>h[0]===id)).filter(Boolean);if(!list.length)return '';
  const days=[...Array(7)].map((_,i)=>dkey(addDays(new Date(),i-6)));if(!days.some(k=>(S.habitLog[k]||[]).length))return `<div class="card empty-card"><h2>Habit insights</h2><p class="muted">Tick your habits on Today and you'll see how often you kept each one here.</p></div>`;
  return `<div class="card"><h2>Habit insights</h2><p class="muted" style="margin:-4px 0 10px">The last 7 days.</p>${list.map(h=>{const c=days.filter(k=>(S.habitLog[k]||[]).includes(h[0])).length;return `<div class="ins"><span>${esc(h[1])}</span><span class="insd" aria-hidden="true">${days.map(k=>`<i class="${(S.habitLog[k]||[]).includes(h[0])?'on':''}"></i>`).join('')}</span><b>${c} of 7</b></div>`}).join('')}${(()=>{const wd=days.filter(k=>S.sessions.some(s=>s.date===k));return wd.length?`<p class="muted" style="margin:10px 0 0;font-size:14px">You trained on ${PL.plural(wd.length,'day')} this week. These are counts, not causes.</p>`:''})()}</div>`}
function calendar(){
  const si=streakInfo(),fz=si.frozen,rk=si.restKept,end=new Date(),start=addDays(weekStart(end),-28);
  let h=['M','T','W','T','F','S','S'].map(d=>`<div class="ch" aria-hidden="true">${d}</div>`).join('');
  for(let d=start;d<=end;d=addDays(d,1)){const k=dkey(d),w=S.sessions.some(s=>s.date===k),f=S.food.some(x=>x.date===k)||(S.water?.[k]>0)||(S.habitLog?.[k]?.length>0);const first=d.getDate()===1||+d===+start;
    const lab=`${fmtDayShort(k)}: ${w?'workout':f?'logged':fz.has(k)?'streak freeze':rk.has(k)?'planned rest day':'nothing logged'}`;
    h+=`<div class="${w?'l2':f?'l1':fz.has(k)?'fz':rk.has(k)?'rk':''} ${k===dkey()?'t':''}" role="img" aria-label="${lab}">${first?`<small>${d.toLocaleDateString(undefined,{month:'short'})}</small>`:''}${fz.has(k)?'❄':d.getDate()}</div>`}
  return `<p class="muted" style="margin:-4px 0 8px">${start.toLocaleDateString(undefined,{day:'numeric',month:'long'})} to ${end.toLocaleDateString(undefined,{day:'numeric',month:'long'})}</p><div class="cal">${h}</div>`;
}
function rYou(){ensureWH();
  const G=S.settings,el=$('#v-you'),P=S.profile,minor=P&&+P.age<18;
  const tgt=(v,u)=>v==null?'<span class="muted">Not set</span>':`${Number(v).toLocaleString()}${u}`;
  el.innerHTML=`<div class="card you-head"><div class="avatar" aria-hidden="true">${esc((G.name||'You').trim()[0]||'Y').toUpperCase()}</div><div style="flex:1;min-width:0"><h2 style="margin:0">${esc(G.name||'Hello there')}</h2><p class="muted" style="margin:2px 0 0">${P?`${esc(GOALS.find(g=>g.id===P.goal)?.t||'')} · ${PL.plural(P.days,'day')} a week · ${esc(EQUIP.find(g=>g.id===P.equip)?.t||'')}`:(S.demo?'Sample plan, not yours yet':'No personal plan yet')}</p></div></div>
  <div class="card"><h2>Your plan</h2>${P?`${weekRows()}<div class="g2" style="margin-top:12px"><button class="btn alt" data-act="plan">Change an answer</button><button class="btn ghost" data-act="redoPlan">Start again</button></div>`:'<p class="muted" style="margin:0 0 12px">Answer 6 quick questions and Pulse builds a safe plan around you.</p><button class="btn wide" data-act="onboard">Build my plan</button>'}</div>
  <div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Your targets</h2><button class="btn alt sm" data-act="targets">Edit</button></div>
   <div class="tgrid"><div><span class="muted">Calories</span><b>${tgt(G.kcal,' kcal')}</b></div><div><span class="muted">Protein</span><b>${tgt(G.protein,' g')}</b></div><div><span class="muted">Water</span><b>${fmtWater(G.water)}</b></div><div><span class="muted">Workouts</span><b>${G.weekly} a week</b></div><div><span class="muted">Goal weight</span><b>${G.targetWeight?wFmt(G.targetWeight):'<span class="muted">Not set</span>'}</b></div></div>
   ${minor?'<p class="muted" style="margin:10px 0 0;font-size:14px">Pulse doesn\u2019t set calorie or weight targets for under-18s.</p>':''}</div>
  <div class="card"><h2>Weigh in</h2><div class="row2"><label class="vh" for="wIn">Weight in ${wU()}</label><input id="wIn" type="number" inputmode="decimal" step="0.1" placeholder="Weight in ${wU()}" style="flex:1"><button class="btn" data-act="logWeight">Log</button></div>
   ${S.weights.slice(-4).reverse().map(w=>`<div class="row2" style="justify-content:space-between;padding:8px 2px;border-bottom:1px solid var(--line)"><span>${fmtDayShort(w.date)}</span><b>${wFmt(w.kg)}</b></div>`).join('')}</div>
  <div class="card"><h2>Daily habits</h2><p class="muted" style="margin:0 0 12px">${S.habits.length?`${S.habits.length} chosen: ${esc(S.habits.map(id=>allHabits().find(h=>h[0]===id)?.[1]).filter(Boolean).join(', '))}.`:'None chosen yet.'}</p><button class="btn alt wide" data-act="habits">Choose habits</button></div>
  ${remindersCard()}
  <button class="card press setrow" data-act="settings"><span>${icon.gear}</span><div><b>Settings</b><small class="muted">Units, sound, appearance, backups and install</small></div><span aria-hidden="true">›</span></button>
  <div class="card"><h2>The Pulse family</h2><p class="muted" style="margin:-4px 0 14px">Free apps for taking care of yourself, all private like Pulse.</p>${FAMILY.map(([n,u,d,ic,bg])=>`<div class="family"><div class="fam-ic" aria-hidden="true" style="background:${bg}">${ic}</div><div style="flex:1;min-width:0"><b>${n}</b><p class="muted" style="margin:2px 0 8px">${d}</p><a class="btn alt sm" href="${u}" target="_blank" rel="noopener">Open ${n}</a></div></div>`).join('')}</div>${FAM.homeLink()}`;
  animate(el);
}
// Sister apps, shown on the You tab. Same order and wording as in Pulse Rest and Pulse Money.
const FAMILY=[['Pulse Rest','https://nchain85-boop.github.io/pulse-rest/','A steady sleep schedule and your mood through the day.','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>','linear-gradient(160deg,#2e2a8c,#7c4dd6)'],
  ['Pulse Money','https://nchain85-boop.github.io/pulse-money/','How much is safe to spend today, with bills covered until payday.','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M16 13h2M3 10h18M6 6l9-3 1 3"/></svg>','linear-gradient(160deg,#0b6b4b,#2fa37a)']];
function targetsSheet(){const G=S.settings,P=S.profile,minor=P&&+P.age<18,fl=safeFloor();
  openSheet(`<h2>Edit targets</h2><p class="muted" style="margin-top:-4px">${minor?'Calorie and protein targets aren\u2019t set for under-18s.':`Calories can\u2019t go below ${fl.toLocaleString()} kcal, the safe minimum for you.`}</p>
   <label class="f">Your first name<input id="gName" value="${esc(G.name)}" autocomplete="given-name"></label>
   <div class="g2">${minor?'':`<label class="f">Daily calories<input id="gKcal" type="number" inputmode="numeric" min="${fl}" value="${G.kcal??''}"></label><label class="f">Daily protein (g)<input id="gProt" type="number" inputmode="numeric" value="${G.protein??''}"></label>`}
   <label class="f">Workouts a week<input id="gWeek" type="number" inputmode="numeric" min="1" max="14" value="${G.weekly}"></label>
   <label class="f">Water a day (${IMP()?'fl oz':'ml'})<input id="gWater" type="number" inputmode="numeric" step="${IMP()?8:250}" value="${IMP()?Math.round(G.water/29.5735):G.water}"></label>
   ${minor?'':`<label class="f">Goal weight (${wU()})<input id="gWt" type="number" inputmode="decimal" step="0.1" value="${G.targetWeight?toW(G.targetWeight,.1):''}"></label>`}</div>
   <p class="ferr" id="gErr" aria-live="polite"></p><button class="btn wide" data-act="saveGoals">Save targets</button>`,{guard:true})}
// The lowest calorie target allowed: sex-specific floor and never below estimated resting energy.
function safeFloor(){const P=S.profile,f=PL.SAFETY.floorKcal[P?.sex]||PL.SAFETY.floorKcal.x;if(!P||!P.age||+P.age<18)return f;return Math.max(f,Math.ceil(PL.bmr(P)/50)*50)}
function settingsSheet(){const G=S.settings,a=ACCENTS[G.accent]||ACCENTS.coral;
  openSheet(`<h2>Settings</h2>
  <h3 class="sh">Units</h3><div class="seg" role="group" aria-label="Units" style="width:100%;display:grid;grid-template-columns:1fr 1fr">${[['kg','Metric (kg, cm, L)'],['lb','Imperial (lb, ft, fl oz)']].map(([k,l])=>`<button class="${(G.unit||'kg')===k?'on':''}" data-units="${k}" aria-pressed="${(G.unit||'kg')===k}">${l}</button>`).join('')}</div>
  <h3 class="sh">Sound and vibration</h3><div class="g2"><button class="tog ${G.sound!==false?'on':''}" data-tog="sound" aria-pressed="${G.sound!==false}"><span>Sounds</span><i></i></button><button class="tog ${G.haptics!==false?'on':''}" data-tog="haptics" aria-pressed="${G.haptics!==false}"><span>Vibration</span><i></i></button></div>
  <h3 class="sh">Appearance</h3><div class="seg" role="group" aria-label="Theme" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr)">${[['auto','Match phone'],['light','Light'],['dark','Dark']].map(([k,l])=>`<button class="${(G.theme||'auto')===k?'on':''}" data-thm="${k}" aria-pressed="${(G.theme||'auto')===k}">${l}</button>`).join('')}</div>
   <p class="muted" style="margin:12px 0 6px">Accent colour</p><div class="swatches" role="group" aria-label="Accent colour">${Object.entries(ACCENTS).map(([k,c])=>`<button class="acc ${(G.accent||'coral')===k?'on':''}" data-accent="${k}" aria-pressed="${(G.accent||'coral')===k}"><i style="background:linear-gradient(135deg,${c[0]},${c[1]})"></i>${c[2]}</button>`).join('')}</div>
   <div class="accprev" aria-hidden="true"><span class="btn sm">Start</span><span class="pring"></span><span class="chip on">Today</span></div>
  <h3 class="sh">Your data</h3><p class="muted" style="margin-top:0">Everything you log is stored only in this browser on this device. Searching foods online or scanning a barcode sends the search words or barcode to Open Food Facts, and nothing else. <a href="${FAM.PRIVACY}">Privacy notice</a>. ${S.persisted?'This browser has agreed to keep it safe from automatic clean-up.':'Save a backup file now and then, so nothing is lost if the browser clears its storage.'} <b>${S.lastBackup?`Last backup: ${fmtDayShort(S.lastBackup)}.`:'No backup yet.'}</b></p>
   <div class="g2" style="margin-bottom:10px"><button class="btn" data-act="saveFile">Save backup file</button><label class="btn alt" style="display:grid;place-items:center;cursor:pointer" tabindex="0" role="button" data-filefor="restoreFile">Restore from file<input type="file" id="restoreFile" accept=".json,application/json" hidden></label></div>
   <div class="row2"><button class="btn ghost sm" data-act="export">Copy as text</button><button class="btn ghost sm" data-act="import">Paste text</button><button class="btn ghost sm" data-act="reset" style="color:var(--danger)">Erase all</button></div>
   <button class="btn alt wide" data-act="backupFamily" style="margin-top:10px">Back up all your Pulse apps in one file</button>
  ${installCard()}
  <button class="btn ghost wide" data-act="close" style="margin-top:12px">Done</button>${FAM.homeLink()}`)}
/* ---------- charts ---------- */
function svgSize(svg){const w=svg.clientWidth||320,h=svg.clientHeight||170;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);return [w,h]}
function drawCharts(){
  const cW=$('#cW');if(cW)
  { // workouts per week
    const ws=weekStart(),first=weekStart(parseKey([trackStart(),...S.sessions.map(s=>s.date)].sort()[0])),since=Math.round((ws-first)/6048e5)+1,[w,h]=svgSize(cW),N=Math.max(1,Math.min(8,since)),data=[...Array(N)].map((_,i)=>{const a=addDays(ws,(i-N+1)*7),b=addDays(a,7);return {l:a.toLocaleDateString(undefined,{day:'numeric',month:'short'}),v:S.sessions.filter(s=>{const d=parseKey(s.date);return d>=a&&d<b}).length}});
    const max=Math.max(S.settings.weekly,...data.map(d=>d.v),1)+1,pl=8,pb=22,bw=Math.min((w-pl*2)/N,90),ox=(w-pl*2-bw*N)/2,y=v=>h-pb-(v/max)*(h-pb-12);
    let g=data.map((d,i)=>{const x=pl+ox+i*bw+bw*.18,bh=h-pb-y(d.v);const rm=reduceMotion(),onGoal=d.v===S.settings.weekly;return `<rect x="${x}" y="${rm?y(d.v):h-pb}" width="${bw*.64}" height="${rm?bh:0}" rx="7" fill="${i===N-1?'var(--hot)':'var(--tint)'}">${rm?'':`<animate attributeName="height" to="${bh}" dur=".7s" begin="${i*.05}s" fill="freeze" calcMode="spline" keySplines=".2 .9 .3 1"/><animate attributeName="y" to="${y(d.v)}" dur=".7s" begin="${i*.05}s" fill="freeze" calcMode="spline" keySplines=".2 .9 .3 1"/>`}</rect>${d.v?`<text x="${x+bw*.32}" y="${onGoal?y(d.v)+16:y(d.v)-5}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${d.v}</text>`:''}${N>5&&i%2===N%2?'':`<text x="${x+bw*.32}" y="${h-5}" text-anchor="middle">${d.l}</text>`}`}).join('');
    g+=`<line x1="${pl}" x2="${w-pl}" y1="${y(S.settings.weekly)}" y2="${y(S.settings.weekly)}" stroke="var(--mute)" stroke-dasharray="5 5" stroke-width="1.5"/>`;
    cW.innerHTML=g;
  }
  { // calories line
    const cK=$('#cK');if(!cK){}else{const [w,h]=svgSize(cK),N=chartRange,data=[...Array(N)].map((_,i)=>{const d=addDays(new Date(),i-N+1);return {d,v:sum(dayFood(dkey(d)),'kcal')}});
    if(cK)cK.innerHTML=line(data,w,h,S.settings.kcal,'var(--hot)',d=>d.toLocaleDateString(undefined,N>7?{day:'numeric',month:'short'}:{weekday:'short'}),N>7?7:1,false,' kcal',true)}
  }
  { const cB=$('#cB');if(cB){const [w,h]=svgSize(cB),data=S.weights.slice(-12).map(x=>({d:parseKey(x.date),v:toW(x.kg,.1)}));
    cB.innerHTML=line(data,w,h,S.settings.targetWeight?toW(S.settings.targetWeight,.1):null,'var(--sea)',d=>d.toLocaleDateString(undefined,{day:'numeric',month:'short'}),Math.max(1,Math.ceil(data.length/4)),true,' '+wU())}
  }
}
// Line chart with friendly axis numbers (0, half, top) and the latest value labelled.
function line(data,w,h,target,col,lab,every,fit,unit='',partial=false){
  const pl=44,pr=14,pt=18,pb=22,vals=data.map(d=>d.v).concat(target==null?[]:[target]);
  let lo,hi,ticks;
  if(fit){const mn=Math.min(...vals),mx=Math.max(...vals),span=Math.max(2,mx-mn),st=span>20?5:span>8?2:1;lo=Math.floor((mn-span*.15)/st)*st;hi=Math.ceil((mx+span*.15)/st)*st;if(hi<=lo)hi=lo+st;ticks=[lo,+((lo+hi)/2).toFixed(1),hi]}
  else{lo=0;hi=PL.niceMax(Math.max(...vals,1)*1.05);ticks=[0,hi/2,hi]}
  const x=i=>pl+(data.length<2?0:i*(w-pl-pr)/(data.length-1)),y=v=>pt+(1-(v-lo)/(hi-lo))*(h-pt-pb);
  const pts=data.map((d,i)=>[x(i),y(d.v)]),solid=partial&&pts.length>1?pts.slice(0,-1):pts,path=solid.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
  const area=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('')+`L${x(data.length-1)} ${h-pb}L${pl} ${h-pb}Z`,len=4000,gid='g'+col.replace(/\W/g,'')+(fit?1:0);
  let g=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>`;
  ticks.forEach(v=>g+=`<line x1="${pl}" x2="${w-pr}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${pl-6}" y="${y(v)+4}" text-anchor="end">${Number(v).toLocaleString()}</text>`);
  g+=`<path d="${area}" fill="url(#${gid})"/><path d="${path}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${reduceMotion()?0:len}">${reduceMotion()?'':'<animate attributeName="stroke-dashoffset" to="0" dur="1.1s" fill="freeze"/>'}</path>`;
  if(solid!==pts){const a=pts.at(-2),b=pts.at(-1);g+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="2.5" stroke-dasharray="4 5" stroke-linecap="round"/>`}
  if(target!=null)g+=`<line x1="${pl}" x2="${w-pr}" y1="${y(target)}" y2="${y(target)}" stroke="var(--mute)" stroke-dasharray="5 5" stroke-width="1.5"/>`;
  pts.forEach((p,i)=>{g+=`<circle cx="${p[0]}" cy="${p[1]}" r="${data.length>14?2.5:4}" fill="var(--card)" stroke="${col}" stroke-width="2"/>`;if(i%every===(data.length-1)%every)g+=`<text x="${p[0]}" y="${h-5}" text-anchor="${i===data.length-1&&data.length>1?'end':i===0?'start':'middle'}">${lab(data[i].d)}</text>`});
  const L=pts.at(-1);if(L){const v=data.at(-1).v;g+=`<text x="${Math.min(L[0],w-pr)}" y="${Math.max(12,L[1]-9)}" text-anchor="end" class="cur">${Number(v).toLocaleString()}${partial?' so far':unit}</text>`}
  return g;
}
addEventListener('resize',()=>{if(tab==='progress')drawCharts()});

/* ---------- sheets ---------- */
{const sh=document.getElementById('sheet');let y0=null,dy=0,t0=0;
 sh.addEventListener('touchstart',e=>{if(sh.scrollTop>0||e.target.closest('input,textarea,.flist,.plans,.chips'))return;y0=e.touches[0].clientY;dy=0;t0=Date.now();sh.style.transition='none'},{passive:true});
 sh.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);sh.style.transform=`translateY(${dy}px)`},{passive:true});
 sh.addEventListener('touchend',()=>{if(y0==null)return;sh.style.transition='';const v=dy/(Date.now()-t0);y0=null;if(dy>110||v>.6){tryCloseSheet()}else sh.style.transform=''},{passive:true});}
$('#sheetBg').addEventListener('click',tryCloseSheet);
/* ---------- water & habits ---------- */
const HICON={sleep:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14a8 8 0 1 1-10-10 6.5 6.5 0 0 0 10 10z"/></svg>',steps:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM5 16h4v2a2 2 0 0 1-4 0zM17 6c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM15 19h4v1a2 2 0 0 1-4 0z"/></svg>',veg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7c-4-1-8 2-7 8 1 4 4 6 7 5 3 1 6-1 7-5 1-6-3-9-7-8zM12 7c0-2 1-4 3-5"/></svg>',stretch:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="4" r="2"/><path d="M4 8l8 2 8-2M12 10v5l-4 6M12 15l4 6"/></svg>',noalc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v6M8 21h8M3 3l18 18"/></svg>',read:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M3 3l18 18"/></svg>',sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/></svg>',meditate:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5" r="2"/><path d="M12 8v5M6 12l6 1 6-1M4 19c3-2 5-3 8-3s5 1 8 3"/></svg>',star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>'};
const hIcon=h=>HICON[h[0]]||HICON.star;
const HABITS=[['sleep','Sleep 7+ hours','🌙'],['steps','10k steps','👟'],['veg','5 fruit & veg','🥦'],['stretch','Stretch 5 min','🧘'],['noalc','No alcohol','🚫'],['read','No screens in bed','📵'],['sun','Get outside','☀️'],['meditate','Meditate','🫁']];
function ensureWH(){S.water=S.water||{};S.habitLog=S.habitLog||{};S.habits=S.habits||['sleep','steps','veg'];S.custHabits=S.custHabits||[];S.favs=S.favs||[];S.savedMeals=S.savedMeals||[];if(!S.settings.water)S.settings.water=2500;}
const allHabits=()=>[...HABITS,...(S.custHabits||[])];
let lastW=0;
function waterCard(k){
  const ml=S.water[k]||0,goal=S.settings.water,p=Math.min(ml/goal,1),gl=Math.round(ml/250);setTimeout(()=>lastW=p*100,50);
  return `<div class="card water"><div class="wglass" aria-hidden="true"><div class="wfill" style="height:${lastW}%" data-h="${p*100}%"><svg viewBox="0 0 120 12" preserveAspectRatio="none"><path d="M0 6 Q15 0 30 6 T60 6 T90 6 T120 6 V12 H0Z"/></svg></div></div>
   <div style="flex:1"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Water</h2><span class="muted">${fmtWater(ml)} / ${fmtWater(goal)}</span></div>
   <p class="muted" style="margin:4px 0 10px">${p>=1?'Goal reached. Nice!':`${gl} glass${gl===1?'':'es'} so far. ${Math.ceil((goal-ml)/250)} to go.`}</p>
   <div class="row2"><button class="btn sm" data-water="250">+ Glass</button><button class="btn alt sm" data-water="500">+ Bottle</button><button class="btn ghost sm" data-water="-250" aria-label="Remove a glass">−</button></div></div></div>`;
}
function habitCard(k){
  const done=S.habitLog[k]||[],list=S.habits.map(id=>allHabits().find(h=>h[0]===id)).filter(Boolean);
  if(!list.length)return '';
  return `<div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Daily habits</h2><span class="muted">${done.filter(d=>S.habits.includes(d)).length} of ${list.length}</span></div>
   <div class="habits">${list.map(h=>`<button class="habit ${done.includes(h[0])?'on':''}" data-habit="${h[0]}" aria-pressed="${done.includes(h[0])}"><span class="hi" aria-hidden="true">${hIcon(h)}</span><span>${esc(h[1])}</span><span class="hc">${icon.check}</span></button>`).join('')}</div></div>`;
}
function habitSheet(){
  openSheet(`<h2>Choose your habits</h2><p class="muted" style="margin-top:0">Tick off chosen habits on Today. Any habit you tick keeps your streak alive.</p>
   <div class="habits">${allHabits().map(h=>`<button class="habit ${S.habits.includes(h[0])?'on':''}" data-pickhabit="${h[0]}" aria-pressed="${S.habits.includes(h[0])}"><span class="hi" aria-hidden="true">${hIcon(h)}</span><span>${esc(h[1])}</span><span class="hc">${icon.check}</span></button>`).join('')}</div>
   ${S.custHabits.length?`<h3 style="font-size:16px;margin:14px 0 6px">Your own habits</h3>${S.custHabits.map(h=>`<div class="row2" style="justify-content:space-between;padding:6px 2px;border-bottom:1px solid var(--line)"><span>${esc(h[1])}</span><button class="star" data-delhabit="${h[0]}" aria-label="Delete ${esc(h[1])}">${icon.x}</button></div>`).join('')}`:''}
   <div class="row2" style="margin-top:12px"><input id="hNew" placeholder="Add your own, e.g. Take vitamins" style="flex:1"><button class="btn" data-act="addHabit">Add</button></div>
   <button class="btn ghost wide" style="margin-top:12px" data-act="close">Done</button>`);
}
/* ---------- faster food logging ---------- */
let portion=1,fTab='recent';
// Recent foods are shown at 1× so a portion is never applied on top of an earlier one.
const PORT_RE=/ \((½|1½|2)×\)$/,PORT_K={'½':.5,'1½':1.5,'2':2};
function basePortion(f){const m=f.name.match(PORT_RE);if(!m)return {name:f.name,kcal:f.kcal,p:f.p,c:f.c,f:f.f||0};const k=PORT_K[m[1]],r=v=>Math.round((+v||0)/k);return {name:f.name.replace(PORT_RE,''),kcal:r(f.kcal),p:r(f.p),c:r(f.c),f:r(f.f)}}
function recentFoods(){const seen=new Set(),out=[];for(let i=S.food.length-1;i>=0&&out.length<20;i--){const f=basePortion(S.food[i]);if(seen.has(f.name))continue;seen.add(f.name);out.push(f)}return out}
const CATS=['All',...new Set(FOODDB.map(r=>r[5]))];
const catFoods=()=>FOODDB.filter(r=>fCat==='All'||r[5]===fCat).map(r=>({name:r[0],kcal:r[1],p:r[2],c:r[3],f:r[4],cat:r[5]}));
const allCat=()=>FOODDB.map(r=>({name:r[0],kcal:r[1],p:r[2],c:r[3],f:r[4],cat:r[5]}));
let shown=[];
// Tap a food to choose the portion first; the + button still adds one portion straight away.
function foodRow(o,i){const fav=S.favs.some(x=>x.name===o.name);return `<div class="frow"><button class="fopt press" data-fi="${i}"><span><b>${esc(o.name)}</b><br><small class="muted">${o.p}g protein · ${o.c}g carbs</small></span><span>${o.kcal} kcal</span></button><button class="star qa" data-qa="${i}" aria-label="Add one portion of ${esc(o.name)}">${icon.plus.replace('<svg','<svg width="18" height="18" aria-hidden="true"')}</button><button class="star ${fav?'on':''}" data-star="${i}" aria-label="${fav?'Remove from':'Add to'} favourites" aria-pressed="${fav}">${fav?'★':'☆'}</button></div>`}
function copyFrom(day,meal){const y=dkey(addDays(parseKey(day),-1)),src=S.food.filter(f=>f.date===y&&(!meal||f.meal===meal));if(!src.length){toast(meal?`Nothing logged for ${meal.toLowerCase()} yesterday`:'Nothing logged yesterday');return}
  const added=src.map(f=>({...f,id:uid(),date:day,at:dkey()}));S.food.push(...added);save();vib(12);toast(`Copied ${added.length} item${added.length>1?'s':''} from yesterday`,()=>{const ids=new Set(added.map(a=>a.id));S.food=S.food.filter(x=>!ids.has(x.id));save();render()});render();checkGoal()}
let addMeal='Breakfast';
function foodSheet(meal){
  addMeal=meal||(()=>{const h=new Date().getHours();return h<11?'Breakfast':h<15?'Lunch':h<20?'Dinner':'Snacks'})();
  portion=1;fPick=null;fTab=recentFoods().length?'recent':'all';fCat='All';
  openSheet(`<h2>Add food</h2><div id="fmain"><div class="chips" role="group" aria-label="Meal">${MEALS.map(m=>`<button class="chip ${m===addMeal?'on':''}" data-meal="${m}" aria-pressed="${m===addMeal}">${m}</button>`).join('')}</div>
   <div class="row2" style="margin-bottom:10px;flex-wrap:nowrap"><label class="vh" for="fSearch">Search foods</label><input id="fSearch" type="search" placeholder="Search ${FOODDB.length} foods and brands" autocomplete="off" style="flex:1"><button class="btn alt" data-act="scan" aria-label="Scan a barcode" style="padding:0 14px">${icon.barcode}</button></div>
   <div class="seg" id="fTabs" role="group" aria-label="Food lists" style="width:100%;display:grid;grid-template-columns:repeat(4,1fr)">${[['recent','Recent'],['fav','Starred'],['meals','Meals'],['all','All foods']].map(([k,l])=>`<button class="${k===fTab?'on':''}" data-ftab="${k}" aria-pressed="${k===fTab}">${l}</button>`).join('')}</div>
   <div id="fCats"></div>
   <div class="flist" id="flist" aria-live="polite"></div>
   <div id="offBox"></div>
   <details><summary style="font-weight:600;padding:10px 0;cursor:pointer">Add your own food</summary>
    <label class="f">Name<input id="cName"></label>
    <div class="g3"><label class="f">kcal<input id="cK" type="number" inputmode="numeric" min="0" max="5000"></label><label class="f">Protein g<input id="cP" type="number" inputmode="numeric" min="0"></label><label class="f">Carbs g<input id="cC" type="number" inputmode="numeric" min="0"></label></div>
    <p class="ferr" id="cErr" aria-live="polite"></p><button class="btn wide" data-act="customFood">Add</button></details></div><div id="fpanel" hidden></div>`,{focus:'#fSearch'});
  listFoods('');
}
function listFoods(q){
  const ql=(q??$('#fSearch')?.value??'').toLowerCase().trim(),el=$('#flist');if(!el)return;
  $$('#fTabs button').forEach(b=>{const on=!ql&&b.dataset.ftab===fTab;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const cb=$('#fCats');if(cb)cb.innerHTML=!ql&&fTab==='all'?`<div class="chips" role="group" aria-label="Food group">${CATS.map(c=>`<button class="chip ${c===fCat?'on':''}" data-fcat="${esc(c)}" aria-pressed="${c===fCat}">${esc(c)}</button>`).join('')}</div>`:'';
  if(!ql){const b=$('#offBox');if(b)b.innerHTML=''}
  if(!ql&&fTab==='meals'){el.innerHTML=S.savedMeals.length?S.savedMeals.map((m,i)=>`<div class="frow"><button class="fopt press" data-smeal="${i}"><span><b>${esc(m.name)}</b><br><small class="muted">${PL.plural(m.items.length,'item')} · ${Math.round(sum(m.items,'p'))}g protein</small></span><span>${Math.round(sum(m.items,'kcal'))} kcal</span></button><button class="star" data-delmeal="${i}" aria-label="Delete saved meal ${esc(m.name)}">${icon.x}</button></div>`).join(''):'<div class="empty">No saved meals yet. On the Eat tab, tap Save next to a meal to reuse it in one tap.</div>';return}
  let src=ql?[...recentFoods(),...S.favs,...allCat()]:fTab==='recent'?recentFoods():fTab==='fav'?S.favs:catFoods();
  if(ql){const seen=new Set(),words=ql.split(/\s+/);src=src.filter(o=>{const n=o.name.toLowerCase();return words.every(w=>n.includes(w))&&!seen.has(o.name)&&seen.add(o.name)});src.sort((a,b)=>(b.name.toLowerCase().startsWith(ql))-(a.name.toLowerCase().startsWith(ql)))}
  shown=src.slice(0,80);offSearch(ql);
  el.innerHTML=shown.map(foodRow).join('')+(src.length>80?`<div class="empty">Showing 80 of ${src.length}. Type to narrow it down.</div>`:'')||`<div class="empty">${ql?'No match in the built-in list. Online results show below, or add it as your own food.':fTab==='fav'?'Tap ☆ on any food to keep it here.':'Foods you log will appear here. Try All foods.'}</div>`;
  if(!ql&&fTab==='all')el.insertAdjacentHTML('beforeend','<p class="muted src">Built-in nutrition values come from USDA FoodData Central (public domain).</p>');
}
function addFood(o,noPortion){o={name:o.name,kcal:o.kcal,p:o.p,c:o.c,f:o.f||0};setTimeout(()=>flyChip(`+${Math.round(o.kcal*(noPortion?1:portion))} kcal`),10);pop(3);const day=tab==='eat'?eatDay:dkey();if(!noPortion&&portion!==1){const k=portion;o={...o,name:o.name+` (${k===.5?'½':k===1.5?'1½':k}×)`,kcal:Math.round(o.kcal*k),p:Math.round(o.p*k),c:Math.round(o.c*k),f:Math.round((o.f||0)*k)}}const it={id:uid(),date:day,at:dkey(),meal:addMeal,...o};S.food.push(it);save();vib(12);toast(`Added ${o.name}`,()=>{S.food=S.food.filter(x=>x.id!==it.id);save();render()});render();checkGoal()}
function weightSheet(){openSheet(`<h2>Weigh in</h2><label class="f">Weight today (${wU()})<input id="wSheet" type="number" inputmode="decimal" step="0.1" value="${S.weights.at(-1)?toW(S.weights.at(-1).kg,.1):''}"></label>${S.weights.length?`<p class="muted" style="margin-top:-4px">Last: ${wFmt(S.weights.at(-1).kg)} on ${fmtDayShort(S.weights.at(-1).date)}.</p>`:''}<button class="btn wide" data-act="logWeightSheet">Save</button>`,{guard:true,focus:'#wSheet'})}
function logWeight(v){v=fromW(v);if(!(v>=30&&v<=300)){toast(IMP()?'Enter a weight between 66 and 661 lb':'Enter a weight between 30 and 300 kg');return false}const k=dkey();S.weights=S.weights.filter(w=>w.date!==k);S.weights.push({date:k,kg:+v.toFixed(1)});S.weights.sort((a,b)=>a.date<b.date?-1:1);save();toast('Weight saved');render();return true}

