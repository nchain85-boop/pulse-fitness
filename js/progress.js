/* ---------- overload & records ---------- */
function isSec(n){return /\(sec\)/.test(n)}
function lastFor(name){for(let i=S.sessions.length-1;i>=0;i--){const e=S.sessions[i].ex?.find(x=>x.n===name);if(e&&e.sets.length)return {sets:e.sets,date:S.sessions[i].date}}return null}
function suggest(e){ // e=[name,sets,reps,kg]
  const L=lastFor(e[0]);if(!L)return {sets:null,note:''};
  const hit=L.sets.length>=e[1]&&L.sets.every(x=>+x.r>=e[2]);const top=Math.max(...L.sets.map(x=>+x.kg||0));
  let sets=[...Array(e[1])].map((_,j)=>({...(L.sets[j]||L.sets.at(-1))}));let note=`Last time: ${L.sets.map(x=>x.r).join(', ')}${top?` @ ${toW(top)} ${wU()}`:''}.`;
  if(hit){if(top>0){const li=top>=18?5:2.5,inc=IMP()?li/2.20462:(top>=40?2.5:top>=10?2:1);sets=sets.map(x=>({...x,kg:+(+x.kg+inc).toFixed(2)}));note+=` <b class="up">↑ +${IMP()?li:inc} ${wU()} today</b>`}
    else{const inc=isSec(e[0])?5:1;sets=sets.map(x=>({...x,r:+x.r+inc}));note+=` <b class="up">↑ +${inc}${isSec(e[0])?'s':' rep'} today</b>`}}
  else note+=' Match it, then go up next time.';
  return {sets:sets.map(x=>({r:x.r,kg:x.kg,done:false})),note};
}
function prScore(x,name){return (+x.kg||0)>0?{k:'kg',v:+x.kg}:{k:isSec(name)?'s':'r',v:+x.r||0}}
function newPRs(ex,date){
  S.prs=S.prs||{};const out=[];
  ex.forEach(e=>{let best=null;e.sets.forEach(x=>{const sc=prScore(x,e.n);if(!best||sc.v>best.v||(sc.k==='kg'&&best.k!=='kg'))best=sc});if(!best||!best.v)return;
    const old=S.prs[e.n];const better=!old||(best.k==='kg'&&old.k!=='kg')||(best.k===old.k&&best.v>old.v);
    if(better){out.push({n:e.n,...best,first:!old});S.prs[e.n]={...best,date}}});
  return out;
}
function IMP(){return S.settings.unit==='lb'}
function wU(){return IMP()?'lb':'kg'}
function toW(kg,step){step=step||.5;kg=+kg||0;return IMP()?Math.round(kg*2.20462/step)*step:+kg.toFixed(1)}
function fromW(v){v=parseFloat(v);if(isNaN(v))return NaN;return IMP()?+(v/2.20462).toFixed(2):v}
function wFmt(kg,step){return `${+toW(kg,step||.1).toFixed(1)} ${wU()}`}
function volD(v){return Math.round(IMP()?v*2.20462:v)}
function fmtWater(ml){return IMP()?`${Math.round(ml/29.5735)} fl oz`:`${+(ml/1000).toFixed(2)} L`}
function rebuildPRs(){S.prs={};[...S.sessions].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.ts||0)-(b.ts||0)).forEach(x=>newPRs(x.ex||[],x.date))}
function histRow(x,i){return `<button class="hrow2" data-hist="${i}"><div><b>${esc(x.name)}</b><span class="muted">${parseKey(x.date).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}</span></div><span class="muted">${fmtT(x.dur)} · ${x.sets} set${x.sets===1?'':'s'}${x.vol?` · ${volD(x.vol).toLocaleString()} ${wU()}`:''}</span></button>`}
function histSheet(){
  const idx=S.sessions.map((x,i)=>i).sort((a,b)=>S.sessions[b].date.localeCompare(S.sessions[a].date)||(S.sessions[b].ts||0)-(S.sessions[a].ts||0));
  const groups=[];idx.forEach(i=>{const d=parseKey(S.sessions[i].date),m=d.toLocaleDateString(undefined,{month:'long',year:'numeric'});let g=groups.at(-1);if(!g||g.m!==m)groups.push(g={m,items:[]});g.items.push(i)});
  openSheet(`<h2>Workout history</h2><p class="muted" style="margin-top:-4px">${PL.plural(S.sessions.length,'workout')} in total. Tap one to see the sets, change the date or delete it.</p>
  <div class="hist">${groups.map(g=>`<h3 class="hm">${g.m} <span>${g.items.length}</span></h3>${g.items.map(i=>histRow(S.sessions[i],i)).join('')}`).join('')||'<div class="empty">No workouts yet.</div>'}</div>`);
}
let histI=-1;
function sesSheet(i){
  const x=S.sessions[i];if(!x)return;histI=i;
  const ex=x.ex||[];
  openSheet(`<h2>${esc(x.name)}</h2><p class="muted" style="margin-top:-4px">${parseKey(x.date).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${fmtT(x.dur)} · ${x.sets} set${x.sets===1?'':'s'}${x.vol?` · ${volD(x.vol).toLocaleString()} ${wU()} lifted`:''}</p>
  ${ex.length?ex.map(e=>`<div class="hex"><button class="link" data-exprog="${esc(e.n)}" style="font-weight:700;padding:0;min-height:32px">${esc(e.n.replace(' (sec)',''))} ›</button><div class="hsets">${e.sets.map((st,j)=>`<span>${j+1}. ${isSec(e.n)?st.r+' sec':st.r+' reps'}${st.kg?` @ ${toW(st.kg)} ${wU()}`:''}</span>`).join('')}</div></div>`).join(''):'<p class="muted">This workout was logged before Pulse kept set details.</p>'}
  <label class="f" style="margin-top:12px">Date<input id="hDate" type="date" max="${dkey()}" value="${x.date}"></label>
  <div class="g2"><button class="btn alt" data-act="histDate">Save date</button><button class="btn ghost" data-act="histDel" style="color:#d93b3b">Delete workout</button></div>
  <button class="btn ghost wide" data-act="history" style="margin-top:8px">Back to history</button>`);
}
function fmtPR(p){return p.k==='kg'?`${toW(p.v)} ${wU()}`:p.k==='s'?`${p.v} sec`:`${p.v} reps`}

