/* Browser regressions for the selected Self-Sufficient Backyard curriculum. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.LIFEHQ_PLAYWRIGHT||'playwright');
const prepareSources=require('./source-fixture.cjs');
const root=path.resolve(__dirname,'..'),output=path.join(root,'.test-output');fs.mkdirSync(output,{recursive:true});
const threeFile=process.env.LIFEHQ_THREE_FILE||require.resolve('three/build/three.min.js');
let browser;
(async()=>{
 browser=await chromium.launch({executablePath:process.env.LIFEHQ_TEST_BROWSER||undefined,headless:true,timeout:20000,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:threeFile,contentType:'text/javascript'}));
 await page.route('https://docs.google.com/**',r=>r.abort());
 await page.goto(pathToFileURL(path.resolve(root,process.env.LIFEHQ_TEST_PAGE||'index.html')).href);
 await page.waitForFunction(()=>typeof HQ_BACKYARD!=='undefined'&&typeof byState==='function'&&typeof bySim==='function');
 await prepareSources(page);
 const manifest=await page.evaluate(()=>{
  show('home');
  const ids=HQ_BACKYARD.map(l=>l.id),all=new Set(Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id)||HQ_BACKYARD.some(l=>l.id===id))),visiting=new Set(),visited=new Set();
  const visit=id=>{if(visiting.has(id))throw Error('Dependency cycle at '+id);if(visited.has(id))return;visiting.add(id);for(const dep of ES_JOBS[id].requires){if(!all.has(dep))throw Error('Missing prerequisite '+dep);visit(dep)}visiting.delete(id);visited.add(id)};
  for(const id of all)visit(id);
  if(ids.length!==new Set(ids).size)throw Error('Duplicate Backyard chapter IDs');
  for(const l of HQ_BACKYARD){if(!ES_JOBS[l.id]||l.sections.length!==3)throw Error('Missing project or reading '+l.id);for(const s of l.sections)if(!s.text||!s.question||s.answers.length!==3||!s.answers[s.correct])throw Error('Invalid learning section '+l.id)}
  S.tasks.push({id:'by-legacy',t:'Keep existing habits and tasks',col:'Inbox',done:false});S.lessons.wall=1;S.walls.push({x:0,z:0,r:0});S.res={...S.res,tires:10000,earth:10000,food:100};save();
  return {context:!!G.R.getContext(),chapters:ids.length,parts:ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job)||HQ_BACKYARD.some(l=>l.id===p.job)).length,newParts:ES_PARTS.filter(p=>ids.includes(p.job)).length,lessons:ES_LESSONS.filter(l=>HQ_V1_IDS.includes(l.id)||HQ_VOLUME2.some(v=>v.id===l.id)||HQ_BACKYARD.some(v=>v.id===l.id)).length};
 });
 assert(manifest.context);assert.equal(manifest.chapters,11);assert.equal(manifest.newParts,33);assert.equal(manifest.parts,124);assert.equal(manifest.lessons,30);
 console.log('PASS: 11 Backyard selections including aquaponics, 33 components and acyclic prerequisites');
 const study=await page.evaluate(()=>{
  const l=HQ_BACKYARD[0],id=l.id;esRead(id);const d=document.querySelector('#es-journal');
  d.querySelector(`input[value="${(l.sections[0].correct+1)%3}"]`).checked=true;d.querySelector('form').requestSubmit();
  const blocked=!esLearned(id)&&!!d.querySelector('.es-feedback').textContent;
  d.querySelector(`input[value="${l.sections[0].correct}"]`).checked=true;d.querySelector('form').requestSubmit();d.close();return {id,blocked,step:esState().lessons[id].step};
 });
 assert(study.blocked);assert.equal(study.step,1);await page.reload();
 assert.equal(await page.evaluate(id=>esState().lessons[id].step,study.id),1);
 await page.evaluate(id=>{show('home');esRead(id);const l=HQ_BACKYARD.find(l=>l.id===id);while(!esLearned(id)){const s=l.sections[esState().lessons[id]?.step||0],d=document.querySelector('#es-journal');d.querySelector(`input[value="${s.correct}"]`).checked=true;d.querySelector('form').requestSubmit()}document.querySelector('#es-journal').close()},study.id);
 assert(await page.evaluate(id=>esLearned(id)&&!esLearned(HQ_BACKYARD[1].id),study.id));
 console.log('PASS: wrong-answer gate, saved partial reading and chapter-specific unlock');
 const assembled=await page.evaluate(()=>{
  const check=(ok,m)=>{if(!ok)throw Error(m)},s=esState();s.site={x:-18,z:0,r:0};s.built={};s.verified={};
  for(const id of Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id)||HQ_BACKYARD.some(l=>l.id===id)))s.lessons[id]={step:0,done:true};for(const k of Object.keys(ES_SHOP))s.inventory[k]=10000;
  esRenderWorld();const first=ES_PARTS.find(p=>p.job===HQ_BACKYARD[0].id);G.player.body.position.copy(esWorld(first.pos));check(!!esCanWork(first),'Backyard requires earlier construction');
  const stand=part=>{const q=esWorld(part.pos);for(const radius of [1.2,1.8,2.4,3.1])for(let i=0;i<16;i++){const a=i*Math.PI/8,x=q.x+Math.cos(a)*radius,z=q.z+Math.sin(a)*radius;if(Math.abs(x)>43||Math.abs(z)>43)continue;G.player.body.position.set(x,0,z);if(overlaps(bodyBounds(x,0,z),G.solids))continue;if(!esCanWork(part))return true}return false};
  const richRes=JSON.parse(JSON.stringify(S.res)),richInv=JSON.parse(JSON.stringify(s.inventory));let completed=0,missing=false,remote=false,duplicate=false;
  for(let pass=0;pass<ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job)||HQ_BACKYARD.some(l=>l.id===p.job)).length*2;pass++){
   let changed=false;
   for(const id of Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id)||HQ_BACKYARD.some(l=>l.id===id))){if(esComplete(id))continue;if(esInspect(id)){const d=document.querySelector('#es-journal'),form=d.querySelector('form');if(form){const input=form.querySelector('input[value="0"]');if(input)input.checked=true;form.requestSubmit()}if(d.open)d.close();if(esComplete(id))changed=true}}
   for(const part of ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job)||HQ_BACKYARD.some(l=>l.id===p.job))){if(s.built[part.id]||!stand(part))continue;if(HQ_BACKYARD.some(l=>l.id===part.job)){
     if(!remote){const p=G.player.body.position.clone();G.player.body.position.set(43,0,-43);check(!esBuildPart(part),'distant work rejected');G.player.body.position.copy(p);remote=true}
     if(!missing&&Object.keys(part.cost).length){const before=JSON.stringify(s.built);S.res.tires=0;S.res.earth=0;for(const k of Object.keys(s.inventory))s.inventory[k]=0;check(!esBuildPart(part),'unfunded work rejected');check(JSON.stringify(s.built)===before,'unfunded work preserves scene');S.res=JSON.parse(JSON.stringify(richRes));s.inventory=JSON.parse(JSON.stringify(richInv));missing=true}
    }
    if(esBuildPart(part)){completed++;changed=true;if(!duplicate&&HQ_BACKYARD.some(l=>l.id===part.job)){const before=JSON.stringify({res:S.res,inv:s.inventory});check(!esBuildPart(part),'duplicate assembly rejected');check(JSON.stringify({res:S.res,inv:s.inventory})===before,'duplicate spends nothing');duplicate=true}}
   }if(!changed)break;
  }
  const stalled=ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)||HQ_VOLUME2.some(l=>l.id===p.job)||HQ_BACKYARD.some(l=>l.id===p.job)).filter(p=>!s.built[p.id]).map(p=>({id:p.id,reason:esCanWork(p)}));check(stalled.length===0,'Inaccessible or stalled components: '+JSON.stringify(stalled));check(Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id)||HQ_BACKYARD.some(l=>l.id===id)).every(esComplete),'All projects must commission');save();return {completed,missing,remote,duplicate};
 });
 assert.equal(assembled.completed,124);assert(assembled.missing&&assembled.remote&&assembled.duplicate);
 console.log('PASS: 124-component full progression, physical access, inspections and spend protection');
 // System-specific assertions below are filled against the actual Backyard API.

 const production=await page.evaluate(()=>{
  const check=(ok,m)=>{if(!ok)throw Error(m)},s=byState(),h=hqState();S.res.earth=1000;S.res.food=100;h.water=100;h.power=100;h.reuseWater=10;h.crop=100;
  for(let i=0;i<120;i++)hqSim(1,1,true);check(h.power>50&&h.power<=100&&h.water<=100,'Backyard power/water expansion increases real capacities');
  check(byPlanCheck({kitchen:0,storage:2,work:6}),'valid plan approved');check(!byPlanCheck({kitchen:1,storage:2,work:6}),'blocked passage rejected');
  const beforePlant=S.res.earth;check(byAction('by_garden','plant'),'plant garden');check(S.res.earth===beforePlant-1,'starter seeds cost earth');
  const dark=s.garden;bySim(5,0);check(s.garden===dark,'garden needs daylight');h.water=0;h.reuseWater=0;bySim(5,1);check(s.garden===dark,'garden needs actual water');
  h.water=100;h.reuseWater=2;const fresh=h.water;bySim(1,1);check(h.water===fresh&&h.reuseWater<2,'garden uses irrigation reuse before fresh');
  for(let i=0;i<260;i++)bySim(1,1);check(s.garden===100,'supported garden matures');const food=S.res.food;check(byAction('by_garden','harvest')&&S.res.food===food+5,'mature garden yields food');check(!byAction('by_garden','harvest'),'no duplicate harvest');
  check(byAction('by_seeds','save')&&s.seeds===3,'save seeds from eligible harvest');check(!byAction('by_seeds','save'),'no duplicate seed claim');const earth=S.res.earth;check(byAction('by_garden','plant')&&s.seeds===2&&S.res.earth===earth,'saved seed funds next planting');
  h.power=100;const total=S.res.food+s.preserved;check(byAction('by_preserve','preserve')&&S.res.food+s.preserved===total&&h.power===98,'preservation conserves food and spends energy');check(byAction('by_preserve','open')&&S.res.food+s.preserved===total,'opening preserves accounting');
  h.water=100;h.reuseWater=0;s.scraps=2;check(byAction('by_compost','fill')&&s.scraps===0,'compost consumes scraps');check(!byAction('by_compost','fill'),'one active compost batch');byAction('by_compost','turn');for(let i=0;i<350;i++)bySim(1,1);check(byAction('by_compost','harvest')&&s.compost===2,'completed compost collected');check(!byAction('by_compost','harvest'),'compost cannot duplicate');check(byAction('by_compost','apply')&&s.compost===1,'compost application spends stock');check(!byAction('by_compost','apply'),'cannot repeatedly spend on active boost');
  check(byAction('by_orchard','plant'),'plant orchard');check(byAction('by_bees','stock'),'stock hive');check(!byAction('by_bees','stock'),'colony cannot duplicate');check(byAction('by_chickens','stock'),'stock flock');const eggs=s.chickens;h.water=100;s.feed=0;bySim(5,1);check(s.chickens===eggs,'poultry needs feed');byAction('by_chickens','feed');h.water=0;h.reuseWater=30;bySim(5,1);check(s.chickens===eggs,'poultry cannot drink irrigation reuse');h.water=100;for(let i=0;i<550;i++){h.water=100;bySim(1,1)}check(byAction('by_chickens','harvest'),'collect supported eggs');check(!byAction('by_chickens','harvest'),'no duplicate eggs');check(byAction('by_bees','harvest'),'collect forage-supported honey');check(byAction('by_orchard','harvest'),'collect watered fruit');
  h.water=100;h.power=100;check(!byAction('by_aquaponics','stock'),'fish cannot precede cycling');const water=h.water;check(byAction('by_aquaponics','fill')&&h.water===water-20&&s.fishWater===20,'fish water transferred conservatively');check(byAction('by_aquaponics','cycle'),'begin cycling');check(!byAction('by_aquaponics','cycle'),'cycling start not charged twice');
  for(let i=0;i<260;i++){h.power=100;bySim(1,1)}check(s.cycle===100,'powered wet system cycles');check(byAction('by_aquaponics','stock'),'fish stocked after cycling');byAction('by_aquaponics','feed');const fish=s.aquaponics;h.power=0;bySim(5,1);check(s.aquaponics===fish&&s.fishHealth<100,'pump loss pauses fish growth and affects health');
  for(let i=0;i<350;i++){h.power=100;h.water=100;bySim(1,1)}check(s.aquaponics===100,'fed powered aquaponics matures');const f=S.res.food;check(byAction('by_aquaponics','harvest')&&S.res.food===f+6,'aquaponics yields one batch');check(!byAction('by_aquaponics','harvest'),'no duplicate fish harvest');
  const saved=Storage.prototype.setItem,oldEarth=S.res.earth,oldFeed=s.feed;Storage.prototype.setItem=()=>{throw Error('full')};check(!byAction('by_chickens','feed'),'failed save rejected');Storage.prototype.setItem=saved;check(S.res.earth===oldEarth&&byState().feed===oldFeed,'failed purchase rolled back');check(byAction('by_chickens','feed'),'retry works after storage recovers');
  for(const value of Object.values(byState()))if(typeof value==='number')check(Number.isFinite(value)&&value>=0,'finite nonnegative state');save();return JSON.parse(JSON.stringify(byState()));
 });
 console.log('PASS: production inputs, seed loop, pantry conservation, compost, animal care, cycling, finite harvests and save rollback');
 await page.evaluate(()=>{esOpen('backyard');byState().gardenPlanted=false;byRefresh()});await page.locator('[data-by-action="by_garden:plant"]').click();assert(await page.evaluate(()=>byState().gardenPlanted),'real management button plants garden');await page.evaluate(()=>document.querySelector('#es-journal').close());
 await page.reload();
 const persisted=await page.evaluate(()=>{show('home');return {built:Object.keys(esState().built).length,complete:Object.keys(ES_JOBS).filter(id=>HQ_V1_IDS.includes(id)||HQ_VOLUME2.some(l=>l.id===id)||HQ_BACKYARD.some(l=>l.id===id)).every(esComplete),backyard:JSON.parse(JSON.stringify(byState())),task:S.tasks.some(t=>t.id==='by-legacy'),legacy:S.lessons.wall===1&&S.walls.length>0}});
 assert.equal(persisted.built,124);assert(persisted.complete&&persisted.task&&persisted.legacy);
 console.log('PASS: all projects and existing legacy data persist across reload');
 await page.evaluate(()=>{esOpen('backyard');document.querySelector('#es-journal').scrollTop=0});await page.screenshot({path:path.join(output,'backyard-dashboard-check.png')});
 await page.evaluate(()=>{document.querySelector('#es-journal').close();window.__byNow=Date.now;Date.now=()=>14400000;G.player.body.position.set(-5,0,-14);G.th=0;G.ph=.65;G.d=22;followPlayer();frame()});
 await page.screenshot({path:path.join(output,'backyard-world-check.png')});
 await page.evaluate(()=>{Date.now=window.__byNow;delete window.__byNow;const q=esWorld(esParts('by_chickens')[1].pos);G.player.body.position.set(q.x+2.5,0,q.z);esTarget=null;esHold=false;});
 await page.locator('#cv').focus();await page.keyboard.press('e');assert(await page.locator('#es-journal').evaluate(d=>d.open),'E near completed farm opens management');await page.evaluate(()=>document.querySelector('#es-journal').close());
 const previous=await page.evaluate(()=>{const old=JSON.parse(JSON.stringify(S));for(const key of ['lessons','built','verified'])for(const id of Object.keys(old.earthshipV1[key]))if(id.startsWith('by_'))delete old.earthshipV1[key][id];delete old.earthshipV1.backyard;show('prog');return old});
 page.once('dialog',d=>d.accept(JSON.stringify(previous)));await page.locator('#im').click();
 const migrated=await page.evaluate(()=>{show('home');return {built:Object.keys(esState().built).length,v1:HQ_V1_IDS.every(esComplete),v2:HQ_VOLUME2.every(l=>esComplete(l.id)),newComplete:HQ_BACKYARD.some(l=>esComplete(l.id)),state:byState(),task:S.tasks.some(t=>t.id==='by-legacy')}});
 assert.equal(migrated.built,91);assert(migrated.v1&&migrated.v2&&!migrated.newComplete&&migrated.task);
 console.log('PASS: real Volume I+II-only backup import preserves all 91 components');
 const old=await page.evaluate(()=>{const old=JSON.parse(JSON.stringify(S));delete old.earthshipV1;show('prog');return old});
 page.once('dialog',d=>d.accept(JSON.stringify(old)));await page.locator('#im').click();
 const imported=await page.evaluate(()=>{show('home');return {parts:Object.keys(esState().built).length,site:esState().site,solids:G.esSolids.size,task:S.tasks.some(t=>t.id==='by-legacy')}});
 assert(imported.parts===0&&!imported.site&&imported.solids===0&&imported.task);assert.deepEqual(errors,[]);
 console.log('PASS: legacy import clears new scene and no uncaught browser errors');
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close()});
