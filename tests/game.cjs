
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat'].map(name=>readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n')
const {seed,party,stageFor,Battle,refresh,complete,owned,stats,living}=new Function(code+
  '\nreturn {seed,party,stageFor,Battle,refresh,complete,owned,stats,living}')()

function play(floor,manual){
  const p=seed()
  const game=new Battle(p,stageFor(p,floor))
  while(!game.result&&game.time<122){
    game.step(1/60)
    if(!manual)continue
    if(game.time>1.5)for(const h of game.allies){
      game.use(h.id,true)
      game.use(h.id)
    }
  }
  return game
}
test('The first floor is playable hands-off. Manual input can save the Defense team.',()=>{
  assert.equal(play(1,false).result,'Victory')
  assert.equal(play(4,false).result,'Defeat')
  assert.equal(play(4,true).result,'Victory')
})
test('All ten objectives are beatable with the starter party and timed inputs',()=>{
  for(let floor=1;floor<=10;floor++){
    const b=play(floor,true)
    assert.equal(b.result,'Victory','floor '+floor)
    if(floor===5)assert.ok(b.time>=30)
    if(floor===10)assert.ok(b.parries>0)
  }
})
test('Backline targeting, taunt, cooldown and ultimate energy',()=>{
  const p=seed(),game=new Battle(p,stageFor(p,2))
  const archer=game.foes.find(m=>m.id===2),tank=game.allies.find(h=>h.role==='Tank')
  assert.ok(game.target(archer).slot>=2)
  assert.ok(game.use(tank.id))
  assert.equal(game.target(archer),tank)
  assert.equal(tank.mp,60-tank.cost)
  assert.equal(game.use(tank.id),false)
  assert.equal(game.use(tank.id,true),false)
  tank.energy=100
  game.step(.6)
  assert.ok(game.use(tank.id,true))
  assert.equal(tank.energy,0)
  assert.ok(game.allies.every(h=>h.shield>0))
})
test('Auto-parry is personal, limited to Tank and Warrior, and breaks boss armor',()=>{
  const p=seed(),game=new Battle(p,stageFor(p,10)),boss=game.foes[0]
  const [tank,warrior,...other]=game.allies
  const hit=v=>game.impact({u:boss,v,raw:60})
  hit(tank);hit(warrior)
  assert.equal(game.parries,2)
  assert.equal(boss.broken,6)
  assert.equal(tank.hp,tank.max)
  assert.equal(warrior.hp,warrior.max)
  hit(tank)
  assert.ok(tank.hp<tank.max)
  for(const h of other){hit(h);assert.ok(h.hp<h.max)}
  assert.equal(game.parries,2)
  game.time=tank.parryReady
  hit(tank);hit(warrior)
  assert.equal(game.parries,3)
  assert.equal(tank.blocked,2)
  assert.equal(warrior.blocked,1)
  complete(p,stageFor(p,2))
  p.parties[0]=[5,null,null,null,null]
  const ren=new Battle(p,stageFor(p,1))
  ren.impact({u:ren.foes[0],v:ren.allies[0],raw:60})
  assert.equal(ren.parries,0)
})
test('Tank advances, wolf bypasses the line and Warrior turns to defend support',()=>{
  const p=seed(),b=new Battle(p,stageFor(p,2))
  const [tank,warrior,,,support]=b.allies,wolf=b.foes[1]
  b.step(2.7)
  assert.ok(tank.x>tank.homeX+100)
  assert.ok(wolf.x<tank.x)
  assert.equal(wolf.focus,support)
  assert.equal(warrior.focus,wolf)
  assert.equal(warrior.face,-1)
  assert.ok(support.x<support.homeX)
  const x=wolf.x
  assert.ok(b.use(tank.id))
  assert.equal(wolf.focus,tank)
  b.step(.8)
  assert.ok(wolf.x>x)
  assert.ok(b.foes.every(m=>m.focus===tank))
})
test('Threat belongs to each monster and decays with time',()=>{
  const p=seed(),b=new Battle(p,stageFor(p,1))
  const [a,c]=b.foes,healer=b.allies[4]
  b.aggro(a,healer,410)
  assert.equal(b.target(a),healer)
  assert.notEqual(b.target(c),healer)
  b.step(.3)
  assert.ok(a.threat.get(healer)<410)
})
test('A taunt can cancel a windup but cannot redirect an arrow in flight',()=>{
  const p=seed(),b=new Battle(p,stageFor(p,2))
  const archer=b.foes[2],mage=b.allies[3]
  b.strike(archer,mage,1,{travel:true})
  archer.cast={v:mage,release:.4}
  b.use(2)
  assert.equal(archer.cast,null)
  b.step(.1)
  assert.equal(mage.hp,mage.max)
  b.step(.6)
  assert.ok(mage.hp<mage.max)
})
test('Skill costs, MP regen, cooldown and energy are independent',()=>{
  const p=seed(),b=new Battle(p,stageFor(p,10))
  const mage=b.allies[3]
  assert.equal(b.use(mage.id,true),false)
  assert.ok(b.use(mage.id))
  assert.equal(mage.mp,20)
  b.step(1)
  assert.ok(Math.abs(mage.mp-24)<.1)
  mage.mp=100
  assert.equal(b.use(mage.id),false)
  mage.energy=100
  assert.ok(b.use(mage.id,true))
  assert.equal(mage.energy,0)
  assert.equal(mage.mp,100)
  b.step(7.2)
  mage.mp=10
  assert.equal(b.use(mage.id),false)
  mage.mp=40
  assert.ok(b.use(mage.id))
})
test('Movement and damage are reproducible across frame rates',()=>{
  const run=fps=>{
    const p=seed(),b=new Battle(p,stageFor(p,4))
    for(let i=0;i<fps*5;i++)b.step(1/fps)
    return [...b.allies,...b.foes].map(u=>[u.hp,u.x,u.y])
  }
  assert.deepEqual(run(30),run(60))
  assert.deepEqual(run(120),run(60))
})
test('Rewards unlock heroes and replaying a lower floor keeps the highest floor',()=>{
  const p=seed()
  assert.equal(owned(p,5),false)
  complete(p,stageFor(p,2))
  assert.equal(owned(p,5),true)
  complete(p,stageFor(p,10))
  complete(p,stageFor(p,1))
  assert.equal(p.clear,10)
  assert.equal(p.cores,2)
  assert.equal(p.gear[0].rarity,2)
  assert.equal(stageFor(p).floor,11)
})
test('Daily tiers, local reset and stamina recovery',()=>{
  const p=seed(),s=stageFor(p,11,0,2),gold=p.gold
  complete(p,s)
  assert.equal(p.gold-gold,3600)
  assert.deepEqual(p.daily,[0])
  complete(p,s)
  assert.equal(p.gold-gold,7200)
  assert.deepEqual(p.daily,[0])
  p.energy=102
  refresh(p,p.regen+300000)
  assert.equal(p.energy,103)
  refresh(p,p.regen+86400000)
  assert.equal(p.energy,120)
  assert.equal(p.daily.length,0)
})
test('Equipment belongs to one hero, buffs stats and survives a save round trip',()=>{
  const p=seed(),a=stats(p,0),other=stats(p,1)
  p.gear=[0,1,2,3].map(slot=>({slot,owner:0,rarity:2}))
  const copy=JSON.parse(JSON.stringify(p))
  assert.deepEqual(party(copy),party(p))
  assert.deepEqual(stats(copy,1),other)
  assert.equal(stats(copy,0).sets.skyward,4)
  assert.ok(stats(copy,0).atk>a.atk&&stats(copy,0).hp>a.hp)
})


