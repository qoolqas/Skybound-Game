const assert=require('node:assert/strict')
const {test}=require('node:test')
const {readFileSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat','invasion','workshop','hall']
  .map(n=>readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')
const {seed,invasionGuest,guanYuGuest,nextFloor,decodeSave,Battle,invasionStage,invasionStatus,beginInvasion,settleInvasion,invasionWaves,
  invasionFormation,freezeHero,recordFatigue,stats,modifiers,smith,autoEquip,equipItem}=new Function('document',code+
  '\nreturn {seed,invasionGuest,guanYuGuest,nextFloor,decodeSave,Battle,invasionStage,invasionStatus,beginInvasion,settleInvasion,invasionWaves,invasionFormation,freezeHero,recordFatigue,stats,modifiers,smith,autoEquip,equipItem}')({addEventListener(){}})

test('Khun Phaen keeps his lane or blinks into free melee space at Ice Dragon',()=>{
  for(const near of [true,false]){
    const b=new Battle(guanYuGuest(),invasionStage(true)),dragon=b.foes[0]
    const g=b.allies[0],h=b.allies.find(u=>u.heroDefinitionId==='khunphaen')
    Object.assign(g,{x:dragon.x-125,y:dragon.y,focus:dragon})
    Object.assign(h,{x:dragon.x-(near?100:400),y:dragon.y+72,order:dragon})
    const before=[h.x,h.y],guard=[g.x,g.y]
    assert.ok(b.use(h.id))
    if(near)assert.deepEqual([h.x,h.y],before)
    assert.ok(h.x<=dragon.x-76&&Math.hypot(h.x-dragon.x,h.y-dragon.y)<=h.reach)
    assert.ok(Math.hypot(h.x-g.x,(h.y-g.y)*1.55)>=94)
    if(!near)h.y=g.y // A moving ally can close the gap during landing.
    b.separate([g,h,dragon])
    assert.deepEqual([g.x,g.y],guard)
  }
})

test('Guan Yu guest starts fresh at F60 with full Skyward on all five heroes',()=>{
  const p=guanYuGuest(),team=p.parties[0]
  assert.equal(nextFloor(p),60)
  assert.equal(p.avatar,team[0])
  assert.deepEqual(team.map(id=>p.heroes[id]?.heroDefinitionId??null),
    ['guanyu','alsar','nerissa',null,'cassian','khunphaen'])
  for(const id of team.filter(id=>id!==null)){
    assert.deepEqual(p.heroes[id].skillLevels,{active:12,ultimate:12,passive:12})
    assert.equal(p.heroes[id].level,55)
    assert.equal(stats(p,id).sets.skyward,6)
    assert.equal(stats(p,id).pair,'skyward')
  }
  p.clear++
  assert.equal(guanYuGuest().clear,59)
})

test('Invasion guest has level 12 skills and Skyward on each main DPS',()=>{
  const p=invasionGuest()
  assert.equal(p.gear.length,80)
  for(const [i,team] of p.parties.slice(0,2).entries()){
    const ids=team.filter(id=>id!==null)
    assert.equal(ids.length,5)
    for(const id of ids){
      const h=p.heroes[id]
      assert.equal(h.level,i===0?60:55)
      assert.deepEqual(h.skillLevels,{active:12,ultimate:12,passive:12})
      const set=h.heroDefinitionId===['savyra','original-lyra'][i]?'skyward':'ashen'
      assert.equal(stats(p,id).sets[set],6)
      assert.equal(stats(p,id).pair,set)
    }
  }
  assert(beginInvasion(p))
})

test('Guest party can still clear the longer hunt on Auto',()=>{
  const p=invasionGuest(),b=new Battle(p,invasionStage(true))
  assert.equal(b.auto,true)
  assert.equal(b.stage.duration,180)
  assert.equal(b.foes[0].hp,817184)
  b.step(181)
  assert.equal(b.result,'Victory')
})
test('Claw applies +70% then +50% on Freeze without buffing area attacks',()=>{
  const b=new Battle(ready(),invasionStage(true)),d=b.foes[0],h=b.allies[0]
  Object.assign(h,{hp:1e6,max:1e6,physicalDef:0,magicDef:0,evasion:0,parryCD:0})
  d.atk=800
  b.impact(b.makeStrike(d,h,1,{name:'Dragon Claw'}))
  freezeHero(h,b.time)
  b.impact(b.makeStrike(d,h,1,{name:'Dragon Claw'}))
  b.damage(d,h,d.atk*.95,{attackName:'Tail Sweep'})
  b.damage(d,h,d.atk*.8,{magic:true,attackName:'Frozen Breath'})
  assert.deepEqual(b.events.filter(e=>e.kind==='hit').map(e=>e.n),[1700,2550,760,640])
})
function markedHunt(){
  const p=invasionGuest()
  p.autoBattle=false
  const b=new Battle(p,invasionStage(true)),d=b.foes[0]
  d.prisonAt=0
  // Freeze one backliner first, then Cassian in the second front slot.
  b.roll=()=>45
  b.tick()
  return b
}
test('Shatter targets one frozen frontliner after 1.5s, respects manual shield and leaves ice intact',()=>{
  const damage=[]
  for(const shield of [false,true]){
    const b=markedHunt(),d=b.foes[0],target=d.shatter.target
    assert.equal(target.name,'Cassian')
    assert.equal(d.shatter.at-b.time,1.5)
    const thaw=target.frozenUntil,hp=target.hp
    b.step(1)
    if(shield)assert(b.use(b.allies[0].id,false))
    b.step(.45)
    assert.equal(target.hp,hp)
    b.step(.1)
    assert.equal(d.shatter,null)
    assert.equal(target.frozenUntil,thaw)
    assert.equal(b.events.filter(e=>e.attackName==='Shatter').length,1)
    damage.push(hp-target.hp)
  }
  assert(damage[0]>damage[1])
})
test('Break cancels the marked strike',()=>{
  const b=markedHunt(),d=b.foes[0]
  assert(d.shatter)
  d.stagger=1
  b.damage(b.allies[0],d,10,{})
  assert.equal(d.shatter,null)
  b.step(1.7)
  assert(!b.events.some(e=>e.attackName==='Shatter'))
})
function ready(){
  const p=seed()
  p.clear=60
  p.parties[1][0]=p.parties[0][1]
  p.parties[0][1]=null
  p.autoBattle=false
  return p
}
test('Both independent parties must be available after F60',()=>{
  const p=ready()
  p.clear=59
  assert(!beginInvasion(p))
  p.clear=60
  p.parties[1][0]=null
  assert(!beginInvasion(p))
  p.parties[1][0]=6
  assert(!beginInvasion(p))
  p.parties[1][0]=7
  p.heroes[7].mine={end:Infinity}
  assert(!beginInvasion(p))
  delete p.heroes[7].mine
  assert(beginInvasion(p))
  const defense=new Battle(p,invasionStage()),hunt=new Battle(p,invasionStage(true))
  assert.deepEqual([defense.allies[0].id,hunt.allies[0].id,p.preset],[7,6,0])
  assert(!recordFatigue(p,defense))
  assert(!recordFatigue(p,hunt))
  assert.equal(p.energy,240)
})
test('Invasion pays 1500 once and 500 on subsequent clears including legacy saves',()=>{
  const p=ready(),initial=p.gems
  assert(beginInvasion(p))
  settleInvasion(p,{stage:invasionStage(),result:'Victory'})
  settleInvasion(p,{stage:invasionStage(true),result:'Defeat'})
  assert.equal(p.gems,initial)
  const win=()=>({stage:invasionStage(true),result:'Victory'})
  const b=win()
  settleInvasion(p,b)
  settleInvasion(p,b)
  assert.equal(p.gems,initial+1500)
  const restored=decodeSave(JSON.stringify(p))
  settleInvasion(restored,win())
  assert.equal(restored.gems,initial+2000)
  const legacy=ready()
  legacy.dragonBestCs=7000
  settleInvasion(legacy,win())
  assert.equal(legacy.gems,initial+500)
})
test('Only faster two-phase victories replace the Ice Dragon best',()=>{
  const p=ready()
  assert(beginInvasion(p))
  const run=(time,result='Victory')=>{
    const b={result,stage:{...invasionStage(true),waveTime:32.15},time}
    settleInvasion(p,b)
    return b.dragonClear
  }
  assert.deepEqual(run(40.2),{waves:3215,boss:4020,total:7235,best:true})
  const teams=structuredClone(p.dragonTeams)
  assert.equal(teams[0][0].id,p.heroes[p.parties[0][0]].heroDefinitionId)
  p.parties.splice(0,2,p.parties[1],p.parties[0])
  assert.equal(run(40.2).best,false)
  assert.equal(run(55).best,false)
  assert.equal(run(1,'Defeat'),undefined)
  assert.deepEqual(p.dragonTeams,teams)
  assert.equal(p.dragonBestCs,7235)
  assert.equal(run(30).best,true)
  assert.deepEqual(p.dragonTeams,teams.reverse())
  assert.equal(p.dragonBestCs,6215)
})
test('A tied clear fills legacy cards with independent snapshots of both teams',()=>{
  const p=invasionGuest()
  p.dragonBestCs=7000
  p.dragonTeams=[[{id:'dain',level:1}],[{id:'fenna',level:1}]]
  assert(beginInvasion(p))
  settleInvasion(p,{result:'Victory',stage:{...invasionStage(true),waveTime:30},time:40})
  for(const [i,team] of p.dragonTeams.entries()){
    assert.equal(team.length,5)
    for(const h of team){
      const id=p.parties[i][h.slot]
      assert.equal(h.id,p.heroes[id].heroDefinitionId)
      assert.equal(h.battle.hp,stats(p,id).hp)
      assert.equal(h.gear.length,8)
      p.heroes[id].skillLevels.active++
      assert.equal(h.skills.active,12)
    }
  }
})
test('Three failures survive reload, third loss starts 15 min cooldown and resets attempts',()=>{
  let p=ready()
  for(let i=0;i<3;i++){
    assert(beginInvasion(p,500))
    if(i)assert.deepEqual(settleInvasion(p,{result:'Defeat',stage:invasionStage(i===2)},1000),[])
    p=decodeSave(JSON.stringify(p))
    assert.equal(invasionStatus(p,1000).remaining,2-i)
  }
  assert(!beginInvasion(p,900999))
  assert.equal(invasionStatus(p,901000).remaining,3)
  assert(beginInvasion(p,901000))
  assert.equal(p.gear.length,0)
})
test('Armor and weapon per hunt victory and independent 5% accessory, no double rewards',()=>{
  for(const [chance,expected] of [[.04999,3],[.05,2]]){
    const p=ready()
    beginInvasion(p,0)
    const b={result:'Victory',stage:invasionStage(true)}
    const rolls=[.6,.75,.1,chance,.7]
    const rewards=settleInvasion(p,b,700,()=>rolls.shift())
    assert.equal(rewards.length,expected)
    assert.equal(rewards[0].slot,4)
    assert.equal(rewards[0].role,null)
    assert.equal(rewards[1].slot,1)
    assert.equal(rewards[1].role,'Tank')
    if(expected===3)assert.equal(rewards[2].slot,7)
    assert(rewards.every(g=>g.setId==='ice-dragon'&&g.rarity===3))
    assert.deepEqual(settleInvasion(p,b),[])
    assert.equal(p.gear.length,expected)
    assert.equal(invasionStatus(p,700).wait,900)
    assert(!beginInvasion(p,900699))
    assert(beginInvasion(p,900700))
  }
})
test('Formation sizes and non-overlapping waves, 3s delay, carry-over and defeat priority',()=>{
  for(const [i,ids] of [...invasionWaves,['iceDragon']].entries()){
    const positions=invasionFormation(ids)
    assert.equal(new Set(positions.flatMap(slot=>slot.cells)).size,9)
    assert.equal(positions[0].cells.length,[1,4,6,9][i])
  }
  assert.throws(()=>invasionFormation([7,4]),RangeError)
  const b=new Battle(ready(),invasionStage())
  const hero=b.allies[0]
  hero.hp=200
  for(let i=0;i<3;i++){
    for(const m of b.foes)m.hp=0
    b.check()
    if(i===2)break
    b.step(2.9)
    assert.equal(b.waveIndex,i)
    b.step(.2)
    assert.equal(b.waveIndex,i+1)
    assert.equal(b.allies[0],hero)
    assert.equal(hero.hp,200)
  }
  assert.equal(b.result,'Victory')
  const hunt=new Battle(ready(),invasionStage(true))
  hunt.allies[0].hp=hunt.foes[0].hp=0
  hunt.check()
  assert.equal(hunt.result,'Defeat')
})
test('Freeze locks attacks, remains targetable for damage, thaws automatically and respects immunity',()=>{
  const b=new Battle(ready(),invasionStage(true)),h=b.allies[0],d=b.foes[0]
  h.energy=h.energyCost
  d.next=Infinity
  freezeHero(h,0)
  const [hp,x,y]=[h.hp,h.x,h.y]
  b.damage(d,h,60,{})
  assert(h.hp<hp)
  assert.equal(h.frozenUntil,4)
  assert.equal(h.thawUntil,9)
  assert(!b.use(h.id,true))
  assert(!b.use(h.id))
  b.step(3.95)
  assert.deepEqual([h.x,h.y,h.total],[x,y,0])
  b.step(.1)
  assert(h.stun<=b.time)
  freezeHero(h,5)
  assert.equal(h.frozenUntil,4)
  h.freezeResistance=15
  freezeHero(h,9)
  assert.equal(h.frozenUntil,12.4)
})
test('Dragon uses both damage types, stays anchored and warns before Absolute Zero',()=>{
  const b=new Battle(ready(),invasionStage(true)),d=b.foes[0],h=b.allies[0]
  h.hp=h.max=1e7
  h.magicDef=450
  h.physicalDef=0
  b.damage(d,h,100,{magic:true})
  b.damage(d,h,100,{})
  assert.deepEqual(b.events.slice(-2).map(e=>e.n),[10,100])
  d.hp=Math.floor(d.max*.29)
  b.step(10.5)
  assert(d.rage)
  assert(b.events.some(e=>e.kind==='pulseWarning'))
  b.step(2.7)
  assert(b.events.some(e=>e.kind==='pulse'))
  assert(h.frozenUntil>b.time)
  assert.deepEqual([d.x,d.y],[d.homeX,d.homeY])
})
test('Unique equipment persists, stacks flat and percentage bonuses, and cannot be forged',()=>{
  const p=ready(),id=p.avatar
  const base=stats(p,id)
  const pieces=Array.from({length:8},(_,slot)=>({role:'Warrior',slot,owner:null,rarity:3,setId:'ice-dragon'}))
  assert.equal(modifiers(pieces[1]).defPercent,2)
  assert.equal(modifiers({...pieces[1],role:'Mage'}).atkPercent,2)
  p.gear.push(...pieces)
  const result=autoEquip(p,id)
  assert.equal(result.changed,8)
  const s=stats(decodeSave(JSON.stringify(p)),id)
  assert.equal(s.pair,'ice-dragon')
  assert.equal(s.freezeResistance,15)
  assert.equal(s.sets['ice-dragon'],6)
  assert.equal(s.cooldownReduction,base.cooldownReduction+6)
  assert.equal(s.hp,Math.round((base.hp+150*18+45+420+420+320)*1.07))
  assert.equal(s.magicDef,Math.round((base.magicDef+90+120+120+34+9+9+12)*1.06))
  assert.equal(s.atk,Math.round((base.atk+225+18+42+38)*1.35))
  assert(equipItem(p,0,null))
  assert.equal(stats(p,id).freezeResistance,0)
  assert.equal(smith(p,'Tank',0,3,'ice-dragon'),false)
})
