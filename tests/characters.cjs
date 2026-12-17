'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const {join}=require('node:path')
const code=['originals','roster','characters','tower','economy','model','combat'].map(name=>readFileSync(join(__dirname,'../src',name+'.js'),'utf8')).join('\n')
const {seed,party,stageFor,Battle,complete,stats,definitions,originalDefinitions,summonedDefinitions,
  createInstance,grantHero,grantExperience,ascend,fuse,progression,capFor,derivedStats,accountStore,decodeSave,equipItem}=new Function(code+
  '\nreturn {seed,party,stageFor,Battle,complete,stats,definitions,originalDefinitions,summonedDefinitions,createInstance,grantHero,grantExperience,ascend,fuse,progression,capFor,derivedStats,accountStore,decodeSave,equipItem}')()
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b)

test('Six originals, eleven Common Folk and eight supplied Mercenaries',()=>{
  assert.deepEqual(originalDefinitions.map(h=>[h.name,h.originStar]),
    [['Alden',3],['Lyra',3],['Kael',3],['Selene',3],['Aria',3],['Ren',3]])
  assert.equal(Object.keys(definitions).length,25)
  const common=summonedDefinitions.filter(h=>h.originStar===1)
  const mercenaries=summonedDefinitions.filter(h=>h.originStar===2)
  assert.deepEqual(mercenaries.map(h=>h.name),'Garrick Sella Rovan Marek Silas Veyra Briska Tarek'.split(' '))
  assert.deepEqual(mercenaries.map(h=>h.class),['Tank','Tank','Warrior','Warrior','Assassin','Assassin','Archer','Archer'])
  assert.deepEqual(common.map(h=>h.name),'Brann Mara Oren Tilda Dain Kessa Pell Yara Nera Lio Fenna'.split(' '))
  assert.deepEqual(common.map(h=>h.class),Array(4).fill('Tank').concat(Array(4).fill('Warrior'),'Assassin','Archer','Archer'))
  assert.ok(summonedDefinitions.every(h=>h.originWorld&&h.appearanceDescription&&h.gameplay&&h.personality))
  assert.ok(Object.values(definitions).every(h=>!['Mage','Support'].includes(h.class)||h.originStar>=3))
})
test('Only immutable definitions carry rarity. Instances contain no star progression',()=>{
  for(const h of Object.values(definitions)){
    const v=createInstance(h.id,1)
    assert.throws(()=>{h.originStar=4},TypeError)
    assert.equal(Object.keys(v).some(k=>/star/i.test(k)),false)
    assert.ok(Object.isFrozen(h.skillReferences.active))
    assert.equal(v.equipmentIds.length,7)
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
  assert.equal(p.gold,92500)
  assert.equal(p.shards,99980)
})
test('Tower and dailies give hero EXP only to deployed heroes, separately from account XP',()=>{
  const p=seed(true)
  p.parties[0]=[6,7,null,null,null]
  complete(p,stageFor(p,1))
  complete(p,stageFor(p,1,1,2))
  assert.equal(p.xp,50)
  assert.equal(p.heroes[6].level,2)
  assert.equal(p.heroes[7].experience,35)
  assert.equal(p.heroes[0].experience,0)
  grantExperience(p.heroes[6],230)
  assert.equal(p.heroes[6].level,4)
  assert.equal(p.heroes[6].experience,5)
})
test('Fusion consumes one identical instance and never the last, equipped, avatar or deployed copy',()=>{
  const p=seed(true),v=p.heroes[6],copy=grantHero(p,'brann'),id=copy.instanceId
  assert.equal(fuse(p,6,6),false)
  assert.equal(fuse(p,6,7),false)
  assert.equal(fuse(p,6,1000),false)
  p.parties[2][1]=id
  assert.equal(fuse(p,6,id),false)
  p.parties[2][1]=0
  p.avatar=id
  assert.equal(fuse(p,6,id),false)
  p.avatar=0
  p.gear.push({slot:0,owner:null,rarity:1})
  equipItem(p,0,id)
  assert.equal(fuse(p,6,id),false)
  equipItem(p,0,null)
  assert.equal(fuse(p,6,id),true)
  assert.equal(p.heroes[id],undefined)
  assert.equal(fuse(p,6,id),false)
  assert.equal(v.resonanceRank,1)
  for(let i=2;i<=5;i++)assert.ok(fuse(p,6,grantHero(p,'brann').instanceId))
  const spare=grantHero(p,'brann')
  assert.equal(fuse(p,6,spare.instanceId),false)
  assert.equal(p.heroes[spare.instanceId],spare)
  assert.equal(v.ascensionRank,0)
  assert.equal(definitions[v.heroDefinitionId].originStar,1)
  close(derivedStats(definitions.brann,v).hp,derivedStats(definitions.brann,spare).hp*1.05)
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
test('Gear, owner replacement and seven slots change stats without touching any visual reference',()=>{
  const p=seed(true),base=stats(p,6),before=JSON.stringify(definitions.brann.assetReferences)
  for(let i=0;i<8;i++){
    p.gear.push({owner:null,slot:i%7,rarity:2})
    equipItem(p,i,6)
  }
  assert.deepEqual(p.heroes[6].equipmentIds,[7,1,2,3,4,5,6])
  assert.equal(p.gear[0].owner,null)
  assert.ok(stats(p,6).atk>base.atk)
  equipItem(p,7,7)
  assert.equal(p.heroes[6].equipmentIds[0],null)
  assert.equal(p.heroes[7].equipmentIds[0],7)
  assert.equal(JSON.stringify(definitions.brann.assetReferences),before)
})
test('All definitions resolve local card, preview and chibi assets',()=>{
  for(const h of Object.values(definitions)){
    const {card,preview,profile,battle}=h.assetReferences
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
  assert.equal(p.version,5)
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
test('Account snapshots preserve duplicate identities, ranks, equipment and stale-write protection',()=>{
  const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}
  const store=id=>accountStore(id,storage)
  const a=store('alice'),stale=store('alice'),p=a.read()
  stale.read()
  complete(p,stageFor(p,3))
  ascend(p,6)
  fuse(p,6,grantHero(p,'brann').instanceId)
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
    a.atk=999
    assert.ok(b.use(a.id))
    if(a.role==='Support')assert.equal(a.healed,Math.min(100,a.healingPower*active.factor))
    else{
      assert.equal(b.shots.length,active.hits*(a.role==='Mage'?3:1))
      close(b.shots[0].raw,a[active.scaling]*active.factor/active.hits)
    }
    if(a.name==='Brann')assert.ok(a.barrier>0)
    if(a.name==='Oren')assert.ok(a.hp>a.max-100)
    if(a.name==='Lio')assert.equal(b.shots[0].v.markedUntil,5)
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

test('v2 upgrade appends eight heroes once and preserves an existing copy at ID 17',()=>{
  const old=seed(true)
  old.version=2
  for(const h of Object.values(old.heroes))if(h.instanceId>=17)delete old.heroes[h.instanceId]
  old.nextInstanceId=17
  const copy=grantHero(old,'brann')
  old.practiceClaimed=true
  copy.level=8
  old.parties[2][1]=17
  old.gear=[{owner:null,slot:4,rarity:2}]
  equipItem(old,0,17)
  const updated=decodeSave(JSON.stringify(old))
  assert.equal(updated.version,5)
  assert.deepEqual(updated.heroes[17],copy)
  assert.equal(updated.heroes[18].heroDefinitionId,'garrick')
  assert.equal(updated.nextInstanceId,26)
  assert.deepEqual(updated.parties,old.parties)
  assert.deepEqual(updated.gear,[{...old.gear[0],role:'Tank',setId:'skyward'}])
  assert.deepEqual(decodeSave(JSON.stringify(updated)),updated)
})

test('Mercenary hits use their own defense, poison, targeting and elite effects',()=>{
  function scenario(name){
    const p=seed(true),id=Object.values(p.heroes).find(h=>h.heroDefinitionId===name).instanceId
    p.parties[0]=[id,null,null,null,null]
    const b=new Battle(p,stageFor(p,7)),h=b.allies[0],v=b.foes[1]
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
  assert.equal(hunt.h.total,Math.round(13000/(100+2*hunt.v.def)))
  const crossbow=scenario('briska')
  crossbow.h.energy=100
  crossbow.b.use(crossbow.h.id,true)
  assert.equal(crossbow.b.shots.length,1)
  assert.equal(crossbow.b.shots[0].v,crossbow.v)
})
