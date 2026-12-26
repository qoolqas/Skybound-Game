'use strict'
const assert=require('node:assert/strict')
const {test}=require('node:test')
const fs=require('node:fs')
const path=require('node:path')
const source=['originals','roster','characters','tower','economy','model','combat','quests','invasion']
  .map(k=>fs.readFileSync(path.join(__dirname,'../src',k+'.js'),'utf8')).join('\n')
const {testingGuest,stageFor,Battle,party,capFor,ascend,trainingCost,complete,chooseEclipse,
  decodeSave,smith,nextFloor,dailyTier,questBook,arenaArt,monsters,frontSlot}=new Function(source+
  '\nreturn {testingGuest,stageFor,Battle,party,capFor,ascend,trainingCost,complete,chooseEclipse,decodeSave,smith,nextFloor,dailyTier,questBook,arenaArt,monsters,frontSlot}')()
const team=['gideon','alsar','nerissa',null,'cassian','khunphaen']
function guest(){
  const p=testingGuest('Celestia',60,[team],team)
  p.city.fill(4)
  return p
}
test('Khun Phaen keeps his melee position against Azrael',()=>{
  const b=fight(70),boss=b.foes[0],h=b.allies.find(u=>u.heroDefinitionId==='khunphaen')
  Object.assign(h,{x:boss.x-115,y:boss.y+40,order:boss})
  assert.ok(b.use(h.id))
  assert.deepEqual([h.x,h.y],[boss.x-115,boss.y+40])
})
function fight(floor){
  const p=guest(),b=new Battle(p,stageFor(p,floor))
  return b
}
test('F60 saves unlock F61, every new floor has one captain and the correct lane layout',()=>{
  const old=guest()
  delete old.eclipseCores
  const p=decodeSave(JSON.stringify(old))
  assert.equal(nextFloor(p),61)
  assert.equal(p.eclipseCores,0)
  for(let floor=61;floor<=70;floor++){
    const b=fight(floor),s=b.stage
    assert.equal(s.loot.gems,2000)
    assert.equal(s.duration,floor<65?120:140)
    assert.equal(b.foes.filter(m=>m.captain).length,1)
    assert.equal(b.foes.filter(m=>m.boss).length,Number(floor===70))
    const cells=b.formation.flatMap(pos=>pos.cells??[pos.cell])
    assert.equal(cells.length,new Set(cells).size)
    assert.ok(fs.existsSync(path.resolve(__dirname,'..',arenaArt(s))))
    for(const m of b.foes){
      assert.ok(Number.isFinite(m.hp+m.def+m.atk)&&m.hp>0)
      assert.equal(m.row,m.ranged?'back':m.boss||m.role==='Tank'?'front':'middle')
      for(const tag of ['','-special'])assert.ok(fs.existsSync(path.resolve(__dirname,'../assets/monsters/'+monsters[m.id].sheet+tag+'.webp')))
    }
    for(const m of b.foes)if(m.captain)m.hp=0
    b.check()
    assert.equal(b.result,null)
    if(floor===70){
      assert.equal(cells.length,9)
      assert.deepEqual(b.formation[0].point,[840,373.5])
      b.foes[0].hp=0;b.check();assert.equal(b.result,'Victory')
    }
  }
})
test('Default seed clears F65 with Skyward A5 and F70 with Ice Dragon A6 using focus',()=>{
  for(const floor of [65,70]){
    const lineup=floor===65?team:['alsar','savyra','cassian',null,'nerissa','gideon']
    const p=testingGuest('Celestia',floor-1,[lineup],lineup)
    p.city.fill(4)
    if(floor===70)for(const g of p.gear)Object.assign(g,{rarity:3,setId:'ice-dragon'})
    for(const id of party(p).filter(id=>id!==null)){
      const h=p.heroes[id]
      assert.equal(h.ascensionRank,floor===65?5:6)
      for(const key of Object.keys(h.skillLevels))h.skillLevels[key]=15
    }
    const b=new Battle(p,stageFor(p,floor))
    assert.ok(!b.stage.potion)
    if(floor===65)b.focusOn(b.allies.find(h=>h.role==='Warrior'),b.foes.find(m=>m.flanker))
    else for(const h of b.allies)if(!['Tank','Support'].includes(h.role))b.focusOn(h,b.foes[0])
    b.step(141)
    assert.equal(b.result,'Victory','F'+floor)
  }
})
test('F70 punishes losing either tank or healer even in full Ice Dragon',()=>{
  for(const missing of [null,'gideon','nerissa']){
    const lineup=['alsar','savyra','elian',null,'nerissa','gideon']
    if(missing)lineup[lineup.indexOf(missing)]=missing==='gideon'?'khunphaen':'cassian'
    const p=testingGuest('Celestia',69,[lineup],lineup)
    p.city.fill(4)
    for(const g of p.gear)Object.assign(g,{rarity:3,setId:'ice-dragon'})
    for(const id of party(p).filter(id=>id!==null))p.heroes[id].skillLevels={active:15,ultimate:15,passive:15}
    const b=new Battle(p,stageFor(p,70))
    // Same third simulation seed for the control and both single-slot swaps.
    b.seed=(b.seed+Math.imul(2,0x9e3779b9))>>>0
    b.step(141)
    if(!missing){assert.equal(b.result,'Victory');continue}
    assert.equal(b.result,'Defeat',missing)
    assert.ok(b.allies.some(h=>!h.hp),missing)
  }
})
test('A6 requires clearing F65 and spending resources. Training keeps the A5 level requirement',()=>{
  const p=guest(),id=party(p)[0],h=p.heroes[id]
  Object.assign(p,{gold:500000,shards:2000,clear:64})
  h.skillLevels.active=14
  assert.equal(trainingCost(h,'active').heroLevel,60)
  assert.equal(ascend(p,id),false)
  assert.equal(p.gold,500000)
  const s=stageFor(p,65)
  complete(p,s,()=>.9)
  assert.equal(h.ascensionRank,5)
  assert.equal(ascend(p,id),true)
  assert.equal(h.ascensionRank,6)
  assert.equal(capFor(h),65)
  assert.equal(trainingCost(h,'active').heroLevel,60)
  assert.ok(p.gold<500000+s.loot.gold)
  h.skillLevels.active=15
  assert.equal(trainingCost(h,'active'),null)
  assert.equal(ascend(p,id),false)
  const restored=decodeSave(JSON.stringify(p))
  assert.equal(chooseEclipse(restored,'Unknown'),false)
  assert.equal(chooseEclipse(restored,'Mage'),true)
  assert.equal(restored.gear.at(-1).role,'Mage')
  complete(restored,stageFor(restored,65),()=>.9)
  assert.equal(chooseEclipse(restored,'Mage'),false)
})
test('F70 grants chest once, Core on replay, accessory rolls, forge gates and finite rewards',()=>{
  const p=guest()
  Object.assign(p,{clear:69,gold:100000,ore:900,eclipseCores:1})
  assert.equal(smith(p,'Tank',0,2,'eclipse'),false)
  const s=stageFor(p)
  complete(p,s,()=>0)
  assert.equal(s.drop.slot,3)
  assert.equal(s.drop.setId,'eclipse')
  assert.ok(s.accessory.substat)
  assert.equal(s.accessory.setId,'eclipse')
  assert.equal(nextFloor(p),70)
  assert.equal(dailyTier(p),6)
  assert.equal(p.eclipseCores,3)
  const replay=stageFor(p)
  assert.equal(replay.drop,null)
  complete(p,replay,()=>.8)
  assert.equal(p.eclipseCores,4)
  p.city[2]=3;assert.equal(smith(p,'Tank',0,2,'eclipse'),false)
  p.city[2]=4;assert.equal(smith(p,'Tank',0,2,'eclipse'),true)
  assert.equal(p.eclipseCores,3)
  for(const q of questBook(p))assert.ok(Object.values(q.loot).every(Number.isFinite))
})
test('All ten captains schedule distinct actions. Stun and death cancel outstanding steps',()=>{
  const types=['cover','arrow,arrow','arrow,dash','heal','bash,dash','blast,blast','cover,cover','dash,dash','arrow,arrow','cover']
  for(const [i,type] of types.entries()){
    const b=fight(61+i),c=b.celestia
    b.time=5;c.command(5)
    assert.equal(c.steps.map(x=>x.type).join(','),type)
    assert.equal(c.steps[0].at,7)
    c.captain.stun=8;c.commandAt=19;c.nextSkill=20
    c.tick(6)
    assert.equal(c.steps.length,0)
  }
  const b=fight(65),c=b.celestia
  c.nextSkill=20;b.time=5;c.tick(5)
  b.time=7;c.tick(7)
  assert.equal(b.shots.length,1)
  assert.ok(frontSlot(b.shots[0].v.slot))
  c.captain.hp=0;b.time=9;c.tick(9)
  assert.equal(b.shots.length,1)
})
test('Edda locks the heal target. A dead target never redirects a command',()=>{
  const b=fight(69),c=b.celestia
  c.nextSkill=20;b.foes[1].hp=10;b.time=5;c.tick(5)
  assert.equal(c.steps[0].type,'heal')
  assert.equal(c.steps[0].target,b.foes[1])
  b.foes[1].hp=0;b.foes[0].hp=10
  b.time=7;c.tick(7)
  assert.equal(b.foes[0].hp,10)
  assert.equal(b.shots.length,0)
})
test('Fallen Grace grants a single timed shield or buff and never changes recipients',()=>{
  for(const floor of [62,63,64,65,66,67,68,69,70]){
    const b=fight(floor),c=b.celestia,{from,to}=c.grace
    const base=[to.rate,to.atk]
    from.hp=0;c.inherit(4);c.inherit(5.9)
    assert.equal(to.graceUntil,undefined)
    c.inherit(6)
    assert.equal(to.graceUntil,14)
    if(from.role==='Tank')assert.equal(to.aegisHp,Math.round(to.max*.12))
    else assert.ok(to.atk>base[1]||to.rate<base[0])
    b.time=15;c.tick(15)
    assert.deepEqual([to.rate,to.atk],base)
    assert.equal(to.graceUntil,14)
  }
  for(const delay of [-1,0,1]){
    const c=fight(65).celestia,{from,to}=c.grace
    if(delay<0)to.hp=0
    c.inherit(1);from.hp=0
    if(!delay)to.hp=0
    c.inherit(2);to.hp=0;c.inherit(3);c.inherit(6)
    assert.equal(to.graceUntil,undefined)
  }
})
test('Ward cancels pending casts. The pulse fires after four seconds and blocks Judgment for three more',()=>{
  for(const broken of [false,true]){
    const b=fight(70),boss=b.foes[0],c=b.celestia
    b.auto=false;c.command(0)
    assert.ok(c.steps.length)
    b.damage(b.allies[0],boss,1e8,{})
    assert.equal(boss.hp,Math.floor(boss.max/2))
    assert.equal(c.steps.length,0)
    assert.equal(boss.nextPulse,4)
    if(broken)b.damage(b.allies[0],boss,boss.barrier*3,{})
    assert.equal(!!boss.wardActive,!broken)
    for(const h of b.allies){h.next=200;h.shield=200}
    for(const m of b.foes)m.next=200
    boss.hp=Math.floor(boss.max*.29)
    b.step(4.1)
    assert.equal(b.events.find(e=>e.kind==='pulse').charged,!broken)
    assert.equal(boss.nextPulse,Infinity)
    b.step(2.8);assert.ok(!c.ultimate)
    b.step(.2);assert.ok(c.ultimate)
  }
})
test('Last Judgment hits four times plus two locked blades, and a Break consumes it',()=>{
  for(const mode of ['normal','dead','break']){
    const b=fight(70),c=b.celestia,m=b.foes[0],target=b.allies[2]
    m.wardUsed=true;m.hp=Math.floor(.29*m.max);c.captain.hp=0
    target.hp=Math.floor(.25*target.max)
    for(const h of b.allies)h.shield=99
    c.bossTick(1);assert.equal(c.ultimate.target,target)
    target.hp=target.max
    if(mode==='break')m.stun=5
    if(mode==='dead')target.hp=0
    for(let i=0;i<70;i++){b.time=1+i/10;c.bossTick(b.time)}
    const hits=b.events.filter(e=>e.kind==='judgment')
    assert.equal(hits.length,mode==='normal'?6:mode==='dead'?4:0)
    assert.ok(hits.every(e=>e.target===target))
    assert.equal(c.used,true)
    assert.equal(c.ultimate,null)
  }
})
