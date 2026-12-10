/* Existing gameplay suites begin after original-page reading. The dedicated
 * sources suite covers installing and reading the actual source-page format. */
module.exports=async function prepareSources(page){
 await page.waitForFunction(()=>typeof scState==='function'&&typeof HQ_SOURCE_LIBRARY!=='undefined');
 await page.evaluate(()=>{
  const state=scState();
  for(const [id,chapter] of Object.entries(HQ_SOURCE_LIBRARY.chapters)){
   const book=HQ_SOURCE_LIBRARY.books[chapter.book];
   state.read[id]={fingerprint:book.fingerprint,pages:Object.fromEntries(chapter.pages.map(p=>[p,true])),current:chapter.start};
  }
  save();
 });
};
