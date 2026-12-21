/* ---------- visual workout builder ----------
   Pick moves from the exercise list, set sets, reps and weight with plain number fields, reorder and save. */
let bld=null;
function buildSheet(id){const w=id&&S.custom.find(x=>x.id===id);
  bld={id:w?.id||null,name:w?.name||'',tag:w?.tag||'Strength',min:w?.min||30,ex:w?w.ex.map(e=>[...e]):[],pick:false,q:'',part:'All'};
  openSheet(`<div id="bwrap">${buildHTML()}</div>`,{guard:true,label:'Workout builder'});if(bld.pick)listPick()}
function buildHTML(){
  if(bld.pick){const parts=['All',...new Set(Object.values(EXDB).map(x=>x[1].split(', ')[0]))].slice(0,9);
    return `<div class="row2" style="flex-wrap:nowrap;margin-bottom:8px"><button class="back2" data-act="bBack" aria-label="Back to your workout">${icon.arrow}</button><h2 style="margin:0">Add exercises</h2></div>
    <label class="vh" for="bSearch">Search exercises</label><input id="bSearch" type="search" placeholder="Search exercises or muscles" value="${esc(bld.q)}" autocomplete="off">
    <div class="chips" role="group" aria-label="Body part">${parts.map(p=>`<button class="chip ${bld.part===p?'on':''}" data-bpart="${esc(p)}" aria-pressed="${bld.part===p}">${esc(p[0].toUpperCase()+p.slice(1))}</button>`).join('')}</div>
    <div class="flist" id="bList" style="max-height:46vh"></div>
    <div class="row2" style="margin-top:10px;flex-wrap:nowrap"><label class="vh" for="bCustom">Your own exercise</label><input id="bCustom" placeholder="Or type your own exercise" style="flex:1"><button class="btn alt" data-act="bCustomAdd">Add</button></div>
    <button class="btn wide" data-act="bBack" style="margin-top:12px">Done · ${PL.plural(bld.ex.length,'exercise')}</button>`}
  return `<h2>${bld.id?'Edit workout':'Build a workout'}</h2>
   <label class="f">Name<input id="bName" value="${esc(bld.name)}" maxlength="40" autocomplete="off"></label>
   <div class="g2"><label class="f">Type<select id="bTag">${['Strength','Cardio','Core','Recovery'].map(t=>`<option ${bld.tag===t?'selected':''}>${t}</option>`).join('')}</select></label><label class="f">Minutes<input id="bMin" type="number" inputmode="numeric" min="5" max="180" value="${bld.min}"></label></div>
   <h3 class="sh">Exercises</h3>
   ${bld.ex.length?bld.ex.map((e,i)=>{const sec=isSec(e[0]),bw=!sec&&!(+e[3])&&!defKg(e[0]),nm=esc(exName(e[0]));return `<div class="bex"><div class="bexh"><b>${i+1}. ${nm}</b><div class="row2" style="gap:4px;flex-wrap:nowrap"><button class="ib" data-bmv="${i}" data-d="-1" aria-label="Move ${nm} up" ${i?'':'disabled'}>↑</button><button class="ib" data-bmv="${i}" data-d="1" aria-label="Move ${nm} down" ${i<bld.ex.length-1?'':'disabled'}>↓</button><button class="ib" data-brm="${i}" aria-label="Remove ${nm}">${icon.x}</button></div></div>
     <div class="g3"><label class="f">Sets<input type="number" inputmode="numeric" min="1" max="12" data-bf="${i}.1" value="${e[1]}"></label><label class="f">${sec?'Seconds':'Reps'}<input type="number" inputmode="numeric" min="1" data-bf="${i}.2" value="${e[2]}"></label>${sec?'<span></span>':`<label class="f">${bw?'Weight, optional':'Weight'} (${wU()})<input type="number" inputmode="decimal" min="0" step="0.5" data-bf="${i}.3" value="${+e[3]?toW(e[3]):''}" placeholder="${bw?'–':''}"></label>`}</div></div>`}).join(''):'<div class="empty">No exercises yet. Add some from the exercise list.</div>'}
   <button class="btn alt wide" data-act="bAdd">${icon.plus.replace('<svg','<svg width="16" height="16" aria-hidden="true"')} Add exercises</button>
   <p class="ferr" id="bErr" aria-live="polite"></p>
   <button class="btn wide" data-act="saveBuild">${bld.id?'Save changes':'Save workout'}</button>
   ${bld.id?`<button class="btn ghost wide" style="margin-top:8px;color:var(--danger)" data-delwk="${bld.id}">Delete workout</button>`:''}`}
