// Opens the real page in Chrome, hovers every tile and opens every term page.
// Also tells you which changed terms nobody has watched yet, see docs/animation.md.
// PLAYWRIGHT=/path/to/playwright-core node tools/check.js
const {chromium}=require(process.env.PLAYWRIGHT||'playwright-core'),{pathToFileURL}=require('url'),path=require('path')
const {unwatched}=require('./watched.js')
const url=pathToFileURL(path.join(__dirname,'../index.html')).href,problems=[]
async function part(browser,width,n,of){
 const page=await browser.newPage({viewport:{width,height:900}})
 page.on('pageerror',e=>problems.push(width+': '+e.message))
 await page.goto(url)
 const tiles=page.locator('.tile:has(canvas)'),count=await tiles.count()
 if(width>800)for(let i=n;i<count;i+=of){
  const tile=tiles.nth(i),picture=()=>tile.locator('canvas').evaluate(c=>c.toDataURL())
  await tile.scrollIntoViewIfNeeded();await page.mouse.move(1,1);const still=await picture(),box=await tile.boundingBox()
  await page.mouse.move(box.x+80,box.y+60);await page.waitForTimeout(400)
  if(still===await picture())problems.push('Hover does nothing: '+await tile.locator('.open').textContent())
 }
 const ids=await page.evaluate(()=>list.flatMap((e,i)=>e.words?[i]:[]))
 for(const i of ids.filter((_,k)=>k%of===n))problems.push(...await page.evaluate(([i,width])=>{
  openTerm(i);stop();const bad=[],name=list[i].name+' at '+width+': '
  if(!animated(i))return bad
  for(time=0;time<loopOf(i);time+=100){draw();if(!id('cue').textContent)bad.push(name+'no sentence at '+time)}
  if(document.documentElement.scrollWidth>innerWidth)bad.push(name+'too wide')
  return bad
 },[i,width]))
 await page.close();return {width,tiles:count,pages:ids.length}
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 const parts=await Promise.all([...[0,1,2,3].map(n=>part(browser,1600,n,4)),part(browser,390,0,1)])
 await browser.close();problems.push(...unwatched());console.log(parts[0].tiles,'tiles,',parts[0].pages,'pages with words,',problems.length,'problems');problems.forEach(p=>console.log(p))
 process.exitCode=problems.length?1:0
})()
