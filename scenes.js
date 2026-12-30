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
  for(let ms=0;ms<4800;ms+=80){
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
// time runs from 0 to 4800, then loops. still is the moment to show when nothing is moving.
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
  if(on)for(let k=0;k<3;k++){rect(258+k*18,10,16,12,k===n?'#fff':'#120d26');rect(260+k*18,12,12,8,['#ff9a52','#5a9bff','#7fd04a'][k])}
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
  rect(256,8,56,34,'#120d26')
  for(let k=-22;k<=22;k++){const h=Math.round(12*(1-(k/23)**2));rect(284+k,25-h,1,h*2,'#fff6da')}
  disc(284,25,10,'#ff9a52');disc(284,25,Math.round(2+6*(gain-1)/3.2),'#120d26')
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