function drawBuild(focusSel){const w=$('#bwrap');if(!w)return;readBuild();w.innerHTML=buildHTML();if(bld.pick)listPick();markDirty();
  const f=focusSel&&w.querySelector(focusSel);(f||w.querySelector('h2')).focus?.({preventScroll:true})}
function readBuild(){if(bld.pick)return;const n=$('#bName'),t=$('#bTag'),m=$('#bMin');if(n)bld.name=n.value;if(t)bld.tag=t.value;if(m)bld.min=+m.value||30}
function listPick(){const ql=bld.q.toLowerCase().trim(),el=$('#bList');if(!el)return;const have=new Set(bld.ex.map(e=>e[0]));
  const names=Object.keys(EXDB).sort().filter(n=>(n+' '+EXDB[n][1]).toLowerCase().includes(ql)&&(bld.part==='All'||EXDB[n][1].startsWith(bld.part)));
  el.innerHTML=names.map(n=>`<button class="fopt press ${have.has(n)?'added':''}" data-bpick="${esc(n)}" aria-pressed="${have.has(n)}"><span><b>${esc(exName(n))}</b><br><small class="muted">${esc(EXDB[n][1])}</small></span><span class="addl">${have.has(n)?'✓ Added':'+ Add'}</span></button>`).join('')||'<div class="empty">No match. Type it below to add your own.</div>'}
function pickEx(n){const i=bld.ex.findIndex(e=>e[0]===n);if(i>=0)bld.ex.splice(i,1);else bld.ex.push([n,3,isSec(n)?30:10,defKg(n)||0]);markDirty();listPick();const b=$('#bwrap .btn.wide[data-act=bBack]');if(b)b.textContent=`Done · ${PL.plural(bld.ex.length,'exercise')}`;vib(6)}
function saveBuild(){readBuild();const err=$('#bErr'),name=bld.name.trim();
  if(!name){err.textContent='Give your workout a name.';$('#bName').focus();return}
  if(!bld.ex.length){err.textContent='Add at least one exercise.';return}
  const ex=bld.ex.map(e=>[e[0],Math.min(12,Math.max(1,Math.round(+e[1]||3))),Math.max(1,Math.round(+e[2]||10)),Math.max(0,+e[3]||0)]);
  const allW=ex.every(e=>!e[3]),w={id:bld.id||'c'+uid(),name:name.slice(0,40),tag:bld.tag,min:Math.min(180,Math.max(5,+bld.min||30)),col:'#1d1613',eq:allW?'none':'any',ex};
  const oi=S.custom.findIndex(x=>x.id===w.id);if(oi>=0)S.custom[oi]=w;else S.custom.unshift(w);save();closeSheet();toast(oi>=0?'Workout updated':'Workout saved. Find it at the top of Train.');render()}

