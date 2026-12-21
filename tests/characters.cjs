'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const code=['originals','roster','characters','tower','economy','model','combat'].map(name=>readFileSync(join(__dirname,'../src',name+'.js'),'utf8')).join('\n')
const {seed,party,stageFor,Battle,complete,stats,definitions,originalDefinitions,summonedDefinitions,
  createInstance,grantHero,grantExperience,trainingCost,trainSkill,ascend,resonate,addFragments,progression,capFor,derivedStats,accountStore,decodeSave,equipItem}=new Function(code+
  '\nreturn {seed,party,stageFor,Battle,complete,stats,definitions,originalDefinitions,summonedDefinitions,createInstance,grantHero,grantExperience,trainingCost,trainSkill,ascend,resonate,addFragments,progression,capFor,derivedStats,accountStore,decodeSave,equipItem}')()
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b)

test('Every hero has a complete identity and a distinct line of dialogue',()=>{
  const heroes=Object.values(definitions)
  for(const h of heroes){
    for(const key of ['name','title','originWorld','personality','lore','line','gameplay']){
      assert.ok(h[key]?.trim(),h.id+' missing '+key)
    }
  }
  assert.equal(new Set(heroes.map(h=>h.line)).size,heroes.length)
})
test('Six originals, eleven Common Folk, eight supplied Mercenaries and four Elites',()=>{
  assert.deepEqual(originalDefinitions.map(h=>[h.name,h.originStar]),
    [['Alden',3],['Lyra',3],['Kael',3],['Selene',3],['Aria',3],['Ren',3]])
  assert.equal(Object.keys(definitions).length,29)
  assert.deepEqual(summonedDefinitions.filter(h=>h.originStar===4).map(h=>[h.name,h.class,h.element]),
    [['Elian','Mage','Light'],['Arthur','Warrior','Light'],['Savyra','Warrior','Light'],['Alsar','Warrior','Gravity']])
  const common=summonedDefinitions.filter(h=>h.originStar===1)
  const mercenaries=summonedDefinitions.filter(h=>h.originStar===2)
  assert.deepEqual(mercenaries.map(h=>h.name),'Garrick Sella Rovan Marek Silas Veyra Briska Tarek'.split(' '))
  assert.deepEqual(mercenaries.map(h=>h.class),['Tank','Tank','Warrior','Warrior','Assassin','Assassin','Archer','Archer'])
  assert.deepEqual(common.map(h=>h.name),'Brann Mara Oren Tilda Dain Kessa Pell Yara Nera Lio Fenna'.split(' '))
  assert.deepEqual(common.map(h=>h.class),Array(4).fill('Tank').concat(Array(4).fill('Warrior'),'Assassin','Archer','Archer'))
  assert.ok(summonedDefinitions.every(h=>h.originWorld&&h.appearanceDescription&&h.gameplay&&h.personality))
  assert.ok(Object.values(definitions).every(h=>!['Mage','Support'].includes(h.class)||h.originStar>=3))
})
test('Star premiums scale core stats once and growth stays linear before Ascension',()=>{
  // Dain and Rovan both have +2 STR from their passive.
  for(const [key,hp,atk,def,bonus,growth,passive] of [
    ['dain',475,31,12,1,.082,2],['rovan',485,32,13,1.15,.087,2],
    ['original-alden',490,32,13,1.32,.092,0],['original-selene',298,41,6,1.32,.092,0],
    ['elian',310,42,7,1.52,.097,0],['arthur',500,34,14,1.52,.097,0],['savyra',440,38,11,1.52,.097,0],['alsar',470,36,12,1.52,.097,0]
  ]){
    const d=definitions[key],h=createInstance(key,0)
    for(const [level,ascensionRank] of [[1,0],[20,0],[45,5]]){
      const s=derivedStats(d,{...h,level,ascensionRank})
      const factor=bonus*(1+(level-1)*growth*(1+.04*ascensionRank))
      close(s.hp,hp*factor)
      close(s.physicalDef,def*factor+passive*.5)
      close(s.magicDef,(def+6)*factor)
      close(d.class==='Mage'?s.magicAtk:s.physicalAtk,atk*factor+passive)
    }
  }
})
test('Power gaps survive class differences and identical Ashen gear',()=>{
  const p=seed(true)
  grantHero(p,'original-ren')
  for(const [level,geared,min2,min3] of [
    [1,false,1.15,1.07],[20,false,1.20,1.10],[20,true,1.06,1.05],[45,true,1.10,1.08]
  ]){
    p.gear=[]
    const groups={}
    for(const h of Object.values(p.heroes)){
      const {class:role,originStar}=definitions[h.heroDefinitionId]
      if(['Mage','Support'].includes(role))continue
      h.equipmentIds.fill(null)
      h.level=level
      h.ascensionRank=level===45?5:0
      if(geared)for(let slot=0;slot<6;slot++){
        p.gear.push({role,slot,rarity:2,setId:'ashen',owner:null})
        assert.ok(equipItem(p,p.gear.length-1,h.instanceId))
      }
      const tiers=groups[role]??=[[],[],[],[]]
      tiers[originStar-1].push(stats(p,h.instanceId).power)
    }
    for(const [role,[common,mercenary,original,elite]] of Object.entries(groups)){
      const label=role+' Lv.'+level+(geared?' Ashen':'')
      assert.ok(Math.min(...mercenary)>=min2*Math.max(...common),label+' 2★')
      assert.ok(Math.min(...original)>=min3*Math.max(...mercenary),label+' 3★')
      if(elite.length)assert.ok(Math.min(...elite)>Math.max(...original),label+' 4★')
    }
  }
})
test('Only immutable definitions carry rarity. Instances contain no star progression',()=>{
  for(const h of Object.values(definitions)){
    const v=createInstance(h.id,1)
    assert.throws(()=>{h.originStar=4},TypeError)
    assert.equal(Object.keys(v).some(k=>/star/i.test(k)),false)
    assert.ok(Object.isFrozen(h.skillReferences.active))
    assert.equal(v.equipmentIds.length,8)
  }
})
test('Progression separates EXP, configurable ascension costs and permanent rarity',()=>{
  const p=seed(true),v=p.heroes[6]
  p.gold=0
  assert.equal(ascend(p,6),false)
  assert.equal(p.shards,3)
  p.gold=p.shards=100000
  for(let a=0;a<=5;a++){
    assert.equal(capFor(v),20+5*a)
    grantExperience(v,100000)
    assert.equal(v.level,capFor(v))
    assert.equal(v.experience,0)
    const before=stats(p,6).hp
    assert.equal(ascend(p,6),a<5)
    if(a<5)assert.ok(stats(p,6).hp>before)
    assert.equal(definitions[v.heroDefinitionId].originStar,1)
    assert.equal(v.resonanceRank,0)
  }
  assert.equal(p.gold,82500)
  assert.equal(p.shards,99970)
})
test('Tower and dailies give hero EXP only to deployed heroes, separately from account XP',()=>{
  const p=seed(true)
  p.parties[0]=[6,7,null,null,null]
  complete(p,stageFor(p,1))
  p.clear=10
  complete(p,stageFor(p,1,1,2))
  assert.equal(p.xp,50)
  assert.equal(p.heroes[6].level,2)
  assert.equal(p.heroes[7].experience,55)
  assert.equal(p.heroes[0].experience,0)
  grantExperience(p.heroes[6],230)
  assert.equal(p.heroes[6].level,4)
  assert.equal(p.heroes[6].experience,25)
})
test('Skills train independently with atomic costs and a final hero level gate',()=>{
  for(const key of ['active','ultimate','passive']){
    const p=seed(true),h=p.heroes[3]
    h.ascensionRank=5
    p.tomes=999
    let previous=0
    for(let level=1;level<15;level++){
      const {heroLevel,tomes}=trainingCost(h,key),stock=p.tomes
      assert.ok(tomes>=previous)
      previous=tomes
      if(level===14)assert.equal(heroLevel,capFor(h))
      if(heroLevel>1){
        h.level=heroLevel-1
        assert.equal(trainSkill(p,3,key),false)
        assert.equal(p.tomes,stock)
      }
      h.level=heroLevel
      p.tomes=tomes-1
      assert.equal(trainSkill(p,3,key),false)
      assert.equal(p.tomes,tomes-1)
      p.tomes=stock
      assert.ok(trainSkill(p,3,key))
      assert.equal(p.tomes,stock-tomes)
      assert.deepEqual(h.skillLevels,{active:1,ultimate:1,passive:1,[key]:level+1})
    }
    assert.equal(trainingCost(h,key),null)
    assert.equal(trainSkill(p,3,key),false)
    assert.equal(trainSkill(p,3,'unknown'),false)
  }
  const old=seed(true)
  old.heroes[3].skillLevels={active:10,ultimate:10}
  assert.deepEqual(decodeSave(JSON.stringify(old)).heroes[3].skillLevels,{active:10,ultimate:10,passive:1})
})
test('Resonance spends matching fragments and caps at R5 without changing rarity',()=>{
  const p=seed(true),h=p.heroes[6],hp=derivedStats(definitions.brann,h).hp
  assert.equal(grantHero(p,'brann'),h)
  assert.equal(resonate(p,6),false)
  addFragments(p,h,9)
  const shards=p.shards
  assert.equal(addFragments(p,h),0)
  assert.equal(p.shards,shards+3)
  assert.equal(resonate(p,7),false)
  for(let i=1;i<=5;i++){
    assert.ok(resonate(p,6))
    assert.equal(h.resonanceRank,i)
    assert.equal(p.fragments.brann,[8,7,5,3,0][i-1])
  }
  assert.equal(resonate(p,6),false)
  assert.equal(h.ascensionRank,0)
  assert.equal(definitions[h.heroDefinitionId].originStar,1)
  close(derivedStats(definitions.brann,h).hp,hp*1.05)
})
test('Each class applies STR and INT to the expected derived stats',()=>{
  for(const h of Object.values(definitions)){
    const v=createInstance(h.id,0),before=derivedStats(h,v)
    for(const attribute of ['str','int']){
      const after=derivedStats({...h,baseAttributes:{...h.baseAttributes,[attribute]:h.baseAttributes[attribute]+2}},v)
      for(const k of ['physicalAtk','physicalDef','magicAtk','magicDef','maxMp','healingPower']){
        const affected=(attribute==='str')===k.startsWith('physical')
        close(after[k]-before[k],affected?h.statCoefficients[k]*2:0)
      }
      assert.equal(before.hp,after.hp)
    }
  }
})
test('Backline Hunter prioritizes healer, mage, archer and respects defensive counters',()=>{
  const p=seed(true)
  p.parties[0][0]=14
  const b=new Battle(p,stageFor(p,3)),a=b.allies[0]
  const [tank,mage,archer,healer]=b.foes
  assert.equal(a.name,'Nera')
  archer.role='Archer'
  Object.assign(mage,{role:'Mage'})
  healer.role='Healer'
  assert.equal(b.target(a),healer)
  healer.bodyguard=tank
  assert.equal(b.target(a),tank)
  healer.bodyguard=null
  healer.intercept=archer
  assert.equal(b.target(a),archer)
  healer.protectedUntil=4
  assert.equal(b.target(a),mage)
  mage.hp=0
  assert.equal(b.target(a),archer)
  tank.taunt=4
  assert.equal(b.target(a),tank)
  tank.taunt=0
  tank.bossLock=true
  assert.equal(b.target(a),tank)
  tank.bossLock=false
  b.use(a.id)
  assert.equal(b.shots[0].v,archer)
})
test('Gear, owner replacement and eight slots change stats without touching any visual reference',()=>{
  const p=seed(true),base=stats(p,6),before=JSON.stringify(definitions.brann.assetReferences)
  for(let i=0;i<9;i++){
    p.gear.push({owner:null,slot:i%8,rarity:2})
    equipItem(p,i,6)
  }
  assert.deepEqual(p.heroes[6].equipmentIds,[8,1,2,3,4,5,6,7])
  assert.equal(p.gear[0].owner,null)
  assert.ok(stats(p,6).atk>base.atk)
  equipItem(p,8,7)
  assert.equal(p.heroes[6].equipmentIds[0],null)
  assert.equal(p.heroes[7].equipmentIds[0],8)
  assert.equal(JSON.stringify(definitions.brann.assetReferences),before)
})
test('All definitions resolve local card, preview and chibi assets',()=>{
  for(const h of Object.values(definitions)){
    const {card,preview,profile,battle}=h.assetReferences
    if(h.skillReferences.ultimate.barrage)assert.ok(existsSync(join(__dirname,'..',battle.ultimate)))
    if(!h.original){
      for(const file of [card,preview,battle.motion,battle.actions])assert.ok(file.startsWith('assets/heroes/'+h.id+'/'))
      assert.equal(battle.column,0)
    }
    assert.equal(h.visualReferences.focus,'50% 50%')
    for(const path of [card,preview,profile,battle.motion,battle.actions])assert.ok(existsSync(join(__dirname,'..',path)),path)
    assert.ok(battle.column>=0&&battle.column<6)
  }
})
test('v1 migration preserves old levels, trained skills, equipment, Ren and formations',()=>{
  const legacy={...seed(true),version:1,clear:3,avatar:5,gear:[{slot:6,rarity:3,owner:2}],
    heroes:originalDefinitions.map(h=>({level:1,stars:h.originStar,skill:2}))}
  Object.assign(legacy.heroes[2],{level:50,stars:5,skill:9})
  legacy.heroes[0].stars=4
  const p=decodeSave(JSON.stringify(legacy))
  assert.equal(p.version,8)
  assert.equal(p.heroes[2].level,50)
  assert.equal(p.heroes[2].ascensionRank,4)
  assert.equal(p.heroes[0].ascensionRank,1)
  assert.equal(p.heroes[2].equipmentIds[6],0)
  assert.equal(p.heroes[2].skillLevels.active,9)
  assert.equal(p.heroes[5].heroDefinitionId,'original-ren')
  assert.deepEqual(p.parties,legacy.parties)
  assert.equal(Object.keys(p.heroes).length,25)
  assert.deepEqual(decodeSave(JSON.stringify(p)),p)
})
test('Account snapshots preserve fragments, ranks, equipment and stale-write protection',()=>{
  const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}
  const store=id=>accountStore(id,storage)
  const a=store('alice'),stale=store('alice'),p=a.read()
  stale.read()
  complete(p,stageFor(p,3))
  ascend(p,6)
  addFragments(p,p.heroes[6],2)
  resonate(p,6)
  const copy=grantHero(p,'brann')
  grantExperience(copy,130)
  copy.skillLevels.active=4
  equipItem(p,0,copy.instanceId)
  party(p)[4]=copy.instanceId
  assert.ok(a.write(p))
  assert.equal(stale.write(seed(true)),false)
  assert.deepEqual(store('alice').read(),p)
  assert.equal(store('bob').read().heroes[copy.instanceId],undefined)
})
test('New hero active skills use the configured effects and correct source stat',()=>{
  const p=seed(true)
  for(const id of Object.keys(p.heroes).map(Number)){
    p.parties[0]=[id,null,null,null,null]
    const b=new Battle(p,stageFor(p,2)),a=b.allies[0],active=a.skillReferences.active
    a.hp-=100
    if(active.melee){a.x=b.foes[0].x-80;a.y=b.foes[0].y}
    a.atk=999
    assert.ok(b.use(a.id))
    if(a.role==='Support')assert.equal(a.healed,Math.min(100,a.healingPower*active.factor))
    else{
      assert.equal(b.shots.length,active.hits*(a.name==='Selene'?3:1))
      close(b.shots[0].raw,a[active.scaling]*active.factor/active.hits)
    }
    if(a.name==='Brann')assert.ok(a.barrier>0)
    if(a.name==='Oren')assert.ok(a.hp>a.max-100)
    if(a.name==='Lio')assert.equal(b.shots[0].v.markedUntil,5)
  }
})

