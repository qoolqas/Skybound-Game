const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat'].map(name=>readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n')
const {seed,stageFor,nextFloor,dailyTier,complete,party,Battle,stats,originalDefinitions,poolFor,summon,decodeSave,
  smith,brew,buildSite,equipItem,gearIcon,roles,switchSlot,capFor,gearClasses,recipesFor,canEquip,definitionOf,epicSets,setProgress,rarities,recipe}=new Function(code+
  '\nreturn {seed,stageFor,nextFloor,dailyTier,complete,party,Battle,stats,originalDefinitions,poolFor,summon,decodeSave,smith,brew,buildSite,equipItem,gearIcon,roles,switchSlot,capFor,gearClasses,recipesFor,canEquip,definitionOf,epicSets,setProgress,rarities,recipe}')()

test('Original stars, reserved Ren slot and stable summon pools',()=>{
  const p=seed()
  assert.equal(Object.keys(p.heroes).length,5)
  assert.deepEqual(originalDefinitions.map(h=>h.originStar),[3,3,3,3,3,3])
  assert.deepEqual([1,2,3].map(s=>poolFor(p,s).length),[11,8,5])
  assert.equal(summon(p,1,()=>.99)[0].id,6)
  complete(p,stageFor(p,2))
  assert.equal(p.heroes[5].heroDefinitionId,'original-ren')
  assert.equal(poolFor(p,3).length,6)
})
test('Guarantees survive reload, charge only valid pulls and convert R5 overflow',()=>{
  let p=seed()
  const pull=()=>summon(p,10,()=>.99).map(x=>x.star)
  assert.deepEqual(pull(),[1,1,1,1,1,1,1,1,1,3])
  assert.equal(p.gems,0)
  assert.deepEqual(pull(),[])
  p=decodeSave(JSON.stringify(p))
  p.gems=2100
  assert.deepEqual(pull(),Array(10).fill(1))
  assert.deepEqual(pull(),Array(10).fill(1))
  assert.equal(p.introRemaining,0)
  p.heroes[6].resonanceRank=5
  const before=p.nextInstanceId,shards=p.shards
  assert.equal(summon(p,1,()=>.99)[0].label,'+3 shards')
  assert.equal(p.nextInstanceId,before)
  assert.equal(p.shards,shards+3)
})
test('All 30 floors can be cleared by a developed party without paid pulls',()=>{
  const p=seed()
  p.autoBattle=true
  const themes=new Set(),enemies=new Set()
  for(const h of Object.values(p.heroes)){
    h.level=25
    h.skillLevels={active:5,ultimate:5}
  }
  for(let floor=1;floor<=30;floor++){
    const s=stageFor(p)
    assert.equal(s.floor,floor)
    assert.equal(s.chapter,Math.floor((floor-1)/10))
    assert.ok(existsSync(__dirname+'/../'+s.theme.art))
    themes.add(s.theme.art)
    s.ids.forEach(id=>enemies.add(id))
    const b=new Battle(p,s)
    b.step(121)
    assert.equal(b.result,'Victory','Floor '+floor)
    const item=complete(p,s)
    const replay=stageFor(p,floor)
    assert.equal(replay.drop,null)
    assert.ok(s.loot.gold>replay.loot.gold)
    if(s.boss){
      assert.equal(item.role,'Tank')
      assert.equal(s.loot[s.theme.material],2)
      assert.equal(replay.loot[s.theme.material],1)
    }
  }
  assert.equal(themes.size,3)
  assert.equal(enemies.size,16)
  assert.equal(nextFloor(p),30)
  assert.equal(dailyTier(p),4)
  assert.throws(()=>stageFor(p,31),RangeError)
})
test('Challenge failures, sealed ultimates, frost nova, firestorm and frenzy',()=>{
  const p=seed()
  const blitz=new Battle(p,stageFor(p,28))
  blitz.time=22;blitz.check()
  assert.equal(blitz.result,'Defeat')
  const sealed=new Battle(p,stageFor(p,18))
  sealed.allies[0].energy=100
  assert.equal(sealed.use(2,true),false)
  assert.equal(sealed.allies[0].energy,100)
  for(const floor of [20,30]){
    const b=new Battle(p,stageFor(p,floor)),boss=b.foes[0],ally=b.allies[0]
    boss.nextPulse=0
    b.tick()
    assert.ok(ally.hp<ally.max)
    if(floor===20){
      assert.ok(ally.stun>b.time)
      assert.equal(b.use(ally.id),false)
    }else{
      boss.hp=100;boss.focus=ally;boss.x=ally.x;boss.y=ally.y;boss.next=0
      b.basic(boss)
      assert.ok(boss.next>b.time&&boss.next<b.time+boss.rate)
    }
  }
})
test('Class gear refuses wrong roles, returns replaced gear, and protects scarce ingredients',()=>{
  const p=seed(),base=stats(p,0)
  assert.ok(smith(p,'Warrior',0,0))
  assert.ok(equipItem(p,0,0))
  assert.ok(stats(p,0).physicalAtk>base.physicalAtk)
  assert.equal(equipItem(p,0,2),false)
  assert.equal(p.gear[0].owner,0)
  assert.ok(smith(p,'Warrior',0,0))
  assert.ok(equipItem(p,1,0))
  assert.equal(p.gear[0].owner,null)
  assert.equal(p.heroes[0].equipmentIds[0],1)
  Object.assign(p,{gold:3000,ore:40,cores:1,frost:1,ember:1})
  assert.equal(smith(p,'Mage',1,3),false)
  p.city[2]=4;p.ember=0
  assert.equal(smith(p,'Mage',1,3),false)
  assert.equal(p.gold,3000)
  p.ember=1
  assert.equal(smith(p,'Mage',1,3),false)
  assert.equal(smith(p,'Mage',1,2,'unknown'),false)
  assert.ok(smith(p,'Mage',1,2,'ashen'))
  assert.deepEqual([p.cores,p.frost,p.ember],[1,1,0])
  for(const role of roles)for(let slot=0;slot<7;slot++)
    assert.ok(existsSync(__dirname+'/../assets/loot/'+gearIcon({role,slot})+'.webp'))
})
test('Construction prerequisites, recipes and single-battle effects',()=>{
  const p=seed()
  assert.equal(buildSite(p,4),false)
  assert.equal(brew(p,'vitality'),false)
  assert.ok(buildSite(p,3))
  assert.ok(brew(p,'vitality'))
  assert.equal(p.herbs,1)
  assert.equal(brew(p,'focus'),false)
  const run=potion=>new Battle(p,{...stageFor(p),potion})
  assert.ok(run('vitality').allies[0].hp>run().allies[0].hp)
  const h=run('focus').allies[0]
  assert.equal(h.mp,h.maxMp)
  const damage=b=>{
    const m=b.foes[0]
    b.damage(b.allies[0],m,100,{})
    return m.max-m.hp
  }
  assert.ok(damage(run('fury'))>damage(run()))
})
test('Formation swap, bench replacement and v3 gear survive save upgrade',()=>{
  const old=seed(true)
  old.version=3;old.clear=44;delete old.herbs
  old.heroes[3].level=60
  old.gear.push({owner:3,slot:0,rarity:1})
  old.heroes[3].equipmentIds[0]=0
  const p=decodeSave(JSON.stringify(old))
  assert.equal(p.version,5)
  assert.equal(p.legacyHighestFloor,44)
  assert.equal(nextFloor(p),30)
  assert.equal(p.herbs,4)
  assert.equal(capFor(p.heroes[3]),60)
  assert.equal(p.gear[0].role,'Mage')
  assert.equal(equipItem(p,0,2),false)
  assert.ok(equipItem(p,0,4))
  assert.ok(switchSlot(p,0,0))
  assert.ok(switchSlot(p,2,6))
  assert.deepEqual(party(p),[0,2,6,3,4])
  assert.equal(switchSlot(p,0,5),false)
  assert.deepEqual(decodeSave(JSON.stringify(p)),p)
})

