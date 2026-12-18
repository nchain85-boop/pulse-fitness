/* ---------- tabs ---------- */
const TABS=[['today','Today'],['train','Train'],['eat','Eat'],['progress','Progress'],['goals','Goals']];
const TITLES={today:['Today',''],train:['Train','Pick a session and press play.'],eat:['Eat','Log meals or use a plan.'],progress:['Progress','Your trend over time.'],goals:['Goals','Targets, weight and data.']};
let tab='today';
$('#tabs').insertAdjacentHTML('beforeend',TABS.map(([k,l])=>`<button data-tab="${k}" aria-label="${l}">${icon[k]}<span>${l}</span></button>`).join(''));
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
addEventListener('hashchange',()=>go(location.hash.slice(1),false));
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
  $('#streakN').textContent=st.cur;const fl=$('#flame');fl.classList.toggle('lit',st.todayDone);fl.classList.remove('t1','t2','t3');if(st.cur>=30)fl.classList.add('t3');else if(st.cur>=7)fl.classList.add('t2');else if(st.cur>=3)fl.classList.add('t1');fl.querySelector('svg').style.transform=`scale(${1+Math.min(st.cur,30)/30*.45})`;
  {const hr=new Date().getHours();$('header.top').dataset.tod=hr<5||hr>=21?'night':hr<11?'morning':hr<17?'day':'evening'}
  const [t,s]=TITLES[tab];$('#title').textContent=t;
  const h=new Date().getHours();
  $('#sub').textContent=tab==='today'?((h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(S.settings.name?', '+S.settings.name:'')+'.'):s;
  $('#demo').innerHTML=S.demo?`<div class="banner"><span>You're looking at sample data.</span><button id="clearDemo">Start fresh</button></div>`:'';
  ({today:rToday,train:rTrain,eat:rEat,progress:rProgress,goals:rGoals})[tab]();
}
function rings(list,center){const R=[70,53,36];return `<div class="rings"><svg viewBox="0 0 156 156">${list.map(([v,m,c],i)=>{const r=R[i],C=2*Math.PI*r,p=Math.min(v/m,1);return `<circle class="bgc" cx="78" cy="78" r="${r}" style="stroke:color-mix(in srgb,${c} 16%,var(--card))"/><circle class="fg" cx="78" cy="78" r="${r}" stroke="${c}" style="color:${c}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${C*(1-p)+(p>0?0:0)}"/>`}).join('')}</svg><div class="mid">${center}</div></div>`}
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
function countUp(el,to){const str=Math.round(to).toLocaleString();let n=0;el.innerHTML=[...str].map(ch=>/\d/.test(ch)?`<span class="od"><span class="odc" style="transition-delay:${(n++)*60}ms">${[0,1,2,3,4,5,6,7,8,9].map(d=>`<span>${d}</span>`).join('')}</span></span>`:`<span>${ch}</span>`).join('');el.setAttribute('aria-label',str);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{let i=0;[...str].forEach(ch=>{if(/\d/.test(ch)){const c=el.querySelectorAll('.odc')[i++];if(c){c.style.transform=`translateY(-${ch}em)`;const g=c.children[+ch];if(g)c.parentNode.style.width=g.getBoundingClientRect().width+'px'}}})}))}
function statBar(lab,val,max,unit,col){const p=Math.min(val/max*100,100);return `<div class="stat"><div class="lab"><span>${lab}</span><b>${Math.round(val)} / ${max}${unit}</b></div><div class="bar"><i style="background:${col}" data-w="${p}%"></i></div></div>`}

const TODAY_CARDS=[['water','Water'],['habits','Daily habits'],['week','This week'],['meals',"Today's meals"],['quick','Quick actions']];
function todayOrder(){const o=(S.todayOrder||[]).filter(k=>TODAY_CARDS.some(c=>c[0]===k));TODAY_CARDS.forEach(c=>{if(!o.includes(c[0]))o.push(c[0])});return o}
function customSheet(){const o=todayOrder(),h=S.todayHidden||['quick'];openSheet(`<h2>Customise Today</h2><p class="muted" style="margin-top:0">Your rings and next workout always stay at the top. Choose what shows below them, and in what order.</p>
  <div class="custlist">${o.map((k,i)=>`<div class="cust"><button class="tog ${h.includes(k)?'':'on'}" data-showcard="${k}" style="flex:1"><span>${TODAY_CARDS.find(c=>c[0]===k)[1]}</span><i></i></button><button class="star" data-move="${k}" data-dir="-1" aria-label="Move up" ${i?'':'disabled style="opacity:.3"'}>↑</button><button class="star" data-move="${k}" data-dir="1" aria-label="Move down" ${i<o.length-1?'':'disabled style="opacity:.3"'}>↓</button></div>`).join('')}</div>
  <button class="btn wide" style="margin-top:12px" data-act="close">Done</button>`)}
