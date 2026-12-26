
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat'].map(name=>readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n')
const {seed,party,stageFor,Battle,refresh,complete,owned,stats,living,grantHero}=new Function(code+
  '\nreturn {seed,party,stageFor,Battle,refresh,complete,owned,stats,living,grantHero}')()

function originalParty(){return {...seed(true),autoBattle:false}}
function play(floor,manual,p=originalParty()){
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
test('Starter profile begins with 0 gems, 1-star Dain and Fenna, and clears floor 1',()=>{
  const p=seed()
  assert.equal(p.gems,0)
  assert.deepEqual(Object.values(p.heroes).map(h=>h.heroDefinitionId),['dain','fenna'])
  assert.deepEqual(party(p),[6,7,null,null,null,null])
  assert.equal(p.avatar,6)
  const game=new Battle(p,stageFor(p,1))
  while(!game.result&&game.time<122)game.step(1/60)
  assert.equal(game.result,'Victory')
})
test('Frontline protection lets the original team clear Defense without a healer',()=>{
  assert.equal(play(1,false).result,'Victory')
  assert.equal(play(4,false).result,'Victory')
  const withoutHealer=originalParty()
  party(withoutHealer)[4]=null
  assert.equal(play(4,false,withoutHealer).result,'Victory')
  assert.equal(play(4,true,withoutHealer).result,'Victory')
})
test('All ten objectives are beatable with five original heroes and timed inputs',()=>{
  for(let floor=1;floor<=10;floor++){
    const b=play(floor,true)
    assert.equal(b.result,'Victory','floor '+floor)
    if(floor===5)assert.ok(b.time>=30)
    if(floor===10)assert.ok(b.parries>0)
  }
})
test('Ranged enemies respect the last front slot even at full tank capacity and maximum rear threat',()=>{
  const p=originalParty(),b=new Battle(p,{...stageFor(p,2),ids:[2,25,29]})
  const [tank,warrior,,mage]=b.allies
  warrior.hp=0
  for(const m of b.foes){
    assert.ok(m.ranged)
    b.aggro(m,mage,420)
  }
  b.planDefense()
  assert.ok(b.foes.every(m=>m.focus===tank))
  tank.hp=0
  b.planDefense()
  assert.ok(b.foes.every(m=>m.focus===mage))
})
test('Frontline targeting, taunt, cooldown and ultimate energy',()=>{
  const p=originalParty(),game=new Battle(p,stageFor(p,2))
  const archer=game.foes.find(m=>m.sniper),tank=game.allies.find(h=>h.role==='Tank')
  assert.ok(game.target(archer).slot<2)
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
test('Boss warnings follow the pulse deadline and every living hero gets one impact',()=>{
  for(const floor of [10,20,30,40,50,60]){
    const p=originalParty(),b=new Battle(p,stageFor(p,floor)),boss=b.foes[0]
    for(const u of [...b.allies,...b.foes]){u.next=Infinity;u.speed=0}
    boss.nextPulse=2.6
    b.step(.1)
    assert.equal(b.events.length,0)
    b.step(.35)
    assert.equal(b.events.filter(e=>e.kind==='pulseWarning').length,1)
    assert.ok(b.allies.every(a=>a.hp===a.max))
    b.allies[0].hp=0
    b.time=2.59
    b.tick()
    const hits=b.events.filter(e=>e.pulse)
    assert.deepEqual(hits.map(e=>e.unit),b.allies.slice(1))
    assert.ok(hits.every(e=>e.source===boss&&e.at===b.time))
    assert.equal(b.events.filter(e=>e.kind==='pulse').length,1)
  }
})
test('Each boss wards once at half HP and doubles the pulse only if unbroken',()=>{
  for(const floor of [10,20,30,40,50,60]){
    const pulse=breakWard=>{
      const p=originalParty(),b=new Battle(p,stageFor(p,floor))
      const boss=b.foes[0],hero=b.allies[0]
      hero.max=hero.hp=100000
      b.damage(hero,boss,1e7,{})
      assert.equal(boss.hp,Math.floor(boss.max/2))
      assert.ok(boss.barrier>0)
      assert.equal(boss.nextPulse,4)
      if(breakWard)while(boss.barrier)b.damage(hero,boss,Math.min(5000,boss.barrier),{dot:true})
      b.time=4
      b.tick()
      assert.equal(b.events.find(e=>e.kind==='pulse').charged,!breakWard)
      assert.equal(boss.barrier,0)
      assert.equal(boss.nextPulse,4+(floor===50?5:boss.nova))
      b.damage(hero,boss,1e7,{})
      assert.equal(boss.hp,0)
      return hero.max-hero.hp
    }
    assert.ok(Math.abs(pulse(false)-2*pulse(true))<=1)
  }
})
test('Ultimate charge scales by role and caps at each ultimate cost',()=>{
  const p=originalParty(),game=new Battle(p,stageFor(p,10)),boss=game.foes[0]
  for(const h of game.allies){
    const [basic,hit,parry]={Tank:[10,6,17],Support:[12,7,0],Warrior:[14,9,24]}[h.role]||[14,9,0]
    Object.assign(h,{x:boss.x-50,y:boss.y,evasion:0,cast:{v:boss}})
    game.release(h)
    assert.equal(h.energy,basic,h.role)
    if(parry){
      game.impact({u:boss,v:h,raw:60})
      assert.equal(h.energy,basic+parry,h.role)
    }
    game.damage(boss,h,60,{})
    assert.equal(h.energy,basic+parry+hit,h.role)
    const cap=h.name==='Aria'?120:100
    h.energy=cap-1
    game.damage(boss,h,60,{})
    assert.equal(h.energy,cap)
  }
})
test('Auto-parry is personal, limited to Tank and Warrior, and breaks boss armor',()=>{
  const p=originalParty(),game=new Battle(p,stageFor(p,60)),boss=game.foes[0]
  const [tank,warrior,...other]=game.allies
  const hit=v=>game.impact({u:boss,v,raw:60})
  hit(tank);hit(warrior)
  assert.equal(game.parries,2)
  assert.equal(boss.broken,6)
  assert.ok(tank.hp<tank.max)
  assert.ok(warrior.hp<warrior.max)
  hit(tank)
  assert.ok(tank.hp<tank.max)
  for(const h of other){hit(h);assert.ok(h.hp<h.max)}
  assert.equal(game.parries,2)
  game.time=tank.parryReady
  hit(tank);hit(warrior)
  assert.equal(game.parries,3)
  assert.equal(tank.blocked,2)
  assert.equal(warrior.blocked,1)
  p.parties[0]=[grantHero(p,'original-ren').instanceId,null,null,null,null]
  const ren=new Battle(p,stageFor(p,1))
  ren.impact({u:ren.foes[0],v:ren.allies[0],raw:60})
  assert.equal(ren.parries,0)
})
test('Tank advances, wolf bypasses the line and Warrior turns to defend support',()=>{
  const p=originalParty(),b=new Battle(p,stageFor(p,2))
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
  const p=originalParty(),b=new Battle(p,stageFor(p,1))
  const [a,c]=b.foes,healer=b.allies[2]
  for(const h of b.allies.slice(0,2))h.hp=0
  b.aggro(a,healer,410)
  assert.equal(b.target(a),healer)
  assert.notEqual(b.target(c),healer)
  b.step(.3)
  assert.ok(a.threat.get(healer)<410)
})
test('A taunt can cancel a windup but cannot redirect an arrow in flight',()=>{
  const p=originalParty(),b=new Battle(p,stageFor(p,2))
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
  const p=originalParty(),b=new Battle(p,stageFor(p,10))
  const mage=b.allies[3]
  assert.equal(b.use(mage.id,true),false)
  assert.ok(b.use(mage.id))
  assert.equal(mage.mp,20)
  b.step(1)
  assert.ok(Math.abs(mage.mp-24.25)<.1)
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
    const p=originalParty(),b=new Battle(p,stageFor(p,4))
    for(let i=0;i<fps*5;i++)b.step(1/fps)
    return [...b.allies,...b.foes].map(u=>[u.hp,u.x,u.y])
  }
  assert.deepEqual(run(30),run(60))
  assert.deepEqual(run(120),run(60))
})
test('Floor clears do not grant heroes and replaying a lower floor keeps the highest floor',()=>{
  const p=seed()
  complete(p,stageFor(p,2))
  assert.equal(owned(p,5),false)
  complete(p,stageFor(p,10))
  complete(p,stageFor(p,1))
  assert.equal(p.clear,10)
  assert.equal(p.acorns,2)
  assert.equal(p.gear[0].rarity,2)
  assert.equal(stageFor(p).floor,11)
})
test('Daily tiers, local reset and stamina recovery',()=>{
  const p=originalParty(),gold=p.gold
  p.clear=15
  const s=stageFor(p,1,1)
  assert.equal(s.tier,2)
  assert.equal(s.cost,20)
  assert.equal(stageFor(p,1,0,1).cost,20)
  complete(p,s,()=>0)
  assert.equal(p.gold-gold,2250)
  assert.deepEqual(p.daily,[1])
  complete(p,s,()=>.9999)
  assert.equal(p.gold-gold,5700)
  assert.deepEqual(p.daily,[1])
  p.energy=102
  const start=p.regen
  refresh(p,start+359999)
  assert.equal(p.energy,102)
  refresh(p,start+360000)
  assert.equal(p.energy,122)
  refresh(p,start+1130000)
  assert.equal(p.energy,162)
  assert.equal(p.regen,start+1080000)
  refresh(p,p.regen+86400000)
  assert.equal(p.energy,240)
  assert.equal(p.daily.length,0)
})
test('Equipment belongs to one hero, buffs stats and survives a save round trip',()=>{
  const p=originalParty(),a=stats(p,0),other=stats(p,1)
  p.gear=[0,1,2,3].map(slot=>({slot,owner:0,rarity:2}))
  const copy=JSON.parse(JSON.stringify(p))
  assert.deepEqual(party(copy),party(p))
  assert.deepEqual(stats(copy,1),other)
  assert.equal(stats(copy,0).sets.skyward,4)
  assert.ok(stats(copy,0).atk>a.atk&&stats(copy,0).hp>a.hp)
})


test('Passive aggro holds two attackers and Shield Bash holds three, then expires',()=>{
  const b=new Battle(originalParty(),{...stageFor(originalParty(),1),ids:[1,1,1,1]})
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
    const b=new Battle(originalParty(),stageFor(originalParty(),60))
    const [tank,warrior,,mage]=b.allies,boss=b.foes[0]
    boss.turn=1;boss.next=0;boss.x=620;boss.y=420
    tank.x=500;tank.y=420;tank.hp=tank.max=10000;tank.parryReady=parry?0:20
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
    assert.ok(tank.hp<tank.max)
    assert.equal(b.parries,Number(parry))
  }
})
test('The floor 60 boss actually lands intercepted attacks during live movement',()=>{
  const b=new Battle(originalParty(),stageFor(originalParty(),60))
  for(const h of b.allies)h.hp=h.max=100000
  let intercepted=false
  for(let i=0;i<600;i++){
    b.step(1/60)
    if(b.events.some(e=>e.kind==='intercept'&&e.unit.slot<2))intercepted=true
  }
  assert.ok(intercepted)
  assert.ok(b.foes[0].turn>=3)
})
function bossBattle(floor){
  const p=originalParty()
  return new Battle(p,stageFor(p,floor))
}
test('Tower expansion opens each new chapter boss with its own guards and attack pattern',()=>{
  for(const [floor,mini,bossName,front,back] of [
    [10,'Goblin Hexer','Grimjaw',['Goblin Raider','Goblin Raider'],[]],
    [20,'High Priest','Kragor',['Orc Grunt','Orc Grunt'],['Orc Archer','Orc Priest']],
    [30,'Broodmother','Vesperfang',['Crystal Bear','Gloom Bat','Gloom Bat'],['Silkspitter']]
  ]){
    const wave=bossBattle(floor-5)
    assert.deepEqual(wave.foes.filter(m=>m.grade==='miniboss').map(m=>m.name),[mini])
    const b=bossBattle(floor),[boss,...guards]=b.foes
    assert.equal(boss.name,bossName)
    assert.equal(boss.row,'middle')
    assert.ok(guards.every(m=>!m.boss))
    const row=r=>guards.filter(m=>m.row===r).map(m=>m.name)
    assert.deepEqual(row('front'),front)
    assert.deepEqual(row('back'),back)
    const hero=b.allies[0]
    Object.assign(boss,{x:hero.x+100,y:hero.y,focus:hero,turn:2,next:0})
    b.basic(boss)
    if(floor===10){
      assert.equal(boss.cast.name,'Jawbreaker')
      assert.ok(boss.cast.heavy)
    }else if(floor===20){
      assert.equal(boss.cast.name,'Rift Axe')
      assert.equal(boss.cast.area.halfAngle,Math.PI/4)
      assert.ok(guards[1].ranged&&guards[1].sniper)
    }else{
      assert.deepEqual(row('middle'),['Cave Viper','Cave Viper'])
      assert.ok(guards.slice(0,2).every(m=>m.flanker&&m.speed>boss.speed))
      for(const h of b.allies)h.hp=h.max=100000
      boss.nextPulse=0
      b.tick()
      for(const h of b.allies){
        assert.equal(h.poison.source,boss)
        assert.equal(h.poison.ticks,3)
      }
    }
  }
})
test('Monster grades put one miniboss in the opening survival wave and one beside each late boss',()=>{
  for(const [floor,name] of [[55,'Lich'],[35,'Snow Priest'],[45,'Pyre Seer']]){
    const b=bossBattle(floor)
    const mini=b.foes.filter(m=>m.grade==='miniboss')
    assert.deepEqual(mini.map(m=>m.name),[name])
    assert.ok(b.foes.every(m=>!m.boss))
    for(const foe of b.foes)foe.hp=0
    b.check()
    assert.equal(b.result,null)
    assert.ok(b.foes.every(m=>!m.hp))
    b.time=b.nextWave;b.check()
    assert.ok(b.foes.some(m=>m.hp)&&b.foes.filter(m=>m.hp).every(m=>m.grade==='normal'))
    b.time=b.stage.duration
    b.check()
    assert.equal(b.result,'Victory')
    const room=bossBattle(floor+5)
    assert.equal(room.foes.filter(m=>m.grade==='miniboss').length,1)
    const caster=room.foes.at(-1)
    assert.equal(caster.name,name)
    assert.ok(room.foes[1].elite&&room.foes[0].boss&&!caster.boss)
    caster.hp=0
    room.check()
    assert.equal(room.result,null)
  }
})
test('Monster grades keep floor 55 summon on its marked slot and Elite Hunt on elite targets',()=>{
  const b=bossBattle(55),lich=b.foes[2]
  b.time=6
  b.basic(lich)
  const {x,y,release}=lich.cast
  b.time=release
  b.release(lich)
  const knight=b.foes[3]
  assert.deepEqual([knight.name,knight.grade,knight.x,knight.y],['Hollow Knight','normal',x,y])
  for(const floor of [7,9,17,27,37,47,57,59]){
    const hunt=bossBattle(floor)
    hunt.check()
    assert.equal(hunt.result,null)
    for(const m of hunt.foes)if(m.grade==='elite')m.hp=0
    hunt.check()
    assert.equal(hunt.result,'Victory')
  }
})
test('Boss formation protects ranged bosses in back and separates both Frostguards',()=>{
  for(const floor of [60,40,50]){
    const b=bossBattle(floor),boss=b.foes[0],caster=b.foes.at(-1)
    assert.equal(boss.row,floor===40?'back':'middle')
    assert.equal(caster.row,'back')
    assert.ok(caster.x>=boss.x)
    const guards=b.foes.filter(m=>m.row==='front')
    assert.equal(guards.length,3)
    assert.ok(guards.every(g=>g.row==='front'&&g.x<boss.x))
    if(floor===40){
      assert.ok(guards.some(g=>g.y<boss.y)&&guards.some(g=>g.y>boss.y))
      const [lower,upper,center]=guards,h=b.allies[2]
      const shoot=()=>b.impact(b.makeStrike(h,caster,1))
      shoot()
      assert.ok(upper.hp<upper.max&&lower.hp===lower.max)
      upper.hp=0;center.hp=0
      shoot()
      assert.ok(lower.hp<lower.max&&caster.hp===caster.max)
      shoot()
      assert.ok(caster.hp<caster.max)
    }
  }
})
test('Boss escorts block one frontal hit each, allow follow-ups, flanks and area hits, and leave with the boss',()=>{
  for(const [floor,names] of [
    [60,['Dread Knight','Citadel Tank','Spire Sentry','Spire Sentry','Sky Griffin','Sky Griffin','Bone Archer','Lich']],
    [40,['Winter Regent','Frostguard','Frostguard','Glacier Guard','Rimecaller','Frostfang','Snow Priest']],
    [50,['Ember Sovereign','Basalt Hulk','Cinder Imp','Cinder Imp','Ash Prowler','Ash Prowler','Pyre Seer','Pyre Seer']]
  ]){
    const b=bossBattle(floor),[boss,guard]=b.foes,caster=b.foes.at(-1),h=b.allies[3]
    h.y=guard.y
    assert.deepEqual(b.foes.map(m=>m.name),names)
    const shoot=()=>b.impact(b.makeStrike(h,caster,1))
    shoot()
    assert.ok(guard.hp<guard.max)
    assert.equal(caster.hp,caster.max)
    if(floor===40){
      shoot()
      assert.ok(b.foes[3].hp<b.foes[3].max)
      shoot()
      assert.ok(b.foes[2].hp<b.foes[2].max)
      assert.equal(caster.hp,caster.max)
    }
    shoot()
    assert.ok(caster.hp<caster.max)
    b.time=4
    const remaining=guard.hp
    b.impact(b.makeStrike(h,caster,1,{skill:true,ult:true}))
    assert.equal(guard.hp,remaining)
    h.x=guard.x+1
    shoot()
    assert.equal(guard.hp,remaining)
    if(guard.bash){
      Object.assign(guard,{turn:1,focus:h,y:h.y})
      b.basic(guard)
      assert.equal(guard.cast.name,'Shield Bash')
      b.time=guard.cast.release
      b.release(guard)
      h.x=100
      shoot()
      assert.equal(guard.hp,remaining)
    }
    boss.hp=0
    b.check()
    assert.equal(b.result,'Victory')
  }
})
test('Boss Lich alone raises one Hollow Knight, reuses only its slot and stops on death',()=>{
  const b=bossBattle(60),[boss,guard]=b.foes,lich=b.foes.at(-1)
  for(const h of b.allies)h.hp=h.max=100000
  b.step(10)
  const knight=b.foes[8]
  assert.equal(knight.name,'Hollow Knight')
  assert.ok(boss.turn>=3)
  assert.ok(!b.foes.some(m=>m.id===3))
  b.time=20;boss.nextPulse=30;lich.next=0
  b.basic(lich)
  assert.ok(!lich.cast?.summon)
  guard.hp=0;knight.hp=0;lich.next=0;lich.cast=null
  b.basic(lich)
  assert.ok(lich.cast.summon)
  b.time=lich.cast.release
  b.release(lich)
  assert.equal(b.foes.length,9)
  assert.equal(b.foes[1],guard)
  assert.notEqual(b.foes[8],knight)
  assert.equal(b.foes[8].name,'Hollow Knight')
  b.damage(b.allies[0],lich,1e6,{})
  assert.ok(b.foes[8].hp)
})
test('Boss summon is deferred for pulse and ward, and cancelled if the Lich dies mid-cast',()=>{
  const b=bossBattle(60),[boss]=b.foes,lich=b.foes.at(-1)
  b.time=10
  b.basic(lich)
  assert.ok(!lich.cast)
  boss.nextPulse=22;boss.wardActive=true
  b.basic(lich)
  assert.ok(!lich.cast)
  boss.wardActive=false
  b.basic(lich)
  assert.ok(lich.cast.summon)
  b.damage(b.allies[0],lich,1e6,{})
  assert.equal(lich.cast,null)
  b.step(2)
  assert.equal(b.foes.length,8)
})
test('Boss Winter Regent casts ranged magic and Glacial Spire checks the marked ground on release',()=>{
  const b=bossBattle(40),[regent]=b.foes,priest=b.foes.at(-1),[,,a,h]=b.allies
  assert.equal(regent.role,'Mage')
  assert.ok(regent.ranged&&regent.reach>500)
  Object.assign(h,{x:540,y:400,magicDef:0,physicalDef:999,evasion:0,max:2000,hp:2000})
  Object.assign(regent,{focus:h,next:0})
  b.basic(regent)
  assert.equal(regent.cast.name,'Frostbolt')
  b.release(regent)
  const bolt=b.shots.pop()
  assert.ok(bolt.travel&&bolt.impact>b.time)
  b.impact(bolt)
  assert.equal(h.max-h.hp,Math.round(regent.atk*1.25))
  b.time=3
  b.basic(regent)
  assert.equal(regent.cast.name,'Glacial Spire')
  Object.assign(a,{x:h.x,y:h.y,evasion:0,hp:2000,max:2000})
  h.x-=200
  b.time=regent.cast.release
  b.release(regent)
  assert.deepEqual(b.shots.map(s=>s.v),[a])
  b.impact(b.shots[0])
  assert.equal(a.slowUntil,b.time+2)
  assert.equal(a.stun,0)
  b.damage(h,regent,1000,{})
  const reduced=regent.max-regent.hp
  priest.hp=0
  b.damage(h,regent,1000,{})
  assert.ok(Math.abs(reduced-(regent.max-regent.hp-reduced)*.3)<1)
})
test('Boss Cinder Slam hits the forward cone only and Hulk stun avoids Firestorm',()=>{
  const b=bossBattle(50),[boss,hulk]=b.foes,seer=b.foes.at(-1),[front,side,rear,near,far]=b.allies
  Object.assign(boss,{x:650,y:400,focus:front,turn:1,next:0})
  for(const [h,x,y] of [[front,500,400],[side,620,510],[rear,760,400],[near,420,325],[far,200,400]]){
    Object.assign(h,{x,y,evasion:0,parryReady:100})
  }
  b.basic(boss)
  assert.equal(boss.cast.name,'Cinder Slam')
  b.time=boss.cast.release
  b.release(boss)
  assert.deepEqual(b.shots.map(s=>s.v),[front,near])
  b.impact(b.makeStrike(hulk,side,.05))
  assert.ok(side.stun>b.time)
  b.time=boss.nextPulse-.5
  b.impact(b.makeStrike(hulk,rear,.05))
  assert.equal(rear.stun,0)
  b.impact(b.makeStrike(seer,far,.05))
  assert.equal(far.poison.burn,true)
})
test('Backline holds position while in range, even through attacks',()=>{
  const b=new Battle(originalParty(),stageFor(originalParty(),2))
  b.step(2.2)
  for(const h of b.allies.slice(2)){
    assert.ok(h.walk<15)
    assert.ok(h.turn>=1)
  }
})
test('Auto uses MP, charges ultimates and can be turned off during battle',()=>{
  const p=seed(true)
  assert.equal(p.autoBattle,true)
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
  const b=new Battle(originalParty(),stageFor(originalParty(),10))
  const slots=b.allies.map(h=>h.id)
  b.step(5)
  const ranks=b.damageRanking()
  assert.equal(b.allies.reduce((sum,h)=>sum+h.bossDamage,0),b.foes[0].max-b.foes[0].hp)
  assert.ok(b.allies.every(h=>h.bossDamage<=h.total))
  assert.equal(ranks.reduce((n,h)=>n+h.total,0),b.foes.reduce((n,m)=>n+m.max-m.hp,0))
  assert.ok(ranks.every((h,i)=>!i||ranks[i-1].total>=h.total))
  assert.ok(ranks.every(h=>h.dps===Math.round(h.total/b.time)))
  assert.deepEqual(b.allies.map(h=>h.id),slots)
})


test('Swarm deadlines overlap living waves, cap simultaneous enemies and never bank overflow',()=>{
  for(const [floor,duration,interval,limit] of [[15,50,15,6],[25,60,13,7],[35,70,11,8],[45,80,10,9],[55,90,8,9]]){
    const b=bossBattle(floor),opening=b.foes.slice()
    assert.equal(b.stage.duration,duration)
    assert.deepEqual(b.stage.swarm,{interval,limit})
    assert.ok(!b.stage.hint.includes('35 seconds'))
    b.time=interval-.01;b.check()
    assert.deepEqual(b.foes,opening)
    for(let t=interval;t<duration;t+=interval){
      b.time=t;b.check()
      assert.ok(opening.every(m=>b.foes.includes(m)))
      assert.ok(b.foes.length<=limit)
      assert.equal(b.nextWave,t+interval)
      if(t===interval)assert.equal(b.foes.length,opening.length+2)
    }
    assert.equal(b.foes.length,limit)
    b.foes[0].hp=0;b.check()
    assert.equal(b.foes[0].hp,0)
    b.time=duration;b.check()
    assert.equal(b.result,'Victory')
  }
  const b=bossBattle(5)
  assert.equal(b.stage.duration,30)
  b.foes.forEach(m=>m.hp=0)
  b.check()
  assert.ok(b.foes.every(m=>m.hp>0))
})

test('Tower cells are distinct, melee reach does not enable kiting and boss death ends combat',()=>{
  for(let f=11;f<=60;f++){
    const b=bossBattle(f)
    assert.equal(new Set(b.formation.map(m=>m.cell)).size,b.foes.length)
    assert.ok(b.formation.every(m=>m.cell>=0&&m.cell<9))
    if(!b.stage.boss)continue
    const boss=b.foes[0]
    assert.equal(boss.ranged,f===40)
    assert.equal(boss.reach,({20:230,30:225,40:630,50:235,60:240})[f])
    boss.hp=0;b.check()
    assert.equal(b.result,'Victory')
    assert.ok(b.foes.slice(1).every(m=>m.hp))
  }
})

test('Lich summons respect the swarm cap and can reclaim a fallen slot',()=>{
  const b=bossBattle(55),lich=b.foes[2]
  for(const t of [8,16,24]){
    b.time=t
    b.check()
  }
  assert.equal(b.foes.length,9)
  b.basic(lich)
  assert.ok(!lich.cast?.summon)
  b.foes[0].hp=0
  b.basic(lich)
  assert.equal(lich.cast.summon,18)
  b.time=lich.cast.release
  b.release(lich)
  assert.equal(b.foes.length,9)
  assert.equal(b.foes[0].id,18)
})

test('Boss basics ramp after F10, retain mitigation and grant parry energy only once',()=>{
  for(const [floor,damage,blocked] of [[10,800,200],[20,900,225],[30,1000,250],[60,1000,250]]){
    const p=originalParty(),b=new Battle(p,stageFor(p,floor))
    const [tank]=b.allies,boss=b.foes[0]
    Object.assign(tank,{hp:10000,max:10000,physicalDef:0,magicDef:0,evasion:0,taunt:2})
    Object.assign(boss,{crit:0,accuracy:100,venom:true})
    const hit={u:boss,v:tank,raw:1600}
    b.impact(hit)
    assert.equal(tank.hp,10000-blocked)
    assert.equal(tank.energy,17)
    assert.ok(!tank.poison)
    b.impact(hit)
    assert.equal(tank.hp,10000-blocked-damage)
    assert.equal(tank.poison.damage,160)
    b.impact({...hit,special:true})
    assert.equal(tank.hp,10000-blocked-damage-800)
  }
})
test('Normal enemies also deal 25% through parry, and Daybreak costs 120 for 6.5x healing',()=>{
  const p=originalParty(),b=new Battle(p,stageFor(p,1))
  const tank=b.allies[0],aria=b.allies.find(a=>a.role==='Support')
  Object.assign(tank,{max:4000,hp:2500,physicalDef:0,magicDef:0})
  b.foes[0].crit=0
  b.impact({u:b.foes[0],v:tank,raw:400})
  assert.equal(tank.hp,2400)
  Object.assign(aria,{energy:119,healingPower:87,healingBonus:0})
  assert.equal(b.use(aria.id,true),false)
  aria.energy=120
  assert.ok(b.use(aria.id,true))
  assert.equal(tank.hp,2400+566)
  assert.equal(aria.energy,0)
})
test('Active and ultimate healing and damage gain 10% of base per level',()=>{
  for(const level of [1,5,15]){
    for(const ult of [false,true]){
      const p=originalParty(),b=new Battle(p,stageFor(p,30))
      const [tank]=b.allies,aria=b.allies.find(a=>a.role==='Support')
      Object.assign(tank,{max:10000,hp:5000})
      Object.assign(aria,{energy:120,healingPower:100,healingBonus:0})
      aria.skillLevels[ult?'ultimate':'active']=level
      assert.ok(b.use(aria.id,ult))
      assert.equal(tank.hp,5000+(ult?65:60)*(level+9))
    }
  }
  const p=originalParty(),b=new Battle(p,stageFor(p,30)),warrior=b.allies.find(h=>h.role==='Warrior')
  warrior.skillLevels.active=5
  assert.equal(b.makeStrike(warrior,b.foes[0],1,{skill:true}).raw,warrior.physicalAtk*1.4)
  warrior.skillLevels.ultimate=15
  assert.equal(b.makeStrike(warrior,b.foes[0],1,{skill:true,ult:true}).raw,warrior.physicalAtk*2.4)
  assert.equal(b.makeStrike(warrior,b.foes[0],1).raw,warrior.atk)
})
test('Daybreak gives a fixed 5% for seven seconds even at higher skill levels',()=>{
  const p=originalParty(),b=new Battle(p,stageFor(p,30))
  const aria=b.allies.find(a=>a.role==='Support'),h=b.allies[0]
  aria.energy=120
  aria.skillLevels.ultimate=5
  b.use(aria.id,true)
  const attack=()=>b.makeStrike(h,b.foes[0],1).raw
  assert.equal(attack(),h.atk*1.05)
  b.time=7
  assert.equal(attack(),h.atk)
})