test('Every Tank pauses all gauge gains only during its own ultimate',()=>{
  for(const def of Object.values(definitions).filter(d=>d.class==='Tank')){
    const p=seed(),hero=grantHero(p,def.id)
    hero.skillLevels.ultimate=15
    const partner=grantHero(p,def.id==='mara'?'sella':'mara')
    p.parties[0]=[hero.instanceId,partner.instanceId,6,null,null]
    const b=new Battle(p,stageFor(p,10)),[h,other,warrior]=b.allies,boss=b.foes[0]
    h.energy=other.energy=100
    assert.ok(b.use(other.id,true))
    h.energy=0
    b.damage(boss,h,50,{})
    b.damage(boss,warrior,50,{})
    assert.equal(h.energy,6)
    assert.equal(warrior.energy,9)
    h.energy=100
    assert.ok(b.use(h.id,true))
    b.time=11.19
    Object.assign(h,{x:boss.x-50,y:boss.y,cast:{v:boss}})
    b.release(h)
    b.impact({u:boss,v:h,raw:60})
    assert.equal(h.blocked,1)
    b.damage(boss,h,50,{})
    assert.equal(h.energy,0,def.name)
    b.time=11.2
    b.damage(boss,h,50,{})
    assert.equal(h.energy,6,def.name)
  }
})