/* ---------- badges ---------- */
const BADGES=[
 ['f1','First meal','Log your first meal',s=>s.food.length>=1,'#e8590c'],
 ['wt1','First weigh-in','Log your weight once',s=>s.weights.length>=1,'#7a6c64'],
 ['h1','First habit','Tick off a daily habit',s=>Object.values(s.habitLog||{}).some(a=>a.length),'#37b24d'],
 ['w1','First workout','Finish your first session',s=>s.sessions.length>=1,'#ff5a36'],
 ['w10','Ten down','Finish 10 workouts',s=>s.sessions.length>=10,'#ff5a36'],
 ['w25','Regular','Finish 25 workouts',s=>s.sessions.length>=25,'#e0457b'],
 ['w50','Committed','Finish 50 workouts',s=>s.sessions.length>=50,'#8a4fff'],
 ['s3','Warming up','3-day streak',s=>s._st.cur>=3,'#ff8a3d'],
 ['s7','On fire','7-day streak',s=>s._st.cur>=7,'#ff8a3d'],
 ['s30','Unstoppable','30-day streak',s=>s._st.cur>=30,'#d9480f'],
 ['pr1','Record breaker','Set your first personal record',s=>Math.max(s.prCount||0,Object.keys(s.prs||{}).length)>=1,'#0f8f8a'],
 ['pr10','Getting strong','Set 10 personal records',s=>Math.max(s.prCount||0,Object.keys(s.prs||{}).length)>=10,'#0f8f8a'],
 ['wk1','Week one','Do every planned session in your first plan week',s=>weekOne(s),'#2f8a4c'],
 ['short1','Still showed up','Finish a 15-minute version of a workout',s=>s.sessions.some(x=>x.short),'#e8590c'],
 ['wk','Full week','Hit your weekly workout goal',s=>fullWeek(s),'#2f8a4c'],
 ['pro','Protein pro','Hit your protein goal 5 days',s=>proteinDays(s)>=5,'#1b6fa0'],
 ['wt','Checking in','Log your weight 4 times',s=>s.weights.length>=4,'#7a6c64'],
 ['h2o','Hydrated','Hit your water goal 5 days',s=>Object.values(s.water||{}).filter(v=>v>=s.settings.water).length>=5,'#1c7ed6'],
 ['habit','Habit hero','Finish all your habits 7 days',s=>Object.values(s.habitLog||{}).filter(a=>s.habits?.length&&s.habits.every(h=>a.includes(h))).length>=7,'#37b24d']
];
function fullWeek(s){const c={};s.sessions.forEach(x=>{const k=dkey(weekStart(parseKey(x.date)));c[k]=(c[k]||0)+1});return Object.values(c).some(n=>n>=s.settings.weekly)}
// The first plan week: every planned day on or after the start is done.
function weekOne(s){if(!s.plan?.start)return false;const ws=weekStart(parseKey(s.plan.start)),days=s.plan.days.map((x,i)=>x&&dkey(addDays(ws,i))>=s.plan.start?dkey(addDays(ws,i)):null).filter(Boolean);return days.length>0&&days.every(k=>s.sessions.some(x=>x.date===k))}
function proteinDays(s){if(s.settings.protein==null)return 0;const c={};s.food.forEach(f=>c[f.date]=(c[f.date]||0)+(+f.p||0));return Object.values(c).filter(v=>v>=s.settings.protein).length}
function checkBadges(quiet){
  const first=!S.badges;S.badges=S.badges||{};S._st=streakInfo();const got=[];
  BADGES.forEach(b=>{if(!S.badges[b[0]]&&b[3](S)){S.badges[b[0]]=dkey();got.push(b)}});
  delete S._st;if(got.length){save();if(!quiet&&!first){setTimeout(()=>{got.forEach(b=>badgeFlip(b))},400)}}
  return got;
}
// Each badge family has its own icon, so badges differ by shape as well as colour.
function badgeIcon(id){const m={f1:'eat',pro:'muscle',wt1:'scale',wt:'scale',h1:'check',habit:'check',h2o:'drop',pr1:'trophy',pr10:'trophy',wk1:'cal',wk:'cal',short1:'bolt'};return icon[m[id]||(/^s\d/.test(id)?'flame':'train')]}
const medal=(b,on)=>`<div class="badge ${on?'on':''}" style="--c:${b[4]}" role="img" aria-label="${b[1]}: ${b[2]}. ${on?'Earned':'Not earned yet'}"><div class="md" aria-hidden="true">${badgeIcon(b[0])}</div><b>${b[1]}</b><span>${b[2]}</span></div>`;