test('Passive aggro holds two attackers and Shield Bash holds three, then expires',()=>{
  const b=new Battle(seed(),{...stageFor(seed(),1),ids:[1,1,1,1]})
  const [tank,warrior]=b.allies
  for(const [i,m] of b.foes.entries()){
    m.x=tank.x+205+i*6;m.y=tank.y+15
    b.aggro(m,warrior,420)
  }
  const count=()=>b.foes.filter(m=>m.focus===tank).length
  b.planDefense()
  assert.equal(count(),2)
  b.use(tank.id)
  assert.equal(count(),3)
  b.time=5.2
  b.planDefense()
  assert.equal(count(),2)
  tank.hp=0
  b.planDefense()
  assert.equal(count(),0)
})
test('The knight hits the defender on the route to the mage. Parry stops the shockwave.',()=>{
  for(const parry of [true,false]){
    const b=new Battle(seed(),stageFor(seed(),10))
    const [tank,warrior,,mage]=b.allies,boss=b.foes[0]
    boss.turn=1;boss.next=0;boss.x=620;boss.y=420
    tank.x=500;tank.y=420;tank.parryReady=parry?0:20
    warrior.x=400;warrior.y=305
    mage.hp=200
    b.planDefense()
    assert.equal(boss.intent,mage)
    assert.equal(boss.focus,tank)
    b.basic(boss)
    assert.equal(boss.cast.v,tank)
    b.release(boss)
    assert.equal(b.shots[0].v,tank)
    assert.equal(b.shots.length,parry?1:2)
    if(!parry)assert.equal(b.shots[1].v,mage)
    b.step(.1)
    assert.equal(tank.hp===tank.max,parry)
  }
})
test('The floor 10 boss actually lands intercepted attacks during live movement',()=>{
  const b=new Battle(seed(),stageFor(seed(),10))
  let intercepted=false
  for(let i=0;i<600;i++){
    b.step(1/60)
    if(b.events.some(e=>e.kind==='intercept'&&e.unit.slot<2))intercepted=true
  }
  assert.ok(intercepted)
  assert.ok(b.foes[0].turn>=3)
})
test('Backline holds position while in range, even through attacks',()=>{
  const b=new Battle(seed(),stageFor(seed(),2))
  b.step(2.2)
  for(const h of b.allies.slice(2)){
    assert.ok(h.walk<15)
    assert.ok(h.turn>=1)
  }
})
test('Auto uses MP, charges ultimates and can be turned off during battle',()=>{
  const p=seed()
  p.autoBattle=true
  const b=new Battle(p,stageFor(p,10)),used=new Set()
  for(let i=0;i<840;i++){
    b.step(1/60)
    for(const e of b.events)used.add(e.kind)
  }
  assert.ok(used.has('skill')&&used.has('ultimate'))
  b.auto=false
  b.step(5)
  assert.equal(b.events.some(e=>e.kind==='skill'||e.kind==='ultimate'),false)
})
test('DPS ranks effective enemy HP lost, including counters, without changing party order',()=>{
  const b=new Battle(seed(),stageFor(seed(),10))
  const slots=b.allies.map(h=>h.id)
  b.step(5)
  const ranks=b.damageRanking()
  assert.equal(ranks.reduce((n,h)=>n+h.total,0),b.foes.reduce((n,m)=>n+m.max-m.hp,0))
  assert.ok(ranks.every((h,i)=>!i||ranks[i-1].total>=h.total))
  assert.ok(ranks.every(h=>h.dps===Math.round(h.total/b.time)))
  assert.deepEqual(b.allies.map(h=>h.id),slots)
})