test('Roadblock grants 8% max HP while Gate Brace keeps 14%, including Vanguard scaling',()=>{
  for(const [key,percent] of [['garrick',8],['brann',14]]){
    const p=seed(),hero=grantHero(p,key)
    hero.level=6
    p.parties[0]=[hero.instanceId,6,null,null,null]
    const b=new Battle(p,stageFor(p,10)),tank=b.allies[0]
    assert.ok(tank.skillReferences.active.description.includes(percent+'% max HP'))
    assert.ok(b.use(tank.id))
    assert.equal(tank.barrier,Math.round(tank.max*percent/100*1.04))
  }
})

function lightBattle(key){
  const p=seed()
  p.parties[0]=[grantHero(p,key).instanceId,null,null,null,null]
  const b=new Battle(p,{...stageFor(p,1),ids:[1,1,1]})
  const [h]=b.allies
  h.x=450;h.y=400;h.crit=0;h.energy=100
  for(const [i,m] of b.foes.entries()){
    m.x=570+160*i;m.y=400;m.hp=m.max=5000
  }
  for(const u of [h,...b.foes]){u.next=Infinity;u.speed=0}
  return {b,h}
}
test('Gravitational Cleave sweeps the front, pulls toward the aim point and never moves a boss',()=>{
  for(const boss of [false,true]){
    const {b,h}=lightBattle('alsar'),[front,side,behind]=b.foes
    h.physicalAtk=100
    const mp=h.mp
    side.x=676;side.y=325;side.def=0;side.boss=boss
    behind.x=326
    b.focusOn(h,front)
    assert.ok(b.use(h.id))
    assert.equal(h.mp,mp-25)
    assert.equal(h.cd,5)
    b.step(.16)
    assert.equal(side.hp,5000)
    b.step(.06)
    assert.equal(side.hp,5000-336)
    assert.equal(front.gravity,1)
    assert.equal(side.gravity,1)
    assert.equal(behind.hp,5000)
    b.step(.35)
    assert.equal(side.x<676,!boss)
    assert.equal(side.y>325,!boss)
    assert.equal(side.stun,0)
  }
})
test('Crushing Weight builds only on successful hits and explodes once without feeding itself',()=>{
  const {b,h}=lightBattle('alsar'),[v,near,far]=b.foes
  h.physicalAtk=100
  near.x=v.x+125
  v.def=near.def=0
  v.evasion=100
  const hit=()=>b.impact({u:h,v,raw:100})
  hit()
  assert.ok(!v.gravity)
  v.evasion=0
  for(let i=1;i<=4;i++){
    const before=v.hp
    hit()
    assert.equal(before-v.hp,100+i*5)
    assert.equal(v.gravity,i)
  }
  b.damage({...h,instinct:'aegis'},v,100,{})
  assert.equal(v.hp,4450)
  hit()
  assert.equal(v.hp,4450-125-150)
  assert.equal(near.hp,4850)
  assert.ok(!near.gravity)
  assert.equal(far.hp,5000)
  assert.equal(v.gravity,0)
  assert.equal(b.events.filter(e=>e.kind==='collapse').length,1)
  assert.equal(h.total,450+125+300)
})
test('A lethal fifth Cleave stack still bursts at its victim, after every direct hit',()=>{
  const {b,h}=lightBattle('alsar'),[v,near]=b.foes
  v.hp=1;v.gravity=4
  near.x=v.x+128;near.gravity=4
  b.focusOn(h,v)
  assert.ok(b.use(h.id))
  b.step(.3)
  assert.equal(v.hp,0)
  assert.equal(near.gravity,0)
  assert.equal(b.events.filter(e=>e.kind==='collapse').length,2)
  assert.deepEqual(b.events.filter(e=>e.kind==='hit').map(e=>!!e.collapse),[false,false,true,true])
})
test('Event Horizon locks a point for one second, pulls distant enemies and cashes out stacks on impact',()=>{
  for(const falls of [false,true]){
    const {b,h}=lightBattle('alsar'),[v,far,boss]=b.foes
    h.physicalAtk=100
    v.boss=true;v.def=far.def=0
    far.x=1070;far.gravity=3;v.gravity=2
    boss.x=850;boss.boss=true;boss.gravity=1
    b.focusOn(h,far)
    assert.equal(b.use(h.id,true),false)
    assert.equal(h.energy,100)
    b.focusOn(h,v)
    assert.ok(b.use(h.id,true))
    assert.equal(h.energy,0)
    b.step(.3)
    assert.ok(far.x<1070&&far.x>570)
    if(falls)v.hp=0
    b.step(.68)
    assert.equal(far.hp,5000)
    b.step(.06)
    assert.equal(far.hp,5000-Math.round(750*1.15)-90)
    assert.equal(far.gravity,0)
    if(!falls){
      assert.equal(v.hp,5000-825-60)
      assert.equal(v.gravity,0)
    }
    assert.equal(boss.x,850)
    assert.equal(boss.hp,5000)
    assert.equal(boss.gravity,1)
  }
})
test('Event Horizon stops pulling and cannot hit after Alsar falls during windup',()=>{
  const {b,h}=lightBattle('alsar'),v=b.foes[2]
  b.foes[1].hp=0
  b.allies.push({...h,id:99,x:110,slot:1,instinct:'aegis'})
  assert.ok(b.use(h.id,true))
  b.step(.1)
  h.hp=0
  const x=v.x
  b.step(1.1)
  assert.equal(v.x,x)
  assert.equal(v.hp,5000)
  assert.equal(b.shots.length,0)
})
test('Elian fires instant single-target beams, refocuses and sends Heavenfall to every foe',()=>{
  const {b,h}=lightBattle('elian'),[front,middle,rear]=b.foes
  b.focusOn(h,rear)
  assert.ok(b.use(h.id))
  assert.equal(b.shots.length,1)
  assert.equal(b.shots[0].v,rear)
  assert.equal(b.shots[0].travel,false)
  b.step(.2)
  assert.ok(rear.hp<rear.max)
  assert.equal(front.hp+middle.hp,10000)
  assert.equal(rear.stun,0)
  const basic=v=>{
    const before=v.hp
    h.cast={v}
    b.release(h)
    const shot=b.shots.pop()
    assert.equal(shot.travel,false)
    b.impact(shot)
    return before-v.hp
  }
  const focused=basic(rear)
  assert.ok(focused>basic(front))
  assert.equal(b.events.filter(e=>e.kind==='beam').length,3)
  b.step(.6)
  assert.ok(b.use(h.id,true))
  assert.deepEqual(b.shots.map(s=>s.v),b.foes)
  b.step(.6)
  assert.ok(b.foes.every(v=>v.stun>b.time&&v.hp<v.max))
})
test('Dawnpiercer inherits the old 720-unit line and Celestial Onslaught hits one foe eight times before piercing',()=>{
  for(const ult of [false,true]){
    const {b,h}=lightBattle('savyra'),[front,middle,rear]=b.foes
    const ability=h.skillReferences[ult?'ultimate':'active']
    b.focusOn(h,rear)
    assert.equal(b.use(h.id,ult),false)
    assert.equal(h.energy,100)
    assert.equal(h.mp,60)
    b.focusOn(h,front)
    rear.escorts=[middle]
    middle.coverAt=0
    assert.ok(b.use(h.id,ult))
    b.step(ult?.73:.35)
    assert.equal(h.total,0)
    const damage=factor=>Math.round(h.physicalAtk*factor*100/(100+front.def*2))
    if(ult){
      assert.equal(ability.name,'Celestial Onslaught')
      assert.equal(b.shots.length,9)
      assert.equal(h.energy,0)
      for(let i=1;i<=8;i++){
        b.step(.15)
        assert.equal(front.max-front.hp,i*damage(.75))
        assert.equal(middle.hp+rear.hp,10000)
        assert.equal(b.use(h.id),false)
      }
      b.step(.42)
      assert.equal(b.events.filter(e=>e.barrage).length,1)
      assert.equal(middle.hp+rear.hp,10000)
    }
    b.step(.1)
    const burst=damage((ult?4:4.2)*1.12)
    assert.deepEqual(b.foes.map(m=>m.max-m.hp),[burst+(ult?8*damage(.75):0),burst,burst])
    assert.equal(b.shots.length,0)
    assert.equal(middle.coverAt,0)
    assert.equal(h.counter,0)
  }
})
test('Savyra locks a diagonal at cast and checks positions at impact even after the target dies',()=>{
  const {b,h}=lightBattle('savyra'),[front,side,behind]=b.foes
  front.x=h.x-72;front.y=h.y-96
  b.focusOn(h,front)
  assert.ok(b.use(h.id,true))
  front.hp=0
  side.x=h.x-180;side.y=h.y-240
  behind.x=h.x+90;behind.y=h.y+120
  b.step(2.46)
  const expected=Math.round(h.physicalAtk*4*100/(100+side.def*2))
  assert.equal(side.max-side.hp,expected)
  assert.equal(behind.hp,behind.max)
  assert.equal(h.total,expected)
})
test('A foe stepping out of the spear path can dodge the burst',()=>{
  const {b,h}=lightBattle('savyra'),[front,middle,rear]=b.foes
  assert.ok(b.use(h.id,true))
  middle.y+=91
  rear.y-=90
  b.step(2.46)
  assert.equal(middle.hp,middle.max)
  assert.ok(front.hp<front.max&&rear.hp<rear.max)
})
test('Celestial Onslaught rolls crit per strike, scales with training and stops on caster KO',()=>{
  const {b,h}=lightBattle('savyra')
  h.skillLevels.ultimate=2
  h.crit=50
  let rolls=0
  b.roll=()=>rolls++%2?99:0
  assert.ok(b.use(h.id,true))
  close(b.shots[0].raw,h.physicalAtk*.75*1.15)
  close(b.shots.at(-1).raw,h.physicalAtk*4*1.15)
  b.step(1.3)
  assert.deepEqual(b.events.filter(e=>e.thrust).map(e=>e.critical),[true,false,true,false])
  h.hp=0
  b.tick()
  assert.equal(b.shots.length,0)
})
test('A target falling during the barrage does not transfer leftover thrusts to the next foe',()=>{
  const {b,h}=lightBattle('savyra'),[first,second,third]=b.foes
  first.hp=1
  assert.ok(b.use(h.id,true))
  b.step(2.32)
  assert.equal(first.hp,0)
  assert.equal(h.total,1)
  b.step(.15)
  assert.ok(second.hp<second.max&&third.hp<third.max)
  assert.equal(b.events.filter(e=>e.finishingThrust).length,2)
})
test('Arthur gains a fresh barrier on every third basic or active hit',()=>{
  const {b,h}=lightBattle('arthur')
  const v=b.foes[0]
  assert.ok(b.use(h.id))
  assert.equal(b.shots.length,2)
  b.step(.4)
  assert.equal(h.sunHits,2)
  assert.ok(!h.barrier)
  const hit=()=>b.impact({u:h,v,raw:10})
  hit()
  const size=Math.round(h.max*.06*1.05)
  assert.equal(h.barrier,size)
  h.barrier--
  hit();hit();hit()
  assert.equal(h.barrier,size)
})
test('Solar Crown hits only enemies in the marked area at impact, even if the target dies',()=>{
  for(const falls of [false,true]){
    const {b,h}=lightBattle('arthur'),[front,near,far]=b.foes
    b.focusOn(h,far)
    assert.equal(b.use(h.id,true),false)
    assert.equal(h.energy,100)
    b.focusOn(h,front)
    assert.ok(b.use(h.id,true))
    assert.equal(b.shots[0].area.radius,175)
    b.step(.25)
    assert.equal(near.hp,near.max)
    if(falls){
      front.hp=0
      near.x=746
      far.x=570;far.y=505
    }else near.x=745
    b.step(.22)
    assert.equal(near.hp<near.max,!falls)
    assert.equal(far.hp<far.max,falls)
    assert.ok((falls?far:near).stun>b.time)
    assert.equal(h.sunHits,undefined)
  }
})
test('Mara intercepts attacks for three seconds while normal parry rules still apply',()=>{
  const p=seed(true)
  p.parties[0]=[7,0,null,null,null]
  const b=new Battle(p,stageFor(p)),[mara,ally]=b.allies
  ally.hp-=100
  const hp=ally.hp
  assert.ok(b.use(mara.id))
  const hit=()=>b.impact({u:b.foes[0],v:ally,raw:50})
  hit()
  assert.equal(mara.blocked,1)
  hit()
  assert.ok(mara.hp<mara.max)
  assert.equal(ally.hp,hp)
  b.time=3.1
  hit()
  assert.equal(ally.blocked,1)
})

