'use strict'
// Gameplay owns time, facing, targets and impacts. Rendering only samples it.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const images=new Map()
function battleImage(path){
  if(!images.has(path)){
    const image=new Image()
    image.src=path
    images.set(path,image)
  }
  return images.get(path)
}
const atlas=battleImage('assets/atlas.webp'),enemies=battleImage('assets/monsters.webp')
function loadHeroArt(refs){
  return {motion:battleImage(refs.battle.motion),actions:battleImage(refs.battle.actions),portrait:battleImage(refs.card)}
}
let ctx,aspect=1
const rgba=(hex,a)=>hex+Math.round(255*clamp(a,0,1)).toString(16).padStart(2,'0')
function oval(x,y,w,h,color,stroke=0){
  ctx.beginPath()
  ctx.ellipse(x,y,w,h,0,0,Math.PI*2)
  if(stroke){ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.stroke()}
  else{ctx.fillStyle=color;ctx.fill()}
}
function glow(x,y,r,c){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,c);g.addColorStop(1,rgba(c.slice(0,7),0))
  oval(x,y,r,r,g)
}
function label(text,x,y,color,size=18){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(Math.min(1.45,1/aspect),Math.min(1.45*aspect,1))
  ctx.font='bold '+size+'px Georgia'
  ctx.textAlign='center';ctx.lineJoin='round'
  ctx.lineWidth=4;ctx.strokeStyle='#081329'
  ctx.strokeText(text,0,0);ctx.fillStyle=color;ctx.fillText(text,0,0)
  ctx.restore()
}
function streak(x,y,dx,dy,width,color){
  ctx.beginPath();ctx.moveTo(x+dx,y+dy)
  ctx.lineTo(x-width*dy,y+width*dx)
  ctx.lineTo(x+width*dy,y-width*dx)
  ctx.fillStyle=color;ctx.fill()
}
function sigil(x,y,r,color,t){
  ctx.save();ctx.translate(x,y);ctx.scale(1,.33);ctx.rotate(t)
  oval(0,0,r,r,rgba(color,.2))
  oval(0,0,r,r,color,4)
  oval(0,0,r*.82,r*.82,'#fff9cd',2)
  ctx.strokeStyle=color;ctx.lineWidth=2
  for(let k=0;k<3;k++){
    ctx.rotate(Math.PI/6)
    ctx.strokeRect(-r*.6,-r*.6,r*1.2,r*1.2)
  }
  ctx.restore()
}
function drawGround(u,t){
  if(!u.hp)return
  oval(u.x,u.y,48,10,'#2e1a3366')
  if(u.buff>t||u.originStar>=2&&(u.taunt>t||u.action==='ultimate'&&u.until>t))
    sigil(u.x,u.y,72+5*Math.sin(6*t),u.taunt>t?'#36ceff':u.color,t)
  if(u.cast&&u.enemy){
    const f=clamp((t-u.since)/(u.cast.release-u.since),0,1)
    const v=u.cast.v
    ctx.save()
    ctx.lineWidth=u.cast.heavy?4:2
    ctx.strokeStyle='#ec3629a8'
    ctx.setLineDash([9,8]);ctx.lineDashOffset=-t*60
    ctx.beginPath();ctx.moveTo(u.x,u.y);ctx.lineTo(v.x,v.y);ctx.stroke()
    ctx.setLineDash([])
    oval(v.x,v.y,58,16,'#ff51233a')
    oval(v.x,v.y,58,16,'#fa4832',2)
    oval(v.x,v.y,86-28*f,26-10*f,'#ffebbf',2)
    ctx.restore()
  }
}
function heightOf(u){
  const base=u.enemy?[116,144,142,142,172,204][u.sprite]:140
  return base*Math.min(1,aspect*1.2)
}
function slash(dir,color,f,large){
  const r=large?111:82
  ctx.save();ctx.scale(dir,1)
  ctx.rotate(-.9+f*1.8)
  ctx.shadowBlur=16;ctx.shadowColor=color
  for(const [offset,fill] of [[18,color],[9,'#fffde3']]){
    ctx.beginPath()
    ctx.moveTo(-.32*r,-r)
    ctx.bezierCurveTo(1.52*r,-r,1.68*r,.42*r,.24*r,r)
    ctx.bezierCurveTo(1.5*r-2*offset,.3*r,1.36*r-offset,-.86*r,-.32*r,-r)
    ctx.fillStyle=fill;ctx.fill()
  }
  ctx.restore()
}
// Match the contact drawing to the exact simulation instant at which a
// weapon hits or a projectile leaves the bow. Run phase follows distance.
function keyframe(u,a,f,moving){
  if(moving)return [2*u.spriteIndex,Math.floor(u.walk/17)%6]
  const row=2*u.spriteIndex+1
  const contact=u.assetReferences.battle.contact??(u.role==='Archer'?4:u.role==='Assassin'?2:3)
  if(a==='wind')return [row,Math.min(contact-1,Math.floor(f*contact))]
  if(a==='attack')return [row,Math.min(5,contact+Math.floor(f*(6-contact)))]
  if(a==='skill'||a==='ultimate'){
    const release=a==='ultimate'?.54:u.role==='Tank'?.48:.34
    const progress=f<release?f/release*contact:contact+(f-release)/(1-release)*(6-contact)
    return [row,Math.min(5,Math.floor(progress))]
  }
  return [row,0]
}
function drawUnit(u,t){
  const enemy=u.enemy,h=heightOf(u),w=h*340/256
  const a=u.until>t?u.action:'idle'
  const f=clamp((t-u.since)/(u.until-u.since)||0,0,1)
  const dead=!u.hp,hit=u.hit>t,parry=u.parried>t
  if(dead&&a!=='defeat')return
  const moving=Math.hypot(u.vx,u.vy)>52&&!dead&&!hit&&a==='idle'
  const running=enemy?Math.abs(Math.sin(u.walk/24)):.5+.5*Math.cos(u.walk*Math.PI*2/51)
  const wind=a==='wind',attacking=a==='attack'
  const casting=a==='ultimate'||a==='skill'
  const peak=attacking?(1-f)**2:0
  const lift=moving?running*(enemy?11:5):a==='ultimate'&&!reducedMotion.matches?Math.sin(Math.PI*f)*8*u.originStar:0
  const lunge=wind?(-7*Math.sin(f*Math.PI)+16*f**5):attacking?16*peak:casting?18*Math.sin(f*Math.PI)**2:0
  const dash=u.ranged?0:lunge
  const dir=u.face
  const {motion,actions}=u.art||{}
  const prepare=casting&&!u.original&&f<(a==='ultimate'?.32:.19)
  const frame=enemy?(dead||hit?3:wind?1:attacking?2:moving&&running>.23?0:-1)
    :dead?(f<.16?2:3):parry?1:hit?2:prepare?0:-1
  const extra=enemy&&u.id>=6
  const image=extra?battleImage(u.id<11?'assets/winter.webp':'assets/cinder.webp'):frame>=0?(enemy?enemies:actions):(enemy||u.original?atlas:actions)
  const stride=image===actions?288:256
  const row=extra?(dead||hit?3:attacking?2:wind||moving&&running>.23?1:0):frame>=0?frame:enemy?3:!u.original?1:moving&&running>.24?1:attacking||casting?2:0
  ctx.save()
  ctx.translate(u.x+dir*dash,u.y-lift)
  ctx.scale((enemy?-dir:dir)/aspect,1)
  if(dead){
    ctx.globalAlpha=1-f
    if(enemy)ctx.rotate(f*1.42)
  }else if(!reducedMotion.matches){
    ctx.rotate((enemy?-1:1)*(hit?-.1:wind?-.035*Math.sin(Math.PI*f):peak*.055))
    if(a==='idle'&&!moving)ctx.translate(0,-1.6*(1+Math.sin(t*4+u.slot)))
  }
  if(casting||parry)glow(0,-57,99,rgba(u.color,.75))
  if(hit&&!dead)ctx.filter='brightness(1.65)'
  if(!enemy&&frame<0&&motion.naturalWidth){
    const [track,cell]=keyframe(u,a,f,moving)
    if(!reducedMotion.matches&&u.role==='Assassin'&&(attacking||casting||moving)){
      for(let i=3;i>0;i--){
        ctx.globalAlpha=(4-i)*.075
        ctx.drawImage(motion,cell*340,track*256,340,256,-w/2-i*13,-h*246/256,w,h)
      }
      ctx.globalAlpha=1
    }
    ctx.drawImage(motion,cell*340,track*256,340,256,-w/2,-h*246/256,w,h)
  }else if(image.naturalWidth){
    ctx.drawImage(image,(extra?(u.id-6)%5:enemy?u.id:u.spriteIndex)*340,row*stride,340,stride,-w/2,-h*(stride-10)/256,w,h*stride/256)
  }
  ctx.restore()
  if(dead)return
  if(moving&&!reducedMotion.matches){
    for(let i=1;i<=3;i++){
      const age=(t*2+i/3)%1
      oval(u.x-u.vx*age*.31,u.y-8*age,14*age,5*age,rgba('#fff0cb',.64*(1-age)))
    }
  }
  if(parry||u.shield>t){
    oval(u.x,u.y-60,62,73,'#70eaff40')
    oval(u.x,u.y-60,62,73,'#c2f8ff',2.5)
  }
  if((attacking||a==='skill'&&u.originStar===3&&f>.34)&&!u.ranged&&!hit&&u.role!=='Tank'){
    ctx.save();ctx.translate(u.x,u.y-58);ctx.scale(1/aspect,1)
    ctx.globalAlpha=1-f*f
    slash(dir,u.color,f,casting||u.boss)
    if(u.role==='Assassin'){
      ctx.scale(1,-1);ctx.rotate(.6)
      slash(dir,'#a975ff',f,false)
    }
    ctx.restore()
  }
  if(u.role==='Tank'&&attacking){
    ctx.save();ctx.globalAlpha=1-f
    oval(u.x+dir*(68+f*57),u.y-54,10+f*12,29+f*48,'#a6efff',4)
    ctx.restore()
  }
}
function drawStatus(u,t,units){
  if(!u.hp)return
  const h=heightOf(u),x=u.x,y=u.y-h-4
  const w=u.boss?110:65
  const warning=u.enemy&&u.cast
  // Avoid drawing a bar across a neighbor's face when two lanes intersect.
  const crowded=units.some(v=>v!==u&&v.hp&&Math.abs(v.x-x)<88&&y>v.y-heightOf(v)-19&&y<v.y+8)
  const barY=crowded?u.y+8:y
  if(u.enemy||u.hp<u.max){
    ctx.fillStyle='#0e1930';ctx.fillRect(x-w/2-2,barY-2,w+4,9)
    ctx.fillStyle=u.enemy?'#ff6365':'#51f296';ctx.fillRect(x-w/2,barY,w*u.hp/u.max,5)
  }
  let status=''
  if(u.stun>t)status='Stun'
  else if(u.taunt>t)status='Taunt'
  else if(warning)status=warning.heavy?'Heavy!':'!'
  else if(u.flanker&&u.focus?.slot>=2)status='Flank'
  else if(u.markedUntil>t)status='Marked'
  if(status)label(status,x,crowded?barY+24:y-6,warning?'#ffd485':u.stun>t?'#deb7ff':'#fff9df',warning?21:16)
}
function projectile(s,t){
  if(!s.travel||t<s.at||!s.v.hp)return
  const f=clamp((t-s.at)/(s.impact-s.at),0,1)
  const dx=s.v.x-s.x,dy=s.v.y-54-s.y
  const arc=s.u.role==='Archer'||s.u.sniper?54:16
  const x=s.x+dx*f,y=s.y+dy*f-4*arc*f*(1-f)
  ctx.save();ctx.translate(x,y)
  if(s.u.boss){
    ctx.translate(0,45)
    glow(0,0,64,'#ff4330')
    oval(0,0,47,14,'#ffbc65',3)
    for(let i=-2;i<=2;i++)streak(i*9,0,i*12,-65+Math.abs(i)*17,.16,'#ff622b')
    ctx.restore();return
  }
  ctx.rotate(Math.atan2(dy-4*arc*(1-2*f),dx))
  glow(0,0,s.skill?32:20,s.u.color)
  streak(0,0,-Math.min(130,Math.abs(dx)*f),0,.045,s.u.color)
  streak(2,0,-56,0,.043,'#ffffff')
  if(arc===54){
    streak(-8,0,19,0,.26,'#ffedc7')
    if(s.skill&&s.u.originStar>=2){
      for(const side of s.u.originStar===2?[1]:[-1,1]){
        ctx.beginPath();ctx.moveTo(0,0)
        ctx.bezierCurveTo(-34,side*47,-74,-side*35,-134,side*11)
        ctx.strokeStyle='#5affbe';ctx.lineWidth=3;ctx.stroke()
      }
    }
  }
  else oval(0,0,6,6,'#ffffff')
  ctx.restore()
}


