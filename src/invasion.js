'use strict'
const invasionCooldown=15*60*1000
const shatterWindup=1.5
const invasionWaves=[[8,8,8,8,8,8,2,2,2],[4,8,8,8,6,6],[7,2,2,9]]
const invasionEnemies={
  8:{name:'Frost Wolf'},2:{name:'Ice Archer',iceTint:true},6:{name:'Ice Mage'},9:{name:'Snow Priest'},
  4:{name:'Ice Golem',iceTint:true,cells:4,hp:2250,atk:105},
  7:{name:'Frost Giant',cells:6,hp:3050,atk:125},
  iceDragon:{name:'Ice Dragon',id:'iceDragon',cells:9,dragon:true,sheet:'ice-dragon',hp:1190*1.15,atk:126,rate:2.5}
}
function invasionMonster(id){
  const base=monsters[id==='iceDragon'?10:id]
  return {...base,...invasionEnemies[id]}
}
// Each occupied rectangle is a single target. Pack the largest foes first,
// then place the remaining melee units in front and ranged units in back.
function invasionFormation(ids){
  const free=new Set(enemyGrid.keys()),positions=[]
  const units=ids.map((id,i)=>({id,i,size:invasionEnemies[id].cells||1}))
  for(const {id,i,size} of units.sort((a,b)=>b.size-a.size)){
    const width=size===9?3:size===1?1:2,height=size/width
    const ranged=tactics[invasionMonster(id).family].reach>200
    const cells=[...free].sort((a,b)=>ranged?b-a:a-b)
    let block
    for(const start of cells){
      if(start%3+height>3)continue
      const rect=Array.from({length:size},(_,j)=>start+Math.floor(j/height)*3+j%height)
      if(rect.every(k=>free.has(k))){block=rect;break}
    }
    if(!block)throw RangeError('Invasion wave exceeds 3×3 grid')
    for(const cell of block)free.delete(cell)
    const cell=block[0],last=block.at(-1)
    const point=enemyGrid[cell].map((v,k)=>(v+enemyGrid[last][k])/2)
    positions[i]={cell,cells:block,row:['front','middle','back'][Math.floor(cell/3)],point:size===9?[675,438]:point}
  }
  return positions
}
function invasionStage(hunt=false){
  return {invasion:hunt?'hunt':'defense',floor:60,chapter:3,gearTier:6,dungeon:-1,boss:hunt,cost:0,potion:null,
    name:hunt?'Ice Dragon':'Frozen Vanguard',type:hunt?'Dragon Hunt':'Wave Defense',
    duration:hunt?180:120,ids:hunt?['iceDragon']:invasionWaves[0],theme:chapters[3],
    room:{...bossRooms[10],art:'assets/invasion.webp'},
    hint:hunt?'Protect both rows before Absolute Zero. Frozen heroes still take damage.':
      'Clear three waves. Ice Dragon freezes two heroes every 15 seconds.'}
}
function invasionStatus(p,now=Date.now()){
  const {until=0,failures=0}=p.invasion||{}
  const wait=Math.max(0,Math.ceil((until-now)/1000))
  const teams=p.parties.slice(0,2).map(team=>team.filter(id=>id!==null))
  const ids=teams.flat()
  const ready=teams.every(team=>team.length>0&&team.length<=5)&&new Set(ids).size===ids.length&&
    ids.every(id=>p.heroes[id]&&!p.heroes[id].mine)
  return {ready,wait,remaining:wait?0:3-failures,available:p.clear>=60&&ready&&!wait}
}
// Reserve the attempt before the first tick. A closed tab is a retreat.
// A normal third defeat restarts the wait at the actual end of the fight.
function beginInvasion(p,now=Date.now()){
  if(!invasionStatus(p,now).available)return false
  const failures=(p.invasion?.failures||0)+1
  p.invasion=failures===3?{until:now+invasionCooldown}:{failures}
  return true
}
function dragonTime(cs){
  const two=n=>String(n).padStart(2,'0')
  return two(Math.floor(cs/6000))+':'+two(Math.floor(cs/100)%60)+'.'+two(cs%100)
}
const invasionDiamonds=p=>p.dragonCleared||p.dragonBestCs ? 500 : 1500
function settleInvasion(p,battle,now=Date.now(),random=Math.random){
  if(battle.settled||!battle.stage.invasion)return []
  battle.settled=true
  const won=battle.result==='Victory'&&battle.stage.invasion==='hunt'
  if(won||p.invasion.until)p.invasion={until:now+invasionCooldown}
  if(!won)return []
  battle.dragonGems=invasionDiamonds(p)
  p.gems+=battle.dragonGems
  p.dragonCleared=true
  // Round each phase once so the displayed splits add up to the ranked score.
  const waves=Math.round(battle.stage.waveTime*100),boss=Math.round(battle.time*100)
  if(waves>600&&waves<=12000&&boss>0&&boss<=18000){
    const total=waves+boss
    const best=!p.dragonBestCs||total<p.dragonBestCs
    if(best||(!p.dragonTeams?.[0]?.[0]?.battle&&total===p.dragonBestCs)){
      p.dragonBestCs=total
      p.dragonTeams=[hallParty(p,0),hallParty(p,1)]
    }
    battle.dragonClear={waves,boss,total,best}
  }
  const item=slot=>({slot,role:slot<2?roles[Math.floor(random()*roles.length)]:null,
    owner:null,rarity:3,setId:iceDragonSet.id,fresh:true})
  const loot=[item(2+Math.floor(random()*4)),item(Math.floor(random()*2))]
  if(random()<.05)loot.push(item(random()<.5?6:7))
  p.gear.push(...loot)
  return loot
}
function freezeHero(h,t){
  if(!h.hp||h.thawUntil>t||h.avatarUntil>t||h.wrathUntil>t||h.stormUntil>t)return
  h.frozenUntil=t+4*(1-(h.freezeResistance||0)/100)
  h.thawUntil=h.frozenUntil+5
  h.stun=Math.max(h.stun,h.frozenUntil)
  h.chillStacks=0
  h.cast=h.surge=null
  h.until=t
  h.vx=h.vy=0
}
function icePrison(b){
  const trapped=[]
  const pool=living(b.allies).filter(h=>!(h.thawUntil>b.time||h.avatarUntil>b.time||h.wrathUntil>b.time||h.stormUntil>b.time))
  for(let i=0;i<2&&pool.length;i++){
    const [target]=pool.splice(Math.floor(b.roll()*pool.length/100),1)
    freezeHero(target,b.time)
    trapped.push(target)
    b.event('intercept',target,{text:'Ice Prison',color:'#89faff'})
  }
  if(!b.stage.boss||!trapped.length)return
  const dragon=b.foes[0]
  const target=trapped.find(h=>frontSlot(h.slot))||trapped[0]
  dragon.shatter={target,at:b.time+shatterWindup}
  b.animate(dragon,'wind',shatterWindup,target)
}
function invasionCheck(b,alive){
  if(!living(b.allies).length)b.result='Defeat'
  else if(!alive.length){
    if(b.stage.boss||b.waveIndex===invasionWaves.length-1){b.result='Victory';return}
    b.nextWave??=b.time+3
    if(b.time>=b.nextWave){
      b.foes=b.spawnWave(invasionWaves[++b.waveIndex])
      b.nextWave=undefined
    }
  }
  if(!b.result&&b.time>=b.stage.duration)b.result='Defeat'
}
function invasionTick(b,t){
  if(!b.stage.boss){
    if(t>=(b.prisonAt??15)&&living(b.foes).length){
      icePrison(b)
      b.prisonAt=t+15
    }
    return
  }
  const d=b.foes[0]
  if(!d.hp||d.stun>t){d.shatter=null;return}
  // Shatter replaces the next swing and keeps its original target through taunts.
  if(d.shatter){
    const {target,at}=d.shatter
    if(t<at)return
    d.shatter=null
    if(target.hp&&target.frozenUntil>t){
      b.animate(d,'attack',.55,target)
      b.strike(d,target,1,{name:'Shatter',heavy:true})
      d.next=t+d.rate
      d.busy=t+.55
      return
    }
  }
  if(d.hp<=d.max*.7&&d.nextPulse===Infinity){
    d.prisonAt=t+2
    d.nextPulse=t+13
  }
  if(!d.rage&&d.hp<=d.max*.3){
    d.rage=true
    d.rate/=1.35
    b.event('intercept',d,{text:'Frozen Rage',color:'#72eeff'})
  }
  const pace=d.rage?.72:1
  if(t>=d.nextPulse){
    d.nextPulse=t+24*pace
    b.animate(d,'attack',.8)
    b.event('pulse',d)
    for(const h of living(b.allies)){
      b.damage(d,h,d.atk*1.55,{magic:true,pulse:true})
      freezeHero(h,t)
    }
  }else if(d.nextPulse-t<=3||d.busy>t)return
  else if(t>=d.prisonAt&&d.nextPulse-t>9){
    d.prisonAt=t+18*pace
    icePrison(b)
  }else if(t>=d.breathAt){
    d.breathAt=t+10*pace
    b.animate(d,'attack',.85)
    b.event('iceBreath',d)
    for(const h of living(b.allies)){
      b.damage(d,h,d.atk*.8,{magic:true,attackName:'Frozen Breath'})
      if(h.hp&&!(h.thawUntil>t||h.avatarUntil>t||h.wrathUntil>t||h.stormUntil>t)){
        h.chillStacks=(h.chillStacks||0)+1
        if(h.chillStacks===3)freezeHero(h,t)
      }
    }
  }else if(t>=d.sweepAt){
    d.sweepAt=t+12*pace
    b.animate(d,'attack',.55)
    b.event('intercept',d,{text:'Tail Sweep',color:'#b7edff'})
    for(const h of living(b.allies))if(distance(h,d)<=285){
      b.damage(d,h,d.atk*.95,{attackName:'Tail Sweep',heavy:true})
      if(!(h.frozenUntil>t||h.avatarUntil>t||h.wrathUntil>t||h.stormUntil>t))h.x=Math.max(70,h.x-85)
    }
  }else return
  d.cast=null
  d.busy=t+.85
}
