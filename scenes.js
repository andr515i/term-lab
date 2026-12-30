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
const eyes=(x,y)=>rect(x,y,4,5,'#351642')
function dusk(...trees){landscape();for(const [x,y,h] of trees)pine(x,y,h,'#29204d')}
function dust(x,y,age){
 if(age<0||age>1)return
 for(let k=0;k<8;k++)rect(x+(k%2?1:-1)*(8+k*4*age),y-3-(k%4)*5*age,3,3,'#ffd2af')
}
// How fast the fox is going, above its head.
function meter(x,y,amount){rect(x-20,y-10,40,8,'#120d26');rect(x-18,y-8,36*amount,4,'#59ffd2')}
const dummy=(x,y)=>{rect(x,y-27,27,27,'#7df6de');eyes(x+5,y-21)}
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
'Squash & stretch':{still:2800,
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
  actor('camera',left,34,()=>{
   if(!ghostColor){rect(0,0,left,142,'#120d2699');rect(left+120,0,320,142,'#120d2699');rect(left,0,120,34,'#120d2699');rect(left,122,120,20,'#120d2699')}
   const c='#59ffd2'
   for(const [px,sx] of [[left,1],[left+120,-1]])for(const [py,sy] of [[34,1],[122,-1]]){
    rect(sx>0?px:px-18,sy>0?py:py-3,18,3,c);rect(sx>0?px:px-3,sy>0?py:py-18,3,18,c)
   }
  })
  return t===0?'Standing':x+76+lead>268?'Flag in view':'Running'
 },
 beat:t=>({say:t<600?'The bright box is what the player sees':t<1400?'The camera slides ahead of the fox':'So the flag comes into view sooner'})},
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
}
