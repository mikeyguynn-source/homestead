const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require(process.env.LIFEHQ_PLAYWRIGHT || 'playwright');
const prepareSources=require('./source-fixture.cjs');
const root = path.resolve(__dirname, '..');
const output = path.join(root,'.test-output');fs.mkdirSync(output,{recursive:true});
const threeFile=process.env.LIFEHQ_THREE_FILE || require.resolve('three/build/three.min.js');
let browser;
(async()=>{
  browser = await chromium.launch({executablePath:process.env.LIFEHQ_TEST_BROWSER || undefined,headless:true,timeout:20000,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',route=>route.fulfill({path:threeFile,contentType:'text/javascript'}));
  await page.route('https://docs.google.com/**',route=>route.abort());
  await page.goto(require('node:url').pathToFileURL(path.resolve(root,process.env.LIFEHQ_TEST_PAGE||'index.html')).href);
  await page.waitForFunction(()=>typeof esState==='function');
  await prepareSources(page);
  const initial=await page.evaluate(()=>{
    S.tasks.push({id:'es-legacy',t:'Legacy preservation',col:'Inbox',done:false});
    S.walls.push({x:0,z:0,r:0});S.lessons.wall=1;S.res={...S.res,tires:1000,earth:1000};save();
    show('home');
    return {context:!!G.R.getContext(),parts:ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)).length,lessons:ES_LESSONS.filter(l=>HQ_V1_IDS.includes(l.id)).length};
  });
  assert(initial.context,'WebGL context');assert.equal(initial.lessons,7,'selected Volume 1 chapters');assert(initial.parts>15,'component construction, not a single finished building');
  console.log('PASS: WebGL, seven lessons and staged components');

  await page.evaluate(()=>esRead('design'));
  const wrong=await page.evaluate(()=>{
    const lesson=ES_LESSONS.find(l=>l.id==='design'),d=document.querySelector('#es-journal');
    d.querySelector(`input[value="${(lesson.sections[0].correct+1)%lesson.sections[0].answers.length}"]`).checked=true;
    d.querySelector('form').requestSubmit();
    return {done:esLearned('design'),step:esState().lessons.design?.step||0,message:d.querySelector('.es-feedback').textContent};
  });
  assert(!wrong.done&&wrong.step===0&&wrong.message,'wrong answer blocks chapter');
  await page.evaluate(()=>{
    const lesson=ES_LESSONS.find(l=>l.id==='design'),d=document.querySelector('#es-journal');
    d.querySelector(`input[value="${lesson.sections[0].correct}"]`).checked=true;d.querySelector('form').requestSubmit();d.close();
  });
  await page.reload();
  assert.equal(await page.evaluate(()=>esState().lessons.design.step),1,'partial reading persists');
  await page.evaluate(()=>{show('home');esRead('design');});
  await page.evaluate(()=>{
    const lesson=ES_LESSONS.find(l=>l.id==='design');
    while(!esLearned('design')){
      const section=lesson.sections[esState().lessons.design?.step||0],d=document.querySelector('#es-journal');
      d.querySelector(`input[value="${section.correct}"]`).checked=true;d.querySelector('form').requestSubmit();
    }
    document.querySelector('#es-journal').close();
  });
  assert(await page.evaluate(()=>esLearned('design')&&!esLearned('structure')),'only completed chapter unlocked');
  console.log('PASS: wrong-answer gate, reading resumes after reload, chapter-specific unlock');

  // Engine contracts are exercised without changing the user’s real browser save.
  const engine=await page.evaluate(()=>{
    const check=(ok,message)=>{if(!ok)throw Error(message)};
    const state=esState();
    state.site=null;state.built={};state.verified={};
    G.player.body.position.set(-10,0,7);
    check(esPlaceBlueprint(),'Blueprint placement begins after design learning');
    check(!esCommitBlueprint({x:14,z:-3,r:0}),'Blueprint outside marked yard rejected');
    G.player.body.position.set(-18,0,0);
    check(!esCommitBlueprint({x:-18,z:0,r:0}),'Blueprint cannot enclose player');
    G.player.body.position.set(-10,0,7);
    check(esCommitBlueprint({x:-18,z:0,r:0}),'Clear footprint can be placed');
    for(const id of Object.keys(ES_JOBS).filter(id=>!ES_JOBS[id].book||ES_JOBS[id].book==='v1'))state.lessons[id]={step:99,done:true};
    state.inventory={timber:1000,glass:1000,hardware:1000,finish:1000};
    G.player.body.position.set(-18,0,5);
    esRenderWorld();
    const first=ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)).find(p=>!esCanWork(p));
    check(first,'At least one part can be worked after learning');
    const before=JSON.stringify(state.built);
    G.player.body.position.set(35,0,35);
    check(!!esCanWork(first),'distance prevents remote work');
    check(!esBuildPart(first),'remote build rejected');
    check(JSON.stringify(state.built)===before,'remote build preserves world');
    // Find a legal standing point near the selected work item.
    const stand=part=>{
      const s=esState().site;
      for(const [dx,dz] of [[0,2],[2,0],[0,-2],[-2,0],[1.5,1.5],[-1.5,-1.5],[0,3],[3,0],[0,-3],[-3,0],[-2,2],[2,-2],[-2,-2],[2,2]]){
        G.player.body.position.set(s.x+part.pos[0]+dx,0,s.z+part.pos[2]+dz);
        if(overlaps(bodyBounds(G.player.body.position.x,0,G.player.body.position.z),G.solids))continue;
        if(!esCanWork(part))return true;
      }
      return false;
    };
    check(stand(first),'reachable work location');
    const rich=JSON.parse(JSON.stringify({res:S.res,inv:state.inventory}));
    check(stand(first),'work location after restoring inventory');
    check(esBuildPart(first),'first funded build succeeds');
    const once=JSON.stringify({res:S.res,inv:state.inventory});
    check(!esBuildPart(first),'duplicate build rejected');
    check(JSON.stringify({res:S.res,inv:state.inventory})===once,'duplicate does not spend twice');
    let completed=1,stalled=[];
    for(let pass=0;pass<ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)).length;pass++){
      let changed=false;
      for(const id of Object.keys(ES_JOBS).filter(id=>!ES_JOBS[id].book||ES_JOBS[id].book==='v1')){
        if(!esComplete(id)&&esInspect(id)){
          const d=document.querySelector('#es-journal');
          d.querySelector('input[value="0"]').checked=true;
          d.querySelector('form').requestSubmit();
          d.close();
          changed=true;
        }
      }
      for(const part of ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job))){
        if(state.built[part.id])continue;
        if(stand(part)){
          if(Object.keys(part.cost).length&&!state.materialChecked){
            S.res.tires=0;S.res.earth=0;for(const key of Object.keys(state.inventory))state.inventory[key]=0;
            check(!!esCanWork(part),'missing materials prevents work');check(!esBuildPart(part),'unfunded build rejected');
            S.res=JSON.parse(JSON.stringify(rich.res));state.inventory=JSON.parse(JSON.stringify(rich.inv));state.materialChecked=true;
          }
          if(esBuildPart(part)){completed++;changed=true;}
        }
      }
      if(!changed)break;
    }
    stalled=ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)).filter(p=>!state.built[p.id]).map(p=>({id:p.id,reason:esCanWork(p)}));
    check(completed===ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)).length,'Every component reachable in prerequisite order: '+JSON.stringify(stalled));
    save();
    return {completed,remaining:stalled,resources:S.res,inventory:state.inventory};
  });
  console.log('PASS: distance, material checks, duplicate protection and full build sequence',engine.completed);
  await page.screenshot({path:path.join(output,'earthship-browser-check.png')});
  await page.reload();
  const persisted=await page.evaluate(()=>{
    show('home');return {built:Object.keys(esState().built).length,parts:ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)).length,task:S.tasks.some(t=>t.id==='es-legacy'),wall:S.walls.some(w=>w.x===0&&w.z===0),guide:S.lessons.wall};
  });
  assert.equal(persisted.built,persisted.parts,'construction persists');assert(persisted.task&&persisted.wall&&persisted.guide===1,'legacy save fields persist');
  console.log('PASS: reload keeps construction, tasks, original structures and old guide unlocks');
  await page.evaluate(()=>{
    const check=(ok,m)=>{if(!ok)throw Error(m)},old=Storage.prototype.setItem;
    scQuiz('design');const d=document.querySelector('#es-journal');
    const submit=()=>{d.querySelector('input[value="'+ES_LESSONS.find(l=>l.id==='design').sections[0].correct+'"]').checked=true;d.querySelector('form').requestSubmit()};
    const step=esState().lessons.design.step;Storage.prototype.setItem=()=>{throw Error('full')};submit();
    check(esState().lessons.design.step===step,'failed quiz save leaves progress unchanged');
    Storage.prototype.setItem=old;submit();check(esState().lessons.design.step===1,'retry quiz saves into current state');
    esState().verified.design=false;esInspect('design');d.querySelector('input[value="0"]').checked=true;
    Storage.prototype.setItem=()=>{throw Error('full')};d.querySelector('form').requestSubmit();
    check(!esState().verified.design,'failed inspection save leaves locked');Storage.prototype.setItem=old;
    d.querySelector('form').requestSubmit();check(esComplete('design'),'retry inspection saves into current state');d.close();
  });
  console.log('PASS: quiz and inspection retry correctly after failed storage');

  const interaction=await page.evaluate(()=>{
    const check=(ok,m)=>{if(!ok)throw Error(m)},s=esState(),door=ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)).find(p=>p.kind==='door'),q=esWorld(door.pos);
    G.player.body.position.set(q.x,0,q.z+1);s.doorOpen=false;esRenderWorld();
    G.th=0;G.keys.add('KeyW');for(let i=0;i<35;i++)movePlayer(.016);G.keys.clear();
    check(G.player.body.position.z>q.z,'closed entrance blocks walking');
    check(esToggleDoor()&&s.doorOpen,'door opens nearby');
    G.keys.add('KeyW');for(let i=0;i<35;i++)movePlayer(.016);G.keys.clear();
    check(G.player.body.position.z<q.z-.5,'open entrance gives access to interior');
    G.player.body.position.set(q.x,0,q.z);
    check(esToggleDoor()&&s.doorOpen,'door cannot close on player');
    G.player.body.position.set(q.x,0,q.z-1);
    check(esToggleDoor()&&!s.doorOpen,'door closes from interior');
    const old=Storage.prototype.setItem,before=JSON.stringify(s.inventory),earth=S.res.earth;
    Storage.prototype.setItem=function(){throw Error('simulated full storage')};
    const bought=esBuy('timber');Storage.prototype.setItem=old;
    check(!bought&&JSON.stringify(esState().inventory)===before&&S.res.earth===earth,'failed save rolls back purchase');
    // Restore a clean rotated worksite to exercise live input.
    esState().site={x:-18,z:0,r:Math.PI/2};esState().built={};esState().verified={};esRenderWorld();
    const part=ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job))[0],point=esWorld(part.pos);
    G.player.body.position.set(point.x,0,point.z+2);G.th=0;G.ph=.45;G.d=6;followPlayer();esTick(.01);
    return {part:part.id};
  });
  await page.locator('#cv').focus();
  await page.keyboard.down('e');await page.waitForTimeout(250);await page.keyboard.up('e');
  assert(!await page.evaluate(id=>!!esState().built[id],interaction.part),'short work canceled without construction');
  await page.keyboard.down('e');await page.waitForFunction(id=>!!esState().built[id],interaction.part,{timeout:10000});await page.keyboard.up('e');
  assert(await page.evaluate(id=>!!esState().built[id],interaction.part),'hold E completes rotated-site component');
  const aim=await page.evaluate(()=>{
    const part=ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)).find(p=>p.job==='design'&&!esState().built[p.id]),q=esWorld(part.pos);
    G.player.body.position.set(q.x,0,q.z+2);G.th=0;G.ph=.45;G.d=6;followPlayer();
    const v=q.clone().project(G.cam),r=document.querySelector('#cv').getBoundingClientRect();
    return {id:part.id,x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2};
  });
  await page.mouse.move(aim.x,aim.y);await page.mouse.down();await page.waitForFunction(id=>!!esState().built[id],aim.id,{timeout:10000});await page.mouse.up();
  assert(await page.evaluate(id=>!!esState().built[id],aim.id),'aimed left-button hold builds component');
  console.log('PASS: door inside/outside safety, failed-save rollback, rotated worksite, canceled and completed E holds, aimed pointer hold');
  await page.evaluate(()=>{
    const s=esState();s.site={x:-18,z:0,r:0};s.built={};s.verified={design:true,materials:true,structure:true};
    for(const p of ES_PARTS.filter(p=>HQ_V1_IDS.includes(p.job)))if(['design','materials','structure'].includes(p.job)||(p.job==='module'&&p.stage<=1))s.built[p.id]=true;
    esRenderWorld();esUpdatePanel();
    G.player.body.position.set(-16,0,6);G.th=.6;G.ph=.65;G.d=13;followPlayer();G.sun.intensity=1;G.amb.intensity=1;G.R.render(G.sc,G.cam);
  });
  await page.screenshot({path:path.join(output,'earthship-partial-build.png')});
  await page.evaluate(()=>esOpen());
  await page.screenshot({path:path.join(output,'earthship-chapter-journal.png')});
  await page.evaluate(()=>document.querySelector('#es-journal').close());
  const legacy=await page.evaluate(()=>{const old=JSON.parse(JSON.stringify(S));delete old.earthshipV1;show('prog');return old});
  page.once('dialog',d=>d.accept(JSON.stringify(legacy)));
  await page.locator('#im').click();
  const imported=await page.evaluate(()=>{
    show('home');return {site:esState().site,built:Object.keys(esState().built).length,solids:G.esSolids.size,meshes:G.es.children.length,task:S.tasks.some(t=>t.id==='es-legacy')};
  });
  assert(!imported.site&&imported.built===0&&imported.solids===0&&imported.meshes===0&&imported.task,'importing an older backup removes new-world meshes and collision without losing legacy data');
  console.log('PASS: importing old backup clears staged-world meshes and collision');
  assert.deepEqual(errors,[],'no uncaught browser errors');
  console.log('PASS: no uncaught browser errors');
})().catch(error=>{console.error(error.stack);process.exitCode=1}).finally(async()=>{await browser?.close();});
