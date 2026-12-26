'use strict'
// The emitter owns the rarity. A heal, for example, should use Aria's
// presentation rather than the rarity of the ally receiving it.
const abilityStyles=[
  null,
  {tier:1,life:.38,size:.7,sparks:5,shade:.09,slow:100,shake:2},
  {tier:2,life:.58,size:.86,sparks:9,shade:.26,slow:310,shake:5},
  {tier:3,life:.78,size:1,sparks:14,shade:.47,slow:550,shake:8},
  {tier:4,life:.89,size:1.07,sparks:18,shade:.51,slow:610,shake:8},
  {tier:5,life:.97,size:1.12,sparks:21,shade:.58,slow:460,shake:9}
]
function abilityStyle(e){
  return abilityStyles[(e.source||e.unit).originStar]||abilityStyles[1]
}
// Qinglong is drawn in local jaw coordinates. Both jaws hinge at (0,0).
// Cache the cel shapes, but animate the crest, whiskers and flame tips every frame.
const jadePaths=new Map()
function jadeShape(d,fill,stroke,width=1.6){
  if(!jadePaths.has(d))jadePaths.set(d,new Path2D(d))
  const path=jadePaths.get(d)
  if(fill){ctx.fillStyle=fill;ctx.fill(path)}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(path)}
}
// A lock follows the root immediately. Its middle and tip lag the lunge by different amounts.
function jadeLock(x,y,length,tilt,w,t,bright){
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt)
  const mid=w*Math.sin(t-1.1),tip=w*(1.65*Math.sin(t-2.4)-.55)
  const fill=ctx.createLinearGradient(0,0,-length,0)
  fill.addColorStop(0,bright?'#208677':'#043d46')
  fill.addColorStop(.65,bright?'#36e0aa':'#008779')
  fill.addColorStop(1,'#74ffd374')
  ctx.beginPath();ctx.moveTo(0,w*.4)
  ctx.bezierCurveTo(-length*.29,w*2+mid,-length*.62,tip+1.7*w,-length,tip)
  ctx.bezierCurveTo(-length*.72,tip+w,-length*.45,-2*w+mid,0,-.5*w)
  ctx.fillStyle=fill;ctx.fill()
  ctx.beginPath();ctx.moveTo(-length*.18,mid*.25-w*.24)
  ctx.bezierCurveTo(-length*.48,mid-w*.93,-length*.77,tip+w*1.42,-length,tip)
  ctx.bezierCurveTo(-length*.68,tip+w*1.23,-length*.48,mid-w*1.56,-length*.18,mid*.25-w*.24)
  ctx.fillStyle=bright?'#ceffdf':'#57f6c6';ctx.fill()
  ctx.restore()
}
function jadeHead(x,y,dir,size,angle,open,t,opacity){
  if(opacity<=0||size<=0)return
  ctx.save();effectOrigin(x,y);ctx.rotate(angle);ctx.scale(dir*size,size)
  ctx.globalAlpha*=opacity;ctx.lineJoin='round';ctx.lineCap='round'
  const ink='#042733',pale='#caffea',gold='#fff3a0'
  const skin=ctx.createLinearGradient(0,-62,0,22)
  skin.addColorStop(0,'#45f1c2');skin.addColorStop(.47,'#089880');skin.addColorStop(1,'#00454c')
  glow(-12,-18,151,'#17ffac99')
  const wave=t*8
  for(let i=0;i<8;i++){
    const a=(i-4)*.208+.09*Math.sin(wave+i)
    jadeLock(-9,-23,172-9*Math.abs(i-4)+14*Math.sin(i*2+wave*.6),a,21,wave+.93*i,i%3===1)
  }
  for(let i=0;i<5;i++){
    const phase=wave*.77+2*i
    jadeLock(-32,-36+i*10,115+12*Math.sin(phase),.78-.33*i+.08*Math.sin(phase),10,phase,true)
  }
  // The throat stretches between the two rotating jaws. Keep the far side open
  // so the victim stays visible just before the bite.
  const upper=-.245*open,lower=.89*open
  ctx.beginPath();ctx.moveTo(-28,-31)
  ctx.quadraticCurveTo(4,-16,97*Math.cos(upper),97*Math.sin(upper)-4)
  ctx.quadraticCurveTo(22,3,99*Math.cos(lower),99*Math.sin(lower)+7)
  ctx.lineTo(-20,19);ctx.fillStyle='#341538';ctx.fill()
  ctx.save();ctx.rotate(lower)
  jadeShape('M-13 -6 C19 29 71 -1 102 2 Q112 1 116 -5 C123 10 117 24 95 27 C55 29 37 29 6 39 Q-26 35 -13 -6Z',skin,ink,2)
  jadeShape('M10 17 C52 28 102 -1 116 4 C114 27 74 17 42 27 Q22 33 10 17','#71dac2')
  jadeShape('M-2 5 C28 -7 56 -1 100 4 C91 20 54 12 17 20Z','#892847')
  if(open>.04){
    ctx.save();ctx.scale(1,open)
    jadeShape('M6 12 C23 -25 46 0 68 0 Q86 -3 91 5 Q65 5 48 11 Q23 18 6 12','#ed6384','#601636')
    jadeShape('M27 -1 Q39 -6 59 1 Q41 -1 27 2','#ffa0ac')
    ctx.restore()
  }
  jadeShape('M38 13 Q44 7 44 1 Q48 4 50 12 Q58 8 59 -1 Q64 0 66 10 Q75 6 76 -6 Q81 -2 82 8 Q97 4 100 -16 Q111 -11 107 9 C89 12 60 16 38 13','#fff8da',ink,1)
  jadeShape('M23 24 C48 9 104 15 116 0 Q112 15 98 16 C73 13 45 22 23 24',pale)
  jadeLock(108,22,72,-.4,8,wave+1,true)
  jadeLock(95,26,93,-.51,9,wave+.3,false)
  ctx.restore()
  ctx.rotate(upper)
  // Far antler, ear and near branching antler with a curved, gilded rim.
  jadeShape('M8 -51 Q18 -78 -9 -110 Q-6 -94 -6 -82 Q-27 -92 -40 -113 Q-28 -79 -2 -68 L-9 -45Z','#b48a47',gold)
  jadeShape('M-12 -32 C-39 -75 -74 -35 -110 -65 Q-93 -9 -33 -11Z','#056451',ink,2)
  jadeShape('M-32 -32 C-64 -50 -79 -33 -103 -57 Q-80 -23 -32 -21','#42b69b',pale)
  jadeShape('M-8 -46 C-36 -47 -62 -62 -75 -81 Q-110 -81 -124 -109 Q-104 -91 -81 -92 Q-92 -108 -82 -128 C-84 -98 -57 -76 -42 -76 Q-56 -90 -43 -114 Q-47 -78 -7 -66Z','#d79239',ink,2)
  jadeShape('M-120 -105 Q-97 -83 -75 -90 Q-86 -106 -82 -123 Q-79 -80 -31 -70 Q-46 -82 -44 -102 Q-41 -76 -6 -64 L-17 -58 Q-53 -58 -72 -84 Q-104 -82 -120 -105',gold)
  jadeShape('M-78 -91 Q-57 -61 -22 -62 Q-60 -70 -78 -91','#fffdeb')
  // Rounded skull and arched bridge. The nose overlaps a curled upper lip.
  jadeShape('M-52 -8 C-58 -64 2 -87 39 -52 Q48 -42 57 -43 Q68 -49 77 -40 Q89 -46 96 -40 C113 -54 132 -41 129 -25 Q128 -11 115 -6 C95 -1 73 -16 44 -4 Q11 9 -7 23 Q-46 38 -52 -8Z',skin,ink,2.3)
  jadeShape('M-42 -31 Q-19 -74 21 -56 Q-4 -55 -17 -36 Q-34 -34 -42 -13Z','#47deae')
  jadeShape('M-24 -7 Q-13 -28 2 -20 Q22 -11 43 -31 C63 -44 69 -26 90 -34 Q71 -15 55 -18 C20 -16 8 13 -24 15Z','#02645d')
  jadeShape('M5 8 Q26 -14 48 -12 C75 -14 75 -26 107 -24 L116 -10 Q75 -15 33 4 Q7 10 -10 25Z','#76edb8')
  jadeShape('M29 2 C63 -15 77 -12 113 -9 Q113 13 94 26 Q101 9 95 -4 Q87 -2 83 12 Q78 6 78 -4 Q71 -3 68 8 Q63 3 62 -3 Q56 0 54 8 Q48 5 49 -1Z','#fffce8',ink,1.2)
  jadeShape('M95 -4 Q104 -5 110 -6 Q108 7 99 18 Q103 5 95 -4','#96dace')
  jadeShape('M14 9 C34 -13 70 -17 89 -14 C104 -13 110 -20 125 -16 Q117 0 90 -7 Q53 -12 14 9',pale,ink,1.1)
  jadeShape('M39 -30 Q57 -51 70 -39 Q84 -45 96 -38 Q79 -37 74 -29 Q60 -38 39 -30','#80ffcd')
  jadeShape('M87 -23 C83 -44 114 -56 126 -38 C136 -14 116 -13 105 -16 Q95 -16 87 -23','#0a685c',ink,1.7)
  jadeShape('M89 -27 C89 -45 115 -48 124 -35 Q105 -43 103 -27 Q94 -32 89 -27','#41d9a2')
  jadeShape('M107 -23 C103 -33 121 -38 120 -30 Q120 -25 107 -23',ink,'#85ffd7',1.3)
  jadeShape('M99 -39 Q108 -46 119 -39 Q108 -42 99 -36',pale)
  // Swept cheek fur overlaps the jaw hinge.
  jadeLock(5,4,109,-.37,17,wave+.9,true)
  jadeLock(1,9,82,-.63,13,wave+.5,false)
  jadeShape('M17 -13 C1 0 -23 -6 -35 -21 Q-31 -11 -22 -6 Q-48 0 -71 -15 Q-62 5 -37 11 Q-47 15 -75 13 Q-12 33 17 -13',skin,'#63efce')
  jadeShape('M12 -9 Q-10 15 -55 0 Q-19 20 12 -9',pale)
  jadeShape('M-7 -49 C-29 -66 -57 -63 -72 -78 Q-63 -48 -35 -40 Q-49 -37 -62 -41 Q-50 -22 -14 -28Z','#008872','#55ffd0')
  jadeLock(-20,-43,96,.57,10,wave+2,true)
  jadeLock(-26,-38,87,.33,7,wave+1.2,false)
  // A contracting eyelid and an amber iris keep the gaze directed at the bite.
  ctx.save();ctx.translate(23,-32);ctx.scale(1,1-.28*open)
  jadeShape('M-36 -21 Q-23 -14 -14 -15 C5 -17 12 0 26 -1 C20 1 14 3 6 8 Q-21 19 -36 -21',ink)
  jadeShape('M-24 -10 Q-7 -11 16 0 C1 10 -16 10 -24 -10','#fff5b2')
  jadeShape('M-10 -8 Q0 -5 10 -1 Q8 9 -3 7 Q-12 5 -10 -8','#ffab19')
  jadeShape('M-4 -6 Q3 -5 5 -2 L2 6 Q-4 2 -4 -6','#641818')
  oval(4,-2,3,2.8,'#fff')
  ctx.restore()
  jadeShape('M46 -32 C17 -37 17 -65 -13 -65 Q-42 -67 -50 -84 Q-48 -64 -31 -55 Q-44 -55 -52 -61 C-26 -29 -11 -63 27 -35 Q46 -23 46 -32','#dbffe5','#075448',1.4)
  jadeShape('M-43 -72 C-26 -51 -2 -70 19 -45 Q1 -61 -16 -56 Q-33 -56 -43 -72','#fffde5')
  jadeShape('M44 -18 Q57 -23 62 -30 Q61 -22 44 -18 M61 -19 Q73 -24 78 -30 Q77 -20 61 -19',pale)
  // Whisker roots stay on the muzzle. Tips carry the motion past the snap.
  for(const side of [-1,1]){
    const sway=16*Math.sin(t*8+side),tail=19*Math.sin(t*8-1.8+side)
    ctx.beginPath();ctx.moveTo(94,-17)
    ctx.bezierCurveTo(71,-25+side*19,59,side*69+sway,6,side*61+sway*.55)
    ctx.bezierCurveTo(-53,side*49,-89,side*113+tail,-152,side*65+tail)
    ctx.bezierCurveTo(-89,side*110+tail,-53,side*44,6,side*57+sway*.55)
    ctx.bezierCurveTo(59,side*65+sway,71,-29+side*19,94,-17)
    ctx.fillStyle=side===1?gold:'#f6ffeb';ctx.fill()
  }
  ctx.restore()
}

