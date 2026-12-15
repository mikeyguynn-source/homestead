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
 const imported=['google','structured','canvas'].map(source=>{const x=p.imports[source];return '<div><b>'+esc(source==='google'?'Google Calendar':source==='structured'?'Structured':'Canvas')+'</b><small>'+esc(x?'Snapshot '+(x.generatedDate||x.at)+' · '+x.count+' items'+((x.generatedDate||x.at)===today?' · Up to date today':' · Refresh needed'):'Not imported — no live sync')+'</small></div>'}).join('');
 el.innerHTML='<div class="ln-wrap"><div class="ln-hero"><div><small>HUMAN FLOURISHING HQ · PLAN AHEAD</small><h1>Life Navigator</h1><p>One continuous calendar. See today, tomorrow, and the year ahead.</p></div><div class="ln-hero-date"><strong>'+esc(lnParse(today).toLocaleDateString(undefined,{weekday:'long'}))+'</strong><span>'+esc(lnParse(today).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}))+'</span></div></div><div class="ln-summary"><section class="card"><h3>Today</h3><strong class="ln-count">'+todayItems.length+'</strong> open calendar items<div class="ln-list">'+(todayItems.slice(0,5).map(a=>lnItem(a,lnOverlap(todayItems))).join('')||'<p class="ln-muted">No calendar items yet.</p>')+'</div><button class="btn" data-ln-jump="'+today+'">Jump to today</button></section><section class="card"><h3>Upcoming deadlines & priorities</h3><div class="ln-list">'+(upcoming.map(a=>'<div class="ln-upcoming"><small>'+esc(a.date)+'</small>'+lnItem(a,new Set())+'</div>').join('')||'<p class="ln-muted">No upcoming deadlines or priorities entered.</p>')+'</div>'+(overdue.length?'<h4>Overdue</h4>'+overdue.map(a=>'<div class="ln-upcoming"><small>'+esc(a.date)+'</small>'+lnItem(a,new Set())+'</div>').join(''):'')+'</section><section class="card"><h3>Long-term goals</h3><div class="ln-list">'+(p.goals.length?p.goals.map(g=>'<div class="ln-goal"><label><input type="checkbox" data-ln-goal-check="'+esc(g.id)+'" '+(g.done?'checked':'')+'> '+esc(g.title)+'</label><small>'+esc(g.date||'No target date')+'</small><button class="btn" data-ln-goal-edit="'+esc(g.id)+'">Edit</button></div>').join(''):'<p class="ln-muted">Add a goal and optional target date.</p>')+'</div><button class="btn" id="ln-goal-add">+ Goal</button></section></div><details class="card ln-integrations"><summary>Calendar connections & private imports</summary><p>Calendar entries are stored in this browser. No personal events are written to the public GitHub repository. Imported snapshots are not live or two-way sync.</p><div class="ln-connections">'+imported+'</div><div class="ln-actions"><button class="btn" id="ln-import">Import morning calendar update / JSON</button><button class="btn" id="ln-export">Download local backup</button><button class="btn" id="ln-template">Download import template</button><a class="btn" href="https://calendar.google.com/" target="_blank" rel="noopener noreferrer">Open Google Calendar ↗</a></div><small>The Human Horizon morning task prepares a private calendar update for connected sources. Import its JSON file here in one step. This is not automatic browser synchronization: no personal schedule is published to GitHub. Only successfully retrieved sources and covered date ranges are replaced. Canvas supports private .ics imports below.</small><input type="file" id="ln-file" accept=".json,application/json" hidden><div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)"><h3>Canvas calendar feed</h3><p class="ln-muted">Paste the private Canvas calendar link to attempt a direct refresh. If Canvas blocks browser access, download the .ics file from Canvas and import it here. Your feed address is not saved or sent to a proxy.</p><label for="ln-canvas-url">Private calendar feed URL</label><div class="ln-actions"><input id="ln-canvas-url" type="password" autocomplete="off" spellcheck="false" placeholder="Paste your Canvas calendar feed link" style="flex:1;min-width:180px"><button class="btn" id="ln-canvas-fetch">Refresh from Canvas</button><button class="btn" id="ln-canvas-import">Import Canvas .ics file</button></div><p id="ln-canvas-status" role="status" class="ln-muted"></p><input id="ln-canvas-file" type="file" accept=".ics,text/calendar" hidden><small>Imports replace Canvas entries in the covered date range, not your local plans, Google Calendar or Structured tasks. Read-only; no changes are sent to Canvas.</small></div></details>'+(gtd.length?'<details class="card"><summary>Today’s GTD tasks · '+gtd.length+'</summary><p class="ln-muted">Schedule a time block for a task without moving or completing the original GTD card.</p>'+gtd.map(t=>'<div class="ln-gtd"><span>'+esc(t.t)+'</span><button class="btn" data-ln-gtd="'+esc(t.id)+'">Time block</button></div>').join('')+'</details>':'')+'<div class="ln-toolbar"><div class="ln-actions"><button class="btn" id="ln-prev" aria-label="Previous period">‹</button><button class="btn" id="ln-today">Today</button><button class="btn" id="ln-next" aria-label="Next period">›</button>'+[[1,'Day'],[7,'Week'],[30,'Month'],[90,'90 days'],[365,'Year']].map(([n,l])=>'<button class="btn '+(lnSpan===n?'pri':'')+'" data-ln-span="'+n+'" aria-pressed="'+(lnSpan===n)+'">'+l+'</button>').join('')+'</div><div class="ln-actions"><label>Jump to <input type="date" id="ln-jump" value="'+lnAnchor+'"></label><label>Show <select id="ln-filter"><option value="all">All categories</option>'+Object.entries(LN_CATEGORIES).map(([k,v])=>'<option value="'+k+'" '+(lnFilter===k?'selected':'')+'>'+esc(v.label)+'</option>').join('')+'</select></label><button class="btn pri" data-ln-add="'+today+'">+ New item</button></div><div class="ln-range">'+esc(lnAnchor)+' → '+esc(end)+' · '+days.length+' days · '+esc(Intl.DateTimeFormat().resolvedOptions().timeZone||'Local time')+'</div></div><div class="ln-legend">'+Object.entries(LN_CATEGORIES).map(([k,v])=>'<span><i style="background:'+v.color+'"></i>'+esc(v.label)+'</span>').join('')+'</div><div class="ln-days">'+days.map(d=>lnDay(d,byDate.get(d)||[],today)).join('')+'</div></div><dialog id="ln-dialog" class="ln-dialog"></dialog>';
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
 lnBindCanvas();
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
/* Morning calendar bundle: local-only, validated atomic import across available sources. */
function lnPlanMorningBundle(x,p){
 if(x?.version!==1||x.type!=='life-navigator-morning-bundle'||!lnValidDate(x.generatedDate)||!Array.isArray(x.snapshots)||!x.snapshots.length||x.snapshots.length>3)throw Error('Invalid morning calendar bundle');
 if(x.generatedDate>lnToday())throw Error('Bundle date is in the future');
 let next=[...p.items],updates={...p.imports},sources=new Set(),summary=[];
 for(const snap of x.snapshots){
  if(snap?.version!==1||snap.type!=='life-navigator-snapshot'||!['google','structured','canvas'].includes(snap.source)||sources.has(snap.source)||!lnValidDate(snap.from)||!lnValidDate(snap.to)||snap.from>snap.to||!Array.isArray(snap.items))throw Error('Invalid source snapshot in bundle');
  const source=snap.source;sources.add(source);
  const previous=updates[source];
  if(previous?.generatedDate&&previous.generatedDate>x.generatedDate)throw Error('A newer '+source+' snapshot is already imported');
  const items=snap.items.map(a=>{if(!a||typeof a.id!=='string'||!a.id.trim())return null;const v=lnNormalize({...a,id:source+':'+a.id},source);return v&&v.date>=snap.from&&v.date<=snap.to?v:null});
  if(items.some(v=>!v)||new Set(items.map(v=>v.id)).size!==items.length)throw Error('Invalid or duplicate '+source+' entries');
  const keep=next.filter(a=>a.source!==source||a.date<snap.from||a.date>snap.to),ids=new Set(keep.map(a=>a.id));
  if(items.some(a=>ids.has(a.id)))throw Error('Conflicting '+source+' entry outside the covered range');
  next=[...keep,...items];updates[source]={at:lnToday(),generatedDate:x.generatedDate,count:next.filter(a=>a.source===source).length};
  summary.push(source+': '+items.length+' entries ('+snap.from+' through '+snap.to+')');
 }
 return {items:next,imports:updates,summary};
}
function lnImport(x){
 const p=lnState();if(x?.version!==1)throw Error('Unsupported file version');
 if(x.type==='life-navigator-morning-bundle'){
  const result=lnPlanMorningBundle(x,p);
  if(!confirm('Apply private morning calendar update dated '+x.generatedDate+'?\n\n'+result.summary.join('\n')+'\n\nOnly these imported sources and date ranges are replaced. Your own plans and other sources remain unchanged.'))return;
  p.items=result.items;p.imports=result.imports;save();lnRender();toast('Morning calendar update imported');return;
 }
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

/* Canvas iCalendar: private browser import; no token or event content in source code. */
function lnIcsText(v){return v.replace(/\\([nN,;\\])/g,(_,c)=>c.toLowerCase()==='n'?'\n':c)}
function lnIcsProp(line){
 const i=line.indexOf(':');if(i<1)return null;
 const [name,...params]=line.slice(0,i).split(';'),p={};
 for(const x of params){const k=x.indexOf('=');if(k>0)p[x.slice(0,k).toUpperCase()]=x.slice(k+1).replace(/^"|"$/g,'')}
 return{name:name.toUpperCase(),params:p,value:line.slice(i+1)};
}
function lnIcsLocal(prop){
 const v=prop.value,m=v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/);
 if(!m)throw Error('Unsupported calendar date format');
 const [,y,mo,day,h,mi,sec,z]=m,d=y+'-'+mo+'-'+day;
 if(!lnValidDate(d))throw Error('Invalid calendar date');
 if(h===undefined)return{date:d,minute:null,stamp:null};
 if(+h>23||+mi>59||+(sec||0)>59)throw Error('Invalid calendar time');
 let dt;
 const tz=prop.params.TZID;
 if(z)dt=new Date(Date.UTC(+y,+mo-1,+day,+h,+mi,+(sec||0)));
 else if(tz){
  const intended=Date.UTC(+y,+mo-1,+day,+h,+mi,+(sec||0));
  let epoch=intended;
  const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  for(let i=0;i<4;i++){
   const parts=Object.fromEntries(fmt.formatToParts(new Date(epoch)).filter(x=>x.type!=='literal').map(x=>[x.type,+x.value]));
   const represented=Date.UTC(parts.year,parts.month-1,parts.day,parts.hour,parts.minute,parts.second);
   const delta=intended-represented;if(!delta)break;epoch+=delta;
  }
  dt=new Date(epoch);
 }else dt=new Date(+y,+mo-1,+day,+h,+mi,+(sec||0));
 if(!Number.isFinite(dt.getTime()))throw Error('Invalid calendar timestamp');
 return{date:lnDate(dt),minute:dt.getHours()*60+dt.getMinutes(),stamp:dt.getTime()};
}
function lnIcsSnapshot(raw,today=lnToday()){
 if(typeof raw!=='string'||raw.length>10000000)throw Error('Invalid or oversized calendar file');
 const lines=raw.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').replace(/\r/g,'\n').replace(/\n[ \t]/g,'').split('\n');
 if(!lines.some(l=>l.trim()==='BEGIN:VCALENDAR')||!lines.some(l=>l.trim()==='END:VCALENDAR'))throw Error('Expected a complete iCalendar (.ics) feed');
 let events=[],current=null,nested=0;
 for(const line of lines){
  if(line==='BEGIN:VEVENT'){if(current)throw Error('Malformed calendar event');current={};nested=0;continue}
  if(line==='END:VEVENT'){if(!current||nested)throw Error('Malformed calendar event');events.push(current);current=null;continue}
  if(!current)continue;
  if(line.startsWith('BEGIN:')){nested++;continue}
  if(line.startsWith('END:')){nested--;continue}
  if(nested)continue;
  const p=lnIcsProp(line);if(p)current[p.name]=p;
 }
 if(current)throw Error('Incomplete calendar event');
 const from=lnAdd(today,-30),to=lnAdd(today,366),items=[],seen=new Map();
 for(const e of events){
  if(e.STATUS?.value.toUpperCase()==='CANCELLED')continue;
  if(e.RRULE||e.RDATE||e.RECURRENCEID||e['RECURRENCE-ID'])throw Error('This feed contains recurrence rules or exceptions not yet supported; no entries were replaced');
  if(!e.UID?.value||!e.DTSTART||!e.SUMMARY?.value)throw Error('An event is missing its identifier, date or title; no entries were replaced');
  const start=lnIcsLocal(e.DTSTART),end=e.DTEND?lnIcsLocal(e.DTEND):null;
  if(end&&((start.minute===null)!==(end.minute===null)||(start.minute===null?end.date<start.date:end.stamp<start.stamp)))throw Error('Invalid calendar event duration');
  const title=lnIcsText(e.SUMMARY.value).trim();
  if(!title)throw Error('An event has no title');
  const notes=lnIcsText(e.DESCRIPTION?.value||'').slice(0,2000);
  const category='school',id=e.UID.value;
  const last=start.minute===null&&end&&end.date>start.date?lnAdd(end.date,-1):end?.date||start.date;
  if(last<from||start.date>to)continue;
  const first=start.date<from?from:start.date,final=last>to?to:last;
  for(let d=first;d<=final;d=lnAdd(d,1)){
   if(start.minute!==null&&end&&d===end.date&&d!==start.date&&end.minute===0)continue;
   let st='',en='';
   if(start.minute!==null){const sm=d===start.date?start.minute:0;st=lnTime(sm);const em=end?(d===end.date?end.minute:1439):null;if(em!==null&&em>sm)en=lnTime(em);}
   const item={id:id+'@'+d,date:d,title,start:st,end:en,category,priority:'normal',notes};
   // Canvas may repeat a UID; keep its highest SEQUENCE (or latest copy on tie).
   const seq=Number(e.SEQUENCE?.value||0),key=item.id,prev=seen.get(key);
   if(!prev||seq>=prev.seq)seen.set(key,{seq,item});
  }
 }
 for(const {item} of seen.values())items.push(item);
 return{version:1,type:'life-navigator-snapshot',source:'canvas',from,to,items};
}
function lnBindCanvas(){
 const field=$('#ln-canvas-url'),status=$('#ln-canvas-status'),button=$('#ln-canvas-fetch'),file=$('#ln-canvas-file');
 function report(s){status.textContent=s}
 function apply(raw){const x=lnIcsSnapshot(raw);if(!x.items.length){if(!confirm('No Canvas events were found in the supported date range. Continue to review an empty snapshot?'))return}lnImport(x)}
 $('#ln-canvas-import').onclick=()=>file.click();
 file.onchange=async()=>{const f=file.files[0];if(!f)return;try{if(f.size>10000000)throw Error('File exceeds 10 MB');apply(await f.text())}catch(e){report('Import not applied: '+e.message)}finally{file.value=''}};
 button.onclick=async()=>{
  let url;try{url=new URL(field.value.trim());if(url.protocol!=='https:'||url.hostname!=='tcsedsystem.instructure.com'||url.username||url.password||url.port||!/^\/feeds\/calendars\/[^/]+\.ics$/.test(url.pathname)||url.search||url.hash)throw Error()}catch(e){report('Enter the private HTTPS calendar feed from your school’s Canvas account.');return}
  field.value='';button.disabled=true;report('Requesting your private calendar directly from Canvas…');
  try{
   const response=await fetch(url.href,{mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('Canvas returned an unsuccessful response');
   apply(await response.text());
  }catch(e){report('Direct refresh did not succeed. Canvas may block cross-site requests. Open your feed in your browser, save the .ics file, then use Import Canvas .ics file. No calendar entries were replaced by a failed request.')}
  finally{button.disabled=false}
 };
}