let prevRing=null;
function rToday(){ensureWH();
  const k=dkey(),f=dayFood(k),kc=sum(f,'kcal'),G=S.settings;
  const ws=weekStart(),wkDone=S.sessions.filter(s=>parseKey(s.date)>=ws).length;
  const todays=S.sessions.filter(s=>s.date===k);
  const todayPlan=planFor(new Date()),next=todayPlan||(S.plan?LIB.find(w=>w.id==='mob'):LIB[(new Date().getDate())%LIB.length]);
  const mp=PLANS.find(p=>p.id===(S.plan?.diet||'bal'));
  const left=G.kcal-kc;
  const dots=[...Array(7)].map((_,i)=>{const d=addDays(ws,i),dk=dkey(d);const done=S.sessions.some(s=>s.date===dk);const pl=!done&&planFor(d);return `<div class="dot ${done?'done':pl?'planned':''} ${dk===k?'today':''}">${'MTWTFSS'[i]}</div>`}).join('');
  const el=$('#v-today');
  const B={week:`
  <div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">This week</h2><span class="muted">${wkDone} of ${G.weekly} workouts</span></div>${S.plan?'':''}
    <div class="dots" style="margin-top:12px">${dots}</div><div class="muted" style="margin-top:10px">${icon.snow.replace('<svg','<svg class="ico"')} Streak freeze: ${streakInfo().freezeUsed?'used this week, back on Monday':'ready. Miss one day this week and your streak is safe.'}</div></div>`,water:waterCard(k),habits:habitCard(k),meals:`
  ${S.plan&&!f.length?`<div class="card"><h2>Today's meals</h2><p class="muted" style="margin:-4px 0 12px">Your ${esc(mp.name.toLowerCase())} plan, scaled to ${G.kcal.toLocaleString()} kcal.</p><button class="btn alt wide" data-plan="${mp.id}" data-pday="${k}">Fill today's log from my plan</button></div>`:''}`,quick:`
  <div class="quick">
    <button class="qbtn" data-act="food">${icon.eat}Log food</button>
    <button class="qbtn" data-act="train">${icon.train}Workout</button>
    <button class="qbtn" data-act="weight">${icon.scale}Weigh in</button></div>`};
  const order=todayOrder();
  el.innerHTML=`
  <div class="card"><div class="hero" style="grid-template-columns:156px minmax(0,1fr)">${rings([[kc,G.kcal,'var(--hot)'],[sum(f,'p'),G.protein,'var(--sea)'],[(S.water?.[k]||0),G.water||2500,'var(--aqua)']],`<b data-count="${Math.abs(left)}">0</b><small>${left>=0?'kcal left':'kcal over'}</small>`)}
    <div class="legend"><div class="lg"><i style="background:var(--hot)"></i><div><b>${kc.toLocaleString()} <span>/ ${G.kcal.toLocaleString()} kcal</span></b></div></div><div class="lg"><i style="background:var(--sea)"></i><div><b>${Math.round(sum(f,'p'))}g <span>/ ${G.protein}g protein</span></b></div></div><div class="lg"><i style="background:var(--aqua)"></i><div><b>${fmtWater(S.water?.[k]||0)} <span>/ ${fmtWater(G.water||2500)}</span></b></div></div></div></div></div>
  <div class="card"><h2>${todays.length?'Done today':S.plan&&!todayPlan?'Rest day':'Up next'}</h2>${S.plan&&!todayPlan&&!todays.length?'<p class="muted" style="margin:-4px 0 10px">No workout planned today. Recover, or try something light.</p>':''}
    ${todays.length?todays.map(s=>`<div class="item"><div class="in"><div><b>${esc(s.name)}</b><br><small>${fmtT(s.dur)} · ${s.sets} sets</small></div>${icon.check}</div></div>`).join(''):''}
    <button class="hero-wk cov press" style="--c:${next.col}" data-start="${next.id}"><div><div style="opacity:.85;font-size:14px;font-weight:600">${esc(next.tag)} · ${next.min} min</div><h3>${esc(next.name)}</h3><div style="opacity:.85;font-size:14px">${next.ex.length} exercises</div><span class="go">${icon.play} Start</span></div><div class="figwrap">${figSVG(coverPat(next),7)}</div></button></div>
  ${S.recapSeen!==dkey(ws)&&recap(addDays(ws,-7)).workouts+recap(addDays(ws,-7)).logged>0?`<button class="card press" data-act="recap" style="display:block;width:100%;text-align:start;background:var(--ink);color:var(--bg)"><div class="muted" style="color:inherit;opacity:.7">Weekly recap · ${wkLabel(addDays(ws,-7))}</div><h2 style="margin:6px 0 4px">${recapHeadline(recap(addDays(ws,-7)))}</h2><span style="color:var(--hot2);font-weight:600">See your week →</span></button>`:''}
  ${backupDue()?`<div class="card" style="border:2px dashed var(--hot)"><h2>Back up your progress</h2><p class="muted" style="margin:-4px 0 12px">${S.lastBackup?'It has been over a week since your last backup.':'You have not saved a backup yet.'} It takes one tap and keeps your history safe.</p><div class="g2"><button class="btn" data-act="saveFile">Save backup</button><button class="btn ghost" data-act="nagLater">Later</button></div></div>`:''}
  ${S.profile||S.planPromptOff?'':`<div class="card" style="background:linear-gradient(160deg,var(--sea),#0b3f43);color:#fff"><h2>Get your personal plan</h2><p style="margin:0 0 12px;opacity:.9">Answer 6 quick questions and Pulse sets your targets and builds your week.</p><div class="row2"><button class="btn" data-act="onboard" style="background:#fff;color:#0f5e63">Build my plan</button><button class="btn" data-act="planOff" style="background:rgba(255,255,255,.15)">Not now</button></div></div>`}
  ${order.filter(x=>!(S.todayHidden||['quick']).includes(x)).map(x=>B[x]).join('')}
  <button class="link" data-act="customToday" style="margin:4px 0 10px">Customise Today</button>`;
  const nowR=[kc/G.kcal,sum(f,'p')/G.protein,(S.water[k]||0)/(G.water||2500)];if(prevRing){nowR.forEach((v,i)=>{if(prevRing[i]<1&&v>=1)setTimeout(()=>ringBurst(i),1200)})}prevRing=nowR;
  animate(el);
}
function ringBurst(i){const c=$$('#v-today .rings circle.fg')[i];const R=$('#v-today .rings');if(!c||!R)return;const [x,y]=centerOf(R),rad=[70,53,36][i]*R.clientWidth/156;c.classList.add('flash');R.classList.add('spin');setTimeout(()=>R.classList.remove('spin'),900);for(let a=0;a<24;a++){const an=a/24*Math.PI*2;burst(x+Math.cos(an)*rad,y+Math.sin(an)*rad,{n:2,speed:2,k:'star',r:3,g:.02,life:36,cols:[getComputedStyle(c).stroke,'#ffe066']})}vib([20,40,20]);beep(880,.1);setTimeout(()=>beep(1320,.16),120);toast(['Calorie goal reached!','Protein goal hit!','Water goal reached!'][i])}
function rTrain(){
  const el=$('#v-train');const tags=['All','20 min or less',...new Set(allWorkouts().map(w=>w.tag))];
  const cur=el.dataset.f||'All';
  const list=allWorkouts().filter(w=>cur==='All'||w.tag===cur||(cur==='20 min or less'&&w.min<=20));
  const recent=S.sessions.slice(-3).reverse();
  el.innerHTML=`${S.plan?`<div class="card"><div class="row2" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Your week</h2><button class="btn alt sm" data-act="onboard">Change plan</button></div>${weekRows()}</div>`:''}<div class="quick" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:14px"><button class="qbtn" data-act="timer" style="background:var(--card)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>Interval timer</button><button class="qbtn" data-act="lib" style="background:var(--card)">${icon.body}Exercise guides</button></div><div class="card" style="padding:12px 14px"><div class="chips">${tags.map(t=>`<button class="chip ${t===cur?'on':''}" data-filter="${esc(t)}">${esc(t)}</button>`).join('')}</div>
  <div class="wks">${list.map(w=>`<button class="wk press" data-start="${w.id}">${cover(w)}<div><h3>${esc(w.name)}</h3><div class="muted">${esc(w.tag)} · ${w.min} min · ${w.ex.length} exercises</div></div><span class="go">${icon.play}</span></button>`).join('')}</div>
  <button class="btn alt wide" style="margin-top:12px" data-act="build">${S.custom.length?'Build or edit your workouts':'Build your own workout'}</button></div>
  <div class="card"><div class="row2" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Recent sessions</h2>${S.sessions.length?`<button class="btn alt sm" data-act="history">All history</button>`:''}</div>${recent.length?recent.map(s=>`<div class="row2 hrow" role="button" tabindex="0" data-hist="${S.sessions.indexOf(s)}" aria-label="Open ${esc(s.name)}"><div><b>${esc(s.name)}</b><br><span class="muted">${parseKey(s.date).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}</span></div><span class="muted">${fmtT(s.dur)} · ${s.sets} sets</span></div>`).join(''):'<div class="empty">No sessions yet. Press play on any workout.</div>'}</div>`;
  animate(el);
}
let eatDay=dkey();
function rEat(){ensureWH();
  const el=$('#v-eat'),f=dayFood(eatDay),G=S.settings,kc=sum(f,'kcal');
  const days=[...Array(7)].map((_,i)=>addDays(new Date(),-i));
  el.innerHTML=`<div class="card" style="padding:12px 14px"><div class="chips">${days.map(d=>{const k=dkey(d);return `<button class="chip ${k===eatDay?'on':''}" data-day="${k}" aria-pressed="${k===eatDay}">${k===dkey()?'Today':d.toLocaleDateString(undefined,{weekday:'short',day:'numeric'})}</button>`}).join('')}</div>
   ${statBar('Calories',kc,G.kcal,'','var(--hot)')}${statBar('Protein',sum(f,'p'),G.protein,'g','var(--sea)')}</div>
  <div class="card">${MEALS.map(m=>{const it=f.filter(x=>x.meal===m);return `<div class="meal"><div class="meal-h"><h3>${m} <span class="muted">${sum(it,'kcal')} kcal</span></h3><div class="row2 mbtns">${it.length?`<button class="btn ghost sm" data-savemeal="${m}">Save</button>`:`<button class="btn ghost sm" data-copy="${m}" aria-label="Copy ${m} from yesterday">Yesterday</button>`}<button class="btn alt sm" data-add="${m}" aria-label="Add to ${m}">+ Add</button></div></div>
    ${it.length?it.map(x=>`<div class="item" data-id="${x.id}"><span class="del">Delete</span><div class="in"><div><b>${esc(x.name)}</b><br><small>${x.kcal} kcal · ${x.p}g protein</small></div><button class="x" data-del="${x.id}" aria-label="Delete">${icon.x}</button></div></div>`).join(''):'<div class="empty">Nothing logged.</div>'}</div>`}).join('')}
    <div class="muted" style="margin-top:6px">Tip: swipe an item left to delete it.</div>${f.length?'':`<button class="btn alt wide" style="margin-top:12px" data-copy="">Copy all of yesterday's meals</button>`}</div>
  <h2 style="margin:4px 4px 10px;font-size:20px">Meal plans</h2>
  <div class="plans">${PLANS.map(p=>`<div class="plan" style="background:${p.col}"><h3>${p.name}</h3><div style="font-size:14px;opacity:.9">Scaled to your ${S.settings.kcal.toLocaleString()} kcal a day</div><ul>${MEALS.map(m=>`<li><b>${m}:</b> ${p.meals[m].map(i=>FOODS[i][0].split(',')[0]).join(', ')}</li>`).join('')}</ul><button class="btn sm" data-plan="${p.id}">Use for this day</button></div>`).join('')}</div>`;
  bindSwipe(el);animate(el);
}
let chartRange=7;
function rProgress(){
  const el=$('#v-progress'),st=streakInfo();
  const totalMin=Math.round(sum(S.sessions,'dur')/60);
  el.innerHTML=`<div class="kpis"><div class="kpi"><b data-count="${st.cur}">0</b><span>day streak</span></div><div class="kpi"><b data-count="${S.best}">0</b><span>best streak</span></div><div class="kpi"><b data-count="${S.sessions.length}">0</b><span>workouts</span></div></div>
  <div class="g2" style="margin-bottom:14px"><button class="btn alt" data-act="recap">Weekly recap</button><button class="btn alt" data-share="streak">Share streak</button></div>
  <div class="card"><h2>Workouts per week</h2><svg class="chart" id="cW"></svg><div class="muted">${totalMin.toLocaleString()} minutes trained in total. Dashed line is your goal.</div></div>
  <div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Calories</h2><div class="seg">${[7,30].map(n=>`<button class="${n===chartRange?'on':''}" data-range="${n}">${n} days</button>`).join('')}</div></div><svg class="chart" id="cK"></svg><div class="muted">Dashed line is your ${S.settings.kcal} kcal target.</div></div>
  <div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Body weight</h2><button class="btn alt sm" data-act="weight">Weigh in</button></div><svg class="chart" id="cB"></svg><div class="muted">${S.weights.length?`Latest ${wFmt(S.weights.at(-1).kg)}, goal ${wFmt(S.settings.targetWeight)}.`:'Weigh in a couple of times to see your trend.'}</div></div>
  <div class="card"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">Badges</h2><span class="muted">${Object.keys(S.badges||{}).length} of ${BADGES.length}</span></div><div class="badges" style="margin-top:12px">${BADGES.map(b=>medal(b,S.badges?.[b[0]])).join('')}</div></div>
  <div class="card"><h2>Personal records</h2>${Object.keys(S.prs||{}).length?Object.entries(S.prs).sort((a,b)=>a[1].date<b[1].date?1:-1).slice(0,8).map(([n,p])=>`<div class="prrow"><span>${esc(exName(n))}<br><small class="muted">${parseKey(p.date).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</small></span><b>${fmtPR(p)}</b></div>`).join(''):'<div class="empty">Finish a workout to set your first records.</div>'}</div>
  <div class="card"><h2>Streak calendar</h2><div class="cal">${calendar()}</div><div class="muted" style="margin-top:8px">Light: food, water or habits logged. Bright: workout done. Blue: a streak freeze saved your streak.</div></div>`;
  animate(el);requestAnimationFrame(drawCharts);
}
function calendar(){
  const fz=streakInfo().frozen,end=new Date(),start=addDays(weekStart(end),-28);let h=DAYS.slice(1).concat('S').map(d=>`<div style="background:none">${d}</div>`).join('');
  for(let d=start;d<=end;d=addDays(d,1)){const k=dkey(d),w=S.sessions.some(s=>s.date===k),f=S.food.some(x=>x.date===k)||(S.water?.[k]>0)||(S.habitLog?.[k]?.length>0);h+=`<div class="${w?'l2':f?'l1':fz.has(k)?'fz':''} ${k===dkey()?'t':''}">${fz.has(k)?'❄':d.getDate()}</div>`}
  return h;
}
function rGoals(){ensureWH();
  const G=S.settings,el=$('#v-goals');
  el.innerHTML=`<div class="card"><h2>Your plan</h2>${S.profile?`<p class="muted" style="margin:0 0 12px">${esc(GOALS.find(g=>g.id===S.profile.goal)?.t||'')} · ${S.profile.days} days a week · ${esc(EQUIP.find(g=>g.id===S.profile.equip)?.t||'')} · ${esc(DIETS.find(g=>g.id===S.profile.diet)?.t||'')}</p>`:'<p class="muted" style="margin:0 0 12px">You have not set up a personal plan yet.</p>'}<button class="btn alt wide" data-act="onboard">${S.profile?'Redo my plan':'Build my plan'}</button></div>
  <div class="card"><h2>Your targets</h2><div class="seg" role="group" aria-label="Units" style="width:100%;display:grid;grid-template-columns:1fr 1fr;margin-bottom:12px">${[['kg','Metric (kg)'],['lb','Imperial (lb)']].map(([k,l])=>`<button class="${(G.unit||'kg')===k?'on':''}" data-units="${k}" aria-pressed="${(G.unit||'kg')===k}">${l}</button>`).join('')}</div>
   <label class="f">Your first name<input id="gName" value="${esc(G.name)}" autocomplete="given-name" placeholder="Optional"></label>
   <div class="g2"><label class="f">Daily calories<input id="gKcal" type="number" inputmode="numeric" value="${G.kcal}"></label>
   <label class="f">Daily protein (g)<input id="gProt" type="number" inputmode="numeric" value="${G.protein}"></label>
   <label class="f">Workouts a week<input id="gWeek" type="number" inputmode="numeric" min="1" max="14" value="${G.weekly}"></label>
   <label class="f">Water a day (${IMP()?'fl oz':'ml'})<input id="gWater" type="number" inputmode="numeric" step="${IMP()?8:250}" value="${IMP()?Math.round(G.water/29.5735):G.water}"></label>
   <label class="f">Goal weight (${wU()})<input id="gWt" type="number" inputmode="decimal" step="0.1" value="${toW(G.targetWeight,.1)}"></label></div>
   <button class="btn wide" data-act="saveGoals">Save targets</button></div>
  <div class="card"><h2>Weigh in</h2><div class="row2"><input id="wIn" type="number" inputmode="decimal" step="0.1" placeholder="Weight in ${wU()}" aria-label="Weight in ${wU()}" style="flex:1"><button class="btn" data-act="logWeight">Log</button></div>
   ${S.weights.slice(-4).reverse().map(w=>`<div class="row2" style="justify-content:space-between;padding:8px 2px;border-bottom:1px solid var(--line)"><span>${parseKey(w.date).toLocaleDateString(undefined,{day:'numeric',month:'short'})}</span><b>${wFmt(w.kg)}</b></div>`).join('')}</div>
  <div class="card"><h2>Sound and vibration</h2><div class="g2"><button class="tog ${G.sound!==false?'on':''}" data-tog="sound" aria-pressed="${G.sound!==false}"><span>Sounds</span><i></i></button><button class="tog ${G.haptics!==false?'on':''}" data-tog="haptics" aria-pressed="${G.haptics!==false}"><span>Vibration</span><i></i></button></div></div>
  <div class="card"><h2>Appearance</h2><div class="seg" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr)">${[['auto','Auto'],['light','Light'],['dark','Dark']].map(([k,l])=>`<button class="${(G.theme||'auto')===k?'on':''}" data-thm="${k}">${l}</button>`).join('')}</div>
   <div class="swatches">${Object.entries(ACCENTS).map(([k,a])=>`<button class="acc ${(G.accent||'coral')===k?'on':''}" data-accent="${k}" style="background:linear-gradient(135deg,${a[0]},${a[1]})" aria-label="${a[2]}"></button>`).join('')}</div></div>
  <div class="card"><h2>Daily habits</h2><p class="muted" style="margin:0 0 12px">${S.habits.length} chosen: ${esc(S.habits.map(id=>allHabits().find(h=>h[0]===id)?.[1]).filter(Boolean).join(', ')||'none')}.</p><button class="btn alt wide" data-act="habits">Choose habits</button></div>
  <div class="card" id="datacard"><h2>Your data</h2><p class="muted" style="margin-top:0">Everything is stored only in this browser on this phone. ${S.persisted?'This browser has agreed to keep it safe from automatic clean-up.':'Save a backup file now and then, so nothing is lost if the browser clears its storage.'} <b>${S.lastBackup?`Last backup: ${parseKey(S.lastBackup).toLocaleDateString(undefined,{day:'numeric',month:'short'})}.`:'No backup yet.'}</b></p>
   <div class="g2" style="margin-bottom:10px"><button class="btn" data-act="saveFile">Save backup file</button><label class="btn alt" style="display:grid;place-items:center;cursor:pointer">Restore from file<input type="file" id="restoreFile" accept=".json,application/json" hidden></label></div>
   <div class="row2"><button class="btn ghost sm" data-act="export">Copy as text</button><button class="btn ghost sm" data-act="import">Paste text</button><button class="btn ghost sm" data-act="reset" style="color:#d93b3b">Erase all</button></div></div>
  ${installCard()}`;
  animate(el);
}

/* ---------- charts ---------- */
function svgSize(svg){const w=svg.clientWidth||320,h=svg.clientHeight||170;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);return [w,h]}
function drawCharts(){
  const cW=$('#cW');if(!cW)return;
  { // workouts per week
    const [w,h]=svgSize(cW),N=8,ws=weekStart(),data=[...Array(N)].map((_,i)=>{const a=addDays(ws,(i-N+1)*7),b=addDays(a,7);return {l:a.toLocaleDateString(undefined,{day:'numeric',month:'short'}),v:S.sessions.filter(s=>{const d=parseKey(s.date);return d>=a&&d<b}).length}});
    const max=Math.max(S.settings.weekly,...data.map(d=>d.v),1)+1,pl=8,pb=22,bw=(w-pl*2)/N,y=v=>h-pb-(v/max)*(h-pb-12);
    let g=data.map((d,i)=>{const x=pl+i*bw+bw*.18,bh=h-pb-y(d.v);return `<rect x="${x}" y="${h-pb}" width="${bw*.64}" height="0" rx="7" fill="${i===N-1?'var(--hot)':'var(--tint)'}"><animate attributeName="height" to="${bh}" dur=".7s" begin="${i*.05}s" fill="freeze" calcMode="spline" keySplines=".2 .9 .3 1"/><animate attributeName="y" to="${y(d.v)}" dur=".7s" begin="${i*.05}s" fill="freeze" calcMode="spline" keySplines=".2 .9 .3 1"/></rect>${d.v?`<text x="${x+bw*.32}" y="${y(d.v)-5}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${d.v}</text>`:''}${i%2===N%2?'':`<text x="${x+bw*.32}" y="${h-5}" text-anchor="middle">${d.l}</text>`}`}).join('');
    g+=`<line x1="${pl}" x2="${w-pl}" y1="${y(S.settings.weekly)}" y2="${y(S.settings.weekly)}" stroke="var(--sea)" stroke-dasharray="5 5" stroke-width="2"/>`;
    cW.innerHTML=g;
  }
  { // calories line
    const cK=$('#cK'),[w,h]=svgSize(cK),N=chartRange,data=[...Array(N)].map((_,i)=>{const d=addDays(new Date(),i-N+1);return {d,v:sum(dayFood(dkey(d)),'kcal')}});
    cK.innerHTML=line(data,w,h,S.settings.kcal,'var(--hot)',d=>d.toLocaleDateString(undefined,N>7?{day:'numeric',month:'short'}:{weekday:'short'}),N>7?7:1);
  }
  { const cB=$('#cB'),[w,h]=svgSize(cB),data=S.weights.slice(-12).map(x=>({d:parseKey(x.date),v:toW(x.kg,.1)}));
    cB.innerHTML=data.length>1?line(data,w,h,toW(S.settings.targetWeight,.1),'var(--sea)',d=>d.toLocaleDateString(undefined,{day:'numeric',month:'short'}),3,true):`<text x="10" y="${h/2}">Log two weigh-ins to draw a trend.</text>`;
  }
}
function line(data,w,h,target,col,lab,every,fit){
  const pl=40,pr=12,pt=14,pb=22,vals=data.map(d=>d.v).concat(target);
  let lo=fit?Math.min(...vals)-1:0,hi=Math.max(...vals)*(fit?1:1.1)+(fit?1:0);if(hi<=lo)hi=lo+1;
  const x=i=>pl+(data.length<2?0:i*(w-pl-pr)/(data.length-1)),y=v=>pt+(1-(v-lo)/(hi-lo))*(h-pt-pb);
  const pts=data.map((d,i)=>[x(i),y(d.v)]),path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
  const area=path+`L${x(data.length-1)} ${h-pb}L${pl} ${h-pb}Z`,len=4000;
  let g=`<defs><linearGradient id="g${col.length}${fit?1:0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>`;
  [lo,(lo+hi)/2,hi].forEach(v=>g+=`<text x="${pl-6}" y="${y(v)+4}" text-anchor="end">${Math.round(v)}</text>`);
  g+=`<path d="${area}" fill="url(#g${col.length}${fit?1:0})"/><path d="${path}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${len}"><animate attributeName="stroke-dashoffset" to="0" dur="1.1s" fill="freeze"/></path>`;
  g+=`<line x1="${pl}" x2="${w-pr}" y1="${y(target)}" y2="${y(target)}" stroke="var(--mute)" stroke-dasharray="5 5" stroke-width="1.5"/>`;
  pts.forEach((p,i)=>{g+=`<circle cx="${p[0]}" cy="${p[1]}" r="${data.length>14?2.5:4}" fill="var(--card)" stroke="${col}" stroke-width="2"/>`;if(i%every===(data.length-1)%every)g+=`<text x="${p[0]}" y="${h-5}" text-anchor="${i===data.length-1&&data.length>1?'end':'middle'}">${lab(data[i].d)}</text>`});
  return g;
}
addEventListener('resize',()=>{if(tab==='progress')drawCharts()});