test('v2 upgrade appends eight heroes once and merges a duplicate from ID 17',()=>{
  const old=seed(true)
  old.version=2
  for(const h of Object.values(old.heroes))if(h.instanceId>=17)delete old.heroes[h.instanceId]
  old.nextInstanceId=17
  const copy=old.heroes[17]=createInstance('brann',old.nextInstanceId++)
  old.practiceClaimed=true
  copy.level=8
  old.parties[2][1]=17
  old.gear=[{owner:null,slot:4,rarity:2}]
  equipItem(old,0,17)
  const updated=decodeSave(JSON.stringify(old))
  assert.equal(updated.version,8)
  assert.equal(updated.heroes[17],undefined)
  assert.equal(updated.heroes[6].level,8)
  assert.equal(updated.fragments.brann,1)
  assert.equal(updated.heroes[18].heroDefinitionId,'garrick')
  assert.equal(updated.nextInstanceId,26)
  assert.equal(updated.parties[2][1],6)
  assert.deepEqual(updated.gear,[{...old.gear[0],owner:6,role:'Tank',setId:'skyward'}])
  assert.deepEqual(decodeSave(JSON.stringify(updated)),updated)
})

test('Mercenary hits use their own defense, poison, targeting and elite effects',()=>{
  function scenario(name,floor=7){
    const p=seed(true),id=Object.values(p.heroes).find(h=>h.heroDefinitionId===name).instanceId
    p.parties[0]=[id,null,null,null,null]
    const b=new Battle(p,stageFor(p,floor)),h=b.allies[0],v=b.foes.find(m=>m.elite||m.grade==='miniboss')
    h.crit=0
    v.hp-=10
    return {b,h,v}
  }
  const {b,h,v}=scenario('veyra')
  b.impact({u:h,v,raw:100,skill:true})
  assert.equal(v.poison.ticks,3)
  const hp=v.hp
  for(const u of b.allies.concat(b.foes))u.next=10
  b.step(3.1)
  assert.equal(v.poison.ticks,0)
  assert.ok(v.hp<hp)
  const axe=scenario('marek')
  axe.b.impact({u:axe.h,v:axe.v,raw:100,skill:true})
  assert.equal(axe.v.exposedUntil,5)
  const hunt=scenario('tarek')
  hunt.b.impact({u:hunt.h,v:hunt.v,raw:100,skill:true})
  assert.equal(hunt.h.total,Math.round(13000*1.05/(100+2*hunt.v.def)))
  const crossbow=scenario('briska')
  crossbow.h.energy=100
  crossbow.b.use(crossbow.h.id,true)
  assert.equal(crossbow.b.shots.length,1)
  assert.equal(crossbow.b.shots[0].v,crossbow.v)
  const lich=scenario('tarek',5)
  lich.b.impact({u:lich.h,v:lich.v,raw:100,skill:true})
  assert.equal(lich.h.total,Math.round(13000*1.05/(100+2*lich.v.def)))
  lich.b.foes[0].hp=1
  lich.h.energy=100
  lich.b.use(lich.h.id,true)
  assert.equal(lich.b.shots[0].v,lich.v)
})

