/* Life Navigator — local-first planning, no personal data committed to GitHub. */
const LN_CATEGORIES={appointment:{label:'Appointment',color:'#467aa8'},school:{label:'School / assignment',color:'#875ac0'},deadline:{label:'Deadline',color:'#c05252'},task:{label:'To-do',color:'#b17d32'},birthday:{label:'Birthday',color:'#bf6395'},personal:{label:'Personal',color:'#4d9876'},goal:{label:'Goal / milestone',color:'#697888'},focus:{label:'Focus block',color:'#267f86'}};
const LN_START=420,LN_END=1320,LN_SLOT=24;
let lnAnchor='',lnSpan=365,lnFilter='all',lnScrollDate='';
function lnDate(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function lnToday(){return lnDate(new Date())}
function lnParse(d){const [y,m,n]=d.split('-').map(Number);return new Date(y,m-1,n,12)}
function lnAdd(d,n){const x=lnParse(d);x.setDate(x.getDate()+n);return lnDate(x)}
function lnValidDate(d){return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&lnDate(lnParse(d))===d}
function lnDays(d,n){return Array.from({length:n},(_,i)=>lnAdd(d,i))}
function lnMinute(s){if(typeof s!=='string'||!/^\d{2}:\d{2}$/.test(s))return null;const [h,m]=s.split(':').map(Number);return h<24&&m<60?h*60+m:null}
function lnTime(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function lnHuman(n){const h=Math.floor(n/60);return (h%12||12)+':'+String(n%60).padStart(2,'0')+(h>=12?' pm':' am')}
function lnLabel(d){return lnParse(d).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}
function lnId(){return globalThis.crypto?.randomUUID?.()||'ln-'+Date.now()+'-'+Math.random().toString(36).slice(2)}
function lnState(){
 if(!S.navigator||typeof S.navigator!=='object'||Array.isArray(S.navigator))S.navigator={version:1,items:[],goals:[],imports:{}};
 const p=S.navigator;
 if(!Array.isArray(p.items))p.items=[];
 if(!Array.isArray(p.goals))p.goals=[];
 if(!p.imports||typeof p.imports!=='object')p.imports={};
 return p;
}
function lnNormalize(a,source){
 if(!a||!lnValidDate(a.date)||typeof a.title!=='string'||!a.title.trim())return null;
 const start=a.start==null||a.start===''?null:lnMinute(a.start),end=a.end==null||a.end===''?null:lnMinute(a.end);
 if((a.start!=null&&a.start!==''&&start===null)||(a.end!=null&&a.end!==''&&end===null)||(start===null&&end!==null)||(start!==null&&end!==null&&end<=start))return null;
 const category=Object.hasOwn(LN_CATEGORIES,a.category)?a.category:'appointment';
 const priority=['normal','high','critical'].includes(a.priority)?a.priority:'normal';
 return {id:String(a.id||lnId()).slice(0,240),date:a.date,title:a.title.trim().slice(0,240),start:start===null?'':lnTime(start),end:start===null||end===null?'':lnTime(end),category,priority,done:a.done===true,notes:typeof a.notes==='string'?a.notes.slice(0,2000):'',source:source||'local',gtdId:typeof a.gtdId==='string'?a.gtdId.slice(0,240):''};
}
function lnOverlap(items){
 const timed=items.filter(x=>!x.done&&lnMinute(x.start)!==null).map(x=>({id:x.id,s:lnMinute(x.start),e:lnMinute(x.end)??Math.min(1440,lnMinute(x.start)+30)})).sort((a,b)=>a.s-b.s);
 const ids=new Set();
 for(let i=0;i<timed.length;i++)for(let j=i+1;j<timed.length&&timed[j].s<timed[i].e;j++){ids.add(timed[i].id);ids.add(timed[j].id)}
 return ids;
}
function lnLayout(items){
 const sorted=items.map(x=>({item:x,s:Math.max(LN_START,lnMinute(x.start)),e:Math.min(LN_END,lnMinute(x.end)??lnMinute(x.start)+30)})).filter(x=>x.e>x.s).sort((a,b)=>a.s-b.s||b.e-a.e);
 let groups=[],g=[],maxEnd=-1;
 for(const x of sorted){if(g.length&&x.s>=maxEnd){groups.push(g);g=[];maxEnd=-1}g.push(x);maxEnd=Math.max(maxEnd,x.e)}
 if(g.length)groups.push(g);
 return groups.flatMap(group=>{const ends=[];for(const x of group){let c=ends.findIndex(e=>e<=x.s);if(c<0)c=ends.length;ends[c]=x.e;x.col=c}return group.map(x=>({...x,cols:ends.length}))});
}
function lnCategory(a){return LN_CATEGORIES[a.category]||LN_CATEGORIES.appointment}
function lnSource(a){return a.source==='google'?'Google Calendar':a.source==='structured'?'Structured':a.source==='canvas'?'Canvas':'HQ'}
function lnItem(a,conflicts,timed=false,layout=null){
 const cat=lnCategory(a),label=(a.start?lnHuman(lnMinute(a.start))+(a.end?'–'+lnHuman(lnMinute(a.end)):'')+' · ':'')+a.title;
 let style='--ln-color:'+cat.color;
 if(layout)style+=';top:'+((layout.s-LN_START)/30*LN_SLOT)+'px;height:'+Math.max(22,(layout.e-layout.s)/30*LN_SLOT-2)+'px;left:calc('+100*layout.col/layout.cols+'% + 2px);width:calc('+100/layout.cols+'% - 4px)';
 return '<button type="button" class="ln-item '+(timed?'ln-block ':'')+(a.done?'ln-done ':'')+(conflicts.has(a.id)?'ln-conflict':'')+'" style="'+style+'" data-ln-edit="'+esc(a.id)+'" title="'+esc(label+' · '+lnSource(a))+'"><span class="ln-item-title">'+esc(a.title)+'</span><small>'+esc((a.start?lnHuman(lnMinute(a.start))+(a.end?'–'+lnHuman(lnMinute(a.end)):'')+' · ':'')+lnSource(a)+(a.priority!=='normal'?' · '+a.priority:'')+(conflicts.has(a.id)?' · overlap':''))+'</small></button>';
}
function lnDay(d,items,today){
 const conflicts=lnOverlap(items),all=items.filter(a=>lnMinute(a.start)===null),timed=items.filter(a=>lnMinute(a.start)!==null);
 const outside=timed.filter(a=>lnMinute(a.start)<LN_START||(lnMinute(a.end)??lnMinute(a.start)+30)>LN_END);
 const slots=Array.from({length:(LN_END-LN_START)/30},(_,i)=>{const m=LN_START+30*i;return '<div class="ln-tick '+(m%60===0?'ln-hour':'')+'">'+lnHuman(m)+'</div>'}).join('');
 return '<section class="ln-day '+(d===today?'ln-today':'')+'" id="ln-day-'+d+'" data-ln-day="'+d+'"><header class="ln-dayhead"><div><small>'+esc(d===today?'TODAY':d===lnAdd(today,1)?'TOMORROW':Math.round((lnParse(d)-lnParse(today))/86400000)>0?'IN '+Math.round((lnParse(d)-lnParse(today))/86400000)+' DAYS':'PAST DAY')+'</small><h2>'+esc(lnLabel(d))+'</h2><span class="ln-muted">'+items.length+' planned · '+items.filter(a=>a.done).length+' complete'+(conflicts.size?' · '+conflicts.size+' overlapping items':'')+'</span></div><button type="button" class="btn" data-ln-add="'+d+'">+ Add</button></header><div class="ln-allday"><div class="ln-allday-label">All day / deadlines</div><div class="ln-allday-items">'+(all.map(a=>lnItem(a,conflicts)).join('')||'<span class="ln-muted">Nothing scheduled all day</span>')+'</div></div>'+(outside.length?'<div class="ln-outside"><b>Outside 7 am–10 pm</b>'+outside.map(a=>lnItem(a,conflicts)).join('')+'</div>':'')+'<div class="ln-timeline"><div class="ln-hours">'+slots+'</div><div class="ln-track" data-ln-track="'+d+'" aria-label="Timeline; click to add a time block">'+lnLayout(timed).map(x=>lnItem(x.item,conflicts,true,x)).join('')+'</div></div><div class="ln-end">10:00 pm</div></section>';
}
function lnFiltered(a){return lnFilter==='all'||a.category===lnFilter}
function lnRender(){
 const el=$('#navigator');if(!el)return;
 if(!lnValidDate(lnAnchor))lnAnchor=lnToday();
 const p=lnState(),today=lnToday(),days=lnDays(lnAnchor,lnSpan),end=days[days.length-1],all=p.items.filter(a=>lnValidDate(a.date));
 const byDate=new Map();for(const a of all.filter(lnFiltered)){if(!byDate.has(a.date))byDate.set(a.date,[]);byDate.get(a.date).push(a)}
 for(const a of byDate.values())a.sort((x,y)=>(x.start||'').localeCompare(y.start||'')||x.title.localeCompare(y.title));
 const upcoming=all.filter(a=>!a.done&&a.date>=today&&(a.category==='deadline'||a.category==='school'||a.category==='goal'||a.priority!=='normal')).sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start)).slice(0,8);
 const overdue=all.filter(a=>!a.done&&a.date<today&&(a.category==='deadline'||a.category==='school'||a.category==='task')).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);
 const todayItems=all.filter(a=>a.date===today&&!a.done);
 const gtd=(S.tasks||[]).filter(t=>!t.done&&t.col==='Today');
 const imported=['google','structured','canvas'].map(source=>{const x=p.imports[source];return '<div><b>'+esc(source==='google'?'Google Calendar':source==='structured'?'Structured':'Canvas')+'</b><small>'+esc(x?'Snapshot imported '+x.at+' · '+x.count+' items':'Not imported — no live sync')+'</small></div>'}).join('');
 el.innerHTML='<div class="ln-wrap"><div class="ln-hero"><div><small>HUMAN FLOURISHING HQ · PLAN AHEAD</small><h1>Life Navigator</h1><p>One continuous calendar. See today, tomorrow, and the year ahead.</p></div><div class="ln-hero-date"><strong>'+esc(lnParse(today).toLocaleDateString(undefined,{weekday:'long'}))+'</strong><span>'+esc(lnParse(today).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}))+'</span></div></div><div class="ln-summary"><section class="card"><h3>Today</h3><strong class="ln-count">'+todayItems.length+'</strong> open calendar items<div class="ln-list">'+(todayItems.slice(0,5).map(a=>lnItem(a,lnOverlap(todayItems))).join('')||'<p class="ln-muted">No calendar items yet.</p>')+'</div><button class="btn" data-ln-jump="'+today+'">Jump to today</button></section><section class="card"><h3>Upcoming deadlines & priorities</h3><div class="ln-list">'+(upcoming.map(a=>'<div class="ln-upcoming"><small>'+esc(a.date)+'</small>'+lnItem(a,new Set())+'</div>').join('')||'<p class="ln-muted">No upcoming deadlines or priorities entered.</p>')+'</div>'+(overdue.length?'<h4>Overdue</h4>'+overdue.map(a=>'<div class="ln-upcoming"><small>'+esc(a.date)+'</small>'+lnItem(a,new Set())+'</div>').join(''):'')+'</section><section class="card"><h3>Long-term goals</h3><div class="ln-list">'+(p.goals.length?p.goals.map(g=>'<div class="ln-goal"><label><input type="checkbox" data-ln-goal-check="'+esc(g.id)+'" '+(g.done?'checked':'')+'> '+esc(g.title)+'</label><small>'+esc(g.date||'No target date')+'</small><button class="btn" data-ln-goal-edit="'+esc(g.id)+'">Edit</button></div>').join(''):'<p class="ln-muted">Add a goal and optional target date.</p>')+'</div><button class="btn" id="ln-goal-add">+ Goal</button></section></div><details class="card ln-integrations"><summary>Calendar connections & private imports</summary><p>Calendar entries are stored in this browser. No personal events are written to the public GitHub repository. Imported snapshots are not live or two-way sync.</p><div class="ln-connections">'+imported+'</div><div class="ln-actions"><button class="btn" id="ln-import">Import private JSON snapshot</button><button class="btn" id="ln-export">Download local backup</button><button class="btn" id="ln-template">Download import template</button><a class="btn" href="https://calendar.google.com/" target="_blank" rel="noopener noreferrer">Open Google Calendar ↗</a></div><small>Ask ChatGPT for a Life Navigator JSON snapshot from connected calendars/Structured, then import it here. Refresh replaces only the selected source and date range; local plans stay intact. Canvas is not connected.</small><input type="file" id="ln-file" accept=".json,application/json" hidden></details>'+(gtd.length?'<details class="card"><summary>Today’s GTD tasks · '+gtd.length+'</summary><p class="ln-muted">Schedule a time block for a task without moving or completing the original GTD card.</p>'+gtd.map(t=>'<div class="ln-gtd"><span>'+esc(t.t)+'</span><button class="btn" data-ln-gtd="'+esc(t.id)+'">Time block</button></div>').join('')+'</details>':'')+'<div class="ln-toolbar"><div class="ln-actions"><button class="btn" id="ln-prev" aria-label="Previous period">‹</button><button class="btn" id="ln-today">Today</button><button class="btn" id="ln-next" aria-label="Next period">›</button>'+[[1,'Day'],[7,'Week'],[30,'Month'],[90,'90 days'],[365,'Year']].map(([n,l])=>'<button class="btn '+(lnSpan===n?'pri':'')+'" data-ln-span="'+n+'" aria-pressed="'+(lnSpan===n)+'">'+l+'</button>').join('')+'</div><div class="ln-actions"><label>Jump to <input type="date" id="ln-jump" value="'+lnAnchor+'"></label><label>Show <select id="ln-filter"><option value="all">All categories</option>'+Object.entries(LN_CATEGORIES).map(([k,v])=>'<option value="'+k+'" '+(lnFilter===k?'selected':'')+'>'+esc(v.label)+'</option>').join('')+'</select></label><button class="btn pri" data-ln-add="'+today+'">+ New item</button></div><div class="ln-range">'+esc(lnAnchor)+' → '+esc(end)+' · '+days.length+' days · '+esc(Intl.DateTimeFormat().resolvedOptions().timeZone||'Local time')+'</div></div><div class="ln-legend">'+Object.entries(LN_CATEGORIES).map(([k,v])=>'<span><i style="background:'+v.color+'"></i>'+esc(v.label)+'</span>').join('')+'</div><div class="ln-days">'+days.map(d=>lnDay(d,byDate.get(d)||[],today)).join('')+'</div></div><dialog id="ln-dialog" class="ln-dialog"></dialog>';
 $('#ln-prev').onclick=()=>{lnAnchor=lnAdd(lnAnchor,-lnSpan);lnRender();lnJump(lnAnchor)};
 $('#ln-next').onclick=()=>{lnAnchor=lnAdd(lnAnchor,lnSpan);lnRender();lnJump(lnAnchor)};
 $('#ln-today').onclick=()=>{lnAnchor=today;lnRender();lnJump(today)};
 $('#ln-jump').onchange=e=>{if(lnValidDate(e.target.value))lnJump(e.target.value)};
 $('#ln-filter').onchange=e=>{lnFilter=e.target.value;lnRender()};
 el.querySelectorAll('[data-ln-span]').forEach(b=>b.onclick=()=>{lnSpan=Number(b.dataset.lnSpan);lnRender();lnJump(lnAnchor)});
 el.querySelectorAll('[data-ln-add]').forEach(b=>b.onclick=()=>lnEdit({date:b.dataset.lnAdd}));
 el.querySelectorAll('[data-ln-jump]').forEach(b=>b.onclick=()=>lnJump(b.dataset.lnJump));
 el.querySelectorAll('[data-ln-edit]').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=p.items.find(x=>x.id===b.dataset.lnEdit);if(a){const g=p.goals.find(x=>'goal-'+x.id===a.id);if(g)lnGoal(g);else lnEdit(a)}});
 el.querySelectorAll('[data-ln-track]').forEach(b=>b.onclick=e=>{if(e.target.closest('[data-ln-edit]'))return;const m=Math.min(LN_END-30,LN_START+Math.floor((e.clientY-b.getBoundingClientRect().top)/LN_SLOT)*30);lnEdit({date:b.dataset.lnTrack,start:lnTime(Math.max(LN_START,m)),end:lnTime(Math.max(LN_START,m)+30)})});
 el.querySelectorAll('[data-ln-gtd]').forEach(b=>b.onclick=()=>{const t=gtd.find(x=>x.id===b.dataset.lnGtd);if(t)lnEdit({date:today,title:t.t,category:'task',gtdId:t.id})});
 $('#ln-goal-add').onclick=()=>lnGoal({});
 el.querySelectorAll('[data-ln-goal-edit]').forEach(b=>b.onclick=()=>{const g=p.goals.find(x=>x.id===b.dataset.lnGoalEdit);if(g)lnGoal(g)});
 el.querySelectorAll('[data-ln-goal-check]').forEach(b=>b.onchange=()=>{const g=p.goals.find(x=>x.id===b.dataset.lnGoalCheck);if(g){g.done=b.checked;const marker=p.items.find(x=>x.id==='goal-'+g.id);if(marker)marker.done=g.done;save();lnRender()}});
 $('#ln-import').onclick=()=>$('#ln-file').click();
 $('#ln-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>10000000)throw Error('File exceeds 10 MB');const x=JSON.parse(await f.text());lnImport(x)}catch(err){alert('Import not applied: '+err.message)}};
 $('#ln-export').onclick=()=>lnDownload('life-navigator-backup-'+today+'.json',{version:1,type:'life-navigator-backup',items:p.items,goals:p.goals,imports:p.imports});
 $('#ln-template').onclick=()=>lnDownload('life-navigator-import-template.json',{version:1,type:'life-navigator-snapshot',source:'google',from:today,to:lnAdd(today,364),items:[]});
}
function lnJump(d){let n=$('#ln-day-'+d);if(!n){lnAnchor=d;lnRender();n=$('#ln-day-'+d)}n?.scrollIntoView({block:'start',behavior:'instant'});}
function lnRefresh(d){const y=window.scrollY;lnRender();if(d&&!$('#ln-day-'+d))lnJump(d);else window.scrollTo(0,y)}
function lnEdit(a){
 const p=lnState(),d=$('#ln-dialog'),exists=!!p.items.find(x=>x.id===a.id),external=exists&&a.source!=='local';
 d.innerHTML='<form id="ln-form"><div class="ln-modal-head"><h2>'+(exists?'Edit calendar item':'New calendar item')+'</h2><button type="button" class="btn" id="ln-close">×</button></div>'+(external?'<p class="ln-muted">Imported from '+esc(lnSource(a))+'. Changes are local only and may be replaced by a later snapshot.</p>':'')+'<label>Title<input required maxlength="240" name="title" value="'+esc(a.title||'')+'"></label><label>Date<input required type="date" name="date" value="'+esc(a.date||lnToday())+'"></label><div class="ln-form-row"><label>Start (optional)<input type="time" name="start" value="'+esc(a.start||'')+'"></label><label>End (optional)<input type="time" name="end" value="'+esc(a.end||'')+'"></label></div><div class="ln-form-row"><label>Category<select name="category">'+Object.entries(LN_CATEGORIES).map(([k,v])=>'<option value="'+k+'" '+(k===(a.category||'task')?'selected':'')+'>'+esc(v.label)+'</option>').join('')+'</select></label><label>Priority<select name="priority">'+['normal','high','critical'].map(k=>'<option '+(k===(a.priority||'normal')?'selected':'')+'>'+k+'</option>').join('')+'</select></label></div><label>Notes<textarea name="notes" maxlength="2000" rows="3">'+esc(a.notes||'')+'</textarea></label><label class="ln-check"><input type="checkbox" name="done" '+(a.done?'checked':'')+'> Completed</label><p class="ln-muted" id="ln-form-error" role="alert"></p><div class="ln-actions"><button class="btn pri" type="submit">Save item</button>'+(exists?'<button class="btn" type="button" id="ln-delete">Delete locally</button>':'')+'<button class="btn" type="button" id="ln-cancel">Cancel</button></div></form>';
 d.showModal();
 $('#ln-close').onclick=$('#ln-cancel').onclick=()=>d.close();
 $('#ln-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),x=lnNormalize({...a,id:a.id||lnId(),title:f.get('title'),date:f.get('date'),start:f.get('start'),end:f.get('end'),category:f.get('category'),priority:f.get('priority'),notes:f.get('notes'),done:f.has('done')},a.source||'local');if(!x){$('#ln-form-error').textContent='Enter a valid date and title. End time must follow start time.';return}if(exists)p.items=p.items.map(z=>z.id===x.id?x:z);else p.items.push(x);save();d.close();lnRefresh(x.date)};
 const del=$('#ln-delete');if(del)del.onclick=()=>{if(!confirm('Delete this calendar item locally?'))return;p.items=p.items.filter(x=>x.id!==a.id);save();d.close();lnRefresh(a.date)};
}
function lnGoal(g){
 const p=lnState(),d=$('#ln-dialog'),exists=!!g.id;
 d.innerHTML='<form id="ln-goal-form"><div class="ln-modal-head"><h2>'+(exists?'Edit goal':'New long-term goal')+'</h2><button type="button" class="btn" id="ln-close">×</button></div><label>Goal<input required maxlength="240" name="title" value="'+esc(g.title||'')+'"></label><label>Target date (optional)<input type="date" name="date" value="'+esc(g.date||'')+'"></label><label class="ln-check"><input type="checkbox" name="done" '+(g.done?'checked':'')+'> Completed</label><div class="ln-actions"><button class="btn pri">Save goal</button>'+(exists?'<button class="btn" type="button" id="ln-delete">Delete goal</button>':'')+'</div></form>';d.showModal();
 $('#ln-close').onclick=()=>d.close();
 $('#ln-goal-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),title=String(f.get('title')).trim(),date=String(f.get('date'));if(!title||(date&&!lnValidDate(date)))return;const x={id:g.id||lnId(),title,date,done:f.has('done')};if(exists)p.goals=p.goals.map(z=>z.id===x.id?x:z);else p.goals.push(x);const marker=p.items.find(z=>z.id==='goal-'+x.id);if(date){const a=lnNormalize({id:'goal-'+x.id,date,title,category:'goal',done:x.done},'local');p.items=marker?p.items.map(z=>z.id===a.id?a:z):[...p.items,a]}else p.items=p.items.filter(z=>z.id!=='goal-'+x.id);save();d.close();lnRefresh()};
 const del=$('#ln-delete');if(del)del.onclick=()=>{if(!confirm('Delete this goal and its milestone?'))return;p.goals=p.goals.filter(z=>z.id!==g.id);p.items=p.items.filter(z=>z.id!=='goal-'+g.id);save();d.close();lnRefresh()};
}
function lnDownload(name,x){const u=URL.createObjectURL(new Blob([JSON.stringify(x,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function lnImport(x){
 const p=lnState();if(x?.version!==1)throw Error('Unsupported file version');
 if(x.type==='life-navigator-backup'){
  if(!Array.isArray(x.items)||!Array.isArray(x.goals))throw Error('Invalid backup');
  const items=x.items.map(a=>lnNormalize(a,['google','structured','canvas'].includes(a.source)?a.source:'local'));
  if(items.some(a=>!a)||new Set(items.map(a=>a.id)).size!==items.length)throw Error('Invalid or duplicate calendar items');
  const goals=x.goals.map(g=>{if(!g||typeof g.id!=='string'||typeof g.title!=='string'||!g.title.trim()||(g.date&&!lnValidDate(g.date)))throw Error('Invalid goal');return{id:g.id,title:g.title.slice(0,240),date:g.date||'',done:g.done===true}});
  if(!confirm('Restore this backup? This replaces only your Life Navigator items and goals in this browser.'))return;
  p.items=items;p.goals=goals;p.imports={};for(const source of ['google','structured','canvas']){const m=x.imports?.[source];if(m&&lnValidDate(m.at))p.imports[source]={at:m.at,count:items.filter(a=>a.source===source).length}}save();lnRender();toast('Navigator backup restored');return;
 }
 if(x.type!=='life-navigator-snapshot'||!['google','structured','canvas'].includes(x.source)||!lnValidDate(x.from)||!lnValidDate(x.to)||x.from>x.to||!Array.isArray(x.items))throw Error('Expected a version 1 source snapshot with from/to dates');
 const items=x.items.map(a=>{if(!a||typeof a.id!=='string'||!a.id.trim())return null;const z=lnNormalize({...a,id:x.source+':'+a.id},x.source);return z&&z.date>=x.from&&z.date<=x.to?z:null});
 if(items.some(a=>!a)||new Set(items.map(a=>a.id)).size!==items.length)throw Error('Invalid, out-of-range or duplicate items');
 if(!confirm('Import '+items.length+' '+x.source+' entries for '+x.from+' through '+x.to+'? This replaces that source’s previous snapshot items within this date range only.'))return;
 const retained=p.items.filter(a=>a.source!==x.source||a.date<x.from||a.date>x.to),ids=new Set(retained.map(a=>a.id));if(items.some(a=>ids.has(a.id)))throw Error('Snapshot ID conflicts with an entry outside the selected date range');
 p.items=[...retained,...items];p.imports[x.source]={at:lnToday(),count:p.items.filter(a=>a.source===x.source).length};save();lnRender();toast('Private snapshot imported');
}