/* ---------- exercise progress pages ---------- */
function exHistory(n){return S.sessions.filter(x=>x.ex?.some(e=>e.n===n)).sort((a,b)=>a.date.localeCompare(b.date)||(a.ts||0)-(b.ts||0)).map(x=>{const e=x.ex.find(e=>e.n===n);return {date:x.date,sets:e.sets}})}
function bestOf(sets,n){let b=null;sets.forEach(s=>{const sc=prScore(s,n);if(!b||sc.v>b.v||(sc.k==='kg'&&b.k!=='kg'))b={...sc,r:s.r}});return b}
function templateFor(n){for(const w of allWorkouts()){const e=w.ex.find(e=>e[0]===n);if(e)return e}return null}
function exProgSheet(n){
  const h=exHistory(n),pr=S.prs?.[n],tpl=templateFor(n),L=h.at(-1);
  let next='',nextUp=false;
  if(L){const e=[n,tpl?tpl[1]:L.sets.length,tpl?tpl[2]:Math.max(...L.sets.map(x=>+x.r||0)),tpl?tpl[3]:0],sg=suggest(e);
    if(sg.sets){const s0=sg.sets[0];nextUp=/class="up"/.test(sg.note);next=`${PL.plural(sg.sets.length,'set')} of ${s0.r}${isSec(n)?' seconds':' reps'}${+s0.kg?` at ${toW(s0.kg)} ${wU()}`:''}`}}
  const top=h.flatMap(x=>x.sets.map(s=>({...s,date:x.date}))).sort((a,b)=>(b.kg-a.kg)||(b.r-a.r)).slice(0,3);
  openSheet(`<h2>${esc(exName(n))}</h2><p class="muted" style="margin-top:-4px">${esc(exInfo(n)[1])} · ${PL.plural(h.length,'session')}</p>
   ${h.length>1?`<svg class="chart" id="cX" role="img" aria-label="Best set in each session"></svg>`:''}
   <div class="kpis" style="margin:10px 0"><div class="kpi"><b>${pr?fmtPR(pr):'–'}</b><span>record</span></div><div class="kpi"><b>${L?fmtDayShort(L.date).replace(/^\w+,? /,''):'–'}</b><span>last done</span></div><div class="kpi"><b>${h.length}</b><span>${h.length===1?'session':'sessions'}</span></div></div>
   ${next?`<div class="note"><p><b>Next target:</b> ${next}. ${nextUp?'You hit every rep last time, so it goes up a small step.':'Match last time, then go up next time.'}</p></div>`:''}
   ${top.length?`<h3 class="sh">Best sets</h3>${top.map(s=>`<div class="prrow"><span>${fmtDayShort(s.date)}</span><b>${s.r}${isSec(n)?' sec':' reps'}${+s.kg?` · ${toW(s.kg)} ${wU()}`:''}</b></div>`).join('')}`:''}
   ${h.length?`<h3 class="sh">History</h3>${h.slice(-8).reverse().map(x=>`<div class="prrow"><span>${fmtDayShort(x.date)}</span><span class="muted">${x.sets.map(s=>s.r+(+s.kg?'×'+toW(s.kg):'')).join(', ')}</span></div>`).join('')}`:'<p class="muted">Do this exercise in a workout and its history appears here.</p>'}
   <div class="g2" style="margin-top:12px"><button class="btn alt" data-guide="${esc(n)}">How to do it</button><button class="btn ghost" data-act="close">Close</button></div>`);
  const c=$('#cX');if(c){const [w,hh]=svgSize(c),usesKg=h.some(x=>x.sets.some(s=>+s.kg>0)),data=h.slice(-12).map(x=>{const b=bestOf(x.sets,n);return {d:parseKey(x.date),v:usesKg?toW(Math.max(...x.sets.map(s=>+s.kg||0))):b.v}});
    c.innerHTML=line(data,w,hh,null,'var(--hot)',d=>d.toLocaleDateString(undefined,{day:'numeric',month:'short'}),Math.max(1,Math.ceil(data.length/4)),true,usesKg?' '+wU():isSec(n)?' s':'')}
}

/* ---------- adaptive week ----------
   On a new week, Pulse looks at last week (sessions done, how it felt) and suggests at most one small,
   explained change. Nothing changes until the person accepts, and an accepted change can be undone. */
