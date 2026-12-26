'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const code=['originals','roster','characters','tower','economy','model','combat'].map(name=>readFileSync(join(__dirname,'../src',name+'.js'),'utf8')).join('\n')
const {seed,party,poolFor,stageFor,Battle,complete,stats,definitions,originalDefinitions,summonedDefinitions,
  createInstance,grantHero,grantExperience,trainingCost,trainSkill,ascend,resonate,addFragments,planFusion,fuseFragments,dismantleFragment,progression,capFor,derivedStats,accountStore,decodeSave,equipItem}=new Function(code+
  '\nreturn {seed,party,poolFor,stageFor,Battle,complete,stats,definitions,originalDefinitions,summonedDefinitions,createInstance,grantHero,grantExperience,trainingCost,trainSkill,ascend,resonate,addFragments,planFusion,fuseFragments,dismantleFragment,progression,capFor,derivedStats,accountStore,decodeSave,equipItem}')()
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
test('Six originals, twelve Common Folk, eleven Mercenaries, three additional Veterans, nine Elites and one Divine',()=>{
  assert.deepEqual(originalDefinitions.map(h=>[h.name,h.originStar]),
    [['Alden',3],['Lyra',3],['Kael',3],['Selene',3],['Aria',3],['Ren',3]])
  assert.equal(Object.keys(definitions).length,42)
  assert.deepEqual(summonedDefinitions.filter(h=>h.originStar===4).map(h=>[h.name,h.class,h.element]),
    [['Lumien','Mage','Light'],['Arthur','Warrior','Light'],['Savyn','Warrior','Light'],['Alsar','Warrior','Gravity'],['Nerissa','Support','Water'],['Gideon','Tank','Light'],['Cassian','Mage','Lightning'],['Khun Phaen','Assassin','Spirit'],['Kim Yu-Shin','Archer','Fire']])
  const common=summonedDefinitions.filter(h=>h.originStar===1)
  const mercenaries=summonedDefinitions.filter(h=>h.originStar===2)
  assert.deepEqual(mercenaries.map(h=>h.name),'Garrick Sella Rovan Marek Silas Veyra Briska Tarek Scarlett Boran Zarek'.split(' '))
  assert.deepEqual(mercenaries.map(h=>h.class),['Tank','Tank','Warrior','Warrior','Assassin','Assassin','Archer','Archer','Archer','Tank','Support'])
  assert.deepEqual(common.map(h=>h.name),'Brann Mara Oren Tilda Dain Kessa Pell Yara Nera Lio Fenna Finn'.split(' '))
  assert.deepEqual(common.map(h=>h.class),Array(4).fill('Tank').concat(Array(4).fill('Warrior'),'Assassin','Archer','Archer','Assassin'))
  assert.ok(summonedDefinitions.every(h=>h.originWorld&&h.appearanceDescription&&h.gameplay&&h.personality))
  assert.deepEqual(Object.values(definitions).filter(h=>['Mage','Support'].includes(h.class)&&h.originStar<3).map(h=>h.id),['zarek'])
})
test('Star premiums scale core stats once and growth stays linear before Ascension',()=>{
  // Dain and Rovan both have +2 STR from their passive.
  for(const [key,hp,atk,def,bonus,growth,passive] of [
    ['dain',475,31,12,1,.082,2],['rovan',485,32,13,1.15,.087,2],
    ['original-alden',490,32,13,1.32,.092,0],['original-selene',298,41,6,1.32,.092,0],
    ['elian',310,42,7,1.52,.097,0],['arthur',500,34,14,1.52,.097,0],['savyra',440,38,11,1.52,.097,0],['alsar',470,36,12,1.52,.097,0],
    ['nerissa',345,24,10,1.52,.097,0],['gideon',710,24,22,1.52,.097,0],['cassian',410,38,11,1.52,.097,0],['guanyu',500,36,14,1.75,.102,0],
    ['khunphaen',375,36,10,1.52,.097,0],['kimyushin',350,35,9,1.52,.097,0]
  ]){
    const d=definitions[key],h=createInstance(key,0)
    for(const [level,ascensionRank] of [[1,0],[20,0],[45,5]]){
      const s=derivedStats(d,{...h,level,ascensionRank})
      const factor=bonus*(1+(level-1)*growth*(1+.04*ascensionRank))
      close(s.hp,hp*factor)
      close(s.physicalDef,def*factor+passive*.5)
      close(s.magicDef,(def+6)*factor)
      close(['Mage','Support'].includes(d.class)?s.magicAtk:s.physicalAtk,atk*factor+passive)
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
      const tiers=groups[role]??=[[],[],[],[],[]]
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
  addFragments(p,h,7)
  const shards=p.shards
  assert.equal(addFragments(p,h),1)
  assert.equal(p.fragments.brann,8)
  assert.ok(dismantleFragment(p,6))
  assert.equal(p.shards,shards+3)
  assert.equal(resonate(p,7),false)
  for(let i=1;i<=5;i++){
    assert.ok(resonate(p,6))
    assert.equal(h.resonanceRank,i)
    close(derivedStats(definitions.brann,h).hp,hp*(1+.015*i))
    assert.equal(p.fragments.brann,[6,5,4,2,0][i-1])
  }
  assert.equal(resonate(p,6),false)
  assert.equal(h.ascensionRank,0)
  assert.equal(definitions[h.heroDefinitionId].originStar,1)
  close(derivedStats(definitions.brann,h).hp,hp*1.075)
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
    if(h.skillReferences.ultimate.barrage||h.skillReferences.ultimate.avatar||h.skillReferences.ultimate.storm||h.skillReferences.ultimate.execution)assert.ok(existsSync(join(__dirname,'..',battle.ultimate)))
    const folder='assets/heroes/'+h.id+'/'
    assert.equal(battle.motion,folder+'motion.webp')
    assert.equal(battle.actions,folder+'actions.webp')
    assert.equal(battle.column,0)
    if(!h.original)for(const file of [card,preview])assert.ok(file.startsWith(folder))
    assert.equal(h.visualReferences.focus,'50% 50%')
    for(const path of [card,preview,profile,battle.motion,battle.actions])assert.ok(existsSync(join(__dirname,'..',path)),path)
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
    if(active.melee){
      const target=b.target(a)
      a.x=target.x-80;a.y=target.y
    }
    a.atk=999
    if(active.blessing){
      const mp=a.mp
      assert.equal(b.use(a.id),false)
      assert.equal(a.mp,mp)
      continue
    }
    assert.ok(b.use(a.id))
    if(active.aegis){
      assert.equal(b.shots.length,0)
      assert.equal(a.aegisHp,Math.round(a.max*.1))
    }else if(active.scaling==='healingPower')assert.equal(a.healed,Math.min(100,a.healingPower*active.factor))
    else{
      assert.equal(b.shots.length,active.hits*(a.name==='Selene'?3:1))
      close(b.shots[0].raw,a[active.scaling]*active.factor/active.hits)
    }
    if(a.name==='Brann')assert.ok(a.barrier>0)
    if(a.name==='Oren')assert.ok(a.hp>a.max-100)
    if(a.name==='Lio')assert.equal(b.shots[0].v.markedUntil,5)
  }
})

test('Each shield Tank pauses all gauge gains only during its own ultimate',()=>{
  for(const def of Object.values(definitions).filter(d=>d.class==='Tank'&&d.skillReferences.ultimate.scaling==='shieldStrength')){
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

function sirenBattle(){
  const p=seed()
  p.autoBattle=false
  p.parties[0]=[grantHero(p,'nerissa').instanceId,6,7,null,null]
  const b=new Battle(p,{...stageFor(p,1),ids:[0,4,17,5]})
  const [h,a,c]=b.allies
  for(const [i,v] of b.foes.entries()){
    v.x=[450,630,840,1030][i]
    v.y=[305,510,305,510][i]
  }
  for(const [i,u] of b.allies.entries()){u.x=150;u.y=310+90*i}
  for(const u of [...b.allies,...b.foes]){u.next=Infinity;u.speed=0;u.crit=0}
  h.energy=120
  return {b,h,a,c}
}

test('Siren picks another living ally by DPS, buffs damage and basic speed without stacking',()=>{
  const {b,h,a,c}=sirenBattle()
  c.passive=0 // Isolate the blessing from Fenna's opening bonus.
  a.atk=90;a.attackSpeed=1
  c.atk=60;c.attackSpeed=2
  h.total=1000
  const mp=h.mp
  h.energy=0
  b.autoCast()
  assert.equal(h.mp,mp-35)
  assert.equal(h.cd,10)
  assert.equal(c.sirenUntil,6)
  assert.equal(a.sirenUntil,undefined)
  assert.equal(h.sirenUntil,undefined)
  c.next=10
  b.step(1.001)
  close(c.next,9.9)
  const v=b.foes[0]
  v.def=v.physicalDef=v.magicDef=0
  b.damage(c,v,100,{})
  assert.equal(c.total,115)
  a.total=200
  h.cd=0;h.mp=100
  assert.ok(b.use(h.id))
  assert.equal(a.sirenDamage,.15)
  b.step(1)
  h.cd=0
  assert.ok(b.use(h.id))
  assert.equal(a.sirenDamage,.15)
  close(a.sirenUntil,8)
  b.step(6.1)
  b.damage(a,v,100,{})
  assert.equal(a.total,300)
})

test('Hymn stops at 75% of the arena and pushes both boss grades at or inside the boundary',()=>{
  const {b,h}=sirenBattle()
  b.foes[3].x=900
  const hp=b.foes.map(v=>v.hp)
  assert.ok(b.use(h.id,true))
  b.step(1.8)
  assert.deepEqual(b.foes.map(v=>v.x),[450,630,840,900])
  b.step(.2)
  assert.ok(b.foes[0].x>450)
  assert.equal(b.foes[1].x,630)
  b.step(1)
  assert.deepEqual(b.foes.map(v=>v.x),[670,740,895,955])
  assert.deepEqual(b.foes.map(v=>v.hp),hp)
  assert.equal(h.total,0)
  assert.equal(h.energy,0)
})

test('Hymn leaves foes beyond 75% untouched and converts excess healing into an expiring shield',()=>{
  const {b,h,a,c}=sirenBattle()
  b.foes[3].x=901
  h.healingPower=20
  a.hp=a.max-50
  c.hp=0
  assert.ok(b.use(h.id,true))
  b.step(2.48)
  assert.equal(h.healed,0)
  b.step(.04)
  assert.equal(a.hp,a.max)
  assert.equal(h.healed,50)
  assert.equal(a.tideShield,15)
  assert.equal(c.hp,0)
  b.damage(b.foes[0],a,10,{})
  assert.equal(a.hp,a.max)
  assert.ok(a.tideShield<15)
  b.step(4.1)
  assert.equal(b.foes[3].x,901)
  assert.equal(h.tideShield,Math.floor(h.max*.1))
  b.step(5)
  b.damage(b.foes[0],a,10,{})
  assert.ok(a.hp<a.max)
})

test('Hymn scales the initial heal and four recovery ticks once each, without granting Daybreak',()=>{
  const {b,h,a}=sirenBattle()
  h.healingPower=20;h.skillLevels.ultimate=2
  a.max=1000;a.hp=100
  assert.ok(b.use(h.id,true))
  b.step(2.51)
  assert.equal(a.hp,210)
  for(let i=1;i<=4;i++){
    b.step(1)
    assert.equal(a.hp,210+33*i)
  }
  assert.equal(a.buff,0)
  b.step(1)
  assert.equal(a.hp,342)
  assert.equal(h.healed,242)
})

test('Resonance grants free skill levels at R1, R3 and R4 without changing saved training',()=>{
  const p=seed(),v=grantHero(p,'brann'),id=v.instanceId
  p.parties[0]=[id,null,null,null,null]
  v.skillLevels={active:15,ultimate:15,passive:15}
  addFragments(p,v,7)
  for(let rank=0;rank<=5;rank++){
    if(rank)assert.ok(resonate(p,id))
    const [h]=new Battle(p,stageFor(p,1)).allies
    assert.deepEqual(h.skillLevels,{passive:rank>=1?16:15,active:rank>=3?16:15,ultimate:rank>=4?16:15})
    assert.equal(trainingCost(v,'active'),null)
  }
  assert.deepEqual(decodeSave(JSON.stringify(p)).heroes[id].skillLevels,{active:15,ultimate:15,passive:15})
})
test('R5 changes only the intended skill for each Elite or Divine hero',()=>{
  for(const def of Object.values(definitions)){
    const p=seed(),v=grantHero(p,def.id)
    p.parties[0]=[v.instanceId,null,null,null,null]
    const kit=rank=>{
      v.resonanceRank=rank
      return new Battle(p,stageFor(p,1)).allies[0].skillReferences
    }
    const base=kit(4),max=kit(5)
    assert.equal(base,def.skillReferences)
    if(def.originStar<4)assert.equal(max,base)
    else if(def.id==='guanyu')assert.equal(max.ultimate.awakeningSeconds,11)
    else if(def.id==='khunphaen')assert.equal(max.active.phantom.echo,.55)
    else if(def.id==='kimyushin')assert.equal(max.ultimate.phoenix.retain,1)
    else if(def.id==='gideon')assert.equal(max.active.shieldTime,5.5)
    else if(def.id==='nerissa')assert.equal(max.active.durationBuff,6.5)
    else close(max.active.factor,base.active.factor*1.04)
  }
})
test('R5 Guan Yu extends only the Awakening from Ultimate',()=>{
  const {b,h}=lightBattle('guanyu',null,5)
  b.awakenDragon(h)
  close(h.awakenedUntil-b.time,10)
  h.energy=h.energyCost
  assert.ok(b.use(h.id,true))
  b.step(3.02)
  close(h.awakenedUntil-b.time,11)
})
function lightBattle(key,ally,rank=0){
  const p=seed()
  p.autoBattle=false
  p.parties[0]=[grantHero(p,key).instanceId,ally?grantHero(p,ally).instanceId:null,null,null,null]
  p.heroes[p.parties[0][0]].resonanceRank=rank
  const b=new Battle(p,{...stageFor(p,1),ids:[1,1,1]})
  const [h]=b.allies
  h.x=450;h.y=400;h.crit=0;h.energy=100
  for(const [i,m] of b.foes.entries()){
    m.x=570+160*i;m.y=400;m.hp=m.max=5000
  }
  for(const u of [...b.allies,...b.foes]){u.next=Infinity;u.speed=0}
  return {b,h}
}
test('Kim Yu-Shin earns feathers on direct basic hits only and rolls separate crits without extra Energy',()=>{
  const {b,h}=lightBattle('kimyushin'),[a,c]=b.foes
  a.def=c.def=0
  h.energy=0
  const hit=v=>b.impact({u:h,v,raw:100})
  a.evasion=100;hit(a);a.evasion=0
  hit(a);hit(c);hit(a)
  assert.deepEqual([h.total,h.feathers,h.featherHits],[300,1,3])
  hit(c)
  assert.equal(h.total,430)
  for(let i=0;i<9;i++)hit(a)
  assert.equal(h.feathers,3)
  const before=h.total,rolls=[99,0,99,99]
  h.crit=50;b.roll=()=>rolls.shift()
  hit(c)
  assert.equal(h.total-before,100+48+30+30)
  assert.equal(h.energy,0)
  assert.equal(h.featherHits,14)
})
test('Kim Yu-Shin prioritizes bosses and honors manual orders. His mark only boosts feather hits for 5s',()=>{
  const {b,h}=lightBattle('kimyushin'),[a,c,d]=b.foes
  a.elite=true;c.grade='miniboss';d.boss=true
  d.hp=1000;d.def=0
  assert.ok(b.use(h.id))
  assert.equal(h.target,d)
  assert.equal(h.mp,30)
  assert.equal(h.feathers,1)
  b.step(.81)
  assert.equal(h.commandTarget,d)
  assert.equal(b.target(h),d)
  const before=h.total
  b.impact({u:h,v:d,raw:100})
  assert.equal(h.total-before,138)
  b.time=h.commandUntil
  b.impact({u:h,v:d,raw:100})
  assert.equal(h.total-before,268)
  b.focusOn(h,a)
  assert.ok(b.use(h.id,true))
  assert.equal(h.target,a)
})
test('Kim Yu-Shin Auto ranks minibosses above elites and scales Commanding Arrow without exceeding three feathers',()=>{
  for(const [level,damage] of [[1,350],[5,490],[15,840]]){
    const {b,h}=lightBattle('kimyushin'),[a,c,d]=b.foes
    h.physicalAtk=100;h.energy=0;h.skillLevels.active=level;h.feathers=3
    a.elite=true;c.grade='miniboss';c.def=0;c.hp=3000;d.elite=true
    b.auto=true
    b.step(1.65)
    assert.equal(h.commandTarget,c)
    assert.equal(h.total,damage)
    assert.equal(h.feathers,3)
  }
})
test('Kim Yu-Shin lands six feather hits and one Phoenix, with scaled splash only on the finisher',()=>{
  for(const level of [1,5,15])for(const n of [0,3]){
    const {b,h}=lightBattle('kimyushin'),[a,c,d]=b.foes
    h.feathers=n;h.physicalAtk=100;h.skillLevels.ultimate=level
    a.def=c.def=d.def=0;c.x=a.x+110
    assert.ok(b.use(h.id,true))
    assert.equal(h.feathers,0)
    assert.equal(h.castFeathers,n)
    assert.equal(h.energy,0)
    const scale=1+(level-1)/10
    b.step(.89)
    assert.equal(h.total,0)
    b.step(1.24)
    assert.equal(h.total,600*scale)
    assert.equal(c.hp,5000)
    b.step(.05)
    assert.equal(5000-a.hp,(1100+150*n)*scale)
    assert.equal(5000-c.hp,(200+60*n)*scale)
    assert.equal(d.hp,5000)
    assert.equal(h.featherHits,0)
  }
})
test('Kim Yu-Shin R5 keeps one existing feather, retargets on kill and stops when defeated',()=>{
  const {b,h}=lightBattle('kimyushin',null,5),[a,c]=b.foes
  a.hp=1;h.order=a;h.feathers=3
  assert.ok(b.use(h.id,true))
  assert.equal(h.feathers,1)
  b.step(1.1)
  assert.equal(a.hp,0)
  assert.equal(h.target,c)
  const before=h.total
  h.hp=0
  b.resolveShots(3)
  assert.equal(h.total,before)
  const empty=lightBattle('kimyushin',null,5)
  assert.ok(empty.b.use(empty.h.id,true))
  assert.equal(empty.h.feathers,0)
})
test('Khun Phaen counts direct basic hits across targets, never dodges, skills or echoes',()=>{
  const {b,h}=lightBattle('khunphaen'),[a,c]=b.foes
  a.def=c.def=0
  a.evasion=100
  const hit=v=>b.impact({u:h,v,raw:100})
  hit(a)
  a.evasion=0
  b.impact({u:h,v:a,raw:100,skill:true})
  assert.equal(h.orbHits||0,0)
  hit(a);hit(a);hit(c);hit(c)
  assert.equal(h.total,580)
  assert.equal(h.orbHits,4)
  hit(c)
  assert.equal(h.total,930)
  assert.equal(b.events.filter(e=>e.kind==='spiritOrb').length,1)
  assert.equal(h.orbHits,5)
})
test('Khun Phaen blinks behind the selected foe, evades for 3s and shadows basic hits for 4s',()=>{
  const {b,h}=lightBattle('khunphaen'),target=b.foes[1]
  h.order=target
  target.def=0
  const mp=h.mp
  assert.ok(b.use(h.id))
  assert.equal(h.mp,mp-30)
  assert.equal(h.cd,5)
  assert.equal(h.face,-1)
  assert.ok(h.x>target.x)
  b.step(.25)
  assert.equal(h.total,Math.round(h.physicalAtk*3.5))
  const total=h.total
  b.roll=()=>20
  const hp=h.hp
  b.impact({u:target,v:h,raw:100})
  assert.equal(h.hp,hp)
  b.step(3)
  b.impact({u:target,v:h,raw:100})
  assert.ok(h.hp<hp)
  b.impact({u:h,v:target,raw:100})
  assert.equal(h.total,total+150)
  b.step(1)
  b.impact({u:h,v:target,raw:100})
  assert.equal(h.total,total+250)
  assert.equal(h.orbHits,2)
})
test('Khun Phaen on Auto closes a long gap at the arena edge and resumes basic attacks',()=>{
  const {b,h}=lightBattle('khunphaen')
  const target=b.foes[2]
  target.x=1100
  target.role='Support'
  h.energy=0
  h.next=.1
  b.auto=true
  b.autoCast()
  assert.equal(h.target,target)
  assert.ok(h.x<target.x&&h.x>=target.x-h.reach)
  b.step(1)
  assert.ok(h.orbHits>0)
  assert.ok(h.total>0)
})
test('Khun Phaen executes once at range, scaling with missing HP and ignoring 35% of DEF',()=>{
  const {b,h}=lightBattle('khunphaen'),target=b.foes[2]
  target.hp=target.max/2
  target.physicalDef=100
  assert.ok(b.use(h.id,true))
  assert.equal(b.shots[0].v,target)
  b.step(.59)
  assert.equal(h.total,0)
  b.step(.1)
  assert.equal(h.total,Math.round(h.physicalAtk*12*1.20*50/(50+65)))
  assert.equal(h.energy,0)
  assert.equal(b.events.filter(e=>e.kind==='hit').length,1)
})
test('Khun Phaen refunds half the energy only for his own lethal Soul Execution',()=>{
  for(const stolen of [false,true]){
    const {b,h}=lightBattle('khunphaen'),target=b.foes[0]
    target.hp=1
    b.auto=true
    b.autoCast()
    assert.equal(b.ultimates,1)
    if(stolen)target.hp=0
    b.step(.7)
    assert.equal(h.energy,stolen?0:50)
    assert.equal(b.kills,stolen?0:1)
  }
})
test('Guan Yu on Auto uses both skills and still fights after the cut-in',()=>{
  const {b,h}=lightBattle('guanyu')
  b.auto=true;h.energy=h.energyCost;h.next=.1
  b.step(1)
  assert.equal(b.events.find(e=>e.wrath)?.compact,true)
  b.step(9)
  assert.ok(h.awakenedUntil>b.time)
  assert.ok(h.turn>=2&&h.cd>5&&h.total>0)
  assert.ok(!b.result)
})
test('Divine fragments are locked by default and give valid EXP in both fusion directions',()=>{
  const p=seed(),id=grantHero(p,'guanyu').instanceId
  p.fragments={guanyu:2,dain:2}
  assert.equal(planFusion(p,6,{guanyu:1}),null)
  assert.equal(planFusion(p,id,{dain:1}).exp,4)
  p.fusionLocks={guanyu:false}
  assert.ok(fuseFragments(p,6,{guanyu:1}))
  assert.ok(p.heroes[6].level>=2)
  const saved=decodeSave(JSON.stringify(p))
  assert.equal(saved.fragments.guanyu,1)
  assert.ok(resonate(saved,id))
  assert.equal(saved.heroes[id].resonanceRank,1)
  saved.heroes[id].ascensionRank=5
  assert.equal(capFor(saved.heroes[id]),65)
  const {battle,summonDragon}=definitions.guanyu.assetReferences
  assert.equal(battle.qinglong,undefined)
  for(const file of [battle.ultimate,summonDragon])assert.ok(existsSync(join(__dirname,'..',file)))
})
test('Guan Yu cleaves once per swing, builds Spirit once per group and echoes only after awakening',()=>{
  const {b,h}=lightBattle('guanyu'),[a,side,far]=b.foes
  assert.equal(h.originStar,5)
  assert.equal(h.basicName,'Crescent Slash')
  for(const foe of b.foes)foe.physicalDef=0
  side.x=a.x+105
  h.atk=h.physicalAtk=100
  function swing(){
    h.cast={v:a,name:h.basicName}
    b.release(h)
    b.step(.04)
  }
  swing()
  assert.deepEqual([a.max-a.hp,side.max-side.hp,far.max-far.hp,h.spirit],[100,60,0,1])
  swing()
  const before=a.hp
  swing()
  assert.equal(before-a.hp,159)
  assert.equal(h.spirit,3)
  b.impact(b.makeStrike(a,h,1))
  assert.equal(h.spirit,0)
  assert.equal(h.awakenedUntil,b.time+10)
  swing()
  assert.ok(b.events.some(e=>e.kind==='jadeEcho'&&e.target===a))
  const hp=a.hp
  b.step(.21)
  assert.equal(hp-a.hp,78)
  assert.equal(h.spirit,0)
  b.step(10)
  assert.ok(h.awakenedUntil<=b.time)
})
test('Dragon Fang strikes once at the locked tip, awards two Spirit and respects stronger DEF breaks',()=>{
  const {b,h}=lightBattle('guanyu'),[a,side,out]=b.foes
  h.physicalAtk=100
  h.order=a
  side.exposedUntil=5
  for(const foe of b.foes)foe.physicalDef=50
  assert.ok(b.use(h.id))
  b.step(.4)
  assert.equal(a.hp,a.max)
  // Move into the radius during the wind-up. A foe still in line but beyond it is safe.
  side.x=a.x+90
  out.x=a.x+205
  b.step(.04)
  assert.equal(h.spirit,2)
  assert.deepEqual([a.max-a.hp,side.max-side.hp,out.max-out.hp],[306,324,0])
  assert.ok(a.fangUntil>b.time)
  assert.ok(!out.fangUntil)
  b.step(6)
  b.awakenDragon(h)
  assert.ok(b.use(h.id))
  const hp=a.hp
  b.step(1)
  assert.equal(hp-a.hp,542)
  assert.equal(out.hp,out.max)
  assert.equal(h.spirit,0)
})
test('Dragon Fang scales once per level and can miss if the target leaves the circle',()=>{
  const {b,h}=lightBattle('guanyu'),[a]=b.foes
  h.physicalAtk=100
  h.skillLevels.active=2
  assert.ok(b.use(h.id))
  assert.equal(b.shots[0].fangArea.radius,105)
  assert.equal(Math.round(b.shots[0].raw),605)
  a.y+=130
  b.step(1)
  assert.equal(a.hp,a.max)
  assert.equal(h.spirit,0)
})
test('Guardian of Honor cancels one lethal hit after shields, cannot save its owner and expires',()=>{
  const {b,h}=lightBattle('guanyu','dain'),ally=b.allies[1],foe=b.foes[0]
  ally.physicalDef=foe.crit=0
  ally.hp=20
  ally.aegisUntil=1;ally.aegisHp=30
  b.damage(foe,ally,30,{})
  assert.equal(h.honorUsed,false)
  b.damage(foe,ally,500,{})
  assert.equal(ally.hp,20)
  assert.equal(ally.honorShield,Math.round(h.max*.2))
  assert.ok(h.awakenedUntil>9)
  b.damage(foe,ally,15,{})
  assert.equal(ally.hp,20)
  b.step(4.1)
  b.damage(foe,ally,20,{})
  assert.equal(ally.hp,0)
  const solo=lightBattle('guanyu')
  solo.b.damage(solo.b.foes[0],solo.h,100000,{})
  assert.equal(solo.h.hp,0)
})
test('Wrath costs 100, protects the caster, ignores 30% DEF, sweeps all and respects boss stun immunity',()=>{
  const {b,h}=lightBattle('guanyu'),[a,boss,last]=b.foes
  h.order=a;h.physicalAtk=100
  for(const m of b.foes)m.physicalDef=50
  boss.boss=true;boss.wardUsed=true;boss.stagger=100
  h.energy=99
  assert.equal(b.use(h.id,true),false)
  h.energy=100
  assert.ok(b.use(h.id,true))
  b.impact(b.makeStrike(a,h,500,{stun:2}))
  b.damage(a,h,10000,{dot:true})
  assert.deepEqual([h.hp,h.stun,h.energy],[h.max,0,0])
  b.step(1.51)
  assert.equal(a.hp,a.max)
  b.step(.06)
  assert.deepEqual([a.max-a.hp,boss.max-boss.hp],[235,0])
  b.step(.65)
  assert.equal(last.hp,last.max)
  b.step(.06)
  assert.deepEqual([a.max-a.hp,boss.max-boss.hp,last.max-last.hp],[706,471,471])
  assert.equal(boss.stun,0)
  assert.ok(last.stun>b.time)
  b.step(.7)
  assert.ok(h.wrathUntil>b.time)
  b.step(.05)
  assert.ok(h.awakenedUntil>b.time+9.9)
  assert.equal(h.wrathUntil,0)
})
test('Pippa throws a single corrosive flask on Auto even with a healthy team',()=>{
  const {b,h}=lightBattle('pippa')
  assert.equal(h.originStar,3)
  assert.ok(poolFor(seed(),3).some(hero=>hero.id==='pippa'))
  assert.ok(h.ranged)
  h.energy=0
  b.autoCast()
  assert.equal(b.shots.length,1)
  const [shot]=b.shots
  assert.ok(shot.travel)
  assert.ok(!shot.v.exposedUntil)
  b.step(.9)
  assert.deepEqual(b.foes.filter(v=>v.exposedUntil>5),[shot.v])
})
test('Cocktail heals and grants 5% basic attack speed on release without a damage buff',()=>{
  const {b,h}=lightBattle('pippa','arthur')
  const ally=b.allies[1]
  h.healingPower=10
  for(const a of b.allies)a.hp-=100
  assert.ok(b.use(h.id,true))
  b.step(.95)
  assert.equal(h.healed,0)
  assert.ok(!ally.hasteUntil)
  b.step(.1)
  assert.equal(h.healed,140)
  for(const a of b.allies){
    assert.equal(a.hp,a.max-30)
    assert.equal(a.hasteBonus,.05)
    assert.ok(Math.abs(a.hasteUntil-5)<.04)
    assert.ok(!a.buff)
  }
  b.step(4.1)
  assert.ok(ally.hasteUntil<b.time)
  assert.equal(h.healed,140)
})
test('Cassian is a melee Mage. Chain Lightning resolves A-A-A, A-B-A or A-B-C at impact',()=>{
  for(const [count,path] of [[1,[0,0,0]],[2,[0,1,0]],[3,[0,1,2]]]){
    for(const [level,scale] of [[1,1],[5,1.4],[15,2.4]]){
      const {b,h}=lightBattle('cassian')
      b.foes.length=count
      assert.equal(h.ranged,false)
      assert.equal(h.role,'Mage')
      h.magicAtk=100;h.skillLevels.active=level
      for(const v of b.foes){v.magicDef=0;v.physicalDef=999}
      h.x=90
      assert.equal(b.use(h.id),false)
      assert.equal(b.use(h.id,true),false)
      h.x=450
      assert.ok(b.use(h.id))
      assert.equal(h.cd,7)
      assert.equal(h.mp,25)
      b.step(.62)
      const hits=b.events.filter(e=>e.kind==='hit')
      assert.deepEqual(hits.map(e=>b.foes.indexOf(e.unit)),path)
      for(const e of hits)assert.equal(e.n,Math.round(170*scale))
      assert.ok(b.foes.every(v=>!v.shock&&!v.stun))
      assert.equal(b.events.filter(e=>e.repeat).length,count===1?2:0)
    }
  }
})
test('Chain Lightning follows focus and redirects after a kill',()=>{
  const {b,h}=lightBattle('cassian'),[a,boss,c]=b.foes
  boss.x=570;boss.hp=1;a.x=690;c.hp=0
  b.focusOn(h,boss)
  assert.ok(b.use(h.id))
  b.step(.7)
  assert.equal(boss.hp,0)
  assert.deepEqual(b.events.filter(e=>e.kind==='hit').map(e=>e.unit.slot),[1,0,0])
})
test('Cassian starts with half energy and Guan Yu needs 100',()=>{
  const p=seed()
  p.parties[0]=[grantHero(p,'cassian').instanceId,grantHero(p,'guanyu').instanceId,null,null,null,null]
  const b=new Battle(p,stageFor(p,60))
  assert.deepEqual(b.allies.map(h=>[h.energy,h.energyCost]),[[50,100],[0,100]])
})
test('Static Charge discharges only after three basic hits per foe, including the original target',()=>{
  const {b,h}=lightBattle('cassian'),[a,near,far]=b.foes
  h.magicAtk=h.atk=100
  near.x=a.x+125
  for(const v of b.foes)v.magicDef=0
  for(const v of [a,near,a,a])b.impact(b.makeStrike(h,v,1))
  assert.equal(a.shock,0)
  assert.equal(near.shock,1)
  assert.deepEqual(b.foes.map(v=>v.max-v.hp),[450,250,0])
  assert.equal(b.events.filter(e=>e.kind==='discharge').length,1)
})
test('Judgement samples radius each pulse, ends with a non-boss stun and scales once per hit',()=>{
  for(const [level,scale] of [[1,1],[5,1.4],[15,2.4]]){
    const {b,h}=lightBattle('cassian'),[front,boss,late]=b.foes
    h.magicAtk=100;h.skillLevels.ultimate=level
    boss.boss=boss.wardUsed=true
    for(const v of b.foes)v.magicDef=0
    assert.ok(b.use(h.id,true))
    assert.equal(h.energy,0)
    b.step(1.19)
    assert.equal(h.total,0)
    b.step(1.91)
    const damage=8*Math.round(100*scale)
    assert.deepEqual(b.foes.map(v=>v.max-v.hp),[damage,damage,0])
    assert.equal(front.stun,0)
    late.x=h.x-230
    b.step(.25)
    const final=Math.round(400*scale)
    assert.deepEqual(b.foes.map(v=>v.max-v.hp),[damage+final,damage+final,final])
    assert.ok(front.stun>b.time&&late.stun>b.time)
    assert.equal(boss.stun,0)
    assert.equal(b.use(h.id),false)
    b.step(.7)
    assert.ok(b.use(h.id))
  }
})
test('Judgement resists control, reduces incoming damage and stops on KO',()=>{
  const {b,h}=lightBattle('cassian','arthur'),[v]=b.foes
  h.physicalDef=0
  v.crit=0
  assert.ok(b.use(h.id,true))
  b.impact({u:v,v:h,raw:100,stun:2,slow:true})
  assert.equal(h.max-h.hp,30)
  assert.equal(h.stun,0)
  assert.equal(h.slowUntil,0)
  b.step(1.3)
  assert.ok(h.total>0)
  const damage=h.total
  b.damage(v,h,10000,{})
  b.step(3)
  assert.ok(b.time>4&&!b.result)
  assert.equal(h.hp,0)
  assert.equal(h.total,damage)
})
test('Gideon shields living allies, refreshes without stacking and doubles Holy Aegis during Divine Avatar',()=>{
  for(const [level,percent] of [[1,10],[5,11.2],[15,14.2]]){
    const p=seed(),id=grantHero(p,'gideon').instanceId
    p.heroes[id].skillLevels.active=level
    p.parties[0]=[id,6,7,null,null]
    const b=new Battle(p,stageFor(p,1)),[h,a,dead]=b.allies
    dead.hp=0
    const base=h.max*percent/100*1.04
    assert.ok(b.use(id))
    assert.equal(h.mp,30)
    assert.equal(h.cd,10)
    assert.equal(h.aegisHp,Math.round(base))
    assert.equal(a.aegisHp,h.aegisHp)
    assert.equal(dead.aegisHp,undefined)
    b.damage(b.foes[0],a,50,{})
    assert.ok(a.aegisHp<h.aegisHp&&a.hp===a.max)
    b.time=1;h.energy=h.energyCost
    assert.ok(b.use(id,true))
    b.time=2
    assert.ok(b.use(id))
    assert.equal(a.aegisHp,Math.round(2*base))
    b.time=7
    b.damage(b.foes[0],a,50,{})
    assert.ok(a.hp<a.max)
  }
})
test('Sacred Resolve counts direct hits, restores HP and challenges only nearby enemies',()=>{
  const {b,h}=lightBattle('gideon'),[near,,far]=b.foes
  h.hp-=200
  b.damage(near,h,1,{dot:true})
  for(let i=0;i<4;i++)b.damage(near,h,1,{})
  assert.equal(h.healed,0)
  b.damage(near,h,1,{})
  b.planDefense()
  assert.equal(h.healed,Math.round(h.max*.04))
  assert.equal(near.challengedUntil,2)
  assert.equal(near.focus,h)
  assert.equal(far.challengedUntil,undefined)
  assert.equal(h.resolveHits,0)
})
test('Divine Avatar blocks damage and control, speeds up attacks, then expires at eight seconds',()=>{
  const {b,h}=lightBattle('gideon'),[v]=b.foes
  h.slowUntil=2
  assert.ok(b.use(h.id,true))
  h.next=5
  b.step(1.001)
  close(h.next,4.7)
  b.impact({u:v,v:h,raw:900,stun:3,slow:true})
  b.damage(v,h,9999,{dot:true})
  b.damage(v,h,9999,{pulse:true})
  assert.equal(h.hp,h.max)
  assert.equal(h.stun,0)
  assert.equal(h.slowUntil,0)
  assert.equal(h.energy,0)
  assert.equal(h.blocked,0)
  b.time=8
  b.damage(v,h,90,{})
  assert.ok(h.hp<h.max&&h.energy>0)
  h.cast={v};b.release(h)
  assert.equal(b.shots.length,1)
  close(b.shots[0].raw,h.atk)
})
test('Gideon on Auto transforms from zero energy, recasts Holy Aegis and resumes charging after expiry',()=>{
  const p=seed(),id=grantHero(p,'gideon').instanceId
  p.parties[0]=[id,null,null,null,null]
  p.autoBattle=true
  const b=new Battle(p,{...stageFor(p,1),ids:[1,1]}),[h]=b.allies
  for(const foe of b.foes)Object.assign(foe,{hp:50000,max:50000,atk:1})
  assert.equal(h.energy,0)
  let shield=false,third=false
  for(let i=0;i<60*45&&!b.result;i++){
    b.tick()
    if(h.avatarUntil>b.time){
      if(h.aegisUntil>b.time&&h.aegisHp===Math.round(h.max*.2))shield=true
      if(b.events.some(e=>e.third))third=true
    }else if(h.avatarUntil&&h.energy>0)break
  }
  assert.ok(shield&&third)
  assert.ok(h.avatarUntil<=b.time&&h.energy>0)
})
test('Divine Avatar quadruples nearby basic damage and scales only the extra third strike with training',()=>{
  for(const [level,scale] of [[1,1],[5,1.4],[15,2.4]]){
    const {b,h}=lightBattle('gideon'),[v,side,far]=b.foes
    side.x=v.x+120
    h.skillLevels.ultimate=level
    assert.ok(b.use(h.id,true))
    for(let n=1;n<=3;n++){
      b.time=n*1.5
      h.cast={v};b.release(h)
      assert.deepEqual(b.shots.map(s=>s.v),n===3?[v,v,side,side]:[v,side])
      for(const s of b.shots)close(s.raw,s.ult?h.physicalAtk*1.5*scale:h.atk*4)
      b.step(.25)
    }
    assert.equal(h.energy,0)
    assert.ok(v.hp===side.hp&&side.hp<side.max)
    assert.equal(far.hp,far.max)
    assert.equal(b.events.filter(e=>e.third).length,1)
  }
})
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
test('Lumien fires instant single-target beams, refocuses and sends Heavenfall to every foe',()=>{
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
test('Savyn locks a diagonal at cast and checks positions at impact even after the target dies',()=>{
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
  close(b.shots[0].raw,h.physicalAtk*.75*1.10)
  close(b.shots.at(-1).raw,h.physicalAtk*4*1.10)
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
  assert.equal(recruits.length,23)
  for(const def of recruits){
    const id=Object.values(p.heroes).find(h=>h.heroDefinitionId===def.id).instanceId
    p.parties[0]=[id,0,null,null,null]
    const b=new Battle(p,stageFor(p,7)),[hero,ally]=b.allies
    hero.x=b.foes[0].x-95;hero.y=b.foes[0].y
    hero.energy=100
    b.foes[2].markedUntil=5
    assert.ok(b.use(id,true),def.name)
    if(def.skillReferences.ultimate.radius){
      assert.equal(b.shots[0].area.radius,def.skillReferences.ultimate.radius)
      assert.equal(hero.shield,0)
    }else if(def.class==='Tank'){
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
function pirateBattle(id){
  const p=seed(),hero=grantHero(p,id)
  p.autoBattle=false
  p.parties[0]=[hero.instanceId,null,null,null,null]
  const b=new Battle(p,stageFor(p,7)),[h]=b.allies,[target]=b.foes
  for(const u of [h,...b.foes])Object.assign(u,{speed:0,next:Infinity,hp:10000,max:10000})
  h.x=target.x-95;h.y=target.y;h.energy=100;h.order=target
  b.roll=()=>99
  return {b,h,target}
}
test('Zarek attacks at range, heals the lowest HP fraction and fires two flintlock shots',()=>{
  const p=seed(),id=grantHero(p,'zarek').instanceId
  p.parties[0]=[id,6,7,null,null]
  const b=new Battle(p,stageFor(p,7)),[z,front,back]=b.allies
  const target=b.foes[0]
  assert.ok(z.ranged)
  z.x=target.x-520;z.y=target.y
  z.cast={v:target}
  b.release(z)
  assert.equal(b.shots.length,1)
  assert.ok(b.shots[0].travel)
  close(b.shots[0].impact-b.shots[0].at,.2)
  assert.equal(b.shots.pop().raw,z.magicAtk)
  front.max=1000;front.hp=300
  back.max=400;back.hp=200
  assert.ok(b.use(id))
  assert.equal(front.hp,300+Math.round(4*z.healingPower*(1+z.passive)))
  assert.equal(back.hp,200)
  const healed=z.healed
  b.time=1;z.energy=100
  z.order=target;z.x=target.x-300;z.y=target.y
  assert.ok(b.use(id,true))
  assert.equal(z.healed,healed)
  assert.equal(b.shots.length,2)
  for(const shot of b.shots){
    assert.equal(shot.v,target)
    assert.ok(shot.travel)
    close(shot.impact-shot.at,300/2600)
    close(shot.raw,2*z.magicAtk)
  }
  assert.ok(b.allies.every(a=>!(a.buff>b.time)))
})
test('Favorable Wind refreshes a fixed 5% basic attack bonus for four seconds even at level 15',()=>{
  const p=seed(),hero=grantHero(p,'zarek')
  hero.skillLevels.ultimate=15
  p.parties[0]=[hero.instanceId,6,7,null,null]
  const b=new Battle(p,stageFor(p,7)),[z,ally,dead]=b.allies
  dead.hp=0
  ally.next=10;ally.cd=8
  const rate=ally.rate
  for(const u of b.foes){u.next=Infinity;u.hp=u.max=10000}
  for(const time of [0,1]){
    b.time=time;z.energy=100
    assert.ok(b.use(z.id,true))
    assert.equal(ally.hasteUntil,time+4)
    assert.equal(ally.hasteBonus,.05)
    assert.equal(z.hasteUntil,time+4)
    assert.ok(!dead.hasteUntil)
    assert.ok(!b.foes[0].hasteUntil)
  }
  b.tick()
  close(ally.next,10-.05/60)
  b.time=5
  b.tick()
  close(ally.next,10-.05/60)
  assert.equal(ally.cd,8)
  assert.equal(ally.rate,rate)
})
test('Thousand Cuts locks one nearby foe for eight timed hits and one knockback',()=>{
  const {b,h}=lightBattle('renji'),[front,other]=b.foes
  assert.equal(h.originStar,3)
  assert.equal(h.role,'Assassin')
  h.order=other
  assert.equal(b.use(h.id,true),false)
  h.order=front
  assert.ok(b.use(h.id,true))
  assert.equal(b.shots.length,8)
  b.shots.forEach((s,i)=>{
    assert.equal(s.v,front)
    close(s.impact,.22+i*.1)
    close(s.raw,h.physicalAtk*11/8)
    assert.ok(!s.travel)
  })
  h.order=other
  while(b.time<.89)b.tick()
  assert.equal(front.vx,0)
  while(b.time<.94)b.tick()
  const hits=b.events.filter(e=>e.kind==='hit')
  assert.deepEqual(hits.map(e=>e.cut),[1,2,3,4,5,6,7,8])
  assert.ok(hits.every(e=>e.unit===front))
  assert.ok(front.vx>0)
  assert.equal(hits.filter(e=>e.rapidHit).length,7)
})
test('Thousand Cuts respects cover and never transfers cuts after a kill',()=>{
  const {b,h}=lightBattle('renji'),[guard,foe]=b.foes
  guard.x=h.x+52
  guard.hp=1
  guard.coverAt=0
  foe.x=h.x+118
  foe.escorts=[guard]
  h.order=foe
  assert.ok(b.use(h.id,true))
  assert.equal(h.target,guard)
  while(b.time<1)b.tick()
  assert.equal(guard.hp,0)
  assert.equal(foe.hp,foe.max)
  assert.equal(h.total,1)
})
test('Dirty Trick strikes three times and temporarily reduces accuracy',()=>{
  const {b,h,target}=pirateBattle('finn')
  assert.ok(b.use(h.id,true))
  assert.equal(b.shots.length,3)
  while(b.time<.85)b.tick()
  assert.ok(target.blindUntil>b.time)
  const hp=h.hp
  b.roll=()=>30
  b.impact({u:target,v:h,raw:100})
  assert.equal(h.hp,hp)
  b.time=target.blindUntil
  b.impact({u:target,v:h,raw:100})
  assert.ok(h.hp<hp)
})
test('Blackwake area attacks resolve at impact and only Anchor Crash stuns',()=>{
  for(const id of ['scarlett','boran','drazek']){
    const {b,h,target}=pirateBattle(id)
    assert.ok(b.use(h.id,true))
    const shots=id==='drazek'?5:1
    assert.equal(b.shots.length,shots)
    const {area}=b.shots[0]
    assert.equal(area.x,id==='boran'?h.x:target.x)
    const other=b.foes[1]
    other.x=area.x-300;other.y=area.y
    while(b.time<1.1)b.tick()
    assert.equal(other.hp,other.max)
    assert.equal(b.events.filter(e=>e.kind==='hit'&&e.unit===target).length,shots)
    assert.equal(target.stun>b.time,id==='boran')
  }
})
test('Rocco marks every eight seconds and Hook & Slash respects boss immunity',()=>{
  const {b,h,target}=pirateBattle('drazek')
  b.time=8;b.tick()
  assert.equal(target.roccoUntil,b.time+5)
  assert.equal(target.roccoBonus,.1)
  const first=target.markedUntil
  b.time=15;b.tick()
  assert.equal(target.markedUntil,first)
  b.time=16.1;b.tick()
  assert.ok(target.markedUntil>first)
  target.boss=true
  const x=target.x
  assert.ok(b.use(h.id))
  assert.equal(b.shots.length,2)
  assert.equal(target.x,x)
  target.boss=false
  b.time+=6
  assert.ok(b.use(h.id))
  assert.ok(target.x<x)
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

test('Fusion filters, locks and preview preserve stock until confirmed and recalculate each level',()=>{
  const p=seed(true),h=grantHero(p,'alsar'),id=h.instanceId
  p.fragments={brann:60,alsar:2}
  assert.equal(planFusion(p,id,{},[]).total,0)
  assert.equal(planFusion(p,id,{},[4]).total,0)
  assert.equal(fuseFragments(p,id,{alsar:1}),false)
  p.fusionLocks={alsar:false}
  const first=planFusion(p,id,{},[4,1])
  assert.deepEqual(first.used,{brann:20})
  const second=planFusion(p,id,first.used,[4])
  assert.deepEqual(second.used,{brann:20,alsar:2})
  assert.equal(second.exp,220)
  assert.equal(h.level,1)
  assert.equal(fuseFragments(p,id,{brann:1,alsar:3}),false)
  assert.equal(p.fragments.brann,60)
  assert.deepEqual(fuseFragments(p,id,second.used),second)
  const saved=decodeSave(JSON.stringify(p))
  assert.equal(saved.heroes[id].level,3)
  assert.equal(saved.fragments.brann,40)
  assert.equal(saved.fragments.alsar,0)
  assert.equal(saved.fusionLocks.alsar,false)
})
test('Fusion stops at cap without spending extra fragments',()=>{
  const p=seed(true),h=p.heroes[6]
  h.level=capFor(h)-1
  h.experience=progression.requiredExp(h.level)-1
  p.fragments.brann=10
  assert.equal(fuseFragments(p,6,{brann:2}),false)
  const plan=planFusion(p,6,{},[1])
  assert.equal(plan.exp,1)
  assert.equal(plan.waste,45)
  assert.ok(fuseFragments(p,6,plan.used))
  assert.equal(fuseFragments(p,6,{brann:1}),false)
  assert.equal(p.fragments.brann,9)
})
