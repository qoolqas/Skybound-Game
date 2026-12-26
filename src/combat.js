'use strict'
const living=side=>side.filter(u=>u.hp>0)
const best=(side,score)=>side.reduce((a,b)=>!a||score(b)>score(a)?b:a,null)
const weakest=side=>best(living(side),u=>1-u.hp/u.max)
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const TICK=1/60
function waveFront(age,{hymn,duration}){
  const t=clamp((age-hymn.start)/(duration-hymn.start),0,1)
  // Ease into the break without moving the crest past the last eligible foe.
  return hymn.range*(t+t**4*(1-t))
}
const footprint=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.55)
const usesFlintlock=u=>u?.heroDefinitionId==='scarlett'||u?.heroDefinitionId==='zarek'
const daybreakMultiplier=(u,t)=>u.buff>t?1.05:1
const heavyUnit=u=>u.capacity||u.role==='Tank'||u.boss
const sameSide=(a,b)=>a.enemy===b.enemy&&a.right===b.right
function spacing(a,b){
  const friendly=a.enemy===b.enemy
  const passing=u=>u.blocked>=1?65:u.detouring?94:124
  const shared=friendly&&!a.ranged&&!b.ranged&&a.focus&&a.focus===b.focus
  return (friendly?Math.min(passing(a),passing(b),shared?94:124):90)+(a.boss||b.boss?23:0)
}
const mass=u=>(u.boss?6:heavyUnit(u)?4:u.ranged?2:1)*(u.cast?2:1)
function chargeUltimate(hero,base,time){
  if(hero.ownGuardUntil>time||hero.avatarUntil>time)return
  const rate=hero.role==='Tank'?0.6:hero.role==='Support'?0.7:0.85
  hero.energy=Math.min(hero.energyCost,hero.energy+Math.round(base*rate))
}
const pulseLead=2.4
const pulseName=boss=>boss.pulseName

// Alternate grades of one species use the same tactics.
const isEliteTarget=m=>m.enemy&&m.grade!=='normal'
const commandRank=v=>v.boss?3:v.grade==='miniboss'?2:v.elite||v.grade==='elite'?1:0
function commandTarget(foes){
  return foes.reduce((a,v)=>!a||commandRank(v)>commandRank(a)||
    (commandRank(v)===commandRank(a)&&v.hp>a.hp)?v:a,null)
}
const tactics=[
  {reach:330,speed:136,def:4},
  {reach:125,speed:197,def:7},
  {reach:665,speed:143,def:4,role:'Archer',sniper:true},
  {reach:129,speed:290,def:6,flanker:true},
  {reach:150,speed:118,def:23},
  {reach:163,speed:186,def:16,armored:true,nova:12,pulseName:'Crown Pulse',pulsePower:1.27,role:'Warrior',basicName:'Iron Slash',skill:'Crown Cleaver'},
  {reach:610,speed:140,def:6,role:'Mage',chill:true},
  {reach:150,speed:126,def:24},
  {reach:126,speed:313,def:7,flanker:true},
  {reach:595,speed:145,def:6,role:'Support',mend:true},
  {reach:630,speed:171,def:17,nova:9,pulseName:'Frost Nova',pulsePower:.74,role:'Mage',basicName:'Frostbolt',skill:'Glacial Spire',spire:true},
  {reach:126,speed:240,def:8,frenzy:true},
  {reach:635,speed:156,def:7,role:'Mage',burn:true},
  {reach:155,speed:144,def:25,crush:true},
  {reach:128,speed:332,def:9,flanker:true},
  {reach:178,speed:187,def:22,nova:8,pulseName:'Firestorm',pulsePower:1.04,frenzy:true,role:'Warrior',skill:'Cinder Slam',slam:true},
  {reach:145,speed:179,def:22,role:'Tank',bash:true},
  {reach:605,speed:139,def:5,role:'Mage',summon:18,summonAt:6,skill:'Raise Knight'},
  {reach:120,speed:222,def:8,role:'Warrior'},
  {reach:150,speed:160,def:24,role:'Tank',bash:true}
]
// Variants 20–22 share existing tactics via family. New species start at 23.
tactics.length=23
tactics.push(
  {reach:168,speed:178,def:12,role:'Warrior',nova:12,pulseName:'War Cry',pulsePower:.83,cleaver:true,skill:'Jawbreaker'},
  {reach:125,speed:190,def:7,role:'Warrior'},
  {reach:665,speed:143,def:4,role:'Mage',sniper:true},
  {reach:154,speed:118,def:19},
  {reach:185,speed:154,def:18,role:'Warrior',nova:10,pulseName:'Earthsplitter',pulsePower:.95,slam:true,skill:'Rift Axe'},
  {reach:143,speed:171,def:12,role:'Warrior'},
  {reach:640,speed:150,def:6,role:'Archer',sniper:true},
  {reach:595,speed:135,def:5,role:'Support',mend:true},
  {reach:158,speed:170,def:19,crush:true},
  {reach:123,speed:320,def:6,flanker:true},
  {reach:180,speed:196,def:16,nova:9,pulseName:'Venom Tide',pulsePower:.77,venom:true},
  {reach:122,speed:255,def:6},
  {reach:158,speed:159,def:21,crush:true},
  {reach:610,speed:139,def:6,role:'Mage',venom:true},
  {reach:155,speed:185,def:14,role:'Warrior'},
  {reach:140,speed:305,def:9,flanker:true}
)
// Sum the extra growth for floors completed in each band. No reset at boundaries.
// Interpolate between chapter ends. Boss rooms include their guards and summons.
// Keep short objective timers playable with partial sets between bosses.
const towerCurve=[
  // HP, ATK, boss room HP, boss room ATK
  [1,1,1,1],
  [1.04,1.02,1.08,1.04],
  [1.09,1.06,1.18,1.10],
  [1.15,1.12,1.40,1.20],
  [1.24,1.22,2.10,1.48],
  [1.44,1.35,1.95,2.00]
]
// Room-specific adjustments after exponential growth: boss HP/ATK, escort HP/ATK.
const roomBudget={
  30:[1.05,1,1,1],
  40:[1.08,.90,.48,.60],
  50:[.85,.95,.48,.60],
  60:[.85,.95,.48,.60]
}
function towerGrowth(floor,boss=floor%10===0){
  const room=celestiaRooms[floor-61]
  if(room){
    // Account for cleave hitting multiple units. The 553,671 HP reference
    // is F60 before the ward and summons. Duplicate shooters split pressure.
    const i=floor-61
    const durability=[1.28,1.68,1.56,1.62,1.49,1.65,1.72,1.67,1.76,1.42][i]
    const pressure=[3.45,2.93,3.55,4.04,3.77,4.26,5.04,4.5,4.35,5.5][i]
    return {hp:553671*room.budget*durability/room.weight,atk:pressure,def:26+i}
  }
  const chapter=Math.floor((floor-1)/10)
  let hp=1+.14*(floor-1)
  for(let band=1;band<=chapter;band++)hp+=.14*(floor-10*band)
  const atk=1+.13*(floor-1)+.07*Math.max(0,floor-10)
  const end=towerCurve[chapter],start=towerCurve[Math.max(0,chapter-1)]
  const scale=i=>floor%10===0?end[i+2]:start[i]+(end[i]-start[i])*(floor%10)/10
  // The old late-room multiplier covered just two or three escorts.
  // Split that budget across the larger formation, keeping boss HP above baseline.
  const budget=roomBudget[floor]
  const depth=Math.max(0,floor-10)*(boss?1:.55)
  const health=budget?.[boss?0:2]??1,attack=budget?.[boss?1:3]??1
  return {hp:hp*scale(0)*1.007**depth*health,atk:atk*scale(1)*1.00385**depth*attack,def:2*chapter}
}
function dailyGrowth(s){
  const base=towerGrowth(s.floor,s.dungeon===0)
  // One armored target, continuous replacements, or three fixed waves.
  const factors=s.tier===6?[[2.15,1.85],[2.25,1.55],[3.2,1.65]]:
    s.tier===1?[[.38,.4],[.16,.18],[.64,.65]]:[[.68,.63],[.28,.46],[.64,.65]]
  const [hp,atk]=factors[s.dungeon]
  return {hp:base.hp*hp,atk:base.atk*atk,def:base.def}
}
function monsterStats(m,stage){
  const grade=monsterGrades[m.grade]
  const growth=stage.dungeon>=0?dailyGrowth(stage):towerGrowth(stage.floor,m.grade==='boss')
  if(m.celestial)return {hp:Math.round(m.hp*growth.hp),atk:Math.round(m.atk*growth.atk),def:m.def+growth.def}
  const def=tactics[m.family].def
  return {hp:Math.round(m.hp*grade.hp*growth.hp),atk:Math.round(m.atk*grade.atk*growth.atk),
    def:def+grade.def+growth.def}
}
const summonWind=1.2
// Grid indices run top to bottom in each column. Keep the boss first for the HUD.
const enemyGrid=[755,925,1095].flatMap(x=>[330,417,504].map(y=>[x,y]))
const bossSlots={
  27:[4,0,6,2,8],
  33:[4,3,5,1,7,0,2],
  10:[7,2,0,1,8,5,6],
  15:[4,1,0,2,3,5,8,6],
  5:[4,1,0,2,3,5,8,6] // reserve back center for Raise Knight
}
function enemyFormation(stage,ids){
  if(stage.invasion)return invasionFormation(ids)
  if(stage.celestia)return stage.celestia.cells.map((cell,i)=>stage.boss&&!i?
    {cell,cells:[0,1,3,4],row:'front',point:[840,373.5]}:
    {cell,row:['front','middle','back'][Math.floor(cell/3)],point:enemyGrid[cell]})
  if(stage.dungeon>=0||stage.floor<=10){
    if(!stage.boss)return null
    return [[845,409],[674,490],[674,328]].map((point,i)=>({point,row:i?'front':'middle'}))
  }
  const used=new Set()
  return ids.map((id,i)=>{
    const ai=tactics[monsters[id].family]
    const order=ai.reach>200?[6,8,7,3,5,4]:ai.flanker?[3,5,4]:[1,0,2,4,3,5]
    const cell=(stage.boss?bossSlots[ids[0]]?.[i]:null)??order.find(k=>!used.has(k))??enemyGrid.findIndex((_,k)=>!used.has(k))
    used.add(cell)
    return {cell,row:['front','middle','back'][Math.floor(cell/3)],point:enemyGrid[cell]}
  })
}
function readyEscort(caster,t,attacker){
  if(!caster.escorts)return null
  return best(caster.escorts.filter(g=>g.hp&&g.stun<=t&&g.coverAt<=t&&g.x<caster.x&&
    (!attacker||attacker.x<g.x)),g=>-Math.abs(g.y-(attacker||caster).y))
}
const inBlast=(area,v)=>distance(area,v)<=area.radius&&
  (area.angle===undefined||Math.cos(Math.atan2(v.y-area.y,v.x-area.x)-area.angle)>=Math.cos(area.halfAngle))
// A spear locks its direction at wind-up. Project the enemy onto and across that axis.
function spearLine(h,target,ability){
  const d=distance(h,target)
  return {x:h.x,y:h.y,dx:d?(target.x-h.x)/d:h.face,dy:d?(target.y-h.y)/d:0,
    length:ability.lineLength,halfWidth:ability.halfWidth,windup:ability.delay}
}
function inSpearLine(line,v){
  const x=v.x-line.x,y=v.y-line.y
  const along=x*line.dx+y*line.dy
  return along>=0&&along<=line.length&&Math.abs(x*line.dy-y*line.dx)<=line.halfWidth
}
const anchors=heroPositions.map(([, ,x,y])=>[x,y])
// Retain existing encounters and reserve a 3 × 3 layout for larger waves.