function castEffect(e,age){
  const h=e.unit,style=abilityStyle(e),ult=e.kind==='ultimate'
  const f=age/(style.life+(ult?.14:0))
  if(f>=1)return
  const dir=e.dir
  ctx.save()
  ctx.translate(e.x,e.y-55)
  ctx.scale(dir/aspect,1)
  ctx.globalAlpha=Math.min(1,4*(1-f))
  if(style.tier<3||reducedMotion.matches){
    if(!reducedMotion.matches)weaponCast(h,f,ult,style.tier)
    else oval(0,55,65,21,h.color,3)
    ctx.restore();return
  }
  veteranCharge(h,f)
  if(h.role==='Tank'){
    const radius=42+245*(1-(1-f)**3)
    ctx.globalAlpha=1-f
    oval(0,55,radius,radius*.32,'#50deff',5)
    oval(0,55,radius*.86,radius*.27,'#e5fcff',2)
    ctx.translate(60,0)
    ctx.scale(.65+.45*Math.sin(f*Math.PI),.65+.45*Math.sin(f*Math.PI))
    ctx.shadowColor='#2dcdff';ctx.shadowBlur=14
    ctx.beginPath();ctx.moveTo(0,-62);ctx.lineTo(47,-43)
    ctx.quadraticCurveTo(50,39,0,65);ctx.quadraticCurveTo(-50,39,-47,-43)
    ctx.closePath();ctx.fillStyle='#27adff80';ctx.fill()
    ctx.strokeStyle='#a5ffff';ctx.lineWidth=4;ctx.stroke()
    for(let i=0;i<4;i++){
      streak(0,0,0,-36,.21,'#fff7bb');ctx.rotate(Math.PI/2)
    }
  }else if(h.role==='Mage'){
    sigil(0,54,72+f*45,h.color,f*3)
    for(let i=0;i<7;i++){
      const a=f*4+i*2*Math.PI/7
      glow(Math.cos(a)*83,-30+Math.sin(a)*64,23,'#b372ff')
      oval(Math.cos(a)*83,-30+Math.sin(a)*64,4,4,'white')
    }
  }else if(h.role==='Archer'){
    ctx.translate(70,-20)
    for(let i=0;i<7;i++){
      const a=i*2.4
      const r=Math.abs(.45-f)*155
      oval(Math.sin(a)*r,Math.cos(a)*r,3,3,'#89ffcb')
    }
    glow(0,0,49,h.color)
  }else if(h.role==='Warrior'||h.role==='Assassin'){
    ctx.translate(20,0)
    ctx.rotate(f*3)
    for(let i=0;i<3;i++){
      ctx.rotate(2*Math.PI/3)
      ctx.beginPath();ctx.arc(0,0,78+f*36,-1.2,.3)
      ctx.shadowBlur=12;ctx.shadowColor=h.color
      ctx.strokeStyle=h.color;ctx.lineWidth=9*(1-f);ctx.stroke()
      ctx.strokeStyle='#fff7c8';ctx.lineWidth=2;ctx.stroke()
    }
  }
  ctx.restore()
}
function spellImpact(e,age){
  const {tier,life,size}=abilityStyle(e)
  if(age>=life||reducedMotion.matches)return
  const f=age/life
  ctx.save();ctx.translate(e.x,e.y-54);ctx.scale(1/aspect,1)
  ctx.globalAlpha=(1-f)**1.5
  ctx.scale(size,size)
  if(tier===1){
    if(e.kind==='heal')sparkle(0,-52*f,28,'#a3ffd6')
    else streak(-58,27,136,-69,.043,'#fff6ce')
  }else if(e.kind==='heal'){
    sigil(0,54,67+f*14,'#ffdc6f',f*2)
    for(let i=-2;i<=2;i++){
      const x=26*i,y=33-114*f-27*Math.cos(4*i)
      glow(x,y,27,'#ffeb84')
      ctx.fillStyle='#fffee2';ctx.fillRect(x-3,y-10,6,20);ctx.fillRect(x-10,y-3,20,6)
    }
  }else if(e.source.role==='Archer'){
    const r=54-29*f
    oval(0,0,r,r,e.color,3)
    for(let i=0;i<4;i++){
      ctx.rotate(Math.PI/2)
      streak(0,r+23,0,-34,.12,'#fffad9')
    }
  }else if(e.source.role==='Tank'){
    for(let i=0;i<tier;i++)oval(0,0,36+f*79+i*14,51+f*82+i*14,e.color,3)
  }else if(e.source.role==='Mage'){
    sigil(0,54,108,'#bd69ff',-f*3)
    ctx.rotate(.3)
    glow(0,0,88,'#9c39ff')
    for(let i=-1;i<=1;i++){
      streak(i*26,22,0,-280,.078,'#913aff')
      streak(i*26,22,0,-254,.027,'#ffd6ff')
    }
  }else if(e.source.role==='Warrior'){
    ctx.rotate(e.at%2)
    for(let i=0;i<2;i++){
      ctx.rotate(Math.PI/2)
      streak(-96,0,251,0,.057,'#ff5117')
      streak(-62,0,190,0,.025,'#fff491')
    }
  }else if(e.source.role==='Assassin'){
    ctx.shadowColor='#8237fd';ctx.shadowBlur=16
    for(let i=0;i<5;i++){
      ctx.rotate(Math.PI*.4)
      streak(-116,0,220,0,.045,'#a86aff')
      streak(-84,0,172,0,.021,'#fffaff')
    }
  }
  ctx.restore()
}
function finisher(e,f){
  const role=e.source.role,{tier}=abilityStyle(e)
  if(tier===1||reducedMotion.matches)return
  ctx.save()
  if(tier===2){
    ctx.rotate(f*1.2)
    steelArc(80,-2,1,e.color,10)
    ctx.rotate(Math.PI)
    steelArc(80,-2,1,'#ffeca5',6)
    for(let i=0;i<3;i++)streak(-75,30*i-30,155,-55,.026,e.color)
    ctx.restore();return
  }
  ctx.shadowBlur=13;ctx.shadowColor=e.color
  if(role==='Warrior'){
    for(let i=-3;i<=3;i++){
      const h=(1-.17*Math.abs(i))*(185+145*f)
      streak(i*22,58,i*16,-h,.13,e.color)
      streak(i*22,58,i*15,-h*.81,.07,'#fff0a2')
    }
    slash(1,e.color,f,true)
  }else if(role==='Assassin'){
    for(let i=0;i<5;i++){
      ctx.rotate(1.25)
      streak(-143,0,320,0,.038,e.color)
      streak(-113,0,279,0,.016,'#ffffff')
    }
  }else if(role==='Archer'){
    ctx.rotate(.48)
    for(let i=-2;i<=2;i++){
      const x=i*36,y=20-Math.abs(i)*48+f*82
      streak(x,y,0,-290,.038,e.color)
      streak(x,y,0,-210,.013,'#ffffff')
      streak(x,y-12,0,26,.3,'#fff9cc')
    }
  }else{
    ctx.rotate(-.12)
    streak(0,60,0,-540,.085,e.color)
    streak(0,60,0,-460,.028,'#fffbea')
    for(let i=1;i<=4;i++)oval(0,50-i*58-86*f,49+i*9,15,e.color,3)
  }
  ctx.restore()
}
function burst(e,age){
  const style=abilityStyle(e)
  const f=clamp(age/(e.ult?style.life:.36),0,1)
  if(f>=1)return
  const heal=e.kind==='heal',parry=e.kind==='parry'
  ctx.save();ctx.translate(e.x,e.y-58);ctx.scale(1/aspect,1)
  ctx.globalAlpha=(1-f)**1.5
  const radius=e.ult?132*style.size:e.skill?93*style.size:parry?93:62
  glow(0,0,radius,e.color)
  if(e.skill||parry){
    oval(0,0,radius*f,radius*f,'#ffffee',4*(1-f))
    if(e.ult)finisher(e,f)
  }
  const sparks=reducedMotion.matches?0:e.skill||e.ult?style.sparks:7
  for(let i=0;i<sparks;i++){
    const angle=i*2.4+e.at
    const r=radius*(.4+(i%4)*.25)
    const dx=Math.sin(angle)*r,dy=Math.cos(angle)*r
    if(heal)oval(dx*.5,dy*.6-f*92,4,4,'#c8ffdc')
    else streak(dx*f,dy*f,dx*.55,dy*.55,.06,i%2?'#fffddb':e.color)
  }
  ctx.restore()
}
function banner(e,age,boss){
  const h=e.unit,artwork=h.art.portrait,{tier}=abilityStyle(e)
  if(tier===1){
    if(age<.74)label(e.text,clamp(e.x,124,1076),e.y-168,'#ffe4ac',22)
    return
  }
  ctx.save()
  ctx.globalAlpha=clamp(Math.min(age*9,(1.09-age)*6),0,1)
  ctx.translate(600,boss?156:107)
  ctx.scale(Math.min(1.25,1/aspect),Math.min(1.25*aspect,1))
  if(tier===2)ctx.scale(.84,.84)
  if(tier===3&&!reducedMotion.matches){
    const sweep=clamp(age*3,0,1)
    for(const sign of [-1,1]){
      streak(-216,sign*39,430*sweep,0,.011,h.color)
      sparkle(-216+sweep*430,sign*39,13,'#fff4af')
    }
  }
  const g=ctx.createLinearGradient(-272,0,272,0)
  for(const [at,color] of [[0,'#09153300'],[.19,'#0e1730'],[.55,'#091838'],[1,'#08152d00']])g.addColorStop(at,color)
  ctx.fillStyle=g;ctx.fillRect(-272,-36,544,72)
  ctx.fillStyle=h.color
  ctx.fillRect(-180,-37,336,2);ctx.fillRect(-150,36,340,2)
  if(artwork.naturalWidth){
    ctx.save();ctx.beginPath();ctx.moveTo(-167,-36);ctx.lineTo(-32,-36)
    ctx.lineTo(-71,36);ctx.lineTo(-206,36);ctx.clip()
    ctx.drawImage(artwork,-237,h.original?-58:-68,214,286)
    ctx.restore()
  }
  ctx.textAlign='center'
  ctx.fillStyle='#ffdb77';ctx.font='15px Georgia'
  ctx.fillText('★ '.repeat(tier).trim(),72,-12)
  ctx.fillStyle='#fff1c7';ctx.font='bold 27px Georgia'
  ctx.shadowColor='#061128';ctx.shadowBlur=4;ctx.fillText(e.text,72,21,224)
  ctx.restore()
}
function paint(scene=game,surface=canvas){
  ctx=surface.getContext('2d')
  drawScene(scene,surface)
  ctx=null
}
function drawScene(game,canvas){
  const t=game.time
  aspect=(canvas.clientWidth/1200)/(canvas.clientHeight/580)||1
  const resolution=Math.max(1,Math.min(2,Math.ceil(canvas.clientWidth*devicePixelRatio/1200)))
  if(canvas.width!==1200*resolution){
    canvas.width=1200*resolution;canvas.height=580*resolution
    ctx.scale(resolution,resolution)
  }
  ctx.clearRect(0,0,1200,580)
  const units=[...game.allies,...game.foes].sort((a,b)=>a.y-b.y)
  const ult=game.events.findLast(e=>e.kind==='ultimate')
  const impact=game.events.findLast(e=>e.ult&&e.kind==='hit'||e.heavy||e.kind==='parry'||e.critical)
  ctx.save()
  if(ult)ultimateField(ult,t-ult.at,game)
  if(impact&&!reducedMotion.matches){
    const force=clamp(1-(t-impact.at)*6,0,1)*(impact.ult?abilityStyle(impact).shake:4)
    ctx.translate(Math.sin(t*131)*force,Math.cos(t*97)*force)
  }
  // Interpolate movement between 60 Hz physics ticks, including at 2x and
  // during hit slowdown. The simulation remains the only source of damage.
  const remainder=clamp(1-game.elapsed/TICK,0,1)
  for(const draw of [drawGround,drawUnit])for(const u of units){
    ctx.save()
    if(u.hp&&u.prevX!==undefined)ctx.translate((u.prevX-u.x)*remainder,(u.prevY-u.y)*remainder)
    draw(u,t)
    ctx.restore()
  }
  for(const s of game.shots)projectile(s,t)
  for(const e of game.events){
    if(e.kind==='skill'||e.kind==='ultimate')castEffect(e,t-e.at)
    if(e.kind==='heal'||e.skill&&!e.ult)spellImpact(e,t-e.at)
  }
  for(const e of game.events)if(['hit','heal','parry'].includes(e.kind))burst(e,t-e.at)
  for(const u of units)drawStatus(u,t,units)
  const lanes=new Map()
  for(const e of game.events){
    const age=t-e.at
    if(age>1||e.kind==='ultimate')continue
    ctx.save()
    ctx.globalAlpha=clamp(1.7-age*2,0,1)
    if(e.kind==='skill'||e.kind==='parry'||e.kind==='intercept'||e.kind==='evade'){
      label(e.text||'Parry!',clamp(e.x,103,1097),e.y-185-age*33,e.color,23)
    }else if(e.n){
      const lane=lanes.get(e.unit)||0
      lanes.set(e.unit,lane+1)
      const x=clamp(e.x+((lane%2?1:-1)*(39+age*36)),36,1164)
      const color=e.kind==='heal'?'#88ffb4':e.critical?'#ffca44':e.unit.enemy?'#fff8c6':'#ff9279'
      const text=e.kind==='heal'?'+'+e.n:e.n+(e.critical?'!':'')
      label(text,x,e.y-60-age*80-(lane%3)*18,color,(e.critical||e.ult?35:24)+Math.max(0,1-age*6)*10)
    }
    ctx.restore()
  }
  ctx.restore()
  if(ult)banner(ult,t-ult.at,game.stage.boss)
}

