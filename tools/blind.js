// Pictures of a term with its name and sentences left out, for someone who has not seen it before.
// PLAYWRIGHT=/path/to/playwright-core node tools/blind.js out-folder "DDGI" "Bloom"
// Per term it writes a picture, 12 moments of the real term page, and a text file with the words to read afterwards.
// It prints the fingerprint that tools/watched.json needs.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright-core'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs')
const {fingerprint}=require('./watched.js'),[out,...names]=process.argv.slice(2)
async function shoot(browser,start,n){
 const page=await browser.newPage({viewport:{width:1500,height:1000}})
 await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href)
 const term=await page.evaluate(start=>{
  const i=list.findIndex((e,i)=>animated(i)&&e.name.startsWith(start));if(i<0)return
  openTerm(i);stop()
  // The key press and the frame counter stay, because they are part of the picture.
  for(const c of document.querySelectorAll('figcaption'))c.style.visibility='hidden'
  const {is,why,seen,when}=list[i].words
  return {name:list[i].name,loop:loopOf(i),words:[is,why,seen.join('\n'),when].join('\n\n')}
 },start)
 if(!term){console.log('No animation starts with '+start);process.exitCode=1;return page.close()}
 const shots=[]
 for(let k=0;k<12;k++){
  await page.evaluate(ms=>{time=ms;draw()},(k+.5)*term.loop/12)
  const both=[]
  for(const f of await page.locator('figure').all())both.push((await f.screenshot()).toString('base64'))
  shots.push(both)
 }
 const cells=shots.map((both,k)=>`<div><b>${k+1}</b>${both.map((s,on)=>`<span>${on?'With':'Without'}<img src="data:image/png;base64,${s}"></span>`).join('')}</div>`).join('')
 await page.setContent(`<style>body{margin:8px;background:#000;color:#fff;font:14px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:12px}div{display:flex;gap:4px}span{flex:1}img{width:100%;display:block}</style>${cells}`)
 const file=path.join(out,'term-'+(n+1))
 await page.screenshot({path:file+'.png',fullPage:true});fs.writeFileSync(file+'.txt',term.words)
 console.log(file+'.png',term.name,fingerprint(term.name));await page.close()
}
(async()=>{
 fs.mkdirSync(out,{recursive:true})
 const browser=await chromium.launch({channel:'chrome'})
 try{for(let k=0;k<names.length;k+=4)await Promise.all(names.slice(k,k+4).map((name,j)=>shoot(browser,name,k+j)))}finally{await browser.close()}
})()