const spawns=[[869,339],[960,453],[1100,369],[811,498]]
function unitAt(x,y,fields){
  return {
    x,y,homeX:x,homeY:y,vx:0,vy:0,walk:0,face:fields.enemy?-1:1,
    stun:0,broken:0,hit:0,taunt:0,buff:0,shield:0,counter:0,
    energy:0,cd:0,parryReady:0,parried:0,turn:0,cast:null,focus:null,
    nextThink:0,until:0,crit:0,total:0,bossDamage:0,healed:0,blocked:0,
    ...fields,max:fields.hp,ranged:fields.reach>200
  }
}
class Battle {
  constructor(p,stage){
    const inventory=p
    if(stage.invasion)p={...p,preset:stage.boss?0:1}
    if(partyMining(p))throw Error('Recall or swap miners before battle')
    this.stage=stage
    if(stage.potion===undefined)stage.potion=availablePotion(p)
    this.inventory=inventory
    const ids=party(p).filter(id=>id!==null).map(id=>p.heroes[id].heroDefinitionId)
    if(!ids.length||ids.length>5)throw Error('Invalid party size')
    if(new Set(ids).size!==ids.length)throw Error('Duplicate hero in party')
    this.time=this.elapsed=this.kills=this.parries=this.ultimates=this.breaks=0
    this.result=null
    this.events=[]
    this.shots=[]
    this.seed=stage.floor*937+17
    this.auto=!!p.autoBattle
    this.nextAuto=.85
    this.nextPlan=0
    this.bonds=activeBonds(p)
    this.allies=party(p).flatMap((id,slot)=>{
      if(id===null)return []
      const h=definitionOf(p,id),role=h.class,s=stats(p,id)
      const skillLevels=effectiveSkills(p.heroes[id]),skillReferences=effectiveKit(h,p.heroes[id].resonanceRank)
      const {active,ultimate}=skillReferences
      const kit=kits[role]
      return [unitAt(...anchors[slot],{
        ...h,...kit,...s,id,role,slot,heroDefinitionId:h.id,skillReferences,skillLevels,passive:passivePower(h,skillLevels.passive)/100,enemy:false,ai:classAI[role],
        bossGear:bossGear(p,id,stage),bossResistance:bossResistance(p,id,stage),
        spriteIndex:h.assetReferences.battle.column,skill:active.name,ult:ultimate.name,
        effect:active.description,bonus:ultimate.description,energy:ultimate.initialEnergy??0,energyCost:ultimate.energyCost??100,rate:1/s.attackSpeed,
        crit:s.criticalRate,regen:s.mpRegen,basicName:active.basicName??kit.basicName,
        reach:active.reach??kit.reach,speed:active.speed??kit.speed,
        cost:active.cost??kit.cost,cooldown:(active.cooldown??kit.cooldown)*(1-s.cooldownReduction/100),
        drinks:0,mp:Math.min(s.maxMp,60+10*p.city[3]),next:.26+slot*.115
      })]
    })
    for(const ally of this.allies)applyBonds(ally,this.bonds)
    for(const h of this.allies)if(h.instinct==='hwarang')h.feathers=h.featherHits=0
    this.guardian=this.allies.find(h=>h.instinct==='qinglong')
    if(this.guardian)Object.assign(this.guardian,{spirit:0,awakenedUntil:0,wrathUntil:0,honorUsed:false})
    this.nextWave=stage.swarm?.interval
    this.waveIndex=0
    this.foes=this.spawnWave(stage.ids)
    if(stage.dungeon>=0){
      this.points=0
      this.waveIndex=1
      if(stage.dungeon===1)this.nextWave=2
      if(stage.dungeon===2){
        // Keep crystal durability independent of enemy damage tuning.
        const hp=Math.round(850*(towerGrowth(stage.floor,false).atk*.65))
        this.crystal=unitAt(82,417,{hp,def:0,name:'Crystal',crystal:true,reach:0})
      }
    }
    if(stage.celestia)this.celestia=new CelestiaEncounter(this)
    else if(stage.boss){
      const guards=this.foes.filter(m=>m.row==='front')
      for(const guard of guards)guard.coverAt=0
      for(const caster of this.foes)if(caster.row==='back')caster.escorts=guards.filter(g=>g.elite)
    }
  }
  spawnWave(ids){
    if(ids.length>enemyGrid.length)throw Error('Enemy formation exceeds nine slots')
    this.formation=enemyFormation(this.stage,ids)
    const layout=ids.length>spawns.length?enemyGrid:spawns
    this.summonSlot=ids.length
    this.summonPoint=this.formation?enemyGrid.findLast(point=>!this.formation.some(pos=>pos.point===point)):layout[ids.length]??enemyGrid[ids.length]
    return ids.map((id,i)=>this.spawn(id,i,this.formation?.[i]?.point??layout[i]))
  }
  spawn(id,slot,spawnPoint){
    const m=this.stage.invasion?invasionMonster(id):this.stage.dungeon>=0?dailyMonster(id,this.stage):monsters[id]
    const position=this.formation?.[slot]
    const point=spawnPoint??position?.point??spawns[slot]
    const ai=m.celestial?m:tactics[m.family]
    const unit=unitAt(...point,{
      ...m,...ai,slot,row:position?.row,largeBoss:m.grade==='boss'&&position?.cells?.length>1,
      enemy:true,boss:m.grade==='boss',elite:m.grade==='elite',
      stagger:100,nextPulse:ai.nova,...monsterStats(m,this.stage),next:this.time+.58+slot*.18,
      threat:new Map(),color:'#ff7858'
    })
    // Extend melee reach after unitAt classifies the attack style.
    if(unit.boss)unit.reach=({27:230,33:225,15:235,5:240})[id]??unit.reach
    if(unit.dragon)Object.assign(unit,{role:'Warrior',spire:false,wardUsed:true,nova:0,nextPulse:Infinity,
      pulseName:'Absolute Zero',speed:0,ranged:false,reach:1200,basicName:'Dragon Claw',skill:'Frozen Breath',
      breathAt:6,sweepAt:10,prisonAt:Infinity})
    if(this.stage.dungeon===0)Object.assign(unit,{quarry:true,wardUsed:true,slam:true,skill:'Earthshatter',
      basicName:'Stone Fist',reach:195,skillAt:8,nextPulse:Infinity,rockAt:5})
    if(this.stage.dungeon===1&&id===24)unit.escapeAt=this.time+10
    return unit
  }
  dailySpawn(id){
    let slot=this.foes.findIndex(m=>!m.hp)
    if(slot<0)slot=this.foes.length
    if(slot>=8)return false
    const point=[1020+slot%2*96,304+Math.floor(slot/2)*70]
    const m=this.foes[slot]=this.spawn(id,slot,point)
    if(m.points>=5)this.event('intercept',m,{text:m.name,color:'#ffdc64'})
    return true
  }
  dailyCheck(alive){
    const {dungeon,duration,waves}=this.stage,t=this.time
    if(!living(this.allies).length||this.crystal?.hp===0)this.result='Defeat'
    else if(dungeon===0&&!alive.length)this.result='Victory'
    else if(dungeon===2&&!alive.length&&this.waveIndex===waves.length)this.result='Victory'
    else if(t>=duration)this.result=dungeon===1&&this.points>=10?'Victory':'Defeat'
    else if(dungeon===2&&!alive.length){
      this.foes=this.spawnWave(waves[this.waveIndex++])
    }else if(dungeon===1){
      for(const m of alive)if(m.escapeAt<=t){
        m.hp=0;m.cast=null
        this.event('intercept',m,{text:'Escaped',color:'#ffe7ac'})
      }
      if(t>=30&&!this.golden)this.golden=this.dailySpawn(39)
      if(t>=45&&!this.king)this.king=this.dailySpawn(23)
      if(t>=this.nextWave){
        const [thief,runner,guard]=waves[1]
        const pool=t<15?[1,25,waves[0][3]]:[1,thief,runner,guard,25,1]
        const cap=t<30?6:7
        for(let i=0;i<(t<30?2:3)&&living(this.foes).length<cap;i++)
          this.dailySpawn(pool[this.waveIndex++%pool.length])
        this.nextWave+=2
      }
    }
    if(this.result==='Victory')this.stage.performance=dailyPerformance(this)
  }
  quarryTick(b,t){
    if(!b.stagger&&t>=b.restoreAt)b.stagger=100
    if(!b.rage&&b.hp<=b.max*.3){
      b.rage=true;b.rate/=1.25
      this.event('intercept',b,{text:'Seismic Rage',color:'#ff9d62'})
    }
    if(t>=b.rockAt&&b.stun<=t){
      b.rocks=living(this.allies).slice(-2).map(h=>({x:h.x,y:h.y,radius:82}))
      b.rockAt=t+10;b.impactAt=t+1.4
    }
    if(b.rocks&&t>=b.impactAt){
      for(const area of b.rocks)this.event('blast',b,{area})
      for(const h of living(this.allies))if(b.rocks.some(area=>inBlast(area,h)))
        this.damage(b,h,b.atk*.8,{attackName:'Falling Rocks'})
      b.rocks=null
    }
  }
  reinforce(){
    const {swarm,reinforcements}=this.stage
    const count=Math.min(swarm.limit-living(this.foes).length,this.nextWave+swarm.interval>=this.stage.duration?3:2)
    for(let i=0;i<count;i++){
      const id=reinforcements[this.waveIndex++%reinforcements.length]
      let slot=this.foes.findIndex(m=>!m.hp)
      if(slot<0)slot=this.foes.length
      // A living Lich can still summon, even after reinforcements reuse a dead slot.
      if(slot===this.summonSlot)this.summonSlot=Math.max(this.foes.length,slot+1)
      const point=[1110,[330,504,417][i]]
      const unit=this.spawn(id,slot,point)
      unit.row='back'
      unit.next=this.time+.75+i*.15
      this.foes[slot]=unit
    }
    this.nextWave+=swarm.interval
  }
  event(kind,unit,extra={}){
    this.events.push({kind,unit,x:unit.x,y:unit.y,at:this.time,color:unit.color,...extra})
  }
  animate(unit,action,duration,target){
    if(target&&target!==unit)unit.face=Math.sign(target.x-unit.x)||unit.face
    Object.assign(unit,{action,since:this.time,until:this.time+duration,target})
  }
  // Threat ranks targets within the rows a monster can attack.
  focusOn(hero,foe){
    if(!hero?.hp||!this.allies.includes(hero)||this.result)return
    hero.order=foe?.hp&&this.foes.includes(foe)&&foe!==hero.order?foe:null
    hero.placement=null
    hero.avoid=null
    hero.nextThink=0
  }
  target(u,available=living(u.enemy?this.allies:this.foes)){
    if(u.order?.hp&&available.includes(u.order))return u.order
    if(u.commandUntil>this.time&&available.includes(u.commandTarget))return u.commandTarget
    const alternatives=pool=>{
      if(u.avoidUntil>this.time&&pool.length>1)return pool.filter(v=>v!==u.avoid)
      return pool
    }
    const candidates=available
    if(u.ai?.priority){
      const forced=candidates.find(v=>v.taunt>this.time||v.bossLock)
      if(forced)return forced
      const open=candidates.filter(v=>!(v.protectedUntil>this.time))
      const pool=alternatives(open.length?open:candidates)
      const preferred=u.ai.priority.map(role=>pool.filter(v=>(v.role==='Healer'?'Support':v.role??v.class)===role)).find(group=>group.length)
      const goal=best(preferred||pool,v=>v.homeX+(u.ai.preferRanged&&v.ranged?300:0))
      return [goal?.bodyguard,goal?.intercept].find(v=>candidates.includes(v)&&v.hp>0&&v.stun<=this.time)||goal
    }
    if(!u.enemy)return best(alternatives(candidates),v=>{
      if(u.role==='Tank'){
        // Hold the front if another melee enemy is still pushing. Let the
        // Warrior peel for the backline unless the Tank has issued a taunt.
        const bypass=v.flanker&&backSlot(v.focus?.slot)&&u.taunt<=this.time
        return -distance(u,v)-(bypass?575:0)+(u.focus===v?55:0)
      }
      const protect=u.role==='Warrior'&&v.flanker&&v.x<480
      return -distance(u,v)+(protect?360:0)+(u.focus===v?65:0)
    })
    if(u.celestial==='paladin'){
      const priest=this.foes.find(ally=>ally.hp&&ally.role==='Support')
      const intruder=priest&&candidates.find(h=>distance(h,priest)<190&&distance(h,u)<=u.reach)
      if(intruder)return intruder
    }
    if(u.heldBy?.hp&&candidates.includes(u.heldBy)&&u.heldBy.taunt>this.time)return u.heldBy
    const hunt=u.flanker||(u.armored&&u.turn%2===1)
    const front=candidates.filter(h=>frontSlot(h.slot))
    const exposed=h=>!u.ranged&&h.ranged&&h.order?.hp&&h.x>h.homeX+60&&distance(u,h)<u.reach+90
    const pool=hunt||!front.length?candidates:u.ranged?front:candidates.filter(h=>frontSlot(h.slot)||exposed(h))
    return best(alternatives(pool),h=>{
      const back=backSlot(h.slot)
      let score=(u.threat.get(h)||0)+(u.focus===h?38:0)
      const gap=distance(u,h)
      score-=gap*(hunt?.12:.42)
      // A nearby melee enemy can punish a ranged hero advancing past cover.
      if(!hunt&&exposed(h))
        score+=180*(1-Math.max(0,gap-u.reach)/90)
      if(hunt){
        score+=(back?215:0)+(1-h.hp/h.max)*110
        if(h.role===(u.flanker?'Support':'Mage'))score+=47
      }else{
        score+=back?0:88
        if(h.role==='Tank')score+=42
      }
      return score
    })
  }
  aggro(foe,hero,n){
    foe.threat.set(hero,Math.min(420,(foe.threat.get(hero)||0)+n))
  }
  // A monster's destination (intent) can be behind a defender. Its actual
  // attack target is the closest obstruction on that route, not the destination.
  blocker(m,goal,candidates){
    if(m.ranged||!goal)return null
    const dx=goal.x-m.x,dy=goal.y-m.y,len=Math.max(1,Math.hypot(dx,dy))
    return best(candidates.filter(h=>{
      if(h===goal||h.stun>this.time)return false
      if(!m.boss&&(backSlot(h.slot)||!h.parryCD||m.flanker))return false
      const x=h.x-m.x,y=h.y-m.y
      const along=(x*dx+y*dy)/len
      const across=Math.abs(x*dy-y*dx)/len
      const width=m.boss?108:h.capacity?83:57
      return along>0&&along<len&&across<width&&distance(m,h)<m.reach+55
    }),h=>-distance(m,h))
  }
  planDefense(){
    const allies=living(this.allies),enemies=living(this.foes)
    const tank=allies.find(h=>h.avatarUntil>this.time)||allies.find(h=>h.capacity)
    const forced=tank?.taunt>this.time
    let room=tank?tank.capacity+Number(forced):0
    const priority=m=>(m.boss?2000:0)+(forced&&m.flanker?1000:0)+
      (m.focus===tank?45:0)-(tank?distance(m,tank):0)
    enemies.sort((a,b)=>priority(b)-priority(a))
    for(const m of enemies){
      // A ritual or a marked area is committed to the ground, not a hero.
      if(m.cast?.area||m.cast?.summon)continue
      // Sacred Resolve only redirects enemies caught in the initial pulse.
      if(m.challengedUntil>this.time&&m.challenger.hp){
        const guard=m.challenger
        if(m.cast&&m.cast.v!==guard){m.cast=null;m.next=this.time+.1;m.until=this.time}
        m.focus=m.intent=m.heldBy=guard
        if(guard===tank)room=Math.max(0,room-1)
        continue
      }
      // A full tank can still be shot when it is the last living frontline hero.
      const spareFront=allies.some(h=>h!==tank&&frontSlot(h.slot))
      const choices=!room&&tank&&allies.length>1&&(spareFront||backSlot(tank.slot)||m.flanker)
        ?allies.filter(h=>h!==tank):allies
      m.heldBy=null
      const goal=m.hunter?this.crystal:this.target(m,choices)
      if(!goal)continue
      const passive=room&&!m.ranged&&!m.flanker&&!(m.boss&&m.turn%2)
        &&distance(m,tank)<282&&Math.abs(m.y-tank.y)<122
      const intercept=this.blocker(m,goal,choices)
      let focus=forced&&room?tank:intercept||(passive?tank:goal)
      // Preserve a committed swing unless taunted, over capacity or a
      // defender has just stepped into a boss's path.
      if(m.cast&&choices.includes(m.cast.v)&&!(forced&&room)&&!(m.boss&&intercept&&m.cast.v===m.cast.goal)){
        focus=m.cast.v
      }
      if(m.cast&&m.cast.v!==focus){
        m.cast=null;m.next=this.time+.1;m.until=this.time
      }
      m.intent=forced&&room?tank:goal
      m.focus=focus
      if(focus===tank){
        m.heldBy=tank
        room=Math.max(0,room-1)
      }
    }
    this.nextPlan=this.time+.12
  }
  // Formation determines approach lanes and the safe distance of ranged units.
  destination(u,v,units){
    const sign=u.enemy?-1:1
    const side=Math.sign(v.x-u.x)||sign
    const d=distance(u,v)
    if(u.ranged){
      // Hold a firing position. Reposition once with a buffer instead of
      // chasing the moving edge of the attack radius on every frame.
      if(!u.enemy&&!u.order&&this.time<.65)return u
      if(!u.placement||distance(u.placement,v)>u.reach||d>u.reach+28){
        const y=u.homeY
        const span=Math.sqrt((u.reach-48)**2-(v.y-y)**2)
        const x=d<=u.reach?u.x:clamp(u.x,v.x-span,v.x+span)
        u.placement={x,y}
      }
      const support=u.role==='Support'||u.mend
      if(!u.boss&&!v.ranged&&v.focus===u&&d<(support?215:192)&&this.time>=(u.evadeAt||0)){
        u.placement={x:clamp(u.x-side*(support?66:48),75,1125),y:u.homeY}
        u.evadeAt=this.time+4
      }
      if(distance(u,u.placement)<14&&d<=u.reach)return u
      if(d>u.reach&&distance(u,u.placement)<14)return v
      return u.placement
    }
    if(d<=u.reach)return u
    // Pick a path above/below the scrum to reach an unguarded backline.
    const flank=(u.flanker&&backSlot(v.slot)&&v.taunt<=this.time)||u.ai?.flank
    if(flank&&side===sign&&Math.abs(v.x-u.x)>185){
      const edge=u.flankLane??(v.homeY>400?515:302)
      return {x:v.x-sign*108,y:edge}
    }
    // Reserve offsets relative to a moving target. Reconsider occupied
    // positions periodically, with a bias toward keeping the current one.
    if(!u.spot||this.time>=u.replan){
      const radius=u.reach-(v.boss||u.boss?6:14)
      const lane=clamp((u.homeY-v.homeY)*.53,-69,69)
      let score=Infinity,chosen
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4
        const dx=radius*Math.cos(angle),dy=radius*Math.sin(angle)
        const p={x:v.x+dx,y:v.y+dy}
        if(p.x<75||p.x>1125||p.y<303||p.y>517)continue
        let cost=distance(u,p)+Math.abs(dy-lane)*.35+(dx*side>1?heavyUnit(u)?170:45:0)
        if(u.spot?.i===i)cost+=u.blocked>=.6&&u.blocked<.92?180:-55
        for(const w of units){
          if(w===u||w===v)continue
          cost+=Math.max(0,spacing(u,w)-footprint(p,w))*2
          if(w.focus===v&&w.spot&&distance(w,v)>w.reach)
            cost+=Math.max(0,124-footprint({x:dx,y:dy},w.spot))*3
        }
        if(cost<score){chosen={i,x:dx,y:dy};score=cost}
      }
      u.spot=chosen
      u.replan=this.time+.32
    }
    return u.spot?{x:v.x+u.spot.x,y:v.y+u.spot.y}:v
  }
  steer(u,point,units){
    u.detouring=false
    const length=distance(u,point)
    if(length<10||distance(u,u.focus)<u.reach+18)return point
    const dx=(point.x-u.x)/length,dy=(point.y-u.y)/length
    let near=Infinity,obstacle
    for(const w of units){
      if(w===u||w===u.focus||w.enemy===u.enemy&&u.blocked>=1)continue
      const x=w.x-u.x,y=w.y-u.y
      const along=x*dx+y*dy
      const width=(w.enemy===u.enemy?105:heavyUnit(w)?112:90)+(w.boss||u.boss?23:0)
      if(along<=0||along>Math.min(length+24,width+58)||along>=near)continue
      if(Math.abs(x*dy-y*dx)>width*Math.hypot(dy,dx/1.55))continue
      near=along;obstacle=w
    }
    if(!obstacle)return point
    // Keep the same passing side until clear, including at the arena edges.
    if(u.obstacle!==obstacle||this.time>=u.passUntil){
      const sideCost=sign=>{
        const x=obstacle.x-sign*dy*120,y=obstacle.y+sign*dx*85
        const p={x:clamp(x,75,1125),y:clamp(y,303,517)}
        return distance(p,u)+distance(p,point)+4*Math.hypot(p.x-x,p.y-y)
      }
      u.pass=sideCost(1)<=sideCost(-1)?1:-1
      u.obstacle=obstacle
      u.passUntil=this.time+.55
    }
    u.detouring=true
    const offset=u.blocked>=.3?110:78
    return {x:u.x+dx*54-dy*u.pass*offset,y:u.y+dy*54+dx*u.pass*offset}
  }
  move(u,units){
    const t=this.time
    if(u.dragon||u.frozenUntil>t)return
    if(!u.enemy&&(!u.focus?.hp||t>=u.nextThink)){
      u.focus=this.target(u)
      u.nextThink=t+.18
    }
    const v=u.focus
    u.detouring=false
    u.advancing=false
    if(u.surge){
      const f=clamp((t-u.surge.at)/.30,0,1)
      u.x=Math.min(1130,u.surge.x+u.surge.distance*(1-(1-f)**2))
      u.vx=u.vy=0
      if(f>=1-1e-8)u.surge=null
      return
    }
    if(u.pursuing!==v){
      u.pursuing=v;u.spot=u.obstacle=u.placement=null;u.blocked=0
    }
    if(!v)return
    const locked=u.stun>t||u.cast||u.parried>t||u.busy>t||u.recover>t
    if(!locked&&Math.abs(v.x-u.x)>10)u.face=Math.sign(v.x-u.x)
    let point=this.destination(u,v,units)
    if(!locked&&distance(u,v)>u.reach&&point!==u){
      u.advancing=true
      point=this.steer(u,point,units)
    }
    const dx=clamp(point.x,75,1125)-u.x,dy=clamp(point.y,303,517)-u.y
    const speed=locked?0:Math.min(u.speed*(u.slowUntil>t?.55:1),Math.hypot(dx,dy)*4)
    const factor=speed/Math.max(1,Math.hypot(dx,dy))
    u.vx+=(dx*factor-u.vx)*(locked?.52:.19)
    u.vy+=(dy*factor-u.vy)*(locked?.52:.19)
    u.x+=u.vx*TICK
    u.y+=u.vy*TICK
  }
  pull(v,center,duration,caster){
    if(!v.boss)v.well={center,until:this.time+duration,duration,caster}
  }
  applyPull(v){
    const {center,until,duration,caster}=v.well
    if(!caster.hp||this.time>until+1e-8){v.well=null;return}
    // Move along both axes before collision resolution, even while casting.
    const progress=clamp(1-(until-this.time)/duration,0,1)
    const weight=1-Math.exp(-(1+10*progress)*TICK)
    v.x+=(center.x-v.x)*weight
    v.y+=(center.y-v.y)*weight
    v.vx=v.vy=0
  }
  finishMove(u){
    const travel=Math.hypot(u.x-u.prevX,u.y-u.prevY)
    u.walk+=travel
    u.walkSpeed=travel/TICK
    const v=u.focus
    // Measure sustained progress so oscillating against a blocker counts
    // as stuck, while a cast, stun or successful arrival clears the timer.
    if(!u.advancing||distance(u,v)<=u.reach){u.blocked=0;return}
    if(!u.blocked||distance(u,v)<u.bestGap-9){
      u.bestGap=distance(u,v)
      u.blocked=0
    }
    u.blocked+=TICK
    if(u.blocked>=.6&&u.blocked<.6+TICK)u.replan=0
    if(u.blocked>=1.5&&(u.enemy||this.auto)&&!u.order?.hp&&!(v.taunt>this.time)&&!v.bossLock){
      u.avoid=v;u.avoidUntil=this.time+1.2;u.nextThink=0
    }
  }
  separate(units){
    // Elliptical footprints leave room for a second row in the side view.
    for(let i=0;i<units.length;i++){
      const a=units[i]
      for(const b of units.slice(i+1)){
        if(a.stormUntil>this.time||b.stormUntil>this.time)continue
        const dy=(a.y-b.y)*1.55
        const dx=a.x-b.x||(dy===0 ? .01 : 0)
        const dist=Math.hypot(dx,dy)
        // A distant victim can cross a boss on its way to the well.
        // Near the center it takes the full separation impulse instead.
        const pulled=a.boss&&b.well?b:b.boss&&a.well?a:null
        if(pulled&&distance(pulled,pulled.well.center)>125)continue
        const width=spacing(a,b)
        if(dist>=width)continue
        const push=(width-dist)*.28/dist
        const massA=mass(a),massB=mass(b)
        // A blink into a crowded boss lane yields to allies already in melee.
        const landing=a.landingUntil>this.time?a:b.landingUntil>this.time?b:null
        const displaced=pulled||(landing&&sameSide(a,b)?landing:null)
        const share=displaced?(displaced===a?1:0):massB/(massA+massB)
        a.x+=dx*push*share;b.x-=dx*push*(1-share)
        a.y+=dy*push*share/1.55;b.y-=dy*push*(1-share)/1.55
      }
      a.x=clamp(a.x,70,1130);a.y=clamp(a.y,300,520)
    }
    if(this.stage.invasion)for(const u of units){
      if(u.dragon){u.x=u.homeX;u.y=u.homeY}
      else if(u.frozenUntil>this.time){u.x=u.prevX;u.y=u.prevY}
      else if(this.stage.boss)u.x=Math.min(u.x,this.foes[0].x-76)
    }
  }
  clearOfPulse(wind){
    if(!this.stage.boss)return true
    const boss=this.foes[0]
    return boss.hp>0&&!boss.wardActive&&boss.nextPulse-this.time>pulseLead+wind
  }
  summonAvailable(){
    if(!this.summonPoint||this.foes[this.summonSlot]?.hp)return false
    if(this.summonSlot>=enemyGrid.length){
      const free=this.foes.findIndex(m=>!m.hp)
      if(free<0)return false
      this.summonSlot=free
    }
    return true
  }
  basic(u){
    const v=u.focus
    if(u.dragon&&(u.shatter||u.nextPulse-this.time<=3))return
    if(u.next>this.time||u.stun>this.time||u.parried>this.time)return
    if(u.summon&&this.time>=u.summonAt&&this.summonAvailable()&&this.clearOfPulse(summonWind)){
      const [x,y]=this.summonPoint
      u.cast={summon:u.summon,x,y,name:u.skill,release:this.time+summonWind}
      this.animate(u,'wind',summonWind)
      return
    }
    if(!v?.hp||distance(u,v)>u.reach)return
    const heavy=u.celestial==='azrael'&&!u.wardUsed||u.armored&&u.turn%2===1||u.cleaver&&u.turn%3===2
    const bash=u.bash&&u.turn%3===1
    const special=(u.spire||u.slam)&&u.turn>0&&this.time>=(u.skillAt||0)&&this.clearOfPulse(1)
    const area=special?(u.spire?{x:v.x,y:v.y,radius:115}:
      {x:u.x,y:u.y,radius:275,angle:Math.atan2(v.y-u.y,v.x-u.x),halfAngle:Math.PI/4}):null
    const name=heavy||special?u.skill:bash?'Shield Bash':u.basicName
    const wind=special?1:heavy?.95:bash?.75:u.enemy?.39:u.avatarUntil>this.time?.32:u.ranged?.23:.19
    u.cast={v,heavy,bash,area,name,goal:u.intent,release:this.time+wind}
    this.animate(u,'wind',wind,v)
    u.next=this.time+u.rate*(u.frenzy&&u.hp<u.max*.5?.62:1)/(1-(u.chillStacks||0)*.1)
  }
  release(u){
    const {v,heavy,goal,area,summon,bash,name}=u.cast
    u.cast=null
    if(summon){
      if(!this.clearOfPulse(0)||!this.summonAvailable())return
      const knight=this.spawn(summon,this.summonSlot,this.summonPoint)
      this.foes[this.summonSlot]=knight
      u.summonAt=this.time+9
      u.next=this.time+u.rate
      this.animate(u,'attack',.32)
      this.event('raiseKnight',knight,{color:'#e0abff'})
      return
    }
    if(area){
      u.turn++
      u.skillAt=this.time+(u.quarry?8:u.spire?7:5)
      this.animate(u,'attack',.4)
      u.recover=this.time+.25
      this.event('blast',u,{area})
      for(const h of living(this.allies)){
        if(inBlast(area,h))this.strike(u,h,u.spire?.85:1.35,{name,slow:u.spire,special:true})
      }
      return
    }
    if(!v.hp||distance(u,v)>u.reach+48){
      u.next=this.time+.12
      return
    }
    this.animate(u,'attack',.32,v)
    u.recover=this.time+.17
    u.turn++
    if(!u.enemy)chargeUltimate(u,17,this.time)
    if(u.instinct==='qinglong'){
      const spirit={amount:1},third=u.turn%3===0
      for(const foe of living(this.foes)){
        if(distance(v,foe)>145)continue
        const hit=this.makeStrike(u,foe,foe===v?(third?1.5:1):.6,{name,divine:true,heavy:third})
        this.shots.push({...hit,spirit})
      }
      if(u.awakenedUntil>this.time){
        this.strike(u,v,u.passive,{name:'Jade Echo',delay:.2,divine:true})
        this.event('jadeEcho',u,{target:v,dir:u.face})
      }
      return
    }
    if(u.avatarUntil>this.time){
      const {avatar,factor}=u.skillReferences.ultimate
      const third=++u.avatarSwings%3===0
      this.event('divineSlam',v,{source:u,third,radius:avatar.reach})
      for(const foe of living(this.foes)){
        if(distance(v,foe)>avatar.reach)continue
        this.strike(u,foe,avatar.power,{name,heavy:true,divine:true})
        if(third)this.strike(u,foe,factor,{name:u.ult,skill:true,ult:true,divine:true,delay:.18})
      }
      return
    }
    if(u.mend){
      const ally=weakest(this.foes)
      const n=Math.min(ally.max-ally.hp,Math.round(u.atk*1.65))
      ally.hp+=n
      this.event('heal',ally,{n,color:'#88ffe3',healer:u})
      return
    }
    const screened=u.armored&&heavy&&goal?.hp&&goal!==v
    if(bash)u.coverAt=Math.max(u.coverAt,this.time+2.5)
    this.strike(u,v,u.celestial==='azrael'?1:screened?1.6:heavy?(u.cleaver?1.45:2):bash?1.25:1,{heavy,name,travel:u.ranged&&!u.skillReferences?.active.beam})
    if(screened){
      this.event('intercept',v,{text:'Intercept',color:'#ffd776'})
      if(!(v.parryCD&&v.parryReady<=this.time))this.strike(u,goal,.65,{travel:true,name,special:true})
    }
  }
  gainSpirit(h,n){
    if(h.awakenedUntil>this.time)return
    h.spirit+=n
    if(h.spirit>=5)this.awakenDragon(h)
  }
  awakenDragon(h,seconds=10){
    h.spirit=0
    h.awakenedUntil=this.time+seconds
    this.event('intercept',h,{text:'Dragon Awakening',color:h.color})
  }
  strike(u,v,mult,options){
    this.shots.push(this.makeStrike(u,v,mult,options))
  }
  makeStrike(u,v,mult,{travel=false,delay=0,hitIndex=0,heavy=false,skill=false,ult=false,stun=0,name,slow,special=false,divine=false}={}){
    const at=this.time+delay
    const flight=!travel?0:usesFlintlock(u)?clamp(distance(u,v)/2600,.08,.3):clamp(distance(u,v)/1120,.14,.62)
    const key=ult?'ultimate':'active'
    const attack=skill?u[u.skillReferences[key].scaling]:u.atk
    const raw=attack*mult*daybreakMultiplier(u,this.time)*(skill?skillLevelMultiplier(u.skillLevels[key]):1)
    return {u,v,x:u.x,y:u.y-68,at,impact:at+flight,raw,travel,hitIndex,heavy,skill,ult,stun,name,slow,special,divine}
  }
  resolveEscort(target,attacker){
    const escort=readyEscort(target,this.time,attacker)
    if(!escort)return target
    escort.coverAt=this.time+4
    escort.guardPose=this.time+.42
    this.event('intercept',escort,{text:'Guard!',color:'#ffd776'})
    return escort
  }
  impact(s){
    const {u,raw,heavy,skill,ult,stun}=s,t=this.time
    let v=s.v
    if(!v.hp)return
    const ability=skill?u.skillReferences[ult?'ultimate':'active']:null
    if(!s.divine&&!ability?.chain&&!ability?.flurry&&!ability?.phoenix&&ability?.scope!=='area'&&!ability?.radius)v=this.resolveEscort(v,u)
    if(v.guardedUntil>t&&v.guard?.hp>0&&v.guard.stun<=t){
      v=v.guard
      this.event('intercept',v,{text:'Intercept',color:'#ffd776'})
    }
    if(v.avatarUntil>t||v.wrathUntil>t)return
    // Scale direct boss blows only. Poison and burn still use the original raw attack.
    const pressure=u.boss&&!skill&&!ult&&!s.special&&this.stage.boss?clamp((this.stage.floor-10)/20,0,1):0
    // Only claw strikes go through impact. Breath, sweep and pulse keep their own scaling.
    const claw=u.dragon?1.7*(v.frozenUntil>t?1.5:1):1
    const direct=raw*(1+.25*pressure)*claw
    // A parry protects only its owner. A second attacker can exploit the cooldown.
    if(v.parryCD&&v.parryReady<=t&&!(v.frozenUntil>t)){
      v.parryReady=t+v.parryCD
      v.parried=t+.28
      v.blocked++
      chargeUltimate(v,28,t)
      this.parries++
      this.event('parry',v,{color:'#83edff'})
      if(v.instinct==='qinglong')this.gainSpirit(v,2)
      this.damage(u,v,direct*.25,{parried:true,attackName:s.name})
      if(!v.hp)return
      if(u.hp){
        u.broken=t+6
        this.damage(v,u,v.atk*1.45,{counter:true})
      }
      return
    }
    const beam=!ult&&u.skillReferences?.active.beam
    if(beam)this.event('beam',u,{target:v,skillBeam:skill})
    const dodge=v.phantomDodgeUntil>t?v.skillReferences.active.phantom.evasion:0
    const miss=(v.evasion??0)+dodge+100-(u.accuracy??100)+(u.blindUntil>t?40:0)
    if(miss>0&&this.roll()<miss){
      this.event('evade',v,{text:'Evade'})
      return
    }
    if(ability?.blind&&!(v.blindUntil>t)){
      v.blindUntil=t+ability.blind
      this.event('blind',v,{text:'Blind'})
    }
    if(ability?.fang)v.fangUntil=t+5
    if(ability?.command){
      u.commandTarget=v
      u.commandUntil=t+ability.command.seconds
      u.nextThink=t
    }
    if(s.spirit)s.spirit.connected=true
    if(ability?.armorBreak)v.exposedUntil=t+ability.armorBreak
    if(ability?.poison)v.poison={source:u,next:t+1,ticks:ability.poison,damage:raw*.1}
    const execute=ability?.execution?1+ability.execution.bonus*(1-v.hp/v.max):ability?.execute&&v.hp/v.max<.35?1.4:1
    const elite=ability?.eliteBonus&&isEliteTarget(v)?1+ability.eliteBonus:1
    const focused=beam&&u.lastBeam===v
    if(beam)u.lastBeam=v
    if(u.instinct==='aegis'&&!ult){
      u.sunHits=((u.sunHits||0)+1)%3
      if(!u.sunHits){
        u.barrier=Math.round(u.max*u.passive*(1+u.shieldStrength/100))
        this.event('intercept',u,{text:'Aegis +'+u.barrier,color:u.color})
      }
    }
    const gravity=u.instinct==='gravity'
    if(gravity&&!ult)v.gravity=(v.gravity||0)+1
    if(gravity&&skill&&!ult&&s.center)this.pull(v,s.center,ability.drawTime,u)
    const cut=ability?.flurry?s.hitIndex+1:0
    this.damage(u,v,direct*execute*elite*(focused?1+u.passive:1),{heavy,skill,ult,pierce:ability?.pierce,attackName:s.name,
      cut,rapidHit:s.thrust||s.bolt||s.rain||(cut&&cut<ability.hits?cut:0),
      thrust:s.thrust,finishingThrust:!!(s.line&&ult),drawn:gravity&&skill})
    if(ability?.execution&&!v.hp&&v.enemy&&!v.crystal){
      const refund=Math.min(u.energyCost-u.energy,u.energyCost*ability.execution.refund)
      u.energy+=refund
      if(refund)this.event('intercept',u,{text:'+'+refund+' Energy',color:u.color})
    }
    if(!skill&&u.instinct==='spiritOrb')this.spiritBlade(u,v,direct)
    if(!skill&&u.instinct==='hwarang'&&u.hp){
      // Only the direct hit advances the counter. Each echo rolls its own crit.
      const marked=u.commandTarget===v&&u.commandUntil>t
      const rawFeather=direct*u.passive*(marked?1+u.skillReferences.active.command.bonus:1)
      for(let i=0;i<u.feathers&&v.hp;i++)
        this.damage(u,v,rawFeather,{attackName:u.passiveReference.name,rapidHit:true})
      if(++u.featherHits%3===0)u.feathers=Math.min(3,u.feathers+1)
    }
    if(gravity&&v.gravity&&(ult||v.gravity===5)){
      const stacks=v.gravity
      v.gravity=0
      if(ult)this.gravityBurst(u,v,stacks)
      else if(s.bursts)s.bursts.push(v)
      else this.gravityBurst(u,v,5)
    }
    if(!skill&&u.instinct==='staticCharge'){
      v.shock=((v.shock||0)+1)%3
      if(!v.shock){
        this.event('discharge',v,{source:u,radius:145})
        for(const foe of living(this.foes))if(distance(v,foe)<=145)
          this.damage(u,foe,u.magicAtk*u.passive*daybreakMultiplier(u,t),{attackName:u.passiveReference.name})
      }
    }
    if(!v.hp)return
    if(u.venom)v.poison={source:u,next:t+1,ticks:3,damage:raw*.1}
    if(u.burn)v.poison={burn:true,source:u,next:t+1,ticks:3,damage:raw*.12}
    if(v.stormUntil>t)return
    if(u.sentinel&&s.name==='Shield Bash'&&!v.crystal){
      v.x=clamp(v.x+Math.sign(v.x-u.x)*76,70,1130)
    }
    if(u.chill)v.next=Math.max(t,v.next)+.65
    if(s.slow){
      v.slowUntil=t+2
      v.next=Math.max(t,v.next)+.65
    }
    const crush=u.crush&&(!this.stage.boss||this.foes[0].nextPulse-t>1.2)
    if(!v.boss&&(stun||crush)){
      v.stun=Math.max(v.stun,t+(stun||.65))
      v.cast=null
      v.until=t
    }
    if(v.counter>t&&u.hp&&!(v.frozenUntil>t))this.damage(v,u,v.atk*1.5,{counter:true})
  }
  spiritBlade(u,v,raw){
    // One counter spans targets. Secondary hits bypass impact so they never charge it.
    const hits=u.orbHits=(u.orbHits||0)+1
    const echo=(factor,name)=>this.damage(u,v,raw*factor,{attackName:name,rapidHit:true})
    if(hits%5===0){
      this.event('spiritOrb',u,{target:v})
      if(v.hp)echo(u.passive,u.passiveReference.name)
    }
    if(v.hp&&hits%3===0)echo(.8,u.basicName)
    if(v.hp&&u.phantomUntil>this.time)echo(u.skillReferences.active.phantom.echo,u.skill)
  }
  gravityBurst(u,center,stacks){
    const radius=stacks===5?145:0
    this.event('collapse',center,{source:u,radius,color:u.color})
    // Secondary damage must never add stacks or start a recursive explosion.
    for(const foe of living(this.foes)){
      if(radius?distance(foe,center)>radius:foe!==center)continue
      this.damage(u,foe,u.physicalAtk*.3*stacks*daybreakMultiplier(u,this.time),{collapse:true})
    }
  }
  roll(){
    this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0
    return this.seed/4294967296*100
  }
  damage(u,v,raw,flags){
    const t=this.time
    if(v.avatarUntil>t||v.wrathUntil>t)return
    const cover=v.wingCover
    if(cover?.until>t&&cover.source.hp&&cover.source.stun<=t&&!flags.redirected){
      const share=raw*cover.fraction
      this.damage(u,cover.source,share,{...flags,redirected:true})
      raw-=share
    }
    if(v.crystal){
      const n=Math.min(v.hp,Math.max(1,Math.round(raw)))
      v.hp-=n;v.hit=t+.2
      this.event('hit',v,{n,source:u,color:'#cfb0ff'})
      return
    }
    const critical=this.roll()<u.crit
    const magic=flags.magic||u.role==='Mage'||u.role==='Support'||u.damageType==='magic'
    const defense=magic?(v.magicDef??v.def):(v.physicalDef??v.def)*(v.exposedUntil>t?.7:v.fangUntil>t?.8:1)*(1-(flags.pierce||0))
    const armor=100/(100+defense*2)
    let n=raw*armor*(critical?(u.criticalDamage??160)/100:1)
    if(u.instinct==='qinglong')n*=1+(u.awakenedUntil>t?.30:.03*u.spirit)
    if(v.instinct==='qinglong')n*=1-(v.awakenedUntil>t?.25:.03*v.spirit)
    if(u.sirenUntil>t)n*=1+u.sirenDamage
    if(u.weakenedUntil>t)n*=1-u.weakened
    if(v.markedUntil>t)n*=(v.roccoUntil>t?1+v.roccoBonus:1.1)*(u.nehra?1.05:1)
    if(v.hp<v.max*.5){
      if(v.dunfell)n*=.97
      if(v.instinct==='fortify')n*=1-v.passive
    }
    if(u.instinct==='crush'&&isEliteTarget(v)||u.instinct==='resolve'&&u.hp<u.max*.6||
       u.instinct==='finish'&&v.hp<v.max*.4||u.instinct==='opener'&&v.hp>v.max*.6)n*=1+u.passive
    if(u.instinct==='gravity'&&v.gravity)n*=1+u.passive*v.gravity
    if(u.instinct==='weaken'&&flags.skill&&(v.weakenedUntil<=t||!v.weakened||u.passive>=v.weakened)){
      v.weakened=u.passive;v.weakenedUntil=t+4
      this.event('intercept',v,{text:'Weaken',color:'#c7b8ff'})
    }
    if(v.boss&&u.bossResistance)n*=1-u.bossResistance/100
    if(v.boss&&u.bossGear)n*=1+bossGearBonus.damage*u.bossGear
    if(flags.pulse&&v.bossGear)n*=1-bossGearBonus.pulse*v.bossGear
    if(v.quarry)n*=v.stagger>0 ? .6 : v.stun>t ? 1.25 : 1
    else if(v.boss&&v.stun>t)n*=1.15
    if(v.stormUntil>t)n*=1-v.skillReferences.ultimate.storm.reduction
    if(v.shield>t)n*=1-(v.shieldReduction??.65)
    if(v.taunt>t)n*=.5
    if(v.armored&&v.broken<=t)n*=.48
    if(v.id===10&&v.enemy&&this.foes.some(m=>m.mend&&m.hp))n*=.3
    n=Math.max(1,Math.round(n))
    if(v.aegisUntil>t&&v.aegisHp>0){
      const absorbed=Math.min(n,v.aegisHp)
      n-=absorbed;v.aegisHp-=absorbed
    }
    if(v.honorUntil>t&&v.honorShield>0){
      const absorbed=Math.min(n,v.honorShield)
      n-=absorbed;v.honorShield-=absorbed
    }
    if(v.tideUntil>t&&v.tideShield>0){
      const absorbed=Math.min(n,v.tideShield)
      n-=absorbed;v.tideShield-=absorbed
    }
    n=Math.min(v.hp,n)
    if(v.barrier>0){
      const absorbed=Math.min(n,v.barrier)
      n-=absorbed;v.barrier-=absorbed
    }
    if(v.boss&&v.barrier===0&&v.wardActive){
      v.wardActive=false
      this.event('intercept',v,{text:'Ward broken',color:'#91ffcf'})
    }
    if(v.boss&&!v.wardUsed&&v.hp>Math.floor(v.max/2)&&v.hp-n<=Math.floor(v.max/2)){
      n=v.hp-Math.floor(v.max/2)
      v.wardUsed=v.wardActive=true
      v.barrier=Math.round(v.max*[.08,.10,.12,.15,.20,.22,.055][this.stage.chapter])
      v.nextPulse=t+4
      if(this.celestia)this.celestia.ward(t)
      this.event('intercept',v,{text:'Break ward! 4s',color:'#ffce87'})
    }
    const guardian=this.guardian
    if(n>=v.hp&&v.hp&&!v.enemy&&guardian?.hp&&!guardian.honorUsed&&guardian!==v){
      guardian.honorUsed=true
      v.honorUntil=t+4
      v.honorShield=Math.round(guardian.max*.2)
      this.event('intercept',v,{text:'Guardian of Honor',guardian,color:guardian.color})
      this.awakenDragon(guardian)
      return
    }
    v.hp-=n
    u.total+=n
    if(v.boss&&v.enemy)u.bossDamage+=n
    if(v.enemy)this.aggro(v,u,n*u.threat/100)
    else if(!flags.parried)chargeUltimate(v,10,t)
    if(v.boss&&v.hp&&(!v.dragon||v.nextPulse-t>3)&&v.stagger>0&&v.stun<=t&&!flags.dot){
      const amount=flags.counter?10:flags.cut?6/u.skillReferences.ultimate.hits:flags.thrust?1:flags.ult?6:flags.skill?4:1
      v.stagger=Math.max(0,v.stagger-(v.quarry?amount+400*n/v.max:amount)*(u.specialty==='Breaker'?2:1))
      if(v.stagger===0){
        this.breaks++
        if(v.dragon)v.shatter=null
        v.stun=t+(v.quarry?4:2.5);v.cast=null;v.until=t
        if(v.quarry)v.restoreAt=t+12
        if(!this.celestia)v.nextPulse=Math.max(v.nextPulse,v.stun+.25)
        this.event('intercept',v,{text:v.quarry?'Break! +25%':'Break! +15%',color:'#ffe284'})
      }
    }
    v.hit=t+.13
    const dir=Math.sign(v.x-u.x)||u.face
    const resistance=v.boss||v.stormUntil>t?0:v.capacity?.5:1
    if(!flags.rapidHit&&!flags.drawn&&!flags.collapse)v.vx+=dir*resistance*(flags.heavy||flags.ult?260:80)
    this.event('hit',v,{n,critical,dir,source:u,color:u.color,...flags})
    if(v.hp&&v.instinct==='sacredResolve'&&!flags.dot){
      v.resolveHits=((v.resolveHits||0)+1)%5
      if(!v.resolveHits){
        const heal=Math.min(v.max-v.hp,Math.round(v.max*v.passive))
        v.hp+=heal;v.healed+=heal
        if(heal)this.event('heal',v,{n:heal,source:v,color:'#74ffc5'})
        for(const foe of living(this.foes))if(distance(v,foe)<=282){
          foe.challenger=v;foe.challengedUntil=t+2
        }
        this.event('intercept',v,{text:v.passiveReference.name})
        this.nextPlan=t
      }
    }
    if(!v.enemy&&v.hp&&n>0)this.autoDrink(v)
    if(!v.hp){
      v.cast=null
      this.animate(v,'defeat',.85)
      if(v.enemy){this.kills++;if(this.stage.dungeon===1)this.points+=v.points??(v.elite?2:1)}
      else{
        // Visual events expire after 1.15s. Keep the actual causes for the result screen.
        const attack=flags.pulse?pulseName(u):flags.dot?(u.venom?'Venom':'Burn'):flags.attackName||u.basicName||'Attack'
        this.lastKO={id:v.id,at:t,source:u.name,attack,pulse:!!flags.pulse,charged:!!flags.charged,
          flank:!!u.flanker&&!flags.dot&&!flags.pulse}
        this.firstKO??=this.lastKO
      }
    }
  }


  autoDrink(h){
    const {threshold=20}=this.stage
    if(!this.stage.potion||h.hp<=0||h.drinks>=2||h.hp*100>h.max*threshold)return
    const potion=availablePotion(this.inventory,this.stage.potion)
    const dose=potions[potion]
    if(!dose)return
    const n=Math.min(h.max-h.hp,Math.round(h.max*dose.heal))
    this.inventory[potion]--
    h.drinks++
    h.hp+=n;h.healed+=n
    this.event('heal',h,{n,source:h,potion,color:'#74ffc5'})
  }
  updateHymn(h,t){
    const song=h.hymn,ability=h.skillReferences.ultimate
    const {start,initial,regen,ticks}=ability.hymn
    const age=t-song.at
    if(!h.hp){h.hymn=null;return}
    if(age<start)return
    if(!song.next){
      const front=waveFront(age,ability)
      for(const v of living(this.foes)){
        if(v.dragon||v.x>front||song.hit.has(v))continue
        song.hit.add(v)
        const distance=v.boss||v.grade==='miniboss'?55:v.elite?110:220
        v.surge={at:t,x:v.x,distance}
      }
    }
    if(age+1e-8<ability.duration+song.next)return
    const factor=song.next?regen:initial
    const raw=Math.round(h.healingPower*(1+h.healingBonus/100)*skillLevelMultiplier(h.skillLevels.ultimate)*factor)
    for(const a of living(this.allies)){
      const n=Math.min(a.max-a.hp,raw)
      a.hp+=n;h.healed+=n
      const extra=Math.round((raw-n)*h.passive)
      if(extra>0){
        const current=a.tideUntil>t?a.tideShield:0
        a.tideShield=Math.min(Math.floor(a.max*.1),current+extra)
        a.tideUntil=t+5
      }
      if(n){
        for(const v of living(this.foes))this.aggro(v,h,n*.28)
        this.event('heal',a,{n,source:h,ult:true,color:h.color})
      }
    }
    if(++song.next>ticks)h.hymn=null
  }
  inReach(h,ult=false){
    if(ult&&h.role==='Tank'&&h.skillReferences.ultimate.scope==='area')
      return living(this.foes).some(v=>distance(h,v)<=h.skillReferences.ultimate.radius)
    const ability=h.skillReferences[ult?'ultimate':'active']
    if(ability.aegis||ability.avatar||ability.phantom||ability.execution)return true
    if(ability.blessing)return this.allies.some(a=>a!==h&&a.hp>0)
    if(h.order?.hp&&ability.scaling!=='healingPower'&&!(ult&&h.role==='Tank')){
      return distance(h,h.order)<=h.reach
    }
    if(!h.skillReferences.active.melee)return true
    const target=this.target(h)
    return !!target&&distance(h,target)<=h.reach+20
  }
  applySupport(h,key){
    const ability=h.skillReferences[key],t=this.time,ult=key==='ultimate',foes=living(this.foes)
    if(ability.haste){
      for(const ally of living(this.allies)){
        ally.hasteUntil=t+ability.haste.duration
        ally.hasteBonus=ability.haste.bonus
      }
    }
    if(ability.scaling==='healingPower'){
      for(const a of ability.scope==='party'?living(this.allies):[weakest(this.allies)]){
        const raw=h[ability.scaling]*(h.instinct==='mend'&&a.hp<a.max*.5?1+h.passive:1)*(1+h.healingBonus/100)*skillLevelMultiplier(h.skillLevels[key])*ability.factor
        const n=Math.min(a.max-a.hp,Math.round(raw))
        a.hp+=n;h.healed+=n
        if(ult&&!ability.cocktail)a.buff=t+7
        for(const v of foes)this.aggro(v,h,n*.28)
        this.event('heal',a,{n,source:h,ult,color:'#74ffc5'})
      }
    }
  }
  blinkPosition(h,target){
    if(!target.largeBoss){
      const behind=target.x-105*target.face
      return {x:behind<70||behind>1130?target.x+105*target.face:behind,y:target.y}
    }
    if(distance(h,target)<=h.reach)return h
    // Sample the melee arc using the same elliptical spacing as separate().
    const others=living([...this.allies,...this.foes]).filter(u=>u!==h&&u!==target)
    let bestPoint,leastOverlap=Infinity,shortest=Infinity
    for(let i=0;i<72;i++){
      const angle=i*Math.PI/36,r=h.reach-2
      const p={x:target.x+r*Math.cos(angle),y:target.y+r*Math.sin(angle)}
      if(p.x<70||p.x>1130||p.y<300||p.y>520||target.dragon&&p.x>target.x-76)continue
      let overlap=Math.max(0,spacing(h,target)-footprint(p,target))
      for(const u of others)overlap+=Math.max(0,spacing(h,u)-footprint(p,u))
      const travel=distance(h,p)
      if(overlap<leastOverlap||overlap===leastOverlap&&travel<shortest){
        bestPoint=p;leastOverlap=overlap;shortest=travel
      }
    }
    return bestPoint??h
  }
  use(id,ult=false){
    const h=living(this.allies).find(a=>a.id===id),t=this.time
    const foes=living(this.foes)
    if(this.result||!h||!foes.length||h.stun>t||h.busy>t||!this.inReach(h,ult))return false
    if(ult&&this.stage.type==='Sealed')return false
    if(ult?h.energy<h.energyCost:h.mp<h.cost||t<h.cd)return false
    if(ult){h.energy=0;this.ultimates++}
    else {h.mp-=h.cost;h.cd=t+h.cooldown}
    const key=ult?'ultimate':'active',ability=h.skillReferences[key]
    const preferred=ability.target==='elite'?foes.filter(isEliteTarget):
      ability.target==='marked'?foes.filter(v=>v.markedUntil>t):[]
    let target=h.order?.hp?h.order:h.role==='Archer'||ability.target==='weakest'?weakest(preferred.length?preferred:foes):this.target(h)
    if(ability.command||ability.phoenix){
      if(!h.order?.hp)target=ability.phoenix&&h.commandUntil>t&&h.commandTarget.hp?h.commandTarget:commandTarget(foes)
      if(ability.command)h.feathers=Math.min(3,h.feathers+1)
      else target=this.resolveEscort(target,h)
    }
    if(ability.blessing){
      // Everyone shares the same battle clock, so total damage ranks DPS.
      const allies=living(this.allies).filter(a=>a!==h)
      target=best(allies,allies.some(a=>a.total)?a=>a.total:a=>a.atk*a.attackSpeed)
    }
    // Resolve cover once so the entire flurry stays on one opponent.
    if(ability.flurry)target=this.resolveEscort(target,h)
    const duration=ability.duration??(ult?.74:.42)
    if(ability.phantom){
      const {seconds,dodgeTime}=ability.phantom
      this.event('blink',h)
      h.focus=target
      const point=this.blinkPosition(h,target)
      if(target.largeBoss&&point!==h)h.landingUntil=t+duration
      h.x=point.x;h.y=point.y
      h.vx=h.vy=0
      h.spot=h.placement=null
      h.phantomUntil=t+seconds
      h.phantomDodgeUntil=t+dodgeTime
    }
    h.busy=t+duration
    if(h.cast){h.cast=null;h.next=h.busy}
    this.animate(h,ult?'ultimate':'skill',duration,target)
    const center=h.role==='Tank'||ability.storm?h:target
    const area=ability.radius?{x:center.x,y:center.y,radius:ability.radius}:null
    const gravity=ability.drawTime?{center:area,delay:ability.delay}:null
    if(gravity&&!ult){
      gravity.arc={x:h.x,y:h.y,radius:ability.radius,halfAngle:ability.halfAngle,
        angle:Math.atan2(target.y-h.y,target.x-h.x)}
    }
    const line=ability.lineLength?spearLine(h,target,ability):null
    const empowered=ability.fang&&h.awakenedUntil>t
    const targets=ability.scope==='area'?foes:[target]
    this.event(ult?'ultimate':'skill',h,{text:ult?h.ult:h.skill,dir:h.face,target,area,targets,line,
      barrage:ability.barrage,duration,gravity,cocktail:ability.cocktail,hymn:ability.hymn,blessing:ability.blessing,storm:ability.storm,
      wrath:ability.wrath,compact:ability.wrath&&this.auto,fang:ability.fang,empowered})
    if(ability.phoenix){
      const {first,interval,impact,bonus,retain}=ability.phoenix
      const rain=ability.hits-1
      h.castFeathers=h.feathers
      h.feathers=Math.min(h.castFeathers,retain)
      for(let i=0;i<=rain;i++){
        const final=i===rain
        const delay=duration*(final?impact:first+i*interval)
        const factor=final?ability.factor-rain+bonus*h.castFeathers:1
        const shot=this.makeStrike(h,target,factor,{skill:true,ult:true,delay,name:h.ult})
        this.shots.push({...shot,phoenix:ability.phoenix,rain:final?0:i+1})
      }
      return true
    }
    if(ability.wrath){
      h.wrathUntil=h.busy
      h.hit=h.parried=h.slowUntil=t
      const {slash,wave,primary}=ability.wrath
      this.strike(h,target,primary,{skill:true,ult:true,delay:slash,name:h.ult})
      const sweep=this.makeStrike(h,target,ability.factor,{skill:true,ult:true,delay:wave,stun:ability.stun,name:h.ult})
      this.shots.push({...sweep,sweep:true})
      return true
    }
    if(ability.fang){
      // Lock the tip when the wind-up begins. One impact per foe inside the circle.
      const factor=empowered?ability.awakenedFactor:ability.factor
      const shot=this.makeStrike(h,target,factor,{skill:true,heavy:true,delay:ability.delay,name:h.skill})
      this.shots.push({...shot,fangArea:area,spirit:{amount:2}})
      return true
    }
    if(ability.chain){
      const chain={previous:null,visited:new Set()}
      for(let i=0;i<ability.hits;i++){
        const delay=ability.delay+i*ability.interval
        const hit=this.makeStrike(h,target,ability.factor/ability.hits,{skill:true,delay,name:h.skill})
        this.shots.push({...hit,chain})
      }
      return true
    }
    if(ability.storm){
      const {start,interval,bolts,factor,finish}=ability.storm
      h.stormUntil=h.busy
      h.vx=h.vy=0
      h.slowUntil=h.hit=t
      for(let i=0;i<=bolts;i++){
        const final=i===bolts
        const delay=final?finish:start+i*interval
        const mult=final?ability.factor-bolts*factor:factor
        const hit=this.makeStrike(h,target,mult,{skill:true,ult:true,delay,stun:final?ability.stun:0,name:h.ult})
        this.shots.push({...hit,storm:area,bolt:final?0:i+1})
      }
      return true
    }
    if(ability.aegis){
      const percent=aegisPercent(ability,h.skillLevels.active)
      const amount=Math.round(h.max*percent/100*(1+h.shieldStrength/100)*(h.avatarUntil>t?2:1))
      for(const ally of living(this.allies)){
        ally.aegisHp=amount
        ally.aegisUntil=t+ability.shieldTime
      }
      return true
    }
    if(ability.avatar){
      h.avatarUntil=t+ability.avatar.seconds
      h.avatarSwings=0
      h.slowUntil=h.hit=h.parried=t
      h.cd=t
      for(const foe of foes)this.aggro(foe,h,420)
      this.planDefense()
      return true
    }
    if(ability.blessing){
      target.sirenUntil=t+ability.durationBuff
      target.sirenDamage=blessingDamage(ability,h.skillLevels.active)
      target.sirenSpeed=ability.speedBonus
      return true
    }
    if(ability.hymn){
      h.hymn={at:t,hit:new Set(),next:0}
      return true
    }
    if(ability.cocktail){
      h.cocktailAt=t+ability.cocktail
      return true
    }
    if(ability.haste||ability.scaling==='healingPower')this.applySupport(h,key)
    if(ability.scaling==='healingPower')return true
    if(h.role==='Tank'&&!area){
      if(ult){
        // Other tanks can cast party shields without changing this caster's recharge timer.
        h.ownGuardUntil=t+7+.3*(h.skillLevels.ultimate-1)
        for(const a of ability.scope==='self'?[h]:living(this.allies)){
          a.shield=h.ownGuardUntil
          a.shieldReduction=Math.min(.9,ability.factor*(1+h[ability.scaling]/100))
        }
      }else{
        if(ability.barrier)h.barrier=Math.round(h.max*ability.barrier*(1+h.shieldStrength/100))
        if(ability.recover){
          const n=Math.min(h.max-h.hp,Math.round(h.max*ability.recover))
          h.hp+=n;h.healed+=n
          this.event('heal',h,{n,source:h,color:'#74ffc5'})
        }
        if(ability.intercept||ability.protectWeakest){
          const ally=weakest(this.allies.filter(a=>a!==h))
          if(ally&&ability.intercept){
            ally.guard=h
            ally.guardedUntil=t+ability.intercept
          }else if(ally)ally.shield=Math.max(ally.shield,t+3)
        }
        h.taunt=t+5
        this.planDefense()
        for(const v of foes)if(v.focus===h)this.aggro(v,h,65)
        this.strike(h,target,ability.factor,{skill:true,delay:.2,travel:true})
      }
    }else{
      if(ability.counter)h.counter=t+ability.counter
      if(ability.parryBoost)h.parryReady=Math.max(t,h.parryReady-ability.parryBoost)
      if(ability.pull&&!target.boss)target.x+=Math.sign(h.x-target.x)*Math.min(ability.pull,Math.abs(h.x-target.x))
      if(ability.mark)target.markedUntil=t+ability.mark
      const {hits,factor,stun}=ability
      if(line){
        // The barrage stays on one target. Only the final strike tests the locked line.
        const {barrage}=ability
        if(barrage){
          for(let i=0;i<barrage.count;i++){
            const delay=barrage.start+(i+.5)*barrage.interval
            const jab=this.makeStrike(h,target,barrage.factor,{skill:true,ult,delay})
            this.shots.push({...jab,thrust:i+1})
          }
        }
        const remaining=barrage?factor-barrage.count*barrage.factor:factor
        const shot=this.makeStrike(h,target,remaining,{skill:true,ult,delay:line.windup})
        this.shots.push({...shot,line})
        return true
      }
      if(gravity){
        if(ult)for(const v of foes)this.pull(v,area,ability.drawTime,h)
        const shot=this.makeStrike(h,target,factor,{skill:true,ult,delay:ability.delay})
        this.shots.push({...shot,gravity})
        return true
      }
      if(area){
        // Resolve the slam against positions at impact, even if the original target fell.
        for(let i=0;i<hits;i++){
          const at=t+.4+i*(ability.interval??0)
          this.shots.push({u:h,area,at,impact:at})
        }
        return true
      }
      for(const [index,v] of targets.entries()){
        for(let k=0;k<hits;k++){
          this.strike(h,v,factor/hits,{
            skill:true,ult,stun,hitIndex:k,travel:ability.travel||h.role==='Archer'||(ability.scope==='single'&&!ability.beam&&!ability.execution&&distance(h,v)>h.reach+20),
            delay:(ability.delay??(ult?.4:.14))+k*(ability.interval??.16)+index*.06
          })
        }
      }
    }
    return true
  }
  // Choose at impact so a kill or a new wave never wastes the next jump.
  chainImpact(shot){
    const {chain,u,v}=shot,foes=living(this.foes)
    if(!foes.length)return
    const from=chain.previous||u
    let candidates=foes.filter(m=>!chain.visited.has(m))
    if(!candidates.length)candidates=foes.filter(m=>m!==from)
    const target=!chain.previous&&v.hp?v:best(candidates,m=>-distance(from,m))||foes[0]
    this.event('chainBolt',target,{source:u,fromX:from.x,fromY:from.y,repeat:from===target,first:from===u})
    chain.previous=target
    chain.visited.add(target)
    this.impact({...shot,v:target})
  }
  damageRanking(){
    return this.allies.map(({name,color,total,slot})=>({
      name,color,total,slot,dps:this.time?Math.round(total/this.time):0
    })).sort((a,b)=>b.total-a.total||a.slot-b.slot)
  }
  autoCast(){
    const heroes=living(this.allies)
    const wounded=weakest(heroes)
    const ready=heroes.filter(h=>h.stun<=this.time&&!h.cast&&!(h.busy>this.time)&&!(h.recover>this.time))
    const ultimate=this.stage.type!=='Sealed'&&ready.find(h=>h.energy>=h.energyCost&&this.inReach(h,true))
    const skill=ready.find(h=>{
      if(!this.inReach(h)||h.mp<h.cost||h.cd>this.time)return false
      if(h.skillReferences.active.blessing||h.skillReferences.active.phantom)return true
      if(h.skillReferences.active.scaling==='healingPower')return wounded.hp<wounded.max*.79
      if(h.role==='Tank')return this.time>1.1&&h.taunt<=this.time
      if(!h.ranged&&h.focus&&distance(h,h.focus)>h.reach+48)return false
      return true
    })
    const hero=ultimate||skill
    if(hero)this.use(hero.id,!!ultimate)
    this.nextAuto=this.time+(ultimate?1.18:skill?.39:.12)
  }
  check(){
    const type=this.stage.type,alive=living(this.foes)
    if(this.stage.invasion)return invasionCheck(this,alive)
    if(this.stage.dungeon>=0)return this.dailyCheck(alive)
    if(this.stage.boss&&!this.foes[0].hp)this.result='Victory'
    else if(!living(this.allies).length||type==='Defense'&&this.allies.some(h=>!h.hp))this.result='Defeat'
    else if(type==='Survival'){
      if(this.time>=this.stage.duration)this.result='Victory'
      else if(this.stage.swarm){
        if(this.time>=this.nextWave)this.reinforce()
      }else if(!alive.length)this.foes=this.spawnWave(this.stage.reinforcements||this.stage.ids)
    }else if(!alive.length||type==='Hunt'&&!alive.some(m=>m.id===this.stage.huntId)
      ||type==='Elite Hunt'&&!alive.some(m=>m.elite)||type==='Retrieval'&&this.kills>=this.stage.quota
      ||type==='Silence'&&!alive.some(m=>m.mend))this.result='Victory'
    if(!this.result&&this.time>=this.stage.duration)this.result='Defeat'
  }
  tick(){
    this.time+=TICK
    const t=this.time
    for(const hero of this.allies)if(hero.order&&(!hero.hp||!hero.order.hp)){
      hero.order=null;hero.placement=null;hero.nextThink=0
    }
    this.events=this.events.filter(e=>t-e.at<(e.barrage||e.gravity||e.hymn||e.cocktail||e.storm||e.wrath?e.duration+.4:1.15))
    for(const h of this.allies){
      if(h.wrathUntil&&t>=h.wrathUntil){
        h.wrathUntil=0
        if(h.hp)this.awakenDragon(h,h.skillReferences.ultimate.awakeningSeconds)
      }
      if(h.cocktailAt && t>=h.cocktailAt){
        h.cocktailAt=0
        if(h.hp)this.applySupport(h,'ultimate')
      }
      if(!h.hp||h.instinct!=='rocco'||t<(h.nextMark??8))continue
      const target=h.order?.hp?h.order:this.target(h)
      if(!target)continue
      h.nextMark=t+8
      target.markedUntil=target.roccoUntil=t+5
      target.roccoBonus=h.passive
      this.event('rocco',h,{target})
    }
    const boss=this.foes[0]
    if(this.stage.invasion)invasionTick(this,t)
    if(boss.quarry)this.quarryTick(boss,t)
    else if(boss.boss&&boss.stagger===0&&boss.stun<=t)boss.stagger=100
    if(boss.hp&&boss.boss&&boss.nextPulse>t&&boss.nextPulse-t<=(boss.dragon?3:pulseLead)&&boss.warnedPulse!==boss.nextPulse){
      boss.warnedPulse=boss.nextPulse
      this.event('pulseWarning',boss)
    }
    if(boss.hp&&boss.nova&&t>=boss.nextPulse){
      const charged=boss.wardActive
      if(charged){
        this.failedWard=true
        boss.wardActive=false
        boss.barrier=0
      }
      if(this.celestia)this.celestia.pulse(t)
      else boss.nextPulse+=boss.frenzy&&boss.wardUsed?5:boss.nova
      this.event('pulse',boss,{charged:!!charged})
      for(const ally of living(this.allies)){
        this.damage(boss,ally,boss.atk*boss.pulsePower*(charged?2:1),{pulse:true,charged:!!charged})
        if(ally.avatarUntil>t||ally.wrathUntil>t)continue
        if(ally.hp&&boss.venom)ally.poison={source:boss,next:t+1,ticks:3,damage:boss.atk*.1}
        if(ally.hp&&boss.id===10&&!(ally.stormUntil>t)){ally.stun=t+1;ally.cast=null}
      }
    }
    for(const v of [...this.foes,...this.allies]){
      const dot=v.poison
      if(v.hp&&dot?.ticks&&t>=dot.next){
        this.damage(dot.source,v,dot.damage,{dot:true})
        dot.next++;dot.ticks--
      }
    }
    if(this.celestia)this.celestia.tick(t)
    const units=living([...this.allies,...this.foes])
    if(t>=this.nextPlan||this.foes.some(m=>m.hp&&!m.focus?.hp))this.planDefense()
    for(const h of this.allies)if(h.hymn)this.updateHymn(h,t)
    if(this.auto&&t>=this.nextAuto)this.autoCast()
    for(const u of units){
      u.prevX=u.x;u.prevY=u.y
      if(u.enemy){
        for(const [h,n] of u.threat)u.threat.set(h,n*(1-.17*TICK))
      }else{
        u.mp=Math.min(u.maxMp,u.mp+u.regen*TICK)
        // Advance only the basic attack timer, including a swing already on cooldown.
        if(u.next>t)u.next-=TICK*Math.max(u.hasteUntil>t?u.hasteBonus:0,u.sirenUntil>t?u.sirenSpeed:0,
          u.awakenedUntil>t?.2:u.avatarUntil>t?u.skillReferences.ultimate.avatar.speed:0)
      }
      this.move(u,units)
      if(u.well&&!u.surge)this.applyPull(u)
    }
    this.separate(units)
    for(const u of units){
      this.finishMove(u)
      if(u.busy>t)continue
      if(!u.cast)this.basic(u)
      else if(u.cast.release<=t)this.release(u)
    }
    // Share a single Spirit award across a cleave or thrust, even if the first target dodged.
    let spiritGain=0
    this.shots=this.shots.filter(s=>{
      if(!s.u.hp&&t<s.at)return false
      if(t<s.impact)return true
      if(s.phoenix){
        if(!s.u.hp)return false
        // The rest of the volley follows a new target if the first one falls.
        const v=s.u.target?.hp?s.u.target:commandTarget(living(this.foes))
        if(!v)return false
        s.u.target=v
        this.impact({...s,v})
        if(!s.rain)for(const other of living(this.foes)){
          if(other!==v&&distance(v,other)<=s.phoenix.radius)
            this.impact({...s,v:other,raw:s.raw*s.phoenix.splash})
        }
      }else if(s.chain){
        if(s.u.hp)this.chainImpact(s)
      }else if(s.sweep){
        for(const v of living(this.foes))this.impact({...s,v})
      }else if(s.storm){
        if(!s.u.hp)return false
        const targets=living(this.foes).filter(m=>distance(s.storm,m)<=s.storm.radius)
        this.event('stormBolt',s.u,{area:s.storm,bolt:s.bolt,points:targets.map(({x,y})=>({x,y}))})
        for(const v of targets)this.impact({...s,v})
      }else if(s.gravity){
        if(!s.u.hp)return false
        const {arc,center}=s.gravity,bursts=[]
        for(const v of living(this.foes)){
          if(inBlast(arc||center,v))this.impact({...s,v,center,bursts})
        }
        // Resolve every direct hit before the fifth-stack splash, regardless of foe order.
        for(const v of bursts)this.gravityBurst(s.u,v,5)
      }else if(s.fangArea){
        for(const v of living(this.foes))if(inBlast(s.fangArea,v))this.impact({...s,v})
      }else if(s.line){
        const pierced=living(this.foes).filter(foe=>inSpearLine(s.line,foe))
        const raw=s.raw*(s.u.instinct==='diamondEdge'&&pierced.length>=2?1+s.u.passive:1)
        for(const v of pierced)this.impact({...s,v,raw})
      }else if(s.area){
        const {factor,stun,hits}=s.u.skillReferences.ultimate
        for(const foe of living(this.foes)){
          if(distance(s.area,foe)<=s.area.radius)this.impact(this.makeStrike(s.u,foe,factor/hits,{skill:true,ult:true,stun}))
        }
      }else this.impact(s)
      if(s.spirit?.connected&&!s.spirit.awarded){
        s.spirit.awarded=true
        spiritGain+=s.spirit.amount
      }
      return false
    })
    if(spiritGain&&this.guardian.hp)this.gainSpirit(this.guardian,spiritGain)
    this.check()
  }
  step(dt){
    this.elapsed+=dt
    while(this.elapsed>=TICK&&!this.result){
      this.elapsed-=TICK
      this.tick()
    }
  }
}

