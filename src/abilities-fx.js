'use strict'
// The emitter owns the rarity. A heal, for example, should use Aria's
// presentation rather than the rarity of the ally receiving it.
const abilityStyles=[
  null,
  {tier:1,life:.38,size:.7,sparks:5,shade:.09,slow:100,shake:2},
  {tier:2,life:.58,size:.86,sparks:9,shade:.26,slow:310,shake:5},
  {tier:3,life:.78,size:1,sparks:14,shade:.47,slow:550,shake:8},
  {tier:4,life:.89,size:1.07,sparks:18,shade:.51,slow:610,shake:8}
]
function abilityStyle(e){
  return abilityStyles[(e.source||e.unit).originStar]||abilityStyles[1]
}
function sparkle(x,y,r,color){
  ctx.save();ctx.translate(x,y)
  for(let i=0;i<4;i++){
    streak(0,0,0,-r,.18,color)
    ctx.rotate(Math.PI/2)
  }
  ctx.restore()
}
function steelArc(radius,start,end,color,width){
  ctx.beginPath()
  ctx.arc(0,0,radius,start,end)
  ctx.arc(0,0,radius-width,end,start,true)
  ctx.closePath()
  const g=ctx.createLinearGradient(radius*Math.cos(start),radius*Math.sin(start),radius*Math.cos(end),radius*Math.sin(end))
  g.addColorStop(0,rgba(color,0));g.addColorStop(.7,color);g.addColorStop(1,'#fffde5')
  ctx.fillStyle=g;ctx.fill()
}
// The first two rarities have short, local weapon gestures.
function weaponCast(h,f,ult,tier){
  const r=(ult?86:56)*(1+.32*f),c=h.color
  const arc=tier===2?2.45:1.72
  ctx.globalAlpha*=1-f*f
  ctx.translate(24,0)
  if(h.role==='Tank'){
    for(let i=0;i<tier;i++){
      const k=1+f-i*.45
      oval(41*k,0,10*k,r*.61*k,c,4-i)
    }
    if(ult)oval(-24,53,r*(1+f),r*.27*(1+f),'#ffecaf',3)
  }else if(h.role==='Archer'){
    const x=34+92*f
    for(let i=0;i<tier;i++)streak(x,8*i,54+ult*21,-10*i,.075,i?c:'#ffedb4')
    if(tier===2)oval(x,0,11,25+f*29,c,2)
  }else{
    const a=-2+f*3.8
    steelArc(r,a-arc,a,c,ult?10:6)
    if(h.role==='Assassin'||tier===2){
      ctx.scale(1,-1);steelArc(r*.81,a-arc,a,'#ffeaba',4)
    }
  }
  if(tier===2){
    for(let i=0;i<6;i++)sparkle(20+i*12,Math.sin(i*9)*f*84,6*(1-f),c)
  }
}
// Local-space silhouettes. Reuse their contours across frames and let the
// simulation clock drive the flutter, so pausing also freezes the particles.
const plumage=new Path2D('M0 0 Q10 -17 32 -13 L26 -8 Q43 -14 66 -4 Q47 -3 34 7 L36 2 Q19 12 0 0')
const leaflet=new Path2D('M0 0 Q12 -20 42 -7 Q26 16 0 0 M2 0 Q13 -5 32 -6 Q13 -3 2 0')
const groveArrow=new Path2D('M0 6 L-9 -18 L-2 -13 L-2 -86 L-8 -106 L0 -98 L8 -106 L2 -86 L2 -13 L9 -18Z')
const raven=new Path2D('M-4 0 Q-19 -24 -40 -20 L-29 -13 L-35 -12 Q-19 2 -8 3 L-1 14 L5 12 L7 3 Q24 1 37 -17 L31 -15 L39 -26 Q20 -23 4 -4 L1 -10 L-4 -7Z')
const crest=new Path2D('M0 -65 Q22 -48 52 -49 Q55 29 0 69 Q-55 29 -52 -49 Q-22 -48 0 -65Z')
function wings(f,scale){
  ctx.save()
  ctx.scale(scale,scale)
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1)
    ctx.translate(13,0)
    ctx.rotate(-.33*Math.sin(f*Math.PI))
    for(let i=0;i<8;i++){
      ctx.save()
      ctx.rotate(-.56+i*.16)
      ctx.scale(2.25-i*.17,1.35)
      ctx.fillStyle=i%2?'#fffbea':'#ffdf86'
      ctx.fill(plumage)
      ctx.strokeStyle='#ffb52e';ctx.lineWidth=.65;ctx.stroke(plumage)
      ctx.restore()
    }
    ctx.restore()
  }
  ctx.restore()
}
function scatter(role,f,range){
  const shadow=role==='Assassin',leaf=role==='Archer'
  const shape=shadow?raven:leaf?leaflet:plumage
  for(let i=0;i<11;i++){
    const a=i*2.4+f*1.3,r=range*(.38+.62*Math.sin(i*8)**2)*Math.sqrt(f)
    const size=(shadow?.92:.48)*(1-f*.55)
    ctx.save()
    ctx.translate(Math.cos(a)*r,Math.sin(a)*r*.77-60*f)
    ctx.rotate(shadow?Math.sin(a)*.48:a+f*4)
    ctx.scale(size,size*Math.cos(i+f*(shadow?17:7)))
    ctx.fillStyle=shadow?'#251340':leaf?(i%2?'#4ce493':'#e4ff86'):(i%2?'#fffbd2':'#ffca52')
    ctx.fill(shape)
    ctx.restore()
  }
}
function ward(f){
  ctx.save()
  ctx.scale(.7+.35*Math.sin(f*Math.PI),1)
  const g=ctx.createLinearGradient(-53,0,53,0)
  for(const [k,c] of [[0,'#c6ffff'],[.18,'#259effdc'],[.48,'#1646a3cd'],[.5,'#6aeaffcb'],[1,'#1764c9']])g.addColorStop(k,c)
  ctx.fillStyle=g;ctx.fill(crest)
  ctx.lineWidth=4;ctx.strokeStyle='#ceffff';ctx.stroke(crest)
  ctx.scale(.82,.82);ctx.lineWidth=2;ctx.strokeStyle='#78eeff';ctx.stroke(crest)
  sparkle(0,-4,36,'#eaffff')
  ctx.restore()
}
// A tapered, curling flame with an inner tongue moving against the outer tip.
function firePlume(x,y,w,h,phase,light=false){
  const bend=Math.sin(phase)*.36
  ctx.save();ctx.translate(x,y);ctx.scale(w,h)
  const g=ctx.createLinearGradient(0,0,0,-1)
  g.addColorStop(0,'#fffbd6');g.addColorStop(.36,light?'#ffd341':'#ff9225')
  g.addColorStop(1,light?'#ffb22500':'#ff250038')
  ctx.fillStyle=g
  ctx.beginPath();ctx.moveTo(0,0)
  ctx.bezierCurveTo(-1,-.18,-.22,-.35,-.68,-.64)
  ctx.quadraticCurveTo(-.24,-.56,-.17,-.43)
  ctx.bezierCurveTo(.12,-.59,-.44,-.79,bend,-1)
  ctx.bezierCurveTo(bend-.15,-.66,.86,-.59,.35,-.22)
  ctx.quadraticCurveTo(.63,-.29,.65,-.45)
  ctx.quadraticCurveTo(.87,-.1,0,0);ctx.fill()
  ctx.fillStyle='#fffbd2';ctx.beginPath();ctx.moveTo(0,0)
  ctx.bezierCurveTo(-.4,-.11,.08,-.24,-bend,-.58)
  ctx.quadraticCurveTo(.5,-.16,0,0);ctx.fill()
  ctx.restore()
}
function comet(x,y,angle,length,color){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  const g=ctx.createLinearGradient(0,0,0,-length)
  g.addColorStop(0,'#fffaff');g.addColorStop(.22,color);g.addColorStop(1,rgba(color,0))
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-12,0)
  ctx.bezierCurveTo(-28,-42,18,-length*.67,0,-length)
  ctx.bezierCurveTo(4,-length*.66,23,-44,12,0);ctx.fill()
  glow(0,0,39,color);oval(0,0,8,9,'#fffbff')
  ctx.restore()
}
function veteranCharge(h,f){
  ctx.save()
  ctx.globalAlpha*=Math.sin(Math.PI*f)
  if(h.role==='Support')wings(f,.88)
  else if(h.role==='Archer'||h.role==='Assassin')scatter(h.role,f,99)
  else if(h.role==='Warrior'){
    ctx.translate(44,36)
    ctx.rotate(.85+f*.62)
    firePlume(0,0,31,103,13*f,h.element==='Light')
  }else if(h.role==='Mage'){
    for(let i=0;i<3;i++){
      const a=f*5+i*2.094
      comet(Math.cos(a)*68,Math.sin(a)*46,a,64,h.element==='Light'?'#ffe060':'#bc76ff')
    }
  }
  ctx.restore()
}
// Trace the orbit in screen space. The simulation keeps Renji's melee
// position for collision, incoming attacks and his return to formation.
function circling(u,t){
  return u.action==='ultimate'&&u.until>t&&u.skillReferences?.ultimate.flurry&&
    u.target?.hp&&u.art?.motion.naturalWidth&&!reducedMotion.matches
}
function cutPose(u,t){
  const {delay,interval,hits,duration}=u.skillReferences.ultimate
  const last=delay+(hits-1)*interval
  const v=u.target
  const beat=clamp((t-delay)/interval,0,hits-1)
  const angle=beat*4*Math.PI/(hits-1)
  const dx=-u.face*Math.cos(angle),depth=Math.sin(angle)
  const travel=clamp(Math.min(t/delay,(duration-t)/(duration-last)),0,1)
  const x=v.x+dx*86/aspect,y=v.y+depth*39
  const cell=t<delay*.6?1:t<delay?2:t>last+.10?5:beat%1>.62?2:Math.round(beat)%2?4:3
  return {x:u.x+(x-u.x)*travel,y:u.y+(y-u.y)*travel,dir:dx>0?-1:1,cell}
}
function drawThousandCuts(u,age,w,h){
  for(let i=3;i>=0;i--){
    const t=age-i*.032
    if(t<0)continue
    const {x,y,dir,cell}=cutPose(u,t)
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(dir/aspect,1)
    ctx.globalAlpha=i?(4-i)*.10:1
    if(i)ctx.filter='sepia(1) saturate(5) hue-rotate(320deg)'
    ctx.drawImage(u.art.motion,cell*340,256,340,256,-w/2,-h*246/256,w,h)
    ctx.restore()
  }
}
function cutImpact(e,f){
  const h=heightOf(e.unit),final=!e.rapidHit
  const y=final?.47:[.72,.32,.57,.21,.65,.40,.53][e.cut-1]
  ctx.translate(0,58-h*y)
  const reach=(final?1.04:.76)*h*(.68+.45*Math.min(1,f*4))
  for(const angle of final?[-.68,.68]:[(e.cut%2?1:-1)*(.21+e.cut*.074)]){
    ctx.save()
    ctx.rotate(angle)
    for(const sign of [-1,1]){
      streak(0,0,sign*reach,0,.075,e.color)
      streak(0,0,sign*reach,0,.026,'#fffae8')
    }
    ctx.restore()
  }
  sparkle(0,0,(final?43:20)*(1-f),'#ffda95')
}
function heroImpact(e,f){
  const {role,element,color}=e.source
  const light=element==='Light'
  ctx.save()
  if(role==='Warrior'){
    if(element==='Gravity'){
      const r=(e.ult?49:36)*f+9
      ctx.rotate(-.64)
      ctx.scale(1,.6)
      oval(0,0,r,r,'#311457',4)
      oval(0,0,r+2,r+2,'#edd6ff',1.5)
      streak(-r,0,2*r,0,.07,'#ffdfff')
    }else if(e.source.skillReferences.active.lineLength){
      glow(0,0,47*(1-f),color)
      sparkle(0,0,38*(1-f),'#fff4bf')
      ctx.rotate(Math.PI/4)
      ctx.strokeStyle=color
      ctx.lineWidth=3*(1-f)
      const r=9+f*37
      ctx.strokeRect(-r,-r,2*r,2*r)
    }else if(light&&e.ult){
      scatter('Support',f,128)
      sparkle(0,0,45*(1-f),'#fff4af')
    }else if(light){
      ctx.rotate(-.85)
      slash(1,color,f,false)
    }else{
      for(let i=-3;i<=3;i++){
        const phase=i*7.7+e.x*.07
        const height=(e.ult?172:87)*(1-.13*Math.abs(i))*(1+.32*Math.sin(f*13+phase))
        ctx.save()
        ctx.translate(i*15,38+11*Math.cos(phase)-42*f)
        ctx.rotate(.13*i+.26*Math.sin(phase+f*5))
        firePlume(0,0,33+12*Math.cos(phase),height,phase+f*15)
        ctx.restore()
      }
    }
  }else if(role==='Mage'){
    if(light){
      scatter('Support',f,e.ult?150:86)
      sparkle(0,0,54*(1-f),'#fff6bc')
    }else{
      glow(0,0,105,'#8035db')
      for(let i=0;i<4;i++){
        const a=i*1.57+f*6
        comet(Math.cos(a)*66*f,Math.sin(a)*62*f,a,90,'#db86ff')
      }
      sparkle(0,0,49,'#fff4ff')
    }
  }else if(role==='Tank'){
    for(let i=0;i<7;i++){
      const a=i*2.4
      comet(Math.cos(a)*89*f,Math.sin(a)*70*f,a-Math.PI/2,45,'#76eaff')
    }
  }else if(element==='Water'){
    oval(0,51,33+41*f,9+11*f,'#87fffc',3)
    for(let i=0;i<7;i++){
      const x=60*Math.sin(i*8.3+f),y=47-f*(66+10*i)
      oval(x,y,5,5,'#cdffff',1.8)
      if(i%2===0)sparkle(x,y,12,'#82ffde')
    }
  }else{
    if(role==='Support'){
      ctx.translate(0,-32*f)
      wings(f,.58)
    }
    if(role==='Assassin'){
      ctx.shadowColor='#b38aff';ctx.shadowBlur=6
      glow(0,0,115,'#350b6d')
      slash(-1,'#bb78ff',f,true)
    }
    scatter(role,f,e.ult?178:115)
  }
  ctx.restore()
}
// Draw from the casting hand directly to the selected enemy, without a projectile arc.
function prismBeam(e,age){
  const f=age/(e.skillBeam?.32:.19)
  if(f>=1)return
  const dx=e.target.x-e.x,dy=e.target.y-e.y
  const reach=Math.hypot(dx,dy),start=Math.min(38/aspect,reach*.4)
  const power=(e.skillBeam?1.6:1)*(1-f*f)
  ctx.save()
  ctx.translate(e.x,e.y-62)
  ctx.rotate(Math.atan2(dy,dx))
  ctx.globalAlpha=1-f*f
  ctx.lineCap='round'
  for(const [width,color] of [[21,'#49bcff55'],[12,'#69d8ff'],[9,'#ffcd1a'],[5,'#fff65b'],[2,'#fffef0']]){
    ctx.lineWidth=width*power
    ctx.strokeStyle=color
    ctx.beginPath();ctx.moveTo(start,0);ctx.lineTo(reach,0);ctx.stroke()
  }
  if(e.skillBeam&&!reducedMotion.matches){
    for(const sign of [-1,1]){
      ctx.beginPath();ctx.moveTo(start,0)
      ctx.bezierCurveTo(reach*.28,sign*56*power,reach*.58,-sign*38*power,reach,0)
      ctx.strokeStyle=sign===1?'#fffac5':'#8ff3ff';ctx.lineWidth=2*power;ctx.stroke()
    }
  }
  glow(start,0,25*power,'#ffe34a')
  sparkle(start,0,22*power,'#fffed6')
  sparkle(reach,0,29*power,'#ffffe1')
  ctx.restore()
}
function heavens(x,y,f){
  ctx.save();ctx.translate(x,y)
  const w=32+14*Math.sin(f*Math.PI)
  const g=ctx.createLinearGradient(-w,0,w,0)
  for(const [p,c] of [[0,'#77cfff00'],[.19,'#8ceaffaa'],[.38,'#ffd655'],[.5,'#fffef2'],[.62,'#ffd655'],[.81,'#8ceaffaa'],[1,'#77cfff00']])g.addColorStop(p,c)
  ctx.fillStyle=g;ctx.fillRect(-w,-y,w*2,y)
  glow(0,0,83,'#fff396')
  for(let i=0;i<9;i++){
    const k=(i*.317+f*2)%1
    sparkle(Math.sin(i*9+k*4)*w,-y*k,4+8*k,'#fffce3')
  }
  ctx.restore()
}
// Sample one timeline for the atlas, the light trails and the combat hit times.
function drawOnslaught(u,age,w,h){
  const {barrage:b,delay}=u.skillReferences.ultimate
  const progress=(age-b.start)/b.interval
  const draw=(cell,x=0,y=0)=>ctx.drawImage(u.art.ultimate,cell%4*340,Math.floor(cell/4)*256,
    340,256,x-w/2,y-h*246/256,w,h)
  let cell
  if(age<b.start)cell=age<.12?0:age<.26?1:age<.51?2:3
  else if(progress<b.count){
    const phase=progress%1,index=Math.floor(progress)
    const row=[[4,5,6,7],[8,8,9,7],[10,10,11,7]][index%3]
    cell=row[Math.min(3,Math.floor(phase*4))]
    ctx.translate(Math.sin(phase*Math.PI)*23,Math.sin(index*3)*5)
    ctx.save()
    ctx.filter='sepia(1) saturate(5) hue-rotate(265deg)'
    for(let i=1;i<=2;i++){
      ctx.globalAlpha=.38/i
      draw(row[2],-21*i,(index%2?1:-1)*9*i)
    }
    ctx.restore()
  }else{
    const left=delay-age
    cell=left>.29?12:left>.085?13:left>-.17?14:15
    if(cell===14)ctx.translate(36,0)
  }
  draw(cell)
}
function diamondRing(e,age){
  const {start,count,interval}=e.barrage
  const finish=start+count*interval
  const charge=clamp(age/.38,0,1),flare=clamp((age-finish)/(e.line.windup-finish),0,1)
  ctx.save()
  ctx.translate(e.unit.x,e.unit.y-80)
  ctx.scale(1/aspect,1)
  ctx.globalAlpha=charge*clamp((e.duration-age)/.3,0,1)
  const r=charge*(94+flare*28+Math.sin(age*7)*4)
  glow(0,0,r*1.6,'#ff83d7aa')
  if(age<start||age>finish){
    const f=clamp(age<start?age/start:(age-finish)/(e.duration-finish),0,1)
    ctx.save()
    ctx.globalAlpha*=Math.sin(Math.PI*f)*.76
    wings(f,1.34)
    ctx.scale(.8,-.72)
    wings(f,1.16)
    ctx.restore()
  }
  ctx.rotate(age*.95)
  oval(0,0,r,r,'#ffdd88',2)
  oval(0,0,r*.91,r*.91,'#fff4ed',1)
  for(let i=0;i<8;i++){
    ctx.rotate(Math.PI/4)
    if(i<2){
      const d=r*.64
      ctx.strokeStyle='#ffc6ec';ctx.lineWidth=1.5;ctx.strokeRect(-d,-d,2*d,2*d)
    }
    ctx.beginPath()
    ctx.moveTo(r-13,0);ctx.lineTo(r,-6);ctx.lineTo(r+16,0);ctx.lineTo(r,6)
    ctx.closePath();ctx.fillStyle=i%2?'#ffa3e7':'#fff4b5';ctx.fill()
    ctx.strokeStyle='#fff';ctx.stroke()
  }
  ctx.restore()
}
function onslaughtEffect(e,age){
  const {barrage:b,target,unit:h,line}=e
  const finish=b.start+b.interval*b.count
  if(age>=finish)spearTrail(e,age,line.windup-finish)
  if(age<b.start||age>finish+.22||!target.hp)return
  // A new thrust overtakes the fading trails of the previous two.
  const n=(age-b.start)/b.interval
  for(let i=Math.max(0,Math.floor(n)-2);i<=Math.min(Math.floor(n),b.count-1);i++){
    const t=n-i,reach=clamp(t*2.2,0,1),fade=clamp((2.55-t)/2,0,1)
    const offset=[0,28,-36,-15,36,-26,12,-6][i]
    const x=h.x,y=h.y-75-offset*.4
    const dx=target.x-x,dy=target.y-64+offset-y
    const length=(Math.hypot(dx,dy)+35)*reach
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx))
    ctx.globalAlpha=fade*fade
    const c=i%2?'#ffbd59':'#ff66ce'
    streak(length,0,-length,0,.066,c)
    streak(length,0,-length,0,.022,'#fff8fe')
    streak(length,0,-30,14,.08,'#fff4ad')
    streak(length,0,-30,-14,.08,'#fff4ad')
    sparkle(length,0,19*fade,'#fff4f7')
    ctx.restore()
  }
}
function spearTrail(e,age,windup=e.line.windup){
  const {x,y,dx,dy,length,halfWidth}=e.line
  const ult=!!e.barrage
  const fade=clamp((age-e.line.windup)/.55,0,1)
  if(fade===1)return
  const charge=clamp(1+(age-e.line.windup)/windup,0,1)
  const c=e.unit.color
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(Math.atan2(dy,dx))
  // Ground marker uses exactly the same rectangle as the hit test.
  ctx.globalAlpha=(1-fade)*(.2+.7*charge)
  ctx.fillStyle=rgba(c,.16)
  ctx.fillRect(0,-halfWidth,length,2*halfWidth)
  for(const sign of [-1,1])streak(0,sign*halfWidth,length,0,.003,c)
  ctx.restore()
  ctx.save()
  ctx.translate(x,y-55-(ult?12*charge:0))
  ctx.rotate(Math.atan2(dy,dx))
  ctx.globalAlpha=(1-fade)**2
  const tip=length*charge**4
  glow(tip,0,(ult?112:76)*charge,c)
  if(tip>1){
    if(ult){
      streak(tip,0,-tip,0,.084,'#ff62ae88')
      streak(tip,0,-tip,0,.052,'#ffc254')
    }
    streak(tip,0,-tip,0,.035,c)
    streak(tip,0,-tip,0,.014,'#fff6fb')
    sparkle(tip,0,(ult?82:52)*charge**2,'#fff7ce')
    for(const sign of [-1,1])streak(tip,0,-tip*.38,sign*halfWidth*.7,.023,'#ffdf96')
    if(ult&&fade>0){
      for(let i=1;i<=4;i++){
        const px=i*length/5
        sparkle(px,0,61*(1-fade),'#fff6fa')
        ctx.save();ctx.translate(px,0)
        scatter('Support',fade,144)
        for(let j=0;j<6;j++){
          ctx.rotate(Math.PI/3)
          const d=(55+19*j)*Math.sqrt(fade)
          ctx.beginPath()
          ctx.moveTo(d-8,0);ctx.lineTo(d,-5);ctx.lineTo(d+21,0);ctx.lineTo(d,5)
          ctx.closePath();ctx.fillStyle=j%2?'#ffc1e8':'#b0dfff';ctx.fill()
          ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()
        }
        ctx.restore()
      }
    }
  }
  ctx.restore()
}
// Event Horizon lands on cell 11 at the simulation's impact time.
function drawGravitySlam(u,age,w,h){
  const {delay,duration}=u.skillReferences.ultimate
  const charge=age/delay
  const cell=age<delay?Math.floor(charge*11):Math.min(15,11+Math.floor((age-delay)*5/(duration-delay)))
  const lift=clamp((charge-.34)*4,0,1)*clamp((1-charge)*6,0,1)
  ctx.translate(-lift*42,-lift*54)
  // The overhead blade needs a taller region than the idle pose in the motion sheet.
  ctx.scale(1.24,1.24)
  ctx.drawImage(u.art.ultimate,cell%4*340,Math.floor(cell/4)*256,340,256,-w/2,-h*246/256,w,h)
}
function gravityCore(r,age){
  glow(0,0,2.3*r,'#9933ff')
  ctx.rotate(-.29)
  ctx.shadowBlur=13;ctx.shadowColor='#b971ff'
  oval(0,0,r,r,'#0a0419')
  oval(0,0,r,r,'#e49cff',4)
  oval(0,0,r*.93,r*.93,'#fff7ff',1.5)
  ctx.scale(1,.24)
  for(let i=0;i<4;i++){
    const a=age*(4+i)+i*2
    steelArc(r*(1.65+i*.18),a,a+4.7,i%2?'#dc9bff':'#a579ff',r*.13)
  }
  ctx.shadowBlur=0
  oval(0,0,r*2.3,r*1.3,'#ffe3ff',2)
}
function gravityCast(e,age){
  if(age>e.duration||!e.unit.hp)return
  const {center,arc,delay}=e.gravity
  const charge=Math.min(1,age/delay),impact=clamp((age-delay)/(e.duration-delay),0,1)
  ctx.save()
  ctx.globalAlpha=1-impact*impact
  if(arc){
    ctx.translate(arc.x,arc.y-48)
    ctx.rotate(arc.angle)
    const sweep=Math.min(1,charge*.82+impact*2)
    const r=arc.radius*(.62+.38*sweep)
    steelArc(r,-arc.halfAngle,-arc.halfAngle+2*arc.halfAngle*sweep,'#a14cff',18)
    steelArc(r+3,-arc.halfAngle,-arc.halfAngle+2*arc.halfAngle*sweep,'#f7cfff',4)
  }else if(impact){
    ctx.translate(center.x,center.y)
    const r=center.radius*Math.sqrt(impact)
    oval(0,0,r,r,'#cd99ff',5*(1-impact))
    glow(0,-44,150*(1-impact),'#f4cfff99')
    for(let i=0;i<14;i++){
      const a=i*2.4
      streak(0,0,r*Math.cos(a),r*Math.sin(a),.028,i%3?'#b068ff':'#fff5ff')
    }
  }else{
    // The singularity hangs over the marked point before collapsing onto it.
    const drop=clamp((charge-.8)*5,0,1)**2
    ctx.translate(center.x,center.y-174*(1-drop))
    ctx.scale(1/aspect,1)
    const r=8+57*Math.min(1,charge*2.7)*(1-drop)
    for(let i=0;i<32;i++){
      const k=(i*.618+age*1.25)%1,a=i*2.4+k*2
      const d=r+(1-k)*(135+5*(i%11))
      const x=Math.cos(a)*d,y=Math.sin(a)*d*.66
      if(i%3)sparkle(x,y,2+4*k,'#ebccff')
      else{
        ctx.save();ctx.translate(x,y);ctx.rotate(a+age*4)
        ctx.beginPath();ctx.moveTo(-6,-2);ctx.lineTo(2,-6);ctx.lineTo(7,2);ctx.lineTo(-3,5);ctx.closePath()
        ctx.fillStyle='#2c174f';ctx.fill()
        ctx.strokeStyle='#e1bcff';ctx.lineWidth=1;ctx.stroke();ctx.restore()
      }
    }
    gravityCore(r,age)
  }
  ctx.restore()
}
function gravityCollapse(e,age){
  if(age>=.4||reducedMotion.matches)return
  const f=age/.4,r=e.radius||62
  ctx.save();ctx.translate(e.x,e.y-44);ctx.scale(1/aspect,1)
  ctx.globalAlpha=1-f
  oval(0,0,r*Math.sqrt(f),r*Math.sqrt(f),'#e6baff',4)
  gravityCore(26*(1-f)+2,age)
  ctx.restore()
}
function lightField(e,age,f){
  if(e.line)return
  if(e.area){
    const {x,y,radius:r}=e.area
    const land=clamp((age-.4)/.62,0,1)
    ctx.translate(x,y)
    // Only this rim uses arena coordinates, matching the actual impact radius.
    oval(0,0,r,r,'#ff9d1422')
    oval(0,0,r,r,'#ffda74',2)
    ctx.scale(1/aspect,1)
    ctx.translate(0,-405*Math.max(0,1-age/.4)**2)
    glow(0,-125,166,'#ffb425')
    ctx.save();ctx.translate(0,-173);wings(f,.92);ctx.restore()
    const g=ctx.createLinearGradient(-22,0,22,0)
    g.addColorStop(0,'#ffbd32');g.addColorStop(.48,'#ffffff');g.addColorStop(.5,'#ffdb70');g.addColorStop(1,'#fff7af')
    ctx.fillStyle=g;ctx.strokeStyle='#fff9ce';ctx.lineWidth=2
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-20,-54);ctx.lineTo(-16,-165)
    ctx.lineTo(-56,-186);ctx.lineTo(-6,-180);ctx.lineTo(-5,-228)
    ctx.lineTo(5,-228);ctx.lineTo(6,-180);ctx.lineTo(56,-186)
    ctx.lineTo(16,-165);ctx.lineTo(20,-54);ctx.closePath();ctx.fill();ctx.stroke()
    sparkle(0,-172,41,'#fffdf1')
    if(land)scatter('Support',land,r)
  }else{
    for(const [i,m] of e.targets.entries()){
      const drop=clamp((age-.15-i*.06)/.25,0,1)
      if(drop)heavens(m.x,m.y*drop,f)
    }
  }
}
function drawSiren(u,f,w,h){
  const still=reducedMotion.matches
  const cell=still?8:Math.min(15,Math.floor(f*16))
  ctx.drawImage(u.art.ultimate,cell%4*340,Math.floor(cell/4)*256,340,256,-w/2,-h*246/256,w,h)
  if(still)return
  for(let i=0;i<3;i++){
    const phase=(f*2+i/3)%1
    const x=w*(.16+.19*phase),y=-h*(.64+.45*phase)+Math.sin(phase*7)*7
    ctx.globalAlpha=Math.sin(phase*Math.PI)
    glow(x,y,20,'#36cfff')
    oval(x,y,5,3.5,'#fff6ad')
    ctx.fillStyle='#fff6ad'
    ctx.fillRect(x+3,y-16,2.5,16)
    ctx.fillRect(x+3,y-16,8,4)
  }
}
function blessingFish(u,t){
  const phase=reducedMotion.matches?.5:t*3
  for(const dir of [-1,1]){
    ctx.save()
    ctx.translate(u.x+dir*59*Math.cos(phase),u.y-30+dir*22*Math.sin(phase))
    ctx.scale((Math.sin(phase)>0?-dir:dir)/aspect,1)
    const color=dir===1?'#83fffd':'#ffea92'
    glow(0,0,19,color)
    oval(0,0,9,4.5,color)
    ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(-14,-6);ctx.lineTo(-14,6);ctx.fill()
    oval(5,-1,1,1,'#187599')
    ctx.restore()
  }
}
function drawHymn(e,age){
  const u=e.unit,ability=u.skillReferences.ultimate
  if(!u.hp||age<0)return
  const still=reducedMotion.matches
  const front=waveFront(age,ability)
  const fade=clamp((e.duration+.4-age)/.4,0,1)
  ctx.save()
  ctx.globalAlpha=fade
  if(!still){
    ctx.fillStyle=rgba('#041d54',.44*Math.min(1,age*3))
    ctx.fillRect(0,0,1200,580)
    glow(u.x,u.y-82,175,'#0d99da')
    for(let i=0;i<3;i++){
      const f=(age*1.3+i/3)%1
      oval(u.x,u.y,42+86*f,11+21*f,rgba('#93fff9',1-f),3)
    }
  }
  if(front>0){
    const wash=ctx.createLinearGradient(0,204,0,570)
    wash.addColorStop(0,'#088ecc00');wash.addColorStop(.65,'#20bce860');wash.addColorStop(1,'#46ffff00')
    ctx.fillStyle=wash
    // Feather the wash into the foam instead of leaving a vertical seam.
    const span=Math.min(180,front)
    for(let i=0;i<12;i++){
      ctx.globalAlpha=fade*(1-i/12)
      ctx.fillRect(front-span+i*span/12,204,span/12+1,366)
    }
    ctx.globalAlpha=fade
    ctx.fillRect(0,204,front-span,366)
    if(!still&&u.art.wave.naturalWidth){
      // The leading edge follows the same clock as the collision front.
      const x=front+Math.max(0,age-e.duration)*1200
      ctx.drawImage(u.art.wave,x-606,130+7*Math.sin(15*age),660,486)
      for(let i=0;i<30;i++){
        const p=(age*1.8+i*.618)%1
        const y=490-((i*89)%230)-100*p
        oval(x-((i*167)%530),y,2+i%5,2+i%5,rgba('#bdffff',1-p),1.8)
      }
    }
  }
  ctx.restore()
}
function ultimateField(e,age,game){
  const h=e.unit,c=h.color,{tier,shade}=abilityStyle(e)
  const f=age/(e.barrage||e.gravity?e.duration:[0,.55,.82,1.13,1.13][tier])
  if(f>=1||reducedMotion.matches||(e.barrage||e.gravity)&&!h.hp)return
  const pulse=Math.sin(f*Math.PI)
  ctx.save()
  ctx.fillStyle=rgba('#080e32',pulse*shade)
  ctx.fillRect(0,0,1200,580)
  ctx.globalAlpha=Math.min(1,pulse*1.8)
  if(h.skillReferences.ultimate.flurry){
    if(e.target.hp&&h.hp){
      ctx.translate(e.target.x,e.target.y-32)
      ctx.scale(1/aspect,.42)
      for(const a of [0,Math.PI])steelArc(96,a+f*12,a+f*12+2.2,c,5)
    }
  }else if(e.area&&!e.gravity&&h.element!=='Light'){
    const {x,y,radius}=e.area
    const {hits,interval=0}=h.skillReferences.ultimate
    const anchor=h.role==='Tank'
    const color=anchor?'#89edff':'#ffb342'
    oval(x,y,radius,radius*.52,rgba(color,.12))
    oval(x,y,radius,radius*.52,color,2)
    for(let i=0;i<hits;i++){
      const dt=age-.4-i*interval
      const dx=hits===1?0:Math.sin(i*4)*radius*.52
      const dy=hits===1?0:Math.cos(i*4)*radius*.23
      if(dt<0&&h.heroDefinitionId==='scarlett'){
        if(age>=.23)flintlock(h,e.x,e.y,x,y-30,(age-.23)/.17,true)
      }else if(dt<0&&dt>-.3&&!anchor){
        const bx=x+dx+dt*500,by=y+dy+dt*940
        glow(bx,by,34,'#ff792b')
        oval(bx,by,11,11,'#272139')
        oval(bx-3,by-4,4,3,'#ffe7ac')
      }else if(dt>=0&&dt<.36){
        const p=dt/.36
        glow(x+dx,y+dy,85+p*50,rgba(color,1-p))
        oval(x+dx,y+dy,radius*p,radius*p*.5,rgba(color,1-p),7-5*p)
        if(!anchor)sparkle(x+dx,y+dy,50*(1-p),'#fff3cc')
      }
    }
  }else if(e.gravity){
    const {x,y,radius}=e.gravity.center
    oval(x,y,radius,radius,'#5520bb42')
    oval(x,y,radius,radius,'#c68aff',2)
    sigil(x,y,radius,'#b67cff',age*2)
  }else if(e.barrage){
    diamondRing(e,age)
  }else if(h.element==='Light'){
    lightField(e,age,f)
  }else if(h.role==='Tank'||h.role==='Support'){
    for(const a of h.skillReferences.ultimate.scope==='self'?[h]:living(game.allies)){
      const r=45+pulse*(tier*13)
      if(tier===1)oval(a.x,a.y,r,r*.28,c,2)
      else{
        sigil(a.x,a.y,r,c,f*2)
        glow(a.x,a.y-53,r,rgba(c,pulse*.5))
      }
      if(tier===3){
        ctx.save();ctx.translate(a.x,a.y-74-16*pulse);ctx.scale(1/aspect,1)
        if(h.role==='Tank'){ctx.translate(46,0);ward(f)}
        else{wings(f,.68);scatter('Support',f,115)}
        ctx.restore()
      }
    }
  }else if(tier<3&&h.skillReferences.ultimate.scope==='single'&&e.target){
    const {x,y}=e.target
    const r=58-25*pulse
    oval(x,y-60,r,r,c,2)
    for(const sign of [-1,1])streak(x+sign*(r+12),y-60,-sign*18,0,.12,'#fff5b4')
  }else if(tier===3){
    const foes=living(game.foes)
    if(h.role==='Mage'){
      // Eclipse above the enemy line, followed by individual columns of light.
      const center=foes.length?foes.reduce((sum,m)=>sum+m.x,0)/foes.length:900
      const x=clamp(center,935,1050),y=119,r=22+50*pulse
      ctx.save();ctx.translate(x,y)
      glow(0,0,r*2.2,'#a570ef')
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8+f*.48
        const dx=Math.cos(a),dy=Math.sin(a)
        streak(dx*r,dy*r,dx*r*.68,dy*r*.68,.065,'#e0acff9a')
        sparkle(dx*(r+14),dy*(r+14),i%2?4:10,'#fff2ca')
      }
      oval(0,0,r,r,'#fff2d6')
      const moon=ctx.createRadialGradient(-r*.36,-r*.42,0,0,0,r)
      moon.addColorStop(0,'#100f2c');moon.addColorStop(.87,'#37235f');moon.addColorStop(1,'#9752d5')
      oval(-r*.075,-r*.09,r*.94,r*.94,moon)
      ctx.rotate(-.34)
      oval(0,0,r*1.52,r*.24,'#efaaff',2)
      sparkle(r*1.52*Math.cos(f*7),r*.24*Math.sin(f*7),15,'#fffbce')
      ctx.restore()
      for(const [i,m] of e.targets.entries()){
        const drop=clamp((age-.1-i*.06)/.3,0,1)
        comet(x+(m.x-x)*drop,119+(m.y-172)*drop,Math.atan2(x-m.x,m.y-172),165,'#c372ff')
      }
    }else if(h.role==='Archer'){
      for(const [i,m] of e.targets.entries()){
        for(let j=-1;j<=1;j++){
          const flight=clamp(Math.hypot(e.x-m.x,e.y-m.y)/1120,.14,.62)
          const k=clamp((age-.06*i-.04*Math.abs(j))/(.4+flight),0,1)
          if(k<=0||k>=1)continue
          ctx.save();ctx.translate(m.x-166*(1-k)+j*31,(m.y-42)*k)
          ctx.rotate(-.42)
          comet(0,-20,0,180,'#4dffad')
          ctx.fillStyle='#e1ffb8'
          ctx.fill(groveArrow)
          ctx.restore()
        }
      }
    }else{
      const target=e.target
      if(target){
        ctx.translate(target.x,target.y-60)
        ctx.scale(1/aspect,1)
        if(h.role==='Warrior'){
          for(let i=0;i<10;i++){
            const a=i*.628+f*6
            ctx.save();ctx.rotate(a)
            firePlume(0,105,45,125,f*14+i)
            ctx.restore()
          }
        }else scatter('Assassin',Math.abs(1-2*f),225)
      }
    }
  }
  ctx.restore()
}