/* ---------- sheets ---------- */
function openSheet(html){$('#sheet').innerHTML='<div class="grab"></div>'+html;$('#sheet').classList.add('on');$('#sheetBg').classList.add('on');setTimeout(()=>$('#sheet input:not([type=date])')?.focus({preventScroll:true}),350)}
function closeSheet(){const sh=$('#sheet');sh.style.transform='';sh.classList.remove('on');$('#sheetBg').classList.remove('on')}
{const sh=document.getElementById('sheet');let y0=null,dy=0,t0=0;
 sh.addEventListener('touchstart',e=>{if(sh.scrollTop>0||e.target.closest('input,textarea,.flist,.plans,.chips'))return;y0=e.touches[0].clientY;dy=0;t0=Date.now();sh.style.transition='none'},{passive:true});
 sh.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);sh.style.transform=`translateY(${dy}px)`},{passive:true});
 sh.addEventListener('touchend',()=>{if(y0==null)return;sh.style.transition='';const v=dy/(Date.now()-t0);y0=null;if(dy>110||v>.6){closeSheet()}else sh.style.transform=''},{passive:true});}
$('#sheetBg').addEventListener('click',closeSheet);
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
   <div class="habits">${list.map(h=>`<button class="habit ${done.includes(h[0])?'on':''}" data-habit="${h[0]}" aria-pressed="${done.includes(h[0])}"><span class="hi">${hIcon(h)}</span><span>${esc(h[1])}</span><span class="hc">${icon.check}</span></button>`).join('')}</div></div>`;
}
function habitSheet(){
  openSheet(`<h2>Choose your habits</h2><p class="muted" style="margin-top:0">Tick off chosen habits on Today. Any habit you tick keeps your streak alive.</p>
   <div class="habits">${allHabits().map(h=>`<button class="habit ${S.habits.includes(h[0])?'on':''}" data-pickhabit="${h[0]}" aria-pressed="${S.habits.includes(h[0])}"><span class="hi">${hIcon(h)}</span><span>${esc(h[1])}</span><span class="hc">${icon.check}</span></button>`).join('')}</div>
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
const catFoods=()=>FOODS.map(f=>({name:f[0],kcal:f[1],p:f[2],c:f[3],f:f[4]}));
let shown=[];
function foodRow(o,i){const fav=S.favs.some(x=>x.name===o.name);return `<div class="frow"><button class="fopt press" data-fi="${i}"><span><b>${esc(o.name)}</b><br><small class="muted">${Math.round(o.p*portion)}g protein · ${Math.round(o.c*portion)}g carbs</small></span><span>${Math.round(o.kcal*portion)} kcal</span></button><button class="star ${fav?'on':''}" data-star="${i}" aria-label="${fav?'Remove from':'Add to'} favourites">${fav?'★':'☆'}</button></div>`}
function copyFrom(day,meal){const y=dkey(addDays(parseKey(day),-1)),src=S.food.filter(f=>f.date===y&&(!meal||f.meal===meal));if(!src.length){toast(meal?`Nothing logged for ${meal.toLowerCase()} yesterday`:'Nothing logged yesterday');return}
  const added=src.map(f=>({...f,id:uid(),date:day,at:dkey()}));S.food.push(...added);save();vib(12);toast(`Copied ${added.length} item${added.length>1?'s':''} from yesterday`,()=>{const ids=new Set(added.map(a=>a.id));S.food=S.food.filter(x=>!ids.has(x.id));save();render()});render();checkGoal()}