function weekPlanned(wsDate){if(!S.plan)return 0;return S.plan.days.filter((x,i)=>x&&dkey(addDays(wsDate,i))>=S.plan.start).length}
function weekDone(wsDate){const a=dkey(wsDate),b=dkey(addDays(wsDate,7));return S.sessions.filter(s=>s.date>=a&&s.date<b).length}
function adaptInput(){const ws=weekStart(),hist=[];
  for(let i=1;i<=4;i++){const w=addDays(ws,-7*i);if(dkey(addDays(w,6))<S.plan.start)break;hist.push({planned:weekPlanned(w),done:weekDone(w)})}
  const lw=addDays(ws,-7),lk=dkey(lw),last={...(hist[0]||{planned:0,done:0}),feel:S.feel?.[lk]};
  let lastDeload=null;Object.entries(S.adapt||{}).forEach(([k,v])=>{if(v.status==='accepted'&&v.deload){const n=Math.round((ws-parseKey(k))/6048e5);if(lastDeload==null||n<lastDeload)lastDeload=n}});
  const prog=new Set();S.sessions.filter(s=>s.date>=lk&&s.date<dkey(ws)).forEach(s=>{const w=getW(s.tid);(s.ex||[]).forEach(e=>{const t=w?.ex.find(x=>x[0]===e.n);if(t&&e.sets.length>=t[1]&&e.sets.every(x=>+x.r>=t[2]))prog.add(exName(e.n))})});
  return {days:S.plan.days.filter(Boolean).length,goal:S.profile?.goal,last,history:hist,lastDeload,progressed:[...prog]};
}
function adaptState(){
  if(!S.plan||!S.profile||S.demo)return null;const ws=weekStart(),wk=dkey(ws);
  if(dkey(addDays(ws,-1))<S.plan.start)return null;
  S.adapt=S.adapt||{};
  if(!S.adapt[wk]){const r=PL.adaptWeek(adaptInput()),act=r.newDays!=null||r.deload;S.adapt[wk]={status:act?'pending':'info',changes:r.changes,newDays:r.newDays,deload:r.deload};save()}
  return S.adapt[wk];
}
function adaptCard(){const a=adaptState();if(!a||a.status==='declined'||a.status==='seen'||a.changes.every(c=>c.kind==='none'))return '';
  if(a.status==='accepted')return `<div class="card adapt"><div class="row2" style="justify-content:space-between"><h2 style="margin:0">This week is adjusted</h2><button class="btn ghost sm" data-act="adaptUndo">Undo</button></div>${a.changes.map(c=>`<p class="muted" style="margin:6px 0 0">${esc(c.text)}</p>`).join('')}</div>`;
  return `<div class="card adapt"><span class="ptag">Your week</span><h2 style="margin:6px 0 4px">${a.status==='pending'?'A small change for this week':'How this week looks'}</h2>${a.changes.map(c=>`<p style="margin:6px 0">${esc(c.text)}</p>`).join('')}
   <p class="muted" style="font-size:13px;margin:6px 0 10px">Suggested from what you logged last week. ${a.status==='pending'?'Nothing changes unless you accept, and you can undo it.':''}</p>
   ${a.status==='pending'?`<div class="g2"><button class="btn ghost" data-act="adaptNo">Keep my plan</button><button class="btn" data-act="adaptYes">Accept</button></div>`:`<button class="btn alt wide" data-act="adaptOk">Got it</button>`}</div>`}
function adaptAccept(){const wk=dkey(weekStart()),a=S.adapt[wk];if(!a)return;
  a.prev={days:[...S.plan.days],weekly:S.settings.weekly,pdays:S.profile.days};
  if(a.newDays!=null){const sel=PL.setDayCount(PL.selFromDays(S.plan.days),a.newDays);S.plan.days=PL.buildWeek({...S.profile,days:a.newDays},sel);S.profile.days=a.newDays;S.settings.weekly=a.newDays}
  a.status='accepted';save();toast('This week is updated',adaptUndo);render()}
function adaptUndo(){const wk=dkey(weekStart()),a=S.adapt?.[wk];if(!a||!a.prev)return;S.plan.days=a.prev.days;S.settings.weekly=a.prev.weekly;S.profile.days=a.prev.pdays;a.status='declined';delete a.prev;save();toast('Back to your usual plan');render()}

