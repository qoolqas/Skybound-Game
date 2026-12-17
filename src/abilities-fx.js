'use strict'
// The emitter owns the rarity. A heal, for example, should use Aria's
// presentation rather than the rarity of the ally receiving it.
const abilityStyles=[
  null,
  {tier:1,life:.38,size:.7,sparks:5,shade:.09,slow:100,shake:2},
  {tier:2,life:.58,size:.86,sparks:9,shade:.26,slow:310,shake:5},
  {tier:3,life:.78,size:1,sparks:14,shade:.47,slow:550,shake:8}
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
function veteranCharge(h,f){
  const r=64+Math.sin(Math.PI*f)*30
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4+f*2
    sparkle(Math.cos(a)*r,Math.sin(a)*r,4+5*Math.sin(Math.PI*f),i%2?h.color:'#fffac8')
  }
  if(h.role==='Support'){
    oval(0,-77,53,12,h.color,3)
    for(const sign of [-1,1])for(let i=0;i<5;i++){
      const span=104-10*i
      streak(sign*28,4+i*7,sign*span,-span*(.95-i*.19)*Math.sin(Math.PI*f),.08,'#fff1af')
    }
  }
}
function ultimateField(e,age,game){
  const h=e.unit,c=h.color,{tier,shade}=abilityStyle(e)
  const f=age/[0,.55,.82,1.13][tier]
  if(f>=1||reducedMotion.matches)return
  const pulse=Math.sin(f*Math.PI)
  ctx.save()
  ctx.fillStyle=rgba('#080e32',pulse*shade)
  ctx.fillRect(0,0,1200,580)
  ctx.globalAlpha=Math.min(1,pulse*1.8)
  if(h.role==='Tank'||h.role==='Support'){
    for(const a of living(game.allies)){
      const r=45+pulse*(tier*13)
      if(tier===1)oval(a.x,a.y,r,r*.28,c,2)
      else{
        sigil(a.x,a.y,r,c,f*2)
        glow(a.x,a.y-53,r,rgba(c,pulse*.5))
      }
      if(tier===3&&h.role==='Tank'){
        // Kael raises interlocking ramparts in front of each ally.
        for(let i=-1;i<=1;i++){
          const x=a.x+42+12*Math.cos(i),y=a.y-46+i*37-36*pulse
          ctx.beginPath()
          for(let j=0;j<6;j++)ctx.lineTo(x+Math.cos(j*Math.PI/3)*16,y+Math.sin(j*Math.PI/3)*22)
          ctx.closePath();ctx.fillStyle='#41caff55';ctx.fill()
          ctx.strokeStyle='#94efff';ctx.lineWidth=2;ctx.stroke()
        }
      }else if(tier===3){
        // Aria's sanctuary opens from the ground.
        oval(a.x,a.y-115-38*pulse,55,12,'#ffe997',3)
        streak(a.x,a.y,0,-430,.16,'#ffe68a47')
        for(let i=0;i<6;i++)sparkle(a.x+Math.sin(i*8)*50,a.y-((f*185+i*33)%190),8,'#fffae6')
      }
    }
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
      for(const m of foes)sigil(m.x,m.y,80,c,f*3)
    }else if(h.role==='Archer'){
      for(let i=0;i<14;i++){
        const k=(f*1.65+i*.31)%1
        const y=60+360*k,x=410+(i*127)%620+140*k
        streak(x,y,-45,-120,.022,c)
        streak(x,y,6,16,.32,'#fff8bd')
      }
    }else{
      const target=e.target
      if(target){
        ctx.translate(target.x,target.y-60)
        ctx.scale(1/aspect,1)
        if(h.role==='Warrior'){
          for(let i=0;i<3;i++){
            ctx.rotate(Math.PI*2/3)
            steelArc(80+f*123,4*f-2,4*f,c,12)
          }
        }else{
          for(let i=0;i<6;i++){
            ctx.rotate(Math.PI/3)
            const radius=32+155*Math.abs(1-2*f)
            streak(radius,0,69,0,.08,c)
            sparkle(radius,0,9,'#ecdaff')
          }
        }
      }
    }
  }
  ctx.restore()
}