let addMeal='Breakfast';
function foodSheet(meal){
  addMeal=meal||(()=>{const h=new Date().getHours();return h<11?'Breakfast':h<15?'Lunch':h<20?'Dinner':'Snacks'})();
  portion=1;fTab=recentFoods().length?'recent':'all';
  openSheet(`<h2>Add food</h2><div class="chips">${MEALS.map(m=>`<button class="chip ${m===addMeal?'on':''}" data-meal="${m}" aria-pressed="${m===addMeal}">${m}</button>`).join('')}</div>
   <div class="row2" style="margin-bottom:10px;flex-wrap:nowrap"><span class="muted" style="font-size:14px;white-space:nowrap">Portion</span><div class="seg" style="margin:0;flex:1;display:grid;grid-template-columns:repeat(4,1fr);width:auto">${[.5,1,1.5,2].map(v=>`<button class="${v===1?'on':''}" data-portion="${v}">${v===.5?'½':v===1.5?'1½':v}×</button>`).join('')}</div></div>
   <div class="row2" style="margin-bottom:10px;flex-wrap:nowrap"><input id="fSearch" type="search" placeholder="Search foods and brands" autocomplete="off" style="flex:1"><button class="btn alt" data-act="scan" aria-label="Scan a barcode" style="padding:0 14px">${icon.barcode}</button></div>
   <div class="seg" id="fTabs" style="width:100%;display:grid;grid-template-columns:repeat(4,1fr)">${[['recent','Recent'],['fav','Starred'],['meals','Meals'],['all','All']].map(([k,l])=>`<button class="${k===fTab?'on':''}" data-ftab="${k}">${l}</button>`).join('')}</div>
   <div class="flist" id="flist"></div>
   <div id="offBox"></div>
   <details><summary style="font-weight:600;padding:8px 0;cursor:pointer">Add your own food</summary>
    <label class="f">Name<input id="cName" placeholder="e.g. Homemade chilli"></label>
    <div class="g3"><label class="f">kcal<input id="cK" type="number" inputmode="numeric"></label><label class="f">Protein g<input id="cP" type="number" inputmode="numeric"></label><label class="f">Carbs g<input id="cC" type="number" inputmode="numeric"></label></div>
    <button class="btn wide" data-act="customFood">Add</button></details>`);
  listFoods('');
}
function listFoods(q){
  const ql=(q||$('#fSearch')?.value||'').toLowerCase().trim(),el=$('#flist');if(!el)return;
  $$('#fTabs button').forEach(b=>b.classList.toggle('on',!ql&&b.dataset.ftab===fTab));
  if(!ql){const b=$('#offBox');if(b)b.innerHTML=''}
  if(!ql&&fTab==='meals'){el.innerHTML=S.savedMeals.length?S.savedMeals.map((m,i)=>`<div class="frow"><button class="fopt press" data-smeal="${i}"><span><b>${esc(m.name)}</b><br><small class="muted">${m.items.length} items · ${Math.round(sum(m.items,'p')*portion)}g protein</small></span><span>${Math.round(sum(m.items,'kcal')*portion)} kcal</span></button><button class="star" data-delmeal="${i}" aria-label="Delete saved meal">${icon.x}</button></div>`).join(''):'<div class="empty">No saved meals yet. On the Eat tab, tap "Save" next to a meal to reuse it in one tap.</div>';return}
  let src=ql?[...recentFoods(),...S.favs,...catFoods()]:fTab==='recent'?recentFoods():fTab==='fav'?S.favs:catFoods();
  if(ql){const seen=new Set();src=src.filter(o=>o.name.toLowerCase().includes(ql)&&!seen.has(o.name)&&seen.add(o.name))}
  shown=src;offSearch(ql);
  el.innerHTML=src.map(foodRow).join('')||`<div class="empty">${ql?'No match. Add it as your own food below.':fTab==='fav'?'Tap ☆ on any food to keep it here.':'Foods you log will appear here.'}</div>`;
}
function addFood(o,noPortion){setTimeout(()=>flyChip(`+${Math.round(o.kcal*(noPortion?1:portion))} kcal`),10);pop(3);const day=tab==='eat'?eatDay:dkey();if(!noPortion&&portion!==1){const k=portion;o={...o,name:o.name+` (${k===.5?'½':k===1.5?'1½':k}×)`,kcal:Math.round(o.kcal*k),p:Math.round(o.p*k),c:Math.round(o.c*k),f:Math.round((o.f||0)*k)}}const it={id:uid(),date:day,at:dkey(),meal:addMeal,...o};S.food.push(it);save();vib(12);toast(`Added ${o.name}`,()=>{S.food=S.food.filter(x=>x.id!==it.id);save();render()});render();checkGoal()}
function buildSheet(id){
  const w=id&&S.custom.find(x=>x.id===id),exTxt=w?w.ex.map(e=>`${e[0]} ${e[1]}x${e[2]}${e[3]?' '+toW(e[3]):''}`).join('\n'):'';
  openSheet(`<h2>${w?'Edit workout':'Build a workout'}</h2><label class="f">Name<input id="bName" placeholder="e.g. Morning dumbbells" value="${esc(w?.name||'')}"></label>
  <label class="f">Exercises, one per line as name, sets x reps, weight in ${wU()}<textarea id="bEx" placeholder="Squat 3x10 40&#10;Push-up 3x12&#10;Row 3x10 20">${esc(exTxt)}</textarea></label>
  <div class="g2"><label class="f">Type<select id="bTag">${['Strength','Cardio','Core','Recovery'].map(t=>`<option ${w?.tag===t?'selected':''}>${t}</option>`).join('')}</select></label><label class="f">Minutes<input id="bMin" type="number" value="${w?.min||30}"></label></div>
  <button class="btn wide" data-act="saveBuild" ${w?`data-id="${w.id}"`:''}>${w?'Save changes':'Save workout'}</button>
  ${w?`<button class="btn ghost wide" style="margin-top:8px;color:#d93b3b" data-delwk="${w.id}">Delete workout</button>`:S.custom.length?`<h3 style="font-size:17px;margin:16px 0 6px">Your workouts</h3>${S.custom.map(x=>`<div class="row2" style="justify-content:space-between;padding:6px 2px;border-bottom:1px solid var(--line)"><span>${esc(x.name)}</span><div class="row2" style="gap:6px"><button class="btn alt sm" data-editwk="${x.id}">Edit</button><button class="btn ghost sm" data-delwk="${x.id}" style="color:#d93b3b">Delete</button></div></div>`).join('')}`:''}`);
}
function weightSheet(){openSheet(`<h2>Weigh in</h2><label class="f">Weight (${wU()})<input id="wSheet" type="number" inputmode="decimal" step="0.1" value="${S.weights.at(-1)?toW(S.weights.at(-1).kg,.1):''}"></label><button class="btn wide" data-act="logWeightSheet">Save</button>`)}
function logWeight(v){v=fromW(v);if(!(v>20&&v<400)){toast(`Enter a weight in ${wU()}`);return false}const k=dkey();S.weights=S.weights.filter(w=>w.date!==k);S.weights.push({date:k,kg:+v.toFixed(1)});S.weights.sort((a,b)=>a.date<b.date?-1:1);save();toast('Weight saved');render();return true}