/* ---------- food: portion after choosing, editable log ---------- */
let fCat='All',fPick=null;
function portionPanel(o){fPick=o;portion=1;const el=$('#fpanel');if(!el)return;$('#fmain').hidden=true;el.hidden=false;drawPortion();el.querySelector('h3')?.focus()}
function drawPortion(){const o=fPick,el=$('#fpanel');if(!o||!el)return;const k=portion,r=v=>Math.round((+v||0)*k);
  el.innerHTML=`<div class="row2" style="flex-wrap:nowrap"><button class="back2" data-act="fBack" aria-label="Back to the food list">${icon.arrow}</button><h3 tabindex="-1" style="margin:0;font:700 19px Outfit">${esc(o.name)}</h3></div>
   <p class="muted" style="margin:8px 0">One portion: ${o.kcal} kcal · ${o.p}g protein · ${o.c}g carbs · ${o.f||0}g fat</p>
   <div class="f">How much?<div class="seg" role="group" aria-label="Portion" style="display:grid;grid-template-columns:repeat(5,1fr);width:100%">${[.5,1,1.5,2,3].map(v=>`<button class="${v===k?'on':''}" data-portion="${v}" aria-pressed="${v===k}">${v===.5?'½':v===1.5?'1½':v}×</button>`).join('')}</div></div>
   <div class="kpis" style="margin:10px 0"><div class="kpi" style="background:var(--bg)"><b>${r(o.kcal)}</b><span>kcal</span></div><div class="kpi" style="background:var(--bg)"><b>${r(o.p)}g</b><span>protein</span></div><div class="kpi" style="background:var(--bg)"><b>${r(o.c)}g</b><span>carbs</span></div></div>
   <div class="chips" role="group" aria-label="Meal" style="padding:0 0 10px">${MEALS.map(m=>`<button class="chip ${m===addMeal?'on':''}" data-meal="${m}" aria-pressed="${m===addMeal}">${m}</button>`).join('')}</div>
   <button class="btn wide" data-act="fAdd">Add to ${addMeal.toLowerCase()}</button>`}
function foodBack(){fPick=null;portion=1;const el=$('#fpanel');if(el){el.hidden=true;el.innerHTML=''}const m=$('#fmain');if(m){m.hidden=false;$('#fSearch')?.focus({preventScroll:true})}}
let edId=null;
function foodEditSheet(id){const x=S.food.find(f=>f.id===id);if(!x)return;edId=id;
  openSheet(`<h2>Edit food</h2><p class="muted" style="margin-top:-4px">${fmtDayLong(x.date)}</p>
   <label class="f">Name<input id="eName" value="${esc(x.name)}" maxlength="70"></label>
   <div class="g2"><label class="f">kcal<input id="eK" type="number" inputmode="numeric" min="0" value="${x.kcal}"></label><label class="f">Protein g<input id="eP" type="number" inputmode="decimal" min="0" value="${x.p}"></label><label class="f">Carbs g<input id="eC" type="number" inputmode="decimal" min="0" value="${x.c||0}"></label><label class="f">Fat g<input id="eF" type="number" inputmode="decimal" min="0" value="${x.f||0}"></label></div>
   <div class="f">Scale this portion<div class="seg" role="group" aria-label="Scale portion" style="display:grid;grid-template-columns:repeat(4,1fr);width:100%">${[.5,.75,1.5,2].map(v=>`<button data-escale="${v}">${v}×</button>`).join('')}</div></div>
   <div class="chips" role="group" aria-label="Meal" style="padding:0 0 10px">${MEALS.map(m=>`<button class="chip ${m===x.meal?'on':''}" data-emeal="${m}" aria-pressed="${m===x.meal}">${m}</button>`).join('')}</div>
   <p class="ferr" id="eErr" aria-live="polite"></p>
   <button class="btn wide" data-act="eSave">Save</button>
   <div class="g2" style="margin-top:8px"><button class="btn alt" data-act="eSwap">Swap for another food</button><button class="btn ghost" data-act="eDel" style="color:var(--danger)">Delete</button></div>`,{guard:true})}
function foodEditSave(){const x=S.food.find(f=>f.id===edId);if(!x)return;const n=$('#eName').value.trim(),k=+$('#eK').value;
  if(!n){$('#eErr').textContent='Add a name.';return}if(!(k>=0)||$('#eK').value===''){$('#eErr').textContent='Enter the calories (0 or more).';return}
  const bad=foodCheck(k,+$('#eP').value||0,+$('#eC').value||0,+$('#eF').value||0);if(bad){$('#eErr').textContent=bad;return}
  const old={...x};Object.assign(x,{name:n.slice(0,70),kcal:Math.round(k),p:Math.round(+$('#eP').value||0),c:Math.round(+$('#eC').value||0),f:Math.round(+$('#eF').value||0),meal:$('#sheet [data-emeal].on')?.dataset.emeal||x.meal});
  save();closeSheet();toast('Food updated',()=>{Object.assign(x,old);save();render()});render()}
