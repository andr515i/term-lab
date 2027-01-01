// Everything that draws. The page sets ctx to a canvas, then calls a scene.
let ctx
// Where the fox's head is, so the page can put the key press on it.
let hero=[160,60]
const hitstopMs=65,landingTime=2600
const pressFrame=4,graceFrames=6
// Ghosts show what would have happened without the rule. A silent pass of the Without scene
// notes where each actor stands, then the With scene draws a ghost wherever the two differ.
let noted,ghosts,ghostColor
function actor(id,x,y,paint){
 if(noted){noted[id]={x,y,paint};return}
 const ghost=ghosts?.[id]
 if(ghost&&Math.hypot(ghost.x-x,ghost.y-y)>4){
  ctx.save();ctx.globalAlpha=.6;ghostColor='#e3ecff';ghost.paint();ghostColor=undefined;ctx.restore()
 }
 paint()
}
function positions(draw,on,ms){
 noted={}
 try{draw(on,ms);return noted}finally{noted=undefined}
}
const trails=new Map()
function trail(name,draw){
 if(!trails.has(name)){
  const points=[]
  for(let ms=0;ms<(scenes[name]?.loop||4800);ms+=80){
   const a=positions(draw,false,ms).fox,b=positions(draw,true,ms).fox
   if(a&&b&&Math.hypot(a.x-b.x,a.y-b.y)>4)points.push([ms,a.x-4,a.y-9])
  }
  trails.set(name,points)
 }
 return trails.get(name)
}
function drawWithGhost(name,draw,ms){
 const path=trail(name,draw)
 ghosts=positions(draw,false,ms)
 ghosts.path=path.filter(([at])=>at<ms)
 try{return draw(true,ms)}finally{ghosts=undefined}
}
function rect(x,y,w,h,color){
 if(noted)return
 ctx.fillStyle=ghostColor||color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function landscape(){
 if(noted)return
 const g=ctx.createLinearGradient(0,0,0,100)
 ;['#393179','#92539e','#ff968e','#ffcc92'].forEach((c,i)=>g.addColorStop(i/3,c));rect(0,0,400,150,g)
 for(let i=0;i<55;i++)rect(i*113%400,i*i*7%40,1,1,'#ffefe9aa')
 for(let y=-19;y<=19;y++){let r=Math.round(Math.sqrt(380-y*y));rect(252-r,38+y,2*r,1,'#ffebae')}
 for(let i=0;i<20;i++)rect(i*89%400,24+i*29%33,12+i%6*7,1+i%2,'#ffd7bc66')
 for(let j=0;j<3;j++){
 for(let x=0;x<400;x+=2){
 let y=63+17*j+11*Math.sin(x*.044+j)+6*Math.sin(x*.08)+3*Math.sin(x*.21)
 rect(x,y,2,150,['#955390','#613e80','#3a2a63'][j])
 if(j===2&&x%8===0)pine(x,y,5+x*13%19,'#3a2a63')
 }}
}
const fox=['...........o...o.','..........ooo.oo.','..........oooooo.','w........oooooko.','wwo....ooooooowwwk','.woooooooooowwww.','..roooooooooww...','....rroooooow....','......ko..ok.....','......k....k.....']
function drawFox(x,y,air,ms){
 if(!noted)for(const [,px,py] of ghosts?.path||[])rect(px,py,2,2,'#e3ecff99')
 actor('fox',x,y,()=>{if(!ghostColor)hero=[x-2,y-22];paintFox(x,y,air,ms)})
}
function paintFox(x,y,air,ms){
 const stride=air||Math.sin(ms/40)>0
 fox.forEach((row,j)=>[...row].forEach((a,i)=>{if(a!=='.')rect(x+(i-11)*2+(j>7&&stride?i<9?-3:3:0),y-20+j*2,2,2,{o:'#ff8737',r:'#c14324',w:'#fff4d6',k:'#221833'}[a])}))
}
function pine(x,y,h,c){rect(x,y-h,2,h,c);for(let k=1;k<4;k++)for(let r=0;r<h*.38;r++)rect(x-r*.55,y-h+k*h*.19+r,1+Math.floor(r*1.1),1,c)}
function ground(x,y,w){
 rect(x,y,w,150,'#211934')
 for(let n=0;n<w;n+=5){
  rect(x+n,y,5,7+n*17%11,'#4e3168')
  rect(x+n,y,5,3+n*13%5,'#ad5483')
  if(n%3===0)rect(x+n,y-3,1,3,'#ffad89')
 }
 rect(x,y,w,2,'#ffca91')
}
function flag(x,y){
 rect(x,y-33,2,33,'#fff6da')
 for(let k=0;k<16;k++)rect(x+2+k,y-33+Math.floor(k/3),1,12-Math.floor(k*.7),'#59ffd2')
}
function tag(x,y,label){
 const w=label.length*6+14
 rect(x-w/2,y,w,17,'#231735')
 ctx.fillStyle='#ffedab';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText(label,x,y+12)
}
const clamp=v=>Math.min(1,Math.max(0,v))
// The action slows through the press, then pauses briefly on the outcome.
function cameraScene(on,i,time){
 const t=time/4800,hit=Math.max(0,1-(time-1800)/850)
 const shake=i===3&&on&&time>=1800?hit*6:0
 ctx.save()
 if(i===3){ctx.translate(Math.round(Math.sin(time*.084)*shake)-8,Math.round(Math.cos(time*.062)*shake)-6)}
 landscape();pine(22,111,50,'#2b1d49');pine(286,111,65,'#2b1d49');ground(0,111,340)
 if(i===3){
  const y=111-82*Math.max(0,1-(time/1800)**2)
  rect(142,y-34,35,34,'#382541');rect(145,y-32,29,25,'#906685')
  drawFox(95,111,false,0)
  if(time>1800&&hit>0)for(let k=0;k<14;k++)rect(159+(k%2?1:-1)*(20+k*5*(1-hit)),107-k*9*hit*(1-hit),3,3,'#ffb16d')
 }else{
  const x=45+225*t
  drawFox(x,111,false,time)
  if(i===4&&on){
   const g=ctx.createRadialGradient(160,71,35,160,71,170)
   g.addColorStop(0,'#10082100');g.addColorStop(1,'#100821ef');rect(0,0,320,142,g)
  }
  if(i===5){
   rect(0,0,320,142,'#170e4366')
   const y=72+6*Math.sin(6.28*t)
   if(on){
    const glow=ctx.createRadialGradient(x+17,y,0,x+17,y,33)
    glow.addColorStop(0,'#ffefac');glow.addColorStop(.4,'#ffac4077');glow.addColorStop(1,'#ff802000')
    rect(0,0,320,142,glow)
   }
   rect(x+13,y-4,8,8,'#fffada')
  }
 }
 ctx.restore()
 return i===3?(shake?'Shaking':'Steady'):i===4?(on?'Dark edges':'Even exposure'):(on?'Light halo':'Sharp edges')
}
// The scrubber uses game frames. Slow down frames -3 through 9 and hold the final pose.
const firstFrame=-21,lastFrame=50
function frameTime(f){
 if(f< -3)return (f-firstFrame)*40
 if(f<10)return 720+(f+3)*160
 return 2800+(f-10)*40
}
const frameTimes=Array.from({length:lastFrame-firstFrame+1},(_,i)=>frameTime(i+firstFrame))
function gameFrame(ms){
 return firstFrame+frameTimes.findLastIndex(start=>ms>=start)
}
function drawCoyote(on,time){
 const f=gameFrame(time)
 const pressed=f>=pressFrame,jump=pressed&&on&&pressFrame<graceFrames
 const u=clamp((f-pressFrame)/34)
 const drop=n=>.175*Math.max(0,n)**2
 const x=Math.min(270,132+3*f)
 const y=94+(jump?drop(pressFrame)*(1-u)-202*u*(1-u):drop(f))
 const air=f>=0&&!(jump&&u===1)
 const status=f<0?'Running':!pressed?'Off the edge':jump?(u===1?'Gap cleared':'Jump accepted'):(y>162?'Fell short':'Jump ignored')
 ground(0,94,120);ground(215,94,105);flag(284,94)
 if(y<164){
  ctx.save();ctx.shadowColor='#321432';ctx.shadowOffsetY=1
  drawFox(x,y,air,x<270?f*16:0)
  ctx.restore()
 }else{
  // Keep the fall visible even after the fox leaves the canvas.
  for(let n=0;n<2;n++)for(let k=-5;k<=5;k++)rect(187+k,123+8*n-Math.abs(k),1,3,'#ffd2af')
 }
 return status
}
function timedScene(on,index,time,preview=false){
 if(index>=3)return cameraScene(on,index,time)
 landscape()
 const base=index===1?61:index===2?100:94
 pine(9,base,48,"#29204d");pine(30,base,31,"#29204d");pine(310,index===1?114:base,50,"#29204d")
 if(index===0)return drawCoyote(on,time)
 const pressed=time>=1800
 if(index===2){
  ground(0,100,320)
  const t=time<1200?(time-1200)*.35-60:(time-1800)/10
  const pause=on?hitstopMs:0
  const v=clamp((t-pause)/120),frozen=t>=0&&t<pause
  const x=136+Math.min(0,t)*.2-v*21,target=148+98*v*(2-v)
  actor('attacker',x,76,()=>{rect(x-12,76,24,24,'#ff892c');rect(x+4,81,4,5,'#351642')})
  actor('target',target,73,()=>{rect(target,73,27,27,'#7df6de');rect(target+5,79,4,5,'#351642')})
  if(t>=0&&t<12){
   for(let i=0;i<8;i++)for(let r=7;r<17;r++)rect(148+r*Math.cos(i*.785),76+r*Math.sin(i*.785),2,2,'#fff3b1')
  }
  if(!preview&&(frozen||t>=0&&t<12))tag(148,35,frozen?'FROZEN':'HIT')
  return !pressed?'Approaching':frozen?`Frozen · ${hitstopMs} ms`:v===1?'Same distance':'Moving'
 }
 // Simulated milliseconds relative to landing.
 const t=time<1000?-160+(time-1000)*.4:time<landingTime?(time-landingTime)/10:(time-landingTime)*.4
 ground(0,61,65);ground(65,114,255)
 const x=Math.min(272,Math.max(28,160+t*.24))
 const u=clamp(t/410)
 const y=t<0?61+53*clamp(1+t/396)**2:114-(on?216*u*(1-u):0)
 const air=t<0?t> -396:on&&u<1
 const status=!pressed?'Dropping':!on?(t<0?'Input ignored':'Keeps running'):t<0?'Jump queued':u<1?'Jumps on landing':'Jump complete'
 if(pressed&&time<3050&&!preview)tag(154,32,t<0?'JUMP −80 ms':'LAND 0 ms')
 if(y<164){ctx.shadowColor="#321432";ctx.shadowOffsetY=1;drawFox(x,y,air,x<272?time:0);ctx.shadowOffsetY=0}
 return status
}

// More scenes. Each one draws the same moment with and without the rule.
// draw(on, time) paints and returns a short status. beat(time) is the sentence on the term page.
// time runs from 0 to 4800, or to loop when a scene needs longer, then starts over. still is the moment to show when nothing is moving.
// plainFirst makes a tile start without the rule and then switch it on.
const eyes=(x,y)=>rect(x,y,4,5,'#351642')
function dusk(...trees){landscape();for(const [x,y,h] of trees)pine(x,y,h,'#29204d')}
function dust(x,y,age){
 if(age<0||age>1)return
 for(let k=0;k<8;k++)rect(x+(k%2?1:-1)*(8+k*4*age),y-3-(k%4)*5*age,3,3,'#ffd2af')
}
// How fast the fox is going, above its head.
function meter(x,y,amount){rect(x-20,y-10,40,8,'#120d26');rect(x-18,y-8,36*amount,4,'#59ffd2')}
const dummy=(x,y)=>{rect(x,y-27,27,27,'#7df6de');eyes(x+5,y-21)}
// Shapes the newer scenes share.
function line(x1,y1,x2,y2,w,color){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))/1.5))
 for(let k=0;k<=n;k++)rect(x1+(x2-x1)*k/n-w/2,y1+(y2-y1)*k/n-w/2,w,w,color)
}
// A leg or arm of two equal bones. bend picks which way the knee points.
function limb(x1,y1,x2,y2,bone,bend,w,color){
 const dx=x2-x1,dy=y2-y1,far=Math.hypot(dx,dy)||1,d=Math.min(far,bone*2),out=bend*Math.sqrt(bone*bone-d*d/4)
 const kx=x1+dx/far*d/2+dy/far*out,ky=y1+dy/far*d/2-dx/far*out
 line(x1,y1,kx,ky,w,color);line(kx,ky,x1+dx/far*d,y1+dy/far*d,w,color)
}
function disc(x,y,r,color){for(let j=-r;j<=r;j++){const h=Math.round(Math.sqrt(r*r-j*j));rect(x-h,y+j,h*2+1,1,color)}}
function ring(x,y,r,color,size=2,gap=.18){for(let a=0;a<6.28;a+=gap)rect(x+r*Math.cos(a)-size/2,y+r*Math.sin(a)-size/2,size,size,color)}
function burst(x,y,age,color='#fff3b1',reach=26,n=10){
 if(age<0||age>=1)return
 const s=age<.6?4:2
 for(let k=0;k<n;k++){const a=k*6.283/n+.3,r=8+reach*(1-(1-age)**2);rect(x+r*Math.cos(a)-s/2,y+r*Math.sin(a)-s/2,s,s,color)}
}
function stars(x,y,ms){for(let k=0;k<3;k++){const a=ms/260+k*2.09;rect(x+17*Math.cos(a)-2,y+5*Math.sin(a)-2,4,4,'#fff3b1')}}
// A block with eyes. lean tips the top sideways.
function chunk(x,y,w,h,color,light,lean=0){
 for(let j=0;j<h;j+=2)rect(x-w/2+lean*(1-j/h),y-h+j,w,2,j<4?light:color)
 eyes(x+w*.08+lean*.75,y-h*.75);eyes(x+w*.3+lean*.75,y-h*.75)
}
function write(x,y,text,color,size=12){
 if(noted)return
 ctx.fillStyle=color;ctx.font=`bold ${size}px monospace`;ctx.textAlign='center';ctx.fillText(text,Math.round(x),Math.round(y))
}
// Where a walking foot is when the body has come this far: planted, then swinging to its next spot.
function step(travel,stride,swing){
 const k=Math.floor(travel/stride),u=clamp((travel/stride-k-1+swing)/swing)
 return {x:(k+.5+u*u*(3-2*u))*stride,lift:Math.sin(Math.PI*u)}
}
const smooth=u=>u*u*(3-2*u)
// 0 before from, 1 after to, and a soft start and stop in between.
const eased=(time,from,to)=>smooth(clamp((time-from)/(to-from)))
// The box the player would see, with the rest of the world dimmed.
function cameraBox(left,top,w,h){
 actor('camera',left,top,()=>{
  if(!ghostColor){const d='#120d2699';rect(0,0,left,142,d);rect(left+w,0,320,142,d);rect(left,0,w,top,d);rect(left,top+h,w,142,d)}
  const c='#59ffd2'
  for(const [px,sx] of [[left,1],[left+w,-1]])for(const [py,sy] of [[top,1],[top+h,-1]]){
   rect(sx>0?px:px-18,sy>0?py:py-3,18,3,c);rect(sx>0?px:px-3,sy>0?py:py-18,3,18,c)
  }
 })
}
// The controller's stick from above. dx and dy run from -1 to 1. dead is the part that gets ignored.
function stick(x,y,dx,dy,dead,live){
 disc(x,y,38,'#120d26');disc(x,y,35,'#372c66')
 if(dead){disc(x,y,Math.round(35*dead),'#1c5054');ring(x,y,35*dead,'#59ffd2')}
 rect(x-4,y,9,1,'#c9bfe6');rect(x,y-4,1,9,'#c9bfe6')
 line(x,y,x+dx*26,y+dy*26,4,'#120d26')
 disc(Math.round(x+dx*26),Math.round(y+dy*26),9,live?'#ffdf91':'#a79fbd');disc(Math.round(x+dx*26),Math.round(y+dy*26),5,live?'#fff6da':'#c9bfe6')
}
// A fox that can't move without twitching, and a camera that eases after it.
const jitter=ms=>[60+ms*.042+(ms%600<300?ms%600:600-ms%600)*.045,108-15*Math.abs(Math.sin(ms/210))]
const glide=(()=>{
 let a=[72,98],b=[72,98];const path=[]
 for(let ms=0;ms<=4800;ms+=10){const now=jitter(ms);a=a.map((v,k)=>v+(now[k]-v)*.03);b=b.map((v,k)=>v+(a[k]-v)*.03);path.push(b)}
 return path
})()
// One body, worked out once: points held together by sticks, falling down some stairs.
// Points: head, neck, hip, knees, elbows, hands, feet.
const stairs=x=>x<120?62:x<150?77:x<180?92:x<210?107:122
const standing=[[1,-41],[0,-32],[0,-18],[-3,-9],[3,-9],[-6,-25],[6,-25],[-8,-17],[8,-17],[-4,-2],[4,-2]]
const tumble=(()=>{
 const now=standing.map(([x,y])=>[102+x,62+y]),was=now.map(([x,y],i)=>[x-[2,2,1.5,1,1,1.8,1.8,1.5,1.5,.5,.5][i],y+[.7,.7,.8,.6,.6,.6,.6,.5,.5,.4,.4][i]])
 const sticks=[[0,1],[1,2],[2,3],[2,4],[3,9],[4,10],[1,5],[1,6],[5,7],[6,8]].map(([a,b])=>[a,b,Math.hypot(now[a][0]-now[b][0],now[a][1]-now[b][1])])
 const poses=[]
 for(let n=0;n<380;n++){
  poses.push(now.map(p=>[...p]))
  now.forEach((p,i)=>{const vx=(p[0]-was[i][0])*.996,vy=(p[1]-was[i][1])*.996;was[i]=[...p];p[0]+=vx;p[1]+=vy+.045})
  for(let k=0;k<12;k++){
   for(const [a,b,len] of sticks){
    const dx=now[b][0]-now[a][0],dy=now[b][1]-now[a][1],d=Math.hypot(dx,dy)||1,m=(d-len)/d/2
    now[a][0]+=dx*m;now[a][1]+=dy*m;now[b][0]-=dx*m;now[b][1]-=dy*m
   }
   now.forEach((p,i)=>{
    const pad=i===0?7:i<3?5:2,floor=stairs(p[0])-pad
    if(p[1]>floor){p[1]=floor;was[i][0]+=(p[0]-was[i][0])*.06}
   })
  }
 }
 return poses
})()
// Things you feel or hear are shown on the thing that makes them: the controller in your hands, or a speaker.
// buzz runs from 0 to 1. heavy lights the big motor in the left grip, otherwise the small one on the right.
function gamepad(x,y,buzz,ms,heavy){
 x+=Math.round(buzz*7*Math.sin(ms/13));y+=Math.round(buzz*3*Math.cos(ms/17))
 const body='#e6dcff',dark='#372c66'
 disc(x-29,y+13,15,body);disc(x+29,y+13,15,body);rect(x-38,y-16,77,30,body);rect(x-34,y-19,69,4,body)
 rect(x-34,y-24,18,5,'#a79fbd');rect(x+17,y-24,18,5,'#a79fbd')
 rect(x-31,y-7,13,5,dark);rect(x-27,y-11,5,13,dark)
 for(const [a,b] of [[25,-11],[25,-1],[20,-6],[30,-6]])rect(x+a-2,y+b-1,5,5,a===25?'#ff9a52':'#3fa892')
 disc(x-12,y+6,7,dark);disc(x+12,y+6,7,dark);disc(x-12,y+5,4,'#8577b8');disc(x+12,y+5,4,'#8577b8')
 if(buzz<.05)return
 const side=heavy?-1:1
 disc(x+side*31,y+16,Math.round(5+5*buzz),'#ff6b3d');disc(x+side*31,y+16,Math.round(2+3*buzz),'#fff3b1')
 for(const s of heavy?[-1,1]:[1])for(let k=0;k<1+Math.round(buzz*2);k++)for(let j=-3;j<=3;j++)rect(x+s*(53+k*8-Math.abs(j)),y+4+j*(4+k),3,4,'#ffdf91')
}
// Camera effects change the finished picture, so these paint into a spare canvas first and work on its pixels.
let spare
function picture(paint){
 const out=ctx
 spare??=Object.assign(document.createElement('canvas'),{width:320,height:142}).getContext('2d',{willReadFrequently:true})
 ctx=spare;ctx.save();ctx.clearRect(0,0,320,142)
 try{paint()}finally{ctx.restore();ctx=out}
 return spare
}
// change gets the old pixels and the new ones, both as red, green, blue, alpha in a row.
function develop(paint,change){
 if(noted)return
 const from=picture(paint).getImageData(0,0,320,142),to=new ImageData(320,142)
 change(from.data,to.data);ctx.putImageData(to,0,0)
}
function eachPixel(work){return (from,to)=>{for(let i=0;i<from.length;i+=4){work(from[i],from[i+1],from[i+2],to,i,(i/4)%320,Math.floor(i/1280));to[i+3]=255}}}
// Paint a layer out of focus. Zero is sharp. A backdrop gets no see-through rim.
function layer(blur,paint,backdrop){
 if(noted)return
 const {canvas}=picture(paint)
 ctx.save();if(blur){if(backdrop)ctx.drawImage(canvas,0,0);ctx.filter=`blur(${blur}px)`}
 ctx.drawImage(canvas,0,0);ctx.restore()
}
function corners(x,y,w,h){
 const c='#59ffd2'
 for(const [px,sx] of [[x,1],[x+w,-1]])for(const [py,sy] of [[y,1],[y+h,-1]]){rect(sx>0?px:px-9,sy>0?py:py-2,9,2,c);rect(sx>0?px:px-2,sy>0?py:py-9,2,9,c)}
}
function lantern(x,y,s){
 rect(x-s,y-s*9,s*2,s*9,'#120d26');rect(x-s*3,y-s*15,s*6,s*7,'#120d26');rect(x-s*2,y-s*14,s*4,s*5,'#ffdf5a');rect(x-s,y-s*13,s*2,s*3,'#fffbe0')
}
// Pictures worked out one square at a time. colorAt gets the middle of each square and gives back [red, green, blue], 0 to 255.
function squares(size,colorAt,top=0,bottom=142){
 if(noted)return
 for(let y=top;y<bottom;y+=size)for(let x=0;x<320;x+=size){const c=colorAt(x+size/2,y+size/2);if(c){ctx.fillStyle=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;ctx.fillRect(x,y,size,size)}}
}
// The same number from 0 to 1 every time for the same three whole numbers.
function chance(x,y,n=0){let h=Math.imul(x+y*571+n*7919,0x9e3779b1);h=Math.imul(h^h>>>15,0x85ebca6b);return ((h^h>>>13)>>>0)/4294967296}
const blend=(a,b,u)=>a.map((v,k)=>v+(b[k]-v)*u)
// Screen numbers to amounts of light, and back.
const toLight=v=>(v/255)**2.2,toScreen=v=>255*clamp(v)**(1/2.2)
// Paint something bigger. It goes onto its own canvas first, so no thin gaps show between the squares.
let zoomed
function scaled(x,y,size,paint){
 if(noted)return
 const out=ctx;zoomed??=Object.assign(document.createElement('canvas'),{width:500,height:260}).getContext('2d')
 ctx=zoomed;ctx.save();ctx.clearRect(0,0,500,260);ctx.translate(80,80)
 try{paint()}finally{ctx.restore();ctx=out}
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(zoomed.canvas,x-80*size,y-80*size,500*size,260*size);ctx.restore()
}
function polygon(x,y,r,sides,color,turn=0){
 if(noted)return
 ctx.fillStyle=color;ctx.beginPath();for(let k=0;k<sides;k++)ctx.lineTo(x+r*Math.cos(turn+k*2*Math.PI/sides),y+r*Math.sin(turn+k*2*Math.PI/sides));ctx.fill()
}
function town(shift=0){
 if(noted)return
 const g=ctx.createLinearGradient(0,0,0,110);g.addColorStop(0,'#0d0b26');g.addColorStop(1,'#43306f');rect(0,0,320,142,g)
 for(let k=0;k<14;k++){const w=22+k*7%15,h=28+k*37%46,x=k*31-shift-20;rect(x,112-h,w,h,k%2?'#1c1540':'#251b4e')}
}
// A room lit by one lamp.
function room(){
 rect(0,0,320,142,'#8a6a96');for(let x=0;x<320;x+=26)rect(x,0,2,108,'#7c5d89')
 rect(0,108,320,34,'#5b3d55');rect(0,106,320,4,'#d9b58c')
 rect(30,30,54,44,'#3a2a50');rect(34,34,46,36,'#5c78b8');rect(55,34,3,36,'#3a2a50')
 rect(238,58,4,48,'#3b2741');rect(226,104,28,4,'#3b2741');for(let j=0;j<20;j++)rect(232-j*.5,38+j,16+j,1,'#ffe9a8')
}
function snow(){
 rect(0,0,320,142,'#dfe4ea');for(let k=0;k<5;k++)pine(24+k*68,100,52-k%2*14,'#5d7568')
 for(let x=0;x<320;x+=2){const y=98+5*Math.sin(x*.03);rect(x,y,2,60,'#f4f4f4');rect(x,y,2,2,'#ffffff')}
 disc(160,100,22,'#d3d6da');disc(158,98,20,'#ffffff');disc(160,66,15,'#d3d6da');disc(158,65,13,'#ffffff');disc(159,42,10,'#d3d6da');disc(158,41,9,'#ffffff')
 rect(153,38,3,3,'#26222e');rect(161,38,3,3,'#26222e');rect(158,42,12,3,'#ff8737');for(const y of [60,67,90])rect(157,y,3,3,'#26222e')
 rect(148,29,21,3,'#26222e');rect(152,17,13,13,'#26222e');line(142,64,124,52,2,'#6b4a3a');line(175,64,194,50,2,'#6b4a3a')
}
// Squeezing bright light onto a screen, in the ways the tone mapping terms compare. In: light. Out: screen numbers from 0 to 255.
const acesLook=(r,g,b)=>{
 const f=v=>(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081)
 const x=f(.59719*r+.35458*g+.04823*b),y=f(.076*r+.90834*g+.01566*b),z=f(.0284*r+.13383*g+.83777*b)
 return [1.60475*x-.53108*y-.07367*z,-.10208*x+1.10813*y-.00605*z,-.00327*x-.07276*y+1.07602*z].map(toScreen)
}
const agxLook=(r,g,b)=>{
 const f=v=>{const x=clamp((Math.log2(Math.max(v,1e-9))+12.47393)/16.5),s=x*x,q=s*s;return 15.5*q*s-40.14*q*x+31.96*q-6.868*s*x+.4298*s+.1191*x-.00232}
 const x=f(.842479*r+.0784336*g+.0792237*b),y=f(.0423282*r+.8784686*g+.0791661*b),z=f(.0423757*r+.0784336*g+.879143*b)
 return [1.196879*x-.0980209*y-.0990297*z,-.0528969*x+1.1519031*y-.0989612*z,-.0529716*x-.0980435*y+1.1510737*z].map(v=>255*clamp(v))
}
// Dots spread so evenly that no two of the same strength sit close together. Worked out the first time it is needed.
let evenDots
function evenNoise(x,y){
 if(!evenDots){
  const n=32,crowd=Array.from({length:n*n},(_,i)=>chance(i,3)*.01);evenDots=[]
  for(let rank=0;rank<n*n;rank++){
   let best=-1
   for(let i=0;i<n*n;i++)if(evenDots[i]===undefined&&(best<0||crowd[i]<crowd[best]))best=i
   evenDots[best]=(rank+.5)/(n*n)
   for(let i=0;i<n*n;i++){const dx=Math.abs(i%n-best%n),dy=Math.abs((i/n|0)-(best/n|0));crowd[i]+=Math.exp(-(Math.min(dx,n-dx)**2+Math.min(dy,n-dy)**2)/4.5)}
  }
 }
 return evenDots[(y&31)*32+(x&31)]
}
// A softer copy of a picture's pixels.
function soften(from){
 const to=new Uint8ClampedArray(from.length)
 for(let y=0;y<142;y++)for(let x=0;x<320;x++)for(let c=0;c<4;c++){
  let sum=0
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)sum+=from[(Math.min(141,Math.max(0,y+j))*320+Math.min(319,Math.max(0,x+i)))*4+c]*(2-Math.abs(i))*(2-Math.abs(j))
  to[(y*320+x)*4+c]=sum/16
 }
 return to
}
// The colour of light at a temperature in kelvin, as red, green and blue from 0 to 1.
function kelvin(k){
 const t=k/100,c=v=>clamp(v/255)
 return [t<=66?1:c(329.7*(t-60)**-.1332),t<=66?c(99.47*Math.log(t)-161.1):c(288.1*(t-60)**-.0755),t>=66?1:t<=19?0:c(138.5*Math.log(t-10)-305)]
}
// Can light get from a to b without hitting one of the boxes? A box is [left, top, right, bottom].
function clear(ax,ay,bx,by,boxes){
 return !boxes.some(([l,t,r,b])=>{
  let from=0,to=1
  for(const [p,d,lo,hi] of [[ax,bx-ax,l,r],[ay,by-ay,t,b]]){
   if(Math.abs(d)<1e-6){if(p<=lo||p>=hi)return false;continue}
   const u=(lo-p)/d,v=(hi-p)/d;from=Math.max(from,Math.min(u,v));to=Math.min(to,Math.max(u,v))
  }
  return to-from>1e-4
 })
}
// A shadow on the ground, falling towards you. Paint the thing standing at 0,0.
function groundShadow(x,y,lean,long,paint){
 if(noted)return
 const out=ctx;zoomed??=Object.assign(document.createElement('canvas'),{width:500,height:260}).getContext('2d')
 ctx=zoomed;ctx.save();ctx.clearRect(0,0,500,260);ctx.translate(250,200);ghostColor='#1a2440'
 try{paint()}finally{ghostColor=undefined;ctx.restore();ctx=out}
 ctx.save();ctx.globalAlpha=.5;ctx.translate(x,y);ctx.transform(1,0,-lean,-long,0,0);ctx.drawImage(zoomed.canvas,-250,-200);ctx.restore()
}
// The fox up close, with a rounded body, so light can fall on it from any side.
// shade gets which way a spot faces [right, down, towards you] and its own colour, and gives back a colour.
let roundFox
function litFox(shade){
 if(noted)return
 if(!roundFox){
  const body=()=>scaled(166,120,5,()=>paintFox(0,0,false,0)),own=picture(body).getImageData(0,0,320,142).data
  const soft=picture(()=>{ctx.filter='blur(6px)';body()}).getImageData(0,0,320,142).data
  roundFox=[]
  for(let y=2;y<140;y++)for(let x=2;x<318;x++){
   const i=(y*320+x)*4;if(own[i+3]<128)continue
   const at=j=>soft[j+3]/255,dx=(at(i-8)-at(i+8))*8,dy=(at(i-2560)-at(i+2560))*8,n=Math.hypot(dx,dy,1)
   roundFox.push([x,y,[dx/n,dy/n,1/n],[own[i],own[i+1],own[i+2]]])
  }
 }
 for(const [x,y,facing,color] of roundFox){const c=shade(facing,color,x,y);ctx.fillStyle=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;ctx.fillRect(x,y,1,1)}
}
// A picture that never changes is painted once and then reused.
const kept=new Map()
function still(name,paint){
 if(noted)return
 if(!kept.has(name)){const out=ctx,c=document.createElement('canvas');c.width=320;c.height=142;ctx=c.getContext('2d');try{paint()}finally{ctx=out}kept.set(name,c)}
 ctx.drawImage(kept.get(name),0,0)
}
const facingLight=(n,l)=>Math.max(0,(n[0]*l[0]+n[1]*l[1]+n[2]*l[2])/Math.hypot(...l))
// Light from behind only catches the parts that turn away from you.
const edgeLight=(n,x,y)=>Math.max(0,(n[0]*x+n[1]*y)/Math.hypot(x,y))**1.5*(1-n[2])*2
// Paint a picture, then light every spot of it. light gets a place and gives back how much red, green and blue lands there.
const lightUp=(paint,light)=>develop(paint,eachPixel((r,g,b,to,i,x,y)=>{const l=light(x,y);to[i]=r*l[0];to[i+1]=g*l[1];to[i+2]=b*l[2]}))
// Light thrown back by a lit patch, given as points. Boxes stand in its way.
function bounced(points,x,y,reach=2600,boxes=[]){
 let sum=0
 for(const [px,py] of points)if(!boxes.length||clear(px,py,x,y,boxes))sum+=1/(1+((x-px)**2+(y-py)**2)/reach)/points.length
 return sum
}
const floorPatch=(x,wide=48,y=110)=>Array.from({length:7},(_,k)=>[x+(k/6-.5)*wide,y])
// A plain pale room, and a beam of sun through a hole in its roof that lands at x.
function paleRoom(){
 rect(0,0,320,142,'#c4b4d6');for(let x=10;x<320;x+=30)rect(x,0,2,114,'#b2a0c8');rect(0,114,320,28,'#cc958a');rect(0,112,320,3,'#ecc8a8')
}
const inPatch=(x,y,at,wide=52)=>y>=112&&Math.abs(x-at+(y-112)*-.4)<wide/2+(y-112)*.2
// Paint something on see-through ground and let light of the given colour fall on it, spot by spot.
function glaze(paint,light){
 if(noted)return
 const p=picture(paint),image=p.getImageData(0,0,320,142),d=image.data
 for(let i=0;i<d.length;i+=4)if(d[i+3]){const l=light(i/4%320,Math.floor(i/1280));d[i]*=l[0];d[i+1]*=l[1];d[i+2]*=l[2]}
 p.putImageData(image,0,0);ctx.drawImage(p.canvas,0,0)
}
const rgb=(c,a=1)=>`rgba(${c.map(v=>Math.round(Math.min(255,v)))},${a})`
// A small ball that remembers the light around it.
function probe(x,y,r,c){disc(x,y,r+1,'#120d26');disc(x,y,r,rgb(c));disc(x-Math.round(r*.3),y-Math.round(r*.3),Math.round(r*.35),rgb(blend(c,[255,255,255],.55)))}
// Stickers for the surfel scene, worked out once.
const drawSurfels={}
// A see-through triangle of light from one point, wider as it goes.
function fan(x,y,angle,spread,long,color){
 if(noted)return
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+long*Math.cos(angle-spread),y+long*Math.sin(angle-spread));ctx.lineTo(x+long*Math.cos(angle+spread),y+long*Math.sin(angle+spread));ctx.fill()
}
// A straight ray that grows from one end to the other as u goes from 0 to 1, with an arrow head at the front.
function ray(ax,ay,bx,by,u,color,w=2){
 if(u<=0)return
 const x=ax+(bx-ax)*Math.min(1,u),y=ay+(by-ay)*Math.min(1,u),a=Math.atan2(by-ay,bx-ax);line(ax,ay,x,y,w,color)
 for(const s of [2.5,-2.5])line(x,y,x+6*Math.cos(a+s),y+6*Math.sin(a+s),w,color)
}
// What surrounds a scene at sunset, by direction [right, down, towards you]: purple sky, orange sun side, green ground. All in amounts of light.
const sunsetSun=[.86,-.32,.4]
function sunsetSky(d,sun=0){
 const up=clamp(-d[1]*.9+.1),low=clamp(d[1]*3+.3),west=clamp(d[0]*.6+.5)
 const sky=blend(blend([.26,.2,.5],[1.15,.52,.24],west),[.13,.12,.38],up),c=blend(sky,[.13,.2,.09],low)
 const near=facingLight(d,sunsetSun)/Math.hypot(...d);return c.map((v,k)=>v+sun*near**60*[1,.72,.4][k])
}
// The light that lands on a surface from everything around it. Worked out for a handful of directions and mixed.
const domes=new Map()
function skyOnto(n,name,sky){
 if(!domes.has(name)){
  const dirs=Array.from({length:200},(_,k)=>{const y=1-2*(k+.5)/200,r=Math.sqrt(1-y*y),a=k*2.39996;return [r*Math.cos(a),y,r*Math.sin(a)]}),light=dirs.map(d=>sky(d))
  domes.set(name,Array.from({length:21*21},(_,i)=>{
   const x=(i%21-10)/10,y=(Math.floor(i/21)-10)/10,l=Math.hypot(x,y),k=l>1?1/l:1,f=[x*k,y*k,Math.sqrt(Math.max(0,1-(x*x+y*y)*k*k))],sum=[0,0,0]
   dirs.forEach((d,j)=>{const w=Math.max(0,d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/50;if(w)for(let c=0;c<3;c++)sum[c]+=light[j][c]*w});return sum
  }))
 }
 const t=domes.get(name),x=n[0]*10+10,y=n[1]*10+10,a=Math.min(19,Math.floor(x)),b=Math.min(19,Math.floor(y))
 return blend(blend(t[b*21+a],t[b*21+a+1],x-a),blend(t[b*21+21+a],t[b*21+22+a],x-a),y-b)
}
// A ball worked out spot by spot. shade gets which way each spot faces.
function ball(cx,cy,r,shade){
 if(noted)return
 for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=x*x+y*y;if(d<=r*r){const c=shade([x/r,y/r,Math.sqrt(1-d/(r*r))],x,y);ctx.fillStyle=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;ctx.fillRect(cx+x,cy+y,1,1)}}
}
// One slice of a shadow that lies flat on the ground.
const disc2=(x,y,r,color,flat)=>{for(let j=-r*flat;j<=r*flat;j++){const h=r*Math.sqrt(Math.max(0,1-(j/(r*flat))**2));rect(x-h,y+j,h*2,1,color)}}
// A film lamp on a stand, pointing left (-1) or right (1).
function filmLamp(x,y,way,live){
 line(x,y+8,x-9,138,2,'#4b3b72');line(x,y+8,x+9,138,2,'#4b3b72');rect(x-8,y-9,16,18,'#2b2048');for(let j=0;j<8;j++)rect(way>0?x+8+j:x-9-j,y-9-j*.6,1,18+j*1.2,'#3a2c60');rect(way>0?x+13:x-15,y-10,3,20,live||'#4b3b72')
}
// A fair full of lamps: where each one hangs, how strong it is, and its colour. Most are weak, a few matter.
const fair=Array.from({length:40},(_,k)=>({x:12+k%20*15.6+chance(k,1)*8,y:(k<20?14:34)+chance(k,2)*10,power:[3,10,32,37].includes(k)?1:.02+chance(k,3)*.03,color:[[255,180,90],[255,110,140],[110,220,255],[150,255,170]][k%4]}))
const fairLight=(l,x,y)=>l.power*2.4/(1+((x-l.x)**2+(y-l.y)**2)/900)
function fairLamps(chosen){
 for(const l of fair){line(l.x,0,l.x,l.y-3,1,'#2b2048');const r=l.power>.5?5:2;disc(Math.round(l.x),Math.round(l.y),r,rgb(l.color));if(r>2)disc(Math.round(l.x),Math.round(l.y),2,'#ffffff');if(chosen?.has(l))ring(l.x,l.y,r+4,'#ffffff',2,.35)}
}
const fairGround=(x,y)=>y>112?[190,150,160]:Math.abs((x+20)%80-40)<27&&y>74?(Math.floor(x/9)%2&&y<88?[235,225,240]:[150,100,140]):[96,84,130]
// The room with many lamps: where they hang, how much each one gives every spot, and pictures added up from that. Worked out once.
const megaLight={}
// A tiny picture made by following rays: a mirror ball, an orange ball and a floor. Worked out once, with and without the rays that go on from there.
const traced={}
function traceRoom(on){
 return traced[on]??=(()=>{
  const balls=[[-.95,0,4.2,1,1],[1.05,-.35,3.5,.65,0]],sun=[-.5,.75,-.45].map(v=>v/Math.hypot(.5,.75,.45)),out=[]
  const hit=(o,d)=>{let best=[1e9,-1];balls.forEach(([x,y,z,r],k)=>{const p=[o[0]-x,o[1]-y,o[2]-z],b=p[0]*d[0]+p[1]*d[1]+p[2]*d[2],q=b*b-(p[0]**2+p[1]**2+p[2]**2-r*r);if(q>0){const t=-b-Math.sqrt(q);if(t>.001&&t<best[0])best=[t,k]}});if(d[1]<0){const t=(-1-o[1])/d[1];if(t>.001&&t<best[0])best=[t,2]}return best}
  const see=(o,d,deep)=>{
   const [t,k]=hit(o,d);if(k<0)return blend([232,200,220],[84,104,190],clamp(d[1]*1.6))
   const p=o.map((v,i)=>v+d[i]*t),n=k===2?[0,1,0]:p.map((v,i)=>(v-balls[k][i])/balls[k][3])
   const own=k===2?((Math.floor(p[0]*1.2)+Math.floor(p[2]*1.2))&1?[226,214,236]:[120,92,150]):k===1?[255,140,60]:[176,170,196]
   if(on&&k===0&&deep<2){const s=2*(d[0]*n[0]+d[1]*n[1]+d[2]*n[2]);const rim=clamp(1+(d[0]*n[0]+d[1]*n[1]+d[2]*n[2]))**2;return see(p,d.map((v,i)=>v-s*n[i]),deep+1).map((v,i)=>v*[.6,.66,.8][i]+rim*[150,160,190][i])}
   const s=Math.max(0,n[0]*sun[0]+n[1]*sun[1]+n[2]*sun[2]),free=!on||hit(p,sun)[1]<0;return own.map(v=>v*(.32+(free?s*.8:0)))
  }
  for(let y=0;y<71;y++)for(let x=0;x<100;x++){const d=[(x-50)/62,(33-y)/62-.12,1],l=Math.hypot(...d);out.push(see([0,.35,0],d.map(v=>v/l),0))}
  return out
 })()
}
// One spot looks around: lines go out, and then what they found comes back in its own colour. An end is [x, y, colour].
function lookAround(x,y,ends,out,back){
 if(out<=0||back>=1)return
 for(const [ex,ey,color] of ends){
  line(x,y,x+(ex-x)*out,y+(ey-y)*out,1,back?color:'#fff6da')
  if(out===1){disc(ex,ey,3,color);disc(ex+(x-ex)*back,ey+(y-ey)*back,3,color)}
 }
}
// A word on a dark plate, so it reads on any background.
function plate(x,y,text,color){const w=text.length*6+10;rect(x-w/2,y-11,w,14,'#120d26');write(x,y,text,color,10)}
function redCross(x,y){for(const s of [1,-1])line(x-5,y-5*s,x+5,y+5*s,3,'#ff5a4a')}
// The spot that asks for light. Each slice shows what it found on that side, from left to right.
function askSpot(x,y,found){
 disc(x,y,8,'#120d26');for(let i=-6;i<=6;i++){const h=Math.round(Math.sqrt(36-i*i));rect(x+i,y-h,1,h*2+1,found[Math.min(found.length-1,Math.floor((i+6)/13*found.length))]||'#6d6288')}
 ring(x,y,11,'#fff6da',2,.2)
}
// How much had to be checked, as a number and a bar along the bottom.
function workBar(label,n,most,on){rect(0,122,320,20,'#120d26');write(50,136,label,on?'#59ffd2':'#ff9a52',10);write(116,137,String(n),'#ffffff',13);rect(136,127,176,10,'#372c66');rect(136,127,176*Math.min(1,n/most),10,on?'#59ffd2':'#ff9a52')}
// Says whether this happens before the game or during it.
function banner(text,color='#ffedab'){const w=text.length*6+16;rect(160-w/2,124,w,16,'#120d26');write(160,136,text,color,10)}
// A room under the sky. The sun shines through a hole in the roof and lands at x. light gives the brightness of everything else.
function sunnyRoom(at,paint,light){
 lightUp(()=>{paleRoom();paint()},(x,y)=>{const k=y<112||!inPatch(x,y,at)?light(x,Math.min(y,111)):1;return [k*1.04,k*.94,k*.84]})
 rect(0,0,320,16,'#74bdea');disc(Math.round(160-(at-160)*.2),7,7,'#fff6c8');rect(0,16,320,8,'#5a4378');rect(144,16,32,8,'#fff0b8')
 if(noted)return
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,226,160,.24)';ctx.beginPath();ctx.moveTo(144,24);ctx.lineTo(176,24);ctx.lineTo(at+26,112);ctx.lineTo(at-26,112);ctx.fill();ctx.restore()
}
// The room for the lightmap scene. Its faces are 0 back wall, 1 side wall, 2 floor. u and v run from 0 to 1 over each face.
const mapRoom={
 // A place in the room, as right, up and towards you, on the screen.
 at:(x,h,z)=>[58-z/2+x/124*(124+z/2),84+z/2-h/70*(70+z*.59)],
 place:(face,u,v)=>face===0?[124*u,70*(1-v),0]:face===1?[0,70*(1-v),88*u]:[124*u,0,88*v],
 lamp:[40,50,50],crate:[[62,0,16],[88,26,44]],sheet:[[206,24,102,44],[206,72,36,50],[248,72,60,50]],
 // How much lamp light lands on a spot. The crate can stand in the way.
 lit(face,u,v){
  const p=this.place(face,u,v),d=this.lamp.map((q,k)=>q-p[k]),far=Math.hypot(...d);let from=.001,to=1
  d.forEach((q,k)=>{const a=(this.crate[0][k]-p[k])/(q||1e-6),b=(this.crate[1][k]-p[k])/(q||1e-6);from=Math.max(from,Math.min(a,b));to=Math.min(to,Math.max(a,b))})
  return .16+(from<to?0:Math.min(1,2500*d[[2,0,1][face]]/far**3))
 },
 // The same, in blocks: 22 by 14 for every face.
 block(face,i,j){this.saved??=[0,1,2].map(f=>Array.from({length:308},(_,k)=>this.lit(f,(k%22+.5)/22,(Math.floor(k/22)+.5)/14)));return this.saved[face][j*22+i]},
 own:(face,u,v)=>face===0?((v*8%1)<.1||((u*7+(Math.floor(v*8)%2)*.5)%1)<.05?[142,92,120]:[206,146,166]):face===1?((v*8%1)<.1?[126,84,116]:[196,140,164]):(u*8%1)<.05?[132,88,80]:[222,166,130],
 // One face with its own colours, with or without the light picture over it.
 paint(face,lit){
  for(let y=0;y<130;y++)for(let x=14;x<182;x++){
   let u,v
   if(face===0){u=(x-58)/124;v=(y-14)/70}
   else if(face===1){u=(58-x)/44;const z=58-x;v=(y-14+z*.18)/(70+z*1.18)}
   else{v=(y-84)/44;u=(x-58+y-84)/(124+y-84)}
   if(u<0||u>=1||v<0||v>=1)continue
   const k=lit?this.block(face,Math.floor(u*22),Math.floor(v*14)):.52,c=this.own(face,u,v);rect(x,y,1,1,rgb([c[0]*k*1.08,c[1]*k*.97,c[2]*k*.84]))
  }
 },
 box(lit){
  const face=(points,c)=>{ctx.fillStyle=rgb(c);ctx.beginPath();for(const p of points)ctx.lineTo(...this.at(...p));ctx.fill()}
  const [a,b]=this.crate,c=[120,196,180],k=lit?[1.2,.55,.2]:[.6,.52,.45]
  face([[a[0],b[1],b[2]],[b[0],b[1],b[2]],[b[0],b[1],a[2]],[a[0],b[1],a[2]]],c.map(v=>v*k[0]))
  face([[b[0],b[1],b[2]],[b[0],b[1],a[2]],[b[0],0,a[2]],[b[0],0,b[2]]],c.map(v=>v*k[2]))
  face([[a[0],b[1],b[2]],[b[0],b[1],b[2]],[b[0],0,b[2]],[a[0],0,b[2]]],c.map(v=>v*k[1]))
 }
}
const scenes={
'Air control':{still:2300,
 draw(on,time){
  dusk([9,100,48],[30,100,31],[312,100,20])
  ground(0,100,80);ground(166,100,48)
  const u=Math.max(0,(time-900)/2300),s=(u-.45)/.55
  const far=60+190*u
  const x=u===0?Math.min(60,20+time*.05):on&&s>0?(s<1?145.5+104.5*s-59.5*s*s:190.5):far
  const y=on&&u>=1?100:100-248*u*(1-u)
  if(on&&s>0&&s<1)for(let k=0;k<3;k++)rect(x+20+k*6,y-12+k%2*4,4,2,'#59ffd2')
  if(y<164)drawFox(x,y,u>0&&(u<1||!on),u?0:time)
  return u===0?'Running':u<.45?'Jumping':on?(s<1?'Steering back':'Landed'):(u<1?'Can’t steer':'Overshot')
 },
 beat:t=>({say:t<1935?'This jump is going too far':t<3200?'Hold left in mid-air to steer back':'Landed on the platform'})},
'Fast fall':{still:2130,
 draw(on,time){
  dusk([9,105,48],[290,105,50]);ground(0,105,320)
  const top=1900,fall=on?380:1300
  const up=clamp((time-700)/(top-700)),down=clamp((time-top)/fall)
  const y=105-68*(1-(1-up)**2)+68*down*down
  const x=70+time*.03
  if(on&&down>0&&down<1)for(let k=-1;k<2;k++)rect(x-4+k*9,y-44,2,18,'#fff3b1')
  drawFox(x,y,up>0&&down<1,up===0||down===1?time:0)
  dust(x,104,(time-top-fall)/400)
  return up===0?'Running':down===0?'Rising':down<1?(on?'Dropping fast':'Floating down'):'On the ground'
 },
 beat:t=>({say:t<1900?'Up into a jump':t<2280?'Hold down to drop fast':'Back on the ground sooner'})},
'Ledge forgiveness':{still:2480,
 draw(on,time){
  dusk([9,104,48],[30,104,31],[300,84,50])
  ground(0,104,92);ground(190,84,130)
  const u=clamp((time-900)/1600),after=Math.max(0,time-2500),lift=clamp(after/350)
  let x=70+106*u,y=104-14*u-180*u*(1-u)
  if(u===0)x=Math.min(70,25+time*.05)
  if(after&&on){y=90-6*lift;x=176+after*.045}
  if(after&&!on)y=90+(after/90)**2
  if(on)rect(188,84,3,8,'#59ffd2')
  if(y<164)drawFox(x,y,u>0&&(on?lift<1:true),u===0||lift===1&&on?time:0)
  if(on&&after&&lift<1)for(let k=0;k<3;k++)rect(x-10+k*9,y+3,2,5,'#59ffd2')
  return u===0?'Running':u<1?'Jumping':on?(lift<1?'Lifted 6 px':'Made it'):'Hit the wall'
 },
 beat:t=>({say:t<2150?'A jump toward the higher ledge':t<2500?'Feet arrive 6 pixels too low':t<3100?'Close enough. The game lifts the fox up':'Made it'})},
'Step-up / step offset':{still:2350,
 draw(on,time){
  dusk([9,114,48],[300,90,46])
  const steps=[[0,114],[110,106],[165,98],[220,90]]
  steps.forEach(([x,y],i)=>ground(x,y,(steps[i+1]?.[0]??320)-x))
  let x=30+time*.053
  if(!on)x=Math.min(x,96)
  let y=114
  for(const [edge] of steps.slice(1))y-=8*clamp((x+16-edge)/10)
  const stuck=!on&&x===96
  drawFox(x,y,false,stuck?0:time)
  if(stuck)for(let k=0;k<3;k++)rect(113+k*4,92-k*5,3,3,'#ffd2af')
  return stuck?'Stuck':y<114?'Stepping up':'Running'
 },
 beat:t=>({say:t<1200?'Low steps ahead':t<3400?'Walks straight up. No jump needed':'At the top'})},
'Impact frame':{still:1900,
 draw(on,time){
  const hit=time-1800,flash=on&&hit>=0&&hit<420,ink='#1b1030'
  const v=clamp((hit-420)/1300),x=136+Math.min(0,hit)*.06-v*21,target=148+98*v*(2-v)
  if(flash){
   rect(0,0,320,142,'#fff0a8')
   ctx.fillStyle='#ff6b3d'
   for(let k=0;k<18;k++){
    const a=k*Math.PI/9
    ctx.beginPath();ctx.moveTo(148+26*Math.cos(a),80+26*Math.sin(a))
    ctx.lineTo(148+320*Math.cos(a-.07),80+320*Math.sin(a-.07));ctx.lineTo(148+320*Math.cos(a+.07),80+320*Math.sin(a+.07));ctx.fill()
   }
   rect(0,100,320,42,ink);rect(x-12,76,24,24,ink);rect(target,73,27,27,ink)
   return 'Impact frame'
  }
  dusk([9,100,48],[300,100,50]);ground(0,100,320)
  rect(x-12,76,24,24,'#ff892c');eyes(x+4,81);dummy(target,100)
  if(hit>=0&&hit<420)for(let k=0;k<8;k++)rect(148+12*Math.cos(k*.785),76+12*Math.sin(k*.785),3,3,'#fff3b1')
  return hit<0?'Approaching':v<1?'Hit':'Settled'
 },
 beat:t=>({say:t<1800?'Here comes a heavy hit':t<2220?'The picture flips for 2 frames (slowed down)':'Then back to normal'})},
'Input buffering':{still:1950,
 draw(on,time){
  dusk([9,105,48],[300,105,50]);ground(0,105,320)
  const busy=clamp((time-600)/1800),pressed=time>=1700,go=on?clamp((time-2400)/420):0
  const x=95+150*(1-(1-go)**2)
  dummy(125,105)
  if(go>0&&go<1)for(let k=1;k<5;k++)rect(x-24-k*16*(1-go),88+k%3*5,14,2,'#fff3b1')
  drawFox(x,105,go>0&&go<1,0)
  if(busy>0&&busy<.45)for(let k=0;k<12;k++){const a=-1.3+k*.2;rect(100+30*Math.cos(a),92+26*Math.sin(a),4,4,'#fff3b1')}
  if(busy>0&&busy<1){rect(55,40,72,10,'#120d26');rect(57,42,68*busy,6,'#ff9a52')}
  return busy===0?'Ready':busy<1?(pressed?(on?'Dash saved':'Dash ignored'):'Busy attacking'):on?'Dash':'Nothing happens'
 },
 beat:t=>({say:t<600?'Time to attack':t<1700?'Busy attacking (orange bar)':t<2400?'Dash pressed too early. The game saves it':'Attack over. The saved dash fires'})},
'Animation principles (anticipation, follow-through, overshoot)':{still:1500,
 draw(on,time){
  dusk([9,110,48],[300,110,50]);ground(0,110,320)
  const u=clamp((time-1300)/1300),after=time-2600
  let w=28
  if(on){
   if(time>600&&time<=1300)w+=14*Math.sin(clamp((time-600)/350)*Math.PI/2)
   else if(u>0&&u<1)w-=9*Math.abs(1-2*u)
   else if(after>=0)w+=16*Math.exp(-after/320)*Math.cos(after/130)
  }
  w=Math.round(w);const h=Math.round(784/w),x=85+130*u,y=110-240*u*(1-u)
  rect(x-w/2,y-h,w,h,'#ff892c');rect(x-w/2,y-h,w,3,'#ffc27d')
  eyes(x+w/2-15,y-h*.72);eyes(x+w/2-7,y-h*.72)
  dust(x,109,after/400)
  return time<600?'Standing':time<1300?(on?'Winding up':'Standing'):u<1?'In the air':on&&after<1100?'Settling':'Landed'
 },
 beat:t=>({say:t<600?'About to jump':t<1300?'Crouch first: anticipation':t<2600?'Stretch into the jump':t<3700?'Squash, then wobble to a stop: follow-through':'Now it feels alive'})},
'Variable jump height':{still:2750,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  rect(87,102,8,6,'#211934');rect(87,102,8,2,'#ffca91')
  rect(184,82,10,26,'#211934');rect(184,82,10,2,'#ffca91')
  const hop=on?clamp((time-700)/700):clamp((time-700)/1300),jump=clamp((time-2200)/1300)
  const y=108-(on?96:232)*hop*(1-hop)-232*jump*(1-jump)
  drawFox(30+time*.055,y,y<108,time)
  return time<700?'Running':time<2200?(on?'Small hop':'Full jump'):jump<1?'Full jump':'Running'
 },
 beat:t=>({say:t<700?'A small rock, then a tall one':t<2200?'A quick tap gives a small hop':t<3500?'Holding the button gives the full jump':'One button, two sizes of jump'})},
'Apex hang / gravity modulation':{still:2150,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  const u=clamp((time-700)/2000),hang=clamp((time-1500)/900),drop=clamp((time-2400)/420)
  let h=4*u*(1-u)
  if(on&&time>1500)h=(.96+.16*hang*(1-hang))*(1-drop*drop)
  const x=55+time*.05,y=108-60*h
  if(on&&hang>0&&hang<1)for(let k=0;k<4;k++)rect(x-18+k*9,y+4,5,2,'#59ffd2')
  drawFox(x,y,h>0,h>0?0:time)
  return h===0?'Running':time<1500?'Rising':on?(hang<1?'Hanging':'Dropping fast'):u<.5?'Rising':'Falling'
 },
 beat:t=>({say:t<700?'About to jump':t<1500?'Up, as usual':t<2400?'Gravity eases off at the top':t<2820?'Then pulls harder on the way down':'A floaty top and a snappy landing'})},
'Corner correction':{still:1560,
 draw(on,time){
  dusk([9,108,48],[290,74,40]);ground(0,108,204);ground(204,74,116)
  rect(110,38,50,20,'#4e3168');rect(110,38,50,2,'#ffca91');rect(110,55,50,3,'#211934')
  const rise=clamp((time-1175)/225),up=clamp((time-1400)/600),over=clamp((time-2000)/700),back=clamp((time-1400)/400)
  let x=Math.min(176,60+time*.116),y=108-30*rise
  if(on&&up>0){x=176+8*clamp((time-1400)/180);y=78-42*(1-(1-up)**2)}
  if(on&&over>0){x=184+62*over;y=36+38*over*over}
  if(on&&over===1)x=Math.min(292,246+(time-2700)*.055)
  if(!on&&back>0)y=78+30*back*back
  if(on)rect(154,56,6,3,'#59ffd2')
  const air=on?rise>0&&over<1:rise>0&&back<1
  drawFox(x,y,air,air||!on&&rise===1||x===292?0:time)
  if(time>=1400&&time<1750)for(let k=0;k<5;k++)rect(151+k*4,61+k%2*4,3,3,on?'#59ffd2':'#fff3b1')
  return rise===0?'Running':time<1400?'Jumping':on?(time<1580?'Nudged aside':over<1?'Still rising':'Made it'):back<1?'Bumped its head':'Back on the ground'
 },
 beat:t=>({say:t<1400?'Jumping up beside a ledge':t<1580?'The fox clips the corner, and the game nudges it aside':t<2700?'The jump carries on':'Made it up'})},
'Slope handling':{still:2350,
 draw(on,time){
  dusk([9,70,40],[300,110,50])
  const height=x=>70+40*clamp((x-90)/110)
  for(let x=0;x<320;x+=2){
   const y=Math.round(height(x))
   rect(x,y,2,150,'#211934');rect(x,y,2,7+Math.floor(x/5)*85%11,'#4e3168');rect(x,y,2,4,'#ad5483');rect(x,y,2,2,'#ffca91')
  }
  const x=30+time*.055
  let y=height(x)
  if(!on)for(const [from,to,lift] of [[90,140,17],[140,178,12],[178,206,8]])if(x>from&&x<to){
   const v=(x-from)/(to-from);y=height(from)+(height(to)-height(from))*v-4*lift*v*(1-v)
  }
  const air=y<height(x)-1
  drawFox(x,y,air,air?0:time)
  return x<90?'Running':x<200?(on?'Sticks to the slope':air?'Bouncing':'Touching down'):'Running'
 },
 beat:t=>({say:t<1100?'A slope ahead':t<3150?'Feet stay on the ground all the way down':'No bouncing'})},
'Acceleration curves':{still:1750,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  const t=Math.max(0,time-800),ramp=1100
  const speed=on?clamp(t/ramp):+(t>0)
  const x=Math.min(290,50+.095*(on?t<ramp?t*t/2/ramp:t-ramp/2:t))
  meter(x,65,x===290?0:speed)
  drawFox(x,108,false,t>0&&x<290?time*(on?.6+.4*speed:1):0)
  if(on&&t>0&&t<ramp)for(let k=0;k<3;k++)rect(x-26-k*6,105-(time/60+k*3)%7,3,3,'#ffd2af')
  return t===0?'Standing':speed<1?'Speeding up':x<290?'Full speed':'Arrived'
 },
 beat:t=>({say:t<800?'Standing still':t<1900?'Speed builds up. The bar shows how fast':'Full speed'})},
'Deceleration / friction curves':{still:2150,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  const t=Math.max(0,time-1700),stop=1100,v=on?clamp(t/stop):+(t>0)
  const x=20+.095*Math.min(time,1700)+(on?.095*stop*(v-v*v/2):0)
  meter(x,65,1-v)
  drawFox(x,108,false,t===0?time:0)
  if(on&&v>0&&v<1)for(let k=0;k<4;k++)rect(x+16+k*5,105-(k*5+time/50)%9,3,3,'#ffd2af')
  return t===0?'Full speed':v<1?'Sliding to a stop':'Stopped'
 },
 beat:t=>({say:t<1700?'Running at full speed':t<2800?'Let go, and the speed drains away':'Stopped'})},
'Momentum preservation':{still:2050,
 draw(on,time){
  dusk([9,98,48],[306,98,50]);ground(0,98,122);ground(232,98,90)
  const u=Math.max(0,(time-1200)/1400),fast=time<1200||on
  let x=time<1200?112-(1200-time)*.107:112+(on?140:70)*u,y=98-190*u*(1-u)
  if(on&&u>=1){x=Math.min(290,252+(time-2600)*.1);y=98}
  if(fast&&x<290)for(let k=0;k<3;k++)rect(x-46-k*3,y-15+k*5,18,2,'#fff3b1')
  if(y<164)drawFox(x,y,u>0&&(u<1||!on),u>0&&u<1||x===290?0:time)
  return u===0?'Sprinting':u<1?(on?'Keeps its speed':'Speed cut'):on?'Gap cleared':'Fell short'
 },
 beat:t=>({say:t<1200?'Going faster than normal':t<2600?'The extra speed carries into the jump':'Far enough to clear the gap'})},
'Squash & stretch':{plainFirst:true,still:2800,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  const v=time%800/800,speed=Math.abs(1-2*v),lift=220*v*(1-v)
  // Stretch grows with speed, then flips to a squash right at the floor.
  const s=!on?0:speed<.86?.3*speed*speed:.22-.6*(speed-.86)/.14
  const h=Math.round(30*(1+s)),w=Math.round(30/(1+s)),x=95+time*.038
  for(let j=0;j<h;j++){
   const half=Math.round(w/2*Math.sqrt(1-((j+.5)/h*2-1)**2))
   rect(x-half,108-lift-h+j,half*2,1,j<h*.3?'#ffc27d':j<h*.75?'#ff892c':'#c14324')
  }
  eyes(x+w*.05,108-lift-h*.65);eyes(x+w*.28,108-lift-h*.65)
  if(v<.2&&time>800)dust(x,107,v*5)
  return speed>.88?(on?'Squash':'Landing'):on&&speed>.45?'Stretch':'In the air'
 },
 beat:()=>({say:'Long when it moves fast, flat when it lands'})},
'Camera look-ahead':{still:2300,
 draw(on,time){
  dusk([9,108,48],[60,108,30]);ground(0,108,320);flag(268,108)
  const t=clamp((time-600)/2700),x=62+158*t,moving=t>0&&t<1
  drawFox(x,108,false,moving?time:0)
  const lead=on?36*clamp((time-600)/800)**2*(3-2*clamp((time-600)/800)):0
  const left=Math.min(200,Math.max(0,x-60+lead))
  cameraBox(left,34,120,88)
  return t===0?'Standing':x+76+lead>268?'Flag in view':'Running'
 },
 beat:t=>({say:t<600?'The bright box is what the player sees':t<1400?'The camera slides ahead of the fox':'So the flag comes into view sooner'})},
'Animation cancelling':{still:2050,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  const go=on?clamp((time-1700)/450):0,busy=clamp((time-600)/2600),hit=time>=2300
  const x=130-78*(1-(1-go)**2),y=108-70*go*(1-go)
  dummy(158,108)
  const top=on?108:88,by=time<1500?-40:Math.min(top,-10+(top+10)*clamp((time-1500)/800)**2)
  rect(112,by-26,36,26,'#7a6a96');rect(112,by-26,36,4,'#b9a9d6');rect(118,by-16,6,4,'#554d69');rect(134,by-10,8,4,'#554d69')
  if(go>0&&go<1)for(let k=1;k<4;k++)rect(x+14+k*13*(1-go),y-16+k%3*5,12,2,'#fff3b1')
  drawFox(x,y,go>0&&go<1,0)
  if(busy>0&&busy<.2)for(let k=0;k<12;k++){const a=-1.3+k*.2;rect(134+30*Math.cos(a),94+26*Math.sin(a),4,4,'#fff3b1')}
  if(on&&hit)dust(130,107,(time-2300)/400)
  if(!on&&hit)stars(130,56,time)
  if(busy>0&&busy<1){
   const cut=on&&time>=1700,done=68*Math.min(busy,cut?11/26:1),fall=cut?(time-1700)/14:0
   rect(196,40,72,10,'#120d26');rect(198,42,done,6,'#ff9a52')
   if(cut&&fall<60){rect(198+done+3+fall/6,42+fall*fall/50,68-done-3,6,'#a79fbd');rect(196+done,36,2,18,'#59ffd2')}
  }
  return busy===0?'Ready':!on?(hit?'Squashed':time>=1700?'Stuck in the attack':'Attacking'):go===0?'Attacking':go<1?'Attack cut short':'Safe'
 },
 beat:t=>({say:t<600?'Time to attack':t<1700?'The attack takes a while (orange bar)':t<2300?'Dodge cuts the rest of the attack off':'Out of the way in time'})},
'Camera damping / smoothing':{still:2700,
 draw(on,time){
  dusk([9,108,48],[60,108,30],[250,108,40],[300,108,50]);ground(0,108,320)
  const [x,y]=jitter(time)
  paintFox(x,y,y<107,time)
  const view=t=>on?glide[Math.floor(t/10)]:jitter(t)
  const [cx,cy]=view(time)
  cameraBox(cx-60,cy-60,120,76)
  // Where the camera has been, above the box.
  for(let t=0;t<time;t+=25){
   const [jx,jy]=jitter(t);rect(jx,jy-80,2,2,on?'#e3ecff66':'#ffb98a')
   if(on){const [px,py]=view(t);rect(px,py-81,3,3,'#59ffd2')}
  }
  return on?'Gliding':'Twitching'
 },
 beat:t=>({say:t<1400?'The fox hops and stutters along':t<3400?'The bright box is the camera. The line shows where it has been':'It follows the trip, not every twitch'})},
'Easing curves':{still:1900,
 draw(on,time){
  landscape();rect(0,0,320,142,'#120d2699')
  const from=48,way=224,ease=u=>on?(u<.5?4*u**3:1-4*(1-u)**3):u,u=clamp((time-800)/2400)
  rect(from,116,way,2,'#c9bfe6')
  for(let k=0;k<=12;k++)if(u>=k/12)rect(from+way*ease(k/12)-1,109,3,16,on?'#59ffd2':'#ffb98a')
  const x=from+way*ease(u)
  actor('card',x,70,()=>{
   rect(x-24,30,48,66,'#fff6da');rect(x-21,33,42,60,'#372c66');rect(x-15,39,30,7,'#ff9a52')
   for(let k=0;k<3;k++)rect(x-15,53+k*12,30,6,'#c9bfe6')
  })
  return u===0?'Waiting':u===1?'Arrived':!on?'One flat speed':u<.35?'Speeding up':u<.65?'Fast':'Slowing down'
 },
 beat:t=>({say:t<800?'A menu card about to slide across':t<3200?'A mark drops at every tick of the clock':'Close marks are slow, wide gaps are fast. Same total time'})},
'Anticipation':{still:1700,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  const back=on?smooth(clamp((time-900)/650)):0,go=clamp((time-1900)/130),push=clamp((time-2030)/700)
  const x=110-24*back*(1-go)+58*go,shiver=on&&back===1&&go===0?Math.sin(time/22)*1.5:0
  const w=34+(on?7*back*(1-go):0),h=34-(on?6*back*(1-go):0)
  if(go>0&&push<.3)for(let k=0;k<4;k++)rect(x-52-k*5,82+k*6,28,2,'#fff3b1')
  dummy(186+58*(1-(1-push)**2),108)
  actor('puncher',x,108,()=>chunk(x+shiver,108,w,h,'#ff892c','#ffc27d',-14*back*(1-go)+(go>0?10*(1-push):0)))
  burst(186,92,(time-2030)/350)
  return time<900?'Standing':go===0?(on?'Winding up':'Standing'):push<1?'Hit':'Done'
 },
 beat:t=>({say:t<900?'About to strike':t<1900?'Lean back first, so you see it coming':t<2700?'Then strike':'The hit itself was the same'})},
'Follow-through':{still:2230,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  const run=time<2000,x=Math.min(190,190-(2000-time)*.09),after=time-2000
  // How far the ears lean back. They pass upright and swing before they rest.
  const bend=run?1.5*clamp(time/350):on?1.5*Math.exp(-after/480)*Math.cos(after/150):0
  const y=108-(run?Math.abs(Math.sin(time/90))*4:0)
  const ear=(ex,far)=>{let px=ex,py=y-28;for(let k=0;k<13;k++){const a=bend*(.35+k/13);px-=3.2*Math.sin(a);py-=3.2*Math.cos(a);rect(px-3,py-2,7-(k>10?2:0),5,far?'#c14324':k<11?'#ff892c':'#ffc27d')}return [px,py]}
  const tip=ear(x-7,true)
  actor('ears',tip[0],tip[1],()=>ear(x+4))
  if(!noted)chunk(x,y,30,30,'#ff892c','#ffc27d')
  if(!run)dust(x+6,107,after/350)
  if(!noted)hero=[x+34,y-34]
  return run?'Running':!on?'Everything stops at once':after<1700?'Ears catching up':'Settled'
 },
 beat:t=>({say:t<2000?'Running, with the ears trailing behind':t<3700?'The body stops. The ears keep going':'Settled'})},
'Aim assist / magnetism':{still:2350,
 draw(on,time){
  dusk([9,118,48],[300,118,50]);ground(0,118,320)
  const tx=204+time*.004,near=1900,t=Math.min(2600,Math.max(800,time))
  let x=60+.11*(t-800)
  if(on&&t>near)x=181+.04*(t-near)
  if(on&&time>2600)x+=(time-2600)*.004
  const y=74,shot=time-3100,wasHit=on&&shot>=0
  rect(tx-15,74+(wasHit?5:0),30,44-(wasHit?5:0),wasHit&&shot<200?'#fff':'#7df6de');eyes(tx-8,82);eyes(tx+4,82)
  if(on)ring(tx,y+10,34,on&&time>near&&shot<0?'#59ffd2':'#59ffd2aa',3,.26)
  actor('aim',x,y+8,()=>{
   const c=on&&time>near?'#59ffd2':'#fff6da'
   ring(x,y+8,11,'#120d26',4);ring(x,y+8,11,c)
   for(const [a,b,w,h] of [[-18,-1,10,3],[9,-1,10,3],[-1,-18,3,10],[-1,9,3,10]]){rect(x+a-1,y+8+b-1,w+2,h+2,'#120d26');rect(x+a,y+8+b,w,h,c)}
   if(!ghostColor)hero=[x,y-14]
  })
  if(shot>=0)burst(x,y+8,shot/450,on?'#fff3b1':'#a79fbd',on?28:10)
  if(wasHit)stars(tx,64,time)
  return time<800?'Aiming':time<near?'Moving the aim':shot<0?(on?'Slows down on the target':'Slides past'):on?'Hit':'Missed'
 },
 beat:t=>({say:t<800?'A target to hit':t<1900?'Pushing the stick to the right':t<3100?'Near the target, the aim slows and sticks a little':'Same push, but this one hits'})},
'Input dead zones / response curves':{still:2150,
 draw(on,time){
  landscape();pine(300,104,50,'#29204d');ground(136,104,184)
  const push=smooth(clamp((time-2900)/250)),wobble=.17+.05*Math.sin(time/170)
  const dx=-wobble*(1-push)+push,dy=.06*Math.sin(time/230)*(1-push)
  stick(62,66,dx,dy,on?.35:0,!on||push>.4)
  let x=182-(on?0:Math.min(time,2050)*.026),y=104
  if(!on&&time>2050){y=104+((time-2050)/75)**2;x-=(time-2050)*.02}
  if(on&&time>3000)x=Math.min(286,182+(time-3000)*.09)
  if(y<170)drawFox(x,y,!on&&time>2050,on&&time>3000&&x<286?time:0)
  return push===0?(on?'Standing still':time<2050?'Drifting by itself':'Fell off'):on?'Runs when you mean it':'Too late'
 },
 beat:t=>({say:t<1000?'Nobody is touching the stick, but it never rests exactly in the middle':t<2900?'Inside the green circle, the wobble is ignored':'A real push leaves the circle and counts'})},
'Turn rate / sensitivity curves':{still:3150,
 draw(on,time){
  landscape();rect(0,0,320,142,'#170e43bb')
  const small=clamp((time-700)/900),big=clamp((time-2300)/900)
  const push=time>=700&&time<1600?.35:time>=2300&&time<3200?1:0
  stick(62,72,push,0,0,push>0)
  const start=-70,a=start+(on?24*small+150*big**1.5:70*small+70*big),cx=214,cy=76,rad=d=>(d-90)*Math.PI/180
  const spots=[start+24,start+174]
  disc(cx,cy,60,'#17102e');ring(cx,cy,60,'#51438a')
  const tip=rad(a)
  actor('view',cx+60*Math.cos(tip),cy+60*Math.sin(tip),()=>{
   ctx.fillStyle=ghostColor||'#59ffd299';ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,58,rad(a-13),rad(a+13));ctx.fill()
  })
  spots.forEach((s,k)=>{
   const seen=Math.abs(a-s)<13,x=cx+46*Math.cos(rad(s)),y=cy+46*Math.sin(rad(s))
   rect(x-7,y-7,14,14,seen?'#ffdf91':'#ff6b6b');rect(x-3,y-3,2,4,'#351642');rect(x+2,y-3,2,4,'#351642')
   if(seen&&(k?big===1:small===1&&big===0))ring(x,y,13,'#ffdf91')
  })
  disc(cx,cy,7,'#ff892c')
  return push===.35?(on?'Small push, slow turn':'Small push'):push?(on?'Big push, fast turn':'Big push'):small===0?'Looking ahead':on?'On target':big===1?'Not far enough':'Too far'
 },
 beat:t=>({say:t<700?'Seen from above. The wedge is where you look':t<1600?'A small push turns slowly, for careful aim':t<2300?'Right on target':t<3200?'A big push turns fast, to look behind you':'Right on target again'})},
'Responsive controls':{still:2250,
 draw(on,time){
  dusk([9,104,48],[300,104,50]);ground(0,104,320)
  const frame=160,start=1500+(on?1:8)*frame,u=clamp((time-start)/1300),hit=2500
  const bonk=!on&&time>=hit
  let x=130,y=104-200*u*(1-u)
  if(bonk){const v=clamp((time-hit)/500);x=130-46*v;y=104-80*v*(1-v)}
  const log=bonk?Math.min(300,154+(time-hit)*.03):154+(hit-time)*.075
  if(log>-20){
   disc(Math.round(log),92,12,'#6b3f3a');disc(Math.round(log),92,9,'#a8694a')
   rect(log-1+6*Math.cos(-time/110),91+6*Math.sin(-time/110),4,4,'#6b3f3a');rect(log-1-6*Math.cos(-time/110),91-6*Math.sin(-time/110),4,4,'#6b3f3a')
  }
  drawFox(x,y,on?u>0&&u<1:bonk&&time<hit+500,0)
  if(bonk){burst(142,88,(time-hit)/350);stars(x,72,time)}
  return time<1500?'Waiting':on?(u===0?'Pressed':u<1?'Jumps at once':'Cleared it'):bonk?'Too slow':'Pressed, no reaction yet'
 },
 beat:t=>({say:t<1500?'A log is rolling in':t<1660?'Jump pressed':t<2500?'The fox moves on the very next frame':'One press, no waiting'})},
'Readability / telegraphing':{still:1950,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  const warn=clamp((time-1000)/1200),fall=clamp((time-2200)/170),walk=on?smooth(clamp((time-1500)/550)):0
  if(on&&warn>0&&fall<1){
   rect(118,108,64,6,'#120d26')
   for(let k=0;k<8;k++)if(k<8*Math.min(1,warn*1.15))rect(119+k*8,109,5,4,'#ffdf5a')
   for(const s of [116,182])rect(s,96,3,18,'#ffdf5a')
  }
  const x=150+86*walk
  drawFox(x,108,false,walk>0&&walk<1?time:0)
  const rest=on?108:88,tense=on?warn*(1-fall):0
  const ex=150+(time<1000?Math.sin((1000-time)/320)*46:0)+(tense>.3?Math.sin(time/18)*1.5:0),ey=52-10*smooth(tense)+(rest-52+10*smooth(tense))*fall*fall
  for(let k=0;k<5;k++)rect(ex-27+k*12,ey,6,4,'#e8dcff')
  rect(ex-30,ey-36,60,36,'#9b4fd0');rect(ex-30,ey-36,60,4,'#c98cf0')
  for(const s of [-1,1]){rect(ex+s*13-5,ey-23,10,9,'#fff');rect(ex+s*13-2,ey-19,5,5,'#351642');line(ex+s*20,ey-29,ex+s*6,ey-24,3,'#351642')}
  if(on&&warn>.1&&walk<.5&&!noted)write(150,82,'!','#ffdf5a',18)
  if(fall===1){dust(118,107,(time-2370)/400);dust(182,107,(time-2370)/400);if(!on)stars(150,46,time)}
  return time<1000?'Something overhead':fall===0?(on?'Warning':'Nothing to see'):fall<1?'Slam':on?'Dodged':'Squashed'
 },
 beat:t=>({say:t<1000?'Something is moving overhead':t<2200?'It shakes, and marks exactly where it will land':t<2400?'Slam':'Time enough to step away'})},
'Weight / heft':{still:2330,
 draw(on,time){
  const crouch=on?smooth(clamp((time-500)/500)):0,up=clamp((time-1000)/900),down=clamp((time-1900)/(on?260:1000)),after=time-(on?2160:2900)
  const h=up===0?0:down===0?46*(1-(1-up)**2):46*(1-(on?down**3:down))
  const jolt=on&&after>=0?Math.exp(-after/170):0
  ctx.save();if(!noted)ctx.translate(0,Math.round(6*jolt*Math.cos(after/28)))
  dusk([9,104,48],[300,104,50]);ground(0,104,320)
  const x=105+45*clamp((time-1000)/(on?1160:1900))
  if(on&&after>=0)for(const [dx,dy] of [[-34,4],[-46,9],[-58,6],[34,4],[47,8],[60,5]])line(x+dx*.75,104,x+dx,104+dy,2,'#120d26')
  const hop=on?clamp(after/520):0
  const squash=on?(up===0?9*crouch:after>=0?15*Math.exp(-after/230):0):0
  chunk(x,104-h,56+squash,50-squash,'#7d8bb8','#b8c6ee')
  if(on){dust(x-26,103,after/650);dust(x+26,103,after/650);dust(x,103,after/500)}
  for(let k=0;k<4;k++){const px=[40,58,218,206][k],b=on?clamp(after/(300+k*60)):0;rect(px,99-60*b*(1-b),6,5,'#ffca91')}
  paintFox(256,104-96*hop*(1-hop),hop>0&&hop<1,0)
  ctx.restore()
  return time<1000?(on&&crouch>0?'Straining to lift off':'Standing'):down===0?'Going up':after<0?(on?'Dropping':'Drifting down'):on?'Everything shakes':'Lands like a balloon'
 },
 beat:t=>({say:t<500?'A big stone block':t<1000?'It has to work to get off the ground':t<1900?'Up it goes':t<2160?'Down hard':'The ground, the pebbles and the fox all feel it'})},
'Inverse kinematics (IK) / foot planting':{still:1750,
 draw(on,time){
  dusk([9,116,48],[306,116,50])
  const floor=x=>x<92?116:x<134?100:x<176?84:x<222?100:116
  ;[[0,92],[92,134],[134,176],[176,222],[222,320]].forEach(([a,b])=>ground(a,floor(a),b-a))
  const at=ms=>{
   const b=44+ms*.048,feet=[0,22].map(o=>{const s=step(b+o,44,.42);return {x:s.x-o,y:floor(s.x-o),lift:s.lift*9}})
   return {b,feet,low:Math.max(...feet.map(f=>f.y))}
  }
  const {b,feet}=at(time)
  let hip=0
  for(let k=-4;k<=4;k++)hip+=(on?at(time+k*50).low:floor(b+k*3))/9
  const legs=feet.map(f=>({x:f.x,y:(on?f.y:hip)-f.lift-3,ok:on||Math.abs(f.y-hip)<3}))
  const top=hip-38
  legs.forEach((f,k)=>{
   const c=k?'#ff892c':'#b8481f'
   limb(b,top,f.x,f.y,20,-1,6,c)
   rect(f.x-5,f.y-2,14,5,c)
   if(on&&feet[k].lift<1)rect(f.x-6,f.y+3,16,2,'#59ffd2')
   if(!f.ok&&feet[k].lift<3){line(f.x-3,f.y-5,f.x+7,f.y+5,2,'#fff');line(f.x+7,f.y-5,f.x-3,f.y+5,2,'#fff')}
  })
  chunk(b,top+5,40,28,'#ff892c','#ffc27d')
  return on?'Each foot finds its step':legs.every(f=>f.ok)?'Fine while it’s flat':'Feet in the air or in the stone'
 },
 beat:t=>({say:t<700?'Walking on flat ground':t<3900?'Each leg bends until its foot rests on the step':'Flat again'})},
'Procedural animation':{still:2650,
 draw(on,time){
  dusk([9,112,48],[306,112,50]);ground(0,112,320)
  const drop=clamp((time-600)/500)**2,b=44+time*.045
  const bump=x=>Math.abs(x-178)<40?28*Math.sqrt(1-((x-178)/40)**2):0
  const floor=x=>112-(on?bump(x):0)
  const rock=()=>{const y=112-150*(1-drop);for(let x=-40;x<40;x+=2){const h=Math.round(28*Math.sqrt(1-(x/40)**2));rect(178+x,y-h,2,h,'#7a6a96');rect(178+x,y-h,2,3,'#c9b9e6');if(x%14===0&&h>14)rect(178+x,y-h+9,4,3,'#554d69')}}
  const crawler=()=>{
   let body=0;for(let k=-4;k<=4;k++)body+=floor(b+k*8)/9
   body-=24
   ;[-36,-15,15,36].forEach((rest,k)=>{
    const o=(k%2)*18,s=step(b+o,36,.35),x=s.x-o+rest,y=floor(x)-s.lift*9
    if(on&&s.lift<.01)rect(x-4,floor(x),9,2,'#59ffd2')
    limb(b+Math.sign(rest)*9,body,x,y-2,25,rest>0?1:-1,4,k%2?'#4fc7b0':'#7df6de')
   })
   disc(Math.round(b),Math.round(body),13,'#7df6de');disc(Math.round(b),Math.round(body)+4,9,'#4fc7b0');eyes(b+1,body-7);eyes(b+7,body-7)
  }
  if(on){rock();crawler()}else{crawler();rock()}
  dust(150,111,(time-1100)/400);dust(206,111,(time-1100)/400)
  const over=Math.abs(b-178)<72
  return time<600?'Walking':time<1100?'A rock drops in':over?(on?'Finding its own footing':'Same steps, straight through'):b<178?'Walking on':'Past the rock'
 },
 beat:t=>({say:t<600?'A crawler out for a walk':t<1100?'A rock nobody planned for':t<1500?'What will its legs do?':t<4500?'The code picks a new spot for every foot':'Over it'})},
'Ragdoll / active ragdoll':{still:2150,
 draw(on,time){
  dusk([9,62,30],[306,122,50])
  for(const [a,b] of [[0,120],[120,150],[150,180],[180,210],[210,320]])ground(a,stairs(a),b-a)
  const hit=time-1000
  const x=78+Math.min(0,hit)*.07
  chunk(x,62,26,26,'#ff892c','#ffc27d',hit>0?6*clamp(1-hit/500):0)
  const u=smooth(clamp(hit/1000))
  const pose=on?tumble[Math.min(379,Math.max(0,Math.floor(hit/18)))]:
   standing.map(([px,py])=>{const a=u*Math.PI/2;return [102+52*u+px*Math.cos(a)-py*Math.sin(a),62-3*u+px*Math.sin(a)+py*Math.cos(a)]})
  actor('body',pose[2][0],pose[2][1],()=>{
   for(const [i,j,w,c] of [[1,5,4,'#3fa892'],[5,7,4,'#3fa892'],[2,3,5,'#3fa892'],[3,9,5,'#3fa892'],[1,2,10,'#7df6de'],[2,4,5,'#59d9c0'],[4,10,5,'#59d9c0'],[1,6,4,'#59d9c0'],[6,8,4,'#59d9c0']])line(...pose[i],...pose[j],w,c)
   const [hx,hy]=pose[0];disc(Math.round(hx),Math.round(hy),7,'#7df6de')
   if(!ghostColor){rect(hx,hy-3,3,4,'#351642');rect(hx+4,hy-3,3,4,'#351642')}
  })
  burst(94,44,hit/350)
  return hit<0?'Standing':on?(hit<2400?'Tumbling':'Lying where it fell'):u<1?'Playing its one fall':'Lying on thin air'
 },
 beat:t=>({say:t<1000?'Standing at the top of the stairs':t<3400?'The body goes limp and bumps down step by step':'It ends up fitting the stairs'})},
'Juice':{plainFirst:true,still:2360,
 draw(on,time){
  const picks=[[900,102],[2250,183],[3550,261]],last=picks.findLast(([at])=>time>=at),age=last?time-last[0]:9999
  const kick=on&&age<220?1-age/220:0
  ctx.save();if(!noted)ctx.translate(Math.round(3*kick*Math.sin(age/14)),Math.round(3*kick*Math.cos(age/11)))
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  for(const [at,cx] of picks){
   const t=time-at,y=92
   if(t<0){const w=Math.round(6*Math.abs(Math.cos(time/260)))+2;for(let j=-8;j<=8;j++){const h=Math.round(w*Math.sqrt(1-(j/8.5)**2));rect(cx-h,y+j,h*2+1,1,'#ffd34d');if(Math.abs(j)<5)rect(cx-h/2,y+j,h,1,'#fff3b1')}}
   else if(on&&t<900){
    const pop=t<120?t/120:1-clamp((t-120)/300)
    if(t<420)disc(cx,y-Math.round(t/14),Math.round(6+9*pop),t<90?'#fff':'#ffd34d')
    burst(cx,y,t/550,'#fff3b1',46,12);burst(cx,y,t/750,'#59ffd2',30,9)
    if(t<260)ring(cx,y,10+t/7,'#fff')
    write(cx,y-30-26*(1-(1-t/900)**2),'+1','#fff',18)
   }
  }
  const x=36+.06*time,hop=on&&age<320?age/320:0
  drawFox(x,108-3.9*hop*(1-hop)*4,false,time)
  ctx.restore()
  return age>900?'Running':on?'Pop! +1':'Coin gone'
 },
 beat:t=>({say:t<900?'Running to pick up coins':t<1800?'A pop, sparks, a bounce and a tiny shake':'Same coin. It only feels better'})},
'Feedback layering (sound + visual + haptic)':{plainFirst:true,still:2230,
 draw(on,time){
  dusk([9,108,48]);ground(0,108,320)
  const hits=[900,2150,3400],last=hits.findLast(at=>time>=at),age=last===undefined?9999:time-last,next=hits.find(at=>time<at)??9999
  const wind=clamp(1-(next-time)/350),go=age<450?1-smooth(age/450):0,force=age<500?1-age/500:0
  const x=62-12*wind+18*go
  dummy(94+Math.round(9*force),108);chunk(x,108,32,32,'#ff892c','#ffc27d',-8*wind+8*go)
  burst(93,90,age/450,'#fff3b1',30)
  rect(158,0,162,142,'#17102e')
  const live=[true,on,on]
  live.forEach((lit,k)=>{if(lit&&force>0)rect(162,4+k*46,154,42,`rgba(255,223,145,${(.5*force).toFixed(2)})`)})
  const tint=k=>live[k]?'#fff6da':'#554d69'
  // See: an eye with a flash.
  for(let k=-14;k<=14;k++){const h=Math.round(9*(1-(k/15)**2));rect(196+k,25-h,1,h*2,tint(0))}
  disc(196,25,5,'#120d26');burst(262,25,age/450,'#fff3b1',12,8);if(age>=450)rect(260,23,4,4,'#554d69')
  // Hear: a speaker with sound waves.
  rect(182,65,9,12,tint(1));for(let k=0;k<11;k++)rect(191+k,65-k,1,12+k*2,tint(1))
  if(on&&force>0)for(let k=0;k<4;k++){const r=8+k*11+age/40;for(let a=-.6;a<=.6;a+=.12)rect(204+r*Math.cos(a),71+r*Math.sin(a),3,3,'#59ffd2')}
  else rect(222,70,76,2,'#554d69')
  // Feel: the controller, small.
  const buzz=on?force:0,gx=196+Math.round(5*buzz*Math.sin(time/13)),pad=tint(2)
  disc(gx-13,121,7,pad);disc(gx+13,121,7,pad);rect(gx-17,109,35,13,pad);rect(gx-13,113,7,3,'#120d26');rect(gx-11,111,3,7,'#120d26');rect(gx+9,113,4,4,'#120d26')
  for(let k=0;k<38;k++)rect(222+k*2,117+Math.round(14*buzz*Math.sin(k*1.9+time/20)*Math.sin(k/38*3.14)),2,on&&buzz>0?4:2,on&&buzz>0?'#ff9a52':'#554d69')
  return force>0?(on?'See it, hear it, feel it':'Only seen'):'Waiting'
 },
 beat:t=>({say:t<900?'Eyes, ears and hands are waiting':t<1500?'One hit reaches all three at the same instant':'You believe a hit that every sense agrees on'})},
'Haptics / rumble':{plainFirst:true,still:3560,
 draw(on,time){
  dusk([9,108,48]);ground(0,108,320)
  // Heavy, light, heavy.
  const lands=[[900,1],[2250,0],[3500,1]]
  let age=9999,heavy=1
  for(const [at,big] of lands)if(time>=at){age=time-at;heavy=big}
  const next=lands.find(([at])=>time<at),coming=next&&next[0]-time<600?1-(next[0]-time)/600:0
  const drop=(big,y)=>big?chunk(82,y,50,44,'#7d8bb8','#b8c6ee'):(rect(74,y-14,16,14,'#ffd34d'),rect(74,y-14,16,3,'#fff3b1'))
  if(coming)drop(next[1],108-130*(1-coming*coming))
  else if(age<750)drop(heavy,108)
  if(heavy){dust(56,107,age/450);dust(108,107,age/450)}else dust(82,107,age/300)
  rect(164,0,156,142,'#17102e')
  const length=heavy?750:380,buzz=on?(heavy?1:.4)*clamp(1-age/length):0
  gamepad(242,66,buzz,time,heavy)
  return buzz>.05?(heavy?'Strong shake':'Light tap'):age<length?'Nothing in your hands':'Still'
 },
 beat:t=>({say:t<900?'Something heavy is falling':t<2000?'A heavy landing shakes the controller hard':t<2900?'A small one is only a tap':'Your hands know how big it was'})},
'Adaptive triggers':{plainFirst:true,still:3500,
 draw(on,time){
  dusk([300,120,50]);rect(164,0,156,142,'#170e4399');rect(0,0,164,142,'#17102e')
  // Two shots. The finger pushes equally hard in both.
  const second=time>=1600,t=time-(second?1900:200),hold=second?2100:1100,fired=t-hold
  const pull=on?1-(1-clamp(t/(second?1900:1000)))**2:clamp(t/130),p=fired<0?clamp(pull):1-clamp(fired/120)
  const draw=fired<0?(on?p:clamp(t/(second?1900:1000))):0
  // The shell, then the trigger swinging into it, with a spring between them.
  const a=.62-.8*p,px=70,py=30,tx=px+66*Math.sin(a),ty=py+66*Math.cos(a),mx=px+44*Math.sin(a),my=py+44*Math.cos(a)
  rect(0,18,58,106,'#e6dcff');rect(0,18,58,5,'#fff');rect(52,18,26,16,'#e6dcff')
  const force=on&&fired<0?p:0,hot=force>.66?'#ff6b3d':force>.33?'#ff9a52':force>0?'#ffdf91':'#8577b8'
  for(let k=0;k<=24;k++)rect(58+(mx-60)*k/24,my+(k%4<2?-1:1)*(k%2?3:7),on?4:2,on?4:2,on?hot:'#554d69')
  line(px,py,tx,ty,10,'#8577b8');line(px+2,py,tx+2,ty,4,'#c9bfe6');disc(px,py,6,'#554d69')
  const shake=force>.6?Math.round(Math.sin(time/16)*1.5):0
  const fx=fired<0&&t>0?mx+13+shake:mx+30
  line(fx,my,154,my+(154-fx)*.17,18,'#ffb98a');disc(Math.round(fx),Math.round(my),9,'#ffb98a');rect(fx-5,my-7,8,6,'#ffe0c8')
  // How hard the trigger pushes back.
  for(let k=0;k<3;k++){
   const lit=force>k*.3+.04,x=84+k*19
   for(let j=0;j<8;j++)rect(x+j,118-(8-j),2,(8-j)*2,lit?hot:'#372c66')
   rect(x-6,115,7,6,lit?hot:'#372c66')
  }
  // The bow it controls.
  const bx=258,by=72,pullx=bx-10-38*draw
  for(let k=-10;k<=10;k++)rect(bx+16-k*k*(.2+.08*draw),by+k*(4.6-.5*draw),5,6,'#c97b43')
  const end=[bx-6-8*draw,42-5*draw]
  line(end[0],by-end[1],pullx,by,1.5,'#fff6da');line(end[0],by+end[1],pullx,by,1.5,'#fff6da')
  const fly=fired>0?fired*.5:0,ax=pullx+fly
  if(t>0&&ax<330||t<=0){line(ax,by,ax+54,by,3,'#fff6da');for(let k=0;k<6;k++)rect(ax+54+k,by-6+k,2,12-k*2,'#59ffd2');rect(ax,by-4,8,8,'#ff9a52')}
  return t<=0?'Ready':fired<0?(on?'Pushes back harder and harder':'Goes in with no effort'):'Let go'
 },
 beat:t=>({say:t<1600?'The trigger on the controller draws the bow':t<4000?'The further you draw, the harder the trigger pushes back':'Let go, and the push is gone'})},
'Depth of Field (DoF)':{plainFirst:true,still:2500,
 draw(on,time){
  // The focus sits on the fox, then moves to the lantern up close.
  const shift=smooth(clamp((time-3100)/500)),near=on?1-shift:0,mid=on?shift:0
  layer(on?2.2+shift*1.6:0,landscape,true)
  layer(mid*3,()=>{pine(250,112,60,'#29204d');ground(0,112,320);paintFox(168,112,false,0)})
  layer(near*5,()=>{lantern(56,142,7);for(let k=0;k<9;k++)line(96+k*7,142,92+k*7+k%3*5,126-k%4*4,3,'#120d26')})
  if(on){if(shift<.5)corners(140,84,58,34);else corners(24,28,64,84)}
  return !on?'Everything is sharp':shift<.5?'Focus on the fox':'Focus on the lantern'
 },
 beat:t=>({say:t<3100?'Only the fox is sharp. Near and far go soft':'Move the focus, and your eye goes along'})},
'Motion Blur':{plainFirst:true,still:2150,
 draw(on,time){
  dusk([9,108,48],[300,108,50]);ground(0,108,320);dummy(150,108)
  const at=ms=>-50+(ms%1200)*.4,smear=on?48:0
  if(noted)return
  const {canvas}=picture(()=>{paintFox(100,102,true,0)}),x=at(time)-100
  const n=on?12:1
  ctx.save();ctx.globalAlpha=on?.2:1
  for(let k=0;k<n;k++)ctx.drawImage(canvas,Math.round(x-smear*k/n),0)
  ctx.restore()
  return at(time)>360?'Gone past':on?'Smeared along its path':'Sharp at every step'
 },
 beat:()=>({say:'The fast fox leaves a smear. The block stands still and stays sharp'})},
'Chromatic Aberration':{plainFirst:true,still:2400,
 draw(on,time){
  develop(()=>{
   dusk();ground(0,108,320);rect(0,0,320,142,'#120d2666')
   for(const x of [12,40,68,246,274,302]){rect(x-3,34,6,74,'#fff6da');rect(x-8,28,16,6,'#fff6da')}
   paintFox(110+time*.02,108,false,time)
  },(from,to)=>{
   for(let y=0;y<142;y++)for(let x=0;x<320;x++){
    const dx=(x-160)/160,dy=(y-71)/160,far=on?3*(dx*dx+dy*dy):0,i=(y*320+x)*4
    // Red lands a little further out, blue a little further in.
    const pick=s=>(Math.min(141,Math.max(0,Math.round(y-dy*far*s)))*320+Math.min(319,Math.max(0,Math.round(x-dx*far*s))))*4
    to[i]=from[pick(1)];to[i+1]=from[i+1];to[i+2]=from[pick(-1)+2];to[i+3]=255
   }
  })
  return on?'Colours split at the edges':'Clean edges'
 },
 beat:()=>({say:'Look at the white posts. Red and blue drift apart towards the edges, not in the middle'})},
'Film Grain':{plainFirst:true,still:2400,
 draw(on,time){
  const shot=Math.floor(time/42)
  develop(()=>{dusk([9,108,48],[300,108,50]);ground(0,108,320);drawFox(60+time*.04,108,false,time)},eachPixel((r,g,b,to,i,x,y)=>{
   let noise=0
   if(on){
    let h=Math.imul(x+y*320+shot*7919,0x9e3779b1);h=Math.imul(h^h>>>15,0x85ebca6b);h^=h>>>13
    const light=(r*.3+g*.6+b*.1)/255
    noise=((h>>>0)/4294967296-.5)*(26+90*light*(1-light)*2)
   }
   to[i]=r+noise;to[i+1]=g+noise;to[i+2]=b+noise
  }))
  return on?'Fine moving specks':'Perfectly smooth'
 },
 beat:()=>({say:'Tiny specks that change on every frame, like old film'})},
'Lens Flare':{plainFirst:true,still:2100,
 draw(on,time){
  if(noted)return
  const pan=time/4800,sun=252-80*pan,tower=520-.095*time,cover=clamp((22+13-Math.abs(tower-sun))/26),shine=on?1-cover:0
  ctx.save();ctx.translate(-Math.round(80*pan),0);landscape();ctx.restore()
  disc(Math.round(sun),38,20,'#ffebae')
  ground(0,116,320);rect(tower-22,14,44,102,'#1d1533');for(let k=-22;k<22;k+=11)rect(tower+k,8,6,7,'#1d1533');rect(tower-4,34,8,14,'#ffdf5a')
  if(shine>0){
   ctx.save();ctx.globalCompositeOperation='lighter'
   const glow=ctx.createRadialGradient(sun,38,0,sun,38,80);glow.addColorStop(0,`rgba(255,225,160,${.75*shine})`);glow.addColorStop(1,'rgba(255,150,80,0)')
   ctx.fillStyle=glow;ctx.fillRect(0,0,320,142)
   for(let k=0;k<8;k++){const a=k*Math.PI/8+.2,r=(k%2?46:88)*shine;line(sun-r*Math.cos(a),38-r*Math.sin(a),sun+r*Math.cos(a),38+r*Math.sin(a),1,`rgba(255,230,170,${.4*shine})`)}
   // Spots of light bounce between the pieces of glass, on a line through the middle of the picture.
   for(const [k,r,c] of [[.45,7,'255,170,90'],[.8,4,'120,255,210'],[1.35,13,'110,150,255'],[1.7,7,'255,120,190'],[2.15,20,'90,230,190']])disc(Math.round(sun+(160-sun)*k),Math.round(38+33*k),r,`rgba(${c},${.38*shine})`)
   ctx.restore()
  }
  return !on?'Just a bright sun':cover>.9?'Sun covered, flare gone':'Streaks and spots'
 },
 beat:t=>({say:t<3000?'Spots of light on a line from the sun, swinging as the camera turns':t<3850?'Cover the sun and they all go out':'And back again'})},
'Lens Distortion':{plainFirst:true,still:2400,
 draw(on,time){
  develop(()=>{
   rect(0,0,320,142,'#3a2a63')
   for(let y=0;y<142;y+=20)for(let x=0;x<340;x+=32)rect(x-(y/20%2)*16+1,y+1,30,18,(x*7+y*3)%5<2?'#613e80':'#553672')
   for(const x of [36,284])rect(x-4,0,8,142,'#fff6da')
   rect(0,14,320,6,'#fff6da');rect(0,106,320,36,'#211934');rect(0,106,320,3,'#ffca91')
   paintFox(70+time*.035,106,false,time)
  },(from,to)=>{
   const k=.62,edge=1+k*(1+(71/160)**2)
   for(let y=0;y<142;y++)for(let x=0;x<320;x++){
    const dx=(x-159.5)/160,dy=(y-70.5)/160,s=on?(1+k*(dx*dx+dy*dy))/edge:1,i=(y*320+x)*4
    const j=(Math.round(70.5+dy*160*s)*320+Math.round(159.5+dx*160*s))*4
    to[i]=from[j];to[i+1]=from[j+1];to[i+2]=from[j+2];to[i+3]=255
   }
  })
  return on?'Straight lines bulge':'Straight lines stay straight'
 },
 beat:()=>({say:'The posts and beams are straight. The lens bends them outwards'})},
'Color Grading':{plainFirst:true,still:2300,
 draw(on,time){
  // One recipe per mood: what to multiply red, green and blue by, and the colour that creeps into the shadows.
  const looks=[['Warm and cosy',[1.3,1.02,.62],[34,8,0]],['Cold and lonely',[.55,.85,1.25],[0,10,40]],['Something is wrong',[.7,1.2,.5],[6,26,0]]]
  const n=time<2650?0:time<3700?1:2,[mood,mul,add]=looks[n]
  develop(()=>{dusk([9,108,48],[300,108,50]);ground(0,108,320);drawFox(50+time*.045,108,false,time)},eachPixel((r,g,b,to,i)=>{
   // Start from a plain grey-ish picture, like footage before anyone has touched it.
   const grey=r*.35+g*.5+b*.15,flat=[r,g,b].map(v=>40+(grey+(v-grey)*.35)*.72)
   for(let c=0;c<3;c++){const v=flat[c]/255;to[i+c]=on?255*(v*v*(3-2*v)*.55+v*.45)*mul[c]+add[c]*(1-v):flat[c]}
  }))
  if(on)for(let k=0;k<3;k++){rect(134+k*18,122,16,12,k===n?'#fff':'#120d26');rect(136+k*18,124,12,8,['#ff9a52','#5a9bff','#7fd04a'][k])}
  return on?mood:'Straight from the camera'
 },
 beat:t=>({say:t<2650?'Same place, painted warm':t<3700?'Painted cold, it feels lonely':'Painted green, something is wrong'})},
'Auto-Exposure / Eye Adaptation':{still:3500,
 draw(on,time){
  if(noted)return
  const go=smooth(clamp((time-900)/900)),cam=Math.round(330*go),wall=330-cam
  // The picture's brightness follows the scene, but only after a moment.
  const gain=on&&time>1500?1+3.2*Math.exp(-(time-1500)/520):4.2
  develop(()=>{
   if(wall<320){ctx.save();ctx.translate(wall,0);landscape();pine(290,112,50,'#29204d');ground(0,112,320);ctx.restore()}
   if(wall>0){
    ctx.save();ctx.beginPath();ctx.rect(0,0,wall,142);ctx.clip()
    rect(0,0,wall,142,'#5a4a86');for(let k=0;k<26;k++)rect(k*71%330-cam,k*37%100,22+k%4*7,7,k%2?'#6b5a9c':'#4c3d76')
    for(let k=0;k<12;k++)for(let j=0;j<18+k*7%14;j++)rect(k*30-cam+j*.4,j,Math.max(1,14-j*.8),1,'#352857')
    ground(0,112,wall);ctx.restore()
   }
   paintFox(150,112,false,time>900&&time<1800?time:0)
  },eachPixel((r,g,b,to,i,x)=>{const k=gain*(x<wall?.24:1);to[i]=r*k;to[i+1]=g*k;to[i+2]=b*k}))
  // An eye whose pupil lets in as much light as the picture does.
  rect(8,8,56,34,'#120d26')
  for(let k=-22;k<=22;k++){const h=Math.round(12*(1-(k/23)**2));rect(36+k,25-h,1,h*2,'#fff6da')}
  disc(36,25,10,'#ff9a52');disc(36,25,Math.round(2+6*(gain-1)/3.2),'#120d26')
  return go<.3?'In a dark cave':!on?'Blinded for good':gain>2?'Too bright at first':'Eyes have adjusted'
 },
 beat:t=>({say:t<1000?'In a cave, the pupil is wide open':t<2000?'Out into the sun. Blinding at first':'The pupil shrinks, and the world comes back'})},
'Tone Mapping':{plainFirst:true,still:2600,
 draw(on,time){
  const power=3.3+.5*Math.sin(time/480)
  develop(()=>{
   dusk([9,112,48],[306,112,44]);ground(0,112,320)
   // A ball of fire with plenty of detail inside, much brighter than a screen can show.
   disc(160,62,36,'#8a3a12');disc(160,62,31,'#b85a1c');disc(160,62,23,'#d98a34');disc(160,62,13,'#f0c070')
   for(let k=0;k<5;k++)for(let r=8;r<34;r+=1.5){const a=k*1.257+r*.07+time/900;rect(160+r*Math.cos(a),62+r*Math.sin(a),3,3,'#6e2408')}
   paintFox(78,112,false,0)
  },eachPixel((r,g,b,to,i,x,y)=>{
   const far=Math.hypot(x-160,y-62),k=power*(far<37?2.4:clamp(1.25-far/210))
   const light=(r*.3+g*.59+b*.11)/255*k
   // Squeeze the bright end so it fits. The same curve leaves the dark end nearly alone.
   const s=on?k*(1+light/26)/(1+light*1.1):k
   to[i]=r*s;to[i+1]=g*s;to[i+2]=b*s
  }))
  return on?'Bright, with the detail still there':'Burnt out to flat colour'
 },
 beat:()=>({say:'The fire is brighter than the screen can go. Look for the swirls inside it'})},
'HDR Rendering':{plainFirst:true,still:2800,
 draw(on,time){
  // The camera is turned down three times. What was stored above white decides what comes back.
  const t=time%1600,down=smooth(clamp((t-350)/500)),open=1/(1+6*down)
  develop(()=>{dusk([9,108,48],[300,108,50]);ground(0,108,320);disc(252,38,12,'#fff6da');paintFox(120,108,false,0)},eachPixel((r,g,b,to,i,x,y)=>{
   const k=7*(Math.hypot(x-252,y-38)<20?1.25:1)
   ;[r,g,b].forEach((v,c)=>{const light=toLight(v)*k;to[i+c]=toScreen(on?light*open:Math.min(1,light)*open)})
  }))
  rect(98,122,124,14,'#120d26');rect(118,128,84,2,'#8577b8');disc(108,129,2,'#a79fbd');disc(212,129,4,'#ffdf91');rect(198-80*down,124,6,10,'#59ffd2')
  return down<.1?'Too bright':down<1?'Turning it down':on?'The sunset was there all along':'Only grey is left'
 },
 beat:t=>({say:t%1600<400?'Both pictures start out too bright':t%1600<850?'Turn the brightness down':'Only the one that kept the real numbers gets its sky back'})},
'ACES':{plainFirst:true,still:2500,
 draw(on,time){
  const fire=1+.12*Math.sin(time/110)+.08*Math.sin(time/47)
  develop(()=>{
   dusk([9,112,54],[40,112,34],[300,112,56]);ground(0,112,320);paintFox(110,112,false,0)
   for(let k=0;k<4;k++){const h=[34,26,18,10][k]*fire;for(let j=0;j<h;j++){const w=(h-j)*.55*Math.sin(Math.min(1.57,j*.25+.7));rect(196-w+Math.sin(time/90+j*.3)*j*.06,110-j,w*2,1,['#d8380c','#ff7a18','#ffb52e','#fff0a0'][k])}}
   line(182,111,210,108,4,'#4a2a26');line(182,108,210,111,4,'#33202a')
  },eachPixel((r,g,b,to,i,x,y)=>{
   const near=Math.hypot(x-196,y-96),hot=y>70&&y<111&&r>200&&Math.abs(x-196)<(y-66)*.5?3:Math.hypot(x-252,y-38)<20?2:0,k=1.5+hot+1.6*Math.exp(-near*near/1800)
   const c=[r,g,b].map(v=>toLight(v)*k),out=on?acesLook(...c.map(v=>v*1.25)):c.map(v=>toScreen(v/(1+v)))
   to[i]=out[0];to[i+1]=out[1];to[i+2]=out[2]
  }))
  return on?'Dark darks, rich colours':'Flat and milky'
 },
 beat:()=>({say:'The same light. ACES gives it deep shadows and strong, film-like colours'})},
'Filmic Tone Curve':{plainFirst:true,still:2700,
 draw(on,time){
  const curve=v=>on?1.1*v**1.9/(v**1.9+.75):Math.min(1,v)
  const run=(time%3200)/3200,at=2.4*(run<.5?run*2:2-run*2)
  develop(()=>{ctx.translate(-150,0);landscape();ctx.translate(150,0);pine(9,112,54,'#29204d');pine(40,112,34,'#29204d');ground(0,112,320);disc(102,38,14,'#ffd07a');disc(102,38,8,'#ffb858');paintFox(140,112,false,0)},eachPixel((r,g,b,to,i,x,y)=>{
   const k=Math.hypot(x-102,y-38)<21?3:2.1;[r,g,b].forEach((v,c)=>{to[i+c]=toScreen(curve(toLight(v)*k))})
  }))
  // The curve itself. Left is dark, right is bright, up is how bright it ends up.
  rect(200,0,120,142,'#120d26');for(let k=0;k<96;k++){const v=toScreen(k/96)|0;rect(208+k,124,1,6,`rgb(${v},${v},${v})`)}
  rect(208,44,96,1,'#554d69')
  let was
  for(let k=0;k<=96;k++){const y=120-76*Math.min(1,curve(k/40));if(k)line(207+k,was,208+k,y,2,on?'#59ffd2':'#ff9a52');was=y}
  disc(Math.round(208+at*40),Math.round(120-76*Math.min(1,curve(at))),4,'#fff')
  return on?'Bends gently at both ends':'Runs straight into the ceiling'
 },
 beat:()=>({say:'A straight line hits the ceiling, and the sun goes flat. The S-shaped curve eases in, and also makes the darks darker'})},
'AgX':{plainFirst:true,still:2400,
 draw(on,time){
  const power=26+10*Math.sin(time/420),lamps=[[62,[1,.012,.004]],[160,[.006,1,.012]],[258,[.006,.014,1]]]
  squares(2,(x,y)=>{
   const c=[.012,.009,.03]
   for(const [at,hue] of lamps){const d=Math.hypot(x-at,y-62)/20,k=power*Math.exp(-d*d*1.5)+.5/(1+d*d);for(let n=0;n<3;n++)c[n]+=hue[n]*k*.8}
   return on?agxLook(...c):c.map(toScreen)
  })
  for(const [at] of lamps)rect(at-1,0,2,28,'#0b0818')
  ground(0,122,320);paintFox(116,122,false,0)
  return on?'Bright colours fade to white':'Bright colours turn into flat blobs'
 },
 beat:()=>({say:'Three very bright lamps. With AgX each one glows white-hot in the middle and keeps its own colour around it'})},
'LUTs':{plainFirst:true,still:2500,
 draw(on,time){
  if(noted)return
  const second=time>=3200,look=(r,g,b)=>!on?[r,g,b]:second?[g*1.1+20,r*.72+b*.2,b*.35]:[b*.55,g*.75+r*.2,r*.75+70]
  develop(()=>{dusk([9,112,54],[190,112,40]);ground(0,112,320);paintFox(120,112,false,0)},eachPixel((r,g,b,to,i)=>{const c=look(r,g,b);to[i]=c[0];to[i+1]=c[1];to[i+2]=c[2]}))
  // The table: every colour has its own square, and the square holds the colour to use instead.
  const own=[[255,135,55],[255,150,142],[146,83,158],[97,62,128],[58,42,99],[57,49,121],[255,202,145],[41,32,77]]
  const table=[...own,...Array.from({length:28},(_,k)=>[60+k*53%190,40+k*31%170,60+k*71%180])]
  const cell=k=>[214+k%6*16,36+Math.floor(k/6)*16]
  rect(210,32,100,100,'#120d26');table.forEach((c,k)=>{const [x,y]=cell(k);rect(x,y,14,14,`rgb(${look(...c).map(v=>Math.min(255,v)|0)})`)})
  const n=Math.floor(time/530)%3,[px,py,k]=[[118,101,0],[150,66,2],[60,92,4]][n],[cx,cy]=cell(k)
  line(px+6,py,cx,cy+7,1,'#fff');ring(px,py,7,'#fff',2,.3)
  rect(cx-2,cy-2,18,2,'#fff');rect(cx-2,cy+14,18,2,'#fff');rect(cx-2,cy,2,14,'#fff');rect(cx+14,cy,2,14,'#fff')
  return !on?'Each colour points to itself':second?'Another table, another look':'Each colour is swapped for its square'
 },
 beat:t=>({say:t<3200?'Every colour in the picture is looked up in the table and swapped':'Change the table, and the whole picture follows'})},
'EV100 Exposure':{plainFirst:true,still:2600,
 draw(on,time){
  const places=[['15',9],['7',1],['−2',.012]]
  develop(()=>{
   rect(0,0,106,118,'#79b7ee');disc(82,20,9,'#fff3b8');for(let x=0;x<106;x+=2)rect(x,70+8*Math.sin(x*.06),2,60,'#6fae52');rect(0,104,106,14,'#4f8a44');pine(16,104,40,'#2f6a45')
   ctx.save();ctx.beginPath();ctx.rect(107,0,106,118);ctx.clip();ctx.translate(-108,-4);room();ctx.restore()
   rect(214,0,106,118,'#24315f');disc(294,40,9,'#dfe8ff');for(let x=214;x<320;x+=2)rect(x,74+6*Math.sin(x*.05),2,60,'#1b2650');pine(228,106,50,'#121a3a');pine(304,106,34,'#121a3a');rect(214,104,106,14,'#2d3b6d')
   for(let k=0;k<3;k++)paintFox([62,172,264][k],104,false,0)
  },eachPixel((r,g,b,to,i,x)=>{const k=on?1:places[Math.min(2,Math.floor(x/107))][1];to[i]=toScreen(toLight(r)*k);to[i+1]=toScreen(toLight(g)*k);to[i+2]=toScreen(toLight(b)*k)}))
  rect(0,118,320,24,'#120d26');rect(106,0,1,142,'#120d26');rect(213,0,1,142,'#120d26')
  places.forEach(([value],k)=>write(53+k*107,135,'EV '+(on?value:'7'),on?'#59ffd2':'#ff9a52',13))
  return on?'Each place gets its own number':'One number for everything'
 },
 beat:()=>({say:'Sunshine, a lit room and moonlight. Each has a known number, and with it each one comes out right'})},
'Local Exposure':{plainFirst:true,still:2700,
 draw(on,time){
  if(noted)return
  const inside=time%1600>=800,mouth=y=>206+((y-60)/9)**2*.9+3*Math.sin(y*.5)
  develop(()=>{
   landscape();pine(296,112,50,'#29204d')
   for(let y=0;y<142;y++)rect(0,y,mouth(y),1,'#6b5a9c')
   for(let k=0;k<34;k++){const x=chance(k,1)*172,y=chance(k,2)*100;rect(x,y,18+k%4*6,6,k%2?'#7d6bb0':'#584984')}
   ground(0,112,320);rect(58,94,30,18,'#a8642e');rect(58,94,30,3,'#ffd34d');rect(70,99,6,6,'#ffd34d');rect(58,102,30,2,'#6a3a1c')
   paintFox(130,112,false,0)
  },eachPixel((r,g,b,to,i,x,y)=>{
   const cave=x<mouth(Math.min(y,111)),k=on?1:cave?(inside?1:.035):(inside?9:1)
   to[i]=toScreen(toLight(r)*k);to[i+1]=toScreen(toLight(g)*k);to[i+2]=toScreen(toLight(b)*k)
  }))
  return on?'Both can be seen at once':inside?'Outside is burnt white':'The cave is black'
 },
 beat:()=>({say:'One brightness has to pick: the cave or the view outside. With it, each part gets its own'})},
'Anamorphic Flare':{plainFirst:true,still:3000,
 draw(on,time){
  if(noted)return
  const s=.35+.65*smooth(time/4800),y=100-6*s,x=160+14*Math.sin(time/900)
  town();rect(0,96,320,46,'#17112e');for(let k=0;k<5;k++){const d=((k*.2+time/6000)%1)**2;rect(160-2-5*d,98+44*d,4+10*d,1+6*d,'#8577b8')}
  rect(x-34*s,y-26*s,68*s,26*s,'#0b0818');rect(x-24*s,y-42*s,48*s,18*s,'#0b0818');rect(x-20*s,y-38*s,40*s,12*s,'#3a3168')
  const lights=[x-25*s,x+25*s],ly=y-14*s
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(const lx of lights){
   const glow=ctx.createRadialGradient(lx,ly,0,lx,ly,26*s);glow.addColorStop(0,'rgba(255,245,220,.9)');glow.addColorStop(1,'rgba(255,220,150,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,320,142)
   if(on)for(const [h,a] of [[9*s,.2],[4*s,.4],[1.6,.9]]){
    const g=ctx.createLinearGradient(lx-230*s,0,lx+230*s,0);g.addColorStop(0,'rgba(60,130,255,0)');g.addColorStop(.5,`rgba(110,190,255,${a})`);g.addColorStop(1,'rgba(60,130,255,0)');ctx.fillStyle=g;ctx.fillRect(0,ly-h/2,320,h)
   }
  }
  ctx.restore();for(const lx of lights)disc(Math.round(lx),Math.round(ly),Math.round(5*s),'#fffdf0')
  return on?'Long blue streaks':'Just two headlights'
 },
 beat:()=>({say:'Every bright light pulls out into a thin blue line, straight across the picture'})},
'Bokeh':{plainFirst:true,still:2500,
 draw(on,time){
  if(noted)return
  const round=time>=3200,drift=time*.006
  layer(4,()=>town(drift),true)
  for(let k=0;k<22;k++){
   const x=(k*137+chance(k,5)*40)%350-15-drift*(1+k%3*.4),y=14+chance(k,9)*82,r=8+k%4*2.5,c=['255,190,90','255,110,130','110,220,255','255,240,190'][k%4]
   if(on){polygon(x,y,r,round?28:6,`rgba(${c},.34)`,.3);if(!noted){ctx.strokeStyle=`rgba(${c},.75)`;ctx.lineWidth=1.5;ctx.stroke()}}
   else{const g=ctx.createRadialGradient(x,y,0,x,y,r*1.5);g.addColorStop(0,`rgba(${c},.55)`);g.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=g;ctx.fillRect(x-40,y-40,80,80)}
  }
  ground(0,116,320);scaled(170,116,2,()=>paintFox(0,0,false,0))
  // The opening in the lens gives the lights their shape.
  if(on){disc(292,122,15,'#120d26');ring(292,122,14,'#a79fbd',2,.1);polygon(292,122,9,round?28:6,'#fff6da',.3)}
  return !on?'Smudges of light':round?'Round opening, round lights':'Six-sided opening, six-sided lights'
 },
 beat:t=>({say:t<3200?'Lights far out of focus take the shape of the hole in the lens. This one has six sides':'A round hole gives round lights'})},
'Per-Object Motion Blur':{plainFirst:true,still:2150,
 draw(on,time){
  if(noted)return
  dusk([9,112,40]);dummy(142,112)
  const copies=(n,paint)=>{ctx.save();if(on)ctx.globalAlpha=.26;for(let k=on?n:0;k>=0;k--)paint(k/n);ctx.restore()}
  // A pinwheel turning, a block falling and a fox running. Each one smears along its own path.
  line(74,112,74,60,4,'#4a2f63')
  copies(12,u=>{for(let k=0;k<4;k++){const a=time/170-u*1.3+k*Math.PI/2;line(74,58,74+32*Math.cos(a),58+32*Math.sin(a),7,'#ff6b9a');line(74,58,74+30*Math.cos(a+.2),58+30*Math.sin(a+.2),3,'#ffd34d')}})
  disc(74,58,4,'#fff6da')
  const drop=(time%1200)*.127-40;copies(10,u=>chunk(212,Math.min(112,drop-u*46),24,24,'#7d8bb8','#b8c6ee'))
  ground(0,112,320)
  copies(12,u=>paintFox(-40+(time%1200)*.36-u*46,112,true,0))
  return on?'Each smears its own way':'Everything is sharp'
 },
 beat:()=>({say:'The wheel smears round, the block smears down, the fox smears sideways. What stands still stays sharp'})},
'Sharpening':{plainFirst:true,still:2400,
 draw(on,time){
  if(noted)return
  develop(()=>{dusk([14,120,70],[296,120,64]);ground(0,120,320);scaled(170+4*Math.sin(time/900),120,4,()=>paintFox(0,0,false,0))},(from,to)=>{
   let soft=from;for(let k=0;k<6;k++)soft=soften(soft)
   const softer=on?soften(soften(soften(soft))):soft
   for(let i=0;i<to.length;i++)to[i]=i%4===3?255:soft[i]+(soft[i]-softer[i])*4
  })
  return on?'Edges are crisp':'A little soft everywhere'
 },
 beat:()=>({say:'Look at the fox’s outline and the trees. Every edge gets a push: its light side lighter, its dark side darker'})},
'Physical Camera (Aperture, Shutter, ISO)':{plainFirst:true,still:2400,
 draw(on,time){
  if(noted)return
  const starts=[0,1600,2650,3700],n=starts.findLastIndex(at=>time>=at),kind=Math.max(0,n-1),up=smooth(clamp((time-starts[n]-150)/500))
  const blur=on&&kind===0?up:0,drag=on&&kind===1?up:0,grain=on&&kind===2?up:0
  layer(blur*3.5,()=>{landscape();pine(30,106,54,'#29204d');pine(286,106,60,'#29204d')},true)
  ground(0,106,320)
  const x=30+(time%1600)*.16
  ctx.save();if(drag)ctx.globalAlpha=.24;for(let k=drag?11:0;k>=0;k--)paintFox(x-k*5*drag,106,true,time);ctx.restore()
  rect(0,0,320,142,`rgba(8,4,24,${.62*(1-up)})`)
  if(grain)for(let y=0;y<112;y+=2)for(let q=0;q<320;q+=2){const v=chance(q,y,Math.floor(time/60))-.5;rect(q,y,2,2,v>0?`rgba(255,255,255,${v*.6*grain})`:`rgba(0,0,0,${-v*.75*grain})`)}
  rect(0,112,320,30,'#120d26')
  if(!on){rect(110,126,100,3,'#8577b8');disc(98,127,3,'#a79fbd');disc(222,127,5,'#ffdf91');rect(110+92*up,121,8,13,'#ff9a52')}
  else['OPENING','TIME','ISO'].forEach((label,k)=>{
   const live=k===kind,c=live?'#59ffd2':'#8577b8',cx=26+k*108,u=live?up:0
   if(k===0){disc(cx,127,11,c);polygon(cx,127,3+6*u,6,'#120d26')}
   if(k===1){disc(cx,127,11,c);disc(cx,127,9,'#120d26');for(let a=0;a<.6+5*u;a+=.12)line(cx,127,cx+8*Math.sin(a),127-8*Math.cos(a),2,c)}
   if(k===2)for(let j=0;j<20;j++)rect(cx-11+chance(j,1)*20,117+chance(j,2)*19,2+u,2+u,c)
   write(cx+44,131,label,c,11)
  })
  return !on?(up<.5?'Turning it up':'Brighter, and nothing else changes'):up<.5?['Opening the lens','Letting light in for longer','Turning up the ISO'][kind]:['Brighter, soft background','Brighter, movement smears','Brighter, grainy'][kind]
 },
 beat:t=>({say:t<2650?'Open the lens wider: more light, but the background goes soft':t<3700?'Let light in for longer: brighter, but moving things smear':'Turn up the ISO: brighter, but grainy'})},
'Cine Camera':{plainFirst:true,still:2700,
 draw(on,time){
  if(noted)return
  if(!on){
   dusk([9,108,48],[300,108,50]);ground(0,108,320);paintFox(140,108,false,0);dummy(186,108)
   for(let k=0;k<3;k++){rect(10+k*14,118,10,10,'#ff6b6b');rect(12+k*14,120,3,3,'#ffd0d0')};rect(250,122,60,8,'#120d26');rect(252,124,40,4,'#59ffd2')
   return 'The view you play in'
  }
  const push=time/4800
  layer(4,()=>scaled(-70-24*push,-52-10*push,1.75+.15*push,()=>{landscape();pine(60,112,50,'#29204d')}),true)
  layer(2.2,()=>scaled(268+10*push,150,3+.3*push,()=>dummy(-14,0)))
  scaled(134-6*push,132+3*push,4.4+.5*push,()=>paintFox(0,0,false,0))
  rect(0,0,320,17,'#000');rect(0,125,320,17,'#000');write(160,137,'50mm   f/2','#8f88a8',9)
  return 'Framed like a film'
 },
 beat:()=>({say:'The same meeting, shot like a film: a 50 mm lens close in, a soft background and a wide frame'})},
'Focal Length / Sensor Size':{still:3300,
 draw(on,time){
  if(noted)return
  const u=on?smooth(clamp((time-900)/1900)):0,zoom=1+2.54*u,mm=Math.round(24*zoom)
  scaled(160-240*zoom,84+104*u-84*zoom,zoom,landscape)
  ground(0,104,320);scaled(166,104,1.5,()=>paintFox(0,0,false,0))
  // Seen from the side: the camera walks back while its view gets narrower.
  rect(0,114,320,28,'#120d26')
  const cam=146-61*u,far=250,half=v=>(v-cam)*10/(170-cam)
  for(let x=cam;x<far;x+=2)rect(x,128-Math.min(12,half(x)),2,2*Math.min(12,half(x)),'#59ffd233')
  rect(cam-14,123,12,10,'#fff6da');rect(cam-3,125,4+5*u,6,'#fff6da');rect(166,122,8,11,'#ff8737');for(let j=0;j<14;j++)rect(240-j*.6,121+j,j*1.2+1,1,'#955390')
  write(286,132,mm+' mm',on?'#59ffd2':'#ff9a52',12)
  return on?(u===0?'Short lens, up close':u<1?'Walking back, zooming in':'Long lens, far away'):'Short lens, up close'
 },
 beat:t=>({say:t<900?'A short lens close to the fox. The sun behind it looks tiny':t<2800?'Walk back and use a longer lens, so the fox stays the same size':'The background now looks huge and close'})},
'White Balance':{plainFirst:true,still:2500,
 draw(on,time){
  const blue=time>=3200,tint=blue?[.5,.8,1.25]:[1.18,.72,.34],left=!on?1:blue?1-smooth(clamp((time-3600)/500)):0
  develop(()=>{snow();paintFox(230,112,false,0)},eachPixel((r,g,b,to,i)=>{to[i]=r*(1+(tint[0]-1)*left);to[i+1]=g*(1+(tint[1]-1)*left);to[i+2]=b*(1+(tint[2]-1)*left)}))
  // The light that falls on the snow, and what white looks like in it.
  rect(8,112,58,24,'#120d26');disc(22,124,8,blue?'#80ccff':'#ffb857');const c=tint.map(v=>255*Math.min(1,1+(v-1)*left)|0);rect(38,116,22,16,`rgb(${c})`)
  return left===0?'Snow looks white':blue?'Snow looks blue':'Snow looks orange'
 },
 beat:t=>({say:t<3200?'Lamp light turns snow orange. White balance takes the orange out':t<4000?'Now the light is blue':'It takes the blue out too'})},
'Halation':{plainFirst:true,still:2500,
 draw(on,time){
  if(noted)return
  const lights=c=>{rect(118,36,84,76,c);disc(48,46,8,c);disc(272,46,8,c)}
  const front=dark=>{for(const x of [144,172])rect(x,36,3,76,dark||'#1c1540');rect(118,68,84,3,dark||'#1c1540');scaled(100+(time%4800)*.03,112,2,()=>{ghostColor=dark||'#120d26';paintFox(0,0,false,time);ghostColor=undefined})}
  town();rect(92,18,136,94,'#1c1540');for(const x of [48,272])rect(x-2,50,4,62,'#0b0818');ground(0,112,320);lights('#fffaf0');front()
  if(on){
   const {canvas}=picture(()=>{lights('#ff2a0c');front('#000')})
   ctx.save();ctx.globalCompositeOperation='lighter';for(const [r,a] of [[3,.7],[8,.9],[13,.8]]){ctx.filter=`blur(${r}px)`;ctx.globalAlpha=a;ctx.drawImage(canvas,0,0)}ctx.restore()
  }
  return on?'Red glow around bright light':'Clean, hard edges'
 },
 beat:()=>({say:'Look where bright meets dark. A red glow creeps out over the edge'})},
'Image stability':{plainFirst:true,still:2400,
 draw(on,time){
  const cam=time*.011
  const world=(x,y)=>{
   x+=cam
   const near=(v,w)=>Math.abs(v)<w
   for(let k=0;k<4;k++)if(near(y-(30+k*9+(((x%150)-75)/75)**2*9-9),.5))return [18,12,38]
   const t=((x+75)%150)-75,wide=4+(y-18)*.16
   if(y>18&&y<104&&(near(Math.abs(t)-wide,.8)||near(((y-18)%17)-8.5-t/wide*8.5,.6)||near(((y-18)%17)-8.5+t/wide*8.5,.6))&&Math.abs(t)<wide+1)return [18,12,38]
   if(y>84&&y<112&&(near((x%4.6)-2.3,.75)||near(y-90,.8)||near(y-104,.8)))return [255,240,214]
   return y>106?[70,44,96]:blend([88,66,150],[255,176,150],clamp(y/104))
  }
  squares(2,(x,y)=>{
   if(!on)return world(x,y)
   const c=[0,0,0];for(let j=0;j<4;j++)for(let i=0;i<4;i++)world(x-.75+i*.5,y-.75+j*.5).forEach((v,k)=>c[k]+=v/16)
   return c
  })
  if(noted)return
  rect(0,112,320,30,'#211934');rect(0,112,320,2,'#ffca91');paintFox(170,112,false,time)
  return on?'Thin lines hold together':'Thin lines break up and crawl'
 },
 beat:()=>({say:'The camera drifts slowly. Look at the wires and the fence: do they hold still, or do they crawl?'})},
'TAAU / temporal upscaling':{plainFirst:true,still:3900,
 draw(on,time){
  if(noted)return
  const size=8,part=2,seen=on&&time>=1700?Math.min(16,1+Math.floor((time-1700)/130)):1
  // The order in which the spots inside one big square get filled in.
  const order=[0,10,2,8,5,15,7,13,1,11,3,9,4,14,6,12],turn=order.map((_,k)=>order.indexOf(k))
  develop(()=>{dusk([10,122,70],[290,122,76]);ground(0,122,320);scaled(170,122,4,()=>paintFox(0,0,false,0))},(from,to)=>{
   for(let y=0;y<142;y++)for(let x=0;x<320;x++){
    const px=x%size/part|0,py=y%size/part|0
    // Until its own spot has been seen, mix the ones that have, the nearest most.
    const i=(y*320+x)*4;let r=0,g=0,b=0,all=0
    for(let k=0;k<seen;k++){
     const ox=order[k]%4,oy=order[k]>>2,far=(ox-px)**2+(oy-py)**2,w=far?1/far:999,j=(Math.min(141,y-y%size+oy*part)*320+x-x%size+ox*part)*4
     r+=from[j]*w;g+=from[j+1]*w;b+=from[j+2]*w;all+=w
    }
    to[i]=r/all;to[i+1]=g/all;to[i+2]=b/all;to[i+3]=255
   }
  })
  rect(274,102,38,38,'#120d26');for(let k=0;k<16;k++)rect(277+k%4*8,105+(k>>2)*8,7,7,turn[k]<seen?(turn[k]===seen-1?'#fff3b1':'#59ffd2'):'#372c66')
  return !on||seen===1?'One small picture, stretched':seen<16?seen+' small pictures combined':'Sharp, from 16 small pictures'
 },
 beat:t=>({say:t<1700?'A small picture stretched to fill the screen':t<3700?'Each new frame looks at a slightly different spot inside every square':'Together they make a sharp picture'})},
'MSAA / FXAA / SMAA':{plainFirst:true,still:2600,
 draw(on,time){
  if(noted)return
  const size=4,cols=26,turn=.42+.1*Math.sin(time/1500)
  rect(0,0,320,142,'#120d26')
  // One slanted sail with a thin painted stripe, seen up close. Each way of smoothing treats edge and paint differently.
  const sail=(x,y)=>{const a=(x-13)*Math.cos(turn)+(y-15)*Math.sin(turn),b=-(x-13)*Math.sin(turn)+(y-15)*Math.cos(turn);return {inside:Math.abs(a)<7&&Math.abs(b)<10,paint:Math.abs(a+3)<.45||Math.abs(b-4)<.45?[90,34,60]:[255,150,70]}}
  const sky=[70,52,128],hard=(x,y)=>{const s=sail(x,y);return s.inside?s.paint:sky}
  const many=(x,y,look)=>{const c=[0,0,0];for(let j=0;j<4;j++)for(let i=0;i<4;i++)look(x-.375+i*.25,y-.375+j*.25).forEach((v,k)=>c[k]+=v/16);return c}
  const ways=[
   (x,y)=>{const own=sail(x,y).paint;return many(x,y,(a,b)=>sail(a,b).inside?own:sky)},
   (x,y)=>{const c=[0,0,0];for(const [a,b,w] of [[0,0,.28],[1,0,.13],[-1,0,.13],[0,1,.13],[0,-1,.13],[1,1,.05],[-1,1,.05],[1,-1,.05],[-1,-1,.05]])hard(x+a,y+b).forEach((v,k)=>c[k]+=v*w);return c},
   (x,y)=>{
    // It only has the finished picture. It can rebuild a long outline, but a broken stripe stays a little broken.
    const own=hard(x,y),beside=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>hard(x+a,y+b))
    const inner=sail(x,y).inside?blend(own,own.map((_,k)=>beside.reduce((sum,c)=>sum+c[k]/4,0)),.3):own
    return many(x,y,(a,b)=>sail(a,b).inside?(sail(x,y).inside?inner:[255,150,70]):sky)
   }]
  for(let n=0;n<3;n++){
   for(let y=0;y<30;y++)for(let x=0;x<cols;x++){const c=(on?ways[n]:hard)(x+.5,y+.5);rect(2+n*107+x*size,y*size,size,size,`rgb(${c.map(Math.round)})`)}
   write(54+n*107,135,['MSAA','FXAA','SMAA'][n],on?'#59ffd2':'#8577b8',12)
  }
  return on?'Three ways to smooth the steps':'Edges look like stairs'
 },
 beat:()=>({say:'Very close up. MSAA fixes the outline only, FXAA softens everything, SMAA smooths the steps and stays sharper'})},
'Ghosting':{plainFirst:true,still:2350,
 draw(on,time){
  if(noted)return
  dusk([9,108,48],[300,108,50]);ground(0,108,320)
  const at=ms=>-40+(ms%1600)*.26,x=at(time)
  if(on){ctx.save();for(let k=4;k>0;k--){ctx.globalAlpha=.8*.68**k;scaled(x-k*46,108,2,()=>paintFox(0,0,false,time-k*120))}ctx.restore()}
  scaled(x,108,2,()=>paintFox(0,0,false,time))
  return on?'Old copies trail behind':'One clean fox'
 },
 beat:()=>({say:'This is a fault. Faint copies of the fox from earlier frames hang behind it'})},
'Disocclusion':{plainFirst:true,still:2400,
 draw(on,time){
  if(noted)return
  const n=Math.floor(time/1600),u=(time%1600)/1600,back=n%2,go=back?1-u:u,wide=68,left=18+216*go
  dusk([9,112,54],[70,112,40],[120,112,60],[180,112,44],[240,112,58],[300,112,50]);ground(0,112,320)
  // How long ago each column came out from behind the block.
  for(let x=0;x<320;x+=2){
   const free=back?x-(left+wide):left-x,age=free/216*1600,travelled=back?234+wide-x:x-18
   if(free<=0||travelled<0||age>800)continue
   if(!on)rect(x,30,2,82,`rgba(125,139,184,${.9*(1-age/800)})`)
   else for(let y=30;y<112;y+=2){
    // Mint marks the spot, then the real view comes in grainy and settles.
    const v=chance(x,y,Math.floor(time/60))-.5,rough=1-age/800
    if(age<70)rect(x,y,2,2,'#59ffd2');else rect(x,y,2,2,v>0?`rgba(255,235,220,${v*rough})`:`rgba(16,8,36,${-v*1.7*rough})`)
   }
  }
  chunk(left+wide/2,112,wide,82,'#7d8bb8','#b8c6ee')
  return on?'New spot found, filled in fresh':'Old picture left behind'
 },
 beat:()=>({say:'As the block moves, the view behind it is seen for the first time. The mint line marks it, and the game starts fresh there'})},
'Denoising (SVGF / a-trous)':{plainFirst:true,still:3600,
 draw(on,time){
  if(noted)return
  const W=160,H=71,passes=!on||time<1600?0:Math.min(4,1+Math.floor((time-1600)/450)),shot=Math.floor(time/110)
  // What each spot belongs to, its own colour, and how much light should reach it.
  const thing=new Uint8Array(W*H),shade=new Float32Array(W*H);let light=new Float32Array(W*H)
  const paint=[[150,112,170],[112,78,104],[255,135,55],[120,240,214]]
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,ball=Math.hypot(x-58,y-41),box=x>92&&x<114&&y>32&&y<54
   thing[i]=ball<13?2:box?3:y>50?1:0
   const away=Math.hypot(x-134,y-6);let k=1.05/(1+(away/62)**2)
   if(ball<13)k*=.25+.95*clamp(((x-58)*.75-(y-41)*.65)/13+.4)
   else if(box)k*=x>108?1.1:.55
   else if(y>50&&(Math.hypot((x-46)/19,(y-56)/4)<1||x>66&&x<100&&y>53&&y<60))k*=.18
   shade[i]=k;light[i]=.12+k*(chance(x,y,shot)<.3?1/.3:0)
  }
  for(let n=0;n<passes;n++){
   const next=new Float32Array(W*H),gap=1<<n,w=[1,4,6,4,1]
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let sum=0,all=0;const own=thing[y*W+x]
    for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const a=x+i*gap,b=y+j*gap;if(a<0||b<0||a>=W||b>=H||thing[b*W+a]!==own)continue;const k=w[i+2]*w[j+2]*Math.exp(-((shade[b*W+a]-shade[y*W+x])**2)*30);sum+=light[b*W+a]*k;all+=k}
    next[y*W+x]=sum/all
   }
   light=next
  }
  squares(2,(x,y)=>{const i=(y>>1)*W+(x>>1);return paint[thing[i]].map(v=>Math.min(255,v*light[i]))})
  if(on)for(let k=0;k<4;k++)rect(134+k*14,126,10,10,k<passes?'#59ffd2':'#372c66')
  return passes?(passes<4?'Cleaned '+passes+(passes>1?' times':' time'):'Smooth, and the edges are still sharp'):'Speckled'
 },
 beat:t=>({say:t<1600?'Only a few rays of light per spot, so the picture is full of specks':t<2950?'Each pass mixes a spot with neighbours on the same object, further and further out':'The specks are gone, and the ball and box keep their edges'})},
'Specular aliasing':{plainFirst:true,still:2300,
 draw(on,time){
  if(noted)return
  dusk([14,116,54],[300,116,50]);rect(0,0,320,142,'#120d2677');ground(0,116,320);rect(126,104,68,14,'#372c66');rect(126,104,68,3,'#8577b8')
  const R=46,turn=time*.0011
  squares(2,(x,y)=>{
   const nx=(x-160)/R,ny=(y-60)/R,d=nx*nx+ny*ny;if(d>1)return
   const nz=Math.sqrt(1-d),a=Math.atan2(nx,nz)+turn,b=Math.asin(ny)
   // A surface full of tiny bumps. Each one tips the light a different way.
   const u=Math.floor(a*26),v=Math.floor(b*26),tx=(chance(u&1023,v+99,1)-.5)*1.3,ty=(chance(u&1023,v+99,2)-.5)*1.3
   const face=(p,q,r)=>{const l=Math.hypot(p,q,r);return Math.max(0,(-.42*p-.52*q+.74*r)/l)}
   const shine=on?face(nx+tx,ny+ty,nz)**90*1.6:face(nx,ny,nz)**14*.75,body=.3+.7*Math.max(0,-.4*nx-.6*ny+.6*nz)
   return blend([214*body,134*body,58*body],[255,250,225],clamp(shine))
  },12,108)
  return on?'Specks flicker and crawl':'One calm highlight'
 },
 beat:()=>({say:'This is a fault. The ball turns slowly, and tiny bright dots flash on and off instead of one soft shine'})},
'Anisotropic filtering':{plainFirst:true,still:2500,
 draw(on,time){
  if(noted)return
  landscape();rect(0,56,320,4,'#29204d')
  const far=54,move=time*.0011
  const floor=(u,v)=>{
   const plank=Math.floor(u*1.5),f=u*1.5-plank
   if(f<.09)return [48,28,58]
   if(Math.abs(u)<.12)return [255,226,150]
   const joint=((v+plank*1.7)%5+5)%5
   if(joint<.07)return [48,28,58]
   return [[190,112,112],[150,82,110],[214,140,118]][((plank%3)+3)%3]
  }
  const mean=[182,108,112]
  squares(2,(x,y)=>{
   const z=34/(y-far),u=(x-160)*z/64,wide=z/32,deep=z*z/17
   if(on){const c=[0,0,0];for(let k=0;k<8;k++)for(let j=0;j<2;j++)floor(u+(j-.5)*wide*.5,z+move+(k/8-.5)*deep).forEach((v,n)=>c[n]+=v/16);return c}
   // One square patch for each spot, as wide as it is deep, so the planks mix together.
   const c=[0,0,0],size=Math.max(wide,deep*.8);for(let k=0;k<6;k++)for(let j=0;j<6;j++)floor(u+(j/5-.5)*size,z+move+(k/5-.5)*size).forEach((v,n)=>c[n]+=v/36)
   return blend(c,mean,clamp((size-.25)/.9))
  },58)
  paintFox(118,126,false,time)
  return on?'Planks are sharp all the way':'Planks melt into a blur'
 },
 beat:()=>({say:'Look at the floor far away. The planks either melt together, or stay clear all the way back'})},
'Temporal stability / flicker':{plainFirst:true,still:2400,
 draw(on,time){
  if(noted)return
  const tick=ms=>Math.floor(ms/130),blotch=(gx,gy,n)=>chance(gx,gy,n+500)-.5
  develop(()=>{room();paintFox(66,108,false,0)},eachPixel((r,g,b,to,i,x,y)=>{
   const n=tick(time),gx=x/26,gy=y/26,a=Math.floor(gx),c=Math.floor(gy),u=smooth(gx-a),v=smooth(gy-c)
   const near=on||y>108&&y<110?0:(blotch(a,c,n)*(1-u)+blotch(a+1,c,n)*u)*(1-v)+(blotch(a,c+1,n)*(1-u)+blotch(a+1,c+1,n)*u)*v
   const k=(.62+.6*Math.exp(-((x-240)**2+(y-48)**2)/5200))*(1+near*.62);to[i]=r*k;to[i+1]=g*k;to[i+2]=b*k*.95
  }))
  // One spot on the wall, and how bright it has been over the last moments.
  corners(126,40,18,18);line(144,52,160,114,1,'#59ffd2');rect(110,114,100,24,'#120d26')
  let was
  for(let k=0;k<=46;k++){const n=tick(time-(46-k)*40),y=126-(on?0:blotch(5,2,n)*17);if(k)line(112+k*2,was,114+k*2,y,2,on?'#59ffd2':'#ff9a52');was=y}
  return on?'Nothing moves, nothing changes':'Nothing moves, but the light won’t sit still'
 },
 beat:()=>({say:'Nothing in this room moves. The line shows how bright one spot on the wall is over time'})},
'Blue noise / dithering':{plainFirst:true,still:2500,
 draw(on,time){
  if(noted)return
  const steps=6,mx=196+time*.006,dark=[16,12,44],light=[196,150,214]
  squares(1,(x,y)=>{
   const glow=clamp(.1+.42*y/118+.62*Math.exp(-((x-mx)**2+(y-42)**2)/3600)),level=on?Math.floor(glow*steps+evenNoise(x|0,y|0)):Math.round(glow*steps)
   return blend(dark,light,Math.min(steps,level)/steps)
  },0,118)
  disc(Math.round(mx),42,14,'#fff6e0');pine(18,118,60,'#0f0b26');pine(44,118,38,'#0f0b26');pine(300,118,54,'#0f0b26');ground(0,118,320);paintFox(130,118,false,0)
  return on?'Tiny dots hide the steps':'The sky breaks into rings'
 },
 beat:()=>({say:'The sky has only seven shades. Evenly spread dots mix them, so your eye sees a smooth glow'})},
'Directional Light':{plainFirst:true,still:2500,
 draw(on,time){
  if(noted)return
  const sun=40+time*.05,lean=(160-sun)/75
  for(let y=0;y<90;y++)rect(0,y,320,1,`rgb(${blend([96,164,226],[190,226,240],y/90).map(Math.round)})`)
  for(let x=0;x<320;x+=2)rect(x,72+8*Math.sin(x*.035),2,30,'#6f9f86')
  rect(0,90,320,52,'#86bd62');for(let k=0;k<70;k++)rect(chance(k,1)*320,93+chance(k,2)*47,5,1,'#74aa54')
  const things=[[46,98,()=>pine(0,0,56,'#2f6a45')],[112,104,()=>dummy(-14,0)],[190,100,()=>paintFox(0,0,false,0)],[262,98,()=>pine(0,0,46,'#2f6a45')]]
  if(on){
   disc(Math.round(sun),14,10,'#fff6c8')
   for(const [x,y,paint] of things)groundShadow(x,y,lean,.55,paint)
  }
  for(const [x,y,paint] of things){ctx.save();ctx.translate(x,y);paint();ctx.restore()}
  if(on){ctx.save();ctx.globalAlpha=.3;for(let k=-3;k<9;k++){const x=k*44+20;line(x-lean*30,0,x+lean*62,92,1.5,'#fff6c8')}ctx.restore()}
  else rect(0,0,320,142,'rgba(60,66,90,.45)')
  return on?'Every shadow points the same way':'Flat, with no main light'
 },
 beat:()=>({say:'The sun is so far away that its rays run side by side. Turn it, and every shadow turns together'})},
'Point / Spot / Rect / Area Lights':{plainFirst:true,still:2500,
 draw(on,time){
  if(noted)return
  const sway=9*Math.sin(time/620),box=[60,80,82,112]
  rect(0,0,320,142,'#120d26')
  for(let n=0;n<3;n++){
   const lx=34+(n===2?0:sway),ly=22,left=2+n*107,aim=[.42+sway*.02,1]
   for(let y=0;y<120;y+=2)for(let x=0;x<104;x+=2){
    const px=x+1,py=y+1,inBox=px>box[0]&&px<box[2]&&py>box[1]&&py<box[3]
    const own=inBox?[125,247,222]:py>112?[176,112,120]:[150,122,196]
    // The box shows its near side, so it only needs to know how far away the light is.
    const lit=(ax,ay)=>{const d=Math.hypot(px-ax,py-ay);return inBox||clear(ax,ay,px,py,[box])?1.5/(1+(d/46)**2):0}
    let k=0
    if(on&&n===0)k=lit(lx,ly)
    if(on&&n===1){const dx=px-lx,dy=py-ly,c=(dx*aim[0]+dy*aim[1])/Math.hypot(dx,dy)/Math.hypot(...aim);k=lit(lx,ly)*1.25*smooth(clamp((c-.86)/.06))}
    if(on&&n===2)for(let s=0;s<8;s++){const ax=12+s*6.3,d=Math.hypot(px-ax,py-16);k+=lit(ax,16)*clamp((py-14)/d*1.2)/7}
    const c=own.map((v,i)=>Math.min(255,v*(.2+k*[1,.94,.82][i])))
    rect(left+x,y,2,2,`rgb(${c.map(Math.round)})`)
   }
   const glow=on?'#fff6d0':'#6a6088',x=Math.round(left+lx)
   if(n===0){rect(x-1,0,2,17,'#0b0818');disc(x,22,5,glow)}
   if(n===1){rect(x-1,0,2,14,'#0b0818');for(let j=0;j<11;j++)rect(x-2-j*.4,12+j,6+j,1,'#5a4c86');rect(x-3,23,11,2,glow)}
   if(n===2){rect(left+9,8,50,5,'#0b0818');rect(left+11,13,46,4,glow)}
   write(54+n*107,135,['POINT','SPOT','AREA'][n],on?'#59ffd2':'#8577b8',12)
  }
  return on?'Three shapes of light':'Lights off'
 },
 beat:()=>({say:'A point shines to all sides, a spot makes a cone, and a large area gives a shadow with soft edges'})},
'Emissive Lighting':{plainFirst:true,still:4200,
 draw(on,time){
  if(noted)return
  const spreads=on?smooth(clamp((time-3000)/500)):0,pulse=1+.12*Math.sin(time/380)
  const rocks=[[44,112,34,[70,255,214]],[104,116,20,[70,255,214]],[238,112,40,[255,90,190]],[282,116,24,[255,90,190]]]
  const crystals=()=>{for(const [x,y,h,c] of rocks)for(const [dx,tall,w] of [[-10,.6,7],[9,.72,7],[0,1,9]])for(let j=0;j<h*tall;j++){const wide=w*Math.min(1,(h*tall-j)/7);rect(x+dx+dx*.03*j-wide/2,y-j,wide,1,`rgb(${blend(c,[255,255,255],dx===0&&j>h*.25?.45:.12).map(Math.round)})`)}}
  develop(()=>{
   rect(0,0,320,142,'#8d7fb4');for(let k=0;k<60;k++)rect(chance(k,1)*320-10,chance(k,2)*112,16+k%4*7,6,k%2?'#a294c8':'#7568a0')
   for(let k=0;k<13;k++)for(let j=0;j<12+k*7%14;j++)rect(k*26+j*.4,j,Math.max(1,14-j*.8),1,'#54487c')
   ground(0,114,320);paintFox(160,114,false,0);if(!on)crystals()
  },eachPixel((r,g,b,to,i,x,y)=>{
   const l=[.2,.19,.25]
   if(spreads)for(const [cx,cy,h,c] of rocks){const k=spreads*pulse*h/30/(1+((x-cx)**2+(y-cy+h*.5)**2)/1500);for(let n=0;n<3;n++)l[n]+=c[n]/255*k}
   to[i]=r*l[0];to[i+1]=g*l[1];to[i+2]=b*l[2]
  }))
  if(on){
   ctx.save();ctx.globalCompositeOperation='lighter'
   for(const [x,y,h,c] of rocks){const g=ctx.createRadialGradient(x,y-h/2,0,x,y-h/2,h);g.addColorStop(0,`rgba(${c},${(.06+.24*spreads)*pulse})`);g.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,320,142)}
   ctx.restore();crystals()
  }
  return !on?'Crystals are as dark as the cave':spreads<.5?'Crystals glow by themselves':'Their glow lights the cave too'
 },
 beat:t=>({say:t<3200?'The crystals shine without any lamp on them':'With global illumination, the glow also lands on the walls and the fox'})},
'Kelvin Color Temperature':{plainFirst:true,still:2300,
 draw(on,time){
  if(noted)return
  const stops=[[1900,'CANDLE'],[2700,'BULB'],[5500,'NOON'],[10000,'SHADE']],at=Math.max(0,(time-1600)/800),n=Math.min(3,Math.floor(at)),go=n<3?smooth(clamp((at-n-.65)/.35)):0
  const k=stops[n][0]+((stops[n+1]?.[0]??0)-stops[n][0])*go,place=v=>78+164*Math.log(v/1900)/Math.log(10000/1900)
  const c=on?blend(kelvin(k),[1,1,1],.18):[1,1,1]
  develop(()=>{room();rect(104,92,54,4,'#5b3d55');rect(108,96,4,11,'#5b3d55');rect(150,96,4,11,'#5b3d55');paintFox(196,108,false,0);rect(114,72,26,20,'#f8f8f8');rect(140,76,7,3,'#f8f8f8');rect(145,76,3,11,'#f8f8f8');rect(140,85,7,3,'#f8f8f8')},eachPixel((r,g,b,to,i,x,y)=>{
   const l=.28+1.05/(1+((x-240)**2+(y-52)**2)/9000),shade=x>220&&x<260&&y>37&&y<58
   const own=shade?[255,255,255]:[r,g,b];for(let q=0;q<3;q++)to[i+q]=own[q]*(shade?1:l)*c[q]
  }))
  rect(70,114,180,28,'#120d26')
  for(let x=0;x<164;x+=2){const v=on?kelvin(1900*(10000/1900)**(x/164)):[.4,.36,.5];rect(78+x,118,2,5,`rgb(${v.map(q=>q*255|0)})`)}
  if(on){rect(place(k)-3,115,6,11,'#fff');rect(place(k)-1,117,2,7,'#120d26')}
  write(160,137,on?stops[go>.5?n+1:n][1]+'  '+(Math.round(k/100)*100).toLocaleString('en')+' K':'PLAIN WHITE',on?'#59ffd2':'#a79fbd',11)
  return !on?'White light, no feeling':k<3500?'Low number, orange light':k<7000?'Middle, neutral light':'High number, blue light'
 },
 beat:t=>({say:t<2260?'A candle has a low number and glows orange':t<3060?'A light bulb is a bit higher, and still warm':t<3860?'Midday sun is close to white':'Shade under a blue sky has a high number, and looks cold'})},
'Three-Point Lighting':{plainFirst:true,still:4300,
 draw(on,time){
  if(noted)return
  const [key,fill,back]=on?[500,2500,3400].map(at=>smooth(clamp((time-at)/350))):[0,0,0]
  for(let y=0;y<142;y+=2)rect(0,y,320,2,`rgb(${blend(on?[20,15,40]:[92,80,112],on?[40,30,70]:[112,98,132],y/142).map(Math.round)})`)
  litFox((n,c)=>{
   if(!on)return c.map(v=>v*(.78+.12*n[2]))
   const a=facingLight(n,[-.75,-.8,.5])*1.15*key,b=facingLight(n,[.8,-.1,.75])*.6*fill,r=edgeLight(n,.55,-.85)*back
   return c.map((v,i)=>Math.min(255,v*(.07+a*[1,.93,.8][i]+b*[.85,.9,1][i])+r*[190,215,255][i]))
  })
  // The set from above: fox in the middle, camera in front, one lamp for each job.
  rect(254,60,62,78,'#120d26');disc(285,96,5,'#ff8737');rect(280,126,10,7,'#c9bfe6');rect(283,122,4,4,'#c9bfe6')
  for(const [x,y,live,c] of [[264,114,on?key:0,'#ffe0a0'],[307,112,on?fill:0,'#8fc4ff'],[303,70,on?back:0,'#e6f0ff'],[285,113,on?0:1,'#ffffff']]){
   if(!on&&x!==285||on&&x===285)continue
   if(live>.5)line(x,y,x+(285-x)*.62,y+(96-y)*.62,2,c)
   disc(x,y,4,live>.5?c:'#4a3f70')
  }
  return !on?'One light from the front, flat':back>.5?'Back light: cut out from the dark':fill>.5?'Fill light: softer shadows':key>.5?'Main light: gives it shape':'Lights off'
 },
 beat:t=>({say:t<600?'Start in the dark':t<2600?'The main light, from one side, gives the fox its shape':t<3500?'A weaker light on the other side softens the shadows':'A light from behind draws a bright line around it'})},
'Rim Light':{plainFirst:true,still:2700,
 draw(on,time){
  if(noted)return
  const a=-1.57+1.15*Math.sin(time/900),x=Math.cos(a),y=Math.sin(a)
  for(let j=0;j<142;j+=2)rect(0,j,320,2,`rgb(${blend([15,11,34],[34,24,62],j/142).map(Math.round)})`)
  for(const [px,h] of [[24,90],[70,64],[250,76],[296,98]])pine(px,142,h,'#120d28')
  if(on){const lx=Math.round(150+136*x),ly=Math.round(86+68*y);disc(lx,ly,6,'#e6f4ff');ring(lx,ly,10,'#8fc4ff',2,.6)}
  litFox((n,c)=>{const r=on?edgeLight(n,x,y):0;return c.map((v,i)=>Math.min(255,v*.045+[16,12,36][i]+r*[215,235,255][i]))})
  return on?'A bright line along the edge':'Lost in the dark'
 },
 beat:()=>({say:'A light behind the fox only catches its edge. Follow the lamp, and the bright line follows too'})},
'Light Functions / Gobos / Cookies':{plainFirst:true,still:2500,
 draw(on,time){
  if(noted)return
  const leaves=time>=3200,drift=8*Math.sin(time/900),soft=(d,w=2.5)=>clamp(d/w+.5)
  const foliage=Array.from({length:17},(_,k)=>{const a=k*2.4,r=13*Math.sqrt(k),turn=a+.9+.28*Math.sin(time/420+k);return [r*Math.cos(a)+2*Math.sin(time/500+k),r*Math.sin(a)*.85,Math.cos(turn),Math.sin(turn),13+k%3*3]})
  const pattern=(u,v)=>{
   if(!leaves)return soft(56-Math.abs(u))*soft(44-Math.abs(v))*soft(Math.abs(u)-3)*soft(Math.abs(v)-3)
   // Light passes wherever no leaf is in the way.
   let open=soft(60-Math.hypot(u,v*1.15),5)
   for(const [lx,ly,c,s,long] of foliage){const dx=u-lx,dy=v-ly,p=(dx*c+dy*s)/long,q=-dx*s+dy*c;if(Math.abs(p)<1)open*=1-soft(long*.36*(1-p*p)-Math.abs(q),2)}
   return open
  }
  develop(()=>{rect(0,0,320,142,'#b79ac0');for(let x=8;x<320;x+=26)rect(x,0,2,112,'#a588b0');rect(0,112,320,30,'#8a6078');rect(0,110,320,4,'#e8c8a0');paintFox(184,112,false,0)},eachPixel((r,g,b,to,i,x,y)=>{
   const v=y-62,u=x-160-v*.35-drift,k=on?pattern(u,v):soft(60-Math.hypot(u,v*1.15),5)
   to[i]=r*(.22+k*1.15);to[i+1]=g*(.19+k*1.02);to[i+2]=b*(.33+k*.62)
  }))
  // The lamp, and the card with holes that sits in front of it.
  rect(6,104,66,34,'#120d26');rect(11,115,13,12,'#8577b8');rect(24,113,4,16,'#fff6d0')
  if(on){for(let y=0;y<26;y+=2)for(let x=0;x<30;x+=2)rect(38+x,108+y,2,2,(leaves?pattern(x*4-58,y*4-50)>.5:x>2&&x<27&&y>2&&y<23&&Math.abs(x-14)>1&&Math.abs(y-12)>1)?'#fff6d0':'#5a4c86')}
  return !on?'A plain round light':leaves?'A card with leaves':'A card shaped like a window'
 },
 beat:t=>({say:t<3200?'A card with holes in front of the lamp. There is no window, only its light':'Swap the card, and the fox stands under a tree'})},
'Global Illumination (GI)':{plainFirst:true,still:4200,
 draw(on,time){
  if(noted)return
  const one=on?smooth(clamp((time-1700)/600)):0,two=on?smooth(clamp((time-2900)/600)):0
  const wall=[196,60,214,114],patch=Array.from({length:7},(_,k)=>[88+k*8,112])
  develop(()=>{
   rect(0,0,320,142,'#b9a3cf');for(let x=10;x<320;x+=30)rect(x,0,2,114,'#a792c0');rect(0,114,320,28,'#c98f86');rect(0,112,320,3,'#e8c0a0')
   rect(196,60,18,54,'#8f7bb0');rect(194,56,22,5,'#b9a3cf');paintFox(262,114,false,0);dummy(26,114)
  },eachPixel((r,g,b,to,i,x,y)=>{
   const beam=y>=112&&Math.abs(x-112+(y-112)*-.5)<26+(y-112)*.2
   let near=0
   if(one)for(const [px,py] of patch)if(x>=wall[0]&&x<=wall[2]&&y>=56&&y<114||clear(px,py-1,x,Math.min(y,111),[wall]))near+=1/(1+((x-px)**2+(y-py)**2)/2600)/7
   const k=.07+(beam?.95:0)+near*.95*one,m=.36*two/(1+(y/150)**2)
   to[i]=r*(k*1.04+m);to[i+1]=g*(k*.93+m*.94);to[i+2]=b*(k*.82+m*.95)
  }))
  // Sun through a hole in the roof.
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,226,160,.26)';ctx.beginPath();ctx.moveTo(58,0);ctx.lineTo(102,0);ctx.lineTo(138,112);ctx.lineTo(86,112);ctx.fill();ctx.restore();rect(58,0,44,4,'#fff6d0')
  const arrows=(from,to,u,c)=>{if(u>0&&u<1)for(const [x,y] of to)for(let k=0;k<7;k++){const v=u-k*.05;if(v>0)rect(from[0]+(x-from[0])*v-1,from[1]+(y-from[1])*v-1,3,3,c)}}
  if(on){arrows([112,110],[[40,40],[90,20],[150,16],[190,70],[20,88]],(time-1650)/900,'#ffe9a8');for(const from of [[150,16],[240,10]])arrows(from,[[230,60],[262,100],[300,70]],(time-2800)/900,'#ffc9a0')}
  return !on||one<.1?'Only the sunny spot is lit':two<.1?'Light bounces off the floor':'Bounced again, it reaches the fox'
 },
 beat:t=>({say:t<1800?'Sun falls through the roof. Everything it doesn’t hit is nearly black':t<3000?'The light bounces off the floor and onto the walls':'It bounces again, and reaches the fox behind the pillar'})},
'Time-of-Day Lighting':{still:3700,
 draw(on,time){
  if(noted)return
  const hour=5+19*time/4800
  // Hour, sky at the top, sky at the horizon, and the tint that falls on everything else.
  const keys=[[5,[22,20,58],[70,54,110],[24,22,70,.66]],[7,[104,108,176],[255,176,150],[200,96,90,.36]],[9.5,[92,160,226],[196,226,238],[255,230,190,.08]],[15,[84,152,224],[200,226,236],[255,230,180,.08]],[18.6,[96,74,150],[255,158,96],[214,84,60,.38]],[20.4,[40,32,92],[142,78,130],[60,34,100,.58]],[22,[12,12,38],[38,36,84],[14,16,58,.6]],[24,[10,10,34],[32,32,78],[14,16,58,.6]]]
  const at=on?hour:12,n=Math.max(0,keys.findLastIndex(([h])=>h<=at)),next=keys[Math.min(n+1,7)],u=next[0]>keys[n][0]?(at-keys[n][0])/(next[0]-keys[n][0]):0,mix=k=>blend(keys[n][k],next[k],u)
  const top=mix(1),low=mix(2),tint=mix(3),night=on?clamp((at-19)/1.6)+clamp((6.6-at)/1):0
  for(let y=0;y<112;y+=2)rect(0,y,320,2,`rgb(${blend(top,low,(y/112)**1.2).map(Math.round)})`)
  if(night>.2)for(let k=0;k<50;k++)rect(chance(k,1)*320,chance(k,2)*70,1,1,`rgba(255,250,230,${.8*Math.min(1,night)})`)
  const a=(at-6)/13*Math.PI;if(at>5.5&&at<19.6)disc(Math.round(160-130*Math.cos(a)),Math.round(100-78*Math.sin(a)),12,at<8||at>17?'#ffb870':'#fff6c8')
  if(on&&at>20){const m=(at-20)/4;disc(Math.round(40+110*m),Math.round(60-34*m),9,'#e6ecff')}
  layer(0,()=>{
   for(let x=0;x<320;x+=2){rect(x,74+10*Math.sin(x*.03),2,70,'#9cc4a8');rect(x,88+8*Math.sin(x*.045+2),2,60,'#72a878')}
   pine(24,112,56,'#3d7a52');pine(290,112,50,'#3d7a52');rect(0,112,320,30,'#5d9458');rect(0,112,320,2,'#a8d684');paintFox(150,112,false,0);rect(219,62,3,50,'#39324c');rect(213,52,15,12,'#39324c')
   ctx.globalCompositeOperation='source-atop';rect(0,0,320,142,`rgba(${tint.slice(0,3).map(Math.round)},${tint[3]})`)
  })
  rect(215,54,11,8,night>.4?'#ffe9a0':'#cfd8d8')
  if(night>.4){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(220,60,0,220,60,64);g.addColorStop(0,'rgba(255,200,110,.75)');g.addColorStop(1,'rgba(255,170,80,0)');ctx.fillStyle=g;ctx.fillRect(140,0,160,142);ctx.restore()}
  rect(126,120,68,18,'#120d26');write(160,133,String(Math.floor(hour)%24).padStart(2,'0')+':'+(Math.floor(hour%1*6)+'0'),on?'#59ffd2':'#ff9a52',13)
  return !on?'Always noon':hour<6.2?'Before sunrise':hour<9?'Morning':hour<17?'Day':hour<20?'Sunset':'Night, lamp on'
 },
 beat:t=>({say:t<1000?'The sun comes up, low and pink':t<3000?'High sun, clear colours':t<3800?'It sinks, and everything turns orange':'Night. Blue light, and the lamp comes on'})},
'Real-time GI':{plainFirst:true,still:10400,loop:16600,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),home=88,away=236
  // The sun moves once, slowly enough to see what happens, and then travels back while the light keeps up.
  const path=ms=>home+(away-home)*(smooth(clamp((ms-5600)/1200))-smooth(clamp((ms-12300)/3200))),at=path(time)
  const spots=[[96,58],[238,58]],moving=time>12300,glow=moving?path(time-300):away
  const again=(x,y)=>{
   if(!on||time<8600)return 0
   if(moving)return 1
   return Math.max(...spots.map(([sx,sy])=>Math.hypot(x-sx,y-sy)<13?between(8600,9000):0),smooth(clamp((time-9300-Math.min(...spots.map(([sx,sy])=>Math.hypot(x-sx,y-sy)))*7)/400)))
  }
  const from=floorPatch(home),to=floorPatch(glow),shine=(p,x,y)=>.15+bounced(p,x,y,2300)*.88
  sunnyRoom(at,()=>{scaled(282,120,2,()=>paintFox(0,0,false,0));dummy(24,116)},(x,y)=>{const s=again(x,y);return s===1?shine(to,x,y):s?shine(from,x,y)*(1-s)+shine(to,x,y)*s:shine(from,x,y)})
  if(on){
   // Two spots on the wall look for light: once before the sun moves, and once after.
   const dim='#8d7ba6',sunny='#ffd98a'
   for(const start of [1700,7000]){
    const patch=start<5000?home:away
    spots.forEach(([x,y],n)=>{
     const wait=start<5000?n*1900:0,out=clamp((time-start-wait)/500),back=clamp((time-start-wait-1000)/700),close=Math.abs(x-patch)<60
     lookAround(x,y,[[patch-14,116,close&&sunny],[patch+14,116,close&&sunny],[x-46,30,dim],[x+40,34,dim],[x-60,104,dim]].map(([a,b,c])=>[a,b,c||'#c9a878']),out,back)
    })
   }
   if(time>1700&&time<12300)for(const [x,y] of spots)ring(x,y,12,'#fff6da',2,.2)
   // Every spot keeps looking, a few of them in each picture.
   if(time>9200)for(let k=0;k<40;k++){
    const x=20+k%10*31,y=36+Math.floor(k/10)*20,u=(time/600+chance(k,5)*3)%3;if(u>2)continue
    const far=Math.hypot(at-x,114-y),go=(u<1?u:2-u)*Math.min(1,46/far),px=x+(at-x)*go,py=y+(114-y)*go;line(x,y,px,py,1,u<1?'#fff6da':'#ffd98a');rect(px-1,py-1,3,3,u<1?'#fff6da':'#ffd98a')
   }
   // What a spot found decides how bright it is.
   spots.forEach(([x,y],n)=>{
    const near=time<7000?n===0:n===1,asked=time<7000?1700+n*1900:7000
    if(time<asked||time>11400||time>5600&&time<7000)return
    if(time<asked+1700)write(x,y-16,'?','#fff6da',14)
    else{rect(x-42,y-31,84,14,'#120d26');write(x,y-20,near?'FOUND A LOT':'FOUND LITTLE',near?'#ffd98a':'#a79fbd',10)}
   })
  }
  if(time>6700&&time<(on?8600:12300)){rect(58,86,60,14,'#120d26');write(88,97,'OLD GLOW','#ff9a52',10)}
  if(time>=1700)banner(on?'▶ PLAYING:  LIGHT WORK ALL THE TIME':'▶ PLAYING:  NO LIGHT WORK',on?'#59ffd2':'#a79fbd')
  if(time<1700)return 'The floor throws sunlight onto the wall'
  if(!on)return time<5600?'The glow was saved earlier':time>12300&&at<home+30?'Right again, by luck':'The sun moved, the glow did not'
  return time<5500?'A spot looks where light comes from':time<7000?'The sun moves':time<9200?'The spots look again':moving?'Always looking, so always right':'The glow has moved along'
 },
 beat:t=>({say:t<1700?'Sunlight lands on the floor, and the floor throws some of it onto the wall':t<5500?'How bright is a spot on the wall? It looks around. Close to the sunny floor it finds a lot, far away only a little':t<7000?'Now the sun moves':t<9200?'With: the spots look around again, and find something else. Without: nobody looks, so the old glow stays':t<12300?'Now the glow fits the sun again. In a game this takes a blink':'All spots keep looking while you play, a few in every picture. That is why the glow follows, and why it costs so much'})},
'Baked GI':{plainFirst:true,still:10600,loop:16400,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),sun=92,box=[166,78,200,112],points=floorPatch(sun)
  // The bounced light for every block of the room, worked out once.
  const name=scenes['Baked GI'];name.light??=Array.from({length:40*16},(_,k)=>bounced(points,k%40*8+4,Math.min(110,Math.floor(k/40)*8+4+8),4200,[box]))
  const asks=[[108,60,1800],[232,76,3900]],done=on?clamp((time-6000)/2200):0,moved=between(12600,13800)
  const cell=(x,y)=>Math.max(0,Math.floor((y-8)/8))*40+Math.floor(x/8)
  sunnyRoom(sun,()=>{},(x,y)=>{
   const c=cell(x,y),known=on&&(c<80+done*480||asks.some(([ax,ay,at])=>time>at+1650&&Math.abs(x-ax)<8&&Math.abs(y-ay)<8))
   return known?.17+name.light[c]*.9:.36
  })
  const x=box[0]+76*moved,play=time>8300
  rect(x,box[1],34,34,'#5fb8a6');rect(x,box[1],34,4,'#a4ecd8');eyes(x+8,88);eyes(x+20,88)
  if(moved>.05)for(let k=0;k<34;k+=6){rect(box[0]+k,box[1],3,2,'#fff6da');rect(box[0]+k,110,3,2,'#fff6da');rect(box[0],box[1]+k,2,3,'#fff6da');rect(198,box[1]+k,2,3,'#fff6da')}
  if(on){
   const sunny='#ffd98a',dim='#8d7ba6'
   for(const [ax,ay,at] of asks){
    const out=clamp((time-at)/500),back=clamp((time-at-900)/700);if(out<=0||time>6000)continue
    // The second spot is behind the block, so its lines to the sunny floor stop there.
    lookAround(ax,ay,ax<160?[[78,116,sunny],[92,116,sunny],[106,116,sunny],[60,32,dim],[150,30,dim],[20,70,dim]]:[[200,88,dim],[200,98,dim],[200,108,dim],[210,32,dim],[290,34,dim],[300,96,dim]],out,back)
    if(ax>160&&out===1)for(const s of [1,-1])line(195,98-6*s,207,98+6*s,3,'#ff5a4a')
    rect(ax-9,ay-9,18,2,'#fff6da');rect(ax-9,ay+7,18,2,'#fff6da');rect(ax-9,ay-9,2,18,'#fff6da');rect(ax+7,ay-9,2,18,'#fff6da')
   }
   if(done>0&&done<1){const c=80+Math.floor(done*480);corners(c%40*8-2,Math.floor(c/40)*8+6,12,12)}
  }
  if(play){const run=((time-8300)/4300)%2,u=clamp(run),step=time<12600;ctx.save();if(!step){ctx.translate(560,0);ctx.scale(-1,1)}scaled(Math.round(20+260*u),122,2,()=>paintFox(0,0,false,step?time:0));ctx.restore()}
  if(time>=1700&&!play){
   if(on){
    banner('BEFORE YOU PLAY:  2 HOURS OF WORK');disc(48,132,8,'#fff6da');const a=time<6000?0:(time-6000)/70;line(48,132,48+6*Math.sin(a),132-6*Math.cos(a),2,'#351642');line(48,132,48+4*Math.sin(a/12),132-4*Math.cos(a/12),2,'#351642')
   }else banner('BEFORE YOU PLAY:  NOTHING','#a79fbd')
  }
  if(play)banner('▶ PLAYING:  NO LIGHT WORK','#59ffd2')
  if(time<1700)return 'Everything outside the sun is the same grey'
  if(!on)return play?'Flat and grey':'Nothing is prepared'
  return time<3900?'One spot looks for light':time<6000?'This one is behind the block':time<8300?'Every spot gets its turn':time<12600?'Saved, so it is only shown':'The block moved, its shadow stayed'
 },
 beat:t=>({say:t<1700?'Sun falls on the floor. Without bounced light, all the rest is one flat grey':t<3900?'Before the game starts, one spot looks around the room. It finds the sunny floor, and saves how bright that makes it':t<6000?'The next one is behind the block and can’t see the sunny floor. It saves “dark”':t<8300?'Every spot does this. It takes hours, so it can’t happen while you play':t<12600?'While you play, the game only shows what was saved. That is no work at all':'The price: saved light can’t change. The block moves, and its shadow stays behind'})},
'Color Bleeding':{plainFirst:true,still:7200,loop:15200,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),red=[226,42,48],green=[40,190,84],u=between(7900,8400),wall=blend(red,green,u)
  const points=Array.from({length:7},(_,k)=>[45,24+k*13]),hit=[34,54],lamp=[166,20],goal=[84,86]
  // The ball gets its colour first, then everything else, the nearest things before the rest.
  const reach=(x,y,ball,from)=>ball?between(from,from+400):smooth(clamp((time-from-700-Math.hypot(x-45,y-60)*4)/400))
  const own=(x,y)=>x<44&&y<112+(44-x)*.66
  lightUp(()=>{
   rect(0,0,320,142,'#d8d4dc');rect(0,112,320,30,'#e4dfe2');rect(0,111,320,2,'#f4f0f0')
   for(let x=0;x<44;x++)rect(x,0,1,112+(44-x)*.66,rgb(wall))
   disc(102,97,22,'#f4f2f4');rect(172,72,38,46,'#f4f2f4');scaled(272,120,2,()=>paintFox(0,0,false,0))
  },(x,y)=>{
   if(own(x,y)){const k=.5+.75/(1+((x-hit[0])**2+(y-hit[1])**2)/1500);return [k,k,k]}
   const ball=Math.hypot(x-102,y-97)<22.5;let k=.62,near=bounced(points,x,y,5200)*.72
   if(ball){k=.6+.36*clamp((120-y)/46);near*=1.4*clamp(.75-(x-102)/26)}
   else if(x>=172&&x<210&&y>=72&&y<118){k=.84;near*=1.4*clamp(1.3-(x-172)/30)}
   else if(y>=112)k=Math.hypot((x-104)/26,(y-121)/4)<1||Math.hypot((x-192)/28,(y-119)/4)<1?.42:.7
   if(!on)return [k,k,k]
   const again=time>8400,a=again?reach(x,y,ball,12000):reach(x,y,ball,5300)*(1-u);return (again?green:red).map(c=>k+near*a*(c/255*1.6-.62))
  })
  // A white lamp that only points at the wall.
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.moveTo(160,16);ctx.lineTo(162,28);ctx.lineTo(44,92);ctx.lineTo(44,18);ctx.fill();ctx.restore()
  rect(170,0,4,14,'#2b2048');for(let j=0;j<18;j++)rect(160+j,14+j*.1,1,14-j*.3,'#2b2048');rect(158,14,4,14,'#ffffff')
  // White light is three colours that travel together. The wall keeps some of them and sends the rest back.
  const colors=[[255,64,64],[70,220,90],[80,130,255]]
  const trip=(start,left)=>{
   const go=clamp((time-start)/1300),stop=clamp((time-start-1400)/1100),on2=clamp((time-start-2500)/900)
   if(go<=0)return
   colors.forEach((c,k)=>{
    const side=(k-1)*9,x=lamp[0]-10+(hit[0]+10-lamp[0]+10)*go,y=lamp[1]+4+(hit[1]-lamp[1]-4)*go+side
    if(k!==left||!on){if(stop<1){disc(Math.round(x-8*stop),Math.round(y),Math.round(6*(1-stop)),'#120d26');disc(Math.round(x-8*stop),Math.round(y),Math.round(5*(1-stop)),rgb(c));if(stop>0&&k!==left){for(const s of [1,-1])line(x-13,y-5*s,x-3,y+5*s,2,'#120d26')}}}
    else if(on2<1){const bx=x+(goal[0]-x)*on2,by=y+(goal[1]-y)*on2;if(on2>0)line(x,y,bx,by,2,rgb(c));disc(Math.round(bx),Math.round(by),6,'#120d26');disc(Math.round(bx),Math.round(by),5,rgb(c))}
   })
   if(on){const more=clamp((time-start-3500)/1100);if(more>0&&more<1)for(const [y0,x1,y1] of [[30,172,84],[70,180,130],[90,130,132],[24,240,40],[50,250,96]])for(let j=0;j<6;j++){const v=more-j*.03;if(v>0)rect(46+(x1-46)*v,y0+(y1-y0)*v,4,4,rgb(colors[left]))}}
  }
  if(time<7900)trip(1900,0);else trip(8600,1)
  if(time>1800&&time<3200)tag(118,4,'WHITE LIGHT')
  if(!on)return time<7900?'The red light goes no further':'Green wall, same plain ball'
  return time<3300?'White light hits a red wall':time<4100?'Red is thrown back, the rest is not':time<5400?'The red light lands on the ball':time<7900?'White things near the wall turn pink':time<12000?'A green wall throws back green':'Now they turn green'
 },
 beat:t=>({say:t<1900?'A white lamp shines at a red wall. The ball and the block are white':t<3300?'White light is really red, green and blue light together':t<4100?'The red wall swallows the green and the blue. Only red is thrown back. That is why the wall looks red':t<5400?'That red light flies on and lands on the ball. The side facing the wall turns pink':t<7900?'It lands everywhere, most of all close to the wall':t<12000?'Paint the wall green, and it throws back green instead':'So the same white things now look green'})},
'Lightmaps':{plainFirst:true,still:13200,loop:16200,
 draw(on,time){
  if(noted)return
  const m=mapRoom,between=(from,to)=>smooth(clamp((time-from)/(to-from))),off=f=>on?between(1800+f*550,2500+f*550):0,back=f=>on?between(9800+f*800,10500+f*800):0
  rect(0,0,320,142,'#120d26');still('lightmap room',()=>{for(const f of [0,1,2])m.paint(f,false)})
  for(const f of [0,1,2])if(back(f)===1)still('lightmap lit '+f,()=>m.paint(f,true))
  // Each face is a sheet of 22 by 14 blocks that can lie on the wall or flat in the picture.
  const asks=[[0,15,4,4000],[2,17,6,5800]],filled=clamp((time-7700)/1700)*924
  const blockAt=(f,i,j,u)=>{
   const [sx,sy,w,h]=m.sheet[f],flat=[sx+i*w/22,sy+j*h/14,w/22,h/14];if(u===0)return flat
   const a=m.at(...m.place(f,i/22,j/14)),b=m.at(...m.place(f,(i+1)/22,(j+1)/14));return blend(flat,[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])],u)
  }
  const sheet=(f,u)=>{
   for(let j=0;j<14;j++)for(let i=0;i<22;i++){
    const [x,y,w,h]=blockAt(f,i,j,u),known=f*308+j*22+i<filled||asks.some(([g,a,b,at])=>g===f&&a===i&&b===j&&time>at+1100),k=m.block(f,i,j)
    rect(x,y,Math.ceil(w+.4),Math.ceil(h+.4),known?rgb([222*k,208*k,180*k]):(i+j)%2?'#40346e':'#382c62')
   }
  }
  m.box(back(2)===1)
  const [lx,ly]=m.at(...m.lamp);rect(lx-1,10,2,ly-14,'#2b2048');disc(Math.round(lx),Math.round(ly),5,'#ffe9a8');disc(Math.round(lx),Math.round(ly),3,'#ffffff')
  if(on){
   for(const f of [0,1,2]){
    if(off(f)===0)continue
    sheet(f,1-off(f))
    if(back(f)>0&&back(f)<1)sheet(f,back(f))
   }
   // Two blocks as an example: one can see the lamp, for the other the crate is in the way.
   for(const [f,i,j,at] of asks){
    if(time<at||time>at+1700)continue
    const [x,y,w,h]=blockAt(f,i,j,0),[px,py]=m.at(...m.place(f,(i+.5)/22,(j+.5)/14)),ask=clamp((time-at-200)/300),look=clamp((time-at-550)/400)
    corners(x-5,y-5,w+10,h+10);line(x+w/2,y+h/2,x+w/2+(px-x-w/2)*ask,y+h/2+(py-y-h/2)*ask,1,'#59ffd2')
    if(ask===1)disc(Math.round(px),Math.round(py),3,'#59ffd2')
    if(time>at+1100)write(x+w/2,y-9,f===0?'BRIGHT':'DARK',f===0?'#fff3a8':'#ff9a52',10)
    if(f===0)ray(px,py,lx,ly,look,'#fff3a8')
    else if(look>0){const u=Math.min(look,.34);line(px,py,px+(lx-px)*u,py+(ly-py)*u,2,'#ff9a52');if(look>=.34){const x=px+(lx-px)*.34,y=py+(ly-py)*.34;line(x-5,y-5,x+5,y+5,3,'#ff5a4a');line(x-5,y+5,x+5,y-5,3,'#ff5a4a')}}
   }
   if(time>3400)write(257,139,'LIGHT PICTURE','#59ffd2',10)
  }
  if(time>1700)write(time<9700?98:98,139,time<9700?'BEFORE YOU PLAY':'▶ PLAYING',time<9700?'#ffedab':'#59ffd2',10)
  if(time<1800)return 'Every wall equally bright'
  if(!on)return time<9700?'Nothing is prepared':'Still equally bright'
  return time<3700?'Lay the walls out flat':time<5800?'Does the lamp reach this square?':time<7700?'Here the crate is in the way':time<9700?'Every square gets its answer':back(2)<1?'Lay the light over the walls':'The game only shows the picture'
 },
 beat:t=>({say:t<1800?'The walls have their own colours, but no light or shadow yet':t<3700?'Before the game starts, the walls and the floor are laid out flat, like a paper box that you unfold':t<5800?'Every small square belongs to one place in the room. Can the lamp reach that place? Yes, so the square becomes bright':t<7700?'For this one the crate is in the way, so it becomes dark':t<9700?'All squares together make a picture of nothing but light':t<12100?'Fold it back. Each piece lies over its own wall and makes it brighter or darker':'While you play, nobody has to ask the lamp anymore. The picture already knows'})},
'Light Probes':{plainFirst:true,still:9300,loop:18000,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),spots=[40,100,160,220,280],high=44
  // Firelight comes from the left and daylight from the right. Both get weaker further away.
  const fire=x=>[1.5,.68,.2].map(v=>v/(1+(Math.max(0,x-16)/78)**2)),day=x=>[.26,.6,1.3].map(v=>v/(1+(Math.max(0,304-x)/78)**2))
  const flick=1+.05*Math.sin(time/90),both=x=>fire(x).map((v,k)=>.16+v*flick*.8+day(x)[k]*.8)
  lightUp(()=>{rect(0,0,320,142,'#c4b4d6');for(let x=10;x<320;x+=30)rect(x,0,2,114,'#b2a0c8');rect(0,112,320,30,'#d0a8a0')},(x,y)=>both(x))
  line(4,118,28,110,4,'#3b2741');line(4,110,28,118,4,'#3b2741');for(let k=0;k<3;k++){const h=[26,18,10][k]+3*Math.sin(time/70+k);for(let j=0;j<h;j++)rect(16-(1-j/h)*[9,7,4][k],112-j,(1-j/h)*[18,14,8][k]+1,1,['#ff7a2c','#ffb347','#fff0b0'][k])}
  rect(298,22,22,56,'#3a2a50');rect(301,25,19,50,'#cfe6ff');rect(301,48,19,3,'#3a2a50')
  // First a walk to see what is wrong, then the balls get their colours, then two more walks.
  const first=time<1700,play=time>7200,out=clamp((time-7900)/4600),home=clamp((time-14400)/3300),x=first?60+200*time/1700:60+200*(out-home),left=play&&home>0
  const show=on?between(1800,2100)*(1-between(13300,13900)):0,known=n=>n===1?between(3900,4300):between(5300+n*250,5700+n*250)
  if(on){
   if(time<4300)lookAround(100,high,[[18,100,'#ff9a3c'],[24,88,'#ff9a3c'],[16,78,'#ff9a3c'],[70,116,'#b5785e'],[130,116,'#6f5f80'],[110,6,'#6f5f80'],[300,40,'#8fc4ff']],clamp((time-2200)/500),clamp((time-3300)/800))
   ctx.save();ctx.globalAlpha=show
   spots.forEach((s,n)=>{
    const u=clamp((time-4700-n*250)/600);if(n!==1&&u>0&&u<1)for(let k=0;k<8;k++){const a=k*.785;line(s+11*Math.cos(a),high+11*Math.sin(a),s+(11+14*u)*Math.cos(a),high+(11+14*u)*Math.sin(a),1,'#fff6da')}
    // Each ball remembers what came from its left and what came from its right.
    const l=blend([96,90,112],fire(s).map(v=>40+v*200),known(n)),r=blend([96,90,112],day(s).map(v=>40+v*200),known(n))
    disc(s,high,11,'#120d26');for(let i=-9;i<=9;i++){const h=Math.round(Math.sqrt(81-i*i));rect(s+i,high-h,1,h*2+1,rgb(blend(l,r,smooth(clamp((i+5)/10)))))}
   })
   ctx.restore()
  }
  const k=Math.min(3,Math.max(0,Math.floor((x-40)/60))),part=clamp((x-40)/60-k),mix=f=>blend(f(spots[k]),f(spots[k+1]),part)
  if(on&&play&&show>0){
   ctx.save();ctx.globalAlpha=show*clamp((time-7300)/300)
   for(const [n,w] of [[k,1-part],[k+1,part]]){line(spots[n],high+12,x,74,1+4*w,'#fff6da');if(w>.04){rect(spots[n]-15,16,30,14,'#120d26');write(spots[n],27,Math.round(w*100)+'%','#59ffd2',11)}}
   ctx.restore()
  }
  if(first||play){
   const walk=first||out>0&&out<1||home>0&&home<1,l=on&&play?mix(fire):[.42,.42,.42],r=on&&play?mix(day):[.42,.42,.42]
   glaze(()=>{if(left){ctx.save();ctx.translate(2*Math.round(x),0);ctx.scale(-1,1)}scaled(Math.round(x)+4,120,3,()=>paintFox(0,0,false,walk?time:0));if(left)ctx.restore()},px=>{const u=clamp((px-x+30)/60);return blend(l,r,u).map(v=>v*1.8+.38)})
  }
  if(!first)banner(play?'▶ PLAYING':'BEFORE YOU PLAY',play?'#59ffd2':'#ffedab')
  if(!on)return first||play?'The fox never changes colour':'Nothing is prepared'
  return first?'The fox never changes colour':time<4300?'One ball looks around':time<7200?'So do the others. This is saved':time<13300?'The fox mixes the two nearest':'You never see the balls in the game'
 },
 beat:t=>({say:t<1800?'Orange fire on the left, blue daylight on the right. The fox walks from one to the other, but its colour stays the same':t<4300?'Before the game starts, one ball looks around. It remembers: orange from the left, hardly any blue from the right':t<7200?'All the balls do the same, each from its own place. The answers are saved':t<13300?'While you play, the fox asks the two nearest balls and mixes their answers. The closer one counts more':'In the game the balls are invisible. You only see a fox that fits in wherever it goes'})},
'Irradiance Volumes':{plainFirst:true,still:2700,
 draw(on,time){
  if(noted)return
  const there=(x,y)=>{const hot=Math.exp(-(120-y)/34)*1.35,sky=Math.exp(-y/50)*1.4,gem=Math.exp(-((x-290)**2+(y-66)**2)/2600)*.9;return [.1+hot+sky*.3+gem*.2,.1+hot*.48+sky*.62+gem*1,.14+hot*.16+sky*1.1+gem*.55]}
  lightUp(()=>{rect(0,0,320,142,'#b7a6c8');for(let k=0;k<60;k++)rect(chance(k,1)*320-10,chance(k,2)*118,16+k%4*7,6,k%2?'#c7b8d8':'#a392b8')},(x,y)=>there(x,y).map(v=>v*.55))
  for(let x=0;x<320;x+=2){const y=122+2*Math.sin(x*.09+time/300);rect(x,y,2,30,'#ff7a2c');rect(x,y,2,3,'#ffe08a')}
  for(let j=0;j<22;j++){rect(300-j*.4,58+j,1+j*.8,1,'#6affc0')}
  const y=78-32*Math.cos(time/4800*6.283),gx=32,gy=26,left=16,top=10
  const corner=(a,b)=>[left+a*gx,top+b*gy],a=4,b=Math.min(3,Math.floor((y-20-top)/gy))
  rect(158,0,2,y-44,'#4b3b66');rect(134,y,54,4,'#e6dcff');line(138,y,159,y-44,1,'#4b3b66');line(184,y,159,y-44,1,'#4b3b66')
  if(on){
   for(let j=0;j<5;j++)for(let i=0;i<10;i++){const [px,py]=corner(i,j);probe(px,py,i===a||i===a+1?3:2,there(px,py).map(v=>v*220))}
   const [cx,cy]=corner(a,Math.max(0,b));ctx.save();ctx.globalAlpha=.8;for(const [q,w,h] of [[[cx,cy],gx,1],[[cx,cy+gy],gx,1],[[cx,cy],1,gy],[[cx+gx,cy],1,gy]])rect(q[0],q[1],w,h,'#fff6da');ctx.restore()
  }
  glaze(()=>scaled(164,Math.round(y),2,()=>paintFox(0,0,false,0)),(px,py)=>on?there(px,py).map(v=>v*1.25+.12):[.72,.62,.68])
  if(on)for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]]){const [px,py]=corner(a+i,Math.max(0,b)+j);probe(px,py,5,there(px,py).map(v=>v*235))}
  return !on?'One colour for the whole cave':y>88?'Orange from the lava':y<62?'Blue from the sky':'A mix of both'
 },
 beat:()=>({say:'A grid of saved light fills the whole space. The fox mixes the corners of the box it is in, so height counts too'})},
'DDGI (Dynamic Diffuse Global Illumination)':{plainFirst:true,still:9440,loop:15680,
 // The story has many steps, so after its start it runs slower and leaves time to look.
 clock:ms=>ms<1600?ms:1600+(ms-1600)/1.6,
 draw(on,ms){
  if(noted)return
  const time=scenes['DDGI (Dynamic Diffuse Global Illumination)'].clock(ms)
  // Both sides get the same lamp on the same wall. Only With passes that light on to the rest of the room.
  const warm=[1.4,.6,.18],cool=[.16,.5,1.55],swap=7300,lamp=time<swap?warm:cool,flat=[.36,.34,.4]
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),late=x=>smooth(clamp((time-swap-250-(x-60)*3)/900))
  const onWall=(x,y)=>x<54&&y<112+(54-x)*.55,near=x=>1/(1+((x-54)/135)**2),shine=x=>blend(warm,cool,late(x)).map(v=>v*near(x))
  const balls=[30,72].flatMap(y=>[122,170,218,266].map(x=>[x,y])),first=balls[4]
  // Spots that ask: where, when, and which balls are nearest. First one alone, then more, then the whole room.
  const asks=[[138,126,3750,[4,5]],[190,55,4650,[1,2,5,6]],[242,128,4850,[6,7]]]
  const spread=(x,y)=>{
   if(!on)return 0
   let most=0
   for(const [sx,sy,at] of asks){const d=Math.hypot(x-sx,(y-sy)*1.8);most=Math.max(most,d<15?between(at+650,at+900):0,smooth(clamp((time-5400-d*5)/400)))}
   return most
  }
  lightUp(()=>{
   paleRoom();for(let x=0;x<54;x++)rect(x,0,1,112+(54-x)*.55,x%18===0?'#b2a0c8':'#d2c6e0');rect(54,0,1,112,'#8d7ba6')
   scaled(238,122,2,()=>paintFox(0,0,false,0))
  },(x,y)=>{
   if(onWall(x,y)){const k=1/(1+((x-40)**2+(y-62)**2)/9000);return flat.map((v,n)=>v*.4+lamp[n]*k)}
   const s=spread(x,y),c=s?shine(x):flat;return flat.map((v,n)=>v+c[n]*s*.62)
  })
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=rgb(lamp.map(v=>v*150),.35);ctx.beginPath();ctx.moveTo(84,78);ctx.lineTo(84,98);ctx.lineTo(54,112);ctx.lineTo(54,14);ctx.fill();ctx.restore()
  // The lamp only points at the wall.
  filmLamp(98,88,-1,rgb(lamp.map(v=>v*230)))
  if(on){
   const seen=between(1600,1900)*(1-between(6000,6400))+between(6900,7200)*(1-between(9300,9700))
   // One ball looks around first, the others do the same right after.
   const looks=(x,y,ends,from,wide)=>{
    const out=clamp((time-from)/550),back=clamp((time-from-600)/500)
    if(out<=0||back>=1)return
    for(const [ex,ey] of ends){
     const color=ex<54?rgb(warm.map(v=>v*220)):'#9d93b8'
     line(x,y,x+(ex-x)*out,y+(ey-y)*out,1,back?color:'#fff6da')
     if(out===1){disc(ex,ey,wide,color);disc(ex+(x-ex)*back,ey+(y-ey)*back,wide,color)}
    }
   }
   looks(...first,[[36,24],[30,60],[34,92],[104,8],[150,14],[190,58],[176,112],[122,122]],1900,3)
   ctx.save();ctx.globalAlpha=seen
   balls.forEach(([x,y],n)=>{
    const knows=n===4?between(2500,3000):between(3000+(x-122)*2,3400+(x-122)*2),r=n===4?Math.round(9-3*between(3300,3700)):6
    if(n!==4&&time<3700){const u=clamp((time-2900-(x-122)*2)/500);if(u>0&&u<1)for(let k=0;k<8;k++){const a=k*.785;line(x+8*Math.cos(a),y+8*Math.sin(a),x+(8+12*u)*Math.cos(a),y+(8+12*u)*Math.sin(a),1,'#fff6da')}}
    if(time>swap&&time<8900){const turn=Math.floor(time/220)*1.1,u=time%220/220;for(let k=0;k<6;k++){const a=turn+k*1.047;line(x+8*Math.cos(a),y+8*Math.sin(a),x+(9+8*u)*Math.cos(a),y+(9+8*u)*Math.sin(a),1,'#fff6da')}}
    // It remembers which side the light comes from: bright towards the wall, grey away from it.
    const left=blend([96,90,112],shine(x).map(v=>38+v*200),knows)
    disc(x,y,r+2,'#120d26')
    for(let i=-r;i<=r;i++){const h=Math.round(Math.sqrt(r*r-i*i));rect(x+i,y-h,1,h*2+1,rgb(blend(left,[96,90,112],smooth(clamp((i+r*.3)/(r*1.1))))))}
   })
   ctx.restore()
   for(const [sx,sy,at,near] of asks){
    const ask=clamp((time-at)/300),give=clamp((time-at-400)/300)
    if(ask<=0||time>5500)continue
    for(const n of near){
     const [x,y]=balls[n],a=Math.atan2(sy-y,sx-x),bx=x+9*Math.cos(a),by=y+9*Math.sin(a)
     line(sx,sy,sx+(bx-sx)*ask,sy+(by-sy)*ask,1,'#fff6da')
     if(give>0)line(bx,by,bx+(sx-bx)*give,by+(sy-by)*give,3,rgb(shine(x).map(v=>v*230)))
    }
    for(let a=0;a<6.28;a+=.12)rect(sx+17*Math.cos(a)-1,sy+9*Math.sin(a)-1,2,2,'#fff6da')
    if(give<=0)write(sx,sy+5,'?','#fff6da',14)
   }
  }
  if(time<1600)return 'The lamp only lights one wall'
  if(!on)return time<swap?'The rest gets one flat grey':'New lamp, same grey room'
  return time<3000?'A ball looks around':time<3700?'All the balls do':time<4600?'The floor asks the nearest balls':time<6200?'So does everything else':time<swap?'The room catches the wall’s glow':time<8900?'The balls notice the new colour':'The glow has changed too'
 },
 beat:ms=>{const t=scenes['DDGI (Dynamic Diffuse Global Illumination)'].clock(ms);return {say:t<1600?'A lamp shines on one wall. Its glow should reach the rest of the room':t<3000?'One ball looks around. It remembers: orange on the left, grey on the right':t<3700?'Every ball does the same':t<4600?'A spot on the floor asks the balls nearest to it':t<6000?'So does every other spot, on the walls and the fox too':t<7300?'In a game you never see the balls, only the glow':t<8900?'The lamp turns blue. The balls keep looking, so the glow follows':'Without DDGI the room never picks up the lamp’s colour'}}},
'Radiance Cache':{still:13400,loop:15600,
 draw(on,time){
  if(noted)return
  const lamp=[52,92],left=116,wide=23,stretch=n=>n<2?650:110
  // Eight pieces of floor behind a wall want to know how bright they are. In order: which piece, and when it starts to look.
  const asks=[[6,1700],[7,5800],[5,9600],[4,10100],[1,10600],[0,11100],[2,11600],[3,12100]]
  const wall=k=>k>3?[296,58+(k-6)*5]:[116,84-(k-1)*5]
  const path=k=>[[left+wide*(k+.5),114],wall(k),[k>3?200:180,16],[24,k>3?68:62],lamp]
  // With: the first look in each half has to go all the way. The ones after it land where the answer is already saved.
  const jobs=asks.map(([k,at],n)=>{const full=path(k),known=on&&n!==0&&n!==4,way=known?full.slice(0,2):full,out=stretch(n)*(way.length-1),back=n<2?800:140;return {k,n,at,way,known,out,back,seen:clamp((time-at)/out)*(way.length-1),home:clamp((time-at-out-(n<2?300:0))/back)}})
  const all=smooth(clamp((time-12900)/500)),lit=Array(8).fill(0);for(const j of jobs)lit[j.k]=j.home===1?1:0
  lightUp(()=>{
   rect(0,0,320,142,'#c4b4d6');for(let x=22;x<320;x+=30)rect(x,10,2,104,'#b2a0c8');rect(0,112,320,14,'#d8a89a')
   for(let k=0;k<=8;k++)rect(left+k*wide-1,112,1,12,'#8d6a78');scaled(232,113,2,()=>paintFox(0,0,false,0))
  },(x,y)=>{
   if(x<112){const k=.22+1.15/(1+((x-lamp[0])**2+(y-lamp[1])**2)/2600);return [k*1.08,k*.92,k*.66]}
   const k=Math.floor((x-left)/wide),on1=y>=112?(lit[k]||0):all,v=.24+on1*.56;return [v*(1+.1*on1),v*(1-.04*on1),v*(1.2-.5*on1)]
  })
  // The room from the side. The wall in the middle hides the lamp from the floor on the right.
  rect(0,0,320,14,'#120d26');rect(0,0,20,142,'#120d26');rect(300,0,20,142,'#120d26');rect(106,54,10,58,'#3a2c60');rect(106,54,10,3,'#8577b8')
  rect(0,124,320,18,'#120d26');rect(lamp[0]-10,104,20,8,'#2b2048');rect(lamp[0]-1,96,2,8,'#2b2048');disc(...lamp,7,'#ffe9a8');disc(...lamp,4,'#ffffff')
  let steps=0
  for(const j of jobs){
   if(time<j.at)continue
   steps+=Math.ceil(j.seen)
   if(j.home===1)continue
   j.way.slice(1).forEach(([bx,by],s)=>{
    const [ax,ay]=j.way[s],u=clamp(j.seen-s);if(u>0)ray(ax,ay,bx,by,u,'#fff6da',2)
    if(u===1&&(s<j.way.length-2||j.known)&&j.n<2&&!(s===0&&on))disc(bx,by,3,'#fff6da')
   })
   // The answer runs back the same way.
   if(j.home>0){const v=(1-j.home)*(j.way.length-1),s=Math.min(j.way.length-2,Math.floor(v)),[ax,ay]=j.way[s],[bx,by]=j.way[s+1],u=v-s;disc(Math.round(ax+(bx-ax)*u),Math.round(ay+(by-ay)*u),6,'#120d26');disc(Math.round(ax+(bx-ax)*u),Math.round(ay+(by-ay)*u),5,'#ffdf5a')}
  }
  if(on)for(const n of [0,4]){
   const j=jobs[n];if(j.home<.75)continue
   const [x,y]=wall(j.k),now=jobs.some(q=>q.known&&q.k>3===j.k>3&&time>=q.at&&q.home<1&&q.seen===1)
   ring(x,y,now?17:14,now?'#ffffff':'#59ffd2',2,.16);disc(x,y,6,'#120d26');disc(x,y,5,'#ffdf5a')
   plate(j.k>3?256:150,j.k>3?50:72,now?'READ IT':'SAVED','#59ffd2')
  }
  for(const [n,from] of [[0,1700],[1,5800]])if(time>=from-500&&jobs[n].home<1)write(left+wide*(asks[n][0]+.5),108,'?','#ffffff',14)
  write(44,137,'STEPS',on?'#59ffd2':'#ff9a52',11);write(78,137,String(steps),'#ffffff',13);for(let k=0;k<steps;k++)rect(94+k*6.6,128,5,10,on?'#59ffd2':'#ff9a52')
  if(time<1700)return 'A wall hides the lamp from this floor'
  if(time<4300)return 'How bright is this piece of floor?'
  if(time<5800)return on?'The answer is saved on the way back':'The answer goes back to the floor'
  if(time<9600)return on?'The next one reads the saved answer':'The next one goes all the way again'
  return time<12900?(on?'Long way once, then short ones':'Every piece goes the long way'):on?'Same light, 14 steps':'Same light, 32 steps'
 },
 beat:t=>({say:t<1700?'A wall stands between the lamp and the floor on the right. Light only gets there by bouncing around':t<4300?'How bright is this piece of floor? The game follows a line from wall to wall until it finds the lamp. That takes 4 steps':t<5800?'The answer runs back to the floor. With: it is also saved at the place on the wall where the look first landed':t<9600?'The piece next to it lands almost at the same place. With: the answer is already there, so 1 step is enough. Without: 4 steps again':t<12900?'The left half lands on another wall, so the first look there goes all the way too. With: the rest read its answer. Without: 4 steps for every piece':'The light is the same on both sides. With a cache it took less than half the work'})},
'Surfel GI':{plainFirst:true,still:9900,loop:16400,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),fall=time<11000?0:clamp((time-11000)/350),landed=fall===1,box=[98,80,38]
  // Which surface a spot belongs to, and where on it, measured so that stickers look flat on it.
  const face=(x,y,crate)=>{
   if(crate&&x>=box[0]&&x<box[0]+box[2]&&y>=box[1]&&y<box[1]+box[2])return ['crate',x,y]
   const d=Math.hypot(x-216,y-88)/27;if(d<1){const k=1+d*d*.5;return ['ball',(x-216)*k,(y-88)*k]}
   if(x<54&&y<104+(54-x)*.7)return ['red',x*1.8,y-(54-x)*.35]
   return y>=104?['floor',x+(y-104)*.35,(y-104)*2.4+200]:['wall',x,y]
  }
  const red=Array.from({length:7},(_,k)=>[54,18+k*13]),glow=(f,x,y)=>{
   if(f==='red')return [.95,.95,.95]
   let k=bounced(red,x,y,5200)*1.15,s=.26
   if(f==='ball'){k*=clamp(1.05-(x-196)/44);s=.22+.3*clamp((112-y)/50)}
   if(f==='crate'){k*=clamp(1.25-(x-box[0])/60);s=y<box[1]+4?.5:.36}
   return [s+k*1.2,s+k*.3,s+k*.32]
  }
  // Worked out once: the stickers, and for every spot its surface, the closest sticker and how far off that is. Once without the crate and once with it.
  if(!drawSurfels.rooms){
   const list=[];for(const crate of [false,true])for(let n=0;n<1500;n++){const x=crate?box[0]+chance(n,3)*box[2]:chance(n,7)*320,y=crate?box[1]+chance(n,4)*box[2]:chance(n,8)*142,[f,a,b]=face(x,y,crate);if(list.every(s=>s[0]!==f||Math.hypot(s[1]-a,s[2]-b)>13))list.push([f,a,b,x,y,chance(n,9)])}
   drawSurfels.list=list
   drawSurfels.rooms=[false,true].map(crate=>Array.from({length:320*142},(_,i)=>{
    const x=i%320,y=Math.floor(i/320),[f,a,b]=face(x,y,crate);let best,far=99
    for(const s of list)if(s[0]===f){const d=Math.hypot(s[1]-a,s[2]-b);if(d<far){far=d;best=s}}
    return {f,best,far,soft:glow(f,x,y),flat:best&&glow(f,best[3],best[4]).map(v=>v*1.08)}
   }))
  }
  const closest=(f,x,y)=>drawSurfels.list.filter(s=>s[0]===f).reduce((a,b)=>Math.hypot(a[3]-x,a[4]-y)<Math.hypot(b[3]-x,b[4]-y)?a:b)
  // Two examples: one near the red wall, one on the far side of the ball.
  const asks=[[closest('floor',88,120),3700,'FOUND RED','#ff6b70'],[closest('ball',230,84),6000,'FOUND ONLY GREY','#c9bfe6']]
  const born=s=>!on?0:s[0]==='crate'?clamp((time-11700-s[5]*500)/160):clamp((time-1750-s[5]*1200)/160)
  const filled=s=>{const ask=asks.find(q=>q[0]===s),at=ask?ask[1]+1300:s[0]==='crate'?12700+(s[3]-box[0])*8:8000+(s[3]-54)*3;return clamp((time-at)/250)}
  const melt=on?between(9300,9900):0,meltBox=on?between(13600,14200):0
  lightUp(()=>{
   rect(0,0,320,142,'#dcd6e2');for(let x=0;x<54;x++)rect(x,0,1,104+(54-x)*.7,'#e8323c');rect(54,104,266,38,'#e8e0e2');for(let x=0;x<54;x++)rect(x,104+(54-x)*.7,1,60,'#e8e0e2')
   disc2(222,117,30,'#b4aab8',.16);disc(216,88,27,'#f4f0f4');if(landed){disc2(122,120,24,'#b4aab8',.16);rect(...box,box[2],'#ffffff')}
  },(x,y)=>{
   const {f,best,far,soft,flat}=drawSurfels.rooms[landed?1:0][y*320+x]
   if(f==='red'){const k=.45+.75/(1+((x-34)**2+(y-54)**2)/1500),r=on&&time>1700&&best?9.5*born(best)*(1-melt):0,v=far<r?far>r-1.5?.18:k*1.12:k;return [v,v,v]}
   const s=f==='ball'?.24+.2*clamp((112-y)/50):f==='crate'?y<box[1]+4?.55:.42:.3,base=[s,s*.97,s*1.12],m=f==='crate'?meltBox:melt
   if(!on||time<1700)return base
   if(m===1)return soft
   const r=best?9.5*born(best):0,now=best&&far<r?(far>r-1.5?[.1,.07,.13]:blend(base.map(v=>v*1.3),flat,filled(best))):base
   return m?blend(now,soft,m):now
  })
  // The lamp only points at the red wall.
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,255,255,.15)';ctx.beginPath();ctx.moveTo(160,16);ctx.lineTo(162,28);ctx.lineTo(54,92);ctx.lineTo(54,18);ctx.fill();ctx.restore()
  rect(170,0,4,14,'#2b2048');for(let j=0;j<18;j++)rect(160+j,14+j*.1,1,14-j*.3,'#2b2048');rect(158,14,4,14,'#ffffff')
  if(time>=11000&&!landed){const y=box[1]-90*(1-fall*fall);rect(box[0],y,box[2],box[2],'#6b6878');rect(box[0],y,box[2],4,'#8c889d')}
  if(on)asks.forEach(([s,at,label,color],n)=>{
   if(time<at-200||time>at+2200)return
   const x=Math.round(s[3]),y=Math.round(s[4]),grey='#9a90ac'
   for(const thick of [0,1])lookAround(x,y+thick,n?[[306,50,grey],[312,92,grey],[276,18,grey],[290,128,grey],[256,132,grey]]:[[40,44,'#ff4a50'],[30,78,'#ff4a50'],[46,90,'#ff4a50'],[136,40,grey],[112,16,grey],[188,92,grey]],clamp((time-at)/500),clamp((time-at-800)/600))
   ring(x,y,12,'#ffffff',2,.16);if(time<at+1300)write(x,y-16,'?','#ffffff',14);else plate(n?x:x+28,y-19,label,color)
  })
  if(time<1700)return 'The lamp only lights the red wall'
  if(!on)return time<11000?'The red wall gives nothing to the room':'A new box, just as grey'
  return time<3500?'Stickers cover everything you see':time<5800?'One sticker looks around':time<7900?'This one can’t see the red wall':time<9300?'All stickers fill in what they found':time<11000?'Blended, they are soft light':time<11600?'A box drops in':time<13600?'It gets its own stickers':'Now it catches the red light too'
 },
 beat:t=>({say:t<1700?'A lamp shines on a red wall. Some of that red light should reach the rest of the room':t<3500?'The game puts flat round stickers on everything you can see. They are still empty':t<5800?'One sticker looks around. The red wall is close, so it finds a lot of red, and remembers it':t<7900?'This one sits on the far side of the ball. It only finds grey':t<9300?'Every sticker does this, and fills with the light it found':t<11000?'The edges are blended away. In a game you never see the stickers, only the soft light':t<11600?'Something new lands in the room':'New things get stickers at once, and those look around too. Nothing has to be prepared'})},
'Voxel GI (VXGI)':{plainFirst:true,still:10900,loop:16600,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),spot=[160,46],burn=1-between(12000,12300)
  const cubes=on?clamp((time-1700)/800)*(1-clamp((time-9500)/700))+clamp((time-12500)/300)*(1-clamp((time-14000)/500)):0
  // The glow starts at the spot that asked first, and later loses the orange of the fire.
  const spread=(x,y)=>on?smooth(clamp((time-9400-Math.hypot(x-spot[0],y-spot[1])*4)/400)):0,warm=1-between(12900,13000)
  const fire=floorPatch(40,30,86),gem=floorPatch(284,24,84)
  const paint=()=>{
   rect(0,0,320,142,'#b9a9ce');for(let x=10;x<320;x+=30)rect(x,0,2,114,'#a897c0');rect(0,112,320,30,'#c09a9a');rect(12,62,58,50,'#6a4a58');rect(22,72,38,40,burn>.5?'#ff8a34':'#3a2a34')
   if(burn>.5){rect(30,84,22,28,'#ffe08a')}else rect(28,104,26,8,'#5c4450')
   for(let j=0;j<40;j++)rect(284-j*.28,72+j,2+j*.56,1,'#5affc8');scaled(160,113,2,()=>paintFox(0,0,false,0))
  }
  const own=(x,y)=>x>=22&&x<60&&y>=72&&y<112&&burn>.5||Math.abs(x-285)<(y-70)*.3&&y>70&&y<112
  const light=(x,y,copied)=>{
   if(own(x,y))return [1,1,1]
   const s=copied?0:spread(x,y),a=s?bounced(fire,x,y,3600)*s*warm*1.35:0,b=s?bounced(gem,x,y,3000)*s*1.05:0
   return [.2+a*1.1+b*.2,.18+a*.5+b*1,.25+a*.18+b*.55]
  }
  if(!cubes)lightUp(paint,light)
  else develop(paint,(from,to)=>{
   const size=12
   for(let y=0;y<142;y++)for(let x=0;x<320;x++){
    const i=(y*320+x)*4,bx=Math.floor(x/size),by=Math.floor(y/size),done=chance(bx,by,4)<cubes*1.02
    // Each cube takes one colour from the middle of its place in the room. Only what shines by itself is bright in the copy.
    const px=done?Math.min(319,bx*size+6):x,py=done?Math.min(141,by*size+6):y,j=(py*320+px)*4,l=light(px,py,done),e=!done?1:x%size===0||y%size===size-1?.45:y%size<3?1.45:x%size>size-3?.8:1.12
    for(let c=0;c<3;c++)to[i+c]=from[j+c]*l[c]*e+(done&&y%size<3?10:0);to[i+3]=255
   }
  })
  if(on&&time>4200&&time<9500){
   // One spot on the wall looks two ways. Near it the cubes it checks are small, far away big ones are enough.
   const found=[]
   for(const [at,to,color,label,wide] of [[4700,[41,92],'#ff9a3c','ORANGE',40],[6800,[285,92],'#5affc8','GREEN',40]]){
    const go=clamp((time-at)/1200),back=clamp((time-at-1500)/600),dx=to[0]-spot[0],dy=to[1]-spot[1],far=Math.hypot(dx,dy);if(back===1)found.push(color)
    if(go<=0||time>at+2300)continue
    fan(...spot,Math.atan2(dy,dx),.17,far*go,'rgba(255,246,218,.22)')
    for(const [u,s] of [[.2,12],[.48,24],[1,wide]])if(go>=u){
     const x=Math.round(spot[0]+dx*u-s/2),y=Math.round(spot[1]+dy*u-s/2);if(u===1)rect(x,y,s,s,color);else{ctx.save();ctx.globalAlpha=.8;rect(x,y,s,s,'#2b2048');ctx.restore()}
     for(const q of [[x,y,s,2],[x,y+s-2,s,2],[x,y,2,s],[x+s-2,y,2,s]])rect(...q,'#fff6da')
    }
    if(go===1)plate(to[0],to[1]-26,label,color)
    if(back>0&&back<1){const u=1-back,x=Math.round(spot[0]+dx*u),y=Math.round(spot[1]+dy*u);disc(x,y,6,'#120d26');disc(x,y,5,color)}
   }
   askSpot(...spot,[found[0],found[1]]);if(!found.length)write(spot[0],spot[1]-16,'?','#ffffff',14)
  }
  if(time<1700)return 'Fire and crystal light nothing up'
  if(!on)return time<12000?'Fire and crystal light nothing up':'The fire is out, nothing else changes'
  return time<4200?'The room is copied in cubes':time<6900?'What light comes from over there?':time<9300?'And from the other side?':time<12000?'Every spot does this':time<12500?'The fire goes out':time<14000?'So its cubes go dark':'And the orange glow is gone'
 },
 beat:t=>({say:t<1700?'The fire and the crystal shine, but the room around them stays dark':t<4200?'The game makes a rough copy of the room out of cubes. Each cube remembers how much light it gives off. Fire cubes are bright, wall cubes dark':t<6900?'One spot on the wall wants to know what light reaches it. It checks small cubes close by and bigger ones further away. The last one is orange, and that colour comes back':t<9300?'It asks the other way too, and finds green. Three cubes per direction is very little work':t<12000?'Every spot does this and gets its own mix. You never see the cubes, only the glow':t<14000?'The fire goes out. The cubes are made again, and now the fire cubes are dark':'The spots ask again and find no orange, so that glow is gone'})},
'Screen-Space GI (SSGI)':{plainFirst:true,still:9400,loop:15600,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),pan=between(10200,11600)-between(14600,15500),left=Math.round(24+78*pan),top=20,w=170,h=106,spot=[146,48]
  const view=(x,y)=>x>=left&&x<left+w&&y>=top&&y<top+h,hide=on?between(1700,2100)*(1-between(7500,8000)):0
  // How much of each lamp is inside the picture.
  const pink=Array.from({length:7},(_,k)=>[78,42+k*9]),gold=Array.from({length:7},(_,k)=>[242,42+k*9]),seen=[clamp((70-left)/30),clamp((left+w-246)/24)]
  const spread=(x,y)=>on?smooth(clamp((time-7700-Math.hypot(x-spot[0],y-spot[1])*4)/400)):0
  lightUp(()=>{
   rect(0,0,320,142,'#c9bfda');for(let x=10;x<320;x+=30)rect(x,0,2,112,'#b7abcc');rect(0,112,320,30,'#cdb2b0')
   rect(38,34,38,78,'#5b2a4a');rect(42,38,30,70,'#ff4a78');rect(242,34,38,78,'#5a4326');rect(246,38,30,70,'#ffd23a');scaled(150,114,2,()=>paintFox(0,0,false,0))
  },(x,y)=>{
   if(y>=38&&y<108&&(x>=42&&x<72||x>=246&&x<276))return [1,1,1]
   const s=view(x,y)?spread(x,y):0,a=s&&seen[0]?bounced(pink,x,y,4200)*seen[0]*s:0,b=s&&seen[1]?bounced(gold,x,y,4200)*seen[1]*s:0
   return [.3+a*1.15+b*1.15,.28+a*.3+b*.86,.36+a*.5+b*.1]
  })
  // While a spot looks around, nothing outside the picture exists for it.
  if(hide){ctx.save();ctx.globalAlpha=hide*.8;rect(0,0,left,142,'#120d26');rect(left+w,0,320,142,'#120d26');rect(left,0,w,top,'#120d26');rect(left,top+h,w,40,'#120d26');ctx.restore()}
  cameraBox(left,top,w,h)
  // The signs shine just as bright outside the picture.
  ctx.save();ctx.globalAlpha=.65*(1-hide);for(const [x,c] of [[42,'#ff4a78'],[246,'#ffd23a']]){const cut=Math.min(30,Math.max(0,x<left?left-x:x+30-left-w));if(cut)rect(x<left?x:x+30-cut,38,cut,70,c)}ctx.restore()
  ctx.save();for(const [x,word,c] of [[57,'BAR','#ffffff'],[261,'TEA','#5a4326']]){ctx.globalAlpha=x>200?1-hide*.9:1;[...word].forEach((l,k)=>write(x,61+k*20,l,c,18))}ctx.restore()
  write(left+w/2,15,'YOUR SCREEN','#59ffd2',10)
  if(on&&time>3300&&time<7700){
   const a=time-3500,b=time-5500,edge=[left+w-2,60]
   lookAround(...spot,[[70,72,'#ff4a78']],clamp(a/600),clamp((a-900)/700))
   if(b>0&&b<2100){const u=clamp(b/500);line(...spot,spot[0]+(edge[0]-spot[0])*u,spot[1]+(edge[1]-spot[1])*u,2,'#fff6da');if(u===1)redCross(...edge)}
   askSpot(...spot,[a>1600&&'#ff4a78',b>600&&'#2b2048'])
   if(a<900)write(spot[0],spot[1]-14,'?','#ffffff',14)
   else if(b<0)plate(104,42,'FOUND PINK','#ff8fae')
   if(b>600)plate(247,64,'NOT ON SCREEN','#ff7a5c')
  }
  if(pan===1)plate(57,28,'STILL SHINING','#ff8fae')
  if(time<1700)return 'Two signs, but they light nothing'
  if(!on)return time<10200?'The signs light nothing':'The camera turns, nothing changes'
  return time<3300?'The game only looks at the screen':time<5400?'A spot finds the pink sign':time<7500?'The yellow sign is off the screen':time<10200?'So everything gets pink light only':time<11700?'The camera turns':time<14600?'Now it is all yellow. The signs did not change':'Turning back'
 },
 beat:t=>({say:t<1700?'A pink sign and a yellow sign. The frame is what you see on your screen':t<3300?'The game has just drawn this picture, so it knows every colour in it. To find light, it looks only there':t<5400?'One spot on the wall looks around in the picture. It finds the pink sign, and takes its colour':t<7500?'It looks the other way and reaches the edge. The yellow sign is right there, but the game can’t know that':t<10200?'Every spot does this. The fox gets pink light, and nothing from the yellow sign':t<11700?'The camera turns, and the pink sign leaves the screen':t>=14600?'Turn back, and the pink light returns':'Now all the pink is gone and everything is yellow, though both signs shine just like before. That is the mistake this trick makes'})},
'Lumen-style Hybrid GI':{plainFirst:true,still:13600,loop:17000,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),box=[84,32,152,92],spot=[164,82],copy=on?between(5300,5900)*(1-between(12600,13200)):0
  const view=(x,y)=>x>=box[0]&&x<box[0]+box[2]&&y>=box[1]&&y<box[1]+box[3],pink='#ff4a78',gold='#ffa03c',blue='#8fc8ff'
  const paint=()=>{
   for(let y=0;y<112;y+=2)rect(0,y,320,2,rgb(blend([80,130,220],[190,214,250],y/112)));rect(0,112,320,30,'#b8a2b4')
   rect(92,58,26,54,'#ff4a78');rect(96,64,18,4,'#ff8fae');rect(96,74,18,4,'#ff8fae')
   // Two houses outside the picture, with details that the rough copy will lose.
   for(const [x,y,w,c,d] of [[256,42,70,'#ffa03c','#8a4a14'],[-4,42,56,'#8f7bb0','#4b3b66']]){rect(x,y,w,112-y,c);for(let j=y+8;j<104;j+=16)for(let i=x+7;i<x+w-6;i+=13)rect(i,j,6,9,d)}
  }
  const all=(x,y)=>smooth(clamp((time-11800-Math.hypot(x-spot[0],y-spot[1])*4)/400))
  const light=(x,y)=>{
   if(!view(x,y))return [.8,.8,.8]
   if(y<112)return [1,1,1]
   return gets(x,y)
  },gets=(x,y)=>{
   const l=[.36,.34,.44],s=all(x,y),near=clamp((220-x)/110)*s,far=on?clamp((x-100)/110)*s:0,up=on?clamp((130-y)/46)*s:0
   return [l[0]+.6*near+.62*far+.16*up,l[1]+.1*near+.34*far+.26*up,l[2]+.22*near+.05*far+.42*up]
  }
  develop(paint,(from,to)=>{
   const size=14
   for(let y=0;y<142;y++)for(let x=0;x<320;x++){
    const i=(y*320+x)*4,sx=Math.floor(x/size)*size,sy=Math.floor(y/size)*size,rough=!view(x,y)&&y<126&&chance(sx,sy,2)<copy*1.02,l=light(x,y);let j=i,e=1
    // The sky is not in the copy. Everything else becomes big blocks of one colour.
    if(rough){const cx=Math.min(319,sx+7),house=cx>=256||cx<52,solid=sy+7>=112||house&&sy+7>=42;if(solid){const c=sy+7>=112?[184,162,180]:cx>=256?[240,140,50]:[143,123,176];e=x%size===0||y%size===0?.86:1;for(let c2=0;c2<3;c2++)to[i+c2]=c[c2]*e*.95;to[i+3]=255;continue}}
    for(let c=0;c<3;c++)to[i+c]=from[j+c]*l[c]*(copy&&!view(x,y)?1-.25*copy:1);to[i+3]=255
   }
  })
  glaze(()=>{rect(150,84,28,28,'#e8e0ea');rect(150,84,28,3,'#ffffff');scaled(206,113,2,()=>paintFox(0,0,false,0))},gets)
  corners(...box);plate(124,45,'YOUR SCREEN','#59ffd2')
  // One spot on top of the block asks three times. Each time it starts on the screen, and goes on only when that fails.
  const found=[],state=[0,0,0]
  const asks=[{at:1900,to:[118,74],color:pink},{at:4300,to:[262,66],edge:[236,70],color:gold,copyAt:6100},{at:8300,to:[186,5],edge:[178,33],color:blue,copyAt:8900,skyAt:9500}]
  asks.forEach((a,n)=>{
   const t=time-a.at;if(t<0)return
   const go=clamp(t/500),[x,y]=spot,next=asks[n+1]?.at||11700,live=time<next
   if(!a.edge){const back=clamp((t-1000)/700);if(back===1)found[0]=a.color;if(live){lookAround(x,y,[[...a.to,a.color]],go,back);state[0]=go===1?2:1}return}
   const more=clamp((time-(a.skyAt||a.copyAt))/400),back=on?clamp((time-(a.skyAt||a.copyAt)-700)/600):0
   if(back===1)found[n===1?2:1]=a.color
   if(!live)return
   state[0]=go===1?3:1;if(on&&time>a.copyAt-700)state[1]=n===1?(more===1?2:1):time>a.copyAt+400?3:1;if(on&&a.skyAt&&time>a.skyAt)state[2]=more===1?2:1
   if(!back){line(x,y,x+(a.edge[0]-x)*go,y+(a.edge[1]-y)*go,2,'#fff6da');if(go===1&&!(on&&more))redCross(...a.edge)}
   if(on&&more&&back<1){if(!back)line(...a.edge,a.edge[0]+(a.to[0]-a.edge[0])*more,a.edge[1]+(a.to[1]-a.edge[1])*more,2,'#fff6da');if(more===1)lookAround(x,y,[[...a.to,a.color]],1,Math.max(back,.001))}
  })
  if(time>1700&&time<11800)askSpot(...spot,[found[0],found[1],found[2]])
  rect(0,126,320,16,'#120d26')
  ;[['SCREEN',48],['ROUGH COPY',160],['SKY',274]].forEach(([word,x],n)=>{
   const s=time>11700?(n===0||on?2:0):state[n];if(!on&&n)return
   write(x,138,`${n+1} ${word}`+(s===2?' ✓':s===3?' ✗':''),['#8577b8','#ffffff','#59ffd2','#ff6b5a'][s],11)
  })
  if(time<1700)return 'The things on the ground get no colour'
  if(time<4300)return 'The pink wall is on the screen'
  if(!on)return time<8300?'This way it leaves the screen':time<11800?'Up there is nothing either':'Only the pink light is there'
  return time<5300?'This way it leaves the screen':time<8300?'So it asks the rough copy':time<9500?'Not on the screen, not in the copy':time<11800?'So it is the sky':time<13400?'Every spot does this':'Light from all sides'
 },
 beat:t=>({say:t<1700?'The frame is what you see on your screen. Around it is the rest of the world':t<4300?'A spot on the block looks for light. First it looks on the screen, and there is the pink wall':t<5300?'To the right it leaves the screen. Without: it stops here and finds nothing':t<8300?'With: there is also a rough copy of the world, made of simple blocks. It is ugly, but the orange house is in it':t<9500?'Upwards: not on the screen, and not in the copy either':t<11800?'If nothing is in the way, it must be open sky, so it gets blue':'Every spot does this. With: light from the wall, the house and the sky. Without: only from what is on the screen'})},
'Multi-Bounce Indirect Light':{plainFirst:true,still:4200,
 draw(on,time){
  if(noted)return
  const count=on?1+[2000,2800,3600].filter(t=>time>=t).length:1,rooms=[[8,78],[84,154],[160,230],[236,312]]
  const path=[[22,0],[54,112],[81,9],[119,112],[157,9],[195,112],[233,9],[272,104]]
  rect(0,0,320,142,'#120d26')
  lightUp(()=>{for(const [a,b] of rooms){rect(a,8,b-a,104,'#c9b9da');for(let x=a+12;x<b;x+=22)rect(x,8,2,104,'#b7a5cc')}rect(8,112,304,22,'#cc958a');for(const x of [78,154,230]){rect(x,8,6,104,'#4b3b66');rect(x,8,6,42,'#c9b9da')}paintFox(274,112,false,0)},(x,y)=>{
   if(y<8||y>=134||x<8||x>=312)return [.3,.2,.4]
   const n=Math.min(3,Math.floor((x-6)/76)),[a,b]=rooms[n],k=.05+(n<count?[.62,.6,.55,.52][n]*(1.05-.5*Math.hypot((x-(a+b)/2)/70,(y-108)/104)):0),sun=n===0&&y>=112&&Math.abs(x-54-(y-112)*.3)<15?.8:0
   return [(k+sun)*1.06,(k+sun)*.94,(k+sun)*.84]
  })
  rect(12,4,20,5,'#fff6d0')
  const go=on?clamp((time-(count===1?0:[0,0,2000,2800,3600][count]))/500):1,upto=count*2-2
  for(let k=0;k<count*2&&k<7;k++){const u=k===0||k<=upto-2?1:clamp(go*2-(k-upto+1)),old=k<upto-1&&on;ctx.save();ctx.globalAlpha=old?.45:1;if(u>0)line(path[k][0],path[k][1],path[k][0]+(path[k+1][0]-path[k][0])*u,path[k][1]+(path[k+1][1]-path[k][1])*u,2,'#fff1b8');ctx.restore()}
  rect(108,120,104,20,'#120d26');write(160,135,'BOUNCES '+count,on?'#59ffd2':'#ff9a52',13)
  return count===1?'One bounce lights one room':count<4?'Every bounce reaches further':'Four bounces, and the fox is lit'
 },
 beat:t=>({say:t<2000?'After one bounce, only the first room is lit':t<3600?'Let the light bounce again, and it goes through the next opening':'Four bounces, and it reaches the fox in the last room'})},
'Sky Light':{plainFirst:true,still:2600,
 draw(on,time){
  if(noted)return
  const sky=()=>{for(let y=0;y<112;y+=2)rect(0,y,320,2,rgb(blend([58,120,214],[178,218,246],y/112)))}
  sky();disc(28,20,11,'#fff6c8')
  const amount=on?1:0
  glaze(()=>{
   rect(0,108,320,40,'#8fc06a');for(let k=0;k<60;k++)rect(chance(k,1)*320,111+chance(k,2)*31,5,1,'#7cab58')
   rect(110,30,40,78,'#d8c4a8');for(let j=0;j<6;j++)rect(110,42+j*12,40,1,'#b8a488');rect(106,24,48,8,'#e8d8c0');pine(292,110,58,'#4f9a62');scaled(206,122,2,()=>paintFox(0,0,false,0));rect(40,93,27,27,'#b9aac0')
  },(x,y)=>{
   // The tower throws a long shadow to the right, and its right side gets no sun.
   const tower=x>=106&&x<154&&y<108,ground=y>=108&&!(x>40&&x<67&&y<120),dark=tower?x>132:ground?x>146+(y-108)*.5&&x<276+(y-108)*.5:x>146&&x<262&&y>40
   const sun=dark?0:1;return [.02+sun*.84+amount*.27,.02+sun*.78+amount*.36,.03+sun*.6+amount*.56]
  })
  if(on)for(let k=0;k<9;k++){const a=-2.9+k*.33,u=(time/1300+k*.37)%1,r=112-62*u,x=206+r*1.25*Math.cos(a),y=108+r*Math.sin(a);if(y>2)ray(x-12*Math.cos(a),y-12*Math.sin(a),x-24*Math.cos(a),y-24*Math.sin(a),1,`rgba(214,238,255,${Math.sin(u*3.14)})`,2)}
  return on?'The whole sky fills in the shade':'Shade is pitch black'
 },
 beat:()=>({say:'The tower blocks the sun. But the blue sky shines too, from every side, so the shade is soft and blue'})},
'Skylight Occlusion':{plainFirst:true,still:3700,
 draw(on,time){
  if(noted)return
  const edge=112,roof=54,x=34+time*.05,inside=(px,py)=>px>edge&&py>roof&&py<114
  // How much of the sky a spot can see past the edge of the roof, from 0 to 1.
  const open=(px,py)=>px<=edge?1-.18*clamp((px-60)/52):Math.min(.82,Math.atan2(Math.max(0,py-roof),px-edge)/1.57)
  for(let y=0;y<112;y+=2)rect(0,y,320,2,rgb(blend([70,130,220],[186,220,248],y/112)))
  glaze(()=>{
   rect(0,112,320,30,'#a7a0b4');for(let k=0;k<50;k++)rect(chance(k,5)*320,115+chance(k,6)*27,7,2,'#948ca4')
   rect(edge,roof,210,60,'#a49cb8');for(let k=0;k<50;k++)rect(edge+chance(k,1)*208,roof+chance(k,2)*54,16,5,k%2?'#b4acc6':'#948ca8')
   for(let px=edge-16;px<320;px+=2)rect(px,14+16*Math.exp(-(px-edge+16)/18)+4*Math.sin(px*.07),2,roof-8+(px<edge?(edge-px)*-1.2:16)-14,'#6f9a74')
  },(px,py)=>{const under=inside(px,py)||py>=112;const k=under?(on?.06+open(px,Math.min(py,111)):1):1;return under?[.62*k,.8*k,1.08*k]:[.8,.95,.95]})
  const k=on?.05+open(x,98):1
  glaze(()=>scaled(Math.round(x),116,2,()=>paintFox(0,0,false,time)),()=>[.95*k,k,1.12*k])
  if(on)for(let n=0;n<9;n++){
   const a=-Math.PI+.2+n*.34,dx=Math.cos(a),dy=Math.sin(a);let r=26,hit=false
   while(r<150){const px=x+r*dx,py=84+r*dy;if(px>edge-4&&py<roof+4&&py>16){hit=true;break}if(px>316&&py>roof){hit=true;break}if(py<4||px<2)break;r+=2}
   line(x+24*dx,84+24*dy,x+r*dx,84+r*dy,hit?1:2,hit?'rgba(255,154,82,.55)':'#dff2ff');if(hit)disc(Math.round(x+r*dx),Math.round(84+r*dy),2,'#ff9a52')
  }
  return !on?(x>edge?'Bright as day, deep in a cave':'Out in the open'):x<edge-10?'Sees the whole sky':x<176?'The roof hides some of the sky':'Hardly any sky left, so it is dark'
 },
 beat:t=>({say:t<1360?'Each ray asks: is there open sky in this direction?':t<2840?'Under the roof, more and more rays hit rock':'Deep inside, almost no sky is left. Without this check, the cave would be as bright as outside'})},
'Bent Normals':{plainFirst:true,still:13800,loop:15800,
 draw(on,time){
  if(noted)return
  // A spot under a balcony. Low down the sky is orange, straight up it is blue.
  const roof=[118,36,320,52],wall=[300,36,320,112],boxes=[roof,wall],spot=[196,112],ways=12
  const sky=a=>blend([255,136,52],[54,112,255],smooth(clamp(-Math.sin(a)*1.5-.35)))
  const look=(x,n)=>{let free=0,dx=0,dy=0;for(let k=0;k<n;k++){const a=-Math.PI+(k+.5)*Math.PI/n;if(clear(x,111,x+340*Math.cos(a),111+340*Math.sin(a),boxes)){free++;dx+=Math.cos(a);dy+=Math.sin(a)}}return {share:free/n,angle:Math.atan2(dy,dx)}}
  still('bent sky',()=>{squares(2,(x,y)=>sky(Math.atan2(Math.min(-1,y-112),x-spot[0])),0,112);rect(118,52,182,60,'#2f2550');rect(300,36,20,76,'#4b3b66');rect(118,36,202,16,'#6b5a90');rect(118,36,202,3,'#9a8cc8')})
  const floor=(name,bent)=>still(name,()=>{rect(300,112,20,30,'#2b2048');for(let x=0;x<300;x+=2){const o=look(x,24),c=bent===undefined?[120,110,140]:sky(bent?o.angle:-Math.PI/2),k=bent===undefined?.3:.38+.82*o.share;rect(x,112,2,30,rgb(c.map(v=>v*k)))}})
  floor('bent floor plain')
  const spread=eased(time,9800,12400)
  if(spread>0){ctx.save();ctx.beginPath();ctx.rect(0,112,320*spread,30);ctx.clip();floor('bent floor '+on,on);ctx.restore()}
  const o=look(spot[0],ways),turn=on?eased(time,5600,6800):0,a=-Math.PI/2+(o.angle+Math.PI/2)*turn,gone=1-eased(time,9400,9800)
  // Lines look for open sky, one after the other.
  if(on&&time>1800&&time<9800)for(let k=0;k<ways;k++){
   const u=clamp((time-1800-k*280)/380);if(!u)continue
   const b=-Math.PI+(k+.5)*Math.PI/ways,free=clear(...spot,spot[0]+340*Math.cos(b),spot[1]+340*Math.sin(b),boxes);let r=0;while(r<230&&spot[0]+r*Math.cos(b)>3&&(free||clear(spot[0],111,spot[0]+r*Math.cos(b),111+r*Math.sin(b),boxes)))r+=2
   ctx.save();ctx.globalAlpha=gone*(free?1:time>5600?.25:.7);line(...spot,spot[0]+r*u*Math.cos(b),spot[1]+r*u*Math.sin(b),free?2:1,free?'#fff6da':'#a79fbd');if(u===1&&!free)redCross(spot[0]+r*Math.cos(b),spot[1]+r*Math.sin(b));ctx.restore()
  }
  // The arrow points at a piece of sky, and the colour there comes back to the spot.
  const aim=(x,y,w,long)=>{ray(...spot,x,y,1,'#120d26',w+4);ray(...spot,x,y,1,on&&turn?'#59ffd2':'#ffffff',w)},far=a<-1.8?176:98,tx=spot[0]+far*Math.cos(a),ty=spot[1]+far*Math.sin(a),color=sky(a)
  if(time>1200&&time<12800){
   const go=eased(time,7100,7900),back=eased(time,8300,9100)
   if(go&&time<9800)for(let d=44;d<44+(far-44)*go;d+=7)rect(spot[0]+d*Math.cos(a)-1,spot[1]+d*Math.sin(a)-1,3,3,'#ffffff')
   if(go===1&&time<9800){ring(tx,ty,10,'#ffffff',3,.2);if(time>8300){disc(Math.round(tx+(spot[0]-tx)*back),Math.round(ty+(spot[1]-ty)*back),6,'#120d26');disc(Math.round(tx+(spot[0]-tx)*back),Math.round(ty+(spot[1]-ty)*back),5,rgb(color))}}
   aim(spot[0]+40*Math.cos(a),spot[1]+40*Math.sin(a),3)
  }
  // Every other spot has its own arrow.
  if(time>9800)for(let x=24;x<300;x+=34){if(Math.abs(x-spot[0])<10||x>320*spread)continue;const b=on?look(x,24).angle:-Math.PI/2;ray(x,112,x+22*Math.cos(b),112+22*Math.sin(b),1,'#120d26',5);ray(x,112,x+22*Math.cos(b),112+22*Math.sin(b),1,on?'#59ffd2':'#ffffff',2)}
  disc(...spot,8,'#ffffff');disc(...spot,6,time>9100?rgb(color):'#2f2550');if(time<9100&&time<1200)write(spot[0],spot[1]+4,'?','#ffffff',10)
  const say=time<1200?'WHAT LIGHT GETS IN HERE?':!on?(time<7100?'ARROW: STRAIGHT UP':time<9800?'UP THERE IS BLUE':'BLUE LIGHT: IT FORGOT THE ROOF'):time<5600?'LOOK FOR OPEN SKY':time<7100?'BEND THE ARROW THAT WAY':time<9800?'OVER THERE IS ORANGE':'ORANGE LIGHT, FROM THE OPENING'
  plate(210,136,say,on||time<1200?'#59ffd2':'#ff9a52')
  return time<1200?'What light reaches the spot?':!on?(time<7100?'The arrow points up, at the roof':'It takes blue light from above the roof'):time<5600?'Which ways are open?':time<7100?'The arrow bends to the opening':time<9800?'It takes the light from over there':'Every spot has its own bent arrow'
 },
 beat:t=>({say:t<1200?'A spot under a balcony. The sky is orange low down and blue high up. Which light can get in here?':t<5600?'The game keeps an arrow for every spot, and takes the light from where it points. Without: it points straight up. With: first, lines look which ways are open. A red cross means blocked':t<7100?'With: the arrow bends to the middle of the open lines, and that arrow is saved':t<9800?'The arrow fetches the colour of the sky it points at. Without: that is the blue above the roof, which can’t really get in. The arrow knows nothing about the roof. With: it is the orange from the side':'Every spot on the ground does the same with its own arrow. With: the ground under the balcony gets the orange light that really comes in'})},
'Spherical Harmonics (SH) Lighting':{plainFirst:true,still:12000,loop:17600,
 draw(on,time){
  if(noted)return
  // Two lamps and a little light from everywhere. The strong lamp moves at the end.
  const long=d=>{const l=Math.hypot(...d);return d.map(v=>v/l)},move=eased(time,13200,15600),turn=-2.2+1.5*move
  const lamps=[[long([Math.cos(turn),Math.sin(turn),.45]),.85],[long([.55,.8,.25]),.25]],all=.12
  const basis=([x,y,z])=>[.282,.489*y,.489*z,.489*x,1.093*x*y,1.093*y*z,.315*(3*z*z-1),1.093*x*z,.546*(x*x-y*y)],keep=[3.142,2.094,2.094,2.094,.785,.785,.785,.785,.785],top=[.282,.489,.489,.489,.547,.547,.63,.547,.546]
  const parts=keep.map((k,i)=>lamps.reduce((s,[d,l])=>s+basis(d)[i]*l,0)*k+(i?0:all/.282)),shade=v=>[255,232,196].map(c=>c*clamp(v)**.6)
  const order=[0,1,3,2,4,5,6,7,8],starts=[2200,4200,5900,7600,9200,9450,9700,9950,10200],has=order.filter((_,k)=>on&&time>=starts[k])
  rect(0,0,320,142,'#17112e')
  // The real light, and a ball standing in it.
  const cy=68,left=50,right=272
  for(const [d,l] of lamps){const x=Math.round(left+44*d[0]),y=Math.round(cy+44*d[1]);disc(x,y,l>.5?8:5,'#ffe9a8');disc(x,y,l>.5?5:3,'#ffffff')}
  ball(left,cy,28,n=>shade(all+lamps.reduce((s,[d,l])=>s+l*Math.max(0,n[0]*d[0]+n[1]*d[1]+n[2]*d[2]),0)))
  write(left,117,'REAL LIGHT','#ffedab',10)
  const wide=24,high=16,dots=on?0:Math.floor(wide*high*clamp((time-2200)/8400))
  if(time<2200)write(162,70,'HOW TO SAVE THIS LIGHT?','#ffedab',10)
  else if(on){
   // Nine shapes. Each has a light end and a dark end, and its number says how much of it goes in.
   order.forEach((i,k)=>{
    const x=112+k%3*44,y=30+Math.floor(k/3)*34,sign=i===0||i===2||i>3?1:-1
    if(!has.includes(i)){ring(x-10,y,10,'#4b3b72',2,.35);return}
    ball(x-10,y,10,n=>{const v=clamp(.5+.5*sign*basis(n)[i]/top[i]);return blend([38,34,92],[255,232,170],i?v:1)})
    const n=Math.round(20*parts[i]*sign*top[i]);write(x+13,y+4,(n>0?'+':'')+n,'#59ffd2',10)
    if(k<4&&time<starts[k]+1500||k>3&&time<10900)ring(x-10,y,13,'#59ffd2',2,.2)
   })
  }else for(let k=0;k<dots;k++){
   // The whole picture: one number for every direction around the ball.
   const i=k%wide,j=Math.floor(k/wide),a=(i+.5)/wide*6.283+1.57,b=((j+.5)/high-.5)*3.14,d=[Math.cos(a)*Math.cos(b),Math.sin(b),-Math.sin(a)*Math.cos(b)]
   const v=.16+lamps.reduce((s,[q,l])=>s+l*Math.max(0,q[0]*d[0]+q[1]*d[1]+q[2]*d[2])**10*1.4,0);rect(98+i*5.4,24+j*5.4,4,4,rgb([255,232,196].map(c=>c*clamp(v))))
  }
  // The ball put together again from what was saved.
  const count=on?has.length:dots
  if(on?count:dots===wide*high)ball(right,cy,28,on?n=>{const b=basis(n);return shade(has.reduce((s,i)=>s+parts[i]*b[i],0))}:n=>shade(all+lamps.reduce((s,[d,l])=>s+l*Math.max(0,n[0]*d[0]+n[1]*d[1]+n[2]*d[2]),0)))
  else{ring(right,cy,28,'#4b3b72',2,.12);if(time>2200)write(right,cy+4,'?','#a79fbd',14)}
  write(right,117,'REBUILT','#ffedab',10)
  if(time>=2200)workBar('NUMBERS',count,wide*high,on)
  const ask=!on||time<2200?'':time<4200?'1. HOW BRIGHT?':time<5900?'2. FROM ABOVE OR BELOW?':time<7600?'3. FROM LEFT OR RIGHT?':time<9200?'4. FROM FRONT OR BACK?':time<11000?'5 TO 9. FINER SHAPES':time<13200?'9 NUMBERS, ALMOST THE SAME LOOK':'LIGHT MOVES, NUMBERS CHANGE'
  if(ask)write(170,13,ask,'#59ffd2',10);else if(time>2200)write(170,13,time<10600?'A NUMBER PER DIRECTION':'SAME LOOK, 384 NUMBERS','#ff9a52',10)
  return time<2200?'Light comes from all around the ball':!on?'Save how bright it is in every direction':time<4200?'Only how bright: the same all over':time<9200?'Each shape adds one side':time<11000?'Finer shapes for the details':time<13200?'Nine numbers rebuild the light':'The numbers follow the light'
 },
 beat:t=>({say:t<2200?'Light falls on a ball from several sides. A level can have thousands of places like this. How do you save the light of one of them?':t<4200?'Without: save a number for every direction. With: ask a few simple questions. The first is how bright it is, and the ball is the same all over':t<9200?'With: each new question is a simple shape with a light end and a dark end. Its number says how much of that shape to mix in. A minus swaps the light end and the dark end':t<11000?'With: five finer shapes, mixed in the same way, get the details right':t<13200?'Without: the rebuilt ball looks just like the real one, for 384 numbers. With: it looks almost the same, for 9':'The lamp moves. With: the nine numbers change, the shapes stay the same, and the ball still fits'})},
'Image-Based Lighting (IBL)':{plainFirst:true,still:8500,loop:14400,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),swap=9200,late=time>=swap
  // Two places. Each has a picture of what is around, and the light from every direction in it.
  const nightSky=d=>{const east=clamp(d[0]*.34+.5),low=clamp(d[1]*3+.3);return blend(blend([.3,.46,.95],[.03,.04,.16],Math.sqrt(east)),[.02,.05,.1],low)}
  const scenery=night=>()=>{
   const sky=night?nightSky:sunsetSky,hill=x=>92+7*Math.sin(x*.03)+3*Math.sin(x*.11)
   squares(2,(x,y)=>sky([(x-160)/110,(y-92)/110,-.6]).map(v=>toScreen(v*.8)))
   if(night){disc(38,62,13,'#e8f0ff');for(let k=0;k<30;k++)rect(chance(k,1)*320,chance(k,2)*76,2,2,'#c8d4ff')}
   else disc(288,70,14,'#ffe9b0')
   for(let x=0;x<320;x+=2)rect(x,hill(x),2,60,rgb(night?blend([34,58,84],[14,22,44],x/320):blend([52,92,58],[112,124,44],x/320)))
  }
  // The picture shrinks to a round photo around the fox, sends its light, and grows back.
  const small=on?Math.max(between(2100,2800)*(1-between(7000,7700)),between(9900,10500)*(1-between(12300,13000))):0
  const from=late?10700:3000,parts=late?[0,0,0]:[0,1,2].map(k=>clamp((time-from-500-k*900)/300)),all=late?between(11300,11900):between(6300,6800)
  const ways=[[1,-.1],[-.1,-1],[0,1]],step=v=>Math.round(v*6)/6
  const key=on?[late,...parts.map(step),step(all)].join():'grey',size=1-.52*small,w=320-186*small,h=142-8*small,hole=small>0
  if(!roundFox)litFox(()=>[0,0,0])
  rect(0,0,320,142,'#120d26')
  still('place '+late,scenery(late))
  if(hole){const place=kept.get('place '+late);rect(0,0,320,142,'#120d26');ctx.save();ctx.beginPath();ctx.ellipse(160,71,160*(1.45-.45*small)*w/320,71*(1.45-.45*small)*h/142,0,0,6.3);ctx.clip();ctx.drawImage(place,160-w/2,71-h/2,w,h);ctx.restore()}
  if(!kept.has('fox '+key)){const out=ctx,c=document.createElement('canvas');c.width=320;c.height=142;ctx=c.getContext('2d')
   litFox((n,c,x,y)=>{
    // Lean every spot towards its own end of the fox, so nose, tail, back and belly each face something else.
    const f=[n[0]+(x-150)/60,n[1]+(y-74)/45,n[2]*.55],m=Math.hypot(...f),face=f.map(v=>v/m),sunset=skyOnto(face,'sunset with sun',d=>sunsetSky(d,150)).map((v,k)=>v*.55+[.13,.09,.27][k]),grey=[.42,.42,.42];let l=grey
    if(on&&!late){const u=Math.max(step(all),...ways.map(([a,b],k)=>step(parts[k])*clamp((n[0]*a+n[1]*b)*2.4)));l=blend(grey,sunset,u)}
    if(on&&late)l=blend(sunset,skyOnto(face,'night',nightSky).map(v=>v*1.7),step(all))
    return c.map((v,k)=>toScreen((toLight(v)*.75+.17)*l[k]))
   });ctx=out;kept.set('fox '+key,c)}
  ctx.save();ctx.imageSmoothingEnabled=size<1;ctx.drawImage(kept.get('fox '+key),160-146*size,71-70*size,320*size,142*size);ctx.restore()
  // The flash of the camera.
  const flash=on?Math.max(0,1-Math.abs(time-1950)/180,1-Math.abs(time-9800)/160):0;if(flash>0)rect(0,0,320,142,`rgba(255,255,255,${flash*.9})`)
  if(small===1){
   const spots=late?[]:[[214,70,184,68,'#ffb04a'],[160,12,156,44,'#a48cff'],[160,130,156,98,'#8fd05a']]
   ring(160,71,68,'#fff6da',2,.03)
   spots.forEach(([x,y,a,b,c],k)=>{const u=(time-from-k*900)/500;if(u<=0||u>1.55)return;ray(x,y,a,b,Math.min(1,u),'#120d26',7);ray(x,y,a,b,Math.min(1,u),c,4);ring(x,y,9,'#ffffff',2,.25)})
   const u=(time-(late?10700:6000))/800
   if(u>0&&u<1.3)for(let k=0;k<12;k++){const a=k*.5236+.26,x=Math.cos(a),y=Math.sin(a),c=(late?nightSky:sunsetSky)([x,y,0]).map(v=>toScreen(v*(late?2.6:1.7)));ray(160+64*x,71+64*y,160+(Math.abs(x)*20+22)*x,71+30*y,Math.min(1,u),rgb(c),3)}
  }
  if(!on||time<1600)return late?'New place, same grey light':'Plain grey light. It looks pasted in'
  return time<2900?'Take a picture of the place':time<6000?'Every part of the picture is a lamp':time<7000?'Light from all around':late?(time<11300?'New place, new picture':'The fox belongs here too'):'Now it belongs here'
 },
 beat:t=>({say:t<1600?'The fox stands in a sunset but gets plain grey light. It looks pasted in':t<2900?'Take a picture of everything around the fox':t<6000?'Now the picture is the lamp. Its orange side lights the fox from the right, its sky from above, its grass from below':t<9200?'Every side of the fox has the colour it faces, so it belongs in this place':'Another place, another picture, and the light on the fox changes with it'})},
'HDRI Environment Lighting':{plainFirst:true,still:11700,loop:17000,
 draw(on,time){
  if(noted)return
  // A photo of the whole sky, bent around the scene like a dome. It is the only lamp.
  const turn=1.35*eased(time,12700,15600),sun=-2.25+turn,cloud=-1.1+turn,photo=on&&time>=2400&&time<6900?time<3700?1:time<5300?2:3:1,dark=[1,.22,.02][photo-1],shown=eased(time,300,1500)
  const at=(a,q)=>[160+158*q*Math.cos(a),118+112*q*Math.sin(a)],puffs=[[cloud,.17],[cloud+.22,.12],[cloud-2.9,.12]]
  rect(0,0,320,142,'#17112e')
  const soft=eased(time,8900,9900),hard=on?eased(time,10500,11200):0,l=[Math.cos(sun),Math.sin(sun),.35],ground=.14+(.56-.26*hard)*soft+.5*hard
  squares(2,(x,y)=>{
   const q=Math.hypot((x-160)/158,(y-118)/112);if(q>1)return
   if(q<.7)return blend([86,92,120],[140,146,168],y/118).map(v=>v*(.2+.5*soft+.12*hard))
   const a=Math.atan2((y-118)/112,(x-160)/158);if(a>-Math.PI+shown*Math.PI)return
   const [sx,sy]=at(sun,.85);if(Math.hypot(x-sx,y-sy)<9)return [255,255,255]
   const c=clamp(puffs.reduce((s,[p,w])=>s+1.5*Math.exp(-(((a-p)/w)**2)-((q-.85)/.085)**2),0))
   return blend([.16,.38,.8],[1,1,1],c).map(v=>toScreen(v*dark))
  },0,118)
  rect(0,118,320,24,'#120d26');rect(28,112,264,16,rgb([196,178,170].map(v=>v*ground)))
  // A fox and a ball, lit by the photo alone.
  const fx=128,bx=192,body=.2+(.72-.22*hard)*soft
  if(hard>0){ctx.save();ctx.globalAlpha=hard;groundShadow(fx,118,-l[0]*1.3,.3,()=>scaled(0,0,2,()=>paintFox(0,0,false,0)));ctx.restore()
   for(let k=0;k<30;k++)disc2(bx-l[0]*k*1.5,118+k*.3,15-k*.2,`rgba(26,36,64,${.07*hard})`,.24)}
  glaze(()=>scaled(fx,118,2,()=>paintFox(0,0,false,0)),x=>{const s=clamp(.5+(x-fx)/50*Math.sign(l[0]))*Math.min(1,Math.abs(l[0])*2)+.5*(1-Math.min(1,Math.abs(l[0])*2));return [1.05,1,.9].map(v=>v*(body+hard*s*.85))})
  ball(bx,102,16,n=>{const s=facingLight(n,l);return [110,214,196].map(v=>Math.min(255,v*(body*(1-.25*n[1])+hard*s*.95)+hard*s**30*160))})
  const [sx,sy]=at(sun,.85),[cx,cy]=at(cloud,.85)
  // How bright each thing in the photo is said to be.
  if(time>=6900&&time<12700){
   ring(sx,sy,13,on?'#59ffd2':'#ff9a52',2,.2);ring(cx,cy,13,'#ffffff',2,.2);const [a,b]=at(sun,.6),[c,d]=at(cloud,.6);if(time<9000){
   plate(a+4,b,on?'SUN 50 000':'SUN 1',on?'#59ffd2':'#ff9a52');plate(c,d,'CLOUD 1','#ffffff')}
  }
  // Every part of the photo sends its light down.
  const thin=clamp((time-8900)/800),strong=clamp((time-10300)/700)
  if(time<12700&&thin){ray(cx,cy+8,bx+14,90,thin,'#ffffff',1);ray(...at(-1.57+.25,.78),164,84,thin,'#8fc4ff',1)}
  if(time<12700&&strong)ray(sx+8,sy+8,fx-8,84,strong,on?'#ffe27a':'#ffffff',on?6:1)
  const say=time<2400?'A PHOTO OF THE SKY, ALL AROUND':time<6900?(on?['','PHOTO 1: NORMAL','PHOTO 2: DARK','PHOTO 3: VERY DARK'][photo]:'ONE NORMAL PHOTO'):time<8900?(on?'3 PHOTOS PUT TOGETHER: SUN FAR BRIGHTER':'SUN JUST AS WHITE AS CLOUD'):time<12700?'THE PHOTO IS THE ONLY LAMP':'TURN THE PHOTO'
  plate(160,140,say,on?'#59ffd2':'#ff9a52')
  return time<2400?'A photo of the sky goes all around':time<6900?(!on?'Sun and cloud are both plain white':photo<2?'Sun and cloud are both plain white':photo<3?'Darker: the cloud turns grey':'Very dark: only the sun is left'):time<8900?(on?'So the sun must be far brighter':'So the sun counts like a cloud'):time<10300?'Every part of the photo shines':time<12700?(on?'The sun in the photo throws shadows':'Flat light, no shadows'):on?'The shadows turn with the photo':'Still flat'
 },
 beat:t=>({say:t<2400?'There is no lamp in this scene. A photo of the sky goes all around it, and the photo will be the lamp':t<6900?'In a normal photo, sun and cloud are both plain white. With: take darker photos too. The cloud fades, the sun stays white, so now you know how much brighter it is':t<8900?'Without: the photo says that the sun is as bright as the cloud. With: the three photos are put together into one picture, which remembers that the sun is about 50,000 times brighter':t<12700?'Now every part of the photo shines on the scene. Without: the sun gives no more than a cloud. With: its strong light makes a bright side and a shadow':'Turn the photo. With: the light and the shadows turn with it, because the photo is the lamp'})},
'Physical Sun & Sky':{plainFirst:true,still:10800,loop:16600,
 draw(on,time){
  if(noted)return
  const high=1-eased(time,5600,7800)+eased(time,13800,16000),e=.3+.96*high,wide=198,spot=[28,112],top=70
  // How much red, green and blue is left after a stretch of air. Blue is thrown aside the most.
  const loss=[.001,.0065,.013],road=(spot[1]-top)/Math.sin(e),left=d=>loss.map(k=>on?Math.exp(-k*Math.max(0,d)):1),arrive=left(road),mix=arrive.map(v=>toScreen(v))
  rect(0,0,320,142,'#120d26');for(let k=0;k<26;k++)rect(chance(k,1)*wide,chance(k,2)*64,1,1,'#c8d4ff')
  // Seen from the side: the ground, the air above it, and sunlight on its way to the fox.
  rect(0,top,wide,112-top,on?'#1f3a72':'#2c2748');rect(0,top,wide,1,on?'#6fa8ff':'#5a4c86');rect(0,112,wide,7,'#4f8a5c')
  const dx=Math.cos(e),dy=-Math.sin(e),far=road+20+28*high,grow=eased(time,900,2200),colors=[[255,84,70],[80,224,110],[90,150,255]]
  const sunX=Math.round(spot[0]+far*dx),sunY=Math.round(spot[1]+far*dy)
  for(let d=far;d>far*(1-grow)+4;d-=1.5){const v=left(road-d);colors.forEach((c,k)=>{const s=(k-1)*4;if(v[k]<.1)return;ctx.globalAlpha=v[k];rect(spot[0]+d*dx-dy*s-1.5,spot[1]+d*dy+dx*s-1.5,4,4,rgb(c));ctx.globalAlpha=1})}
  disc(sunX,sunY,9,'#fff6c8');disc(sunX,sunY,6,'#ffffff')
  // Blue bits jump out of the beam and fly all over the sky.
  if(on&&time>2200)for(let k=0;k<60;k++){
   const d=road*(1-chance(k,5)**1.3),u=(time/2200+chance(k,6))%1,a=chance(k,7)*6.283,x=spot[0]+d*dx+Math.cos(a)*u*64,y=spot[1]+d*dy+Math.sin(a)*u*64
   if(x<wide-2&&y>top&&y<110){ctx.globalAlpha=1-u;rect(x-1,y-1,3,3,'#8cc0ff');ctx.globalAlpha=1}
  }
  paintFox(spot[0]-4,114,false,0)
  write(84,81,'AIR','#c8dcff',10);write(wide-24,16,'SPACE','#8f86b8',10)
  const low=high<.5;if(time>2200&&(high===1||high===0)){if(low)plate(128,110,on?'LONG WAY THROUGH':'AIR IS LEFT OUT',on?'#59ffd2':'#ff9a52');else plate(108,98,on?(time<3900||time>8000?'SHORT WAY THROUGH':'BLUE FILLS THE SKY'):'AIR IS LEFT OUT',on?'#59ffd2':'#ff9a52')}
  // What is left of the three colours when they land.
  if(grow===1){write(40,134,'WHAT LANDS',on?'#59ffd2':'#ff9a52',10);colors.forEach((c,k)=>{rect(82+k*13,121,9,18,'#2b2150');const h=Math.round(18*arrive[k]);rect(82+k*13,139-h,9,h,rgb(c))});write(132,134,'=','#ffffff',12);disc(150,130,8,rgb(mix))}
  // The same moment in the game.
  const x0=202,day=high,sy=Math.round(94-70*high)
  squares(2,(x,y)=>{
   if(x<x0)return
   if(!on)return blend([74,134,216],[176,214,244],y/112)
   const c=blend(blend([92,66,140],[52,112,214],day),blend([255,122,58],[178,214,246],day),(y/112)**1.2)
   return blend(c,blend([255,186,90],[226,240,250],day),.75*Math.exp(-((x-292)**2/2600+(y-sy)**2/1500)))
  },0,112)
  disc(292,sy,8,rgb(mix));const l=on?blend([.95,.6,.42],[1,1,1],day):[1,1,1]
  glaze(()=>{for(let x=x0;x<320;x+=2)rect(x,98+6*Math.sin(x*.05),2,44,'#8fb48c');rect(x0,112,118,30,'#7fae66');pine(214,114,44,'#4f8a5c');scaled(262,124,2,()=>paintFox(0,0,false,0))},()=>l)
  rect(wide,0,4,142,'#120d26');plate(261,138,on?'SKY: WORKED OUT':'SKY: PAINTED BLUE',on?'#59ffd2':'#ff9a52')
  return time<2200?'Sunlight is all colours mixed':!on?(high<.5?'Low sun, and the sky is still blue':'The sky is just painted blue'):high>.95?'The air throws blue all over the sky':high<.05?'A long way: the blue is gone, orange lands':'The way through the air changes'
 },
 beat:t=>({say:t<2200?'On the left you look from the side: the sun, the air, and a fox on the ground. Sunlight is red, green and blue mixed, which looks white. On the right is the game at the same moment. Without: somebody painted its sky blue. With: it is worked out from the light on the left':t<5600?'With: on the way through the air, blue bits get thrown out of the light. They fly all over the sky, so the sky is blue. The rest lands on the fox, nearly white':t<7800?'The sun goes down. Its light now comes in at a slant':t<13800?'A slanted way through the air is much longer. With: nearly all the blue is lost before it lands, and much of the green. What is left is orange. Without: the game leaves the air out, so the painted sky stays blue':'The sun goes up again. With: the way gets short, and the blue comes back'})},
'LTC Area Lights':{plainFirst:true,still:8600,loop:14400,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),left=100,right=220,top=12,low=42,horizon=58,mid=[160,27]
  const rough=between(9700,11200)*(1-between(13200,14000)),tidy=(v,w)=>.5+.5*Math.tanh(v/w)
  // With: first a few dots, then a thousand, then only the four corners.
  const dots=Array.from({length:15},(_,k)=>[left+12+k%5*24,top+5+Math.floor(k/5)*10]),born=k=>1600+k*200,crowd=on?between(5000,5500):0,wipe=on?between(6500,6800):0,shape=on?between(8000,8500):0
  const lone=on?1-between(1600,1800):1,landed=dots.map((_,k)=>on?clamp((time-born(k)-260)/120)*(1-crowd):0)
  const spot=(x,m,px,py,wx,wy)=>Math.exp(-(((x-px)/wx)**2+((m-py)/wy)**2))
  squares(2,(x,y)=>{
   const d=y-horizon
   if(d<0)return blend([38,29,66],[50,38,82],y/horizon)
   // Look at the floor, see what is above it. The rougher the floor, the softer and longer the shine.
   const m=horizon-d,w=1.2+rough*15,v=1.2+rough*17
   const panel=tidy(x-left,w)*tidy(right-x,w)*tidy(low-m+rough*8,v)*tidy(m-top+rough*16,v)*(1-rough*.3)
   let k=lone*spot(x,m,...mid,8+rough*14,8+rough*14)*(1.1-rough*.45)
   if(on)k+=landed.reduce((s,l,n)=>l?s+l*spot(x,m,...dots[n],8,4.5)*.75:s,0)+panel*(crowd*(1-wipe)+shape)
   const grain=1+(chance(x|0,y|0)-.5)*(.12+rough*.7),own=blend([40,30,66],[70,52,96],d/84);return own.map((c,n)=>Math.min(255,c*grain+k*[255,226,176][n]*.9*(rough?.6+.4*grain:1)))
  })
  rect(0,horizon-1,320,2,'#120d26')
  // The lamp is always the same wide panel. Without only counts its middle.
  const dim=.75*between(700,1000)*(on?1-between(8000,8400):1)
  rect(left-3,top-3,right-left+6,low-top+6,'#0b0818');rect(left,top,right-left,low-top,rgb(blend([255,236,200],[112,92,104],dim)))
  scaled(52,86,2,()=>paintFox(0,0,false,0))
  const drop=(x,y,u)=>{if(u>0&&u<1)disc(Math.round(x),Math.round(y+(2*horizon-2*y)*u),3,'#fff6da')}
  if(lone&&time>700){disc(...mid,5,'#fff6da');if(time<1600||!on)for(let y=mid[1]+8;y<2*horizon-mid[1]-9;y+=6)rect(159,y,2,3,'#fff6da');ring(...mid,9,'#ff9a52',2,.4)}
  if(on){
   dots.forEach(([x,y],k)=>{const u=(time-born(k))/300;if(u>0&&crowd<1&&wipe<1){disc(x,y,3,'#fff6da');drop(x,y,u)}})
   if(crowd&&wipe<1){ctx.save();ctx.globalAlpha=1-wipe;for(let y=top+2;y<low;y+=3)for(let x=left+2;x<right;x+=3)if(chance(x,y)<crowd)rect(x,y,2,2,'#fff6da');ctx.restore()}
   if(time>6900&&time<9700){
    const c=[[left,top],[right,top],[right,low],[left,low]],go=clamp((time-7200)/800)
    c.forEach(([x,y],k)=>{
     const [a,b]=c[(k+1)%4],f=v=>2*horizon-v
     // The same four corners, seen in the floor.
     line(x,y,x+(a-x)*go,y+(b-y)*go,2,'#59ffd2');if(time<9000)line(x,f(y),x+(a-x)*go,f(y)+(f(b)-f(y))*go,2,'#59ffd2')
     disc(x,y,time<7300?6:4,'#59ffd2');if(time<9000)disc(x,f(y),4,'#59ffd2')
    })
   }
  }
  const n=dots.filter((_,k)=>time>born(k)).length,label=time<700?'':!on||time<=1600?'LAMP = 1 DOT':time<5000?'LAMP = '+n+(n>1?' DOTS':' DOT'):time<6900?'MANY DOTS: SLOW':time<8000?'MEASURE 4 CORNERS':'4 CORNERS, 1 SUM'
  if(label){rect(92,122,136,17,'#120d26');write(160,134,label,on&&time>=6900?'#59ffd2':on&&time>=1800&&time<5000?'#fff6da':'#ff9a52',11)}
  if(time>9600){rect(236,122,80,17,'#120d26');write(276,134,rough>.5?'ROUGH FLOOR':'WET FLOOR','#fff6da',10)}
  if(!on||time<1600)return time<700?'A wide lamp above a wet floor':time<9700?'It counts as one dot, so the shine is round':rough>.5?'Still round on a rough floor':'Still round'
  return time<5000?'Every dot adds its own shine':time<6900?'Many dots give the right shape, slowly':time<9700?'Measure the corners, don’t count the dots':rough>.5?'A rough floor makes it soft':'A wet floor makes it sharp'
 },
 beat:t=>({say:t<1600?'The lamp is a wide panel, but the game counts it as one dot in the middle. So its shine is a small round spot':t<5000?'A panel is really a lot of dots side by side. Each one leaves its own shine, and together they get wide':t<6900?'Counting hundreds of dots gives the right shape, but it is much too slow':t<9700?'LTC measures the four corners instead, the way you measure a floor instead of counting its tiles. One sum gives the same wide shine':t<10450||t>13600?'On a wet floor the shine is sharp':'On a rough floor the same shine turns soft and blurry'})},
'IES Light Profiles':{plainFirst:true,still:10200,loop:18000,
 draw(on,time){
  if(noted)return
  // A real lamp on the left, the lamp in the game on the right. Two lamps, one after the other.
  const second=time>=10800,n=second?1:0,ly=second?58:28,real=78,game=242,bell=(a,at,w)=>Math.exp(-(((Math.abs(a)-at)/w)**2))
  const cone=a=>smooth(clamp((1.15-Math.abs(a))/.3))*.8,shapes=[a=>bell(a,0,.2)+.8*bell(a,.78,.15),a=>bell(a,0,.42)+.9*bell(a,3.14,.34)],own=shapes[n]
  const wall=(name,f)=>still(name,()=>lightUp(()=>{rect(0,0,320,118,'#b9a4b8');for(let j=0;j<12;j++){rect(0,j*10,320,1,'#8f7b94');for(let i=0;i<14;i++)rect(i*24+(j%2)*12,j*10,1,10,'#8f7b94')}},(x,y)=>{
   const dx=x-game,d=Math.hypot(dx,y-ly),k=.1+f(Math.atan2(dx,y-ly))*1.6/(1+(d/46)**2)*clamp((78-Math.abs(dx))/14);return [k*1.1,k*.9,k*.62]}))
  const half=(name,f,x,alpha=1)=>{ctx.save();ctx.globalAlpha=alpha;ctx.beginPath();ctx.rect(x-78,0,156,118);ctx.clip();ctx.translate(x-game,0);wall(name,f);ctx.restore()}
  const from=second?11800:2200,sweep=second?2000:4400,to=from+sweep,range=second?3.14:1.5,done=clamp((time-from)/sweep),filed=to+(second?1000:1300),go=on?eased(time,filed,filed+800):0,match=on?eased(time,filed+800,filed+1300):0
  rect(0,0,320,142,'#120d26');half('ies real '+n,own,real);half('ies cone '+n,cone,game);if(match)half('ies real '+n,own,game,match)
  const reach=46,lamp=x=>{if(!second)rect(x-1,0,2,ly-6,'#2b2048');rect(x-6,ly-7,13,11,'#2b2048');rect(x-4,ly+3,9,2,'#fff6d0');if(second)rect(x-4,ly-9,9,2,'#fff6d0')}
  const outline=(x,f,color)=>{let px,py;for(let a=-3.14;a<=3.15;a+=.05){const r=7+reach*f(a),qx=x+r*Math.sin(a),qy=ly+r*Math.cos(a);if(px!==undefined&&(f(a)>.02||f(a-.05)>.02))line(px,py,qx,qy,2,color);px=qx;py=qy}}
  if(on&&time>=from&&time<filed+800){
   // A light meter goes around the lamp. A long spike means much light that way.
   ctx.save();ctx.globalAlpha=.68*(1-go);rect(0,0,156,118,'#120d26');ctx.restore()
   const now=-range+2*range*done
   if(!go)for(let a=-range;a<=now;a+=.11){const r=7+reach*own(a);line(real+7*Math.sin(a),ly+7*Math.cos(a),real+r*Math.sin(a),ly+r*Math.cos(a),1,'#fff6da');rect(real+r*Math.sin(a)-1,ly+r*Math.cos(a)-1,3,3,'#59ffd2')}
   if(done===1){outline(real+(game-real)*go,own,'#59ffd2');if(!go)plate(real,114,'SAVED AS A FILE','#59ffd2')}
   else{const x=Math.round(real+58*Math.sin(now)),y=Math.round(ly+58*Math.cos(now));rect(x-6,y-6,13,13,'#120d26');rect(x-5,y-5,11,11,'#fff6da');rect(x-3,y+4-Math.round(8*own(now)),7,Math.round(8*own(now)),'#ff8737');plate(36,112,'METER '+Math.round(100*own(now)),'#ffffff')}
  }
  if(second&&time<from)plate(real,112,'ANOTHER LAMP','#ffedab')
  lamp(real);lamp(game);if(match>0&&match<1)outline(game,own,`rgba(89,255,210,${1-match})`)
  rect(156,0,8,142,'#120d26');write(real,132,'REAL LAMP','#ffedab',10);write(game,132,'GAME LAMP','#ffedab',10)
  const same=match===1;if(same||time<from||!on)write(160,132,same?'=':'≠',same?'#59ffd2':'#ff9a52',16)
  return same?'The game lamp shines like the real one':!on||time<from?(second?'Another lamp, and the same plain cone':'The game lamp is only a plain cone'):time<to?'Measure the light in every direction':go?'The outline goes into the game lamp':'The tips make an outline. That is the file'
 },
 beat:t=>({say:t<2200?'The same wall twice. On the left is a real lamp, and it throws streaks. On the right is the lamp in the game, a plain cone. They don’t match':t<6600?'With: a light meter goes around the real lamp. Much light that way gives a long spike, little light a short one':t<7900?'With: the tips of the spikes make an outline. It says how strongly the lamp shines in each direction, and it is saved as a small file':t<10800?'Without: the game lamp stays a plain cone. With: it reads the outline, and the wall gets the same streaks as the real one':t<11800?'Another lamp. This one shines up and down':'Without: still the same cone. With: this lamp is measured too, and its own outline makes the game lamp match'})},
'Practical Lights':{plainFirst:true,still:4000,
 draw(on,time){
  if(noted)return
  const at=[1700,2500,3300].map(t=>on?smooth(clamp((time-t)/250)):0),flick=1+.12*Math.sin(time/90)*Math.sin(time/370),bulbs=Array.from({length:9},(_,k)=>[150+k*18,16+9*Math.sin(k/8*3.14)])
  const paint=()=>{
   rect(0,0,320,142,'#9a86b0');for(let x=0;x<320;x+=24)rect(x,0,2,110,'#8b78a2');rect(0,110,320,32,'#7a5564');rect(0,108,320,3,'#cba58c')
   rect(20,84,44,4,'#6b4a5a');rect(24,88,4,22,'#6b4a5a');rect(56,88,4,22,'#6b4a5a');rect(226,86,72,24,'#4a3552');rect(238,48,48,34,'#1c1430');rect(258,82,8,4,'#1c1430')
   rect(100,96,96,16,'#a8506c');rect(94,82,10,30,'#c4607c');rect(192,82,10,30,'#c4607c');scaled(146,98,1.5,()=>paintFox(0,0,false,0));rect(40,64,4,20,'#5b4a30')
  }
  lightUp(paint,(x,y)=>{
   if(!on)return [.72,.72,.74]
   const l=[.13,.13,.24],a=at[0]*1.25/(1+((x-42)**2+(y-62)**2)/2600),b=at[1]*1.05*flick/(1+((x-250)**2+(y-66)**2)/3000);let c=0;if(at[2])for(const [bx,by] of bulbs)c+=at[2]*.1/(1+((x-bx)**2+(y-by)**2)/900)
   return [l[0]+a+b*.35+c*1.1,l[1]+a*.68+b*.7+c*.75,l[2]+a*.32+b*1.15+c*.5]
  })
  for(let j=0;j<16;j++)rect(42-7-j*.5,48+j,14+j,1,at[0]>.5?'#ffe2a0':'#b8a890')
  rect(241,51,42,28,at[1]>.5?rgb([90*flick,170*flick,235*flick]):'#3a3052');if(at[1]>.5){rect(241,68,42,11,'#58c48a');rect(258+8*Math.sin(time/300),60,8,10,'#ffdf5a')}
  bulbs.forEach(([x,y],k)=>{if(k)line(bulbs[k-1][0],bulbs[k-1][1],x,y,1,'#2b2048');disc(Math.round(x),Math.round(y+3),2,at[2]>.5?['#ffd27a','#ff9a8a','#9affc8'][k%3]:'#6a5a80')})
  return !on?'Bright, but no lamp is on':at[2]>.5?'Every light is in the picture':at[1]>.5?'TV on':at[0]>.5?'Table lamp on':'All off'
 },
 beat:t=>({say:t<1825?'An evening room, before anything is switched on':t<2625?'The table lamp is part of the room, and really lights it':t<3425?'The TV adds its blue flicker':'The string of bulbs lights the wall above. You can see where all the light comes from'})},
'Motivated Lighting':{plainFirst:true,still:7200,loop:17600,
 draw(on,time){
  if(noted)return
  // The shot is what the viewer gets to see. The film lamp stands outside it.
  const box=[60,20,200,89],warm=[1.25,.66,.3],cold=[.42,.72,1.25],fx=196,side=on?-1:1
  const paint=(evening,lit)=>still(['shot',evening,lit,on].join(),()=>{
   const c=on&&!evening?cold:warm,from=on?66:254
   lightUp(()=>{rect(0,0,320,142,'#a692b8');for(let x=4;x<320;x+=26)rect(x,0,2,98,'#9682aa');rect(0,98,320,44,'#7c6078')},(x,y)=>{const k=lit?1.25/(1+((x-from)**2+(y-60)**2)/9000):0,m=.3/(1+((x-104)**2+(y-60)**2)/2200);return [.07,.08,.14].map((v,i)=>v+c[i]*k+(evening?warm:cold)[i]*m)})
   // The window, with the moon or the evening sun in it.
   rect(82,28,44,50,'#d6cce8');rect(85,31,38,44,evening?'#ff9a52':'#1c2c66');if(evening)rect(85,58,38,17,'#ffc46a');disc(104,evening?60:46,9,evening?'#fff0b0':'#eef4ff');rect(103,31,2,44,'#d6cce8');rect(85,52,38,2,'#d6cce8')
   glaze(()=>{ctx.translate(fx,106);ctx.scale(-1,1);scaled(0,0,2,()=>paintFox(0,0,false,0))},x=>{const s=clamp(.5+side*(x-fx)/46);return lit?c.map(v=>.1+v*(.12+s*1.05)):[.2,.22,.34]})
   if(lit){ctx.globalAlpha=.4;for(let k=0;k<56;k++)rect(fx-side*k*1.1-2,105+k*.1,3,4-k*.05,'#120d26');ctx.globalAlpha=1}
  })
  const fade=(u,a,b)=>{a();if(u>0){ctx.save();ctx.globalAlpha=u;b();ctx.restore()}}
  const light=eased(time,3700,4500),dusk2=eased(time,12600,13400),gel=eased(time,13900,14700),close=Math.min(eased(time,8600,9300),1-eased(time,11700,12300))
  const view=()=>{if(time<12600)fade(light,()=>paint(false,false),()=>paint(false,true));else{paint(false,true);
   // First the window changes, then the lamp gets the new colour too.
   if(dusk2){ctx.save();ctx.globalAlpha=dusk2;ctx.beginPath();ctx.rect(82,28,44,50);ctx.clip();paint(true,true);ctx.restore()}
   if(gel){ctx.save();ctx.globalAlpha=gel;paint(true,true);ctx.restore()}}}
  const size=1+.6*close,[bx,by,bw,bh]=box
  ctx.save();ctx.translate(160,71);ctx.scale(size,size);ctx.translate(-160,-71+6.5*close);view();ctx.restore()
  if(close<1){ctx.save();ctx.globalAlpha=.86*(1-close);rect(0,0,bx,142,'#120d26');rect(bx+bw,0,60,142,'#120d26');rect(bx,0,bw,by,'#120d26');rect(bx,by+bh,bw,40,'#120d26');ctx.restore()}
  const pale=time>=13400?'#ffc46a':'#cfe0ff',lamp=!on||time>=14300?'#ffb45a':'#8fc4ff'
  if(close===0){
   corners(...box);write(160,14,'THE SHOT','#59ffd2',10)
   // The film lamp comes in from its side and is switched on.
   const come=eased(time,2600,3500),lx=on?-26+54*come:346-54*come
   if(time>2600)filmLamp(lx,56,on?1:-1,time>3700?lamp:undefined)
   if(time>3700&&time<8600||time>12300){const u=clamp((time-3700)/800);ray(lx-side*16,56,fx+side*26,on?88:86,u,'#120d26',6);ray(lx-side*16,56,fx+side*26,on?88:86,u,lamp,3)}
   if(time>5400&&time<8600||time>13400){const u=time<8600?clamp((time-5400)/700):1;if(u>0)for(let k=0;k<=12*u;k++)rect(112+k*4.6,50+k*2.1,3,3,pale)}
  }
  const say=time<2600?'MOON ALONE: TOO DARK':time<5400?(on?'FILM LAMP ON THE WINDOW SIDE':'FILM LAMP ON ANY SIDE'):time<8600?(on?'SAME SIDE, SAME COLOUR AS THE MOON':'OTHER SIDE, OTHER COLOUR'):time<12300?(on?'THE MOON SEEMS TO DO IT':'WHERE DOES THAT COME FROM?'):time<13900?'NOW IT IS EVENING OUTSIDE':on?'SO THE LAMP TURNS ORANGE TOO':'STILL THE WRONG SIDE'
  if(close===1){if(!on){plate(296,78,'?','#ff9a52');ray(312,90,fx+66,98,clamp((time-9300)/500),'#ffb45a',4)}else for(let k=0;k<=12*clamp((time-9300)/700);k++)rect(84+k*7,44+k*3.4,4,4,'#cfe0ff')}
  plate(close>.5?214:160,close>.5?18:133,say,on||time<2600?'#59ffd2':'#ff9a52')
  return time<2600?'The moon is too weak to film by':time<5400?'A film lamp helps, outside the shot':time<8600?(on?'Lamp and moon agree':'Lamp and moon don’t agree'):time<12300?(on?'The viewer believes it':'The viewer sees no reason for it'):time<13900?'The window changes':on?'The lamp follows the window':'Nothing there explains the light'
 },
 beat:t=>({say:t<2600?'A room at night. The only light is the moon in the window, and it is too weak to film by':t<5400?'A strong film lamp comes to help. It stands outside the shot, so the viewer never sees it':t<8600?'Without: the light comes from the right and is orange, but the moon is on the left and pale blue. With: the lamp stands on the side of the window and is blue like the moon':t<12300?'This is what the viewer gets to see. Without: bright light from the right, and nothing there that makes it. With: you see a window, and blue light from that side, so you believe the moon is doing it':'Outside it turns to evening. With: the lamp gets the colour of the evening sun. Without: it still comes from the wrong side'})},
'Bounce Card / Fill Light':{plainFirst:true,still:10600,loop:16200,
 draw(on,time){
  if(noted)return
  const come=on?eased(time,4800,5900):0,fill=on?eased(time,8000,8900):0,gold=on?eased(time,11800,12700):0,x=Math.round(330-60*come),tone=blend([1,1,1],[1.15,.84,.34],gold),step=v=>Math.round(v*8)/8
  for(let y=0;y<142;y+=2)rect(0,y,320,2,rgb(blend([30,26,48],[52,46,74],y/142)))
  const main=clamp((time-400)/600)
  still(['card fox',step(main),step(fill),step(gold)].join(),()=>litFox((n,c,px)=>{const k=facingLight(n,[-.8,-.45,.35])*1.15*clamp((205-px)/70)*step(main),b=facingLight(n,[.9,-.1,.5])*.85*step(fill)*clamp((px-110)/90),t=blend([1,1,1],[1.15,.84,.34],step(gold));return c.map((v,i)=>Math.min(255,v*(.1+k*[1,.95,.85][i]+b*t[i])))}))
  filmLamp(18,30,1,'#fff3d0')
  // The card: a plain white board. It makes no light of its own.
  if(come)for(let y=0;y<100;y++){const s=y*.12,c=blend([.3,.28,.4],[1,1,1],eased(time,6600,7200));rect(x+s,4+y,16,1,rgb(blend([250,250,252],[255,190,70],gold).map((v,i)=>v*c[i])));rect(x+s+16,4+y,3,1,'#6a5a90')}
  const beam=(ax,ay,bx,by,u,color,w)=>{ray(ax,ay,bx,by,u,'#120d26',w+3);ray(ax,ay,bx,by,u,color,w)}
  // Some light hits the back of the fox, and some flies past it.
  for(let k=0;k<2;k++)beam(36,34+k*12,70+k*8,50+k*18,clamp((time-700)/600),'#fff3d0',3)
  const past=clamp((time-2600)/900),stop=312
  if(time>2600&&(time<5900||!on))beam(36,18,stop,11,past,'#fff3d0',4)
  if(on&&time>=5900)beam(36,18,x-4,12,clamp((time-5900)/700),'#fff3d0',4)
  const back=on?clamp((time-7300)/700):0;if(back)for(let k=0;k<3;k++)beam(x-2+k*2,36+k*16,x-26-k*4,46+k*14,back,rgb(tone.map(v=>Math.min(255,v*225))),3)
  const say=time<2600?'ONE LAMP: THE FACE IS DARK':time<4800||!on&&time<8000?'THIS LIGHT FLIES PAST':!on?'THE FACE STAYS DARK':time<5900?'PUT A WHITE CARD THERE':time<7300?'THE CARD CATCHES IT':time<11800?'AND SENDS IT TO THE FACE':'GOLD CARD, WARM LIGHT'
  plate(160,136,say,time<4800?'#ffedab':on?'#59ffd2':'#ff9a52')
  return time<2600?'The lamp only reaches one side':time<4800||!on?'Light flies past and is lost':time<5900?'A white card comes in':time<7300?'The card catches the lost light':time<11800?'The dark side gets a soft light':'The light takes the colour of the card'
 },
 beat:t=>({say:t<2600?'One lamp from the left. It lights the back of the fox, and the face stays dark':t<4800?'Some of the light flies past the fox and out of the picture. It is lost':t<5900?'With: a white card is put where that light goes. Without: nothing is there':t<7300?'With: the light hits the card. The card is no lamp, it only catches light that was lost':t<11800?'With: the card throws that light back onto the face. It is weaker and softer than the lamp, so the face still has a shadow side, but you can see it. Without: the face stays dark':'With: a gold card throws back gold light, so the face gets warmer'})},
'Light Portals':{plainFirst:true,still:3000,
 draw(on,time){
  if(noted)return
  const n=Math.floor(time/420),u=clamp((time%420)/240),win=[92,26,58],px=214,py=112
  for(let y=0;y<142;y+=2)rect(0,y,96,2,rgb(blend([120,180,240],[206,230,250],y/142)))
  // The room. How grainy it is depends on how many rays found the window.
  layer(0,()=>develop(()=>{rect(96,0,224,142,'#baaace');for(let x=110;x<320;x+=26)rect(x,0,2,112,'#a898be');rect(96,112,224,30,'#be8c88');scaled(268,114,2,()=>paintFox(0,0,false,0))},(from,to)=>{
   for(let y=0;y<142;y++)for(let x=96;x<320;x++){
    const i=(y*320+x)*4,k=(.2+1.15/(1+(Math.hypot(x-96,y-44)/74)**2))*(y>112?.8:1),luck=chance(x>>1,y>>1,Math.floor(time/105)),l=on?k*(.94+luck*.12):luck<.22?k*2.7+.1:.1
    for(let c=0;c<3;c++)to[i+c]=from[i+c]*l;to[i+3]=255
   }
  }))
  rect(88,0,8,win[1],'#3a2c60');rect(88,win[2]+8,8,90,'#3a2c60');rect(90,win[1],4,40,'#dff0ff')
  for(let k=0;k<11;k++){
   let tx,ty,hit
   if(on){tx=92;ty=win[1]+2+(k+chance(k,n))*3;hit=true}
   else{const a=-3.1+(k+chance(k,n))*.275,dx=Math.cos(a),dy=Math.sin(a),r=Math.min(dx<0?(px-96)/-dx:(318-px)/dx,(py-2)/-dy);tx=px+r*dx;ty=py+r*dy;hit=dx<0&&tx<97&&ty>win[1]&&ty<win[1]+40}
   line(px,py,px+(tx-px)*u,py+(ty-py)*u,hit?2:1,hit?'#ffdf5a':'#ff8a5c');if(!hit&&u===1)rect(tx-3,ty-3,6,6,'#ff8a5c')
  }
  disc(px,py,4,'#ffffff');if(on){corners(82,win[1]-5,20,50);rect(14,37,60,17,'#120d26');write(44,49,'AIM HERE','#59ffd2',10)}
  return on?'Every ray goes to the window':'Most rays hit a wall and find nothing'
 },
 beat:()=>({say:'Daylight only comes in through the window. Rays sent in all directions mostly miss it, and that leaves specks. The portal tells them where to look'})},
'Light Leaking Prevention':{plainFirst:true,still:2700,
 draw(on,time){
  if(noted)return
  const wall=[150,158],points=[22,70,118,190,238,286],x=Math.round(178+22*Math.sin(time/700))
  // The light is only saved at a few points. Between two points it gets mixed, straight through the wall.
  const saved=k=>k<3?1:.2,light=px=>{let k=points.findLastIndex(p=>p<=px);if(k<0)return 1;if(k>4)return .2;const u=(px-points[k])/(points[k+1]-points[k]);if(on&&k===2)return px<wall[0]?1:.2;return saved(k)+(saved(k+1)-saved(k))*u}
  lightUp(()=>{for(let y=0;y<112;y+=2)rect(0,y,152,2,rgb(blend([140,196,250],[226,238,250],y/112)));rect(152,0,170,112,'#cbb8d8');for(let i=160;i<320;i+=26)rect(i,0,2,112,'#b8a4c8');rect(0,112,320,30,'#d0a890');dummy(276,114);scaled(236,114,1.5,()=>paintFox(0,0,false,0))},(px,py)=>{
   if(px<wall[0]&&py<112)return [1,1,1];const k=light(px)*(px>wall[1]?1.3:1);return k>.25?[k*1.05,k*.9,k*.62]:[k,k*.94,k*1.15]
  })
  rect(wall[0],0,8,142,'#3a2c60');disc(40,26,13,'#fff6c8')
  points.forEach((p,k)=>probe(p,66,6,k<3?[255,226,150]:[70,58,88]))
  // The place being lit asks the points on both sides of it.
  const y=100;disc(x,y,4,'#ffffff');line(x,y,190,74,2,'#c9bfe6')
  if(on){line(x,y,160,y-(x-160)*26/Math.max(1,x-118)*1.0,2,'#ff6b6b');const cy=y-(x-158)*26/(x-118);for(let k=-6;k<=6;k++){rect(154+k-1,cy+k-1,3,3,'#ff6b6b');rect(154+k-1,cy-k-1,3,3,'#ff6b6b')}}
  else line(x,y,118,74,2,'#ffdf5a')
  return on?'A wall in between, so it doesn’t count':'Sunlight seeps through the wall'
 },
 beat:()=>({say:'Each spot mixes the saved light of the balls around it. The ball outside must not count, because there is a wall in between'})},
'Tiled Lighting':{plainFirst:true,still:12600,loop:15200,
 draw(on,time){
  if(noted)return
  const size=40,reach=32,lamps=Array.from({length:12},(_,k)=>[18+k*26,[26,70,44,92,32][k%5],[[255,170,80],[90,200,255],[255,110,170],[120,255,170]][k%4]])
  const touches=([lx,ly],x,y)=>Math.hypot(Math.max(x-lx,0,lx-x-size),Math.max(y-ly,0,ly-y-size))<reach
  // Two spots ask how bright they are. They share a square, and so its list.
  const spots=[[148,62],[130,54]],near=([x,y])=>lamps.filter(q=>Math.hypot(q[0]-x,q[1]-y)<reach),grid=on?clamp((time-4900)/400):0
  squares(2,(x,y)=>{const own=y>104?[150,120,150]:[92,80,126],l=[.3,.3,.34];for(const [lx,ly,c] of lamps){const k=clamp(1-Math.hypot(x-lx,y-ly)/reach);if(k)for(let n=0;n<3;n++)l[n]+=c[n]/255*k*2}const dim=time>1700&&time<10400?.6:1;return own.map((v,n)=>Math.min(255,v*l[n])*dim)},0,122)
  for(const [x,y] of lamps)disc(x,y,3,'#ffffff')
  if(grid){ctx.save();ctx.globalAlpha=grid*.7;for(let x=0;x<320;x+=size)rect(x,0,1,120,'#59ffd2');for(let y=0;y<=120;y+=size)rect(0,y,320,1,'#59ffd2');ctx.restore()}
  const box=([x,y])=>[Math.floor(x/size)*size,Math.floor(y/size)*size],short=p=>lamps.filter(q=>touches(q,...box(p)))
  let checks=0
  // One question: go through the lamps one by one. Green ticks reach the spot, the others were for nothing.
  const ask=(p,asked,at,gap)=>{
   if(time<at)return
   const n=Math.min(asked.length,Math.ceil((time-at)/gap));checks=n
   for(const q of asked.slice(0,n)){const good=near(p).includes(q);line(...p,q[0],q[1],good?3:1,good?rgb(q[2]):'#ff7a5c');if(!good)redCross(q[0],q[1])}
   disc(...p,7,'#120d26');disc(...p,5,'#ffffff')
   if(n===asked.length&&time>at+asked.length*gap+150)plate(160,16,`${asked.length} CHECKED, ${near(p).length} USEFUL`,near(p).length*3>=asked.length?'#59ffd2':'#ffb08a')
  }
  if(time>1700&&time<4900)ask(spots[0],lamps,1900,170)
  else if(!on){if(time>=4900&&time<7500)ask(spots[0],lamps,0,1);else if(time>=7500&&time<10400)ask(spots[1],lamps,7700,170)}
  else if(time>=4900&&time<7500){
   // The square looks for lamps whose circle of light touches it, and writes them on its list.
   const p=spots[0],[x,y]=box(p),list=short(p),turn=(time-5300)/130
   lamps.forEach((q,k)=>{if(turn<k)return;const yes=list.includes(q);ring(q[0],q[1],reach,yes?rgb(q[2]):'#6d6288',yes?2:1,yes?.07:.14)})
   for(const r of [[x,y,size,3],[x,y+size-2,size,3],[x,y,3,size],[x+size-2,y,3,size]])rect(...r,'#59ffd2')
   if(turn>12){plate(x+20,y-5,'LIST: '+list.length+' LAMPS','#59ffd2')}
  }else if(time>=7500&&time<10400){
   const p=spots[1],[x,y]=box(p);for(const r of [[x,y,size,3],[x,y+size-2,size,3],[x,y,3,size],[x+size-2,y,3,size]])rect(...r,'#59ffd2')
   ask(p,short(p),7700,500)
  }
  if(time>=10400){
   // One spot in every square, added up.
   let total=0;const turn=(time-10400)/70
   for(let j=0;j<3;j++)for(let i=0;i<8;i++){if(turn<j*8+i)continue;const n=on?lamps.filter(q=>touches(q,i*size,j*size)).length:12;total+=n;rect(i*size+10,j*size+12,22,16,'#120d26');write(i*size+21,j*size+24,String(n),on?'#59ffd2':'#ff9a52',13)}
   workBar('LAMPS CHECKED',total,288,on)
  }else workBar('LAMPS CHECKED',on&&time>=4900&&time<7500?0:checks,24,on)
  if(time<1700)return '12 lamps, each with a small circle of light'
  if(time<4900)return 'Which lamps light this spot?'
  if(!on)return time<7500?'12 checks for one tiny spot':time<10400?'The next spot checks all 12 again':'12 checks everywhere'
  return time<7500?'This square lists the lamps that touch it':time<10400?'Another spot in it only checks the list':'Every square has its own short list'
 },
 beat:t=>({say:t<1700?'The light of every lamp only reaches a little way':t<4900?'How bright is this one spot? The game has to ask every lamp: do you reach me? Almost all say no':t<7500?'With: the screen is cut into squares first. One square writes down the lamps whose light touches it':t<10400?'Now another spot, in the same square. With: it only checks the lamps on the list. Without: it asks all 12 again':'The number is how many lamps one spot has to check there. The picture is the same on both sides, but With is far less work'})},
'Clustered Forward / Deferred Lighting':{plainFirst:true,still:12600,loop:15400,
 draw(on,time){
  if(noted)return
  rect(0,0,320,142,'#17112e')
  const ox=6,oy=62,cuts=[40,92,146,204,270],strips=3,wide=.24,spot=[64,62],mint='#59ffd2'
  const lamps=[[66,46,17],[116,70,15],[112,24,15],[168,64,18],[180,102,16],[172,20,15],[222,56,19],[232,104,18],[246,16,16],[258,70,17]],colors=[[255,180,90],[110,210,255],[255,120,170]]
  const cell=(s,a,b)=>({p:(s-strips/2)*wide,q:(s+1-strips/2)*wide,a,b}),at=(t,d)=>[ox+d*Math.cos(t),oy+d*Math.sin(t)]
  const inside=c=>lamps.filter(([x,y,r])=>{for(let i=0;i<=5;i++)for(let j=0;j<=12;j++){const [px,py]=at(c.p+(c.q-c.p)*i/5,c.a+(c.b-c.a)*j/12);if(Math.hypot(px-x,py-y)<r)return true}return false})
  const long=cell(1,cuts[0],cuts[4]),parts=[0,1,2,3].map(k=>cell(1,cuts[k],cuts[k+1])),near=parts[0]
  const shape=(c,fill,edge,w)=>{const points=[at(c.p,c.a),at(c.p,c.b),at(c.q,c.b),at(c.q,c.a)];if(fill){ctx.fillStyle=fill;ctx.beginPath();for(const p of points)ctx.lineTo(...p);ctx.fill()}points.forEach((p,k)=>line(...p,...points[(k+1)%4],w,edge))}
  for(let s=0;s<strips;s++)shape(cell(s,cuts[0],cuts[4]),s%2?'#1e1740':'#231b49','#4b3b72',1)
  const all=time>=10400,cut=on&&time>=5400,turn=(time-10400)/130
  if(time>1700&&!all)shape(long,'rgba(255,246,218,.10)',cut?'#8577b8':'#fff6da',2)
  if(cut&&!all){parts.forEach((c,k)=>{if(time>5400+k*350)shape(c,undefined,mint,1)});if(time>6900)shape(near,'rgba(89,255,210,.2)',mint,3)}
  const asked=time<1700||all?[]:cut?(time>7700?inside(near):[]):inside(long),from=cut?7700:time<7700||on?2700:7900,gap=cut?600:300,n=Math.min(asked.length,Math.max(0,Math.ceil((time-from)/gap)))
  lamps.forEach((q,k)=>{const [x,y,r]=q,c=colors[k%3],idle=!all&&time>1700&&!(cut&&time<7700)&&!asked.includes(q);disc(x,y,r,rgb(c,idle?.1:.25));ring(x,y,r,rgb(c,idle?.3:.8),1,.1);disc(x,y,3,rgb(c,idle?.4:1))})
  // The camera and the screen in front of it. Each piece of the screen sees one long strip.
  rect(0,oy-7,10,14,'#e6dcff');rect(10,oy-4,4,8,'#a79fbd')
  for(let s=0;s<strips;s++){const c=cell(s,36,37);line(...at(c.p+.03,37),...at(c.q-.03,37),3,s===1&&time>1700?'#ffffff':'#8577b8')}
  write(250,114,all||time>1700?'':'SEEN FROM ABOVE','#a79fbd',9);write(48,16,'YOUR SCREEN','#a79fbd',9);line(44,20,42,42,1,'#a79fbd')
  scaled(spot[0]+4,spot[1]+12,1,()=>paintFox(0,0,false,0))
  for(const q of asked.slice(0,n)){const good=q===lamps[0];line(...spot,q[0],q[1],good?3:1,good?rgb(colors[0]):'#ff7a5c');if(!good)redCross(q[0],q[1])}
  if(time>1700&&!all){disc(...spot,5,'#120d26');disc(...spot,3,'#ffffff')}
  if(asked.length&&n===asked.length&&time>from+n*gap+150)plate(206,118,asked.length===1?'1 CHECKED, 1 USEFUL':`${asked.length} CHECKED, 1 USEFUL`,asked.length===1?mint:'#ffb08a')
  if(all){
   // Every part with its number. One spot in each of them, added up.
   let total=0,k=0
   for(let d=0;d<4;d++)for(let s=0;s<strips;s++){if(turn<k++)continue;const c=cell(s,cuts[d],cuts[d+1]),n=inside(on?c:cell(s,cuts[0],cuts[4])).length;total+=n;if(on)shape(c,undefined,mint,1);else shape(cell(s,cuts[0],cuts[4]),undefined,'#ff9a52',1);const [x,y]=at((c.p+c.q)/2,(c.a+c.b)/2);rect(x-6,y-7,12,13,'#120d26');write(x,y+4,String(n),on?mint:'#ff9a52',11)}
   workBar('LAMPS CHECKED',total,60,on)
  }else workBar('LAMPS CHECKED',n,10,on)
  if(time<1700)return 'Lamps near and far, seen from above'
  if(time<5400)return 'The fox asks every lamp in its strip'
  if(!on)return time<7700?'Most of them are far behind the fox':time<10400?'The same long list, every time':'Long lists everywhere'
  return time<7700?'Cut the strip by distance too':time<10400?'The fox only asks the box it is in':'Short lists everywhere'
 },
 beat:t=>({say:t<1700?'This is a view from above. The camera is on the left, and looks to the right. The screen is cut into squares, and each square sees one long strip of the world':t<5400?'The fox stands close by. The list of its strip holds every lamp in it, also those far behind the fox. Only one of them reaches it':t<7700?'With: the strip is also cut by distance, near to far. Every box gets its own list':t<10400?'With: the fox is in the nearest box, and that one only has the lamp beside it':'The number is how many lamps one spot has to check there. Cutting by distance makes the lists much shorter'})},
'Many-Light Sampling':{plainFirst:true,still:13600,loop:17000,
 draw(on,time){
  if(noted)return
  const weak=.08,spot=[160,84],shares=(x,y)=>{const f=fair.map(l=>fairLight(l,x,y)),sum=f.reduce((a,b)=>a+b);return [f,f.map(v=>on?v/sum*(1-weak)+weak/40:1/40),sum]}
  const pick=(w,roll)=>{let k=0;while(k<39&&(roll-=w[k])>0)k++;return k}
  const all=time>=12600,shot=Math.floor(time/120)
  if(all){
   squares(4,(x,y)=>{const own=fairGround(x,y),l=[.14,.14,.17],[f,w]=shares(x,y);for(let n=0;n<3;n++){const k=pick(w,chance(x|0,y|0,shot*3+n));fair[k].color.forEach((q,c)=>l[c]+=f[k]/w[k]*q/255*.25)}return own.map((q,c)=>Math.min(255,q*l[c]))},0,120)
   fairLamps()
  }else{
   still('many lamps dark',()=>squares(2,(x,y)=>fairGround(x,y).map(v=>v*.3)));fairLamps()
  }
  const [f,w,sum]=shares(...spot)
  glaze(()=>scaled(232,118,2,()=>paintFox(0,0,false,0)),()=>all?[1.1,1,.95]:[.5,.5,.55])
  rect(0,120,320,22,'#120d26')
  if(all){write(160,135,on?'3 LAMPS PER SPOT, CALM':'3 LAMPS PER SPOT, FULL OF SPECKS',on?'#59ffd2':'#ff9a52',11);return on?'Every spot picks the lamps that matter':'Every spot picks by pure luck'}
  // A long strip with a piece for every lamp. Three pins land on it, at the same places on both sides.
  const grow=on?smooth(clamp((time-1900)/900)):0,parts=w.map(v=>(1/40+(v-1/40)*grow)*300);let x=10
  const strip=parts.map(p=>{const at=x;x+=p;return at}),throws=[[.18,.47,.72],[.335,.58,.812],[.12,.43,.66]],round=Math.floor((time-3600)/3000),t=time-3600-round*3000
  if(time>1300)parts.forEach((p,k)=>{rect(strip[k],126,Math.max(1,p-(p>3?1:0)),12,rgb(fair[k].color.map(v=>v*(fair[k].power>.5?1:.5))))})
  if(time>1300&&round<0)plate(160,116,'CHANCE TO BE PICKED',on?'#59ffd2':'#ff9a52')
  const pins=round<0?[]:throws[round],hit=pins.map(r=>pick(parts.map(p=>p/300),r))
  const found=hit.reduce((a,k)=>a+f[k]/w[k]/3,0)/sum
  pins.forEach((r,n)=>{
   if(t<n*350)return
   const px=10+r*300,l=fair[hit[n]],go=clamp((t-n*350-200)/450);line(px,116,px,128,2,'#ffffff');disc(Math.round(px),115,3,'#ffffff')
   line(px,112,px+(l.x-px)*go,112+(l.y-112)*go,1,'#fff6da')
   if(go===1){ring(l.x,l.y,9,'#ffffff',2,.3);line(l.x,l.y,l.x+(spot[0]-l.x)*clamp((t-1400)/400),l.y+(spot[1]-l.y)*clamp((t-1400)/400),l.power>.5?4:1,rgb(l.color))}
  })
  const done=t>1900&&round>=0,level=done?clamp(found/1.9):0
  disc(...spot,10,'#ffffff');disc(...spot,8,rgb(blend([40,32,70],[255,240,190],done?Math.min(1,found*.55):0)))
  if(done)plate(160,108,found<.6?'FAR TOO DARK':found>1.5?'FAR TOO BRIGHT':'ABOUT RIGHT',found<.6||found>1.5?'#ff9a52':'#59ffd2')
  else if(round<1&&time>700)write(160,108,'?','#ffffff',14)
  if(time<1300)return '40 lamps, four of them strong'
  if(round<0)return on?'Strong and near lamps get a bigger piece':'Every lamp gets an equal piece'
  return round===0?'Three pins pick three lamps':on?'Another try, almost the same answer':'Another try, another answer'
 },
 beat:t=>({say:t<1300?'How bright is the ringed spot? There are 40 lamps, but only time to ask 3. Four lamps are strong, the rest hardly shine':t<3600?'The strip has a piece for every lamp. With: strong lamps and close ones get a bigger piece':t<6600?'Three pins land on the strip by chance, at the same places on both sides. Each one picks the lamp it lands on. With: they mostly hit strong lamps. Those come up often, so each time they count for less':t<12600?'It is tried again with new pins. Without: most tries miss every strong lamp, and now and then one hits, so the answer jumps. With: it stays about right':'Now every spot does this. Wrong answers show up as specks. Both sides ask just as many lamps'})},
'ReSTIR':{plainFirst:true,still:13600,loop:16800,
 draw(on,time){
  if(noted)return
  const cols=8,rows=5,s=14,left=8,top=46,strong=5,bulbs=Array.from({length:10},(_,k)=>[14+k*11.4,18+k%3*6]),mint='#59ffd2'
  // Each square draws one lamp by chance. Only one of the ten is strong. Without, everybody draws again for every new picture.
  const shared=[7200,8300,9400,10500],stage=on?shared.filter(t=>time>=t).length:0,round=!on&&time>=7200?1+Math.floor((time-7200)/900):0
  const drawn=(i,j)=>{if(!round)return i===3&&j===3?strong:i===6&&j===1?2:Math.floor(chance(i,j,21)*10)===strong?8:Math.floor(chance(i,j,21)*10);return Math.floor(chance(i,j,40+round)*10)}
  const lucky=[[3,3],[7,0]],far=(i,j)=>Math.min(...lucky.map(([a,b])=>Math.abs(i-a)+Math.abs(j-b))),reach=[0,1,2,4,12]
  const has=(i,j,n=stage)=>(round?i===round*3%8&&j===round*2%5:lucky.some(([a,b])=>a===i&&b===j))||(n?far(i,j)<=reach[n]:drawn(i,j)===strong)
  const fresh=stage?clamp((time-shared[stage-1])/600):1,open=time>=5600,asks=[[6,1,2100],[3,3,3900]]
  rect(0,0,320,142,'#120d26')
  // The picture, made from what the spots found. Sharing makes one try count as if it were many.
  const shown=stage&&fresh<.9?stage-1:stage,many=[1,5,16,40,90][shown],shot=on?shown:round,patch=[178,84]
  const view=()=>{
   squares(2,(x,y)=>{
    if(x<134||x>314||y<8||y>114)return
    const px=(x-134)*1.78,py=y*1.18,own=fairGround(px,py);let sum=[0,0,0];const f=fair.map(q=>fairLight(q,px,py))
    if(many===90)f.forEach((v,k)=>fair[k].color.forEach((c,n)=>sum[n]+=v*c/255))
    else for(let n=0;n<many;n++){const k=Math.floor(chance(x|0,y|0,shot*100+n)*40);fair[k].color.forEach((c,m)=>sum[m]+=f[k]*40/many*c/255)}
    return own.map((v,c)=>Math.min(255,v*([.1,.1,.12][c]+sum[c]*.6)))
   },8,114)
  }
  still('restir '+on+Math.min(shot,16),view)
  scaled(250,106,1.5,()=>paintFox(0,0,false,0));rect(0,114,134,28,'#120d26');rect(134,114,186,28,'#120d26')
  for(const q of [[patch[0],patch[1],16,1],[patch[0],patch[1]+10,17,1],[patch[0],patch[1],1,10],[patch[0]+16,patch[1],1,10]])rect(...q,'#ffffff')
  line(patch[0],patch[1],left+cols*s+2,top-2,1,'#8577b8');line(patch[0],patch[1]+10,left+cols*s+2,top+rows*s+2,1,'#8577b8')
  write(224,128,'THE PICTURE','#a79fbd',10);write(64,125,'40 SPOTS, CLOSE UP','#a79fbd',9)
  rect(left-4,6,cols*s+8,34,'#1d1538')
  bulbs.forEach(([x,y],k)=>{line(x,6,x,y-3,1,'#4b3b72');disc(Math.round(x),y,k===strong?6:2,k===strong?'#96ffaa':'#8d7ba6');if(k===strong)disc(Math.round(x),y,3,'#ffffff')})
  const mid=(i,j)=>[left+i*s+6.5,top+j*s+6.5]
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const mine=asks.find(q=>q[0]===i&&q[1]===j),known=open||mine&&time>mine[2]+900,was=stage&&!has(i,j,stage-1)&&has(i,j),yes=known&&(was&&fresh<.75?false:has(i,j))
   rect(left+i*s,top+j*s,s-1,s-1,!known?'#2b2048':yes?'#96ffaa':'#574878')
   if(!known)write(left+i*s+6.5,top+j*s+10,'?','#6d6288',9)
  }
  // An arrow for every square that gets the good lamp from the one next to it.
  if(stage&&fresh<1)for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(!has(i,j,stage-1)&&has(i,j)){
   const [a,b]=lucky.reduce((p,q)=>Math.abs(i-p[0])+Math.abs(j-p[1])<=Math.abs(i-q[0])+Math.abs(j-q[1])?p:q),[x,y]=mid(i,j),dx=a-i,dy=b-j,w=Math.abs(dx)>=Math.abs(dy),fx=w?Math.sign(dx):0,fy=w?0:Math.sign(dy);ray(x+fx*13,y+fy*13,x+fx,y+fy,fresh*1.4,'#ffffff',2)
  }
  asks.forEach(([i,j,at],n)=>{
   const t=time-at;if(t<0||t>1700)return
   const [x,y]=mid(i,j),[bx,by]=bulbs[drawn(i,j)];corners(x-9,y-9,18,18);line(x,y,x+(bx-x)*clamp(t/600),y+(by-y)*clamp(t/600),n?3:1,n?'#96ffaa':'#c9bfe6');if(t>600)plate(64,139,n?'LUCKY: STRONG LAMP':'BAD LUCK: WEAK LAMP',n?'#96ffaa':'#ff9a52')
  })
  if(time>5600)plate(64,139,on&&stage?'TOLD BY NEIGHBOURS':round?'ALL NEW TRIES':'EACH TRIED 1 LAMP',on?mint:'#ff9a52')
  if(time<2000)return 'Each spot may try only one lamp'
  if(time<5600)return time<3900?'This one drew a weak lamp':'This one drew the strong lamp'
  if(time<7200)return 'Most had bad luck, so specks'
  if(!on)return 'New picture, new luck, still specks'
  return time<8300?'The lucky ones tell their neighbours':time<11300?'And those tell theirs':'Everybody knows the good lamp'
 },
 beat:t=>({say:t<2000?'On the right is the picture a game makes. On the left are 40 spots of it, close up, with some of the lamps. Every spot may try just one, and here only the big green one is strong':t<3900?'This spot draws a lamp by chance, and gets a weak one. So it thinks it is dark here':t<5600?'This one is lucky and gets the strong lamp. So it knows better':t<7200?'Now all of them have tried once. A few are bright, most are dark. That is why the picture is full of specks':t<11300?'With: the lucky spots tell the ones beside them which lamp was good, and those pass it on. Without: for every new picture, all start from zero':'With: here every spot uses the green lamp. In other places another lamp was the good one. The finds are kept for the next picture too, so it stays clean'})},
'MegaLights-style Stochastic Lighting':{plainFirst:true,still:13400,loop:15000,
 draw(on,time){
  if(noted)return
  const boxes=[[58,34,74,50],[112,76,130,94],[172,30,190,48],[220,74,236,92],[272,34,288,50],[30,88,44,102]],colors=[[255,170,80],[90,190,255],[255,100,170],[120,255,160]]
  const lamps=megaLight.lamps??=[[84,24],[226,22],[92,96],[208,104]].concat(Array.from({length:200},(_,k)=>[14+(k*97)%293,20+(k*61)%89])).reduce((kept,[x,y])=>!boxes.some(([l,t,r,b])=>x>l-6&&x<r+6&&y>t-6&&y<b+6)&&Math.hypot(x-150,y-62)>17&&!kept.some(([p,q])=>Math.hypot(x-p,y-q)<19)?[...kept,[x,y]]:kept,[]).slice(0,24).map(([x,y],k)=>[x,y,colors[k%4]])
  const crowded=time>=5700,n=crowded?24:4,here=[150,62]
  // How much every lamp gives every spot, worked out once. After that a picture only adds some of them up.
  const give=megaLight.give??=lamps.map(([lx,ly])=>{const out=new Float32Array(160*58);for(let y=0;y<58;y++)for(let x=0;x<160;x++){const px=x*2+1,py=y*2+1,k=1/(1+((px-lx)**2+(py-ly)**2)/420);out[y*160+x]=clear(lx,ly,px,py,boxes)?k:-k}return out})
  const add=(sum,i,k,much)=>{for(let c=0;c<3;c++)sum[i*3+c]+=much*lamps[k][2][c]/255}
  const whole=many=>megaLight['all '+many]??=(()=>{const sum=new Float32Array(160*58*3);for(let k=0;k<many;k++)for(let i=0;i<160*58;i++)if(give[k][i]>0)add(sum,i,k,give[k][i]);return sum})()
  // One moment: every spot follows two rays, to lamps drawn by chance. Strong and near ones come up more often.
  const moment=shot=>megaLight['shot '+shot]??=(()=>{const sum=new Float32Array(160*58*3);for(let i=0;i<160*58;i++){let total=0;for(let k=0;k<24;k++)total+=Math.abs(give[k][i]);for(let q=0;q<2;q++){let r=chance(i%160,i/160|0,shot*2+q)*total,k=0;while(k<23&&(r-=Math.abs(give[k][i]))>0)k++;if(give[k][i]>0)add(sum,i,k,total/2)}}return sum})()
  const soften=shots=>megaLight['mix '+shots]??=(()=>{const sum=new Float32Array(160*58*3);for(let s=0;s<shots;s++){const m=moment(s);for(let i=0;i<sum.length;i++)sum[i]+=m[i]/shots}return sum})()
  const fill=9000,shots=time<10900?1:Math.min(16,2**Math.floor((time-10900)/450+1)),dark=clamp((time-700)/300)*(1-clamp((time-fill)/500)),strong=crowded?.62:1.5
  const sum=on&&crowded?soften(shots):whole(n)
  squares(2,(x,y)=>{const i=(y>>1)*160+(x>>1),own=(Math.floor(x/16)+Math.floor(y/16))%2?[178,160,190]:[160,142,176];return own.map((v,c)=>Math.min(255,v*(.1+(1-dark)*strong*sum[i*3+c]+dark*.14)))},0,116)
  for(const [l,t,r,b] of boxes){rect(l,t,r-l,b-t,'#e6dcff');rect(l+2,t+2,r-l-4,b-t-4,'#a79fbd')}
  lamps.slice(0,n).forEach(([x,y,c])=>{disc(x,y,4,rgb(c));rect(x-1,y-1,3,3,'#ffffff')})
  // A ray to a lamp. A block in between stops it: this spot is in that lamp's shadow.
  const reach=([sx,sy],k,u,w)=>{const [lx,ly,c]=lamps[k];let stop=1;for(let v=.02;v<1;v+=.02)if(!clear(sx,sy,sx+(lx-sx)*v,sy+(ly-sy)*v,boxes)){stop=v;break}
   const x=sx+(lx-sx)*Math.min(u,stop),y=sy+(ly-sy)*Math.min(u,stop);line(sx,sy,x,y,w,stop<1?'#8577b8':rgb(c));if(stop<1&&u>=stop&&w>1)for(const s of [1,-1])line(x-4,y-4*s,x+4,y+4*s,2,'#ff5a5a')}
  let rays=on&&time>=1600?2:n
  if(time>=700&&time<fill){
   if(on&&time>=1600){
    // Draw two lamps by chance, follow only those, then draw again.
    const from=crowded?5800:1600,every=crowded?1100:1700,turn=Math.max(0,Math.floor((time-from)/every)),t=time-from-turn*every,picks=(crowded?[[0,7],[14,3],[9,20]]:[[0,2],[1,3],[0,1]])[Math.min(2,turn)]
    if(t<520){
     // Two dice roll and stop on two lamps.
     const roll=Math.floor(time/90);for(let q=0;q<2;q++){const x=here[0]-20+q*22,y=here[1]-22+3*((roll+q)%2);rect(x-1,y-1,20,20,'#120d26');rect(x,y,18,18,'#fff6da');for(const [a,b] of [[0,0],[-5,-5],[5,5],[5,-5],[-5,5]].slice(roll%2,2+Math.floor(chance(roll,q)*4)))rect(x+8+a,y+8+b,3,3,'#231735')}
     for(let q=0;q<2;q++){const [x,y]=lamps[t>360?picks[q]:Math.floor(chance(Math.floor(time/120),q)*n)];ring(x,y,9,'#ffffff',2,.2)}
    }
    else for(const k of picks){ring(lamps[k][0],lamps[k][1],9,'#ffffff',2,.2);reach(here,k,clamp((t-540)/200),3)}
   }else{
    const from=crowded?5900:800,gap=crowded?70:120;rays=0
    for(let k=0;k<n;k++)if(time>from+k*gap){rays++;reach(here,k,clamp((time-from-k*gap)/300),n>4?2:3)}
   }
   disc(...here,5,'#120d26');disc(...here,4,'#ffffff')
  }else if(time>=fill&&time<10900){
   // Every other spot does the same thing.
   for(let j=0;j<3;j++)for(let i=0;i<8;i++){const s=[22+i*40,22+j*36];if(boxes.some(([l,t,r,b])=>s[0]>l-3&&s[0]<r+3&&s[1]>t-3&&s[1]<b+3))continue
    if(on)for(let q=0;q<2;q++){const near=lamps.map((l,k)=>[Math.hypot(l[0]-s[0],l[1]-s[1]),k]).sort((a,b)=>a[0]-b[0]);reach(s,near[Math.floor(chance(i,j,Math.floor(time/300)*2+q)*4)][1],1,1)}
    else {ctx.save();ctx.globalAlpha=.4;for(let k=0;k<24;k++)reach(s,k,1,1);ctx.restore()}disc(...s,2,'#ffffff')}
  }
  rect(0,116,320,26,'#120d26');write(66,133,'RAYS PER SPOT',rays>4?'#ff7a5c':on&&time>=1600?'#59ffd2':'#ffffff',11);write(126,133,String(rays),'#ffffff',13)
  for(let k=0;k<rays;k++)rect(142+k*7,123,5,12,rays>4?'#ff5a5a':on&&time>=1600?'#59ffd2':'#ff9a52')
  if(on&&time>=1600&&time<fill)write(256,133,'DICE PICK 2 LAMPS','#fff6da',10)
  if(on&&time>=10900)write(246,133,'BLEND LAST '+shots,'#ffffff',10)
  if(!on||time<1600)return !crowded?'One spot asks every lamp':time<fill?'24 lamps, 24 rays for one spot':'Right, but far too much work'
  return time<5700?'Draw two lamps, follow only those':time<fill?'24 lamps, still two rays':time<10900?'Every spot guesses: full of grain':'Blend the last pictures: the grain goes'
 },
 beat:t=>({say:t<1600?'To light one spot, the game sends a ray to every lamp. A block in the way means shadow':t<5700?'Now draw two lamps by chance and follow only those. The next picture draws two others':t<9000?'With 24 lamps the old way needs 24 rays for one spot. By chance it still takes two':t<10900?'Every spot does this. With so few rays the picture is full of grain':'Blend in the last pictures, which are already paid for, and most of the grain goes. Every new picture still costs two rays per spot, not 24'})},
'Physically Based Light Units (Lux, Lumens, Candela)':{plainFirst:true,still:3600,
 draw(on,time){
  if(noted)return
  rect(0,0,320,142,'#17112e');rect(106,8,1,126,'#372c66');rect(213,8,1,126,'#372c66')
  const c=on?'#ffe9a8':'#8577b8',run=time/900%1
  const rays=(x,y,half,long,n=16)=>{for(let k=0;k<n;k++){const a=1.57+(k-(n-1)/2)*half*2/n;for(let d=10;d<long;d+=4){const dim=1-d/long;rect(x+d*Math.cos(a)-1,y+d*Math.sin(a)-1,2,2,`rgba(${on?'255,233,168':'133,119,184'},${(((d/long-run)%1+1)%1<.3?1:.45)*(dim*.7+.3)})`)}}}
  const bulb=(x,y)=>{disc(x,y,7,on?'#fff6d0':'#a79fbd');rect(x-3,y-12,7,5,'#6a5a90')}
  // One: all the light that leaves the bulb.
  rays(53,50,Math.PI,40);bulb(53,50);ring(53,50,41,on?'#59ffd2':'#4b3b72',2,.12)
  // Two: the same sixteen rays, squeezed into a beam.
  const squeeze=smooth(clamp((time%4800-700)/1400))*(1-smooth(clamp((time%4800-4200)/500))),half=Math.PI-(Math.PI-.5)*squeeze,cd=800/(2*Math.PI*(1-Math.cos(half)))
  rays(160,50,half,41);bulb(160,50);if(squeeze>.4)for(const s of [-1,1])line(160+s*6,40,160+s*(8+10*(1-squeeze)),59,3,'#a79fbd')
  // Three: what lands on a card, near and far.
  const far=.5+.5*Math.sin(time/4800*12.566-1.57),d=1+far*1.5,cy=Math.round(26+d*30),lux=944/d/d
  rays(267,16,.5,cy-16,16);bulb(267,16);rect(253,cy,28,5,rgb(on?blend([90,80,60],[255,244,205],clamp(1.2/d/d)):[133,119,184]));for(let y=20;y<cy;y+=6)rect(309,y,2,3,'#a79fbd')
  const num=v=>Math.round(v/10)*10
  const label=(x,name,value)=>{write(x,116,on?name:'BRIGHTNESS',on?'#59ffd2':'#ff9a52',on?12:10);write(x,133,on?value:'5',on?'#ffffff':'#a79fbd',13)}
  label(53,'LUMEN','800');label(160,'CANDELA',num(cd).toLocaleString('en'));label(267,'LUX',num(lux).toLocaleString('en'))
  return on?'Three questions, three numbers':'“5” of what?'
 },
 beat:()=>({say:'Lumen: all the light a lamp gives. Candela: how strong it is in one direction, so a narrow beam has more. Lux: how much lands on something, so less when it is far away'})},
'Linear colour space':{plainFirst:true,still:10600,loop:16200,
 draw(on,ms){
  if(noted)return
  // First what a screen makes of a number, then the mix itself.
  const time=ms<1600?ms:Math.max(1600,ms-3000)
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),jars=[74,180,286],red=[255,0,0],green=[0,255,0]
  // Two ways to mix: with the numbers on the screen, or with the light they stand for.
  const numbers=(a,b,u)=>blend(a,b,u),light=(a,b,u)=>blend(a.map(toLight),b.map(toLight),u).map(toScreen)
  const fade=(a,b,y,h,fixed)=>{for(let x=0;x<320;x+=2){const u=smooth(clamp((x-92)/176));rect(x,y,2,h,rgb((Math.abs(x-180)<fixed*182?light:numbers)(a,b,u)))}}
  const more=time>9200
  if(more){
   // The same mix in other colours.
   [[red,green],[[255,0,200],[0,255,120]],[[255,120,0],[0,110,255]]].forEach(([a,b],k)=>fade(a,b,k*48,47,on?1:0));return on?'Every mix stays bright':'Every mix gets a dark band'
  }
  rect(0,0,320,142,'#17112e');fade(red,green,0,50,on?between(6700,7900):0)
  ring(180,25,13,'#ffffff',2,.16);if(time<1600)write(180,30,'?','#ffffff',15)
  if(time<1600)return 'Why is the middle so dark?'
  const dot=(x,y,c)=>{disc(Math.round(x),Math.round(y),4,c?'#120d26':'#3a2c60');disc(Math.round(x),Math.round(y),3,c||'#17112e')},place=(j,k)=>[jars[j]-24+k%5*12,76+Math.floor(k/5)*13]
  const R='#ff4b3e',G='#4bea5a',fill=()=>time>1600
  if(ms>=1600&&ms<4600){
   write(160,66,'WHAT THE SCREEN MAKES OF A NUMBER','#a79fbd',9)
   ;[[50,'128',2],[160,'188',5],[270,'255',10]].forEach(([x,name,lit],n)=>{
    if(ms<1650+n*550)return
    write(x,82,name,'#ffffff',14);line(x,85,x,91,1,'#8577b8');rect(x-33,93,66,34,'#2b2048');rect(x-31,95,62,30,'#17112e')
    for(let k=0;k<10;k++)dot(x-24+k%5*12,104+Math.floor(k/5)*13,k<lit?'#ffedab':undefined)
   })
   if(ms>3200)write(50,138,'HALF OF 255','#ff9a52',9),write(160,138,'HALF THE LIGHT','#59ffd2',9)
   return 'Half the number gives far less than half the light'
  }
  line(180,40,180,62,1,'#8577b8');write(20,85,'LIGHT','#a79fbd',9);write(20,119,'NUMBER','#a79fbd',9)
  for(const j of [0,1,2]){rect(jars[j]-33,65,66,34,'#2b2048');rect(jars[j]-31,67,62,30,'#17112e');for(let k=0;k<10;k++)dot(...place(j,k),j!==1&&fill(k)&&(j?G:R))}
  write(jars[0],120,'255',R,15);write(jars[2],120,'255',G,15)
  const pair=(n,u=1,v=1)=>{write(jars[0]+(jars[1]-20-jars[0])*u,120,n,R,15);write(jars[2]+(jars[1]+20-jars[2])*v,120,n,G,15)}
  if(!on){
   // Half of the number. But that number stands for far less than half of the light.
   if(time>2900){const u=between(3000,4200);pair('128',u,u)}
   if(time>4500)for(let k=0;k<4;k++)if(time>4500+k*250)dot(...place(1,k),k<2?R:G)
   if(time>5600)write(180,138,'ONLY 4 OF 10','#ff9a52',10);if(time>2900)for(const j of [0,2])write(jars[j]-6,138,'HALVE THE NUMBER','#ff9a52',8)
   return time<2900?'Full red: number 255, 10 dots of light':time<4500?'Take half of each number':'Half the number is not half the light'
  }
  // Half of the light first, and the number that belongs to it last.
  for(let k=0;k<5;k++)for(const j of [0,2]){
   const u=smooth(clamp((time-3000-k*180)/800));if(u<=0)continue
   const [x,y]=place(j,k),[a,b]=place(1,j?k+5:k);dot(x+(a-x)*u,y+(b-y)*u-14*Math.sin(Math.PI*u),j?G:R)
  }
  if(time>2900)for(const j of [0,2])write(jars[j]-6,138,'HALVE THE LIGHT','#59ffd2',8)
  if(time>5000)pair('188');if(time>4700)write(180,138,'10 OF 10','#59ffd2',10)
  return time<2900?'Full red: number 255, 10 dots of light':time<4700?'Take half of the light':time<6700?'Then look up its number: 188':'No more dark middle'
 },
 beat:t=>({say:t<1600?'Red fades into green. Why is there a dark band in the middle?':t<4600?'A screen makes 10 dots of light for the number 255, but only 2 for 128. For half the light it needs 188':t<7700?'The middle needs half of both. Without halves the numbers, With halves the light':t<9700?'Half the numbers leaves 4 dots of light. Half the light keeps all 10, and their number is 188':t<12200?'Mix the light, then turn it into a number, and the middle is as bright as the sides':'The same goes for every colour, and for lamps, blur and see-through things'})},
'Ray tracing (hardware ray queries)':{plainFirst:true,still:4200,
 draw(on,time){
  if(noted)return
  const plain=traceRoom(false),full=traceRoom(true),row=on?clamp((time-1650)/1900)*142:0
  squares(2,(x,y)=>x<200?(y<row?full:plain)[(y>>1)*100+(x>>1)]:[23,17,46],0,142)
  if(on&&row<142){rect(0,row,200,2,'#59ffd2')}
  // The same room from the side, with one ray in it.
  write(262,136,'ONE RAY',on?'#59ffd2':'#8577b8',10);rect(206,112,108,3,'#8577b8')
  rect(208,62,9,8,'#e6dcff');rect(217,64,3,4,'#a79fbd');rect(226,46,2,40,'#c9bfe6')
  disc(282,84,17,'#b8b0d0');disc(277,78,5,'#f4f0ff');disc(250,104,7,'#ff8c3c');disc(236,14,8,'#fff6c8')
  const u=on?(time%1600)/1300:0,path=[[219,66],[268,75],[250,97],[239,22]],go=k=>clamp(u*3-k)
  if(on){for(let k=0;k<3;k++)if(go(k)>0)ray(...path[k],...path[k+1],go(k),['#ffffff','#59ffd2','#ffdf5a'][k],2)}
  else ray(...path[0],...path[1],1,'#a79fbd',2)
  return !on?'No shadows, and nothing in the mirror':row<142?'Asking the ray at every spot':'Real shadows, real reflections'
 },
 beat:t=>({say:t<1650?'Without rays, the picture knows what is in front of the camera and nothing else':t<3550?'A ray flies out and asks: what do I hit first? From there it goes on to the next thing, and to the sun':'The mirror ball shows the room, and the shadows lie where they should. The graphics card has special parts for this question'})},
'BVH / BLAS / TLAS':{still:12000,loop:16600,
 draw(on,time){
  if(noted)return
  rect(0,0,320,142,'#17112e')
  // Eight things, each made of six triangles: trees, houses and a low rock.
  const tree=(x,y)=>[0,1,2].flatMap(k=>[-1,1].map(s=>[[x,y-46+k*12],[x+s*(11+k*4),y-28+k*14],[x,y-28+k*14]])),house=(x,y)=>[[[x-20,y-26],[x,y-44],[x,y-26]],[[x+20,y-26],[x,y-44],[x,y-26]],[[x-16,y-26],[x,y-26],[x-16,y]],[[x,y-26],[x,y],[x-16,y]],[[x,y-26],[x+16,y-26],[x,y]],[[x+16,y-26],[x+16,y],[x,y]]],rock=(x,y)=>[0,1,2].flatMap(k=>[[[x-18+k*12,y],[x-12+k*12,y-14],[x-6+k*12,y]],[[x-12+k*12,y-14],[x-6+k*12,y],[x+k*12>x+12?x+18:x+k*12,y-10+k*3]]])
  const things=[tree(84,54),house(138,54),tree(216,54),tree(274,54),rock(84,118),house(140,118),tree(216,118),house(274,118)],all=things.flat()
  const around=list=>{const p=list.flat(2).reduce((o,v,n)=>(o[n%2].push(v),o),[[],[]]);return [Math.min(...p[0])-4,Math.min(...p[1])-4,Math.max(...p[0])+4,Math.max(...p[1])+4]}
  const eye=[20,90],hit=[124,101],goal=32
  // With: the boxes in the order they are asked. hit says if the line goes through, off which things can be left out after it.
  const steps=[[[0,1,2,3],1700,false],[[4,5,6,7],3400,true],[[4,5],5000,true],[[4],6500,false],[[5],7900,true]],last=[[6,7],11300]
  const gone=new Set(),seen=new Map();let checks=0
  if(on){
   for(const [own,at,yes] of steps)if(time>at){checks++;if(!yes&&time>at+700)own.forEach(k=>gone.add(k))}
   if(time>9400)for(let k=0;k<6;k++)if(time>9400+k*250){checks++;seen.set(30+k,30+k===goal?'#59ffd2':'#ff9a52')}
   if(time>last[1]){checks++;if(time>last[1]+700)last[0].forEach(k=>gone.add(k))}
  }else for(let k=0;k<48;k++)if(time>1700+k*205){checks++;seen.set(k,k===goal?'#59ffd2':'#ff9a52')}
  all.forEach((points,k)=>{const dim=gone.has(Math.floor(k/6));ctx.fillStyle=dim?'#2a2150':seen.get(k)||['#a79fbd','#8d83ad'][k%2];ctx.beginPath();for(const p of points)ctx.lineTo(...p);ctx.fill();ctx.strokeStyle=dim?'#1d1740':'#3a2c60';ctx.lineWidth=1;ctx.closePath();ctx.stroke()})
  const found=on?time>9400+2*250:time>1700+goal*205,end=found?hit:[314,90+11*294/104]
  line(...eye,...end,2,'#ffdf5a');if(found){disc(...hit,5,'#120d26');disc(...hit,4,'#ffffff')}
  disc(12,90,8,'#f4f0ff');disc(15,90,4,'#351642')
  const frame=(own,color,w)=>{const [l,t,r,b]=around(own.flatMap(k=>things[k]));for(const q of [[l,t,r-l,w],[l,b-w,r-l,w],[l,t,w,b-t],[r-w,t,w,b-t]])rect(...q,color);return [l,t,r,b]}
  if(on){
   for(const [own,at,yes] of steps)if(time>at){
    const now=time<at+1450,answer=time>at+400,color=!answer?'#ffffff':yes?'#59ffd2':'#ff7a5c',[l,t,r]=frame(own,color,now?3:1)
    if(now&&answer)plate(Math.max(92,(l+r)/2),own[0]===0?t+14:t-4,yes?'LINE GOES IN: LOOK INSIDE':`MISSED: SKIP ALL ${own.length*6}`,color)
   }
   if(time>last[1]){const [l,t,r]=frame(last[0],time>last[1]+600?'#ff7a5c':'#ffffff',2);if(time>last[1]+600&&time<14400)plate((l+r)/2,t+14,'BEHIND THE HIT: SKIP','#ff7a5c')}
  }
  workBar('CHECKS',checks,48,on)
  if(time<1700)return 'What does the eye see along this line?'
  if(!on)return checks<=goal?'Try every single triangle':checks<48?'A hit! But another could be closer':'48 triangles, 48 checks'
  return time<3400?'One box around the whole top row':time<6500?'A box that is hit holds smaller boxes':time<7900?'The line passes over the rock':time<9400?'The house is in the way':time<11300?'Only now look at triangles':time<13500?'What is behind can’t be seen':'The same answer after 12 checks'
 },
 beat:t=>({say:t<1700?'Everything in a game is made of triangles. With ray tracing, a game draws one dot of the picture like this: it follows a line from the eye, and asks which triangle it hits first':t<3400?'With: there are boxes around everything. The line misses the top box, so none of the 24 triangles in it can be hit. Without: try them one by one':t<6500?'With: the line does go into the bottom box. In there are smaller boxes, and it checks the nearest one':t<9400?'With: it misses the box around the rock, and goes into the box around the house':t<11300?'With: only the 6 triangles of the house are left to try, and one of them is hit':t<13500?'With: the last two things are further away than the hit, so they can’t be seen':'Both sides find the same triangle. With boxes it takes 12 checks instead of 48'})},
'Next-event estimation':{plainFirst:true,still:3300,
 draw(on,time){
  if(noted)return
  const n=Math.floor(time/1200),u=(time%1200)/950,lamp=[150,18]
  // Paths through the room, worked out by hand. None of them happens to find the small lamp.
  const path=[[[20,60],[96,112],[186,60],[70,112],[10,80]],[[20,60],[130,112],[10,46],[100,112],[186,70]],[[20,60],[70,112],[186,84],[10,34],[60,112]],[[20,60],[150,112],[186,40],[10,72],[90,112]]][n%4]
  rect(0,0,320,142,'#120d26');rect(8,8,182,106,'#3a2c60');rect(8,112,182,4,'#8577b8');rect(8,6,182,4,'#8577b8');rect(188,8,4,106,'#8577b8')
  rect(lamp[0]-8,10,17,4,'#fff6c8');rect(14,54,9,11,'#e6dcff')
  let found=0
  for(let k=0;k<4;k++){const go=clamp(u*4-k);if(go<=0)break;line(...path[k],path[k][0]+(path[k+1][0]-path[k][0])*go,path[k][1]+(path[k+1][1]-path[k][1])*go,2,k?'#ff9a52':'#ffffff')
   if(go===1){const [x,y]=path[k+1];disc(x,y,3,'#ffffff');if(on){found++;ray(x,y,lamp[0],lamp[1],clamp(u*4-k-1)*1.5,'#ffdf5a',2)}}}
  // The picture this gives.
  const shot=Math.floor(time/110)
  layer(0,()=>develop(()=>{rect(200,8,112,106,'#baaace');rect(200,88,112,26,'#be8c88');rect(246,8,22,4,'#ffffff');scaled(258,100,1.5,()=>paintFox(0,0,false,0))},(from,to)=>{
   for(let y=8;y<114;y++)for(let x=200;x<312;x++){const i=(y*320+x)*4,k=.18+1.15/(1+((x-257)**2+(y-10)**2)/2200),r=chance(x>>1,y>>1,shot),l=y<12&&x>=246&&x<268?1.4:on?k*(.88+r*.24):r<.07?k*7+.4:.06;for(let c=0;c<3;c++)to[i+c]=from[i+c]*l;to[i+3]=255}
  }))
  write(100,132,on?'LAMP FOUND '+found+'×':'LAMP FOUND 0×',on?'#59ffd2':'#ff9a52',12);write(256,132,'THE PICTURE','#a79fbd',10)
  return on?'At every stop, look straight at the lamp':'Bouncing around, hoping to hit the lamp'
 },
 beat:()=>({say:'The path bounces around by chance, and the lamp is tiny. So at every stop, one extra ray goes straight to the lamp and asks: can I see you?'})},
'Russian roulette':{still:7600,loop:18000,
 draw(on,time){
  if(noted)return
  // Four light paths. Each bounce takes half of the light. What the dice say is fixed, so every loop tells the same story.
  const rolls=[[5,1],[2],[3],[6,4,2]],x=k=>18+k*22,lane=n=>21+n*26,y=(n,k)=>lane(n)+(k%2?19:3)
  const rollAt=[4300,9800,13500],show=900
  const number=v=>v>=1?String(Math.round(v*10)/10):v.toFixed(1)
  rect(0,0,320,142,'#17112e');let work=0,got=0
  for(let n=0;n<4;n++){
   rect(8,lane(n),304,1,'#4b3b72');rect(8,lane(n)+22,304,1,'#4b3b72')
   let power=80,alive=true,hx=x(0),hy=y(n,0),end
   for(let k=0;k<10&&alive;k++){
    // The first path goes alone. The others follow faster.
    const begin=k<3?(n?2700+k*400:k*900):on?(k===3?8200:k===4?12300:1e9):4300+(k-3)*1250,long=k<3&&n?400:900,u=clamp((time-begin)/long);if(!u)break
    end=undefined
    const c=rgb(blend([66,54,112],[255,223,90],clamp(power/40)**.6));line(x(k),y(n,k),x(k)+(x(k+1)-x(k))*u,y(n,k)+(y(n,k+1)-y(n,k))*u,power>=40?4:power>=15?3:power>=8?2:1,c)
    hx=x(k)+(x(k+1)-x(k))*u;hy=y(n,k)+(y(n,k+1)-y(n,k))*u;if(u<1)break
    work++;power/=2;got+=power
    const r=k-2,roll=on&&r>=0?rolls[n][r]:0
    if(roll){
     const t=time-rollAt[r]-(r?0:n?1100+n*250:0);if(t<0)break
     const face=t<show?1+Math.floor(time/90+n)%6:roll;end=[face,t>=show,roll>3]
     if(t<show)break
     if(roll>3)power*=2;else{alive=false;power=0}
    }
   }
   if(alive){disc(Math.round(hx),Math.round(hy),5,'#120d26');disc(Math.round(hx),Math.round(hy),power>=15?4:power>=4?3:2,power>=4?'#ffdf5a':'#8c7cc0')}else redCross(hx,hy)
   if(end){
    const [face,ready,go]=end,dx=Math.round(hx+20),dy=lane(n)+11;rect(dx-9,dy-9,18,18,ready?(go?'#59ffd2':'#ff6b5a'):'#fff6da');for(const [a,b] of [[[0,0]],[[-4,-4],[4,4]],[[-4,-4],[0,0],[4,4]],[[-4,-4],[4,4],[4,-4],[-4,4]],[[-4,-4],[4,4],[0,0],[4,-4],[-4,4]],[[-4,-4],[4,4],[4,-4],[-4,4],[-4,0],[4,0]]][face-1])rect(dx+a-1,dy+b-1,3,3,'#120d26')
    if(ready)write(dx+48,dy+4,go?number(power)+' LIGHT':'STOP',go?'#59ffd2':'#ff6b5a',11);else write(dx+44,dy+4,'ROLLING','#fff6da',11)
   }else if(alive)write(hx+40,lane(n)+15,number(power)+' LIGHT','#fff6da',11)
  }
  const title=time<2700?'EACH BOUNCE GIVES HALF TO THE PICTURE':!on?(time<4300?'FOUR PATHS':time>14900?'40 BOUNCES FOR 320 LIGHT':'THEY GO ON, WITH ALMOST NO LIGHT'):time<4200?'ROLL A DIE FOR EACH PATH':time<6900?'1 2 3 STOP.  4 5 6 GO ON, DOUBLED':time<8200?'BEFORE 4 x 10 = 40.  NOW 2 x 20 = 40':time<9700?'ANOTHER BOUNCE, ANOTHER DIE':time>10900&&time<12300?'BEFORE 2 x 10 = 20.  NOW 1 x 20 = 20':time<14900?'1 2 3 STOP.  4 5 6 GO ON, DOUBLED':'15 BOUNCES FOR 310 LIGHT'
  plate(160,14,title,on&&time>=2700?'#59ffd2':time<2700?'#ffedab':'#ff9a52')
  rect(0,122,320,20,'#120d26');write(32,136,'BOUNCES',on?'#59ffd2':'#ff9a52',10);write(69,137,String(work),'#ffffff',13);rect(84,127,100,10,'#372c66');rect(84,127,100*work/40,10,on?'#59ffd2':'#ff9a52');write(254,136,'PICTURE GOT '+Math.round(got),'#ffdf5a',10)
  return time<2700?'Light gets weaker with every bounce':!on?'Much work for almost no light':time<4200?'Which paths are worth going on with?':time<6900?'The die decides who stops':time<8200?'Fewer paths, but the same light in all':time<14900?'The same again after the next bounce':'Far less work'
 },
 beat:t=>({say:t<2700?'Light bounces along between two walls. Each bounce gives half of it to the picture, so what goes on gets weaker and weaker':t<4200?'Four of these paths have 10 left each, 40 together. Following them all takes time':t<6900?'With: every path rolls a die. 1, 2 or 3 stops it. With 4, 5 or 6 it goes on and its light counts double. Without: all four go on':t<8200?'With: two stopped, and the two others took over their light. Before it was 4 times 10, now it is 2 times 20. That is 40 both times':t<14900?'With: after the next bounce the dice roll again. Sometimes more paths stop, sometimes fewer, but on average no light is lost':'Without: 40 bounces gave the picture 320 light. With: 15 bounces gave it 310, almost as much. Another time it can be a bit too much, and over thousands of paths it evens out'})},
'Caustics':{plainFirst:true,still:10500,loop:12600,
 draw(on,time){
  if(noted)return
  const between=(from,to)=>smooth(clamp((time-from)/(to-from))),top=44,floor=100,edge=268
  // First flat water, then one wave that rises and moves, then many. Both sides get the same water.
  const rise=between(1700,2900),at=78+116*between(4600,7200),many=between(7700,8900)
  const waves=[[.075,.03,.0021,2.2],[-.05,.072,.0017,2.8],[.03,-.085,.0024,1.8],[.11,.05,.003,.9],[-.095,.06,.0027,1]]
  const height=(x,z)=>{let h=15*rise*(1-many)*Math.exp(-(((x-at-7*Math.sin(z/18))/34)**2));if(many)for(const [a,c,w,s] of waves)h+=many*s*Math.sin(a*x+c*z+w*time);return h}
  // The steeper the water, the more it bends the light. Without caustics the light goes straight on.
  const bend=on?41:0,lands=(x,z)=>[x+bend*(height(x+1,z)-height(x-1,z))/2,z+bend*(height(x,z+1)-height(x,z-1))/2]
  rect(0,0,320,142,'#8fd0f0');rect(0,0,320,18,'#74bdea');disc(134,2,15,'#fff6c8')
  for(let y=top;y<floor;y++)rect(0,y,edge,1,rgb(blend([64,164,196],[34,112,160],(y-top)/(floor-top))))
  for(let x=0;x<edge;x+=2){const h=height(x,0);rect(x,top-h,2,Math.max(0,h),'#40a4c4');if(h<0)rect(x,top,2,-h,'#8fd0f0');rect(x,top-h,2,2,'#e8fbff')}
  // Send a lot of light through the water and count how much lands on every spot of the floor.
  const wide=edge/2,rows=21,sum=new Float32Array(wide*rows)
  for(let z=-30;z<114;z+=2)for(let x=-29.75;x<edge+30;x++){
   const [a,b]=lands(x,z),i=Math.floor(a/2-.5),j=Math.floor(b/4-.5),u=a/2-.5-i,v=b/4-.5-j
   for(const [p,q,w] of [[i,j,(1-u)*(1-v)],[i+1,j,u*(1-v)],[i,j+1,(1-u)*v],[i+1,j+1,u*v]])if(p>=0&&p<wide&&q>=0&&q<rows)sum[q*wide+p]+=w/4
  }
  for(let j=0;j<rows;j++)for(let i=0;i<wide;i++){
   const l=.3+.5*Math.min(3.2,sum[j*wide+i]),tile=(i%14===0||j%5===0)?[120,190,204]:[96,168,190];rect(i*2,floor+j*2,2,2,rgb(tile.map((v,k)=>v*l*[1.12,1.06,.92][k])))
  }
  rect(0,floor,edge,1,'#cdeff5')
  // The same sunlight, drawn as rays. They leave the sun side by side.
  ctx.save();ctx.lineWidth=1.5
  for(let x=8;x<edge;x+=12){
   const y=top-height(x,0),[to]=lands(x,0),run=(time/14+x*7)%60
   ctx.strokeStyle='#fff3a8';ctx.beginPath();ctx.moveTo(x,18);ctx.lineTo(x,y);ctx.lineTo(to,floor);ctx.stroke()
   for(let d=run;d<floor-20;d+=60){const py=20+d,u=(py-y)/(floor-y);rect((u>0?x+(to-x)*u:x)-1,py,3,4,'#ffffff')}
  }
  ctx.restore();rect(edge,top,60,98,'#d9a48c');rect(edge,top,60,5,'#ffe0c0');rect(edge,top,3,98,'#a9705f');paintFox(296,top,false,0)
  if(time<1700)return 'Flat water: the light lands evenly'
  if(!on)return time<7700?'The wave changes nothing on the floor':'Waves on top, a plain floor below'
  return time<4600?'The wave bends the light together':time<7700?'The wave moves, and the bright line too':'Many waves, a net of bright lines'
 },
 beat:t=>({say:t<1700?'Sunlight falls straight through flat water. The floor is evenly lit':t<4600?'A wave is curved like a magnifying glass. It bends the light to one place, and next to it is less left':t<7700?'The wave moves along, and the bright line moves with it':'Many waves together draw a net of bright lines that never stands still'})},
}

// What explains a scene without sentences.
// key(time, on) → [label, 'down' | 'held' | 'lost'], shown on the character.
// The frame counter has 13 frames from first. safe is the window the rule adds, marks name the moments.
const during=(label,from,to)=>(ms,on)=>ms>=from&&ms<to&&[label,on?'down':'lost']
const saved=(label,press,free)=>(ms,on)=>ms>=press&&ms<free+450&&(on?[label,ms<press+250||ms>=free?'down':'held']:ms<free&&[label,'lost'])
const signals={
'Coyote time':{first:-3,safe:[0,graceFrames-1],press:pressFrame,marks:[[0,'Ledge'],[pressFrame,'Jump']],frame:gameFrame,
 key:(ms,on)=>{const f=gameFrame(ms);return f>=pressFrame&&f<14&&['JUMP',on?'down':'lost']}},
'Jump buffering':{first:-9,safe:[-6,-1],press:-5,marks:[[-5,'Jump'],[0,'Land']],
 frame:ms=>Math.floor((ms<landingTime?(ms-landingTime)/10:(ms-landingTime)*.4)/16.67),key:saved('JUMP',1800,landingTime)},
'Input buffering':{first:-9,safe:[-9,-1],press:-5,marks:[[-5,'Dash'],[0,'Free']],frame:ms=>Math.floor((ms-2400)/140),key:saved('DASH',1700,2400)},
'Hitstop':{first:-3,safe:[0,3],marks:[[0,'Hit'],[4,'Go']],frame:ms=>Math.floor((ms-1800)/167)},
'Impact frame':{first:-3,safe:[0,1],marks:[[0,'Hit']],frame:ms=>Math.floor((ms-1800)/210)},
'Air control':{key:(ms,on)=>ms>1935&&ms<3200&&['◀',on?'down':'lost']},
'Fast fall':{key:(ms,on)=>ms>1900&&ms<2400&&['▼',on?'down':'lost']},
'Variable jump height':{key:ms=>ms>700&&ms<950?['TAP','down']:ms>2200&&ms<3000&&['HOLD','down']},
'Corner correction':{key:ms=>ms>1175&&ms<1400&&['JUMP','down']},
'Momentum preservation':{key:ms=>ms>1200&&ms<1600&&['JUMP','down']},
'Acceleration curves':{key:ms=>ms>800&&ms<3400&&['▶','down']},
'Deceleration / friction curves':{key:ms=>ms<1700&&['▶','down']},
'Ledge forgiveness':{key:ms=>ms>900&&ms<1300&&['JUMP','down']},
'Animation cancelling':{key:during('DODGE',1700,2300)},
'Follow-through':{key:ms=>ms<2000&&['▶','down']},
'Aim assist / magnetism':{key:ms=>ms>800&&ms<2600?['▶','down']:ms>=3100&&ms<3600&&['FIRE','down']},
'Responsive controls':{first:-3,safe:[1,1],press:0,marks:[[0,'Press'],[8,'Slow']],frame:ms=>Math.floor((ms-1500)/160),key:ms=>ms>=1500&&ms<2100&&['JUMP','down']},
}
