/* Original-page reader, private source-pack import and save compatibility. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.LIFEHQ_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..'),output=path.join(root,'.test-output');fs.mkdirSync(output,{recursive:true});
const threeFile=process.env.LIFEHQ_THREE_FILE||require.resolve('three/build/three.min.js');
const pageFile=path.resolve(root,process.env.LIFEHQ_TEST_PAGE||'index.html');
let browser;

function crc32(data){let crc=0xffffffff;for(const byte of data){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return (crc^0xffffffff)>>>0}
function storedZip(entries){
 const local=[],central=[];let offset=0;
 for(const [name,content] of entries){const nameBytes=Buffer.from(name),data=Buffer.isBuffer(content)?content:Buffer.from(content),crc=crc32(data),head=Buffer.alloc(30),directory=Buffer.alloc(46);
  head.writeUInt32LE(0x04034b50,0);head.writeUInt16LE(20,4);head.writeUInt32LE(crc,14);head.writeUInt32LE(data.length,18);head.writeUInt32LE(data.length,22);head.writeUInt16LE(nameBytes.length,26);
  directory.writeUInt32LE(0x02014b50,0);directory.writeUInt16LE(20,4);directory.writeUInt16LE(20,6);directory.writeUInt32LE(crc,16);directory.writeUInt32LE(data.length,20);directory.writeUInt32LE(data.length,24);directory.writeUInt16LE(nameBytes.length,28);directory.writeUInt32LE(offset,42);
  local.push(head,nameBytes,data);central.push(directory,nameBytes);offset+=head.length+nameBytes.length+data.length;
 }
 const end=Buffer.alloc(22),directory=Buffer.concat(central);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...local,directory,end]);
}
async function setup(context,errors){const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.route('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',r=>r.fulfill({path:threeFile,contentType:'text/javascript'}));await page.route('https://docs.google.com/**',r=>r.abort());await page.route('https://lifehq.test/**',r=>new URL(r.request().url()).pathname==='/index.html'?r.fulfill({path:pageFile,contentType:'text/html'}):r.fulfill({status:404,body:'Not found'}));return page}
async function imageReady(page){await page.waitForFunction(()=>{const img=document.querySelector('#sc-page');return img&&img.complete&&img.naturalWidth>0});}
async function reachBottom(page){await imageReady(page);await page.locator('#sc-page-scroll').evaluate(el=>{el.scrollTop=el.scrollHeight;el.dispatchEvent(new Event('scroll'))});await page.waitForFunction(()=>!document.querySelector('#sc-ack')?.disabled);}
async function current(page,id){return page.evaluate(id=>JSON.parse(JSON.stringify(scState().read[id])),id)}

(async()=>{
 const url='https://lifehq.test/index.html';
 browser=await chromium.launch({executablePath:process.env.LIFEHQ_TEST_BROWSER||undefined,headless:true,timeout:20000,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errors=[],context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await setup(context,errors);await page.goto(url);await page.waitForFunction(()=>typeof scState==='function'&&typeof HQ_SOURCE_LIBRARY!=='undefined');
 const metadata=await page.evaluate(()=>{show('home');const {books,chapters}=HQ_SOURCE_LIBRARY;return {books,chapters,unread:Object.keys(chapters).every(id=>!scSourceDone(id)&&!esLearned(id))}});
 assert.equal(Object.keys(metadata.chapters).length,53);assert.equal(Object.keys(metadata.books).length,5);assert(metadata.unread);
 for(const [id,ch] of Object.entries(metadata.chapters)){assert(metadata.books[ch.book],id+' has a known book');assert.deepEqual(ch.pages,Array.from({length:ch.end-ch.start+1},(_,i)=>ch.start+i),id+' includes the entire inclusive chapter range')}
 const id='design',chapter=metadata.chapters[id],book=metadata.books[chapter.book];
 await page.evaluate(id=>esRead(id),id);await page.waitForFunction(()=>/import|not installed/i.test(document.querySelector('#sc-status')?.textContent||''));
 const missing=await page.locator('#es-journal').innerText();assert.match(missing,/install|import|add.*book|source pack/i,'a missing private source explains how to install it');assert.equal(await page.locator('#es-quiz').count(),0,'missing pages do not fall through to summaries');assert.equal(await page.evaluate(()=>esPlaceBlueprint()),false);
 await page.evaluate(id=>scQuiz(id),id);assert.equal(await page.locator('#es-quiz').count(),0,'summary entry cannot bypass unread original pages');
 await page.locator('#sc-summary').click();while(await page.locator('#sc-next-summary').count())await page.locator('#sc-next-summary').click();assert.equal(await page.evaluate(id=>scSourceDone(id)||esLearned(id),id),false,'reading every optional summary does not acknowledge original pages');
 console.log('PASS: 53 complete source locators, clear missing-book screen and original-reading gates');

 const webp=Buffer.from(await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=600;canvas.height=1200;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,600,1200);ctx.fillStyle='#111';ctx.font='30px sans-serif';ctx.fillText('Source reader regression fixture',35,65);ctx.font='20px sans-serif';for(let y=120;y<1150;y+=45)ctx.fillText('A complete original-page image is rendered here.',35,y);return canvas.toDataURL('image/webp').split(',')[1]}),'base64');
 const pages=book.availablePages,packManifest={format:'lifehq-source-pack',version:1,book:chapter.book,fingerprint:book.fingerprint,pages};
 const entries=[['library.json',JSON.stringify(packManifest)],...pages.map(p=>['books/'+chapter.book+'/p'+String(p).padStart(4,'0')+'.webp',webp])],pack=storedZip(entries);
 await page.evaluate(id=>scLibrary(id),id);await page.locator('#sc-pack-input').setInputFiles({name:'reader-regression.sourcepack',mimeType:'application/zip',buffer:pack});
 await page.waitForFunction(book=>new Promise((resolve,reject)=>{const req=indexedDB.open('lifehq.sources.v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,query=db.transaction('books').objectStore('books').get(book);query.onsuccess=()=>{db.close();resolve(!!query.result)};query.onerror=()=>{db.close();reject(query.error)}}}),chapter.book);
 await page.evaluate(id=>scRead(id),id);await imageReady(page);assert.match(await page.locator('#sc-page').getAttribute('src'),/^blob:/,'imported page comes from the private browser library');
 const overflow=await page.locator('#sc-page-scroll').evaluate(el=>{el.scrollTop=0;el.dispatchEvent(new Event('scroll'));return el.scrollHeight>el.clientHeight+2});assert(overflow,'portrait original pages require scrolling');assert(await page.locator('#sc-ack').isDisabled(),'a page cannot be acknowledged before its bottom is reached');assert.equal(await page.evaluate(id=>scSourceDone(id),id),false);assert.equal(await page.evaluate(({id,end})=>scSetPage(id,end),{id,end:chapter.end}),false,'unread original pages cannot be skipped');
 await reachBottom(page);const beforeFailure=await current(page,id);await page.evaluate(()=>{window.__sourceSetItem=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('source regression storage full')}});
 try{await page.locator('#sc-ack').click();assert.deepEqual(await current(page,id),beforeFailure,'failed progress save rolls back page acknowledgement and cursor')}finally{await page.evaluate(()=>{Storage.prototype.setItem=window.__sourceSetItem;delete window.__sourceSetItem})}
 await reachBottom(page);await page.locator('#sc-ack').click();await page.waitForFunction(({id,next})=>scState().read[id].current===next,{id,next:chapter.pages[1]});assert.equal((await current(page,id)).pages[chapter.start],true);assert.equal(await page.evaluate(id=>esLearned(id),id),false,'one page cannot unlock a chapter');
 await page.reload();await page.evaluate(id=>{show('home');esRead(id)},id);await imageReady(page);assert.equal((await current(page,id)).current,chapter.pages[1]);assert.equal((await current(page,id)).pages[chapter.start],true);assert.match(await page.locator('#sc-page').getAttribute('src'),/^blob:/,'source images persist in IndexedDB after reload');
 console.log('PASS: real ZIP import, visible page raster, scroll acknowledgement, failed-save rollback and resumed private images');

 for(const pdfPage of chapter.pages.slice(1)){await page.waitForFunction(({id,pdfPage})=>scState().read[id].current===pdfPage,{id,pdfPage});await reachBottom(page);await page.locator('#sc-ack').click()}
 await page.waitForSelector('#es-quiz');assert(await page.evaluate(id=>scSourceDone(id),id));assert.equal(await page.evaluate(id=>esLearned(id),id),false,'original reading retains the existing chapter checks');
 const wrong=await page.evaluate(id=>{const lesson=ES_LESSONS.find(l=>l.id===id),d=document.querySelector('#es-journal');d.querySelector('input[value="'+((lesson.sections[0].correct+1)%3)+'"]').checked=true;d.querySelector('#es-quiz').requestSubmit();return !esLearned(id)&&!!d.querySelector('.es-feedback').textContent},id);assert(wrong);
 await page.evaluate(id=>{const lesson=ES_LESSONS.find(l=>l.id===id);while(!esLearned(id)){const section=lesson.sections[esState().lessons[id]?.step||0],d=document.querySelector('#es-journal');d.querySelector('input[value="'+section.correct+'"]').checked=true;d.querySelector('#es-quiz').requestSubmit()}},id);
 assert(await page.evaluate(id=>esLearned(id),id));assert.equal(await page.evaluate(()=>esLearned('materials')),false);assert(await page.evaluate(()=>esPlaceBlueprint()));await page.evaluate(()=>esCancel());
 const backup=await page.evaluate(()=>{S.tasks.push({id:'source-legacy',t:'Preserve this task',col:'Inbox',done:false});save();return JSON.parse(localStorage.getItem(K))});assert(!JSON.stringify(backup).includes('data:image'));assert(!JSON.stringify(backup).includes('blob:'));assert.equal(backup.earthshipV1.sources.read[id].pages[chapter.end],true);
 await page.reload();assert(await page.evaluate(id=>esLearned(id)&&scSourceDone(id),id));
 console.log('PASS: every original page precedes the saved chapter checks; build unlock and metadata-only backup persist');

 const malformed=storedZip([['library.json',JSON.stringify({...packManifest,fingerprint:'wrong-source-edition'})],...pages.map(p=>['books/'+chapter.book+'/p'+String(p).padStart(4,'0')+'.webp',webp])]);
 const rejected=await page.evaluate(async data=>{const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));try{return {installed:await scImportPack(new File([bytes],'wrong-edition.sourcepack',{type:'application/zip'}))}}catch(error){return {installed:false,error:error.message}}},malformed.toString('base64'));assert.equal(rejected.installed,false,'a wrong source edition is rejected');assert.match(rejected.error,/edition|match/i);await page.evaluate(id=>scRead(id),id);await imageReady(page);assert(await page.evaluate(id=>scSourceDone(id),id),'a rejected pack preserves prior reading');
 const damagedId='materials';await page.evaluate(async id=>{const db=await scDb(),chapter=scChapter(id);await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').delete(scKey(chapter.book,chapter.start));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});scRead(id,{pages:true})},damagedId);
 await page.waitForFunction(()=>/import|not installed|private.*pack/i.test(document.querySelector('#sc-status')?.textContent||''));assert(await page.locator('#sc-ack').isDisabled(),'a missing stored image cannot be acknowledged');assert.match(await page.locator('#sc-status').innerText(),/import|pack/i,'a missing page gives an actionable message');assert.equal(await page.evaluate(id=>scSourceDone(id),damagedId),false);
 await page.evaluate(()=>scLibrary());await page.locator('#sc-pack-input').setInputFiles({name:'reader-regression.zip',mimeType:'application/zip',buffer:pack});await page.waitForFunction(()=>/installed on this device/.test(document.querySelector('#sc-library-status')?.textContent||''));await page.evaluate(id=>scRead(id,{pages:true}),damagedId);await imageReady(page);assert.equal(await page.evaluate(id=>scSourceDone(id),damagedId),false,'restoring source images does not mark them read');

 delete backup.earthshipV1.sources;const legacyContext=await browser.newContext({viewport:{width:1440,height:1000}});await legacyContext.addInitScript(seed=>localStorage.setItem('lifehq.v1',JSON.stringify(seed)),backup);const legacyPage=await setup(legacyContext,errors);await legacyPage.goto(url);await legacyPage.waitForFunction(()=>typeof scState==='function');
 const migrated=await legacyPage.evaluate(id=>{show('home');const state=scState();return {legacy:state.legacy[id],learned:esLearned(id),task:S.tasks.some(t=>t.id==='source-legacy'),canPlace:esPlaceBlueprint(),newUnread:!esLearned('materials')}},id);assert(migrated.legacy&&migrated.learned&&migrated.task&&migrated.canPlace&&migrated.newUnread);
 await legacyPage.evaluate(()=>{esCancel();esRead('design')});await legacyPage.locator('#sc-checks').click();assert.equal(await legacyPage.locator('#es-quiz').count(),1,'an old completed chapter remains reviewable without a source pack');await legacyContext.close();assert.deepEqual(errors,[]);
 await page.screenshot({path:path.join(output,'source-reader-check.png')});console.log('PASS: wrong-edition and missing-page errors preserve progress; legacy completed chapters remain unlocked without books; no uncaught browser errors');
})().catch(e=>{console.error(e.stack);process.exitCode=1}).finally(async()=>{await browser?.close()});