test('Every forge filter agrees with hero equipment rules across all sets and rarities',()=>{
  const p=seed(true)
  complete(p,stageFor(p,2))
  for(const role of roles)for(let slot=0;slot<7;slot++)for(let rarity=0;rarity<3;rarity++){
    const g={role,slot,rarity,owner:null}
    const expected=role==='Tank'&&slot===0?['Tank','Warrior','Assassin']:
      ['Mage','Support'].includes(role)&&[0,1,6].includes(slot)?['Mage','Support']:[role]
    assert.deepEqual(gearClasses(g),expected)
    for(const h of Object.values(p.heroes)){
      const wearer=definitionOf(p,h.instanceId).class
      assert.equal(canEquip(p,g,h.instanceId),expected.includes(wearer))
      assert.equal(recipesFor(wearer,slot).includes(role),expected.includes(wearer))
    }
  }
})
test('Sword and focus transfers keep owners, stats and saves consistent',()=>{
  const p=seed(true)
  complete(p,stageFor(p,2))
  assert.ok(smith(p,'Tank',0,0))
  assert.ok(smith(p,'Mage',0,0))
  for(const id of [2,0,5]){
    const before=stats(p,id)
    assert.ok(equipItem(p,0,id))
    assert.ok(stats(p,id).physicalDef>before.physicalDef)
    assert.ok(stats(p,id).atk>before.atk)
    assert.equal(equipItem(p,0,3),false)
    assert.equal(p.gear[0].owner,id)
  }
  assert.equal(p.heroes[2].equipmentIds[0],null)
  assert.ok(equipItem(p,1,3))
  assert.ok(equipItem(p,1,4))
  assert.equal(equipItem(p,1,1),false)
  const reload=decodeSave(JSON.stringify(p))
  assert.equal(reload.heroes[4].equipmentIds[0],1)
  assert.equal(reload.heroes[3].equipmentIds[0],null)
  assert.equal(reload.gear[1].owner,4)
})
test('Old mute preference and separate volume settings survive reload',()=>{
  const p=seed()
  p.sound=false
  delete p.music;delete p.soundVolume;delete p.musicVolume
  const migrated=decodeSave(JSON.stringify(p))
  assert.equal(migrated.music,false)
  assert.equal(migrated.sound,false)
  migrated.music=true;migrated.musicVolume=29;migrated.soundVolume=92
  assert.deepEqual(decodeSave(JSON.stringify(migrated)),migrated)
})

