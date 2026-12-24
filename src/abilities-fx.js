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
  if(mobileFX){
    // The four points overlap at the centre. Keep the four separate fills.
    const point=mobileFX.point??=new Path2D('M0 -1 L.18 0 L-.18 0')
    ctx.scale(r,r)
    ctx.fillStyle=color
    for(let i=0;i<4;i++){
      ctx.fill(point)
      ctx.rotate(Math.PI/2)
    }
    ctx.restore()
    return
  }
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
function firePlume(x,y,w,h,phase,light=false,atOrigin=false){
  const bend=Math.sin(phase)*.36
  if(!atOrigin){ctx.save();ctx.translate(x,y)}
  ctx.scale(w,h)
  const key=light?'lightPlume':'firePlume'
  let g=mobileFX?.[key]
  if(!g){
    g=ctx.createLinearGradient(0,0,0,-1)
    g.addColorStop(0,'#fffbd6');g.addColorStop(.36,light?'#ffd341':'#ff9225')
    g.addColorStop(1,light?'#ffb22500':'#ff250038')
    if(mobileFX)mobileFX[key]=g
  }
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
  if(!atOrigin)ctx.restore()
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
  // Share the same filter across the three ghosts, never the solid pose.
  if(mobileFX){
    ctx.save()
    ctx.filter='sepia(1) saturate(5) hue-rotate(320deg)'
  }
  for(let i=3;i>=0;i--){
    if(mobileFX&&!i)ctx.restore()
    const t=age-i*.032
    if(t<0)continue
    const {x,y,dir,cell}=cutPose(u,t)
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(dir/aspect,1)
    ctx.globalAlpha=i?(4-i)*.10:1
    if(i&&!mobileFX)ctx.filter='sepia(1) saturate(5) hue-rotate(320deg)'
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
// All seven flames keep their individual phase, width and root position.
function plumeRoots(e){
  const cache=mobileFX.roots??=new WeakMap()
  let roots=cache.get(e)
  if(!roots){
    roots=[]
    for(let i=-3;i<=3;i++){
      const phase=i*7.7+e.x*.07,c=Math.cos(phase)
      roots.push({phase,width:33+12*c,y:38+11*c,height:(e.ult?172:87)*(1-.13*Math.abs(i))})
    }
    cache.set(e,roots)
  }
  return roots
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
      const roots=mobileFX&&plumeRoots(e)
      for(let i=-3;i<=3;i++){
        const root=roots?.[i+3]
        const phase=root?.phase??(i*7.7+e.x*.07)
        const height=(root?.height??(e.ult?172:87)*(1-.13*Math.abs(i)))*(1+.32*Math.sin(f*13+phase))
        ctx.save()
        ctx.translate(i*15,(root?.y??38+11*Math.cos(phase))-42*f)
        ctx.rotate(.13*i+.26*Math.sin(phase+f*5))
        firePlume(0,0,root?.width??33+12*Math.cos(phase),height,phase+f*15,false,!!root)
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
  const dx=(e.target.x-e.x)*aspect,dy=e.target.y-e.y
  const reach=Math.hypot(dx,dy),start=Math.min(38,reach*.4)
  const power=(e.skillBeam?1.6:1)*(1-f*f)
  ctx.save()
  effectOrigin(e.x,e.y-62)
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
  ctx.save();effectOrigin(x,y)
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
// Atlas coordinates relative to the feet, shared by the glow and the incoming gems.
const onslaughtAnchors={
  0:[6,-198,94,-161],1:[-7,-201,98,-205],2:[-18,-207,85,-225],
  12:[-18,-211,93,-219],13:[44,-168,117,-82]
}
const drawBack=.29,releaseLead=.085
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
    ctx.translate(Math.sin(phase*Math.PI)*23-36,Math.sin(index*3)*5)
    ctx.save()
    for(let i=1;i<=2;i++){
      ctx.filter=i===1?'sepia(1) saturate(5) hue-rotate(275deg)':'sepia(1) saturate(4)'
      ctx.globalAlpha=.42/i
      draw(row[2],-24*i,(index%2?1:-1)*10*i)
    }
    ctx.restore()
  }else{
    const left=delay-age
    cell=left>drawBack?12:left>releaseLead?13:left>-.17?14:15
    if(cell===14)ctx.translate(16,-16)
  }
  draw(cell)
  if(onslaughtAnchors[cell]){
    const [cx,cy,sx,sy]=onslaughtAnchors[cell]
    ctx.scale(h/256,h/256)
    const power=cell===13?clamp((drawBack+age-delay)/(drawBack-releaseLead),0,1):0
    glow(cx,cy,30,'#fff3ae')
    sparkle(cx,cy,16,'#fffdf4')
    glow(sx,sy,33+power*43,'#ff98d5')
    sparkle(sx,sy,22+power*34,'#fffcdf')
  }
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
  for(let i=0;i<2;i++){
    ctx.rotate(Math.PI/4)
    const d=r*.64
    ctx.strokeStyle='#ffc6ec';ctx.lineWidth=1.5;ctx.strokeRect(-d,-d,2*d,2*d)
  }
  ctx.restore()
}
const prismShape=new Path2D('M0 -1 L.62 0 L0 1 L-.62 0 Z')
function prism(x,y,r,angle,color){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r)
  ctx.fillStyle=color;ctx.fill(prismShape)
  ctx.strokeStyle='#fffbe2';ctx.lineWidth=.13;ctx.stroke(prismShape)
  ctx.fillStyle='#fff9'
  ctx.beginPath();ctx.moveTo(0,-1);ctx.lineTo(-.62,0);ctx.lineTo(.22,.15);ctx.fill()
  ctx.restore()
}
function onslaughtFeathers(e,age){
  ctx.save()
  ctx.translate(e.unit.x,e.unit.y-112);ctx.scale(e.dir/aspect,1)
  for(let i=0;i<12;i++){
    const t=age-(i<6?0:e.line.windup-.24)-i%6*.056
    if(t<0||t>1.25)continue
    const side=i%2?1:-1
    ctx.save()
    ctx.globalAlpha=Math.min(1,t*8)*(1-t/1.25)
    ctx.translate(side*(58+18*(i%3)+65*t)+12*Math.sin(7*t+i),-45+117*t-24*Math.sin(4*t+i))
    ctx.rotate(.8*Math.sin(5*t+i)+i);ctx.scale(.38,.38)
    ctx.fillStyle='#fff9fa';ctx.fill(plumage)
    ctx.strokeStyle='#e9c1ff';ctx.lineWidth=2;ctx.stroke(plumage)
    ctx.restore()
  }
  ctx.restore()
}
function diamondLock(e,age){
  const {unit:h,target,barrage:b,line}=e
  const lock=clamp((age-.14)/.32,0,1)
  if(!lock||!target.hp||age>=line.windup)return
  const n=(age-b.start)/b.interval
  const radius=heightOf(target)*.39
  ctx.save()
  ctx.translate(target.x,target.y-heightOf(target)*.45);ctx.scale(1/aspect,1)
  ctx.globalAlpha=lock
  const r=radius*(1+.5*(1-lock))
  ctx.save()
  ctx.rotate((1-lock)*Math.PI/2)
  ctx.lineJoin='round'
  ctx.rotate(Math.PI/4)
  const d=r/Math.SQRT2
  const outline=new Path2D()
  outline.rect(-d,-d,2*d,2*d)
  ctx.strokeStyle='#722c5799';ctx.lineWidth=5;ctx.stroke(outline)
  ctx.strokeStyle='#ffda63';ctx.lineWidth=2.7;ctx.stroke(outline)
  ctx.scale(.89,.89)
  ctx.strokeStyle='#fff9e3';ctx.lineWidth=1.2;ctx.stroke(outline)
  ctx.restore()
  // Contact occurs halfway through each thrust. Gather all eight gems
  // at the pulled-back spear tip just before the flying lunge.
  const f=age/e.duration,k=heightOf(h)/256
  const [,,sx,sy]=onslaughtAnchors[13]
  const tipX=(h.x-target.x+e.dir*18*Math.sin(Math.PI*f)**2)*aspect+e.dir*sx*k
  const tipY=h.y-ultimateLift(h,f)+sy*k-target.y+heightOf(target)*.45
  const gather=clamp((drawBack+age-line.windup)/(drawBack-releaseLead),0,1)
  if(gather===1){ctx.restore();return}
  for(let i=0;i<b.count;i++){
    const life=n-i-.5
    if(life<0)break
    const angle=i*Math.PI*2/b.count-Math.PI/2
    const dist=r+7+12*clamp(1-life*2,0,1)
    const x=Math.cos(angle)*dist,y=Math.sin(angle)*dist
    const p=gather*gather,px=x+(tipX-x)*p,py=y+(tipY-y)*p
    if(p>0)streak(px,py,(x-px)*.36,(y-py)*.36,.04,'#fff1b8')
    glow(px,py,19,'#ffb737')
    prism(px,py,(11+5*clamp(1-life,0,1))*(1-p),angle+Math.PI/2,i%2?'#ff78c2':'#ffb327')
  }
  ctx.restore()
}
function diamondBreak(hit,age){
  const f=clamp(age/.54,0,1)
  if(f>=1)return
  ctx.save()
  ctx.translate(hit.x,hit.y-heightOf(hit.unit)*.45);ctx.scale(1/aspect,1)
  ctx.globalAlpha=(1-f)**2
  glow(0,0,172,'#fffbde')
  sparkle(0,0,124*(1-f),'#fff')
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,dist=42+Math.sqrt(f)*(80+i%3*39)
    const x=Math.cos(angle)*dist,y=Math.sin(angle)*dist
    streak(x,y,-x*.44,-y*.44,.025,'#fff5bb')
    prism(x,y,8+i%4*3,angle+4*f,i%2?'#ffaacf':'#ffc247')
  }
  ctx.restore()
}
function onslaughtEffect(e,age,events){
  const {barrage:b,target,unit:h,line}=e
  const finish=b.start+b.interval*b.count
  onslaughtFeathers(e,age)
  diamondLock(e,age)
  if(age>=finish)spearTrail(e,age,line.windup-finish)
  if(age>=line.windup){
    // A KO or a dodge out of the locked line must not produce a false impact.
    const hit=events.findLast(v=>v.finishingThrust&&v.source===h&&v.unit===target&&v.at>=e.at)
    if(hit)diamondBreak(hit,age-(hit.at-e.at))
  }
  if(age<b.start||age>finish+.22||!target.hp)return
  // A new thrust overtakes the fading trails of the previous two.
  const n=(age-b.start)/b.interval
  for(let i=Math.max(0,Math.floor(n)-2);i<=Math.min(Math.floor(n),b.count-1);i++){
    const t=n-i,reach=clamp(t*2.2,0,1),fade=clamp((2.55-t)/2,0,1)
    const offset=[0,28,-36,-15,36,-26,12,-6][i]
    const x=h.x+e.dir*46/aspect,y=h.y-ultimateLift(h,age/e.duration)-48
    const dx=(target.x-x)*aspect,dy=target.y-64+offset-y
    const length=(Math.hypot(dx,dy)+35)*reach
    ctx.save();effectOrigin(x,y);ctx.rotate(Math.atan2(dy,dx))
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
const celestialBlade=new Path2D('M0 0 L-176 -44 L-149 -13 L-224 -20 L-189 0 L-224 20 L-149 13 L-176 44 Z')
function celestialSpear(time,length){
  // The light projection reaches the end of the original line on impact.
  if(time<=-releaseLead)return
  const reach=clamp(1+time/releaseLead,0,1),tip=80+(length-80)*reach
  ctx.save()
  ctx.globalAlpha*=reach
  const beam=ctx.createLinearGradient(0,-36,0,36)
  for(const [p,c] of [[0,'#ff69ac00'],[.28,'#ff65bb99'],[.46,'#ffcb48'],[.5,'#fff'],[.54,'#ffcb48'],[.72,'#ff65bb99'],[1,'#ff69ac00']])beam.addColorStop(p,c)
  ctx.beginPath()
  ctx.moveTo(80,0);ctx.lineTo(80+165*reach,-36);ctx.lineTo(tip,-36)
  ctx.lineTo(tip,36);ctx.lineTo(80+165*reach,36);ctx.closePath()
  ctx.fillStyle=beam;ctx.fill()
  ctx.translate(tip,0);ctx.scale(reach,reach)
  ctx.shadowColor='#ff5b9a';ctx.shadowBlur=16
  ctx.fillStyle='#ff95d0';ctx.fill(celestialBlade)
  ctx.strokeStyle='#ffdd6a';ctx.lineWidth=5;ctx.stroke(celestialBlade)
  ctx.shadowBlur=0
  for(const side of [-1,1]){
    streak(-166,side*32,166,-side*32,.048,'#fff9d4')
    streak(-131,side*19,-148,side*38,.03,'#fff19d')
  }
  streak(-152,0,152,0,.14,'#fff')
  prism(-169,0,26,Math.PI/2,'#7edfff')
  sparkle(0,0,64,'#fffadd')
  ctx.restore()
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
  if(ult)celestialSpear(age-e.line.windup,length)
  else if(tip>1){
    glow(tip,0,76*charge,c)
    streak(tip,0,-tip,0,.035,c)
    streak(tip,0,-tip,0,.014,'#fff6fb')
    sparkle(tip,0,52*charge**2,'#fff7ce')
    for(const sign of [-1,1])streak(tip,0,-tip*.38,sign*halfWidth*.7,.023,'#ffdf96')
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
    effectOrigin(center.x,center.y)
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
    effectOrigin(x,y)
    oval(0,0,r,r,'#ff9d1422')
    oval(0,0,r,r,'#ffda74',2)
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
// Twelve stages of the breaker. Blend adjacent drawings while the current
// and spray move continuously on the simulation clock.
function hymnBreaker(image,phase,x,y,width,height,opacity){
  const w=image.naturalWidth/4,h=image.naturalHeight/3
  const frame=Math.min(11,phase),first=Math.floor(frame)
  ctx.save()
  for(let i=first;i<=Math.min(first+1,11);i++){
    const weight=1-Math.abs(frame-i)
    if(!weight)continue
    ctx.globalAlpha=opacity*weight
    ctx.drawImage(image,i%4*w,Math.floor(i/4)*h,w,h,x-width,y-height,width,height)
  }
  ctx.restore()
}
function rollingTide(e,age,front,fade){
  const wave=e.unit.art.wave,start=e.hymn.start
  const rise=clamp((age-start+.68)/.68,0,1)
  if(!rise||!wave.naturalWidth)return
  const travel=front/e.hymn.range,collapse=clamp((age-e.duration)/.4,0,1)
  const phase=rise*3+5*Math.max(0,age-start)+collapse
  // Let the swell lead in, then merge continuously with the collision front.
  const x=front+105*rise**2*(1-travel)**6
  const base=562+24*(1-rise)+36*collapse**2
  hymnBreaker(wave,Math.max(0,phase-1.75),x*.84,base-36,790,395,.57*fade*rise)
  hymnBreaker(wave,phase,x+18,base,686,454,fade*rise)
  ctx.save()
  ctx.globalAlpha=fade*rise
  // Foam drifts along the wake at a different speed from the moving crest.
  for(let i=0;i<32;i++){
    const p=(age*1.35+i*.618)%1
    const px=x-((i*107+age*330)%740),py=base-28-i%6*16+7*Math.sin(i+age*10)
    // Before camera shake, the entire foam stroke and bubble are left of the arena.
    if(mobileFX&&px < -10)continue
    ctx.strokeStyle=rgba('#c6ffff',.7*Math.sin(Math.PI*p))
    ctx.lineWidth=1+i%3
    ctx.beginPath()
    ctx.moveTo(px,py);ctx.quadraticCurveTo(px-32,py-13*p,px-85,py+4);ctx.stroke()
    oval(px,py-p*125,2+i%5,2+i%5,ctx.strokeStyle,1.7)
  }
  ctx.restore()
}
function tideSplash(u,t){
  const f=clamp((t-u.surge.at)/.3,0,1)
  ctx.save()
  ctx.translate(u.x,u.y);ctx.scale(1/aspect,1)
  ctx.globalAlpha=1-f*f
  for(let i=0;i<14;i++){
    const speed=96*Math.sin(i*2.4)-24,up=100+(i*67)%330
    const dx=speed*(f+.17),dy=-9-up*f+355*f*f
    if(dy>0)continue
    if(f<.42)streak(dx,dy,-speed*.14,-dy*.72,.13,'#84f8ff')
    oval(dx,dy,2+i%3,3+i%4,'#efffff')
  }
  ctx.restore()
}
function hymnRipple(e,age){
  const f=age/.78
  if(f<0||f>=1)return
  ctx.save()
  ctx.translate(e.x,e.y);ctx.scale(1/aspect,1)
  ctx.globalAlpha=1-f
  oval(0,0,36+50*f,10+14*f,'#60fff6',4)
  oval(0,0,29+50*f,8+14*f,'#fffacb',1.5)
  for(let i=0;i<9;i++){
    const x=Math.cos(i*2.4+f)*54,y=-f*(86+i%4*23)
    sparkle(x,y,6+i%3,i%3?'#cbffff':'#fff2ad')
  }
  ctx.restore()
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
    shadeArena()
    arenaGlow(u.x,u.y-82,175,'#0d99da')
    for(let i=0;i<3;i++){
      const f=(age*1.3+i/3)%1
      oval(u.x,u.y,42+86*f,11+21*f,rgba('#93fff9',1-f),3)
    }
    rollingTide(e,age,front,fade)
  }
  if(front>0){
    let wash=mobileFX?.wash
    if(!wash){
      wash=ctx.createLinearGradient(0,204,0,570)
      wash.addColorStop(0,'#088ecc00');wash.addColorStop(.65,'#20bce860');wash.addColorStop(1,'#46ffff00')
      if(mobileFX)mobileFX.wash=wash
    }
    ctx.fillStyle=wash
    // Feather the wash into the foam instead of leaving a vertical seam.
    const span=Math.min(180,front)
    for(let i=0;i<12;i++){
      ctx.globalAlpha=fade*(1-i/12)
      ctx.fillRect(front-span+i*span/12,204,span/12+1,366)
    }
    ctx.globalAlpha=fade
    ctx.fillRect(0,204,front-span,366)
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
  shadeArena()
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
        ctx.save();effectOrigin(bx,by)
        glow(0,0,34,'#ff792b')
        oval(0,0,11,11,'#272139')
        oval(-3,-4,4,3,'#ffe7ac')
        ctx.restore()
      }else if(dt>=0&&dt<.36){
        const p=dt/.36
        arenaGlow(x+dx,y+dy,85+p*50,rgba(color,1-p))
        oval(x+dx,y+dy,radius*p,radius*p*.5,rgba(color,1-p),7-5*p)
        if(!anchor)sparkle(x+dx,y+dy,50*(1-p),'#fff3cc')
      }
    }
  }else if(e.gravity){
    const {x,y,radius}=e.gravity.center
    effectOrigin(x,y)
    oval(0,0,radius,radius,'#5520bb42')
    oval(0,0,radius,radius,'#c68aff',2)
    sigil(0,0,radius,'#b67cff',age*2)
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
        arenaGlow(a.x,a.y-53,r,rgba(c,pulse*.5))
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
    effectOrigin(x,y-60)
    oval(0,0,r,r,c,2)
    for(const sign of [-1,1])streak(sign*(r+12),0,-sign*18,0,.12,'#fff5b4')
  }else if(tier===3){
    const foes=living(game.foes)
    if(h.role==='Mage'){
      // Eclipse above the enemy line, followed by individual columns of light.
      const center=foes.length?foes.reduce((sum,m)=>sum+m.x,0)/foes.length:900
      const x=clamp(center,935,1050),y=119,r=22+50*pulse
      ctx.save();effectOrigin(x,y)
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
        ctx.save();effectOrigin(x+(m.x-x)*drop,119+(m.y-172)*drop)
        comet(0,0,Math.atan2((x-m.x)*aspect,m.y-172),165,'#c372ff')
        ctx.restore()
      }
    }else if(h.role==='Archer'){
      for(const [i,m] of e.targets.entries()){
        for(let j=-1;j<=1;j++){
          const flight=clamp(Math.hypot(e.x-m.x,e.y-m.y)/1120,.14,.62)
          const k=clamp((age-.06*i-.04*Math.abs(j))/(.4+flight),0,1)
          if(k<=0||k>=1)continue
          ctx.save();effectOrigin(m.x-166*(1-k)+j*31,(m.y-42)*k)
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
