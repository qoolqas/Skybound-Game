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
function loadHeroArt(refs){
  const art={motion:battleImage(refs.battle.motion),actions:battleImage(refs.battle.actions),portrait:battleImage(refs.card)}
  if(refs.battle.wave)art.wave=battleImage(refs.battle.wave)
  if(refs.battle.ultimate)art.ultimate=battleImage(refs.battle.ultimate)
  if(refs.battle.phoenix)art.phoenix=battleImage(refs.battle.phoenix)
  return art
}
let ctx,aspect=1,portraitBattle=false
// Only the live mobile arena owns caches. Previews can use other contexts.
let mobileFX=null
const battleCaches=new WeakMap()
// The field and HUD are anchored to the fixed arena. Track size changes
// (including wrapping, fonts and rotation) without forcing layout every frame.
let arenaObserver
function watchMobileLayout(cache,scene){
  arenaObserver?.disconnect()
  arenaObserver=new ResizeObserver(()=>{cache.layout=null})
  for(const el of [canvas,battleBounds,...scene.hudPanels])arenaObserver.observe(el)
}
function mobileEffectsFor(scene){
  let cache=battleCaches.get(scene)
  if(!cache){
    cache={glows:new Map(),bursts:new WeakMap(),lanes:new Map()}
    battleCaches.set(scene,cache)
    if(typeof ResizeObserver!=='undefined'&&scene.hudPanels)watchMobileLayout(cache,scene)
  }
  return cache
}
// Shading is drawn before camera shake, with axis-aligned transforms.
// Keep the local coordinates so radial gradients stay centered on the hit.
function shadeArena(){
  const {a,d,e,f}=ctx.getTransform()
  ctx.fillRect(-e/a,-f/d,ctx.canvas.width/a,ctx.canvas.height/d)
}
function effectOrigin(x,y){
  ctx.translate(x,y)
  ctx.scale(1/aspect,1)
}
const rgba=(hex,a)=>hex+Math.round(255*clamp(a,0,1)).toString(16).padStart(2,'0')
function oval(x,y,w,h,color,stroke=0){
  ctx.beginPath()
  ctx.ellipse(x,y,w,h,0,0,Math.PI*2)
  if(stroke){ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.stroke()}
  else{ctx.fillStyle=color;ctx.fill()}
}
function glow(x,y,r,c,fixedRadius=false){
  // Keep gradients in local coordinates, with no bitmap scaling or rounding.
  const cache=mobileFX&&x===0&&Number.isInteger(y)&&(fixedRadius||Number.isInteger(r))?mobileFX.glows:null
  const key=cache&&y+':'+r+':'+c
  let g=cache?.get(key)
  if(!g){
    g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,c);g.addColorStop(1,rgba(c.slice(0,7),0))
    if(cache&&cache.size<128)cache.set(key,g)
  }
  oval(x,y,r,r,g)
}
function arenaGlow(x,y,r,color){
  ctx.save()
  effectOrigin(x,y)
  glow(0,0,r,color)
  ctx.restore()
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
function enemyTint(m){
  if(m.celestial)return m.boss?'#d797ff':m.role==='Support'?'#74ffcb':'#ffcf8a'
  if(m.family>=37)return '#a2c8ff'
  if(m.family>=32)return '#6ee8ac'
  if(m.family>=27)return '#ff9740'
  if(m.family>=23)return '#bbec56'
  if(m.summon||m.id===18)return '#c17aff'
  if(m.family===0)return '#61cbff'
  if(m.family<=5||m.id===16)return '#ff4759'
  return m.family<=10||m.id===19?'#70eaff':'#ff721e'
}
const iceShard=new Path2D('M0 0 L-13 -28 L-7 -81 L4 -110 L15 -58 L11 -20Z')
function crystal(size){
  ctx.save();ctx.scale(size,size)
  const g=ctx.createLinearGradient(-13,0,15,0)
  for(const [k,c] of [[0,'#2d6dce'],[.38,'#70ddff'],[.4,'#e8ffff'],[1,'#51bcef']])g.addColorStop(k,c)
  ctx.fillStyle=g;ctx.fill(iceShard)
  ctx.strokeStyle='#e1ffff';ctx.lineWidth=2;ctx.stroke(iceShard)
  ctx.restore()
}
function enemyProjectile(m,f){
  const color=enemyTint(m)
  glow(0,0,38,color)
  if(m.role==='Archer'){
    ctx.rotate(-Math.PI/2)
    ctx.fillStyle='#ffedb3';ctx.fill(groveArrow)
  }else if(m.venom||m.family===25){
    oval(0,0,13,11,color);oval(2,-3,6,5,'#f2ffbf')
    for(let i=1;i<6;i++)oval(-i*10,Math.sin(f*16+i)*6,9-i,8-i,color)
  }else if(m.summon){
    for(let i=5;i>0;i--)oval(-i*10,Math.sin(f*16+i)*6,12-i,11-i,'#8848d4')
    oval(0,0,15,15,'#331346');sparkle(0,0,11,'#ffdeff')
  }else if(m.id===6||m.spire){
    ctx.rotate(Math.PI/2);ctx.translate(0,44);crystal(m.spire?1:.72)
  }else if(m.burn){
    ctx.rotate(-Math.PI/2);firePlume(0,0,25,110,13*f)
    oval(0,0,12,12,'#fff4a3')
  }else{
    oval(0,0,16,13,'#28a5fd');oval(4,-4,6,4,'#eaffff')
    for(let i=1;i<6;i++)oval(-i*11,Math.sin(f*14+i)*7,8-i,7-i,'#74eeff')
  }
}
// A party-wide cast follows each living hero. The countdown is read from the
// same deadline as damage, including reschedules on stagger or ward creation.
function bossField(scene,t){
  const m=scene.foes[0]
  if(!m?.boss)return
  const left=m.nextPulse-t,c=enemyTint(m),still=reducedMotion.matches
  ctx.save()
  const lead=m.dragon?3:pulseLead
  if(m.hp&&left>0&&left<=lead){
    const f=1-left/lead
    ctx.fillStyle=rgba('#230320',.08+.22*f);shadeArena()
    arenaGlow(m.x,m.y-105,120+80*f,rgba(c,.35+.5*f))
    for(const a of living(scene.allies)){
      ctx.save();ctx.translate(a.x,a.y);ctx.scale(1/aspect,.32)
      oval(0,0,79,79,'#ed122851')
      oval(0,0,79,79,'#ff5848',4)
      ctx.beginPath();ctx.arc(0,0,72,-Math.PI/2,Math.PI*(2*f-.5))
      ctx.strokeStyle='#fff1aa';ctx.lineWidth=8;ctx.stroke()
      if(!still)for(let i=0;i<6;i++){
        ctx.rotate(Math.PI/3)
        streak(0,-102+18*f,0,20,.45,c)
      }
      ctx.restore()
    }
    if(!still){
      for(let i=0;i<24;i++){
        const a=i*2.4+t,k=(i*.317+f*2)%1,r=32+(1-k)*146
        const x=m.x+Math.cos(a)*r,y=m.y-112+Math.sin(a)*r*.75
        glow(x,y,18,c);sparkle(x,y,9,'#ffffda')
      }
    }
  }
  const pulse=scene.events.findLast(e=>e.kind==='pulse')
  if(pulse&&t-pulse.at<.82){
    const f=(t-pulse.at)/.82
    ctx.globalAlpha=1-f
    ctx.fillStyle=rgba(c,pulse.charged?.26:.15);shadeArena()
    arenaGlow(pulse.x,pulse.y-90,197,c)
    if(!still){
      const r=55+1100*(1-(1-f)**3)
      oval(pulse.x,pulse.y,r,r*.49,c,32*(1-f))
      oval(pulse.x,pulse.y,r,r*.49,'#fffcd9',6*(1-f))
    }
  }
  ctx.restore()
}
const redrockDebris=new Path2D('M-12 4 L-8 -10 L4 -13 L14 -3 L9 10 L-3 12 Z')
const venomFang=new Path2D('M-16 0 Q-8 60 21 78 Q5 43 13 0 Z')
function earthsplitter(f,force){
  for(let i=-3;i<=3;i++){
    const x=i*(12+22*f),y=-Math.sin(f*Math.PI)*(72+35*Math.sin(i*5))*force
    ctx.save()
    ctx.translate(x,y);ctx.rotate(i+f*6)
    ctx.fillStyle='#70342b';ctx.fill(redrockDebris)
    ctx.lineWidth=3;ctx.strokeStyle='#ffab54';ctx.stroke(redrockDebris)
    streak(-8,-10,16,5,.22,'#ffdf97')
    ctx.restore()
    glow(x,0,37,'#ff7d24aa')
  }
}
function enemyImpact(e,age){
  const m=e.source,c=enemyTint(m)
  const f=age/(e.pulse?.84:m.boss||e.heavy?.58:.36)
  if(f>=1)return
  ctx.save();ctx.translate(e.x,e.y);ctx.scale(1/aspect,1)
  ctx.globalAlpha=1-f*f
  glow(0,-50,e.pulse?125:66,c)
  if(reducedMotion.matches){
    oval(0,0,74,20,c,4)
  }else if(e.pulse){
    const force=(e.charged?1.23:1)*(.75+.38*Math.sin(f*Math.PI))
    if(m.cleaver){
      // War Cry travels outward in three staggered sound waves.
      for(let i=0;i<3;i++){
        const wave=(f-i*.12)*1.3
        if(wave<0||wave>1)continue
        const r=(22+wave*83)*force
        oval(0,-59,r,r*.86,'#eaff99',8*(1-wave)+1)
        oval(0,-59,r+6,r*.86+6,'#fff8da',2)
      }
    }else if(m.id===27)earthsplitter(f,force)
    else if(m.venom){
      for(const dir of [-1,1]){
        ctx.save();ctx.translate(-dir*56,-149+Math.min(1,f*5)*54)
        ctx.scale(dir*force,force)
        ctx.fillStyle='#d7ffeb';ctx.fill(venomFang)
        ctx.strokeStyle='#35c99a';ctx.lineWidth=3;ctx.stroke(venomFang)
        ctx.restore()
      }
      for(let i=0;i<14;i++){
        const x=Math.sin(5*i)*(40+f*65),y=-f*(72+i*8),r=4+i%7
        glow(x,y,3*r,'#53ffab88')
        oval(x,y,r,r,'#89ffb2',2)
      }
    }else for(let i=-1;i<=1;i++){
      ctx.save();ctx.translate(33*i,5*Math.cos(i*4))
      ctx.rotate(i*.18)
      const h=force*(1-.21*Math.abs(i))*(.74+.17*Math.sin(i*4+e.x+f*6))
      if(m.dragon||m.id===10)crystal(h*(1.72-.8*f))
      else if(m.id===15)firePlume(0,0,39,h*(193+34*Math.sin(f*11+i*4)),f*14+i)
      else{
        ctx.scale(.78,h*1.65)
        ctx.fillStyle='#471038';ctx.fill(iceShard)
        ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke(iceShard)
        sparkle(0,-77,18,'#ffad85')
      }
      ctx.restore()
    }
    if(m.armored){ctx.translate(0,-72);slash(-1,c,f,true)}
  }else if(m.flanker){
    ctx.translate(0,-60);ctx.rotate(-.8)
    for(let i=-1;i<=1;i++){
      ctx.translate(16,0);streak(0,55-45*f,-25,-102,.057,c)
      streak(0,55-45*f,-25,-92,.025,'#fff2d9')
    }
  }else if(m.elite){
    oval(0,0,40+f*67,11+f*18,c,6*(1-f))
    for(let i=-3;i<=3;i++){
      ctx.save();ctx.translate(i*(8+17*f),-Math.sin(f*Math.PI)*(65+30*Math.cos(i*3)))
      ctx.rotate(i+f*5)
      if(m.family===7||m.id===19)crystal(.28)
      else{ctx.fillStyle='#543c45';ctx.fillRect(-8,-9,16,18);ctx.fillStyle=c;ctx.fillRect(-8,-9,16,4)}
      ctx.restore()
    }
  }else if(!m.ranged){
    ctx.translate(0,-62);ctx.rotate(Math.PI*.46)
    slash(e.dir,c,f,m.boss)
    if(m.boss)slash(e.dir,'#fff2bc',f*.84,false)
  }else sparkle(0,-55,42*(1-f),'#fffaec')
  ctx.restore()
}
// Sample the exact ground marker used by combat, including after the target moves.
function drawBlast(area,f,impact,caster){
  const {x,y,radius,angle,halfAngle}=area
  const ice=angle===undefined,color=ice?(caster?.quarry?'#ffb954':'#79eaff'):'#ff692d'
  ctx.save();ctx.translate(x,y)
  if(!ice)ctx.rotate(angle)
  ctx.beginPath()
  if(ice)ctx.arc(0,0,radius,0,Math.PI*2)
  else{
    ctx.moveTo(0,0);ctx.arc(0,0,radius,-halfAngle,halfAngle);ctx.closePath()
  }
  ctx.fillStyle=rgba(color,impact?.35:.12+.16*f);ctx.fill()
  ctx.lineWidth=3;ctx.strokeStyle=color;ctx.stroke()
  ctx.clip()
  if(!impact){
    oval(0,0,radius*(1-f),radius*(1-f),'#fff6d2',3)
  }else if(caster?.quarry&&!reducedMotion.matches){
    if(!ice)ctx.translate(130,0)
    earthsplitter(f,.95)
  }else if(!reducedMotion.matches){
    for(let i=-2;i<=2;i++){
      ctx.save()
      if(ice){
        ctx.translate(i*33,38);ctx.rotate(i*.23);crystal((1.3-Math.abs(i)*.22)*(1-f*.6))
      }else{
        ctx.rotate(i*.31);ctx.translate(70+125*f,0);ctx.rotate(Math.PI/2)
        if(caster.id===27)earthsplitter(f,.65)
        else firePlume(0,0,28,96,f*10+i)
      }
      ctx.restore()
    }
  }
  ctx.restore()
}
function drawGround(u,t){
  if(!u.hp)return
  if(circling(u,t)){
    const {x,y}=cutPose(u,t-u.since)
    return oval(x,y,48,10,'#2e1a3366')
  }
  oval(u.x,u.y,48,10,'#2e1a3366')
  if(u.avatarUntil>t)sigil(u.x,u.y,85,'#ffcf45',reducedMotion.matches?0:t)
  else if(u.buff>t||u.originStar>=2&&(u.taunt>t||u.action==='ultimate'&&u.until>t))
    sigil(u.x,u.y,72+5*Math.sin(6*t),u.taunt>t?'#36ceff':u.color,t)
  if(u.cast&&u.enemy&&!u.mend){
    const f=clamp((t-u.since)/(u.cast.release-u.since),0,1)
    if(u.cast.summon)return sigil(u.cast.x,u.cast.y,46+36*f,enemyTint(u),reducedMotion.matches?0:t*2)
    if(u.cast.area)return drawBlast(u.cast.area,f,false,u)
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
function heightOf(u,t){
  const base=u.enemy?[116,144,142,142,172,204][u.sprite]:140*(u.heroDefinitionId==='guanyu'?1.1:1)
  if(u.dragon)return portraitBattle?380*aspect:Math.min(340,310*aspect)
  if(u.celestial)return (u.boss?224:u.captain?152:u.role==='Tank'?136:120)*Math.min(1,aspect*1.2)*(portraitBattle?1.2:1)
  const size=u.cells===6?1.7:u.cells===4?1.42:u.avatarUntil>t?1.25:u.quarry?1.35:u.enemy&&[23,27,33].includes(u.id)?1.24:u.grade==='miniboss'?1.1:1
  const zoom=portraitBattle?(u.boss?1.2:u.enemy?1.3:1.35):1
  return base*size*Math.min(1,aspect*1.2)*zoom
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
    const release=u.heroDefinitionId==='scarlett'?.31:(a==='ultimate'||u.skillReferences.active.lineLength)?.54:u.role==='Tank'?.48:.34
    const progress=f<release?f/release*contact:contact+(f-release)/(1-release)*(6-contact)
    return [row,Math.min(5,Math.floor(progress))]
  }
  return [row,0]
}
// Each monster has one 4 × 3 sheet. The body pivot is at (170, 276)
// even when a weapon, tail or cape extends beyond the standing silhouette.
const enemyArt=u=>battleImage('assets/monsters/'+(u.sheet??u.id)+'.webp')
const enemySpecialArt=u=>battleImage('assets/monsters/'+u.sheet+'-special.webp')
function celestiaEffects(scene,t){
  const {steps,grace,ultimate,boss}=scene.celestia
  const still=reducedMotion.matches
  const icon=(i,x,y,size)=>{
    const img=battleImage('assets/loot/eclipse/'+i+'.webp')
    if(img.naturalWidth)ctx.drawImage(img,x-size/aspect/2,y-size/2,size/aspect,size)
  }
  const link=(a,b,color)=>{
    ctx.beginPath();ctx.moveTo(a.x,a.y-58);ctx.lineTo(b.x,b.y-58)
    ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke()
  }
  ctx.save()
  if(grace&&!grace.done&&grace.to.hp){
    const {from,to,arrive}=grace
    const f=arrive?clamp(1-(arrive-t)/2,0,1):0
    const y=to.y-heightOf(to,t)-29
    oval(to.x,y,13/aspect,13,'#ffdc86',3)
    icon(19,from.x+(to.x-from.x)*f,(from.y-heightOf(from,t)-29)*(1-f)+y*f-70*Math.sin(f*Math.PI),37)
  }
  for(const m of living(scene.foes)){
    if(m.wingCover?.until>t&&m.wingCover.source.hp){
      link(m.wingCover.source,m,'#72deffad')
      oval(m.x,m.y-56,70/aspect,72,'#7cdfff',3)
    }
    if(m.graceUntil>t)icon(19,m.x+55,m.y-60,30)
  }
  for(const s of steps){
    const {type,actor,owner,target:v,at,start}=s
    if(!actor.hp||!owner.hp||v.hp===0||at-t>2.01)continue
    const col=type==='heal'?'#61ffb7':type==='cover'?'#83edff':type==='dash'?'#e6a0ff':'#ffad64'
    ctx.setLineDash([8,7]);ctx.lineDashOffset=still?0:-t*28
    if(actor!==owner)link(owner,actor,col)
    if(type!=='blast')link(actor,v,col)
    ctx.setLineDash([])
    if(type==='blast')drawBlast(v,clamp(1-(at-t)/Math.min(2,at-start),0,1),false,actor)
    else oval(v.x,v.y,68/aspect,17,col,4)
    if(owner.captain){
      const id={arrow:3,dash:2,cover:6,heal:16,bash:7,blast:4}[type]
      if(id!=null){
        const x=owner.x-56/aspect,y=owner.y-84
        oval(x,y,20/aspect,20,'#161328');oval(x,y,20/aspect,20,col,2)
        icon(id,x,y,34)
      }
    }
  }
  if(ultimate&&ultimate.target.hp&&t-ultimate.start<4.8){
    const v=ultimate.target
    oval(v.x,v.y,78/aspect,20,'#eb96ff',4)
    icon(20,v.x,v.y-heightOf(v,t)-36,45)
    if(!still&&t-ultimate.start<3){
      const f=(t-ultimate.start)/3
      for(let i=0;i<6;i++){
        const a=t*2+i*Math.PI/3
        arenaGlow(boss.x+Math.cos(a)*(176-110*f)/aspect,boss.y-110+Math.sin(a)*81,26,i<4?'#ffda79':'#d947ff')
      }
    }
  }
  for(const e of scene.events){
    const age=t-e.at
    if(age<0||age>.32)continue
    const f=age/.32
    if(e.kind==='wingDash'&&!still)streak(e.x,e.y-53,e.target.x-e.x,e.target.y-e.y,.045,rgba('#ffdfac',1-f))
    if(e.kind!=='judgment')continue
    ctx.save()
    ctx.globalAlpha=still?.4:1-f
    if(e.index<4){
      const y=225+e.index*90,x=still?0:boss.x*(1-Math.min(1,f*2.2))
      ctx.beginPath();ctx.moveTo(boss.x,boss.y-110)
      ctx.quadraticCurveTo(340,y-105,x,y);ctx.quadraticCurveTo(340,y-55,boss.x,boss.y-110)
      ctx.fillStyle='#ffcf6d';ctx.fill();ctx.strokeStyle='#fff5d8';ctx.lineWidth=3;ctx.stroke()
    }else{
      const v=e.target
      effectOrigin(v.x,v.y-53);ctx.rotate(e.index===4?-.65:.65)
      ctx.fillStyle='#aa49ff';ctx.strokeStyle='#ffecff';ctx.lineWidth=3
      ctx.beginPath();ctx.moveTo(0,24);ctx.lineTo(-22,-97);ctx.lineTo(0,-194);ctx.lineTo(22,-97);ctx.closePath()
      ctx.fill();ctx.stroke();glow(0,0,61,'#e497ff')
    }
    ctx.restore()
  }
  ctx.restore()
}
const enemyStep=u=>u.flanker?25:u.elite||u.boss?27:20
function enemyFrame(u,t,a,f,moving){
  if(!u.hp)return f<.16?10:11
  if(u.celPose&&u.busy>t&&(u.boss||u.stun<=t))return u.celPose.frames.findLast(([at])=>at<=t-u.celPose.start)?.[1]??4
  if(u.stun>t)return 10
  if(a==='attack')return f<.48?6:7
  if(a==='wind'){
    if(u.cast?.heavy||u.cast?.bash||u.ranged)return f<.46?8:5
    return f<.26?9:5
  }
  if(u.hit>t&&!u.boss)return 10
  if(u.guardPose>t)return 9
  if(moving)return Math.floor(u.walk/enemyStep(u))%4
  if(u.boss&&u.nextPulse-t<.85)return 8
  return u.boss&&u.wardActive?9:4
}
function drawShatterMark({target,at},t){
  if(!target.hp)return
  const remaining=clamp((at-t)/shatterWindup,0,1)
  const h=heightOf(target,t)
  ctx.save()
  ctx.translate(target.x,target.y)
  ctx.scale(h/140/aspect,h/140)
  oval(0,0,72,20,'#dc143c66')
  oval(0,0,72,20,'#ff3d43',5)
  ctx.translate(0,-69)
  oval(0,0,62,62,'#5f0519',8)
  oval(0,0,62,62,'#ff3341',5)
  ctx.beginPath()
  ctx.arc(0,0,62,-Math.PI/2,Math.PI*(remaining*2-.5))
  ctx.strokeStyle='#ffeca5';ctx.lineWidth=5;ctx.stroke()
  for(let i=0;i<4;i++){
    ctx.rotate(Math.PI/2)
    streak(0,-78,0,35,.26,'#ff2836')
    streak(0,-74,0,22,.2,'#ffefcf')
  }
  ctx.restore()
}
function drawIceDragon(u,sheet,t,a,f,h){
  const attacking=a==='attack'||u.shatter||u.nextPulse-t<=3
  const width=portraitBattle?620:2*h/aspect
  const left=u.x-width*.15
  const y=u.y-h
  if(!u.hp)ctx.globalAlpha=1-f
  oval(u.x+width*.15,u.y-5,width*.38,22,'#07163e55')
  ctx.drawImage(sheet,0,attacking?610:0,1254,attacking?644:610,left,y,width,h)
  if(u.hp&&attacking)glow(left+width*.06,y+h*.72,62,'#6bdfff')
  if(u.shatter)glow(left+width*.19,u.y-h*.18,66,'#ff4954')
}
function drawFrozen(u,t){
  const h=heightOf(u,t)
  ctx.save()
  ctx.translate(u.x,u.y+5)
  ctx.scale(h/(130*aspect),h/130)
  ctx.globalAlpha=.48
  for(const i of [-1,1,0]){
    ctx.save()
    ctx.translate(i*24,0)
    ctx.rotate(i*.23)
    ctx.scale(2.05,1)
    crystal(i?1.12:1.48)
    ctx.restore()
  }
  ctx.restore()
}
function drawEnemy(u,t,a,f,moving,h,w){
  const sheet=enemyArt(u)
  if(!sheet.naturalWidth)return
  if(u.dragon)return drawIceDragon(u,sheet,t,a,f,h)
  const cell=enemyFrame(u,t,a,f,moving),still=reducedMotion.matches
  const run=cell<4,wind=a==='wind',swing=a==='attack'
  const phase=(u.walk/enemyStep(u))%4
  const bounce=run?Math.sin((phase-.5)*Math.PI/2)**2*(u.id===0?14:u.boss?5:7):0
  const rest=u.spire&&u.hp?10+4*Math.sin(t*3):cell===4?1.5*(1+Math.sin(t*3.8+u.slot)):0
  const recoil=u.hit>t&&!u.boss?5*clamp((u.hit-t)/.13,0,1):0
  const reach=u.ranged?3:u.flanker?23:u.elite?12:16
  const push=wind?-7*Math.sin(f*Math.PI)+reach*f**5:swing?reach*(1-f)**2:0
  ctx.save()
  ctx.translate(u.x+(still?0:u.face*(push-recoil)),u.y-(still?0:bounce+rest))
  ctx.scale(-u.face/aspect,1)
  if(!u.hp)ctx.globalAlpha=clamp((1-f)*1.55,0,1)
  else if(!still){
    if(wind)ctx.rotate(.045*Math.sin(f*Math.PI))
    else if(swing)ctx.rotate(-.065*(1-f)**2)
  }
  if(!still&&u.hit>t)ctx.filter=u.boss?'brightness(1.14)':'brightness(1.55)'
  else if(u.points===5)ctx.filter='sepia(1) saturate(4) brightness(1.4)'
  else if(u.iceTint)ctx.filter='grayscale(1) sepia(1) hue-rotate(155deg) saturate(2.7) brightness(1.15)'
  else if(u.cells)ctx.filter='saturate(1.2) brightness(1.18)'
  else if(u.quarry)ctx.filter='hue-rotate(145deg) saturate(1.4)'
  else if(u.sheet!==undefined&&!u.celestial)ctx.filter='hue-rotate(-48deg) saturate(1.3)'
  if(u.celestial){
    const [cw,ch,base,scale]=u.boss?[640,448,428,h/373]:[340,288,276,h/(u.captain?212:202)]
    const special=cell>=12&&enemySpecialArt(u)
    const sprite=special?.naturalWidth?special:sheet
    const i=special?sprite===sheet?4:cell-12:cell
    ctx.drawImage(sprite,i%4*cw,Math.floor(i/4)*ch,cw,ch,-cw*scale/2,-base*scale,cw*scale,ch*scale)
  }else ctx.drawImage(sheet,cell%4*340,Math.floor(cell/4)*288,340,288,-w/2,-h*276/256,w,h*288/256)
  ctx.restore()
}
function ultimateLift(u,f){
  if(u.art?.phoenix)return phoenixLift(f)
  if(u.skillReferences?.ultimate.cocktail||u.skillReferences?.ultimate.wrath||u.skillReferences?.ultimate.execution)return 0
  if(u.skillReferences?.ultimate.storm){
    if(reducedMotion.matches)return 0
    const rise=clamp((f-.09)/.2,0,1),fall=clamp((f-.82)/.14,0,1)
    return (1-Math.cos(Math.PI*rise))*.5*(1+Math.cos(Math.PI*fall))*.5*(114+5*Math.sin(f*24))
  }
  return u.element!=='Gravity'&&u.heroDefinitionId!=='zarek'&&!reducedMotion.matches?Math.sin(Math.PI*f)*8*u.originStar:0
}
function drawUnit(u,t){
  const enemy=u.enemy,h=heightOf(u,t),w=h*340/256
  const a=u.until>t?u.action:'idle'
  const f=clamp((t-u.since)/(u.until-u.since)||0,0,1)
  const dead=!u.hp,hit=!u.boss&&u.hit>t&&!(u.stormUntil>t),parry=u.parried>t
  if(dead&&a!=='defeat')return
  const moving=(u.walkSpeed??Math.hypot(u.vx,u.vy))>52&&!dead&&!hit&&a==='idle'
  if(enemy){
    drawEnemy(u,t,a,f,moving,h,w)
    if(a==='attack'&&!u.ranged&&!dead){
      ctx.save();ctx.translate(u.x,u.y-58);ctx.scale(1/aspect,1)
      ctx.globalAlpha=1-f*f;slash(u.face,enemyTint(u),f,u.boss);ctx.restore()
    }
    return
  }
  const running=.5+.5*Math.cos(u.walk*Math.PI*2/51)
  if(circling(u,t)){
    return drawThousandCuts(u,t-u.since,w,h)
  }
  const wind=a==='wind',attacking=a==='attack'
  const casting=a==='ultimate'||a==='skill'
  const peak=attacking?(1-f)**2:0
  const lift=moving?running*5:a==='ultimate'?ultimateLift(u,f):0
  const lunge=wind?(-7*Math.sin(f*Math.PI)+16*f**5):attacking?16*peak:casting?18*Math.sin(f*Math.PI)**2:0
  const thrust=a==='skill'&&u.skillReferences.active.fang
  const contact=thrust?t-u.since-u.skillReferences.active.delay:0
  const dash=thrust?(reducedMotion.matches?0:fangStep(t-u.since,u.skillReferences.active.delay)):
    u.ranged||u.stormUntil>t||u.wrathUntil>t?0:lunge
  const dir=u.face
  const {motion,actions}=u.art||{}
  const castPose=a==='skill'&&(u.heroDefinitionId==='zarek'||u.skillReferences.active.chain)
  const prepare=castPose||casting&&!u.original&&f<(a==='ultimate'&&u.heroDefinitionId!=='scarlett'?.32:.19)
  const frame=dead?(f<.16?2:3):parry?1:hit?2:casting&&u.skillReferences.active.aegis?(a==='skill'?1:0):prepare?0:-1
  const row=frame>=0?frame:1
  ctx.save()
  ctx.translate(u.x+dir*dash,u.y-lift)
  ctx.scale(dir/aspect,1)
  if(dead){
    ctx.globalAlpha=1-f
  }else if(!reducedMotion.matches){
    ctx.rotate(hit?-.1:wind?-.035*Math.sin(Math.PI*f):peak*.055)
    if(a==='idle'&&!moving)ctx.translate(0,-1.6*(1+Math.sin(t*4+u.slot)))
  }
  if(thrust&&!reducedMotion.matches){
    const load=jadeEase(f*3)-jadeEase((contact+.15)/.12)
    const push=jadeEase((contact+.14)/.14)-jadeEase((contact-.09)/.23)
    ctx.rotate(-.12*load+.08*push)
    ctx.scale(1,1-.06*load)
  }
  if(casting||parry)glow(0,-57,99,rgba(u.color,.75))
  if(hit&&!dead)ctx.filter='brightness(1.65)'
  if(u.instinct==='qinglong'&&!dead)dragonSpirit(u,t,h)
  if(u.phantomUntil>t&&!dead&&!casting&&motion.naturalWidth&&!reducedMotion.matches){
    const [track,cell]=keyframe(u,a,f,moving)
    ctx.save()
    ctx.globalAlpha=.46*Math.min(1,(u.phantomUntil-t)*4)
    ctx.filter='brightness(1.5) saturate(.55) hue-rotate(-40deg)'
    ctx.drawImage(motion,cell*340,track*256,340,256,-w/2-49,-h*246/256-13,w,h)
    ctx.restore()
  }
  if(u.avatarUntil>t)divineAura(h,t,u.avatarUntil-t)
  if(u.art?.phoenix&&!dead)hwarangFeathers(u,t,h,a==='ultimate'?f:0)
  if(a==='ultimate'&&u.art?.phoenix&&u.art.ultimate?.naturalWidth){
    drawHwarangLeap(u,f,w,h)
  }else if(u.avatarUntil>t&&u.art.ultimate?.naturalWidth){
    const [track,cell]=keyframe(u,a,f,moving)
    const index=frame>=0?12+frame:track*6+cell
    ctx.drawImage(u.art.ultimate,index%4*340,Math.floor(index/4)*256,340,256,-w/2,-h*246/256,w,h)
    divineMace(index,h)
  }else if(a==='ultimate'&&u.skillReferences.ultimate.execution&&u.art.ultimate?.naturalWidth){
    const age=t-u.since,hit=u.skillReferences.ultimate.delay
    const cell=age<.25?0:age<hit?1:age<hit+.16?2:3
    ctx.drawImage(u.art.ultimate,cell*340,0,340,256,-w/2,-h*246/256,w,h)
    executionOrb(u,cell,h,age,hit,dash)
  }else if(a==='ultimate'&&u.skillReferences.ultimate.wrath&&u.art.ultimate?.naturalWidth){
    const age=t-u.since,{slash,wave}=u.skillReferences.ultimate.wrath
    const i=age<.19?0:age<.47?1:age<.83?2:age<1.15?3:age<slash-.12?4:age<slash?5:age<wave+.1?6:7
    // Match the hat-to-boot scale, excluding the raised blade. Pivot stays at the boot line.
    const zoom=[1.15,1.17,1.19,1.18,1.19,1.16,1.19,1.13][i]
    ctx.drawImage(u.art.ultimate,i%4*340,Math.floor(i/4)*256,340,256,-w*zoom/2,-h*zoom*246/256,w*zoom,h*zoom)
  }else if(a==='ultimate'&&u.skillReferences.ultimate.cocktail&&u.art.ultimate?.naturalWidth){
    drawCocktail(u,t-u.since,w,h)
  }else if(a==='ultimate'&&u.skillReferences.ultimate.storm&&u.art.ultimate?.naturalWidth){
    drawInquisitor(u,f,w,h)
  }else if(a==='ultimate'&&u.skillReferences.ultimate.hymn&&u.art.ultimate?.naturalWidth){
    drawSiren(u,f,w,h)
  }else if(a==='ultimate'&&u.art.ultimate?.naturalWidth&&!reducedMotion.matches){
    if(u.element==='Gravity')drawGravitySlam(u,t-u.since,w,h)
    else drawOnslaught(u,t-u.since,w,h)
  }else if(thrust&&!hit&&!parry&&motion.naturalWidth){
    // Use the horizontal blade pose instead of cycling through the overhead slash.
    const cell=contact<-.12?0:contact<.21?3:contact<.31?4:0
    ctx.drawImage(motion,cell*340,256,340,256,-w/2,-h*246/256,w,h)
  }else if(frame<0&&motion.naturalWidth){
    const [track,cell]=keyframe(u,a,f,moving)
    if(!reducedMotion.matches&&u.role==='Assassin'&&(attacking||casting||moving)){
      for(let i=3;i>0;i--){
        ctx.globalAlpha=(4-i)*.075
        ctx.drawImage(motion,cell*340,track*256,340,256,-w/2-i*13,-h*246/256,w,h)
      }
      ctx.globalAlpha=1
    }
    ctx.drawImage(motion,cell*340,track*256,340,256,-w/2,-h*246/256,w,h)
  }else if(actions.naturalWidth){
    ctx.drawImage(actions,0,row*288,340,288,-w/2,-h*278/256,w,h*288/256)
  }
  if(!dead&&u.awakenedUntil>t)jadeOrbit(u,t,h)
  if(u.orbHits&&a==='idle'&&!moving&&!hit&&!parry){
    const power=u.orbHits%5
    // Palm position relative to the idle sprite's boot pivot.
    ctx.translate(h*56/256,-h*107/256)
    glow(0,0,17+power*5,'#48e6ffac')
    for(let i=0;i<power;i++){
      const angle=2*Math.PI*i/5+(reducedMotion.matches?0:t*3)
      sparkle(Math.cos(angle)*14,Math.sin(angle)*14,4,'#ecffff')
    }
  }
  if(u.instinct==='qinglong'&&a==='idle'&&!moving&&!hit&&!parry){
    const pulse=reducedMotion.matches?0:Math.sin(t*4)
    const power=u.awakenedUntil>t?5:u.spirit
    glow(h*.29,-h*.30,9+3*power+pulse*3,'#40ffd9dc')
    sparkle(h*.29,-h*.30,3+power+pulse,'#fff5a2')
  }
  ctx.restore()
  if(dead)return
  if(u.commandUntil>t&&u.commandTarget.hp){
    const v=u.commandTarget
    ctx.save()
    effectOrigin(v.x,v.y-heightOf(v,t)*.75)
    glow(0,0,24,'#ff8025')
    for(let i=0;i<5;i++){
      ctx.rotate(Math.PI*2/5)
      oval(0,-7,4,6,'#ffdf61')
    }
    oval(0,0,4,4,'#fffce1')
    ctx.restore()
  }
  if(moving&&!reducedMotion.matches){
    for(let i=1;i<=3;i++){
      const age=(t*2+i/3)%1
      oval(u.x-u.vx*age*.31,u.y-8*age,14*age,5*age,rgba('#fff0cb',.64*(1-age)))
    }
  }
  if(u.honorUntil>t&&u.honorShield>0){
    ctx.save();effectOrigin(u.x,u.y-59)
    oval(0,0,70,78,'#24ffc433')
    oval(0,0,70,78,'#50f9b8',3)
    oval(0,0,66,74,'#ffe59a',1)
    ctx.restore()
  }
  if(u.tideUntil>t&&u.tideShield>0){
    oval(u.x,u.y-58,63,72,'#16cef427')
    oval(u.x,u.y-58,63,72,'#94fffc',2)
    sparkle(u.x+45,u.y-108,10,'#eaffff')
  }
  if(u.sirenUntil>t)blessingFish(u,t)
  if(u.aegisUntil>t&&u.aegisHp>0)holyAegis(u,h,t)
  if(attacking&&u.avatarUntil>t&&!reducedMotion.matches){
    ctx.save();ctx.translate(u.x,u.y-h*.46);ctx.scale(dir/aspect,1)
    ctx.globalAlpha=1-f
    steelArc(h*.68,-1.8,.18+f*.62,'#ffbb24',20)
    steelArc(h*.68,-1.3,.18+f*.62,'#fff6be',5)
    ctx.restore()
  }
  if(u.instinct==='aegis'&&u.barrier>0){
    oval(u.x,u.y-60,62,73,'#ffc83b33')
    oval(u.x,u.y-60,62,73,'#ffdc70',3)
  }
  if(parry||u.shield>t){
    oval(u.x,u.y-60,62,73,'#70eaff40')
    oval(u.x,u.y-60,62,73,'#c2f8ff',2.5)
  }
  if((attacking||a==='skill'&&!thrust&&!u.skillReferences.active.chain&&u.originStar>=3&&f>.34)&&!u.ranged&&!hit&&u.role!=='Tank'){
    ctx.save();ctx.translate(u.x,u.y-58);ctx.scale(1/aspect,1)
    ctx.globalAlpha=1-f*f
    if(u.instinct==='qinglong'){
      ctx.scale(dir,1)
      if(attacking&&u.turn%3===0)ctx.rotate(.76)
      steelArc(h*.82,-1.5,.2+f*.54,'#26ffc0',18)
      steelArc(h*.82,-1.5,.2+f*.54,'#fff9bc',5)
    }else if(u.skillReferences.active.lineLength){
      if(attacking)streak(dir*34,-2,dir*114,0,.06,'#fff3c6')
    }else slash(dir,u.color,f,casting||u.boss)
    if(u.role==='Assassin'){
      ctx.scale(1,-1);ctx.rotate(.6)
      slash(dir,'#a975ff',f,false)
    }
    ctx.restore()
  }
  if(u.role==='Tank'&&attacking&&!(u.avatarUntil>t)){
    ctx.save();ctx.globalAlpha=1-f
    oval(u.x+dir*(68+f*57),u.y-54,10+f*12,29+f*48,u.element==='Light'?u.color:'#a6efff',4)
    ctx.restore()
  }
}
// Keep the red health fill independent of rank. Pips also distinguish grades without color.
function enemyFrameBar(x,y,w,grade){
  const {color,rank}=monsterGrades[grade]
  ctx.save()
  ctx.translate(x,y+2.5)
  ctx.fillStyle='#0a1326'
  ctx.strokeStyle=color
  ctx.lineWidth=rank?2:1
  ctx.beginPath()
  for(const side of [1,-1]){
    ctx.lineTo(side*(w/2+2),-side*5)
    ctx.lineTo(side*(w/2+7),0)
    ctx.lineTo(side*(w/2+2),side*5)
  }
  ctx.closePath();ctx.fill();ctx.stroke()
  for(let i=0;i<rank;i++){
    const px=-w/2-6-i*9
    ctx.fillStyle=color;ctx.strokeStyle='#0a1326'
    ctx.beginPath();ctx.moveTo(px,-8);ctx.lineTo(px+6,0)
    ctx.lineTo(px,8);ctx.lineTo(px-6,0);ctx.closePath()
    ctx.fill();ctx.stroke()
  }
  ctx.restore()
}
function drawStatus(u,t,units,panels){
  if(!u.hp)return
  // Keep the bar above the crown as the caster rises.
  const ult=u.skillReferences?.ultimate
  const airborne=u.action==='ultimate'&&u.until>t&&(ult?.hymn||ult?.barrage||ult?.storm||u.art?.phoenix)
  const lift=airborne?ultimateLift(u,(t-u.since)/(u.until-u.since)):0
  const h=heightOf(u,t),y=u.y-h-4-lift
  const w=u.boss?110:u.grade==='miniboss'?92:u.elite?78:65
  const warning=u.enemy&&(u.cast||(u.celPose&&u.busy>t&&{name:u.boss?'':u.skill}))
  // Avoid drawing a bar across a neighbor's face when two lanes intersect.
  const covered=u.enemy&&panels.some(p=>u.x+85>p.left&&u.x-85<p.right&&y-28<p.bottom)
  const clearance=portraitBattle?120:88
  const blocked=at=>units.some(v=>v!==u&&v.hp&&Math.abs(v.x-u.x)<clearance&&at>v.y-heightOf(v,t)-19&&at<v.y+8)
  const crowded=covered||blocked(y)
  // Frontliners can also stand directly behind a boss's feet.
  const side=u.boss&&crowded&&blocked(u.y+8)&&u.x<960
  const x=side?u.x+150:u.x
  const barY=side?u.y-h*.45:crowded?u.y+8:y
  if(side){
    ctx.beginPath();ctx.moveTo(u.x+37,barY+25);ctx.lineTo(x-w/2-23,barY+3)
    ctx.strokeStyle=monsterGrades.boss.color;ctx.lineWidth=2;ctx.stroke()
  }
  if(u.enemy||u.hp<u.max){
    if(u.enemy)enemyFrameBar(x,barY,w,u.grade)
    else{ctx.fillStyle='#0e1930';ctx.fillRect(x-w/2-2,barY-2,w+4,9)}
    ctx.fillStyle=u.enemy?'#ff6365':'#51f296';ctx.fillRect(x-w/2,barY,w*u.hp/u.max,5)
  }
  if(u.instinct==='spiritOrb'||u.instinct==='qinglong'&&!(u.awakenedUntil>t||u.wrathUntil>t)){
    const orb=u.instinct==='spiritOrb',power=orb?(u.orbHits||0)%5:u.spirit
    for(let i=0;i<5;i++){
      const px=x+13*(i-2)
      oval(px,barY+11,5,5,'#062636')
      oval(px,barY+11,3,3,i<power?(orb?u.color:'#56ffc7'):'#657489')
    }
  }
  if(u.gravity){
    for(let i=0;i<5;i++){
      const px=x+9*(i-2)
      oval(px,barY+10,4,4,'#140b26')
      if(i<u.gravity)oval(px,barY+10,3,3,'#dfabff')
    }
  }
  if(u.shock){
    for(let i=0;i<u.shock;i++)sparkle(x+12*i-6,barY+(u.gravity?21:11),7,'#5dfaff')
  }
  let status=u.escapeAt?'Escape '+Math.ceil(u.escapeAt-t)+'s':u.hunter?'Crystal hunter':''
  if(u.frozenUntil>t)status='Freeze '+Math.ceil(u.frozenUntil-t)+'s'
  else if(u.chillStacks)status='Chill ×'+u.chillStacks
  else if(u.stun>t)status=u.boss?'Break':'Stun'
  else if(u.awakenedUntil>t)status='Awakening '+Math.ceil(u.awakenedUntil-t)+'s'
  else if(u.avatarUntil>t)status=u.ult+' '+Math.ceil(u.avatarUntil-t)+'s'
  else if(u.taunt>t||u.challengedUntil>t&&u.challenger.hp)status='Taunt'
  else if(warning?.name)status=warning.name
  else if(u.slowUntil>t)status='Slow'
  else if(readyEscort(u,t))status=u.name+' · Guarded'
  else if(u.flanker&&backSlot(u.focus?.slot))status='Flank'
  else if(u.sirenUntil>t)status='DMG + SPD ↑'
  else if(u.hasteUntil>t)status='ATK SPD ↑'
  else if(u.blindUntil>t)status='Blind'
  else if(u.markedUntil>t)status='Marked'
  else if(u.weakenedUntil>t)status='Weaken'
  else if(u.exposedUntil>t||u.fangUntil>t)status='DEF ↓'
  else if(u.poison?.ticks)status=u.poison.burn?'Burn':'Poison'
  else if(u.instinct==='fortify'&&u.hp<u.max*.5)status='Guard'
  else if(u.instinct==='resolve'&&u.hp<u.max*.6)status='ATK ↑'
  const statusY=crowded?barY+(u.gravity?34:24):y-6
  if(status)label(status,u.enemy?clamp(x,145,1055):x,statusY,warning?'#ffd485':u.stun>t?'#deb7ff':'#fff9df',warning?21:16)
  else if(u.enemy&&u.grade!=='normal')label(u.name,x,statusY-1,monsterGrades[u.grade].color,17)
}
// Barrel offsets in the 340×256 attack cells, relative to the foot pivot.
function flintlock(u,x,y,targetX,targetY,f,heavy=false,secondShot=false){
  const dir=targetX>=x?1:-1
  const height=heightOf(u)
  const [forward,up]=u.heroDefinitionId==='zarek'?(secondShot?[102,85]:[126,88]):[79,109]
  const mx=x+dir*Math.min(height*forward/256/aspect,Math.abs(targetX-x)*.8)
  const my=y-height*up/256
  const dx=(targetX-mx)*aspect,dy=targetY-my
  ctx.save()
  effectOrigin(mx,my)
  ctx.rotate(Math.atan2(dy,dx))
  if(!reducedMotion.matches){
    ctx.globalAlpha=1-f
    for(let i=0;i<4;i++)oval(6+f*32+i*5,-f*(12+i*8),6+12*f,7+10*f,'#ded9ca66')
    if(f<.48){
      glow(9,0,52,'#ff8a19')
      for(let i=-2;i<=2;i++)streak(0,0,64-16*Math.abs(i),i*11,.18,'#ffca47')
      streak(0,0,43,0,.22,'#fffde3')
    }
    ctx.globalAlpha=1
  }
  const r=heavy?12:5
  ctx.translate(Math.hypot(dx,dy)*f,0)
  glow(0,0,r*3,'#ff7f11')
  streak(0,0,-Math.min(45,Math.hypot(dx,dy)*f),0,.11,'#ffbc48')
  oval(0,0,r,r,'#392933')
  oval(-r*.3,-r*.35,r*.4,r*.3,'#fff2bb')
  ctx.restore()
}
function projectile(s,t){
  if(!s.travel||t<s.at||!s.v.hp)return
  const f=clamp((t-s.at)/(s.impact-s.at),0,1)
  if(usesFlintlock(s.u))return flintlock(s.u,s.x,s.y+68,s.v.x,s.v.y-54,f,s.skill,s.hitIndex===1)
  if(s.u.art?.phoenix)return hwarangArrow(s,f)
  const dx=s.v.x-s.x,dy=s.v.y-54-s.y
  const flask=s.u.heroDefinitionId==='pippa'
  const arc=flask?78:s.u.role==='Archer'||s.u.sniper?54:16
  let x=s.x+dx*f,y=s.y+dy*f-4*arc*f*(1-f)
  if(flask){
    // Release at the glove in attack frame 4, keeping the same impact point.
    const scale=heightOf(s.u,t)/256
    x+=Math.sign(dx)*Math.min(Math.abs(dx),80*scale/aspect)*(1-f)
    y+=(68-104*scale)*(1-f)
  }
  ctx.save();effectOrigin(x,y)
  if(flask){
    const liquid=s.skill?'#c562ff':'#90ee38'
    ctx.rotate(f*6.28+.45)
    glow(0,0,25,liquid)
    ctx.fillStyle='#bb7637';ctx.fillRect(-4,-16,8,6)
    ctx.fillStyle='#cdfaff';ctx.fillRect(-5,-11,10,5)
    oval(0,0,9,9,liquid)
    oval(0,0,9,9,'#eaffff',2)
    oval(-3,-4,3,2,'#ffffff')
    ctx.restore();return
  }
  if(s.u.armored){
    ctx.translate(0,45)
    glow(0,0,64,'#ff4330')
    oval(0,0,47,14,'#ffbc65',3)
    for(let i=-2;i<=2;i++)streak(i*9,0,i*12,-65+Math.abs(i)*17,.16,'#ff622b')
    ctx.restore();return
  }
  ctx.rotate(Math.atan2(dy-4*arc*(1-2*f),dx*aspect))
  if(s.u.enemy){enemyProjectile(s.u,f);ctx.restore();return}
  if(s.u.element==='Water'){
    glow(0,0,36,'#1fcaff')
    oval(0,0,12,12,'#1e91de')
    oval(0,0,12,12,'#acffff',2)
    oval(3,-4,5,3,'#ffffff')
    for(let i=1;i<=5;i++)oval(-i*10,6*Math.sin(f*12+i),6-i,6-i,'#84fcff',1.6)
    ctx.restore();return
  }
  if(s.skill&&s.u.originStar===3&&s.u.role==='Assassin'){
    glow(0,0,43,'#7746c9')
    ctx.scale(.81,Math.cos(f*16)*.7)
    ctx.fillStyle='#201039';ctx.fill(raven)
    ctx.restore();return
  }
  if(s.skill&&s.u.originStar===3&&s.u.role==='Archer'){
    for(let i=0;i<6;i++){
      ctx.save()
      ctx.translate(-25-i*19,Math.sin(i*4+f*12)*(5+i*3))
      ctx.rotate(i*4+f*9);ctx.scale(.58,.58)
      ctx.fillStyle=i%2?'#c4ff77':'#66f9c0';ctx.fill(leaflet)
      ctx.restore()
    }
    ctx.rotate(-Math.PI/2)
    comet(0,-10,0,136,'#38ed97')
    ctx.fillStyle='#eeffb2';ctx.fill(groveArrow)
    ctx.restore();return
  }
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


function roccoFlight(e,age){
  if(reducedMotion.matches||age<0||age>1)return
  const a=e.unit,b=e.target,f=Math.sin(Math.PI*age)
  ctx.save()
  ctx.translate(a.x+(b.x-a.x)*f,a.y-94+(b.y-a.y)*f-60*f)
  ctx.scale((b.x<a.x?-1:1)*(age>.5?-1:1)/aspect,1)
  const flap=Math.sin(age*Math.PI*14)
  glow(0,0,34,'#ffd67099')
  oval(-12,3,16,4,'#2c63be')
  oval(0,0,12,8,'#d72424')
  oval(9,-6,8,8,'#ff4931')
  oval(16,-5,4,4,'#ffcc58')
  oval(11,-8,2,2,'#24111c')
  ctx.rotate(flap)
  oval(-9,-3,15,6,'#298be6')
  oval(-6,-3,10,4,'#ffcf36')
  ctx.restore()
}
function castEffect(e,age,events){
  if(e.unit.instinct==='hwarang')return
  if(e.unit.instinct==='spiritOrb'){
    if(e.kind==='ultimate')executionSoul(e,age)
    return
  }
  if(e.unit.instinct==='qinglong')return // Drawn just behind the caster.
  if(e.unit.heroDefinitionId==='pippa')return
  if(e.hymn||e.unit.skillReferences.active.aegis||e.unit.skillReferences.active.chain)return
  if(e.blessing){
    if(age<e.duration&&!reducedMotion.matches){
      const f=age/e.duration,x=e.x+(e.target.x-e.x)*f
      const y=e.y+(e.target.y-e.y)*f-85-70*Math.sin(f*Math.PI)
      ctx.save();effectOrigin(x,y)
      glow(0,0,46,'#28e5ff')
      sparkle(0,0,21,'#fffaad')
      ctx.restore()
    }
    return
  }
  if(e.kind==='skill'&&e.unit.heroDefinitionId==='zarek'){
    if(age<.42&&!reducedMotion.matches){
      const x=e.x-e.dir*30/aspect,y=e.y-103
      const pulse=Math.sin(Math.PI*age/.42)
      ctx.save();effectOrigin(x,y)
      glow(0,0,42*pulse,'#62efbe')
      sparkle(0,0,23*pulse,'#ffe9a6')
      ctx.restore()
    }
    return
  }
  if(usesFlintlock(e.unit)||e.area&&e.unit.role==='Tank')return
  const h=e.unit,style=abilityStyle(e),ult=e.kind==='ultimate'
  if(ult&&h.skillReferences.ultimate.flurry&&!reducedMotion.matches)return
  if(e.gravity&&!reducedMotion.matches)return gravityCast(e,age)
  if(e.barrage&&!reducedMotion.matches){
    if(h.hp)onslaughtEffect(e,age,events)
    return
  }
  const f=age/(style.life+(ult?.14:0))
  if(f>=1)return
  if(e.line&&!reducedMotion.matches)return spearTrail(e,age)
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
    if(!ult){ctx.translate(62,0);ward(f)}
  }else if(h.role==='Mage'&&!ult){
    if(h.element==='Light'){
      glow(48,-6,38,'#ffcb49')
      sparkle(48,-6,26,'#fffde7')
    }else{
      for(const [i,m] of e.targets.entries()){
        const drop=clamp((age-.06*i)/.14,0,1)
        if(drop===0||drop===1)continue
        comet((m.x-e.x)*aspect*dir+80*(1-drop),m.y-e.y-245*(1-drop),.32,138,'#d787ff')
      }
    }
  }else if(h.role==='Warrior'&&!ult){
    for(const side of [1,-1]){
      const swing=clamp((age-(side===1?.06:.22))/.26,0,1)
      if(swing<=0||swing>=1)continue
      ctx.save();ctx.scale(1,side)
      ctx.rotate(-1.35+2.8*swing)
      for(let i=0;i<6;i++){
        ctx.rotate(-.19)
        firePlume(94,0,24-i*2,66-i*7,swing*10+i,h.element==='Light')
      }
      ctx.restore()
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
  if(tier>=3){
    heroImpact(e,f)
  }else if(tier===1){
    if(e.kind==='heal')sparkle(0,-52*f,28,'#a3ffd6')
    else streak(-58,27,136,-69,.043,'#fff6ce')
  }else if(e.kind==='heal'){
    sigil(0,54,67+f*14,'#ffdc6f',f*2)
    for(let i=-2;i<=2;i++){
      const x=26*i,y=33-114*f-27*Math.cos(4*i)
      glow(x,y,27,'#ffeb84')
      ctx.fillStyle='#fffee2';ctx.fillRect(x-3,y-10,6,20);ctx.fillRect(x-10,y-3,20,6)
    }
  }else if(usesFlintlock(e.source)){
    glow(0,0,70,'#ff8727')
    sparkle(0,0,48*(1-f),'#fff7c7')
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
  const {tier}=abilityStyle(e)
  if(tier===1||reducedMotion.matches)return
  if(tier>=3)return heroImpact(e,f)
  ctx.save()
  ctx.rotate(f*1.2)
  steelArc(80,-2,1,e.color,10)
  ctx.rotate(Math.PI)
  steelArc(80,-2,1,'#ffeca5',6)
  for(let i=0;i<3;i++)streak(-75,30*i-30,155,-55,.026,e.color)
  ctx.restore()
}
// A hit's angle and radius stay fixed throughout its lifetime. Keep doubles
// so the animated positions match the original Math.sin/cos calculations.
function burstOffsets(e,radius,count){
  let offsets=mobileFX.bursts.get(e)
  if(!offsets){
    offsets=new Float64Array(count*2)
    for(let i=0;i<count;i++){
      const angle=i*2.4+e.at,r=radius*(.4+(i%4)*.25)
      offsets[2*i]=Math.sin(angle)*r
      offsets[2*i+1]=Math.cos(angle)*r
    }
    mobileFX.bursts.set(e,offsets)
  }
  return offsets
}
function burst(e,age){
  if(e.skill&&e.source?.instinct==='qinglong'&&!reducedMotion.matches)return jadeImpact(e,age)
  const style=abilityStyle(e)
  const f=clamp(age/(e.rapidHit?.2:e.ult?style.life:.36),0,1)
  if(f>=1)return
  const heal=e.kind==='heal',parry=e.kind==='parry'
  ctx.save();ctx.translate(e.x,e.y-58);ctx.scale(1/aspect,1)
  ctx.globalAlpha=(1-f)**1.5
  const radius=e.rapidHit?49:e.ult?132*style.size:e.skill?93*style.size:parry?93:62
  const halo=e.source?.element==='Gravity'?.36:heal&&e.source?.heroDefinitionId==='pippa'?.48:e.ult&&e.source.element==='Light'?.55:1
  const pistolHit=e.kind==='hit'&&usesFlintlock(e.source)
  const color=pistolHit?'#ff9036':e.color
  glow(0,0,radius*halo,color,true)
  if(e.skill||parry){
    if(style.tier<3||parry)oval(0,0,radius*f,radius*f,'#ffffee',4*(1-f))
    if(e.cut&&!reducedMotion.matches)cutImpact(e,f)
    else if(e.ult&&!e.rapidHit&&!pistolHit&&e.source.element!=='Lightning')finisher(e,f)
  }
  const sparks=reducedMotion.matches?0:e.rapidHit?6:e.skill||e.ult?style.sparks:7
  const offsets=mobileFX&&sparks?burstOffsets(e,radius,sparks):null
  for(let i=0;i<sparks;i++){
    let dx,dy
    if(offsets){
      dx=offsets[2*i]
      dy=offsets[2*i+1]
    }else{
      const angle=i*2.4+e.at,r=radius*(.4+(i%4)*.25)
      dx=Math.sin(angle)*r
      dy=Math.cos(angle)*r
    }
    if(heal)oval(dx*.5,dy*.6-f*92,4,4,'#c8ffdc')
    else if(style.tier>=3&&e.skill)oval(dx*f,dy*f-30*f,2,3,i%2?'#fffddb':e.color)
    else streak(dx*f,dy*f,dx*.55,dy*.55,.06,i%2?'#fffddb':color)
  }
  ctx.restore()
}
function banner(e,age,y){
  if(mobileFX&&age>=1.09)return
  const h=e.unit,artwork=h.art.portrait,{tier}=abilityStyle(e)
  if(tier===1){
    if(age<.74)label(e.text,clamp(e.x,124,1076),e.y-168,'#ffe4ac',22)
    return
  }
  ctx.save()
  ctx.globalAlpha=clamp(Math.min(age*9,(1.09-age)*6),0,1)
  ctx.translate(600,y)
  ctx.scale(Math.min(1.25,1/aspect),Math.min(1.25*aspect,1))
  if(tier===2)ctx.scale(.84,.84)
  if(tier>=3&&!reducedMotion.matches){
    const sweep=clamp(age*3,0,1)
    for(const sign of [-1,1]){
      streak(-216,sign*39,430*sweep,0,.011,h.color)
      sparkle(-216+sweep*430,sign*39,13,'#fff4af')
    }
  }
  let g=mobileFX?.banner
  if(!g){
    g=ctx.createLinearGradient(-272,0,272,0)
    for(const [at,color] of [[0,'#09153300'],[.19,'#0e1730'],[.55,'#091838'],[1,'#08152d00']])g.addColorStop(at,color)
    if(mobileFX)mobileFX.banner=g
  }
  ctx.fillStyle=g;ctx.fillRect(-272,-36,544,72)
  ctx.fillStyle=h.color
  ctx.fillRect(-180,-37,336,2);ctx.fillRect(-150,36,340,2)
  if(artwork.naturalWidth){
    ctx.save();ctx.beginPath();ctx.moveTo(-167,-36);ctx.lineTo(-32,-36)
    ctx.lineTo(-71,36);ctx.lineTo(-206,36);ctx.clip()
    ctx.drawImage(artwork,-237,h.visualReferences.bannerY,214,286)
    ctx.restore()
  }
  ctx.textAlign='center'
  ctx.fillStyle='#ffdb77';ctx.font='15px Georgia'
  ctx.fillText('★ '.repeat(tier).trim(),72,-12)
  ctx.fillStyle='#fff1c7';ctx.font='bold 27px Georgia'
  ctx.shadowColor='#061128';ctx.shadowBlur=4;ctx.fillText(e.text,72,21,224)
  ctx.restore()
}
// Include the fraction of a tick already accumulated between physics updates.
function paint(scene=game,surface=canvas,t=scene.time+Math.min(scene.elapsed,TICK),ending){
  ctx=surface.getContext('2d')
  if(mobileBattle&&surface===canvas&&scene===game)mobileFX=mobileEffectsFor(scene)
  try{drawScene(scene,surface,t,ending)}
  finally{mobileFX=null;ctx=null}
}
// Keep atmospheric particles behind warnings and out of the combat lanes.
function roomAtmosphere(room,t,storm,top){
  if(!room)return
  if(storm){
    ctx.save()
    const sky=ctx.createLinearGradient(0,top,0,640)
    sky.addColorStop(0,'#02072dd9')
    sky.addColorStop(1,'#09479740')
    ctx.fillStyle=sky
    ctx.fillRect(0,top,1200,640-top)
    ctx.restore()
  }
  if(reducedMotion.matches)return
  const snow=room.particles==='snow',embers=room.particles==='embers'
  ctx.save()
  for(let i=0;i<(storm?130:42);i++){
    const speed=(storm?.42:embers?.22:snow?.12:.06)*(1+i%5*.19)
    const f=(i*.618+t*speed)%1
    const x=storm?(i*317+1200-f*600)%1200:(i*317)%1200+Math.sin(i+t*.85)*(snow?26:12)
    const y=storm?top+(440-top)*f:320*(snow?f:1-f)
    const r=.8+i%4*.48
    ctx.globalAlpha=Math.sin(f*Math.PI)*.78
    if(storm)streak(x,y,-6*r,4*r,.09,room.color)
    else oval(x,y,r,embers?r*1.85:r,room.color)
    if(i%4===0&&!snow)glow(x,y,8,room.color)
  }
  ctx.restore()
}
function drawScene(game,canvas,t=game.time,ending){
  // The canvas covers the whole arena. Only the combat lanes use the compact portrait layout.
  let layout=mobileFX?.layout
  if(layout&&(layout.width!==innerWidth||layout.height!==innerHeight||layout.portrait!==phonePortrait.matches))layout=null
  const view=layout?.view??canvas.getBoundingClientRect()
  const field=layout?.field??(canvas.id==='field'?battleBounds.getBoundingClientRect():view)
  const width=view.width||1200,height=view.height||580,laneHeight=field.height||height
  portraitBattle=canvas.id==='field'&&phonePortrait.matches
  aspect=(width/1200)/(laneHeight/580)
  const resolution=Math.max(1,Math.min(2,Math.ceil(width*devicePixelRatio/1200)))
  const pixels=Math.round(580*resolution*height/laneHeight)
  if(canvas.width!==1200*resolution)canvas.width=1200*resolution
  if(canvas.height!==pixels)canvas.height=pixels
  ctx.resetTransform()
  ctx.clearRect(0,0,canvas.width,canvas.height)
  const sy=pixels/height
  ctx.setTransform(resolution,0,0,sy*laneHeight/580,0,sy*(field.top-view.top))
  roomAtmosphere(game.stage.room,t,game.stage.invasion==='hunt'&&game.foes[0]?.rage,(view.top-field.top)*580/laneHeight)
  const depth=u=>{
    if(u.dragon)return 0
    if(circling(u,t))return cutPose(u,t-u.since).y
    if(u.action==='ultimate'&&u.until>t&&u.skillReferences?.ultimate?.barrage)return u.y+1
    return u.y
  }
  const units=[...game.allies,...game.foes].sort((a,b)=>depth(a)-depth(b))
  const ult=game.events.findLast(e=>e.kind==='ultimate')
  const impact=game.events.findLast(e=>!e.rapidHit&&(e.ult&&e.kind==='hit'||e.heavy||e.kind==='parry'||e.critical))
  ctx.save()
  for(const e of game.events)if(e.wrath)dragonField(e,t-e.at)
  if(ult&&!ult.wrath&&!ult.hymn&&!ult.storm&&!ult.cocktail)ultimateField(ult,t-ult.at,game)
  for(const e of game.events)if(e.storm)judgementField(e,t-e.at)
  for(const e of game.events)if(e.hymn)drawHymn(e,t-e.at)
  bossField(game,t)
  const gorath=game.foes[0]
  if(gorath.rocks)for(const area of gorath.rocks){
    const progress=clamp(1-(gorath.impactAt-t)/1.4,0,1)
    drawBlast(area,progress,false,gorath)
    if(!reducedMotion.matches&&progress>.6){
      const fall=(progress-.6)/.4
      ctx.save()
      ctx.translate(area.x,area.y-390*(1-fall*fall))
      ctx.scale(2.5/aspect,2.5)
      ctx.rotate(4*fall)
      ctx.fillStyle='#544346';ctx.fill(redrockDebris)
      ctx.strokeStyle='#ffce75';ctx.lineWidth=2;ctx.stroke(redrockDebris)
      ctx.restore()
    }
  }
  if(game.crystal){
    const c=game.crystal
    ctx.save()
    ctx.translate(c.x,c.y)
    ctx.scale(1/aspect,1)
    sigil(0,0,58,'#bc94ff',reducedMotion.matches?0:t)
    glow(0,-57,86,c.hit>t?'#ff6579':'#a07bff')
    ctx.fillStyle='#131632';ctx.fillRect(-42,-136,84,10)
    ctx.fillStyle='#c5a1ff';ctx.fillRect(-40,-134,80*c.hp/c.max,6)
    ctx.translate(0,-18+(reducedMotion.matches?0:Math.sin(t*3)*5))
    ctx.filter='hue-rotate(55deg)'
    crystal(.95)
    ctx.restore()
  }
  for(const e of game.events)if(e.kind==='blast'&&t-e.at<.48){
    const f=(t-e.at)/.48
    ctx.save();ctx.globalAlpha=1-f*f;drawBlast(e.area,f,true,e.unit);ctx.restore()
  }
  for(const e of game.events)if(e.pulse)enemyImpact(e,t-e.at)
  if(impact&&!reducedMotion.matches){
    const force=clamp(1-(t-impact.at)*6,0,1)*(soulExecutionHit(impact)?12:impact.ult?abilityStyle(impact).shake:4)
    ctx.translate(Math.sin(t*131)*force,Math.cos(t*97)*force)
  }
  for(const e of game.events)if(e.kind==='stormBolt')lightningImpact(e,t-e.at)
  // Interpolate movement between 60 Hz physics ticks, including at 2x and
  // during hit slowdown. The simulation remains the only source of damage.
  const remainder=clamp(1-game.elapsed/TICK,0,1)
  const dragonCasts=game.guardian&&game.events.filter(e=>e.unit===game.guardian&&(e.fang||e.wrath)&&t-e.at<e.duration)
  if(dragonCasts?.length){
    // Put the caster in front of the spirit, leaving the hands and guandao visible.
    units.splice(units.indexOf(game.guardian),1)
    units.push(game.guardian)
  }
  for(const draw of [drawGround,drawUnit])for(const u of units){
    if(draw===drawUnit&&u===game.guardian&&u.hp)for(const e of dragonCasts)if(e.wrath)dragonCast(e,t-e.at)
    ctx.save()
    if(u.hp&&u.prevX!==undefined)ctx.translate((u.prevX-u.x)*remainder,(u.prevY-u.y)*remainder)
    draw(u,t)
    if(draw===drawUnit&&u===game.guardian&&u.hp)for(const e of dragonCasts)if(e.fang)fangThrust(e,t-e.at)
    if(draw===drawUnit&&u.hp&&u.frozenUntil>t)drawFrozen(u,t)
    if(draw===drawUnit&&u.surge&&!reducedMotion.matches)tideSplash(u,t)
    if(draw===drawGround&&u.hp){
      const selected=u===game.selectedHero
      const targeted=u.enemy&&game.allies.some(h=>h.hp&&h.order===u)
      if(selected||targeted){
        const color=selected?'#47bcff':'#ffda74'
        ctx.shadowColor=color;ctx.shadowBlur=8
        oval(u.x,u.y,54/aspect,14,selected?'#128aff45':'#ffcd4726')
        oval(u.x,u.y,54/aspect,14,color,4)
      }
    }
    ctx.restore()
  }
  if(game.celestia)celestiaEffects(game,t)
  if(gorath.hp&&gorath.shatter)drawShatterMark(gorath.shatter,t)
  for(const e of game.events)if(e.kind==='iceBreath'&&t-e.at<.82){
    const f=(t-e.at)/.82
    ctx.save()
    ctx.globalAlpha=(1-f)*.7
    const x=e.x-.09*(portraitBattle?620:heightOf(e.unit,t)*2/aspect),y=e.y-heightOf(e.unit,t)*.28
    const end=reducedMotion.matches?0:x*Math.max(0,1-f*3)
    for(let i=-5;i<=5;i++)streak(x,y,end-x,24*i,.07,i%2?'#43e3ff':'#edfaff')
    ctx.restore()
  }
  for(const s of game.shots)projectile(s,game.result?game.time:t)
  for(const e of game.events){
    if(e.kind==='hit'&&e.source.enemy&&!e.dot&&!e.pulse)enemyImpact(e,t-e.at)
    if(e.healer&&t-e.at<.5){
      const f=(t-e.at)*2
      arenaGlow(e.healer.x,e.healer.y-62,66,rgba('#68ffcf',1-f))
      arenaGlow(e.x,e.y-62,88,rgba('#68ffcf',1-f))
    }
    if(e.kind==='jadeEcho'||e.guardian)dragonAssist(e,t-e.at)
    if(e.kind==='spiritOrb'||e.kind==='blink')spiritEffect(e,t-e.at)
    if(e.kind==='rocco')roccoFlight(e,t-e.at)
    if(e.kind==='collapse')gravityCollapse(e,t-e.at)
    if(e.kind==='beam')prismBeam(e,t-e.at)
    if(e.kind==='chainBolt'||e.kind==='discharge')lightningImpact(e,t-e.at)
    if(e.kind==='skill'||e.kind==='ultimate')castEffect(e,t-e.at,game.events)
    if(e.kind==='heal'||e.skill&&!e.ult&&!e.source?.skillReferences?.active.chain&&e.source?.instinct!=='qinglong')spellImpact(e,t-e.at)
    if(e.kind==='heal'&&e.ult&&e.source?.skillReferences?.ultimate?.hymn&&!reducedMotion.matches)hymnRipple(e,t-e.at)
  }
  for(const e of game.events)if(['hit','heal','parry'].includes(e.kind)){
    burst(e,t-e.at)
    if(soulExecutionHit(e))executionImpact(e,t-e.at)
  }
  for(const e of game.events)if(e.kind==='divineSlam')divineImpact(e,t-e.at)
  const panels=layout?.panels??[]
  if(!layout&&game.hudPanels){
    for(const panel of game.hudPanels){
      const r=panel.getBoundingClientRect()
      panels.push({left:(r.left-field.left)*1200/field.width,right:(r.right-field.left)*1200/field.width,
        bottom:(r.bottom-field.top)*580/field.height})
    }
    if(mobileFX&&arenaObserver)mobileFX.layout={view,field,panels,width:innerWidth,height:innerHeight,portrait:phonePortrait.matches}
  }
  for(const u of units)drawStatus(u,t,units,panels)
  const lanes=mobileFX?.lanes??new Map()
  if(mobileFX)lanes.clear()
  for(const e of game.events){
    const age=t-e.at
    if(age>(e.rapidHit?.55:1)||e.kind==='ultimate')continue
    // Invisible numbers still reserve their lane until the event expires.
    if(mobileFX&&e.n&&(e.rapidHit?age>=(e.cut?.36:.55):age>=.85)){
      if(!e.rapidHit)lanes.set(e.unit,(lanes.get(e.unit)||0)+1)
      continue
    }
    if(mobileFX&&!e.n&&e.kind!=='raiseKnight'&&e.kind!=='skill'&&e.kind!=='parry'&&e.kind!=='intercept'&&e.kind!=='evade')continue
    ctx.save()
    ctx.globalAlpha=clamp(1.7-age*2,0,1)
    const damageY=portraitBattle&&e.n&&e.unit?e.y-heightOf(e.unit)-24:null
    if(e.kind==='raiseKnight'){
      label(e.unit.name,e.unit.x,e.unit.y-heightOf(e.unit)-14,e.color,18)
    }else if(e.kind==='skill'||e.kind==='parry'||e.kind==='intercept'||e.kind==='evade'){
      label(e.text||'Parry!',clamp(e.x,e.unit?.celestial||e.text==='Last Judgment'?175:103,e.unit?.celestial||e.text==='Last Judgment'?1025:1097),e.y-185-age*33,e.color,23)
    }else if(e.n&&e.rapidHit){
      ctx.globalAlpha=clamp(((e.cut?.36:.55)-age)*7,0,1)
      const offset=e.cut?74:42
      label(e.n+(e.critical?'!':''),clamp(e.x+(e.rapidHit%2?offset:-offset),42,1158),
        (damageY??e.y-85)-age*(e.cut?240:190),e.critical?'#ffdf70':'#ffe3f5',e.critical?31:25)
    }else if(e.n){
      const lane=lanes.get(e.unit)||0
      lanes.set(e.unit,lane+1)
      const x=clamp(e.x+((lane%2?1:-1)*(39+age*36)),36,1164)
      const color=e.kind==='heal'?'#88ffb4':e.critical?'#ffca44':e.unit.enemy?'#fff8c6':'#ff9279'
      const text=e.kind==='heal'?(e.potion?'Potion +':'+')+e.n:e.n+(e.critical?'!':'')
      label(text,x,(damageY??e.y-60)-age*80-(lane%3)*18,color,(e.critical||e.ult?35:24)+Math.max(0,1-age*6)*10)
    }
    ctx.restore()
  }
  ctx.restore()
  if(ending){
    const {hit,progress,won}=ending
    ctx.save()
    ctx.translate(hit.x,hit.y-heightOf(hit.unit)*.48)
    ctx.scale(1/aspect,1)
    const shade=ctx.createRadialGradient(0,0,65,0,0,380)
    shade.addColorStop(0,'transparent')
    shade.addColorStop(1,'#03091bc9')
    ctx.globalAlpha=Math.min(1,progress*6)
    ctx.fillStyle=shade
    shadeArena()
    const wave=1-(1-progress)**4
    const radius=38+104*wave
    ctx.globalAlpha=(1-wave)*.95
    oval(0,0,radius,radius,won?'#ffdc82':'#ff856e',4)
    ctx.restore()
    return
  }
  if(ult){
    // Tall phones have room between the HUD and the highest spell effects.
    const hudBottom=Math.max((view.top-field.top)*580/laneHeight,...panels.map(p=>p.bottom))
    const bannerY=hudBottom<-120?hudBottom/2:game.stage.boss?156:107
    banner(ult,t-ult.at,bannerY)
  }
  const pulse=game.events.findLast(e=>e.kind==='pulse')
  if(pulse&&t-pulse.at<.85){
    label((pulse.charged?'2× ':'')+pulseName(pulse.unit),600,236,'#fff0ae',30)
  }
}