test('Every 1★ and 2★ ultimate hits its intended targets, including repeated strikes and defensive casts',()=>{
  const p=seed(true)
  const recruits=summonedDefinitions.filter(h=>h.originStar<=2)
  assert.equal(recruits.length,19)
  for(const def of recruits){
    const id=Object.values(p.heroes).find(h=>h.heroDefinitionId===def.id).instanceId
    p.parties[0]=[id,0,null,null,null]
    const b=new Battle(p,stageFor(p,7)),[hero,ally]=b.allies
    hero.x=b.foes[0].x-95;hero.y=b.foes[0].y
    hero.energy=100
    b.foes[2].markedUntil=5
    assert.ok(b.use(id,true),def.name)
    if(def.class==='Tank'){
      assert.equal(b.shots.length,0)
      assert.equal(hero.shield,7)
      assert.equal(ally.shield,['mara','tilda','sella'].includes(def.id)?7:0,def.name)
    }else{
      const targets=new Set(b.shots.map(s=>s.v))
      assert.equal(targets.size,def.id==='marek'?b.foes.length:1,def.name)
      if(def.id==='tarek')assert.ok(targets.has(b.foes[1]))
      if(def.id==='lio')assert.ok(targets.has(b.foes[2]))
      if(def.id==='pell')assert.equal(b.shots.length,3)
      if(def.id==='rovan')assert.equal(b.shots.length,4)
    }
  }
})
test('Hero Lodge only increases battle EXP, with a matching bonus on both Daily types',()=>{
  const p=seed()
  p.city[6]=4
  for(const dungeon of [0,1])complete(p,stageFor(p,1,dungeon))
  assert.equal(p.heroes[6].level,2)
  assert.equal(p.heroes[6].experience,44)
  complete(p,stageFor(p,1))
  assert.equal(p.heroes[7].experience,86)
})
