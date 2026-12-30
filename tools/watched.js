// Has someone who didn't know the term watched it since it last changed? tools/watched.json holds what they said.
const crypto=require('crypto'),fs=require('fs'),path=require('path'),read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const load=()=>new Function(read('../terms.js')+'\n'+read('../scenes.js')+'\nreturn {words,scenes,changed,first:[timedScene,cameraScene,drawCoyote],signals}')()
// Changes when the animation or the words of this term change. It can't see changes in shapes that scenes share.
function fingerprint(name,{words,scenes,first,signals}=load()){
 // The first six terms have no scene of their own. They share these.
 const drawn=Object.entries(scenes[name]||first).map(String),keys=Object.entries(signals[name]||{}).map(String)
 return crypto.createHash('sha1').update(JSON.stringify([words[name],drawn,keys])).digest('hex').slice(0,10)
}
function unwatched(){
 const all=load(),seen=JSON.parse(read('watched.json'))
 // Terms that were watched before are checked too, in case someone forgot to list a change.
 return [...new Set([...Object.keys(all.changed),...Object.keys(seen)])].flatMap(name=>{
  if(!all.words[name])return ['Use the full name from terms.js: '+name]
  const w=seen[name]
  if(!w?.steps?.length||!w.told)return ['Nobody has watched it yet: '+name]
  return w.fingerprint===fingerprint(name,all)?[]:['Changed since someone watched it: '+name]
 })
}
module.exports={fingerprint,unwatched}