// Local coordinates are relative to the boots, already flipped for facing.
function dragonSpirit(h,t,height){
  const left=h.awakenedUntil-t
  const still=reducedMotion.matches
  if(left<=0){
    if(!still&&t<.56&&h.action!=='ultimate'){
      ctx.save();ctx.globalAlpha=1-t/.56
      sigil(0,0,55+t*120,'#ffe898',t*3)
      ctx.restore()
    }
    return
  }
  const phase=still?0:t
  const flare=still?0:clamp((left-9.48)/.52,0,1)
  ctx.save()
  ctx.scale(height/154,height/154)
  ctx.globalAlpha*=clamp(left*4,0,1)
  glow(0,-72,131,'#003827ec')
  oval(0,0,79,19,'#012e25a1')
  const fire=ctx.createLinearGradient(0,-184,0,0)
  fire.addColorStop(0,'#00886744');fire.addColorStop(.43,'#002921eb')
  fire.addColorStop(.86,'#004833');fire.addColorStop(1,'#00f58977')
  for(let i=-5;i<=5;i++){
    const k=i/5,s=phase*8+3*i
    const x=59*k,top=-160+53*k*k-20*Math.sin(s)-23*flare
    const curl=24*Math.cos(s*.73),tip=x+curl+k*9
    ctx.beginPath();ctx.moveTo(x-13,2)
    ctx.bezierCurveTo(x+k*38-20,-72,tip-36,top*.65,tip,top)
    ctx.bezierCurveTo(tip-27,top*.66,x+k*52+14,-77,x+12,2)
    ctx.fillStyle=fire;ctx.fill()
    ctx.strokeStyle=i%2?'#0bca7a88':'#75ffae71';ctx.lineWidth=1.6;ctx.stroke()
    ctx.beginPath();ctx.moveTo(x+13,-5)
    ctx.quadraticCurveTo(x+k*61,-78,tip-9,top*.81)
    ctx.quadraticCurveTo(x+k*50,-67,x+9,-6)
    ctx.fillStyle=i%2?'#008954be':'#51ffb695';ctx.fill()
  }
  if(!still&&flare>0){
    ctx.globalAlpha*=flare
    oval(0,-47,115-60*flare,151-105*flare,'#b3ff91',2+4*flare)
    glow(0,-82,177,'#5dff9f9c')
  }
  ctx.restore()
}
function jadeOrbit(h,t,height){
  const phase=reducedMotion.matches?0:t
  ctx.save();ctx.scale(height/154,height/154)
  ctx.globalAlpha*=clamp((h.awakenedUntil-t)*4,0,1)
  ctx.save();ctx.scale(1,.24)
  ctx.beginPath();ctx.rect(-100,0,200,100);ctx.clip()
  oval(0,0,78,78,'#54ffa5',3)
  ctx.rotate(-phase*2.7)
  for(let i=0;i<3;i++){
    ctx.rotate(Math.PI*2/3)
    steelArc(87,-1.7,.1,'#1dff9e',6)
    steelArc(70,-.72,.31,'#ffc44f',3)
  }
  ctx.restore()
  for(let i=0;i<14;i++){
    const f=(phase*(.58+i%4*.17)+i*.618)%1
    const x=(i%2?1:-1)*(48+19*Math.sin(i*9+f*6))
    const y=-f*167
    const r=(2+i%4)*Math.sin(Math.PI*f)
    streak(x,y,3*Math.sin(i+phase*4),-r*4,.18,i%3?'#55ffb6':'#ffec8b')
    if(i%4===0)sparkle(x,y,r*1.6,'#fff9b2')
  }
  ctx.restore()
}
function dragonAssist(e,age){
  const saving=!!e.guardian,f=age/(saving?.72:.4)
  if(f>=1||reducedMotion.matches)return
  const target=e.target||e.unit
  ctx.save();effectOrigin(target.x,target.y-55)
  ctx.globalAlpha=Math.sin(f*Math.PI)
  if(saving){
    glow(0,0,138,'#60ffadbb')
    ctx.rotate(f*3)
    for(let i=0;i<4;i++){
      ctx.rotate(Math.PI/2)
      steelArc(80+f*17,-1.35,.18,'#00fc91',7)
      sparkle(89,0,12,'#fff2b3')
    }
  }else{
    ctx.scale(e.dir,1);ctx.rotate(.9-f*1.66)
    ctx.translate(-77,0)
    steelArc(99,-1.4,.86,'#00684f',23)
    steelArc(99,-1.25,.87,'#64ffb5',9)
    steelArc(94,-.7,.87,'#ffffba',3)
  }
  ctx.restore()
}
function jadeImpact(e,age){
  const f=age/(e.ult?.58:.34)
  if(f>=1||f<0)return
  ctx.save();effectOrigin(e.x,e.y-55)
  const r=e.ult?112:73,p=1-(1-f)**3
  ctx.globalAlpha*=1-f
  glow(0,0,r*(1-f*.52),'#65ffb5')
  oval(0,0,8+p*r,8+p*r,'#46ffc0',1+6*(1-f))
  sparkle(0,0,r*(1-p),'#fffbd1')
  for(let i=0;i<(e.ult?15:9);i++){
    ctx.rotate(2.4)
    const x=r*p*(.57+(i%5)*.16)
    streak(x,0,12+40*(1-f),0,.086,i%3?'#d2fff0':'#ffdd76')
  }
  ctx.restore()
}
function dragonField(e,age){
  if(age>=e.duration||reducedMotion.matches)return
  const {unit:h,dir,wrath}=e
  const fade=clamp(Math.min(age*4,(e.duration-age)*2.5),0,1)
  ctx.save()
  ctx.fillStyle=rgba('#001d20',fade*(e.compact?.44:.7))
  shadeArena()
  ctx.globalAlpha=fade
  sigil(h.x,h.y,96+14*Math.cos(age*6),'#24ffb0',age)
  if(age<wrath.slash){
    ctx.save();effectOrigin(h.x,h.y-65)
    const power=age/wrath.slash
    for(let i=0;i<(e.compact?12:26);i++){
      const f=(age*1.43+i*.618)%1,a=i*2.4+age*3.4,r=(1-f)*215+21
      const x=Math.cos(a)*r,y=Math.sin(a)*r*.72-power*61
      streak(x,y,-Math.sin(a)*39,Math.cos(a)*24,.06,i%3?'#59ffbd':'#ffdc84')
      sparkle(x,y,6*f,'#fff9d2')
    }
    ctx.restore()
  }else{
    // Fractures grow away from the blade. Taper the branches at the tips.
    const progress=clamp((age-wrath.slash)*2.3,0,1)
    ctx.save();ctx.translate(h.x,h.y);ctx.scale(dir,1)
    for(const side of [-1,1]){
      for(let i=0;i<27*progress;i++){
        const x=i*42,y=side*(i*2.1+Math.sin(i*7.9)*11)
        const dy=side*(2.1+11*(Math.sin((i+1)*7.9)-Math.sin(i*7.9)))
        const extent=clamp(progress*27-i,0,1)
        for(const [line,color] of [[11,'#01221e'],[4,'#1efb8a'],[1,'#f6ffc7']]){
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+42*extent,y+dy*extent)
          ctx.lineWidth=line*(1-i/30);ctx.strokeStyle=color;ctx.stroke()
        }
        if(i%3===1)streak(x,y,36,side*(16+i),.07,'#68ffd9')
      }
    }
    ctx.restore()
  }
  ctx.restore()
}
// The rear foot loads before the short step. Hold the extended weapon through impact.
function jadeEase(f){
  f=clamp(f,0,1)
  return f*f*(3-2*f)
}
function fangStep(t,delay){
  const dt=t-delay
  return -16*jadeEase(t/.27)+65*jadeEase((dt+.14)/.14)-9*jadeEase(dt/.1)-40*jadeEase((dt-.12)/.24)
}
function fangThrust(e,age){
  const {unit:h,area,empowered,dir}=e,delay=h.skillReferences.active.delay
  const dt=age-delay
  if(dt>.37)return
  const still=reducedMotion.matches
  const extend=jadeEase((dt+.14)/.14),fade=1-jadeEase((dt-.02)/.32)
  const color=empowered?'#ffc859':'#69ffc5'
  const dx=(area.x-h.x)*aspect,dy=area.y-h.y
  const reach=Math.hypot(dx,dy)
  ctx.save();effectOrigin(h.x,h.y-48)
  ctx.rotate(Math.atan2(dir*dy,dir*dx));ctx.scale(dir,1)
  const base=Math.min(reach*.55,65),tip=base+(reach-base+72)*extend
  const wind=jadeEase(age/.28)
  ctx.globalAlpha*=wind*fade
  if(!still)glow(base+45*extend,0,34+15*extend,'#24ffac96')
  if(extend>0){
    // Keep the hand visible. A narrow point of light extends from the steel,
    // framed by a swept brow, gold scales and two trailing whiskers.
    ctx.translate(tip,0)
    const len=Math.max(10,tip-50-53*extend)
    ctx.scale(len/150,(empowered?1:.83)*extend)
    jadeShape('M12 0 Q-56 -4 -131 -17 L-105 -7 L-150 -2 Q-107 15 -73 7 L-97 14Z','#005747','#41ffbc',2)
    jadeShape('M15 0 L-84 -7 L-135 -2 L-61 4Z',color)
    jadeShape('M24 0 L-94 -3 L-151 0 L-78 2Z','#fffef5')
    if(!still){
      const curl=8*Math.sin(age*31)
      jadeShape('M-23 -3 C-50 -7 -58 -26 -90 -25 Q-106 -26 -137 -40 Q-116 -21 -95 -18 L-111 -17 C-87 -6 -57 -18 -23 -3','#02664a','#61ffbc',1.8)
      jadeShape('M-48 -10 Q-65 -13 -85 -21 Q-72 -8 -48 -10','#fff9b0')
      jadeShape('M-74 -19 L-68 -13 L-66 -16Z','#bc590f')
      for(let i=0;i<4;i++){
        ctx.save();ctx.translate(-56-i*16,7+i*2)
        jadeShape('M2 -1 Q-1 8 -19 7 Q-11 5 -9 1Z',color)
        ctx.restore()
      }
      ctx.beginPath();ctx.moveTo(-36,-4)
      ctx.bezierCurveTo(-68,-43,-115,-14+curl,-154,-44+curl)
      ctx.quadraticCurveTo(-147,-33+curl,-119,-31+curl)
      ctx.quadraticCurveTo(-66,-38+curl,-36,-4)
      ctx.fillStyle=color;ctx.fill()
      ctx.beginPath();ctx.moveTo(-8,1)
      ctx.bezierCurveTo(-46,17,-89,48+curl,-159,18)
      ctx.bezierCurveTo(-92,37+curl,-57,9,-8,1)
      ctx.fillStyle='#5dffd1';ctx.fill()
      sparkle(-29,0,12,'#fffede')
    }
  }
  ctx.restore()
  if(dt>=0&&!still){
    const f=1-(1-dt/.37)**3
    ctx.save();ctx.translate(area.x,area.y);ctx.scale(1,.35)
    ctx.globalAlpha=fade*.87
    oval(0,0,area.radius*f,area.radius*f,color,5-4*f)
    ctx.restore()
  }
}
function dragonCast(e,age){
  const {unit:h,dir,wrath}=e
  if(age<0||age>=e.duration)return
  const still=reducedMotion.matches
  const {slash,wave}=wrath,dt=age-wave
  const anchor=e.target,baseY=anchor.y-65
  const charge=clamp(age/slash,0,1)
  if(age<slash){
    const x=h.x+dir*54/aspect,y=h.y-128
    arenaGlow(x,y,12+87*charge,rgba('#60ffad',charge*.83))
    if(!still)sparkle(x,y,24*charge,'#fff4bd')
  }
  if(still){
    if(Math.abs(dt)<.22)drawJadeBite(anchor.x,baseY,dir,1,0,.5,0,.64)
    return
  }
  if(age>=slash-.15&&age<slash+.39){
    const swing=clamp((age-slash+.15)/.17,0,1)
    ctx.save();effectOrigin(h.x,h.y-52);ctx.scale(dir,1)
    ctx.globalAlpha=clamp(1-(age-slash)/.39,0,1)
    ctx.rotate((swing-1)*1.97)
    steelArc(181,-1.97,.47,'#068c61',52)
    steelArc(181,-1.8,.47,'#38ffb8',31)
    steelArc(180,-1.64,.47,'#fff7ac',7)
    ctx.restore()
  }
  // The muzzle leads, the jaw follows. Hang for the roar, then close the
  // last third of the gap quickly and let the head recoil after contact.
  if(dt>=-1.48&&dt<.55){
    const rise=jadeEase((dt+1.48)/.67)
    const draw=jadeEase((dt+1.07)/.6)
    const dive=jadeEase((dt+.52)/.56)
    const snap=jadeEase((dt+.165)/.165)
    const release=jadeEase((dt-.045)/.32)
    const open=.13+.87*jadeEase((dt+1.1)/.61)-snap+.15*release
    const size=Math.min(1.69,aspect*2.45)*(.6+.4*rise+.08*dive-.12*release)
    const start=h.x+dir*(112+101*rise-51*draw)/aspect
    const x=start+(anchor.x-start)*dive+dir*(10*snap-39*release)/aspect
    const y=baseY-(1-dive)*(42+102*rise+18*draw)+10*snap-55*release
    const pitch=-.44+.39*rise-.21*draw+.61*dive-.18*snap-.32*release
    drawJadeBite(x,y,dir,size,dir*pitch,open,age,
      jadeEase((dt+1.48)/.36)*(1-jadeEase((dt-.06)/.49)))
  }
  if(dt>=0){
    const p=clamp(dt/.68,0,1)
    ctx.save();effectOrigin(anchor.x,baseY)
    ctx.globalAlpha=1-p
    const r=48+340*(1-(1-p)**3)
    ctx.scale(1,.38)
    oval(0,0,r,r,'#5dffc1',2+15*(1-p))
    oval(0,0,r*.83,r*.83,'#fff0a1',3)
    ctx.restore()
  }
}
function drawJadeBite(x,y,dir,size,angle,open,t,opacity){
  // The local jaw hinge is 85 units behind the centre of the bite.
  jadeHead(x-dir*85*size*Math.cos(angle)/aspect,y-dir*85*size*Math.sin(angle),dir,size,angle,open,t,opacity)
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
// Kim Yu-Shin. Use the caster's local, mirrored coordinates throughout the leap.
function phoenixLift(f){
  if(reducedMotion.matches)return 0
  const rise=clamp((f-.08)/.26,0,1),drop=clamp((f-.68)/.22,0,1)
  return 158*rise*(2-rise)*(1-drop*drop)
}
function phoenixFeather(x,y,angle,size){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size/66,size/66)
  glow(30,0,48,'#ff8b21a0')
  ctx.fillStyle='#ffae26';ctx.fill(plumage)
  ctx.strokeStyle='#fff099';ctx.lineWidth=1.8;ctx.stroke(plumage)
  ctx.beginPath();ctx.moveTo(-6,1);ctx.quadraticCurveTo(26,-6,58,-5)
  ctx.strokeStyle='#fff9cf';ctx.lineWidth=3;ctx.stroke()
  ctx.restore()
}
function hwarangFeathers(u,t,h,f){
  const pull=clamp((f-.34)/.24,0,1)
  if(pull===1)return
  const time=reducedMotion.matches?0:t
  const count=u.action==='ultimate'&&u.until>t?u.castFeathers??u.feathers:u.feathers
  for(let i=0;i<count;i++){
    const x=i===1?-.61:-.51,y=-.73+.21*i+.025*Math.sin(time*3+i)
    phoenixFeather(h*(x+(.41-x)*pull),h*(y+(-.28-y)*pull),-2.05-i*.49+.1*Math.cos(time*3+i),h*.2*(1-pull))
  }
}
function hwarangArrow(s,f){
  const dir=Math.sign(s.v.x-s.x)||s.u.face
  const x0=s.x+dir*heightOf(s.u,s.at)*.36/aspect
  const dx=s.v.x-x0,dy=s.v.y-54-s.y,arc=s.skill?82:36
  ctx.save()
  effectOrigin(x0+dx*f,s.y+dy*f-4*arc*f*(1-f))
  ctx.rotate(Math.atan2(dy-4*arc*(1-2*f),dx*aspect))
  for(let i=0;i<(s.skill?3:s.u.feathers);i++)phoenixFeather(-36-i*26,14*Math.sin(7*f+i*3),Math.PI,21)
  glow(0,0,s.skill?40:20,'#ffa41b')
  streak(0,0,-80,0,.05,'#fd661b')
  ctx.scale(.62,.62);ctx.rotate(-Math.PI/2)
  ctx.fillStyle='#fff7ba';ctx.fill(groveArrow)
  ctx.restore()
}
function drawHwarangLeap(u,f,w,h){
  const {hits,phoenix}=u.skillReferences.ultimate
  const {release:phoenixRelease,impact:phoenixImpact}=phoenix
  const cell=f<.08?0:f<.21?1:f<.34?2:f<.49?3:f<phoenixRelease?4:f<.76?5:f<.9?6:7
  const lift=phoenixLift(f),v=u.target
  if(!reducedMotion.matches&&f>.34&&f<phoenixRelease){
    glow(.42*h,-.27*h,65*(f-.34)/.28,'#ffbd42')
  }
  ctx.drawImage(u.art.ultimate,cell%4*340,Math.floor(cell/4)*256,340,256,-w/2,-h*246/256,w,h)
  if(!v||reducedMotion.matches)return
  const x=(v.x-u.x)*aspect*u.face,y=v.y-u.y+lift-54
  // Six feathers fall in a staggered fan before the arrow leaves the bow.
  for(let i=0;i<hits-1;i++){
    const p=1+(f-phoenix.first-i*phoenix.interval)/.2
    if(p<0||p>=1)continue
    const offset=(i%2?1:-1)*(90-12*i)
    const fx=x+offset*(1-p*.71),fy=y-260*(1-p*p)
    ctx.save();ctx.globalAlpha=Math.min(1,p*6)
    streak(fx,fy,offset*.17,-60,.045,'#ffbe4d99')
    phoenixFeather(fx,fy,-Math.PI/2+offset*.003,42)
    ctx.restore()
  }
  if(f<phoenixRelease)return
  if(f<phoenixImpact){
    const p=(f-phoenixRelease)/(phoenixImpact-phoenixRelease)
    const dx=x-h*.42,dy=y-lift+phoenixLift(phoenixRelease)+h*.27
    ctx.save()
    ctx.translate(x-dx*(1-p),y-dy*(1-p));ctx.rotate(Math.atan2(dy,dx))
    // Grow from the arrowhead without letting the tail cover the archer.
    const size=Math.min(.7+.1*(u.castFeathers??u.feathers),p*Math.hypot(dx,dy)/240)
    glow(0,0,32+size*56,'#ffc129')
    streak(-size*60,0,-size*180,0,.06,'#ff812bd9')
    streak(-size*60,0,-size*130,0,.04,'#fffecb')
    if(size>0&&u.art.phoenix.naturalWidth){
      const flap=Math.floor(p*8)%4
      ctx.scale(size,size)
      ctx.drawImage(u.art.phoenix,flap*320,0,320,320,-248,-128,256,256)
    }
    ctx.restore()
  }else{
    const p=(f-phoenixImpact)/(1-phoenixImpact)
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=1-p
    glow(0,0,155,'#ff9d23')
    oval(0,0,28+p*80,28+p*80,'#fff0a6',4)
    for(let i=0;i<10;i++){
      ctx.rotate(Math.PI/5)
      phoenixFeather(14+98*p,0,p*.75,46-21*p)
    }
    sparkle(0,0,106*(1-p),'#fffbe6')
    ctx.restore()
  }
}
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
function drawCocktail(u,age,w,h){
  const release=u.skillReferences.ultimate.cocktail
  const shake=[0,1,2,3,2,1,2,3,4]
  const frame=age>=release-.14?5:reducedMotion.matches?0:shake[Math.floor(Math.max(0,age)/(release-.14)*shake.length)]
  ctx.drawImage(u.art.ultimate,frame*340,0,340,256,-w/2,-h*246/256,w,h)
  if(frame!==5)return
  ctx.save()
  ctx.scale(h/256,h/256)
  // Open tube rim at (225, 84), relative to the feet at (170, 246).
  ctx.translate(55,-162)
  const t=age-release
  glow(0,0,34,'#87ff74')
  if(!reducedMotion.matches){
    const rise=clamp(1+t/.14,0,1)
    if(t<.16){
      ctx.globalAlpha=Math.min(1,1-t/.16)
      streak(0,0,0,-201*rise,.04,'#86ff53')
      streak(0,0,0,-201*rise,.018,'#ffffd6')
    }
    if(t>=0){
      const f=clamp(t/.55,0,1)
      ctx.globalAlpha=1-f*f
      ctx.translate(0,-201)
      glow(0,0,165,'#114b65')
      glow(0,0,88*(1-f),'#a5ff59')
      for(let i=0;i<26;i++){
        const a=i*2.4,r=(i%2?146:97)*(1-(1-f)**3)
        const x=r*Math.cos(a),y=r*Math.sin(a),color=i%2?'#ffe77c':'#97ff8a'
        streak(x,y+62*f*f,-x*.38,-y*.38-25*f,.082,color)
        sparkle(x,y+62*f*f,11*(1-f),color)
      }
    }
  }
  ctx.restore()
}
function heroImpact(e,f){
  const {role,element,color}=e.source
  const light=element==='Light'
  ctx.save()
  if(e.source.heroDefinitionId==='pippa'&&e.kind==='heal'){
    for(let i=0;i<5;i++){
      const x=57*Math.cos(i*2.4),y=36-f*98+18*Math.sin(i*2.4)
      glow(x,y,16,'#60ef67')
      ctx.fillStyle='#ebff98'
      ctx.fillRect(x-7,y-2,14,4)
      ctx.fillRect(x-2,y-7,4,14)
    }
  }else if(e.source.heroDefinitionId==='pippa'){
    for(let i=0;i<9;i++)oval(46*f*Math.cos(i*2.4),46*f*Math.sin(i*2.4)+24*f*f,5,5,'#d389ff',2)
  }else if(role==='Warrior'){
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
  }else if(role==='Tank'&&light){
    sparkle(0,0,28*(1-f),'#fff4af')
  }else if(role==='Tank'){
    for(let i=0;i<7;i++){
      const a=i*2.4
      comet(Math.cos(a)*89*f,Math.sin(a)*70*f,a-Math.PI/2,45,'#76eaff')
    }
  }else if(element==='Spirit'){
    slash(e.dir,color,f,true)
    sparkle(0,0,31*(1-f),'#ecffff')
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
// Local sprite coordinates, anchored at the boots.
function divineAura(h,t,remaining){
  const phase=reducedMotion.matches?0:t*8
  ctx.save()
  ctx.scale(h/175,h/175)
  if(!reducedMotion.matches)ctx.globalAlpha=Math.min(1,remaining*3)
  glow(0,-75,122,'#ffb400')
  for(let i=-3;i<=3;i++)firePlume(i*21,0,34,150+34*Math.sin(phase+i*4),phase+i,true)
  ctx.translate(0,-107)
  oval(0,0,61,61,'#ffcb26',6)
  oval(0,0,61,61,'#fffbc7',2)
  for(let i=0;i<12;i++){
    ctx.rotate(Math.PI/6)
    sparkle(0,61,i%3?6:16,'#fffbd3')
  }
  ctx.restore()
}
// Centre of the crystal on each frame of the 4 × 4 avatar atlas.
const divineMaceCenters=[
  [74,195],[81,195],[95,194],[109,201],
  [139,206],[140,205],[97,222],[63,168],
  [104,66],[264,126],[265,222],[186,188],
  [107,57],[93,219],[84,224],[99,230]
]
function divineMace(index,h){
  const [x,y]=divineMaceCenters[index]
  ctx.save()
  ctx.scale(h/256,h/256)
  ctx.translate(x-170,y-246)
  glow(0,0,55,'#ffca3688')
  ctx.fillStyle='#ffdc4826'
  ctx.strokeStyle='#fff4a3'
  ctx.lineWidth=2
  ctx.beginPath()
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,r=i%2?26:39
    ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r)
  }
  ctx.closePath();ctx.fill();ctx.stroke()
  ctx.restore()
}
function holyAegis(u,h,t){
  ctx.save()
  effectOrigin(u.x,u.y-h*.415)
  const r=h*.5
  ctx.globalAlpha=Math.min(1,(u.aegisUntil-t)*4)
  oval(0,0,r,r,'#ffde5424')
  oval(0,0,r,r,'#ffca3f',3)
  oval(0,0,r-4,r-4,'#fff8bd',1)
  ctx.translate(u.face*r*.82,-r*.55)
  glow(0,0,25,'#ffb000')
  ctx.fillStyle='#ffffe9'
  ctx.fillRect(-2,-13,4,30);ctx.fillRect(-10,-5,20,4)
  ctx.restore()
}
function divineImpact(e,age){
  if(age<0||age>.52||reducedMotion.matches)return
  const f=age/.52,r=e.radius*(1-(1-f)**3)
  ctx.save()
  ctx.translate(e.x,e.y)
  ctx.globalAlpha=1-f*f
  oval(0,0,r,r*.34,'#ffbc25',7*(1-f))
  oval(0,0,r*.88,r*.29,'#fff8bc',3*(1-f))
  ctx.scale(1/aspect,1)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    const x=Math.cos(a)*f*137,y=Math.sin(a)*f*49
    ctx.fillStyle=i%2?'#ffe191':'#a76032'
    ctx.fillRect(x,y-240*f*(1-f),7,6)
  }
  if(e.third){
    // The spectral mace touches down with the delayed third-hit damage.
    ctx.translate(0,-40-205*Math.max(0,1-age/.18)**2)
    glow(0,0,108,'#ffbe11')
    ctx.fillStyle='#fff5b3';ctx.strokeStyle='#ffad0b';ctx.lineWidth=4
    ctx.fillRect(-6,-166,12,144);ctx.strokeRect(-6,-166,12,144)
    ctx.beginPath()
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,d=i%2?29:43
      ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d)
    }
    ctx.closePath();ctx.fill();ctx.stroke()
    oval(0,0,20,20,'#ffb300')
    sparkle(0,0,18,'#ffffff')
  }
  ctx.restore()
}
// A short-lived forked bolt, stable between simulation ticks and independent of combat RNG.
function stormArc(x,y,tx,ty,seed,width=1){
  const dx=tx-x,dy=ty-y,length=Math.hypot(dx,dy)
  if(length<1)return
  const count=Math.max(6,Math.ceil(length/14))
  ctx.save()
  ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx))
  ctx.lineJoin='round'
  ctx.beginPath();ctx.moveTo(0,0)
  for(let i=1;i<count;i++){
    const px=i*length/count
    const py=(Math.sin(i*.71+seed)*.66+Math.cos(i*i+seed*4)*.42)*Math.min(24,length*.1)
    ctx.lineTo(px,py)
    if(i%9===2){
      const side=py<0?-1:1
      ctx.lineTo(px+11,py+side*19);ctx.lineTo(px+19,py+side*16);ctx.lineTo(px+31,py+side*32)
      ctx.moveTo(px,py)
    }
  }
  ctx.lineTo(length,0)
  for(const [size,color] of [[13,'#4737ff57'],[6,'#449aff'],[2.5,'#edfeff']]){
    ctx.lineWidth=size*width
    ctx.strokeStyle=color
    ctx.stroke()
  }
  ctx.restore()
}
function drawInquisitor(u,f,w,h){
  const still=reducedMotion.matches
  const cell=still?8:f<.3?Math.floor(f*8/.3):f<.78?8+Math.floor((f-.3)*12)%4:Math.min(15,12+Math.floor((f-.78)*4/.22))
  ctx.save()
  ctx.scale(h/140,h/140)
  glow(0,-58,109,'#6ea4ffdd')
  if(!still&&f>.19&&f<.89){
    const age=Math.floor(f*60)
    for(const side of [-1,1]){
      const x=side*49
      glow(x,-66,24,'#60dfff')
      stormArc(x,-66,side*117,-102+24*Math.cos(age+side),age+side,.7)
    }
  }
  // Levitate the Blade Wand independently while both hands are open.
  ctx.save()
  ctx.translate(-75,-52+(still?0:7*Math.sin(25*f)))
  ctx.rotate(still?0:.25*Math.cos(f*13))
  glow(0,-24,26,'#65cdff')
  ctx.fillStyle='#14204e';ctx.strokeStyle='#d9f8ff';ctx.lineWidth=1.6
  ctx.fillRect(-2,0,4,29);ctx.strokeRect(-2,0,4,29)
  ctx.beginPath()
  for(const [x,y] of [[0,5],[-13,-9],[-6,-6],[0,-38],[6,-6],[13,-9]])ctx.lineTo(x,y)
  ctx.closePath();ctx.fillStyle='#415ae6';ctx.fill();ctx.stroke()
  sparkle(0,-12,10,'#7efcff')
  ctx.restore();ctx.restore()
  ctx.drawImage(u.art.ultimate,cell%4*340,Math.floor(cell/4)*256,340,256,-w/2,-h*246/256,w,h)
}
function judgementField(e,age){
  const {x,y,radius:r}=e.area
  if(!e.unit.hp||age<0||age>=e.duration)return
  const still=reducedMotion.matches
  // Auto keeps the same combat clock, with a shorter vignette around the strike.
  const fade=e.compact?clamp(Math.min((age-1.6)*3,(3.35-age)*3),0,.65):
    clamp(Math.min(age*3,(e.duration-age)*2),0,1)
  ctx.save()
  if(!still){
    ctx.fillStyle=rgba('#060e37',.56*fade)
    shadeArena()
  }
  ctx.translate(x,y)
  ctx.globalAlpha=fade
  oval(0,0,r,r*.39,'#3346eb3b')
  sigil(0,0,r*.92,'#79c9ff',still?0:age*.34)
  oval(0,0,r,r*.39,'#b9fcff',2)
  if(!still){
    for(let i=0;i<3;i++){
      const f=(age*1.1+i/3)%1
      oval(0,0,r*f,r*f*.39,rgba('#d6ffff',1-f),6*(1-f))
    }
    if(age>.65&&age<e.storm.finish){
      const frame=Math.floor(age*13)
      for(const side of [-1,1]){
        const end=side*(.7+.22*Math.sin(frame*2+side))*r
        stormArc(side*r*.55,-560,end,0,frame*2+side,.72)
        glow(end,0,52,'#90abff')
      }
    }
  }
  ctx.restore()
}
function lightningImpact(e,age){
  const storm=e.kind==='stormBolt',last=storm&&!e.bolt
  const f=age/(last?.55:storm?.23:.29)
  if(f<0||f>=1)return
  const still=reducedMotion.matches
  const {x,y}=storm?e.area:e
  const seed=e.at*17+Math.floor(age*18)
  ctx.save()
  ctx.globalAlpha=1-f*f
  if(storm){
    const r=e.area.radius
    if(!still){
      for(let i=0;i<Math.max(last?7:4,e.points.length);i++){
        const a=2.4*i+e.bolt*1.71
        const tx=e.points[i]?.x??x+Math.cos(a)*r*.81,ty=e.points[i]?.y??y+Math.sin(a)*r*.28
        stormArc(tx+68*Math.cos(a*5),ty-540,tx,ty,seed+i,last?1.6:1)
        oval(tx,ty,40*f,13*f,'#9dfbff',3)
        sparkle(tx,ty,26*(1-f),'#f6ffff')
      }
      if(last)stormArc(x,y-600,x,y,seed,3.5)
    }
    oval(x,y,r*f,r*f*.39,'#bcfaff',last?9:3)
    if(last)arenaGlow(x,y-50,210,'#b1eaff')
  }else if(e.kind==='chainBolt'){
    if(!still){
      const hand=e.first?e.source.face*heightOf(e.source)*.32/aspect:0
      if(e.repeat)stormArc(x+38,y-500,x,y-58,seed,1.5)
      else stormArc(e.fromX+hand,e.fromY-61,x,y-58,seed,1.35)
    }
    arenaGlow(x,y-58,58,'#6fdfff')
    sparkle(x,y-58,32*(1-f),'#ffffff')
  }else{
    oval(x,y,e.radius*f,e.radius*f*.42,'#81deff',4)
    if(!still)for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      stormArc(x,y-50,x+Math.cos(a)*e.radius*f,y-50+Math.sin(a)*66*f,seed+i,.72)
    }
  }
  ctx.restore()
}
function lightField(e,age,f){
  if(e.unit.skillReferences.ultimate.avatar){
    const h=e.unit
    effectOrigin(h.x,h.y)
    const beam=ctx.createLinearGradient(-85,0,85,0)
    beam.addColorStop(0,'#ffc40000');beam.addColorStop(.5,'#fffbc7');beam.addColorStop(1,'#ffc40000')
    ctx.fillStyle=beam;ctx.fillRect(-85,-700,170,700)
    for(let i=-3;i<=3;i++)sparkle(i*26,-290*f-30*Math.cos(i*3),16,'#fffbc7')
    return
  }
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
const soulExecutionHit=e=>e.kind==='hit'&&e.ult&&!!e.source?.skillReferences?.ultimate.execution
// Pull the spirit clear of the target's HP bar, toward the caster.
const soulPull=(h,x)=>clamp((h.x-x)*aspect*.32,-68,68)
const soulRise=89

// Palm offsets in the four 340 × 256 execution cells, relative to the feet.
const executionPalm=[[81,-119],[81,-79],[-47,-96],[-59,-91]]
function executionOrb(h,cell,size,age,hit,dash){
  const [px,py]=executionPalm[cell],scale=size/256
  const charge=reducedMotion.matches?0:age<hit?age/hit:Math.max(0,1-(age-hit)/.26)
  const r=scale*(16+18*charge)
  ctx.save()
  ctx.translate(px*scale,py*scale)
  if(!reducedMotion.matches&&age<hit&&h.target?.hp){
    // The wisps converge on the hand. The caster never fires a projectile.
    const x=((h.target.x-h.x)*aspect+soulPull(h,h.target.x)*charge)*h.face-dash*aspect-px*scale
    const y=h.target.y-h.y-60-soulRise*charge-py*scale
    ctx.save()
    ctx.globalAlpha=clamp(charge*4,0,1)
    for(const side of [-1,1]){
      const bend=side*(22+14*Math.sin(age*13))
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.bezierCurveTo(x*.7,y+bend,x*.3,-bend,0,0)
      ctx.bezierCurveTo(x*.3,-bend+side*15,x*.7,y+bend,x,y)
      ctx.fillStyle=side>0?'#55e8ffbc':'#c4fcffbd'
      ctx.fill()
      for(let i=0;i<4;i++){
        const p=(i/4+age*1.6+(side>0?.12:0))%1,q=1-p
        sparkle(x*q,y*q*q*(1+2*p)+3*bend*p*q*(q-p),2+p*4,'#edffff')
      }
    }
    ctx.restore()
  }
  glow(0,0,r*3,'#1cafffd9')
  // Reuse the blue flame from the approved idle sprite.
  if(h.art.motion.naturalWidth)ctx.drawImage(h.art.motion,211,381,28,28,-r,-r,r*2,r*2)
  oval(0,0,r,r,'#bcffff',1.6)
  if(charge){
    ctx.rotate(age*8)
    for(const a of [0,Math.PI])steelArc(r*1.42,a,a+2.5,'#44edff',2.5)
  }
  ctx.restore()
}
function executionSoul(e,age){
  const {unit:h,target:v}=e,hit=h.skillReferences.ultimate.delay
  if(reducedMotion.matches||!h.hp||!v.hp||age>=hit)return
  const lift=age/hit,t=e.at+age
  const height=Math.min(165,heightOf(v,t))
  ctx.save()
  ctx.translate(soulPull(h,v.x)*lift/aspect,-soulRise*lift)
  ctx.globalAlpha=lift*.76
  ctx.globalCompositeOperation='lighter'
  arenaGlow(v.x,v.y-60,94,'#15d9ff')
  drawEnemy(v,t,'idle',0,false,height,height*340/256)
  ctx.restore()
}
function executionImpact(e,age){
  if(reducedMotion.matches||age>=.5)return
  const f=age/.5,fade=(1-f)**2,spread=1-(1-f)**4
  ctx.save()
  effectOrigin(e.x+soulPull(e.source,e.x)/aspect,e.y-60-soulRise)
  ctx.globalAlpha=fade
  glow(0,0,145,'#2dcfff')
  ctx.rotate(-.69*e.dir)
  // Keep the original single cut. Two pressure rings open across its axis.
  for(const dir of [-1,1]){
    streak(0,0,dir*(140+100*f),0,.062,e.color)
    streak(0,0,dir*(170+100*f),0,.018,'#ffffff')
  }
  const radius=22+125*spread
  oval(0,0,radius*.48,radius,'#6bdfff',7*fade)
  oval(0,0,radius*.44,radius*.95,'#edffff',2)
  sparkle(0,0,61*fade,'#ffffff')
  for(let i=0;i<22;i++){
    const a=i*2.4,d=21+spread*(60+i%5*24)
    const x=d*Math.cos(a),y=d*Math.sin(a),c=i%3?'#b9faff':'#ffda77'
    streak(x,y,-x*.43,-y*.43,.07,c)
    sparkle(x,y,4+i%6,c)
  }
  ctx.restore()
}
// Spirit Resonance still sends the orb out and back on every fifth hit.
function spiritEffect(e,age){
  const {unit:h,target:v}=e
  if(reducedMotion.matches||!h.hp)return
  if(e.kind==='blink'){
    if(age>=.32)return
    ctx.save()
    ctx.globalAlpha=1-age/.32
    effectOrigin(e.x,e.y-56)
    for(let i=-2;i<=2;i++)streak(0,i*16,(h.x-e.x)*aspect,h.y-e.y-i*6,.012,h.color)
    glow(0,0,76,h.color)
    ctx.restore()
    return
  }
  const duration=.45
  if(age>=duration)return
  const travel=Math.sin(Math.PI*age/duration)
  const size=heightOf(h,e.at+age)
  const fromX=e.x+(e.dir||h.face)*size*.25/aspect,fromY=e.y-size*.44
  const x=fromX+(v.x-fromX)*travel
  const y=fromY+(v.y-60-fromY)*travel-34*Math.sin(Math.PI*travel)
  ctx.save()
  effectOrigin(x,y)
  const r=12
  glow(0,0,r*3,'#00bfff')
  oval(0,0,r,r,'#1259ea')
  oval(0,0,r,r,'#83faff',2)
  ctx.rotate(age*10)
  steelArc(r*.8,0,4.6,'#1cffff',r*.35)
  sparkle(0,0,r*.65,'#ffffff')
  ctx.restore()
}
function ultimateField(e,age,game){
  const h=e.unit,c=h.color,{tier,shade}=abilityStyle(e)
  if(h.skillReferences.ultimate.phoenix)return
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