/* ---------- weekly recap ---------- */
function recap(ws){
  const we=addDays(ws,7),inR=k=>{const d=parseKey(k);return d>=ws&&d<we};
  const ses=S.sessions.filter(x=>inR(x.date)),fd=S.food.filter(x=>inR(x.date));
  const byDay={};fd.forEach(f=>{byDay[f.date]=byDay[f.date]||{k:0,p:0};byDay[f.date].k+=+f.kcal||0;byDay[f.date].p+=+f.p||0});
  const days=Object.values(byDay),wts=S.weights.filter(x=>inR(x.date)),prev=S.weights.filter(x=>parseKey(x.date)<ws).at(-1);
  const last=wts.at(-1),first=prev||wts[0];
  return {ws,workouts:ses.length,goal:S.plan?Math.max(1,weekPlanned(ws)):S.settings.weekly,min:Math.round(sum(ses,'dur')/60),vol:Math.round(sum(ses,'vol')),
    kcalAvg:days.length?Math.round(days.reduce((a,d)=>a+d.k,0)/days.length):0,logged:days.length,protDays:S.settings.protein==null?0:days.filter(d=>d.p>=S.settings.protein).length,
    wDelta:last&&first&&last!==first?+(last.kg-first.kg).toFixed(1):null,prs:Object.values(S.prs||{}).filter(p=>inR(p.date)).length,
    badges:Object.values(S.badges||{}).filter(inR).length,streak:streakInfo().cur};
}
const wkLabel=ws=>`${ws.toLocaleDateString(undefined,{day:'numeric',month:'short'})} to ${addDays(ws,6).toLocaleDateString(undefined,{day:'numeric',month:'short'})}`;
function recapHeadline(r){return r.workouts>=r.goal?'You hit your workout goal.':r.workouts?`${r.workouts} of ${PL.plural(r.goal,'workout')}. Keep building.`:'A quiet week. A fresh one starts now.'}
// Recaps only cover full weeks since the person started. Before then, the sheet says when the first arrives.
function recapSheet(ws){
  const lw=PL.lastEligibleWeek(trackStart(),new Date());
  if(!ws){if(!lw){openSheet(`<h2>Weekly recap</h2><p>Your first recap arrives on <b>${fmtDayLong(PL.firstRecapDate(trackStart()))}</b>, after your first full week.</p><p class="muted">It sums up your workouts, food, protein and weight for the week, with a few notes on what to try next.</p><button class="btn wide" data-act="close">Got it</button>`);return}ws=parseKey(lw)}
  const r=recap(ws),G=S.settings,P=S.profile,wk=dkey(ws);S.recapSeen=dkey(weekStart());save();
  const tips=[];
  if(r.workouts>=r.goal)tips.push('You did every planned session. If it felt easy, say so below and Pulse can suggest a step up.');
  else if(r.workouts)tips.push(`You did ${r.workouts} of ${PL.plural(r.goal,'planned session')}. Picking fixed times in your calendar can help.`);
  if(G.kcal&&r.logged&&r.kcalAvg>G.kcal*1.1)tips.push(`You averaged ${r.kcalAvg.toLocaleString()} kcal, above your ${G.kcal.toLocaleString()} target. Logging meals from your plan can help.`);
  if(G.protein&&r.logged&&r.protDays<Math.min(3,r.logged))tips.push('Protein was below target on most days. Greek yogurt, eggs or beans are easy additions.');
  const stalled=P&&P.goal==='lose'&&G.kcal&&r.wDelta!==null&&r.wDelta>=0&&G.kcal-100>=safeFloor();
  if(stalled)tips.push('Your weight didn\u2019t drop this week. Weekly changes are noisy; if it happens two weeks running you could take 100 kcal off your target.');
  const stats=[[r.workouts+' of '+r.goal,'workouts'],[r.min,r.min===1?'minute':'minutes'],[volD(r.vol).toLocaleString(),wU()+' lifted'],[r.kcalAvg?r.kcalAvg.toLocaleString():'–','avg kcal'],[G.protein==null?'–':r.protDays,'protein days'],[r.wDelta===null?'–':(r.wDelta>0?'+':'')+toW(r.wDelta,.1).toFixed(1),wU()+' change']];
  const fl=S.feel?.[wk];
  openSheet(`<div class="muted">${wkLabel(ws)}</div><h2 style="margin-top:4px">${recapHeadline(r)}</h2>
   <div class="g3" style="margin-bottom:14px">${stats.map(([v,l],i)=>`<div class="kpi" style="background:var(--bg);animation:rise .5s ${i*.05}s both"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
   ${r.prs||r.badges?`<p style="margin:0 0 12px">${icon.trophy.replace('<svg','<svg class="ico" aria-hidden="true"')} ${PL.plural(r.prs,'new record')} · ${PL.plural(r.badges,'badge')} earned</p>`:''}
   ${tips.length?`<div class="prs"><h3>Notes for next week</h3>${tips.map(t=>`<p style="margin:6px 0;font-size:15px">${esc(t)}</p>`).join('')}</div>`:''}
   ${P?`<h3 style="font-size:18px;margin:4px 0 8px">How did that week feel?</h3><div class="g3" role="group" aria-label="How the week felt" style="margin-bottom:6px">${[[-1,'Too hard'],[0,'Just right'],[1,'Too easy']].map(([v,l])=>`<button class="btn ${fl===v?'':'alt'} sm" data-feel="${v}" data-ws="${wk}" aria-pressed="${fl===v}">${l}</button>`).join('')}</div><p class="muted" style="font-size:13px;margin:0 0 12px">Pulse uses this to suggest one small change for the coming week. Nothing changes unless you accept it.</p>`:''}
   ${stalled?`<button class="btn ghost wide" data-act="trimKcal" style="margin-bottom:10px">Take 100 kcal off my target</button>`:''}
   <div class="g2"><button class="btn ghost" data-act="close">Close</button><button class="btn" data-share="week" data-ws="${wk}">Share my week</button></div>`);
}
// Records how a week felt. If this week's suggestion hasn't been answered yet, it's worked out again.
function recordFeel(v,wk){S.feel=S.feel||{};S.feel[wk]=v;const cur=dkey(weekStart());if(S.adapt?.[cur]&&['pending','info'].includes(S.adapt[cur].status))delete S.adapt[cur];save();
  $$('#sheet [data-feel]').forEach(b=>{const on=+b.dataset.feel===v;b.classList.toggle('alt',!on);b.setAttribute('aria-pressed',on)});
  toast(v===0?'Thanks. Your plan stays as it is.':'Thanks. Check Today for a suggested change.');render()}

/* ---------- share cards ---------- */
async function drawCard(kind,o){
  try{await document.fonts.ready}catch(e){}
  const c=document.createElement('canvas'),W=1080,H=1350;c.width=W;c.height=H;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,W,H);const ac=ACCENTS[S.settings.accent]||ACCENTS.coral;g.addColorStop(0,ac[0]);g.addColorStop(1,ac[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(255,255,255,.09)';[[900,180,320],[120,1180,260],[980,1100,140]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()});
  const F=(w,sz)=>`${w} ${sz}px Outfit, system-ui, sans-serif`;
  x.fillStyle='#fff';
  // logo
  x.save();x.translate(90,90);x.fillStyle='rgba(255,255,255,.22)';rr(x,0,0,96,96,28);x.fill();x.fillStyle='#fff';x.translate(48,50);x.scale(2.6,2.6);x.translate(-12,-12);x.fill(new Path2D('M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-9.5z'));x.restore();
  x.font=F(700,52);x.fillText('Pulse Fitness',210,155);
  let y=330;
  const big=(t,sz=128)=>{x.font=F(800,sz);wrap(x,t,90,y,W-180,sz*1.02).forEach(l=>{x.fillText(l,90,y);y+=sz*1.02})};
  const sub=t=>{x.font=F(500,44);x.globalAlpha=.9;x.fillText(t,90,y);x.globalAlpha=1;y+=70};
  let stats=[];
  if(kind==='workout'){sub(parseKey(o.date).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}));y+=40;big('Workout done.');y+=10;x.font=F(600,58);wrap(x,o.name,90,y,W-180,64).forEach(l=>{x.fillText(l,90,y);y+=66});
    stats=[[fmtT(o.dur),'time'],[o.sets,'sets'],[volD(o.vol).toLocaleString(),wU()+' lifted']];
    y+=20;x.font=F(500,40);(o.ex||[]).slice(0,4).forEach(e=>{x.globalAlpha=.92;{const t=`${exName(e.n)}  ·  ${e.sets.length} × ${e.sets[0].r}${isSec(e.n)?' sec':''}${e.sets[0].kg?' @ '+toW(Math.max(...e.sets.map(s=>s.kg)))+' '+wU():''}`;let l=t;while(x.measureText(l).width>W-180&&l.length>4)l=l.slice(0,-2);x.fillText(l===t?t:l.trimEnd()+'…',90,y)};y+=58});x.globalAlpha=1;}
  if(kind==='streak'){sub('Current streak');y+=10;x.font=F(800,340);x.fillText(String(o.cur),80,y+250);y+=350;x.font=F(700,72);x.fillText(o.cur===1?'day in a row':'days in a row',90,y);
    stats=[[o.best,'best streak'],[S.sessions.length,'workouts'],[Object.keys(S.badges||{}).length,'badges']];}
  if(kind==='week'){sub('My week · '+wkLabel(o.ws));y+=40;big(o.workouts>=o.goal?'Goal smashed.':o.workouts+' workouts.');
    stats=[[o.workouts+'/'+o.goal,'workouts'],[o.min,'minutes'],[volD(o.vol).toLocaleString(),wU()+' lifted']];
    y+=60;const dw=(W-180)/7;WD.forEach((d,i)=>{const k=dkey(addDays(o.ws,i)),on=S.sessions.some(s=>s.date===k),cx=90+dw*i+dw/2;x.beginPath();x.arc(cx,y+50,dw*.38,0,7);x.fillStyle=on?'#fff':'rgba(255,255,255,.22)';x.fill();x.fillStyle=on?ac[0]:'#fff';x.font=F(700,34);x.textAlign='center';x.fillText(d[0],cx,y+62);x.textAlign='left'});x.fillStyle='#fff';}
  // stat tiles
  const ty=H-400,tw=(W-180-40)/3;
  stats.forEach(([v,l],i)=>{const tx=90+i*(tw+20);x.fillStyle='rgba(255,255,255,.2)';rr(x,tx,ty,tw,210,36);x.fill();x.fillStyle='#fff';x.font=F(800,v.toString().length>6?60:76);x.fillText(String(v),tx+30,ty+115);x.font=F(500,34);x.globalAlpha=.9;x.fillText(l,tx+30,ty+170);x.globalAlpha=1});
  x.font=F(600,36);x.globalAlpha=.85;x.fillText(kind==='streak'?'Showing up every day.':'Tracked with Pulse',90,H-90);x.globalAlpha=1;
  return c.toDataURL('image/png');
}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function wrap(x,t,X,Y,maxW,lh){const words=String(t).split(' '),out=[];let l='';words.forEach(w=>{const tt=l?l+' '+w:w;if(x.measureText(tt).width>maxW&&l){out.push(l);l=w}else l=tt});if(l)out.push(l);return out.slice(0,3)}
let shareUrl='',shareText='';
async function shareSheet(kind,o){
  openSheet(`<h2>Share</h2><div class="building" style="min-height:200px"><div class="spin"></div></div>`);
  shareUrl=await drawCard(kind,o);
  shareText=kind==='workout'?`Just finished ${o.name} in ${fmtT(o.dur)}: ${o.sets} sets, ${volD(o.vol).toLocaleString()} ${wU()} lifted. 💪`:kind==='streak'?`${o.cur}-day streak and counting 🔥`:`My week: ${o.workouts}/${o.goal} workouts, ${o.min} minutes, ${volD(o.vol).toLocaleString()} ${wU()} lifted.`;
  if(!$('#sheet').classList.contains('on'))return;
  $('#sheet').innerHTML=`<div class="grab"></div><h2>Share</h2><img src="${shareUrl}" alt="Share card" style="width:100%;border-radius:20px;display:block;margin-bottom:10px;box-shadow:0 8px 30px rgba(0,0,0,.2)"><p class="muted" style="margin:0 0 12px">Press and hold the image to save or share it.</p>
   ${navigator.share?`<button class="btn wide" data-act="nativeShare" style="margin-bottom:10px">Share</button>`:''}<div class="g2"><button class="btn alt" data-act="copyImg">Copy image</button><button class="btn alt" data-act="copyTxt">Copy caption</button></div><button class="btn ghost wide" style="margin-top:10px" data-act="close">Done</button>`;
}
function shareBlob(){const bin=atob(shareUrl.split(',')[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:'image/png'})}
async function nativeShare(){try{const f=new File([shareBlob()],'pulse.png',{type:'image/png'});const d={text:shareText,files:[f]};if(navigator.canShare&&!navigator.canShare(d))delete d.files;await navigator.share(d)}catch(e){if(e.name!=='AbortError')toast('Sharing is blocked here. Press and hold the image instead.')}}
async function copyImg(){try{const bin=atob(shareUrl.split(',')[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const b=new Blob([u],{type:'image/png'});await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('Image copied')}catch(e){toast('Copy is blocked here. Press and hold the image instead.')}}

/* ---------- exercise guides ---------- */
const EXDB={
 'Goblet squat':['squat','Quads, glutes, core',['Hold the weight at your chest, elbows down.','Sit between your heels, chest tall.','Drive through the whole foot to stand.'],['Squat','Dumbbell squat','Back squat','Leg press']],
 'Squat':['squat','Quads, glutes',['Feet shoulder-width, toes slightly out.','Knees track over toes.','Go as low as you can with a flat back.'],['Goblet squat','Jump squats (sec)','Reverse lunge']],
 'Dumbbell squat':['squat','Quads, glutes',['Dumbbells at your sides or shoulders.','Hips back and down together.','Stand tall and squeeze at the top.'],['Goblet squat','Squat','Walking lunge']],
 'Back squat':['squat','Quads, glutes, back',['Bar on upper back, brace your core.','Break at hips and knees together.','Push the floor away to stand.'],['Goblet squat','Leg press','Dumbbell squat']],
 'Leg press':['squat','Quads, glutes',['Feet mid-platform, shoulder-width.','Lower until knees reach about 90°.','Do not lock your knees at the top.'],['Back squat','Goblet squat']],
 'Jump squats (sec)':['jump','Legs, power, heart rate',['Squat down, then explode upward.','Land softly through the balls of your feet.','Go straight into the next rep.'],['Squat','High knees (sec)']],
 'Romanian deadlift':['hinge','Hamstrings, glutes, lower back',['Soft knees, push your hips back.','Keep the weights close to your legs.','Stop when you feel a hamstring stretch.'],['Glute bridge','Hamstring curl']],
 'Push-up':['push','Chest, shoulders, triceps',['Hands just wider than shoulders.','Body in one straight line.','Lower your chest to a fist above the floor.'],['Bench press','Dumbbell floor press','Tricep dip']],
 'Bench press':['bench','Chest, shoulders, triceps',['Shoulder blades squeezed together.','Lower the bar to mid-chest.','Press up and slightly back.'],['Push-up','Dumbbell floor press']],
 'Dumbbell floor press':['bench','Chest, triceps',['Lie on the floor, knees bent.','Lower until elbows touch the floor.','Press up until arms are straight.'],['Push-up','Bench press']],
 'Overhead press':['press','Shoulders, triceps',['Squeeze glutes and brace.','Press straight up past your face.','Finish with arms by your ears.'],['Shoulder press','Lateral raise']],
 'Shoulder press':['press','Shoulders, triceps',['Dumbbells at shoulder height.','Press up without arching your back.','Lower slowly to the start.'],['Overhead press','Lateral raise']],
 'Lateral raise':['raise','Side shoulders',['Slight bend in the elbows.','Lift out to the side to shoulder height.','Lower slowly, no swinging.'],['Shoulder press','Face pull']],
 'Dumbbell row':['row','Back, biceps',['Hinge forward with a flat back.','Pull the elbow towards your hip.','Pause, then lower under control.'],['One-arm row','Seated cable row','Table row']],
 'One-arm row':['row','Back, biceps',['Brace a hand on a bench or knee.','Pull the dumbbell to your hip.','Do not twist your torso.'],['Dumbbell row','Table row']],
 'Seated cable row':['row','Back, biceps',['Sit tall, slight knee bend.','Pull the handle to your stomach.','Squeeze shoulder blades, then return.'],['Dumbbell row','Face pull']],
 'Table row':['row','Back, biceps',['Lie under a sturdy table, grip the edge.','Body straight, heels on the floor.','Pull your chest up to the edge.'],['Dumbbell row','Pull-up']],
 'Face pull':['row','Rear shoulders, upper back',['Rope at face height.','Pull towards your eyes, elbows high.','Squeeze, then return slowly.'],['Lateral raise','Seated cable row']],
 'Pull-up':['pull','Back, biceps',['Hands just wider than shoulders.','Pull your chest towards the bar.','Lower all the way under control.'],['Table row','Seated cable row']],
 'Bicep curl':['curl','Biceps',['Elbows pinned to your sides.','Curl up without swinging.','Lower slowly for 2 seconds.'],['Hammer curl']],
 'Hammer curl':['curl','Biceps, forearms',['Palms face each other.','Curl up, elbows still.','Lower slowly.'],['Bicep curl']],
 'Tricep dip':['dip','Triceps, chest',['Hands on a bench behind you.','Lower until elbows reach 90°.','Press back up, shoulders down.'],['Push-up','Dumbbell floor press']],
 'Walking lunge':['lunge','Quads, glutes',['Long step forward.','Back knee drops towards the floor.','Push off and step through.'],['Reverse lunge','Squat']],
 'Reverse lunge':['lunge','Quads, glutes',['Step back, keep the front shin upright.','Lower the back knee gently.','Drive through the front heel to return.'],['Walking lunge','Squat']],
 'Calf raise':['calf','Calves',['Balls of feet on a step if you can.','Rise as high as possible.','Lower slowly below the step.'],['Jump squats (sec)']],
 'Hamstring curl':['bridge','Hamstrings',['Hips pressed into the pad.','Curl heels towards your glutes.','Lower slowly.'],['Romanian deadlift','Glute bridge']],
 'Glute bridge':['bridge','Glutes, hamstrings',['Feet flat, close to your glutes.','Drive hips up, squeeze at the top.','Ribs down, do not over-arch.'],['Romanian deadlift','Hamstring curl']],
 'Plank (sec)':['plank','Core, shoulders',['Elbows under shoulders.','Squeeze glutes, body in one line.','Breathe steadily, do not hold your breath.'],['Side plank (sec)','Hollow hold (sec)','Dead bug']],
 'Side plank (sec)':['splank','Obliques, core',['Elbow under shoulder.','Hips high, body straight.','Swap sides halfway.'],['Plank (sec)','Bicycle crunch']],
 'Dead bug':['crunch','Deep core',['Lower back pressed to the floor.','Extend opposite arm and leg slowly.','Return and switch sides.'],['Plank (sec)','Hollow hold (sec)']],
 'Bicycle crunch':['crunch','Abs, obliques',['Hands lightly behind your head.','Elbow towards the opposite knee.','Slow and controlled.'],['Dead bug','Side plank (sec)']],
 'Hollow hold (sec)':['crunch','Abs',['Lower back flat on the floor.','Arms and legs extended, slightly raised.','Bend knees to make it easier.'],['Plank (sec)','Dead bug']],
 'Burpees (sec)':['jump','Full body, heart rate',['Squat, hands down, jump feet back.','Chest to floor, then jump feet in.','Jump up with arms overhead.'],['Jump squats (sec)','Mountain climbers (sec)']],
 'Mountain climbers (sec)':['climb','Core, shoulders, heart rate',['High plank, hands under shoulders.','Drive knees to chest one at a time.','Keep hips low and steady.'],['High knees (sec)','Plank (sec)']],
 'High knees (sec)':['run','Legs, heart rate',['Run on the spot.','Knees up to hip height.','Pump your arms.'],['Jump squats (sec)','Mountain climbers (sec)']],
 'Easy jog (sec)':['run','Heart and lungs',['Relaxed pace, you can talk.','Short steps, land under your hips.'],['Walk recovery (sec)']],
 'Fast run (sec)':['run','Heart, lungs, legs',['Hard but controlled pace.','Lean slightly forward, drive your arms.'],['High knees (sec)']],
 'Walk recovery (sec)':['walk','Recovery',['Brisk walk, breathe deeply.','Let your heart rate come down.'],['Easy jog (sec)']],
 'Cat-cow':['cat','Spine mobility',['On hands and knees.','Round your back, then let it dip.','Move with your breath.'],["Child's pose (sec)"]],
 "World's greatest stretch":['lunge','Hips, upper back',['Lunge forward, hand inside the front foot.','Rotate and reach to the ceiling.','Switch sides.'],['Hip 90/90']],
 'Hip 90/90':['sit','Hips',['Sit with both knees bent at 90°.','Lean over the front shin.','Rotate to the other side.'],["World's greatest stretch"]],
 'Thoracic rotation':['cat','Upper back',['On hands and knees.','Hand behind head, rotate elbow up.','Follow your elbow with your eyes.'],['Cat-cow']],
 'Downward dog (sec)':['dog','Hamstrings, calves, shoulders',['Hands and feet down, hips high.','Press the chest towards your thighs.','Pedal your heels gently.'],["Child's pose (sec)"]],
 "Child's pose (sec)":['child','Back, hips',['Knees wide, sit back on your heels.','Arms long in front.','Breathe into your back.'],['Downward dog (sec)']]
};
function exInfo(n){return EXDB[n]||['stand','Full body',['Move with control.','Keep good posture throughout.'],[]]}
const PO={
 stand:[50,14,50,25,51,39,51,51,50,52,50,72,50,92,50,72,50,92],
 squatA:[50,14,50,25,57,34,54,28,50,52,50,72,50,92,50,72,50,92],
 squatB:[56,34,50,44,58,50,56,42,38,66,58,70,52,92,58,70,52,92],
 hingeB:[80,38,70,42,70,54,70,66,44,54,48,72,48,92,48,72,48,92],
 pushA:[18,62,28,67,28,79,28,90,56,76,72,83,88,90,72,83,88,90],
 pushB:[18,79,28,82,40,79,28,90,56,84,72,87,88,90,72,87,88,90],
 benchA:[18,66,28,70,28,56,28,42,58,70,72,60,80,90,72,60,80,90],
 benchB:[18,66,28,70,38,68,30,58,58,70,72,60,80,90,72,60,80,90],
 pressA:[50,14,50,25,60,33,56,24,50,52,50,72,50,92,50,72,50,92],
 pressB:[50,14,50,25,54,14,52,4,50,52,50,72,50,92,50,72,50,92],
 raiseB:[50,14,50,25,62,26,72,26,50,52,50,72,50,92,50,72,50,92],
 rowA:[78,36,68,40,68,52,68,64,44,54,50,72,50,92,50,72,50,92],
 rowB:[78,36,68,40,58,44,66,52,44,54,50,72,50,92,50,72,50,92],
 pullA:[50,18,50,28,50,15,50,4,50,56,52,74,50,90,52,74,50,90],
 pullB:[50,6,50,16,62,14,50,4,50,44,52,62,50,78,52,62,50,78],
 curlB:[50,14,50,25,51,39,59,29,50,52,50,72,50,92,50,72,50,92],
 dipA:[30,40,36,50,30,62,28,70,40,72,62,72,80,92,62,72,80,92],
 dipB:[30,52,36,62,24,62,28,70,40,82,62,78,80,92,62,78,80,92],
 lungeB:[50,26,50,37,50,50,50,62,50,64,64,72,64,92,40,88,30,92],
 calfB:[50,10,50,21,51,35,51,47,50,48,50,68,50,88,50,68,50,88],
 bridgeA:[14,84,24,86,32,90,40,90,52,88,66,72,72,90,66,72,72,90],
 bridgeB:[14,84,24,86,32,90,40,90,50,74,66,68,72,90,66,68,72,90],
 plankA:[18,70,28,74,28,90,16,90,52,80,70,85,88,90,70,85,88,90],
 plankB:[18,69,28,73,28,90,16,90,52,77,70,84,88,90,70,84,88,90],
 splankA:[22,58,30,64,30,80,30,90,54,74,70,82,86,90,70,82,86,90],
 splankB:[22,55,30,61,30,80,30,90,54,70,70,80,86,90,70,80,86,90],
 crunchA:[18,82,28,84,22,76,16,80,56,88,70,72,84,90,70,72,84,90],
 crunchB:[30,68,38,74,32,64,26,68,56,88,68,70,82,88,68,70,82,88],
 jumpA:[56,34,50,44,58,54,62,62,38,66,58,70,52,92,58,70,52,92],
 jumpB:[50,4,50,15,56,6,58,-4,50,42,50,62,50,82,50,62,50,82],
 climbA:[18,62,28,67,28,79,28,90,56,76,44,80,54,88,72,83,88,90],
 climbB:[18,62,28,67,28,79,28,90,56,76,72,83,88,90,44,80,54,88],
 runA:[52,14,52,25,60,36,64,28,50,52,62,62,60,78,46,72,40,90],
 runB:[52,14,52,25,44,36,40,28,50,52,46,72,40,90,62,62,60,78],
 walkA:[50,14,50,25,55,38,58,49,50,52,54,72,58,92,46,72,42,92],
 walkB:[50,14,50,25,45,38,42,49,50,52,46,72,42,92,54,72,58,92],
 catA:[20,58,30,62,30,76,30,90,62,62,62,76,80,90,62,76,80,90],
 catB:[22,66,30,64,30,77,30,90,62,62,62,76,80,90,62,76,80,90],
 sitA:[40,44,42,55,50,66,58,72,44,82,62,74,70,90,30,84,20,90],
 sitB:[50,52,48,62,58,72,66,76,44,82,62,74,70,90,30,84,20,90],
 dogA:[30,74,36,68,28,80,20,90,54,46,66,68,76,90,66,68,76,90],
 dogB:[32,78,38,72,30,82,20,90,54,42,66,66,78,90,66,66,78,90],
 childA:[22,82,30,80,20,84,12,88,58,78,52,90,70,92,52,90,70,92],
 childB:[24,80,32,78,22,82,12,88,60,80,52,90,70,92,52,90,70,92]
};
const PAT={squat:['squatA','squatB'],hinge:['stand','hingeB'],push:['pushA','pushB'],bench:['benchA','benchB'],press:['pressA','pressB'],raise:['stand','raiseB'],row:['rowA','rowB'],pull:['pullA','pullB'],curl:['stand','curlB'],dip:['dipA','dipB'],lunge:['stand','lungeB'],calf:['stand','calfB'],bridge:['bridgeA','bridgeB'],plank:['plankA','plankB'],splank:['splankA','splankB'],crunch:['crunchA','crunchB'],jump:['jumpA','jumpB'],climb:['climbA','climbB'],run:['runA','runB'],walk:['walkA','walkB'],cat:['catA','catB'],sit:['sitA','sitB'],dog:['dogA','dogB'],child:['childA','childB'],stand:['stand','calfB']};
const FIG_SPEED={plank:3200,splank:3200,child:3600,dog:3000,sit:3000,cat:2600,run:700,climb:600,walk:1000,jump:1100};
function figSVG(p,r=6){return `<svg viewBox="0 -8 100 104" class="fig" data-p="${p}" aria-hidden="true"><line x1="4" y1="93" x2="96" y2="93" class="floor"/><ellipse class="shadow" cx="50" cy="93" rx="24" ry="3.5"/><path class="l2"/><path class="torso"/><path class="body"/><circle class="head" r="${r}"/></svg>`}
/* figure scheduler: one loop, only visible figures, paused in background */
const FIGS=new Map();let figLoop=0;
const figIO='IntersectionObserver' in window?new IntersectionObserver(es=>{es.forEach(e=>{const f=FIGS.get(e.target);if(f)f.vis=e.isIntersecting});kickFigs()}):null;
function kickFigs(){if(!figLoop&&document.visibilityState==='visible'&&[...FIGS.values()].some(f=>f.vis))figLoop=requestAnimationFrame(figTick)}
function figTick(t){figLoop=0;let any=false;for(const [svg,f] of FIGS){if(!svg.isConnected){FIGS.delete(svg);figIO?.unobserve(svg);continue}if(!f.vis)continue;any=true;if(f.small&&(f.n=(f.n||0)+1)%2)continue;f.draw(t)}
  if(any&&document.visibilityState==='visible')figLoop=requestAnimationFrame(figTick)}
document.addEventListener('visibilitychange',kickFigs);
function animateFigure(svg){
  if(!svg||FIGS.has(svg))return;const pattern=svg.dataset.p,[a,b]=(PAT[pattern]||PAT.stand).map(k=>PO[k]),T=FIG_SPEED[pattern]||1800;
  const body=svg.querySelector('.body'),l2=svg.querySelector('.l2'),head=svg.querySelector('.head'),torso=svg.querySelector('.torso'),shadow=svg.querySelector('.shadow'),t0=performance.now()-Math.random()*T;
  const draw=t=>{const ph=RM()?.5:(1-Math.cos(((t-t0)%T)/T*2*Math.PI))/2,P=a.map((v,i)=>v+(b[i]-v)*ph),pt=i=>P[i*2].toFixed(1)+' '+P[i*2+1].toFixed(1);
    l2.setAttribute('d',`M${pt(4)}L${pt(7)}L${pt(8)}`);body.setAttribute('d',`M${pt(3)}L${pt(2)}L${pt(1)}L${pt(4)}L${pt(5)}L${pt(6)}`);if(torso)torso.setAttribute('d',`M${pt(1)}L${pt(4)}`);if(shadow)shadow.setAttribute('cx',(P[12]+P[16])/2);
    head.setAttribute('cx',P[0]);head.setAttribute('cy',P[1])};
  draw(t0+T*.5);if(RM()||svg.closest('.wk .ic'))return;
  FIGS.set(svg,{draw,vis:!figIO,small:!!svg.closest('.mini,.ic,#exList')});figIO?.observe(svg);kickFigs();
}
function guideSheet(name,slot){
  const [pat,mus,cues,swaps]=exInfo(name);
  openSheet(`<div class="figbox">${figSVG(pat)}</div><h2 style="margin-top:12px">${esc(name.replace(' (sec)',''))}</h2>
   <div class="chips" style="padding:0 0 10px">${mus.split(', ').map(m=>`<span class="chip">${esc(m[0].toUpperCase()+m.slice(1))}</span>`).join('')}</div>
   <h3 style="font-size:17px;margin-bottom:6px">How to do it</h3><ol class="cues">${cues.map(c=>`<li>${esc(c)}</li>`).join('')}</ol>
   ${S.prs?.[name]?`<p class="muted">Your record: <b style="color:var(--hott)">${fmtPR(S.prs[name])}</b></p>`:''}
   ${swaps.length?`<h3 style="font-size:17px;margin:12px 0 8px">${slot!=null?'Swap for':'Similar exercises'}</h3><div class="flist" style="max-height:none">${swaps.map(n=>`<button class="fopt press" ${slot!=null?`data-swap="${slot}" data-n="${esc(n)}"`:`data-guide="${esc(n)}"`}><span><b>${esc(n.replace(' (sec)',''))}</b><br><small class="muted">${esc(exInfo(n)[1])}</small></span><span style="color:var(--hott);font-weight:600">${slot!=null?'Swap':'View'}</span></button>`).join('')}</div>`:''}
   <button class="btn ghost wide" data-act="close">Close</button>`);
  animateFigure($('#sheet .fig'));
}
function libSheet(){
  openSheet(`<h2>Exercise guides</h2><input id="exSearch" type="search" placeholder="Search ${Object.keys(EXDB).length} exercises or muscles" style="margin-bottom:10px"><div class="flist" id="exList" style="max-height:60vh"></div>`);
  listEx('');
}
function listEx(q){const ql=q.toLowerCase();$('#exList').innerHTML=Object.keys(EXDB).sort().filter(n=>(n+EXDB[n][1]).toLowerCase().includes(ql)).map(n=>`<button class="fopt press" data-guide="${esc(n)}" style="grid-template-columns:auto"><span style="display:flex;gap:12px;align-items:center"><span class="mini" style="width:48px;height:48px;background:var(--card)">${figSVG(EXDB[n][0],7)}</span><span><b>${esc(n.replace(' (sec)',''))}</b><br><small class="muted">${esc(EXDB[n][1])}</small></span></span></button>`).join('')||'<div class="empty">No match.</div>';$$('#exList .fig').forEach(animateFigure)}

function coverPat(w){return exInfo(w.ex[0][0])[0]}
function cover(w,cls='ic'){return `<div class="${cls} cov" style="--c:${w.col}">${figSVG(coverPat(w),7)}</div>`}
function animCovers(root){root.querySelectorAll('.cov .fig,.hero-wk .fig').forEach(animateFigure)}