// Special actions run on battle time. The renderer only reads these deadlines.
// A queued step retains the original actor, recipient and target even if HP changes.
class CelestiaEncounter {
  constructor(b){
    this.b=b
    this.captain=b.foes.find(m=>m.captain)
    this.commandAt=5
    this.steps=[]
    this.quietUntil=0
    this.nextSkill=2
    this.edict=0
    const pair=b.stage.celestia.grace
    if(pair){
      const [from,to]=pair.map(i=>b.foes[i])
      this.grace={from,to}
    }
    let lane=0
    for(const m of b.foes){
      m.skillAt=3+m.slot*1.5
      if(m.flanker)m.flankLane=lane++?515:302
      if(m.boss){
        this.boss=m
        Object.assign(m,{reach:244,nextPulse:Infinity,nova:Infinity,pulseName:'Total Eclipse',pulsePower:1.45,
          basicName:'Crown of Light',cells:4})
      }
    }
  }
  inherit(t){
    const g=this.grace
    if(!g||g.done)return
    const {from,to}=g
    if(!to.hp){g.done=true;return}
    if(from.hp)return
    g.arrive??=t+2
    if(t<g.arrive)return
    g.done=true
    const shield=from.role==='Tank',haste=from.flanker||from.role==='Archer'
    to.graceUntil=t+8
    if(shield){
      to.aegisHp=Math.round(to.max*.12)
      to.aegisUntil=to.graceUntil
    }else{
      const prop=haste?'rate':'atk',base=to[prop]
      to[prop]=haste?base/1.15:base*1.15
      this.restore=()=>{to[prop]=base}
    }
    this.b.event('intercept',to,{text:shield?'Shield +12%':haste?'ASPD +15%':'ATK +15%',color:'#ffda76'})
  }
  pose(actor,frames,span){
    const t=this.b.time
    actor.cast=null
    actor.until=t
    actor.busy=t+span
    actor.celPose={start:t,frames}
  }
  cancel(actor){
    actor.celPose=null
    actor.busy=this.b.time
  }
  ward(t){
    this.steps=[]
    for(const m of this.b.foes)if(m.celPose)this.cancel(m)
    const boss=this.boss
    this.quietUntil=t+7
    this.commandAt=this.quietUntil
    this.dawnAt=t+10
    this.pose(boss,[[0,12],[.28,13]],4)
  }
  pulse(t){
    this.boss.nextPulse=Infinity
    this.pose(this.boss,[[0,14],[.72,15]],1.15)
  }
  front(){
    const live=living(this.b.allies),front=live.filter(h=>frontSlot(h.slot))
    return front.length?front:[best(live,h=>h.x)].filter(Boolean)
  }
  rear(source){
    const live=living(this.b.allies),back=live.filter(h=>backSlot(h.slot))
    return best(back.length?back:live,h=>distance(source,h))
  }
  cluster(){
    const live=living(this.b.allies)
    const center=best(live,h=>live.filter(v=>distance(v,h)<=155).length)
    return center&&{x:center.x,y:center.y,radius:155}
  }
  // A volley in flight survives its caster. A pending second shot still needs
  // the archer, captain and original target to be alive.
  schedule(owner,steps){
    if(!steps.length)return
    const t=this.b.time
    for(const [delay,actor,type,target,factor] of steps){
      if(!actor?.hp||!target||target.hp===0)continue
      this.steps.push({owner,actor,type,target,factor,at:t+delay,start:t})
    }
  }
  command(t){
    const b=this.b,c=this.captain
    if(!c.hp||c.stun>t||c.busy>t)return
    const allies=living(b.foes),pick=key=>allies.find(m=>m.celestial===key&&m!==c)
    const tank=pick('guardian'),archer=pick('valkyrie'),assassin=pick('executioner')
    const mage=pick('seraph'),priest=pick('priestess'),foe=this.rear(c)
    const wounded=weakest(allies.filter(m=>m.role==='Tank'))
    const list=[]
    let frame=13
    const add=(actor,type,v,factor,delay=2)=>{
      if(actor&&v&&actor.stun<=t)list.push([delay,actor,type,v,factor])
    }
    switch(b.stage.floor){
      case 61:add(c,'cover',mage,.5);break
      case 62:add(c,'arrow',foe,2.2);add(archer,'arrow',foe,2,2.6);break
      case 63:{
        const low=weakest(b.allies)
        add(archer,'arrow',low,1.4);add(c,'dash',low,2.6,2.45);break
      }
      case 64:add(c,'heal',wounded||weakest(allies),wounded ? .15 : .08);break
      case 65:add(tank,'bash',this.front()[0],2.4);add(assassin,'dash',foe,2.8,4);break
      case 66:{
        const point=this.cluster()
        add(c,'blast',point,2.6);add(mage,'blast',point,1.3,3.5);break
      }
      case 67:add(c,'cover',archer,.55);add(tank,'cover',archer,.55,5);break
      case 68:allies.filter(m=>m.flanker).forEach((m,i)=>add(m,'dash',foe,2.5,2+2*i));break
      case 69:
        if(wounded&&wounded.hp<wounded.max*.4)add(c,'heal',wounded,.15)
        else {frame=14;add(archer,'arrow',foe,2.3);add(archer,'arrow',foe,2.3,2.5)}
        break
      case 70:
        if(this.boss.wardUsed){frame=15;add(assassin,'dash',foe,2.8)}
        else if(tank&&priest&&(!archer||this.edict%2===0)){add(tank,'cover',priest,.5);this.edict=1}
        else if(archer){frame=14;add(archer,'arrow',foe,2.6);this.edict=0}
    }
    if(!list.length)return
    // Borrow an escort instead of also resolving its personal skill.
    const borrowed=new Set(list.map(row=>row[1]))
    this.steps=this.steps.filter(s=>!borrowed.has(s.actor))
    this.schedule(c,list)
    const poses=c.celestial==='rovanis'?[[0,8],[.35,12],[.9,13],[2.8,14],[4.2,15]]:
      c.celestial==='edda'||c.celestial==='cael'?[[0,12],[.65,frame],[2.35,c.celestial==='edda'?15:12]]:
      [[0,12],[.54,13],[2,14],[2.35,15]]
    this.pose(c,poses,c.celestial==='rovanis'?4.55:2.7)
    for(const actor of borrowed)actor.skillAt=Math.max(actor.skillAt,t+12)
    b.event('intercept',c,{text:c.skill,color:'#ffdc84'})
  }
  personal(m,t){
    let target,type,factor,wind
    const friends=living(this.b.foes)
    switch(m.celestial){
      case 'guardian':
        target=weakest(friends.filter(a=>a!==m&&a.ranged&&!(a.wingCover?.until>t)&&!this.steps.some(s=>s.type==='cover'&&s.target===a)))
        type='cover';factor=.35;wind=1.4;break
      case 'paladin':
        target=m.focus
        if(!target||distance(m,target)>225)return
        type='cleave';factor=2.2;wind=1.5;break
      case 'executioner':target=this.rear(m);type='dash';factor=1.8;wind=1.2;break
      case 'valkyrie':target=this.rear(m);type='arrow';factor=2;wind=1.5;break
      case 'seraph':
        if(m.hp>m.max/2)return
        target=this.cluster();type='blast';factor=2.6;wind=2;break
      case 'priestess':
        target=weakest(friends)
        if(target.hp===target.max)return
        type='heal';factor=.08;wind=1.6;break
    }
    if(!target||target.hp===0)return
    m.skillAt=type==='blast'?Infinity:t+12
    this.schedule(m,[[wind,m,type,target,factor]])
    this.nextSkill=t+2.15
  }
  perform(s,t){
    const {actor:m,owner,type,target:v,factor}=s,b=this.b
    const name=owner.skill
    if(!m.captain)this.pose(m,[[0,14],[.27,15]],.55)
    if(type==='arrow')m.face=Math.sign(v.x-m.x)||-1
    if(type==='cover'){
      const seconds=owner.name==='Garron'?3:owner.captain?5:4
      v.wingCover={source:m,until:t+seconds,fraction:factor}
      b.event('intercept',v,{text:name,color:'#83edff'})
    }else if(type==='heal'){
      const n=Math.min(v.max-v.hp,Math.round(v.max*factor))
      v.hp+=n;b.event('heal',v,{n,healer:m,color:'#8bffce'})
    }else if(type==='blast'||type==='cleave'){
      const area=type==='blast'?v:{x:m.x,y:m.y,radius:265,angle:Math.atan2(v.y-m.y,v.x-m.x),halfAngle:Math.PI/3}
      b.event('blast',m,{area})
      for(const h of living(b.allies))if(inBlast(area,h))b.strike(m,h,factor,{special:true,name})
    }else{
      const target=type==='dash'&&m.heldBy?.hp&&m.heldBy.taunt>t?m.heldBy:v
      if(type==='dash'||type==='bash'){
        b.event('wingDash',m,{target})
        m.x=clamp(target.x+105,70,1130);m.y=target.y;m.face=-1
      }
      b.strike(m,target,factor,{special:true,name,travel:type==='arrow',heavy:type!=='arrow'})
    }
  }
  bossTick(t){
    const b=this.b,m=this.boss
    if(!m?.hp||!m.wardUsed)return
    if(m.nextPulse!==Infinity){
      if(!m.wardActive&&m.celPose?.frames[0][1]===12)this.pose(m,[[0,15]],m.nextPulse-t)
      return
    }
    const cast=this.ultimate
    if(cast){
      const age=t-cast.start
      if(!cast.hit&&age<3&&m.stun>t){
        this.ultimate=null
        this.pose(m,[[0,23]],1.15)
        this.quietUntil=t+1.2
        return
      }
      const deadlines=[3,3.215,3.43,3.645,4.235,4.615]
      if(age>=deadlines[cast.hit]){
        const index=cast.hit++,blade=index>=4
        const targets=blade?living([cast.target]):living(b.allies)
        if(targets.length)b.event('judgment',m,{index,target:cast.target})
        for(const h of targets)b.damage(m,h,m.atk*(blade ? 1.55 : 1.05),{magic:true,attackName:'Last Judgment'})
      }
      if(age>=5.5)this.ultimate=null
      return
    }
    if(t<this.quietUntil||m.stun>t||m.busy>t)return
    if(!this.used&&m.hp<=m.max*.3){
      const target=weakest(b.allies)
      if(!target)return
      this.used=true
      this.ultimate={start:t,target,hit:0}
      this.steps=[]
      for(const u of b.foes)if(u.celPose)this.cancel(u)
      this.quietUntil=t+5.5
      this.pose(m,[[0,20],[1.29,21],[3,22],[4.75,23]],5.5)
      b.event('intercept',target,{text:'Last Judgment',color:'#d893ff'})
    }else if(t>=this.dawnAt&&!this.steps.some(s=>s.owner===m)){
      this.dawnAt=t+12
      this.pose(m,[[0,16],[.4,17],[2.4,18],[2.8,19]],3.35)
      for(const hero of this.front())this.schedule(m,[[2.4,m,'dawn',hero,3.2]])
    }
  }
  tick(t){
    const b=this.b
    this.inherit(t)
    if(this.restore&&this.grace.to.graceUntil<=t){this.restore();this.restore=null}
    this.bossTick(t)
    if(t<this.quietUntil)return
    if(t>=this.commandAt){
      this.command(t)
      this.commandAt=t+14
    }
    for(const m of b.foes){
      if(m.hp&&!m.boss&&!m.captain&&m.skillAt<=t&&m.stun<=t&&!(m.busy>t)&&t>=this.nextSkill&&
          !this.steps.some(s=>s.actor===m||Math.abs(s.at-t-1.5)<1.8))this.personal(m,t)
    }
    this.steps=this.steps.filter(s=>{
      const {actor,owner,at,target,type}=s
      if(!owner.hp||owner.stun>t||!actor.hp||actor.stun>t||target.hp===0){
        if(actor.celPose?.start>=s.start)this.cancel(actor)
        return false
      }
      if(!s.prepared&&at-t<=2&&!actor.captain&&!actor.boss){
        s.prepared=true
        this.pose(actor,[[0,12],[(at-t)*.36,13]],at-t)
        if(!target.enemy)actor.face=Math.sign(target.x-actor.x)||actor.face
      }
      if(t<at)return true
      if(type==='dawn')b.strike(actor,target,s.factor,{heavy:true,special:true,name:'Black Dawn'})
      else this.perform(s,t)
      return false
    })
  }
}

