/* Browser regression for the selected Earthship Volume II curriculum. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.LIFEHQ_PLAYWRIGHT||'playwright');
const prepareSources=require('./source-fixture.cjs');
const root=path.resolve(__dirname,'..'),output=path.join(root,'.test-output');
fs.mkdirSync(output,{recursive:true});
const threeFile=process.env.LIFEHQ_THREE_FILE||require.resolve('three/build/three.min.js');
let browser;
(async()=>{
 browser=await chromium.launch({executablePath:process.env.LIFEHQ_TEST_BROWSER||undefined,headless:true,timeout:20000,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:threeFile,contentType:'text/javascript'}));
 await page.route('https://docs.google.com/**',r=>r.abort());
 await page.goto(pathToFileURL(path.resolve(root,process.env.LIFEHQ_TEST_PAGE||'index.html')).href);
 await page.waitForFunction(()=>typeof HQ_VOLUME2!=='undefined'&&typeof hqState==='function'&&typeof hqSim==='function');
 await prepareSources(page);
 const manifest=await page.evaluate(()=>{
  show('home');
  const ids=HQ_VOLUME2.map(l=>l.id),all=new Set(Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id))),visiting=new Set(),visited=new Set();
  const visit=id=>{if(visiting.has(id))throw Error('Dependency cycle at '+id);if(visited.has(id))return;visiting.add(id);for(const dep of ES_JOBS[id].requires){if(!all.has(dep))throw Error('Missing prerequisite '+dep+' for '+id);visit(dep)}visiting.delete(id);visited.add(id)};
  for(const id of all)visit(id);
  if(ids.length!==new Set(ids).size)throw Error('Duplicate Volume II lesson ids');
  for(const lesson of HQ_VOLUME2){if(!ES_JOBS[lesson.id])throw Error('Missing job '+lesson.id);if(lesson.sections.length!==3)throw Error('Expected three learning sections '+lesson.id);for(const s of lesson.sections){if(!s.text||!s.question||s.answers.length<3||!s.answers[s.correct])throw Error('Invalid learning section '+lesson.id)}}
  S.tasks.push({id:'v2-legacy',t:'Keep my existing task',col:'Inbox',done:false});S.lessons.wall=1;S.walls.push({x:0,z:0,r:0});S.res={...S.res,tires:10000,earth:10000};save();
  return {context:!!G.R.getContext(),lessons:ids.length,chapters:HQ_VOLUME2.map(l=>l.chapter),parts:ES_PARTS.filter(p=>(HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job))).length,volume2Parts:ES_PARTS.filter(p=>ids.includes(p.job)).length};
 });
 assert(manifest.context);assert.equal(manifest.lessons,12);assert.deepEqual([...manifest.chapters].sort((a,b)=>a-b),Array.from({length:12},(_,i)=>i+1));assert(manifest.volume2Parts>=24,'Volume II must contain actual staged components');
 console.log('PASS: twelve selected Volume II chapters, meaningful reading, components, acyclic prerequisites');

 const study=await page.evaluate(()=>{
  const id=HQ_VOLUME2[0].id,lesson=ES_LESSONS.find(l=>l.id===id);esRead(id);const d=document.querySelector('#es-journal'),form=d.querySelector('form');
  form.querySelector(`input[value="${(lesson.sections[0].correct+1)%lesson.sections[0].answers.length}"]`).checked=true;form.requestSubmit();
  const blocked=!esLearned(id)&&!!d.querySelector('.es-feedback').textContent;
  d.querySelector(`input[value="${lesson.sections[0].correct}"]`).checked=true;d.querySelector('form').requestSubmit();d.close();
  return {id,blocked,step:esState().lessons[id].step};
 });
 assert(study.blocked,'wrong answer blocks unlock');assert.equal(study.step,1);
 await page.reload();
 assert.equal(await page.evaluate(id=>esState().lessons[id].step,study.id),1,'Volume II reading resumes after reload');
 await page.evaluate(id=>{
  show('home');esRead(id);const lesson=ES_LESSONS.find(l=>l.id===id);
  while(!esLearned(id)){const s=lesson.sections[esState().lessons[id]?.step||0],d=document.querySelector('#es-journal');d.querySelector(`input[value="${s.correct}"]`).checked=true;d.querySelector('form').requestSubmit()}
  document.querySelector('#es-journal').close();
 },study.id);
 assert(await page.evaluate(id=>esLearned(id)&&!esLearned(HQ_VOLUME2[1].id),study.id));
 console.log('PASS: Volume II wrong-answer gate, saved partial reading, resumed chapter-specific unlock');

 const build=await page.evaluate(()=>{
  const check=(ok,m)=>{if(!ok)throw Error(m)},state=esState();
  state.site={x:-18,z:0,r:0};state.built={};state.verified={};
  for(const id of Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id)))state.lessons[id]={step:0,done:true};
  for(const k of Object.keys(ES_SHOP))state.inventory[k]=10000;
  const firstNew=ES_PARTS.find(p=>p.job===HQ_VOLUME2[0].id);G.player.body.position.copy(esWorld(firstNew.pos));
  check(!!esCanWork(firstNew),'Volume II construction must wait for Volume I prerequisites');
  esRenderWorld();
  Object.assign(hqState(),{water:0,power:0,hotWater:0,lightOn:false});
  check(!hqAction('v2_lighting','toggle'),'uncommissioned lighting cannot operate');
  hqSim(1,1,true);check(hqState().water===0&&hqState().power===0,'uncommissioned equipment produces no utilities');
  const stand=part=>{
   const q=esWorld(part.pos);
   // Sample legal ground positions around a part instead of placing the player inside another wall.
   for(const radius of [1.2,1.8,2.4,3.1])for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=q.x+Math.cos(a)*radius,z=q.z+Math.sin(a)*radius;
    G.player.body.position.set(x,0,z);
    if(overlaps(bodyBounds(x,0,z),G.solids))continue;
    if(!esCanWork(part))return true;
   }
   return false;
  };
  let missingChecked=false,remoteChecked=false,duplicateChecked=false,completed=0;
  const richRes=JSON.parse(JSON.stringify(S.res)),richInv=JSON.parse(JSON.stringify(state.inventory));
  for(let pass=0;pass<ES_PARTS.filter(p=>(HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job))).length*2;pass++){
   let changed=false;
   for(const id of Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id))){
    if(esComplete(id))continue;
    if(esInspect(id)){
     const d=document.querySelector('#es-journal'),form=d.querySelector('form');
     if(form){const answer=form.querySelector('input[value="0"]');if(answer)answer.checked=true;form.requestSubmit()}
     if(d.open)d.close();if(esComplete(id))changed=true;
    }
   }
   for(const part of ES_PARTS.filter(p=>(HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job)))){
    if(esState().built[part.id]||!stand(part))continue;
    if(HQ_VOLUME2.some(l=>l.id===part.job)){
     if(!remoteChecked){const old=G.player.body.position.clone();G.player.body.position.set(42,0,42);check(!esBuildPart(part),'remote work rejected');G.player.body.position.copy(old);remoteChecked=true}
     if(!missingChecked&&Object.keys(part.cost).length){const before=JSON.stringify(esState().built);S.res.tires=0;S.res.earth=0;for(const k of Object.keys(state.inventory))state.inventory[k]=0;check(!esBuildPart(part),'unfunded Volume II build rejected');check(JSON.stringify(esState().built)===before,'unfunded build preserves scene');S.res=JSON.parse(JSON.stringify(richRes));state.inventory=JSON.parse(JSON.stringify(richInv));missingChecked=true}
    }
    if(esBuildPart(part)){completed++;changed=true;if(!duplicateChecked&&HQ_VOLUME2.some(l=>l.id===part.job)){const inventory=JSON.stringify({res:S.res,inventory:esState().inventory});check(!esBuildPart(part),'duplicate assembly rejected');check(JSON.stringify({res:S.res,inventory:esState().inventory})===inventory,'duplicate spends nothing');duplicateChecked=true}}
   }
   if(!changed)break;
  }
  const stalled=ES_PARTS.filter(p=>(HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job))&&!esState().built[p.id]).map(p=>({id:p.id,reason:esCanWork(p)}));
  check(stalled.length===0,'Components inaccessible or progression stalled: '+JSON.stringify(stalled));
  check(Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id)).every(esComplete),'All selected projects must commission successfully');
  save();return {completed,parts:ES_PARTS.filter(p=>(HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job))).length,missingChecked,remoteChecked,duplicateChecked};
 });
 assert.equal(build.completed,build.parts);assert(build.missingChecked&&build.remoteChecked&&build.duplicateChecked);
 console.log('PASS: full Volume I + II collision-free assembly, prerequisites, inspections, resource/range/duplicate protection',build.parts);

 const physical=await page.evaluate(()=>{
  const check=(ok,m)=>{if(!ok)throw Error(m)},s=hqState(),origin=esWorld([-4.1,0,6.5]);
  G.player.body.position.copy(origin);G.player.vy=0;G.th=esState().site.r;G.keys.clear();
  let highest=0;G.keys.add('KeyW');for(let i=0;i<83;i++){movePlayer(.016);highest=Math.max(highest,G.player.body.position.y)}G.keys.clear();
  check(highest>2.5,'commissioned stair flights can be climbed with ordinary walking; highest '+highest);
  const centre=esWorld([1.55,1.5,-1]);
  const blockedAbove=()=>{const ray=new THREE.Ray(centre,new THREE.Vector3(0,1,0));return G.solids.some(b=>{const hit=ray.intersectBox(b,new THREE.Vector3());return hit&&hit.y>centre.y&&hit.y<6})};
  if(s.ventOpen)hqAction('v2_skylight','toggle');check(blockedAbove(),'closed skylight has a physical overhead collider');
  hqAction('v2_skylight','toggle');check(!blockedAbove(),'open skylight is a real clear opening through the roof');
  hqAction('v2_skylight','toggle');check(blockedAbove(),'closing restores glazing collision');
  const oldNow=Date.now;Date.now=()=>0;s.power=0;s.lightOn=true;esTick(.01);Date.now=oldNow;
  check(s.power===0&&G.hqLight?.intensity===0,'zero stored energy cannot illuminate the interior at night');
  return {highest};
 });
 console.log('PASS: ordinary stair ascent, real skylight opening/collision and powerless nighttime lamp',physical.highest.toFixed(2));

 // Utility tests are completed against the final implementation's deterministic API below.
 const systems=await page.evaluate(()=>{
  const check=(ok,m)=>{if(!ok)throw Error(m)},s=hqState();
  s.water=0;s.power=0;s.hotWater=0;s.lightOn=false;s.heatingOn=false;s.ventOpen=false;
  for(let i=0;i<120;i++)hqSim(1,1,true);
  check(hqState().water>0,'rain collection stores water');check(hqState().power>0,'sunlight stores electrical energy');
  const rich=JSON.parse(JSON.stringify(hqState()));
  const dark=()=>{Object.assign(hqState(),rich);hqState().lightOn=false;for(let i=0;i<10;i++)hqSim(1,0,false);return hqState().power};
  const noLight=dark();Object.assign(hqState(),rich);check(hqAction('v2_lighting','toggle'),'lighting control available');for(let i=0;i<10;i++)hqSim(1,0,false);const lit=hqState().power;
  check(lit<noLight,'lighting consumes stored power');
  Object.assign(hqState(),rich);const beforeVent=hqState().ventOpen;check(hqAction('v2_skylight','toggle'),'skylight control available');check(hqState().ventOpen!==beforeVent,'skylight toggle persists');
  const beforeHeat=hqState().heatingOn;check(hqAction('v2_fireplace','toggle'),'fireplace control available');check(hqState().heatingOn!==beforeHeat,'fireplace toggle changes heating');
  for(let i=0;i<120;i++)hqSim(1,1,true);check(hqState().hotWater>0,'working hot-water system heats water');
  hqState().water=20;hqState().hotWater=10;hqState().reuseWater=0;const beforeRecovery=hqState().recovered;
  check(hqAction('v2_bathroom','use'),'bathroom can use connected water systems');
  check(hqState().water===18&&hqState().hotWater===8&&Math.abs(hqState().reuseWater-2.4)<1e-8,'bathroom consumes 2 fresh and 2 hot units and returns 2.4 only to nonpotable storage');
  check(Math.abs(hqState().recovered-beforeRecovery-2.4)<1e-8,'recovered-water counter reflects bathroom return');
  esState().verified.v2_waste=false;hqState().water=20;hqState().hotWater=10;hqState().reuseWater=0;const noRecovery=hqState().recovered;
  check(hqAction('v2_bathroom','use'),'bathroom operation remains bounded without treatment return');
  check(hqState().water===18&&hqState().hotWater===8&&hqState().reuseWater===0&&hqState().recovered===noRecovery,'no wastewater recovery without commissioned treatment');
  esState().verified.v2_waste=true;
  // Heating transfers water between two stores; it must not create fresh water.
  Object.assign(hqState(),{water:20,reuseWater:0,hotWater:10,crop:100,power:20,lightOn:false});
  hqSim(1,0,false);check(Math.abs(hqState().water+hqState().hotWater-29.98)<1e-8&&Math.abs(hqState().reuseWater-.012)<1e-8,'dry household draw leaves fresh storage; 60% recovery is nonpotable; heating conserves water');
  esState().verified.v2_waste=false;Object.assign(hqState(),{water:20,reuseWater:0,hotWater:10,crop:100,power:20});
  hqSim(1,0,false);check(Math.abs(hqState().water+hqState().hotWater-29.98)<1e-8,'without wastewater treatment the full household draw leaves storage');
  esState().verified.v2_waste=true;Object.assign(hqState(),{water:20,reuseWater:0,hotWater:10,crop:100,power:20});
  hqSim(1,1,true);check(Math.abs(hqState().water+hqState().hotWater-32.48)<1e-8&&Math.abs(hqState().reuseWater-.012)<1e-8,'landscaped rain adds 2.5 water; household recovery remains separate nonpotable water');
  Object.assign(hqState(),{water:0,reuseWater:0,hotWater:0,crop:100,power:20});const dryUsed=hqState().usedWater,dryRecovered=hqState().recovered;
  hqSim(1,0,false);check(hqState().water===0&&hqState().reuseWater===0&&hqState().usedWater===dryUsed&&hqState().recovered===dryRecovered,'empty tanks cannot produce phantom household use or recovery');
  Object.assign(hqState(),{water:0,reuseWater:2,hotWater:0,crop:0,power:20});hqSim(1,1,false);
  check(hqState().water===0&&Math.abs(hqState().reuseWater-1.96)<1e-8&&hqState().crop>0,'plants use nonpotable irrigation water without filling fresh-water storage');
  for(const [id,action]of [['v2_joinery','furnish'],['v2_landscape','tend'],['v2_vault','visit']])check(hqAction(id,action),id+' has a working project action');
  for(const value of Object.values(hqState()))if(typeof value==='number')check(Number.isFinite(value)&&value>=0,'finite nonnegative system state');
  save();return JSON.parse(JSON.stringify(hqState()));
 });
 console.log('PASS: sunlight, stored power, lighting load, rainwater, hot water and project controls');
 await page.evaluate(()=>{esOpen('systems');hqState().power=0;hqState().water=0;hqState().hotWater=0;hqState().crop=100;const now=Date.now;Date.now=()=>14400000;esTick(1);Date.now=now;hqRefreshStatus()});
 const live=await page.locator('#hq-system-values').innerText();
 assert(await page.evaluate(()=>hqState().power>0),'Systems page keeps the utility simulation running');
 assert(/energy/.test(live)&&!/\b0\.0\b[^\n]*energy/.test(live),'Systems page displays live energy change');
 const beforeToggle=await page.evaluate(()=>hqState().lightOn);
 await page.locator('[data-hq-action="v2_lighting:toggle"]').click();
 assert.equal(await page.evaluate(()=>hqState().lightOn),!beforeToggle,'real Systems lighting button updates stored control');
 assert.equal(await page.locator('[data-hq-action="v2_lighting:toggle"]').innerText(),beforeToggle?'Turn lights on':'Turn lights off','real Systems button label follows control state');
 await page.screenshot({path:path.join(output,'volume2-systems-check.png')});
 await page.evaluate(()=>{document.querySelector('#es-journal').close();save()});
 console.log('PASS: open Systems panel continues simulation and refreshes displayed balances');
 await page.reload();
 const persisted=await page.evaluate(()=>{show('home');return {parts:Object.keys(esState().built).length,expected:ES_PARTS.filter(p=>(HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job))).length,complete:Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id)).every(esComplete),systems:JSON.parse(JSON.stringify(hqState())),task:S.tasks.some(t=>t.id==='v2-legacy'),legacy:S.walls.length>0&&S.lessons.wall===1}});
 assert.equal(persisted.parts,persisted.expected);assert(persisted.complete&&persisted.task&&persisted.legacy);assert.equal(persisted.systems.ventOpen,systems.ventOpen);
 console.log('PASS: completed projects, system settings and legacy data survive reload');
 await page.evaluate(()=>{window.__v2Now=Date.now;Date.now=()=>14400000;G.player.body.position.set(8,0,23);G.th=.1;G.ph=.6;G.d=15;followPlayer();frame()});
 await page.screenshot({path:path.join(output,'volume2-utility-campus.png')});
 await page.evaluate(()=>{
  if(!hqState().ventOpen)hqAction('v2_skylight','toggle');
  window.__v2Follow=followPlayer;followPlayer=()=>{G.cam.position.copy(esWorld([0,1.6,1.7]));G.cam.lookAt(esWorld([1.55,3.5,-1]));G.cam.updateMatrixWorld();G.player.body.visible=false};followPlayer();frame();
 });
 await page.screenshot({path:path.join(output,'volume2-skylight-interior.png')});
 await page.evaluate(()=>{followPlayer=window.__v2Follow;Date.now=window.__v2Now;delete window.__v2Follow;delete window.__v2Now;G.player.body.visible=true});
 await page.evaluate(()=>{esOpen();});await page.screenshot({path:path.join(output,'volume2-journal-check.png')});
 await page.evaluate(()=>document.querySelector('#es-journal').close());
 const v1=await page.evaluate(()=>{
  const old=JSON.parse(JSON.stringify(S));
  for(const key of ['lessons','built','verified'])for(const id of Object.keys(old.earthshipV1[key]))if(id.startsWith('v2_'))delete old.earthshipV1[key][id];
  delete old.earthshipV1.systems;show('prog');return old;
 });
 page.once('dialog',d=>d.accept(JSON.stringify(v1)));await page.locator('#im').click();
 const migrated=await page.evaluate(()=>{
  show('home');return {parts:Object.keys(esState().built).length,v1:HQ_V1_IDS.every(esComplete),v2:HQ_VOLUME2.some(l=>esComplete(l.id)),water:hqState().water,reuseWater:hqState().reuseWater,power:hqState().power,hotWater:hqState().hotWater,site:!!esState().site,task:S.tasks.some(t=>t.id==='v2-legacy'),solarReady:esReady('v2_solar'),lightingReady:esReady('v2_lighting'),v1Meshes:G.es.children.filter(c=>c.userData.part&&HQ_V1_IDS.includes(c.userData.part.job)).length,newBuiltMeshes:G.es.children.filter(c=>c.userData.part?.volume===2&&esState().built[c.userData.part.id]).length};
 });
 assert(migrated.parts===55&&migrated.v1&&!migrated.v2&&migrated.site&&migrated.task&&migrated.solarReady&&!migrated.lightingReady);
 assert(migrated.water===0&&migrated.reuseWater===0&&migrated.power===0&&migrated.hotWater===0&&migrated.v1Meshes===55&&migrated.newBuiltMeshes===0);
 console.log('PASS: real Volume I-only backup import preserves all 55 components and opens fresh Volume II systems');
 const old=await page.evaluate(()=>{const old=JSON.parse(JSON.stringify(S));delete old.earthshipV1;show('prog');return old});
 page.once('dialog',d=>d.accept(JSON.stringify(old)));await page.locator('#im').click();
 const imported=await page.evaluate(()=>{show('home');return {parts:Object.keys(esState().built).length,site:esState().site,water:hqState().water,power:hqState().power,solids:G.esSolids.size,legacy:S.tasks.some(t=>t.id==='v2-legacy')}});
 assert(imported.parts===0&&!imported.site&&imported.water===0&&imported.power===0&&imported.solids===0&&imported.legacy);
 assert.deepEqual(errors,[]);console.log('PASS: old-backup import clears extended systems and scene; no uncaught browser errors');
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close()});