test('An early natural 3-star ends the only guarantee. Singles and batches share a counter',()=>{
  const early=seed()
  early.gems=4200
  assert.equal(summon(early,1,()=>.01)[0].star,3)
  for(let n=0;n<4;n++)assert.ok(summon(early,10,()=>.98).every(h=>h.star===1))
  let p=seed()
  p.gems=2000
  for(let i=0;i<6;i++)summon(p,1,()=>.2)
  p=decodeSave(JSON.stringify(p))
  assert.equal(p.introRemaining,4)
  assert.deepEqual(summon(p,10,()=>.8).map(x=>x.star),[1,1,1,3,1,1,1,1,1,1])
  assert.equal(p.introRemaining,0)
})
test('v4 saves migrate pity, untyped weapons and retired rarity once without losing owners',()=>{
  const old=seed()
  old.version=4;delete old.introRemaining
  old.sinceEpic=6;old.sinceRare=2
  old.gear=[{slot:0,rarity:3,owner:3},{slot:0,rarity:2,owner:null}]
  old.heroes[3].equipmentIds[0]=0
  const p=decodeSave(JSON.stringify(old))
  assert.equal(p.introRemaining,4)
  assert.deepEqual(p.gear[0],{role:'Mage',slot:0,owner:3,rarity:2,setId:'ashen'})
  assert.deepEqual(gearClasses(p.gear[1]),['Tank','Warrior','Assassin'])
  assert.equal(p.heroes[3].equipmentIds[0],0)
  assert.deepEqual(decodeSave(JSON.stringify(p)),p)
  old.sinceEpic=11
  assert.equal(decodeSave(JSON.stringify(old)).introRemaining,0)
  old.sinceEpic=0
  old.heroes[2].resonanceRank=1
  assert.equal(decodeSave(JSON.stringify(old)).introRemaining,0)
})
test('Chapter boss loot and matching Epic recipes use distinct art and exactly one matching material',()=>{
  assert.deepEqual(rarities,['Normal','Rare','Epic'])
  for(const [i,set] of epicSets.entries()){
    const p=seed()
    p.city[2]=3;p.ore=40
    const first=stageFor(p,set.floor)
    assert.equal(first.drop.setId,set.id)
    assert.equal(first.loot[set.theme.material],2)
    assert.equal(smith(p,'Tank',2,2,set.id),false)
    complete(p,first)
    assert.equal(stageFor(p,set.floor).loot[set.theme.material],1)
    assert.equal(recipe(2,2,set.id)[set.theme.material],1)
    assert.ok(smith(p,'Tank',2,2,set.id))
    assert.equal(p.gear[1].setId,set.id)
    assert.equal(p[set.theme.material],1)
    for(let k=0;k<18;k++)assert.ok(existsSync(__dirname+'/../assets/loot/'+set.id+'/'+k+'.webp'))
    assert.equal(set.floor,(i+1)*10)
  }
})
test('Set effects stack at 2, 3, 5 and 7, independently per set and per equipped slot',()=>{
  for(const set of epicSets){
    const p=seed()
    p.city[2]=3
    Object.assign(p,{gold:50000,ore:500,[set.theme.material]:7})
    const expected={hp:0,def:0,atk:0,speed:0}
    for(let slot=0;slot<7;slot++){
      assert.ok(smith(p,'Warrior',slot,2,set.id))
      assert.ok(equipItem(p,slot,0))
      const step=[2,3,5,7].indexOf(slot+1)
      if(step!==-1){
        const [key,n]=set.bonuses[step]
        expected[key]+=n
      }
      assert.deepEqual(stats(p,0).setBonus,expected)
    }
    const full=stats(p,0)
    assert.equal(full.sets[set.id],7)
    assert.equal(stats(p,1).sets[set.id],0)
    assert.deepEqual(stats(decodeSave(JSON.stringify(p)),0),full)
    assert.ok(equipItem(p,6,null))
    assert.notDeepEqual(stats(p,0).setBonus,expected)
  }
  const mixed=['skyward','skyward','moonfrost','moonfrost','moonfrost','ashen','ashen']
    .map((setId,slot)=>({setId,slot,rarity:2}))
  assert.deepEqual(setProgress(mixed).bonus,{hp:28,def:15,atk:10,speed:0})
})
