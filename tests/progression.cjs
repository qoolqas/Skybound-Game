const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,existsSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat'].map(name=>readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n')
const {seed,stageFor,nextFloor,dailyTier,complete,party,Battle,stats,originalDefinitions,poolFor,summon,summonOdds,decodeSave,
  smith,brew,buildSite,equipItem,gearIcon,roles,switchSlot,autoFormation,capFor,gearClasses,recipesFor,canEquip,definitionOf,epicSets,setProgress,monsters,monsterStats,modifiers,rarities,recipe,grantHero,recordFatigue,exhausted,refresh,towerRestMs,createInstance,startMining,recallMiner,partyMining,activeBonds,trainSkill}=new Function(code+
  '\nreturn {seed,stageFor,nextFloor,dailyTier,complete,party,Battle,stats,originalDefinitions,poolFor,summon,summonOdds,decodeSave,smith,brew,buildSite,equipItem,gearIcon,roles,switchSlot,autoFormation,capFor,gearClasses,recipesFor,canEquip,definitionOf,epicSets,setProgress,monsters,monsterStats,modifiers,rarities,recipe,grantHero,recordFatigue,exhausted,refresh,towerRestMs,createInstance,startMining,recallMiner,partyMining,activeBonds,trainSkill}')()

test('Original stars, reserved Ren slot and stable summon pools',()=>{
  const p=seed()
  assert.equal(p.gems,0)
  assert.equal(Object.keys(p.heroes).length,2)
  assert.deepEqual(originalDefinitions.map(h=>h.originStar),[3,3,3,3,3,3])
  assert.deepEqual([1,2,3,4,5].map(s=>poolFor(p,s).length),[12,11,9,8,1])
  assert.equal(summon(p,1,()=>.88).length,0)
  p.gems=100
  assert.equal(summon(p,1,()=>.88)[0].id,7)
  assert.equal(p.fragments.fenna,1)
  assert.equal(p.nextInstanceId,8)
  complete(p,stageFor(p,2),()=>.9)
  assert.equal(p.heroes[5],undefined)
  assert.equal(poolFor(p,3).length,9)
  assert.equal(stageFor(p,1,1,1).cost,20)
  assert.equal(stageFor(p,1,0,1).cost,20)
})
test('Summon partitions every 0.01% interval and preserves 4★ on the guaranteed pull',()=>{
  const p=seed(),counts=[0,0,0,0,0],elites=Object.fromEntries(poolFor(p,4).map(h=>[h.id,0]))
  p.gems=1000100
  for(let i=0;i<10000;i++){
    p.eliteMisses=0
    p.divineMisses=0
    delete p.lastEliteId
    p.pityRemaining=10 // Sample the base distribution independently of the guarantee.
    const rolls=[i/10000,(i%9+.5)/9]
    const [item]=summon(p,1,()=>rolls.shift())
    counts[item.star-1]++
    if(item.star===4)elites[p.heroes[item.id].heroDefinitionId]++
  }
  assert.deepEqual(counts,[6880,2500,500,100,20])
  assert.deepEqual(elites,{elian:12,arthur:11,savyra:11,alsar:11,nerissa:11,gideon:11,cassian:11,khunphaen:11,kimyushin:11})
  p.pityRemaining=1
  const [elite]=summon(p,1,()=>0)
  assert.equal(elite.star,4)
  assert.equal(elite.label,'+1 fragment')
  assert.equal(p.pityRemaining,10)
  const saved=decodeSave(JSON.stringify(p))
  assert.equal(saved.fragments.khunphaen,10)
  assert.equal(saved.fragments.kimyushin,10)
  assert.equal(Object.values(saved.heroes).filter(h=>h.heroDefinitionId==='khunphaen').length,1)
  assert.equal(saved.heroes[elite.id].heroDefinitionId,'elian')
  assert.equal(capFor(saved.heroes[elite.id]),35)
  saved.heroes[elite.id].ascensionRank=5
  assert.equal(capFor(saved.heroes[elite.id]),60)
})
test('Guarantees survive reload, charge only valid pulls and retain R5 overflow',()=>{
  let p=seed()
  p.gems=1000
  const pull=()=>summon(p,10,()=>.88).map(x=>x.star)
  assert.deepEqual(pull(),[1,1,1,1,1,1,1,1,1,3])
  assert.equal(p.gems,0)
  assert.deepEqual(pull(),[])
  p=decodeSave(JSON.stringify(p))
  p.gems=2100
  assert.deepEqual(pull(),[1,1,1,1,1,1,1,1,1,3])
  assert.deepEqual(pull(),[1,1,1,1,1,1,1,1,1,3])
  assert.equal(p.pityRemaining,10)
  assert.equal(p.fragments.fenna,27)
  const before=p.nextInstanceId,shards=p.shards
  assert.equal(summon(p,1,()=>.88)[0].label,'+1 fragment')
  assert.equal(p.nextInstanceId,before)
  assert.equal(p.shards,shards)
})
test('Tower expansion applies grade once and preserves growth across all chapter boundaries',()=>{
  const p=seed()
  for(const [grade,hp,atk,def] of [['normal',1,1,0],['elite',1.4,1.08,2],['miniboss',2.6,1.22,4],['boss',8.4,1.92,6]]){
    const sample={...monsters[0],hp:10000,atk:10000,grade}
    let H=10000,A=10000
    for(let floor=1;floor<=60;floor++){
      const chapter=Math.floor((floor-1)/10)
      if(floor>1){H+=1400*(chapter+1);A+=floor<=10?1300:2000}
      const s=stageFor(p,floor)
      const scale=(normal,boss)=>s.boss?boss[chapter]:
        normal[Math.max(0,chapter-1)]*(10-floor%10)/10+normal[chapter]*(floor%10)/10
      const h=scale([1,1.04,1.09,1.15,1.24,1.44],[1,1.08,1.18,1.40,2.10,1.95])
      const a=scale([1,1.02,1.06,1.12,1.22,1.35],[1,1.04,1.10,1.20,1.48,2.00])
      const boss=grade==='boss',late=s.boss&&floor>=40
      const depth=Math.max(0,floor-10)*(boss?1:.55)
      const health=late?(boss?(floor===40 ? 1.08 : .85):.48):floor===30&&boss?1.05:1
      const attack=late?(boss?(floor===40 ? .9 : .95):.6):1
      const actual=monsterStats(sample,s)
      assert.ok(Math.abs(actual.hp-H*hp*h*1.007**depth*health)<=.50001)
      assert.ok(Math.abs(actual.atk-A*atk*a*1.00385**depth*attack)<=.50001)
      assert.equal(actual.def,4+def+chapter*2)
    }
  }
})
test('Boss gear counts two equipped slots per wearer from the previous tier or higher only',()=>{
  const p=seed(true),id=party(p)[0]
  for(const [slot,setId] of ['greenveil','redrock','fanghollow'].entries()){
    p.gear.push({role:definitionOf(p,id).class,slot,rarity:2,owner:null,setId})
    assert.ok(equipItem(p,slot,id))
  }
  p.gear.push({role:'Tank',slot:3,rarity:2,owner:null,setId:'skyward'})
  for(const [floor,count] of [[10,0],[19,0],[20,2],[30,2],[40,1],[50,0],[60,0]]){
    const b=new Battle(p,stageFor(p,floor))
    assert.deepEqual(b.allies.map(h=>h.bossGear),[count,0,0,0,0],String(floor))
  }
  assert.equal(new Battle(p,stageFor(p,1,0,1)).allies[0].bossGear,0)
  equipItem(p,2,null)
  assert.equal(new Battle(p,stageFor(p,40)).allies[0].bossGear,0)
})
test('Boss gear boosts damage against the boss only and reduces only pulse hits',()=>{
  function hits(count){
    const p=seed(true),b=new Battle(p,stageFor(p,20)),hero=b.allies[0],[boss,guard]=b.foes
    Object.assign(hero,{crit:0,bossGear:count,hp:10000,max:10000,physicalDef:0})
    boss.def=guard.def=0
    const hit=(u,v,flags={})=>{
      const hp=v.hp
      b.damage(u,v,100,flags)
      return hp-v.hp
    }
    return [hit(hero,boss),hit(hero,guard),hit(boss,hero),hit(boss,hero,{pulse:true})]
  }
  assert.deepEqual(hits(0),[100,100,100,100])
  assert.deepEqual(hits(1),[105,100,100,95])
  assert.deepEqual(hits(2),[110,100,100,90])
})
test('Boss preparation on Auto rewards mixed gear, skills and level without locking entry',()=>{
  const {trial}=require('../tools/boss-balance.cjs')
  // Same mixed 2★ and 3★ party. Upgrade main hand, off hand and chest only.
  // At Lv.46 the three-piece build needs the matching accessory pair.
  assert.equal(trial(5,2,'prepared').win,false)
  assert.equal(trial(5,2,'full').win,true)
  assert.equal(trial(5,2,'prepared',{level:46}).win,false)
  assert.equal(trial(5,2,'prepared',{level:46,accessories:true}).win,true)
  assert.equal(trial(5,2,'rare',{level:46}).win,false)
  assert.equal(trial(5,2,'prepared',{level:46,skill:1,accessories:true}).win,false)
  assert.equal(trial(5,2,'prepared',{level:30}).win,false)
})
test('Boss sustain rewards a healer but allows prepared teams to use potions instead',()=>{
  const {trial}=require('../tools/boss-balance.cjs')
  assert.equal(trial(4,2,'full',{level:37}).win,false)
  for(const [chapter,options] of [[3,{}],[4,{level:37,accessories:true}]]){
    assert.equal(trial(chapter,2,'full',options).win,true)
    assert.equal(trial(chapter,3,'full',options).win,false)
    assert.equal(trial(chapter,3,'full',{...options,potion:'full'}).win,true)
  }
})
test('Tower expansion scales Epic recipes by tier for every class and slot',()=>{
  assert.deepEqual(epicSets.map(s=>s.base),[10,15,24,40,64,96,124])
  for(const role of roles)for(let slot=0;slot<6;slot++){
    for(const [i,set] of epicSets.entries()){
      const a=modifiers({rarity:2,setId:set.id,role,slot})
      const shield=slot===1&&['Tank','Warrior'].includes(role)
      if(slot<2)assert.equal(a[shield?'def':'atk'],Math.round(set.base*(slot===0?1.5:.8)))
      else{
        assert.equal(a.atk,undefined)
        assert.deepEqual(a,modifiers({rarity:2,setId:set.id,role:'Tank',slot}))
      }
      const cost=recipe(slot,2,set.id)
      const m=[130,115,85,120,100,75][slot]
      assert.equal(cost.gold,Math.round(1800*1.5**i*m/100))
      assert.equal(cost.ore,Math.round(18*1.35**i*m/100))
    }
  }
})
test('Tower expansion keeps v7 progress, earned materials and original set identities',()=>{
  const old=seed()
  Object.assign(old,{version:7,clear:30,quests:[4,5,6],cores:4,frost:2,ember:3})
  for(const k of ['acorns','tusks','fangs'])delete old[k]
  old.gear=['skyward','moonfrost','ashen'].map(setId=>({rarity:2,slot:0,setId,role:'Tank',owner:null}))
  const p=decodeSave(JSON.stringify(old))
  assert.equal(nextFloor(p),31)
  assert.deepEqual(p.gear,old.gear)
  assert.deepEqual(p.quests,old.quests)
  assert.deepEqual([p.acorns,p.tusks,p.fangs,p.cores,p.frost,p.ember],[0,0,0,4,2,3])
  complete(p,stageFor(p,10))
  assert.equal(decodeSave(JSON.stringify(p)).acorns,1)
  assert.equal(nextFloor(p),31)
})
test('Boss arenas are unique to their encounters and never replace chapter or Daily art',()=>{
  const p=seed(true)
  p.clear=30
  const rooms=new Set()
  for(const floor of [10,20,30,40,50,60]){
    const stage=stageFor(p,floor),normal=stageFor(p,floor-1)
    assert.ok(existsSync(__dirname+'/../'+stage.room.art))
    assert.notEqual(stage.room.art,stage.theme.art)
    assert.equal(normal.theme.art,stage.theme.art)
    assert.ok(!normal.room)
    rooms.add(stage.room.art)
  }
  assert.equal(rooms.size,6)
  assert.ok(!stageFor(p,1,0,4).room)
})
test('First 60 floors can be cleared by a developed party without paid pulls',()=>{
  const p=seed(true)
  p.autoBattle=true
  const themes=new Set(),enemies=new Set()
  for(const h of Object.values(p.heroes)){
    h.level=25
    h.skillLevels={active:5,ultimate:5}
  }
  for(let floor=1;floor<=60;floor++){
    const s=stageFor(p)
    assert.equal(s.floor,floor)
    assert.equal(s.chapter,Math.floor((floor-1)/10))
    assert.ok(existsSync(__dirname+'/../'+s.theme.art))
    themes.add(s.theme.art)
    s.ids.forEach(id=>enemies.add(id))
    if(floor===31||floor===41||floor===51){
      for(const h of Object.values(p.heroes)){
        h.level=floor-1;h.ascensionRank=Math.max(0,(floor-31)/10*2)
        const skill=floor>=41?10:6
        h.skillLevels={active:skill,ultimate:skill,passive:5}
      }
      p.city[1]=p.city[5]=p.city[3]=4
      const slots=floor>=41?[0,1,2,3,4,5,6,7]:[0,1,2,3,4,5]
      for(const id of party(p).filter(id=>id!==null))for(const slot of slots){
        p.gear.push({role:definitionOf(p,id).class,slot,rarity:2,setId:epicSets[s.chapter-1].id,owner:null})
        assert.ok(equipItem(p,p.gear.length-1,id))
      }
    }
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
  assert.equal(themes.size,6)
  assert.equal(enemies.size,41) // Hollow Knight is summoned, never in an initial formation.
  assert.equal(nextFloor(p),61)
  assert.equal(dailyTier(p),6)
  assert.equal(stageFor(p,61).name,'Shattered Halo')
  assert.throws(()=>stageFor(p,71),RangeError)
})
test('Late Tower training and supplies reward fresh clears and boss replays without inflating regular loot',()=>{
  const p=seed(),hero=p.heroes[p.avatar]
  const first=stageFor(p,57)
  assert.equal(first.loot.tomes,30)
  assert.equal(first.loot.gold,Math.round((185+57*38)*1.4)*4)
  complete(p,first,()=>.99)
  const replay=stageFor(p,57)
  assert.equal(replay.loot.tomes,6)
  assert.equal(replay.loot.gold,185+57*38)
  assert.equal(first.loot.ore,5*replay.loot.ore)
  // Level 1 to 9 costs 1,360 EXP. F57 grants 1,575 before Lodge bonuses.
  assert.deepEqual([hero.level,hero.experience],[9,215])
  const boss=stageFor(p,50)
  assert.equal(boss.first,false)
  assert.equal(boss.loot.ore,28)
  assert.equal(boss.loot.gold,(185+50*38)*4)
  assert.equal(boss.loot.ember,1)
})
test('Challenge failures, sealed ultimates, frost nova, firestorm and frenzy',()=>{
  const p=seed(true)
  const blitz=new Battle(p,stageFor(p,28))
  blitz.time=30;blitz.check()
  assert.equal(blitz.result,'Defeat')
  const sealed=new Battle(p,stageFor(p,18))
  sealed.allies[0].energy=100
  assert.equal(sealed.use(2,true),false)
  assert.equal(sealed.allies[0].energy,100)
  for(const floor of [40,50]){
    const b=new Battle(p,stageFor(p,floor)),boss=b.foes[0],ally=b.allies[0]
    // Keep the target alive through the opening pulse to isolate freeze and frenzy.
    ally.max=ally.hp=10000
    boss.nextPulse=0
    b.tick()
    assert.ok(ally.hp<ally.max)
    if(floor===40){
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
  const p=seed(true),base=stats(p,0)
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
  Object.assign(p,{clear:50,gold:12000,ore:100,ember:1})
  assert.equal(smith(p,'Mage',1,3),false)
  assert.equal(smith(p,'Mage',1,2,'unknown'),false)
  assert.ok(smith(p,'Mage',1,2,'ashen'))
  assert.deepEqual([p.cores,p.frost,p.ember],[1,1,0])
  for(const role of roles)for(let slot=0;slot<6;slot++)
    assert.ok(existsSync(__dirname+'/../assets/loot/'+gearIcon({role,slot})+'.webp'))
})
test('Auto potion uses shared stock in order, respects preference and Off',()=>{
  const p=seed()
  Object.assign(p,{less:1,half:1,full:1,defaultPotion:null})
  const drink=b=>{const h=b.allies[0];h.hp=2;b.autoDrink(h)}
  const b=new Battle(p,stageFor(p))
  drink(b);drink(b)
  assert.deepEqual([p.less,p.half,p.full],[0,0,1])
  drink(new Battle(p,{...stageFor(p),potion:null}))
  assert.equal(p.full,1)
  p.less=1;p.defaultPotion='full'
  drink(new Battle(p,stageFor(p)))
  assert.deepEqual([p.less,p.full],[1,0])
})

test('Crafted health potions share stock, require survival and allow two drinks per hero',()=>{
  const p=seed()
  assert.equal(buildSite(p,4),false)
  assert.equal(brew(p,'less'),false)
  assert.ok(buildSite(p,3))
  assert.ok(brew(p,'less'))
  assert.equal(p.herbs,0)
  assert.equal(brew(p,'half'),false)
  for(const [potion,ratio] of [['less',.3],['half',.5],['full',1]]){
    Object.assign(p,{less:0,half:0,full:0,[potion]:3})
    const b=new Battle(p,{...stageFor(p),potion,threshold:10})
    const [h,v]=b.allies
    const hit=(hero,hp)=>{hero.hp=hp;b.damage(b.foes[0],hero,1,{})}
    hit(h,h.max*.15)
    assert.equal(p[potion],3)
    for(let i=0;i<2;i++){
      hit(h,10)
      assert.equal(h.hp,Math.min(h.max,9+Math.round(h.max*ratio)))
    }
    hit(h,10)
    assert.equal(h.hp,9)
    assert.equal(p[potion],1)
    hit(v,10)
    hit(v,10)
    assert.equal(v.hp,9)
    assert.equal(p[potion],0)
    p[potion]=1
    hit(v,1)
    assert.equal(v.hp,0)
    assert.equal(p[potion],1)
  }
})
test('Formation swap, bench replacement and v3 gear survive save upgrade',()=>{
  const old=seed(true)
  old.version=3;old.clear=44;delete old.herbs
  old.heroes[3].level=60
  old.gear.push({owner:3,slot:0,rarity:1})
  old.heroes[3].equipmentIds[0]=0
  const p=decodeSave(JSON.stringify(old))
  assert.equal(p.version,8)
  assert.equal(p.legacyHighestFloor,44)
  assert.equal(nextFloor(p),31)
  assert.equal(p.herbs,4)
  assert.equal(capFor(p.heroes[3]),60)
  assert.equal(p.gear[0].role,'Mage')
  assert.equal(equipItem(p,0,2),false)
  assert.ok(equipItem(p,0,4))
  assert.ok(switchSlot(p,0,0))
  assert.ok(switchSlot(p,2,6))
  assert.deepEqual(party(p),[0,2,6,3,4,null])
  assert.equal(switchSlot(p,0,5),false)
  assert.deepEqual(decodeSave(JSON.stringify(p)),p)
})

test('Every forge filter agrees with hero equipment rules across all sets and rarities',()=>{
  const p=seed(true)
  complete(p,stageFor(p,2),()=>.9)
  for(const role of roles)for(let slot=0;slot<6;slot++)for(let rarity=0;rarity<3;rarity++){
    const g={role,slot,rarity,owner:null}
    const expected=slot>=2?roles:role==='Tank'&&slot===0?['Tank','Warrior','Assassin']:
      ['Mage','Support'].includes(role)&&slot<2?['Mage','Support']:[role]
    assert.deepEqual(gearClasses(g),expected)
    for(const h of Object.values(p.heroes)){
      const wearer=definitionOf(p,h.instanceId).class
      assert.equal(canEquip(p,g,h.instanceId),expected.includes(wearer))
      assert.equal(recipesFor(wearer,slot).includes(role),slot>=2?wearer===role:expected.includes(wearer))
    }
  }
})
test('Sword and focus transfers keep owners, stats and saves consistent',()=>{
  const p=seed(true)
  complete(p,stageFor(p,2),()=>.9)
  assert.ok(smith(p,'Tank',0,0))
  assert.ok(smith(p,'Mage',0,0))
  for(const id of [2,0,14]){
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

test('Early 3-star pulls keep recurring pity. Singles and batches share a counter',()=>{
  const early=seed()
  early.gems=4200
  assert.equal(summon(early,1,()=>.01)[0].star,3)
  for(let n=0;n<4;n++)assert.deepEqual(summon(early,10,()=>.98).map(h=>h.star),[1,1,1,1,1,1,1,1,3,1])
  let p=seed()
  p.gems=2000
  for(let i=0;i<6;i++)summon(p,1,()=>.2)
  p=decodeSave(JSON.stringify(p))
  assert.equal(p.pityRemaining,4)
  assert.deepEqual(summon(p,10,()=>.8).map(x=>x.star),[1,1,1,3,1,1,1,1,1,1])
  assert.equal(p.pityRemaining,4)
})
test('Summon migrates incomplete and completed starter guarantees',()=>{
  for(const left of [0,3]){
    const old=seed()
    delete old.pityRemaining
    old.introRemaining=left
    const p=decodeSave(JSON.stringify(old))
    assert.equal(p.pityRemaining,left||10)
    assert.deepEqual(summon(p,1),[])
    assert.equal(p.pityRemaining,left||10)
  }
})
test('v4 saves migrate pity, untyped weapons and retired rarity once without losing owners',()=>{
  const old=seed(true)
  old.version=4;delete old.pityRemaining
  old.sinceEpic=6;old.sinceRare=2
  old.gear=[{slot:0,rarity:3,owner:3},{slot:0,rarity:2,owner:null}]
  old.heroes[3].equipmentIds[0]=0
  const p=decodeSave(JSON.stringify(old))
  assert.equal(p.pityRemaining,4)
  assert.deepEqual(p.gear[0],{role:'Mage',slot:0,owner:3,rarity:2,setId:'ashen'})
  assert.deepEqual(gearClasses(p.gear[1]),['Tank','Warrior','Assassin'])
  assert.equal(p.heroes[3].equipmentIds[0],0)
  assert.deepEqual(decodeSave(JSON.stringify(p)),p)
  old.sinceEpic=11
  assert.equal(decodeSave(JSON.stringify(old)).pityRemaining,10)
  old.sinceEpic=0
  old.heroes[2].resonanceRank=1
  assert.equal(decodeSave(JSON.stringify(old)).pityRemaining,10)
})
test('Chapter boss loot and matching Epic recipes use distinct art and one matching material per piece',()=>{
  assert.deepEqual(rarities,['Normal','Rare','Epic','Unique'])
  for(const [i,set] of epicSets.entries()){
    const p=seed()
    p.city[2]=i<3?2:i<6?3:4;p.ore=100;p.gold=20000
    const first=stageFor(p,set.floor)
    assert.equal(first.drop.setId,set.id)
    assert.equal(first.loot[set.theme.material],2)
    assert.equal(smith(p,'Tank',2,2,set.id),false)
    complete(p,first,()=>.9)
    assert.equal(stageFor(p,set.floor).loot[set.theme.material],1)
    for(let slot=0;slot<6;slot++)assert.equal(recipe(slot,2,set.id)[set.theme.material],1)
    assert.ok(smith(p,'Tank',2,2,set.id))
    assert.equal(p.gear[1].setId,set.id)
    assert.equal(p[set.theme.material],1)
    for(let k=0;k<18;k++)assert.ok(existsSync(__dirname+'/../assets/loot/'+set.id+'/'+k+'.webp'))
    assert.equal(set.floor,(i+1)*10)
  }
})
test('Set effects stack at 2, 3, 5 and 6, independently per set and per equipped slot',()=>{
  for(const set of epicSets){
    const p=seed(true)
    p.city[2]=set.floor===70?4:3
    Object.assign(p,{clear:set.floor,gold:130000,ore:800,[set.theme.material]:6})
    const expected={hp:0,def:0,atk:0,speed:0,atkPercent:0,cooldownReduction:0}
    for(let slot=0;slot<6;slot++){
      assert.ok(smith(p,'Warrior',slot,2,set.id))
      assert.ok(equipItem(p,slot,0))
      const step=[2,3,5,6].indexOf(slot+1)
      if(step!==-1){
        Object.assign(expected,set.bonuses[step])
      }
      assert.deepEqual(stats(p,0).setBonus,expected)
    }
    const full=stats(p,0)
    assert.equal(full.sets[set.id],6)
    assert.equal(stats(p,1).sets[set.id],0)
    assert.deepEqual(stats(decodeSave(JSON.stringify(p)),0),full)
    assert.ok(equipItem(p,5,null))
    assert.notDeepEqual(stats(p,0).setBonus,expected)
  }
  const mixed=['skyward','skyward','moonfrost','moonfrost','moonfrost','ashen','ashen']
    .map((setId,slot)=>({setId,slot,rarity:2}))
  assert.deepEqual(setProgress(mixed).bonus,{hp:170,def:10,atk:45,speed:0,atkPercent:0,cooldownReduction:0})
})

test('v5 merges duplicates, keeps upgrades, redirects gear and converts old potion stock',()=>{
  const old=seed()
  Object.assign(old,{version:5,vitality:2,focus:3,fury:4,avatar:8})
  const v=old.heroes[8]=createInstance('dain',old.nextInstanceId++)
  old.heroes[6].skillLevels.active=3
  old.heroes[6].resonanceRank=1
  Object.assign(v,{level:8,experience:40,resonanceRank:2,ascensionRank:1})
  old.gear=[{role:'Warrior',slot:0,owner:6},{role:'Warrior',slot:0,owner:8},{role:'Warrior',slot:1,owner:8}]
  old.heroes[6].equipmentIds[0]=0
  v.equipmentIds.splice(0,2,1,2)
  old.parties[1][0]=8
  assert.equal(switchSlot(old,2,8),false)
  party(old)[2]=8
  assert.throws(()=>new Battle(old,stageFor(old)),/Duplicate/)
  const p=decodeSave(JSON.stringify(old))
  assert.deepEqual([p.less,p.half,p.full],[2,3,4])
  assert.deepEqual(p.gear.map(g=>g.owner),[6,null,6])
  assert.equal(p.avatar,6)
  assert.equal(p.parties[0][0],6)
  assert.deepEqual(p.parties[1],Array(6).fill(null))
  assert.equal(p.heroes[8],undefined)
  const h=p.heroes[6]
  assert.deepEqual([h.level,h.experience,h.skillLevels.active,h.resonanceRank,h.ascensionRank,p.fragments.dain],[8,40,3,2,1,2])
  assert.deepEqual(decodeSave(JSON.stringify(p)),p)
})
test('Tower fatigue counts once, carries across presets and resets in real time. Daily is exempt',()=>{
  const p=seed(),now=Date.now()
  for(let i=0;i<10;i++){
    assert.equal(exhausted(p,now),false)
    const b=new Battle(p,stageFor(p))
    recordFatigue(p,b,false,now)
    b.allies[0].hp=0
    b.result='Defeat'
    recordFatigue(p,b,true,now+100)
    assert.equal(recordFatigue(p,b,true,now+200),false)
    for(const h of b.allies)assert.equal(p.heroes[h.id].fatigue,10*(i+1))
  }
  assert.equal(p.heroes[6].fatigue,100)
  assert.equal(p.heroes[7].fatigue,100)
  assert.equal(towerRestMs,180000)
  p.preset=1
  assert.equal(exhausted(p,now+500),false)
  assert.ok(switchSlot(p,0,6,true))
  assert.ok(exhausted(p,now+500))
  const daily=new Battle(p,stageFor(p,1,0,1))
  assert.equal(recordFatigue(p,daily,true,now+500),false)
  const copy=decodeSave(JSON.stringify(p))
  refresh(copy,now+towerRestMs+99)
  assert.equal(copy.heroes[6].fatigue,100)
  refresh(copy,now+towerRestMs+100)
  assert.equal(copy.heroes[6].fatigue,0)
  assert.equal(copy.heroes[7].fatigue,0)
})
test('Dain must close the gap for either burst, never counters with skill or cleaves',()=>{
  const p=seed()
  for(const ult of [false,true]){
    const b=new Battle(p,stageFor(p)),h=b.allies[0]
    h.energy=100
    const mp=h.mp
    assert.equal(b.use(h.id,ult),false)
    assert.deepEqual([h.energy,h.mp],[100,mp])
    h.x=b.foes[0].x-100;h.y=b.foes[0].y
    assert.ok(b.use(h.id,ult))
    assert.equal(h.counter,0)
    assert.equal(b.shots.length,1)
    assert.equal(b.shots[0].v,b.foes[0])
    assert.equal(b.shots[0].raw,h.physicalAtk*(ult?6.5:3.5))
  }
})
test('Starter progression on auto without gear or potions',()=>{
  const p=seed()
  p.autoBattle=true
  const run=s=>{const b=new Battle(p,s);b.step(123);return b.result}
  for(let i=1;i<=3;i++)assert.equal(run(stageFor(p,i)),'Victory')
  for(let i=0;i<3;i++)assert.equal(run(stageFor(p,1,i,1)),'Victory')
})
test('Floor 10 without a healer clears at Lv.7 with half potions',()=>{
  const p=seed()
  p.autoBattle=true
  const run=s=>{const b=new Battle(p,s);b.step(123);return b.result}
  switchSlot(p,2,7)
  const train=level=>Object.values(p.heroes).forEach(h=>{
    h.level=level;h.skillLevels={active:Math.min(3,level),ultimate:Math.min(3,level)}
  })
  train(5)
  assert.equal(run(stageFor(p,10)),'Defeat')
  for(const [slot,key] of [[1,'brann'],[3,'lio'],[4,'nera']])switchSlot(p,slot,grantHero(p,key).instanceId)
  train(1)
  assert.equal(run(stageFor(p,10)),'Defeat')
  train(5)
  assert.equal(run(stageFor(p,10)),'Defeat')
  p.half=5
  assert.equal(run({...stageFor(p,10),potion:'half',threshold:20}),'Defeat')
  assert.ok(p.half<5)
  train(6)
  p.half=5
  assert.equal(run({...stageFor(p,10),potion:'half',threshold:20}),'Defeat')
  train(7)
  p.half=5
  assert.equal(run({...stageFor(p,10),potion:'half',threshold:20}),'Victory')
  assert.ok(p.half<5)
  train(9)
  assert.equal(run(stageFor(p,10)),'Victory')
})

test('Existing one-minute rests finish on schedule before switching to three minutes',()=>{
  const p=seed(),now=Date.now()
  p.restMinutes=1
  Object.assign(p.heroes[6],{fatigue:100,restUntil:now+30000})
  const copy=decodeSave(JSON.stringify(p))
  assert.equal(copy.restMinutes,3)
  assert.equal(copy.heroes[6].restUntil,now+30000)
  assert.equal(decodeSave(JSON.stringify(copy)).heroes[6].restUntil,now+30000)
})

test('A Tower victory with a KO and a retreat each add only 10, including on old saves',()=>{
  const old=seed(),now=Date.now()
  old.version=6
  old.heroes[6].fatigue=10;old.heroes[6].restUntil=now+600000
  const p=decodeSave(JSON.stringify(old))
  assert.equal(p.heroes[6].restUntil,now+180000)
  for(const result of ['Victory',null]){
    const b=new Battle(p,stageFor(p))
    recordFatigue(p,b,false,now)
    b.allies[0].hp=0
    b.result=result
    recordFatigue(p,b,true,now+500)
  }
  assert.equal(p.heroes[6].fatigue,30)
  assert.equal(p.heroes[7].fatigue,20)
  assert.equal(p.heroes[7].restUntil,now+180500)
})
test('Daily tiers follow region unlocks and grant advertised base rewards',()=>{
  const p=seed()
  assert.throws(()=>stageFor(p,1,3),/Unavailable/)
  assert.throws(()=>stageFor(p,1,0,2),/Unavailable/)
  const previous=[0,0,0]
  for(let tier=1;tier<=6;tier++){
    p.clear=(tier-1)*10
    for(const dungeon of [0,1,2]){
      const s=stageFor(p,1,dungeon,tier)
      assert.equal(s.tier,tier)
      assert.equal(s.chapter,tier-1)
      assert.equal(s.cost,20)
      assert.ok(existsSync(s.art))
      const b=new Battle(p,s)
      assert.ok(b.foes[0].hp>previous[dungeon])
      previous[dungeon]=b.foes[0].hp
      assert.deepEqual(Object.keys(s.ranges),dungeon===1?['gold','gems']:['ore','stone','tomes','shards','herbs'])
      for(const i of [0,1]){
        complete(p,s,()=>i*.99999)
        for(const [key,n] of Object.entries(s.loot))assert.equal(n,s.ranges[key][i])
        assert.equal(p.clear,(tier-1)*10)
      }
    }
  }
})
test('Daily performance affects only featured materials and gold',()=>{
  const p=seed()
  p.autoBattle=true
  for(const dungeon of [0,1,2]){
    const s=stageFor(p,1,dungeon),b=new Battle(p,s)
    b.step(95)
    assert.equal(b.result,'Victory')
    complete(p,s,()=>0)
    for(const [key,n] of Object.entries(s.loot))
      assert.equal(n,s.ranges[key][0]+(s.extra[key]||0))
    if(!dungeon)assert.ok(b.breaks&&s.extra.ore&&s.extra.stone)
    if(dungeon===1)assert.ok(b.points>=10&&b.king&&s.extra.gold&&!s.extra.gems)
    if(dungeon===2)assert.ok(b.waveIndex===3&&b.crystal.hp&&s.extra.tomes)
  }
  const defense=new Battle(p,stageFor(p,1,2))
  defense.crystal.hp=0;defense.check()
  assert.equal(defense.result,'Defeat')
  const rush=new Battle(p,stageFor(p,1,1))
  rush.time=60;rush.check()
  assert.equal(rush.result,'Defeat')
})

test('Arcane Library advances on clears and requires the last wave before timeout',()=>{
  const p=seed()
  p.clear=50
  for(const tier of [1,6]){
    const s=stageFor(p,1,2,tier),b=new Battle(p,s)
    for(const wave of s.waves){
      assert.equal(b.foes.length,wave.length)
      for(const m of b.foes)m.hp=0
      b.check()
    }
    assert.equal(b.time,0)
    assert.equal(b.result,'Victory')
    assert.equal(s.performance.rates.tomes,30)
    const slow=new Battle(p,stageFor(p,1,2,tier))
    slow.time=41
    slow.check()
    assert.equal(slow.waveIndex,1)
    slow.time=s.duration
    slow.check()
    assert.equal(slow.result,'Defeat')
  }
})

test('Quarry armor, treasure milestones and crystal damage follow their own rules',()=>{
  const p=seed()
  const quarry=new Battle(p,stageFor(p,1,0))
  const boss=quarry.foes[0]
  boss.stagger=1
  quarry.damage(quarry.allies[0],boss,10,{})
  assert.equal(boss.stun,4)
  assert.equal(boss.stagger,0)
  quarry.quarryTick(boss,11.9)
  assert.equal(boss.stagger,0)
  quarry.quarryTick(boss,12)
  assert.equal(boss.stagger,100)

  for(const [points,rate] of [[10,0],[20,10],[49,30],[50,40],[90,40]]){
    const s=stageFor(p,1,1),rush=new Battle(p,s)
    rush.points=points
    rush.time=60
    rush.check()
    assert.equal(rush.result,'Victory')
    complete(p,s,()=>0)
    assert.equal(s.loot.gold,1500+15*rate)
    assert.equal(s.loot.gems,25)
  }
  const library=new Battle(p,stageFor(p,1,2))
  for(const m of library.foes)m.hp=0
  library.check()
  library.planDefense()
  const caster=library.foes.find(m=>m.name==='Dark Sorcerer')
  assert.equal(caster.focus,library.crystal)
  library.damage(caster,library.crystal,library.crystal.max,{})
  library.check()
  assert.equal(library.result,'Defeat')
  assert.ok(library.allies.every(h=>h.hp))
})

test('Mining survives reload, locks only its assigned party, pays once and allows early recall',()=>{
  const p=seed(),now=123000
  p.city[4]=1
  assert.ok(startMining(p,6,1,now))
  assert.equal(startMining(p,7,1,now),false)
  const saved=decodeSave(JSON.stringify(p))
  for(let i=0;i<3;i++){
    saved.preset=i
    assert.equal(partyMining(saved),i===0)
    if(i!==0)continue
    assert.throws(()=>new Battle(saved,stageFor(saved,1)),/miners/)
    assert.throws(()=>new Battle(saved,stageFor(saved,1,0)),/miners/)
  }
  saved.preset=0
  const id=grantHero(saved,'brann').instanceId
  assert.ok(switchSlot(saved,0,id))
  assert.equal(partyMining(saved),false)
  assert.equal(switchSlot(saved,0,6),false)
  const ore=saved.ore
  assert.deepEqual(recallMiner(saved,6,now+1800000),{ore:6,stone:2})
  assert.equal(saved.ore,ore+6)
  assert.equal(recallMiner(saved,6),false)
  assert.ok(startMining(saved,id,1,now))
  assert.deepEqual(recallMiner(saved,id,now+7200000),{ore:10,stone:5})
})

test('Dunfell and Vanguard activate once, without modifying inventory stats',()=>{
  const p=seed(),brann=grantHero(p,'brann').instanceId
  party(p)[2]=brann
  party(p)[3]=grantHero(p,'marek').instanceId
  const base=stats(p,6)
  assert.deepEqual(activeBonds(p).map(b=>b.key),['dunfell','vanguard'])
  const b=new Battle(p,stageFor(p,10)),[dain,fenna,guard]=b.allies
  assert.equal(dain.physicalDef,base.physicalDef*1.05)
  assert.equal(dain.atk,base.atk*1.04)
  assert.equal(guard.threat,159)
  assert.equal(guard.shieldStrength,4)
  assert.equal(fenna.dunfell,undefined)
  assert.deepEqual(stats(p,6),base)
  p.preset=1
  assert.deepEqual(activeBonds(p),[])
})

test('Independent orders respect range, interception risk and resource costs',()=>{
  const p=seed()
  switchSlot(p,2,7)
  const b=new Battle(p,stageFor(p,4)),[dain,fenna]=b.allies
  const front=b.foes[2],rear=b.foes[1]
  b.focusOn(dain,front)
  b.focusOn(fenna,rear)
  assert.equal(b.target(dain),front)
  assert.equal(b.target(fenna),rear)
  fenna.energy=100
  const mp=fenna.mp,x=fenna.x
  assert.equal(b.use(7),false)
  assert.equal(b.use(7,true),false)
  assert.equal(fenna.mp,mp)
  assert.equal(fenna.energy,100)
  b.step(.4)
  assert.ok(fenna.x>x)
  Object.assign(fenna,{x:400,y:350})
  Object.assign(dain,{x:340,y:350})
  Object.assign(front,{x:480,y:350,focus:null})
  assert.equal(b.target(front),fenna)
  assert.ok(b.use(7))
  assert.equal(b.shots.at(-1).v,rear)
  b.focusOn(fenna,rear)
  assert.equal(fenna.order,null)
  assert.equal(b.target(front),dain)
  assert.equal(dain.order,front)
})

test('Breakers interrupt at zero without knocking bosses back and stagger resets',()=>{
  const p=seed(),b=new Battle(p,stageFor(p,10)),boss=b.foes[0],hero=b.allies[0]
  b.auto=true
  b.focusOn(hero,boss)
  assert.equal(boss.stagger,100)
  b.damage(hero,boss,10,{skill:true})
  assert.equal(boss.stagger,92)
  boss.cast={v:hero,release:1}
  boss.stagger=8
  b.damage(hero,boss,10,{skill:true})
  assert.equal(boss.stun,2.5)
  assert.equal(boss.vx,0)
  assert.equal(boss.cast,null)
  assert.equal(boss.stagger,0)
  b.time=2.5;b.tick()
  assert.equal(boss.stagger,100)
  boss.hp=0;b.tick()
  assert.equal(hero.order,null)
})

test('Passive levels increase debuff strength independently of active and ultimate',()=>{
  const p=seed(true)
  assert.ok(trainSkill(p,3,'passive'))
  const b=new Battle(p,stageFor(p,10)),boss=b.foes[0]
  b.damage(b.allies[3],boss,100,{skill:true})
  assert.ok(Math.abs(boss.weakened-.023)<1e-8)
  assert.equal(boss.weakenedUntil,4)
  assert.deepEqual(p.heroes[3].skillLevels,{active:1,ultimate:1,passive:2})
})

test('First clear grants chapter gems on all 60 floors, including milestones',()=>{
  const p=seed()
  for(let floor=1;floor<=60;floor++){
    const before=p.gems
    complete(p,stageFor(p,floor))
    assert.equal(p.gems-before,[100,200,350,600,1000,1750][Math.floor((floor-1)/10)])
    assert.equal(stageFor(p,floor).loot.gems,floor%5===0?[10,15,22,32,48,70][Math.floor((floor-1)/10)]:undefined)
  }
  assert.equal(p.gems,40000)
  delete p.tonic
  assert.equal(decodeSave(JSON.stringify(p)).tonic,0)
})

test('Treasury always pays Diamonds while Tower replay limits reset by day',()=>{
  const p=seed()
  p.clear=10
  for(let i=0;i<3;i++)complete(p,stageFor(p,1,1),()=>0)
  for(let i=0;i<5;i++)complete(p,stageFor(p,5))
  assert.equal(p.gems,164)
  const gold=p.gold
  complete(p,stageFor(p,1,1),()=>0)
  complete(p,stageFor(p,10))
  assert.ok(p.gold>gold)
  assert.equal(p.gems,202)
  assert.ok(stageFor(p,11).loot.gems)
  refresh(p,p.regen+86400000)
  assert.ok(stageFor(p,1,1).ranges.gems)
  assert.equal(stageFor(p,5).loot.gems,10)
})

test('Old presets keep the active party and only unclaimed heroes elsewhere',()=>{
  const old=seed(true)
  old.parties=[[2,0,1,3,4],[0,2,3,4,null],[2,0,4,1,3]]
  old.preset=1
  const p=decodeSave(JSON.stringify(old))
  assert.deepEqual(p.parties,[[null,null,1,null,null,null],[0,2,3,4,null,null],Array(6).fill(null)])
  assert.equal(switchSlot(p,5,1),false)
  assert.ok(switchSlot(p,5,1,true))
  assert.equal(p.parties[0][2],null)
  assert.equal(switchSlot(p,4,6),false)
  assert.equal(party(p)[5],1)
  assert.deepEqual(decodeSave(JSON.stringify(p)),p)
  p.preset=2
  assert.equal(stageFor(p,10).drop,null)
  assert.throws(()=>new Battle(p,stageFor(p)),/party size/)
})

test('Middle front guards the rear and expanded enemy waves have nine unique positions',()=>{
  const p=seed(true)
  assert.ok(switchSlot(p,5,2))
  party(p)[1]=null
  const b=new Battle(p,{...stageFor(p,1),ids:Array(9).fill(0)})
  const tank=b.allies.find(h=>h.slot===5)
  assert.ok(tank.x>b.allies.find(h=>h.slot===3).x)
  assert.equal(new Set(b.foes.map(m=>[m.x,m.y].join())).size,9)
  assert.throws(()=>b.spawnWave(Array(10).fill(0)),/nine slots/)
  assert.equal(b.target({...b.foes[0],ranged:true}),tank)
})

test('Auto formation protects other parties, excludes miners and respects Daily fatigue rules',()=>{
  const p=seed(),now=1000
  const miner=grantHero(p,'brann'),reserved=grantHero(p,'lio')
  miner.mine={start:now}
  p.parties[2][0]=reserved.instanceId
  Object.assign(p.heroes[7],{fatigue:100,restUntil:now+100})
  const before=JSON.stringify(p)
  assert.deepEqual(autoFormation(p,false,now),[null,null,null,null,null,6])
  const ready=[null,null,null,7,null,6]
  assert.deepEqual(autoFormation(p,true,now),ready)
  assert.deepEqual(autoFormation(p,false,now+100),ready)
  assert.equal(JSON.stringify(p),before)
  p.parties[0]=ready
  const b=new Battle(p,stageFor(p,1))
  while(!b.result&&b.time<122)b.step(1/60)
  assert.equal(b.result,'Victory')
  p.preset=1
  assert.equal(autoFormation(p),null)
})

test('Auto formation places Cassian ahead of ranged Mages while preserving his Mage gear',()=>{
  const p=seed(),id=grantHero(p,'cassian').instanceId,other=grantHero(p,'elian').instanceId
  const slots=autoFormation(p)
  assert.ok([5,0,1].includes(slots.indexOf(id)))
  assert.ok([2,3,4].includes(slots.indexOf(other)))
  assert.equal(definitionOf(p,id).class,'Mage')
  assert.ok(canEquip(p,{role:'Mage',slot:0,rarity:1},id))
})

test('Auto formation selects a stable five and keeps guards ahead of ranged heroes',()=>{
  const p=seed(true)
  const slots=autoFormation(p)
  assert.deepEqual(autoFormation(p),slots)
  const ids=slots.filter(id=>id!==null)
  assert.equal(new Set(ids).size,5)
  assert.equal(slots.length,6)
  assert.equal(definitionOf(p,slots[5]).class,'Tank')
  assert.equal(definitionOf(p,slots[3]).class,'Support')
  const bench=Object.values(p.heroes).find(h=>!ids.includes(h.instanceId))
  bench.level=30
  assert.ok(autoFormation(p).includes(bench.instanceId))
})

test('4★ summon weights persist, never stack and leave rarity odds unchanged',()=>{
  let p=decodeSave(JSON.stringify(seed()))
  p.gems=100000
  const pull=(rarity,choice)=>{
    const rolls=[rarity,choice]
    const [item]=summon(p,1,()=>rolls.shift())
    return p.heroes[item.id].heroDefinitionId
  }
  assert.equal(pull(0,.10),'elian')
  assert.equal(pull(0,.095),'elian')
  assert.equal(pull(.999,0),'guanyu')
  p=decodeSave(JSON.stringify(p))
  assert.equal(p.lastEliteId,'elian')
  const counts={}
  for(let i=0;i<885;i++){
    p.lastEliteId='elian'
    const id=pull(0,(i+.5)/885)
    counts[id]=(counts[id]||0)+1
  }
  assert.deepEqual(counts,{elian:85,arthur:100,savyra:100,alsar:100,nerissa:100,gideon:100,cassian:100,khunphaen:100,kimyushin:100})
  p.lastEliteId='elian'
  p.eliteMisses=75
  assert.equal(pull(.049,.12),'arthur')
  assert.equal(p.lastEliteId,'arthur')
  p.eliteMisses=89
  assert.equal(pull(.5,.10),'elian')
  assert.equal(p.lastEliteId,'elian')
})
test('4★ summon weights update within paid and ticket batches',()=>{
  const p=seed()
  p.gems=1000;p.events={tickets:1}
  for(const ticket of [false,true]){
    const rolls=[0,.10,0,.10,...Array(16).fill(.5)]
    const items=summon(p,10,()=>rolls.shift(),ticket)
    assert.deepEqual(items.slice(0,2).map(i=>p.heroes[i.id].heroDefinitionId),['elian','arthur'])
    assert.equal(p.lastEliteId,'arthur')
  }
})
test('Divine soft pity is independent, persists and caps without a guarantee',()=>{
  let p=seed()
  p.eliteMisses=75;p.pityRemaining=4
  delete p.divineMisses
  p=decodeSave(JSON.stringify(p))
  assert.deepEqual([p.divineMisses,p.eliteMisses,p.pityRemaining],[0,75,4])
  for(const [pull,rate] of [[350,.2],[351,.5],[375,.5],[376,1],[400,1],[401,2],[425,2],[426,5],[449,5],[450,15],[600,15]]){
    p.divineMisses=pull-1
    for(const elite of [75,89])for(const left of [1,4]){
      p.eliteMisses=elite;p.pityRemaining=left
      const odds=summonOdds(p)
      assert.equal(odds[4],rate)
      assert.equal(odds[3],elite===89?100-rate:5)
      assert.ok(Math.abs(odds.reduce((a,b)=>a+b)-100)<1e-9)
    }
  }
  p.gems=200
  assert.equal(summon(p,1,()=>.84999)[0].star,4)
  p=decodeSave(JSON.stringify(p))
  assert.equal(p.divineMisses,600)
  assert.equal(summon(p,1,()=>.85)[0].star,5)
  assert.equal(p.divineMisses,0)
  p.events={tickets:1};p.divineMisses=448;p.pityRemaining=10
  assert.deepEqual(summon(p,10,()=>.9,true).map(r=>r.star),[1,5,1,1,1,1,1,1,1,3])
  assert.equal(p.divineMisses,8)
})
test('Guan Yu has a base 0.2% slot on singles, tickets and both guarantees',()=>{
  let p=seed()
  p.gems=500
  const roll=x=>summon(p,1,()=>x)[0]
  assert.equal(roll(.997999).star,1)
  p.eliteMisses=77;p.pityRemaining=1
  const item=roll(.998)
  assert.equal(item.star,5)
  assert.equal(p.heroes[item.id].heroDefinitionId,'guanyu')
  assert.equal(capFor(p.heroes[item.id]),40)
  p=decodeSave(JSON.stringify(p))
  assert.equal(p.eliteMisses,78)
  assert.equal(p.pityRemaining,10)
  p.eliteMisses=89
  assert.equal(roll(.997999).star,4)
  p.eliteMisses=89
  assert.equal(roll(.99999).star,5)
  assert.equal(p.eliteMisses,0)
  p.events={tickets:1}
  const result=summon(p,10,()=>.999,true)
  assert.equal(result.length,10)
  assert.ok(result.every(r=>r.id===item.id&&r.star===5))
  assert.equal(p.fragments.guanyu,11)
  assert.equal(p.events.tickets,0)
  assert.equal(p.gems,100)
})
test('4★ pity persists, guarantees pull 90 and resets inside a batch',()=>{
  let p=seed()
  delete p.eliteMisses
  p=decodeSave(JSON.stringify(p))
  assert.equal(p.eliteMisses,0)
  p.gems=10000
  for(let i=0;i<8;i++)summon(p,10,()=>.99)
  for(let i=0;i<5;i++)summon(p,1,()=>.99)
  p=decodeSave(JSON.stringify(p))
  assert.equal(p.eliteMisses,85)
  assert.deepEqual(summon(p,10,()=>.99).map(x=>x.star),[1,1,1,1,4,1,1,1,1,1])
  assert.equal(p.eliteMisses,5)
  assert.equal(p.pityRemaining,5)
  summon(p,1,()=>0)
  assert.equal(p.eliteMisses,0)
  assert.equal(p.pityRemaining,4)
})
test('4★ soft pity thresholds apply on the exact pull',()=>{
  const p=seed()
  p.gems=5000
  for(const [pull,rate] of [[70,1],[71,3],[75,3],[76,5],[80,5],[81,10],[85,10],[86,20],[89,20]]){
    for(const delta of [-.01,.01]){
      p.eliteMisses=pull-1
      assert.equal(summon(p,1,()=>(rate+delta)/100)[0].star===4,delta<0)
      assert.equal(p.eliteMisses,delta<0?0:pull)
    }
  }
})
