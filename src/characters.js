'use strict'
// Arena units, seconds of simulated time, and percentage points of crit chance.
const kits={
  Tank:    {reach:136,speed:228,crit:5, cost:24,cooldown:8,regen:3,parryCD:3.6,capacity:2},
  Warrior: {reach:130,speed:246,crit:14,cost:25,cooldown:5,regen:3,parryCD:5},
  Archer:  {reach:720,speed:162,crit:19,cost:24,cooldown:4,regen:3},
  Mage:    {reach:655,speed:144,crit:10,cost:40,cooldown:8,regen:4},
  Support: {reach:710,speed:156,crit:6, cost:32,cooldown:6,regen:4},
  Assassin:{reach:121,speed:310,crit:24,cost:30,cooldown:5,regen:3}
}

const progression = {
  caps: [null,[20,25,30,35,40,45],[25,30,35,40,45,50],[30,35,40,45,50,55],
    [35,40,45,50,55,60],[40,45,50,55,60,65]],
  ascensionGrowth:.04,
  resonance:[0,.01,.02,.03,.04,.05],
  ascensionCost:(star,next)=>({gold:500*next*star,shards:2*star+next-1}),
  requiredExp:level=>100+20*(level-1),
  victoryExp:stage=>stage.dungeon<0?30+stage.floor*5:50*stage.tier
}
const coefficients=(physicalAtk,physicalDef,magicAtk,magicDef,maxMp,healingPower)=>
  ({physicalAtk,physicalDef,magicAtk,magicDef,maxMp,healingPower})
const classScaling={
  Tank:     coefficients(.5,1,.25,.5,1,.25),
  Warrior:  coefficients(1,.5,.25,.25,1,.25),
  Assassin: coefficients(1,.25,.5,.25,1,.25),
  Archer:   coefficients(1,.25,.5,.25,1,.25),
  Mage:     coefficients(.25,.25,1.5,.75,2,.75),
  Support:  coefficients(.25,.25,1,1,3,1.5)
}
// Fixed deductions for the initial STR/INT already included in prototype totals.
// They stay constant when tuning classScaling.
const initialContributions={
  Tank:     coefficients(6,12,1,2,4,1),
  Warrior:  coefficients(12,6,1,1,4,1),
  Assassin: coefficients(12,3,2,1,4,1),
  Archer:   coefficients(12,3,2,1,4,1),
  Mage:     coefficients(1,1,18,9,24,9),
  Support:  coefficients(1,1,12,12,36,18)
}
const classAI={
  Assassin:{priority:['Support','Mage','Archer'],flank:true,preferRanged:true}
}
const classArt={Warrior:0,Archer:1,Tank:2,Mage:3,Support:4,Assassin:5}
const rarityStyle=['','Common Folk','Mercenary','Veteran','Elite','Legend']

// HP, primary damage, physical defense, seconds per attack, passive, passive bonus.
// Active and ultimate tuning is shared with the existing battle simulator.
const heroKits={
  brann: [642,20,19,1.8,'Wooden Guard',{physicalDef:2},{barrier:.14}],
  mara:  [620,21,20,1.8,'River Stance',{hp:25},{intercept:3}],
  oren:  [680,19,18,1.9,'Burden Bearer',{hp:30},{recover:.13}],
  tilda: [625,21,18,1.7,'Sure Footing',{evasion:6},{protectWeakest:true}],
  dain:  [475,31,12,1.55,'Oak Grip',{str:2},{hits:1,factor:3.5}],
  kessa: [465,31,12,1.55,'Millstone',{physicalAtk:2},{hits:1,stun:1.1}],
  pell:  [438,27,11,1.32,'Quick Hands',{attackSpeed:.05},{hits:3,pull:110}],
  yara:  [455,29,12,1.4,'Light Guard',{evasion:4},{counter:6,parryBoost:2}],
  nera:  [324,32,8,1.32,'Natural Prodigy',{criticalRate:4,evasion:5},{factor:4.3}],
  lio:   [312,28,8,1.25,'Watchful Eye',{criticalRate:3},{mark:5}],
  fenna: [323,32,8,1.5,'Steady Aim',{accuracy:10},{hits:1,factor:3.8,delay:.55}],
  garrick:[680,22,21,1.8,'Road Guard',{physicalDef:2},{barrier:.14}],
  sella:  [648,23,20,1.7,'Steadfast',{shieldStrength:5},{protectWeakest:true}],
  rovan:  [485,32,13,1.4,'Sword Practice',{str:2},{hits:3,factor:3.45}],
  marek:  [506,34,12,1.6,'Splitter',{physicalAtk:2},{hits:1,factor:3.6,armorBreak:5}],
  silas:  [350,34,9,1.34,'Bounty Seal',{criticalRate:3},{mark:5,execute:true}],
  veyra:  [338,32,9,1.28,'Night Steps',{evasion:7},{poison:3,factor:3.4}],
  briska: [325,32,9,1.45,'Steel Bolt',{accuracy:8},{hits:1,factor:3.6,pierce:.5,single:true}],
  tarek:  [348,30,10,1.35,'Tracker',{criticalRate:3},{stun:1,eliteBonus:.3}]
}
function skillKit(role,active,ultimate,options={},effect,bonus){
  const scaling=role==='Support'?'healingPower':role==='Mage'?'magicAtk':'physicalAtk'
  const defaults={
    Tank:[2.5,'Taunt for 5s and halve incoming damage.','Reduce party damage taken by 65% for 7s.'],
    Warrior:[3,'Strike and counter incoming hits.','Cleave all enemies.'],
    Assassin:[4,'Backstab a priority target.','Deliver a heavy blow to a priority target.'],
    Archer:[3,'Shoot the weakest enemy.','Volley against all enemies.'],
    Mage:[1.65,'Stun all enemies.','Freeze the field.'],
    Support:[6,'Heal one ally.','Heal and empower the party.']
  }
  const extra=options.armorBreak?' Reduce physical defense by 30% for 5s.':
    options.poison?' Poison for 3s.':options.pierce?' Ignore half the target’s physical defense.':
    options.eliteBonus?' Trap for 1s. Deal 30% more to elites and bosses.':options.intercept?' Intercept hits on the weakest ally for 3s.':options.barrier?' Gain a 14% max HP barrier.':options.protectWeakest?' Guard the weakest ally for 3s.':
    options.recover?' Recover 13% max HP.':options.stun?' Stagger for 1.1s.':options.pull?' Pull the target closer.':
    options.parryBoost?' Shorten parry recovery.':options.mark?' Mark for 10% more damage for 5s.':options.delay?' Charge for 0.55s.':''
  const [factor,description,finisher]=defaults[role]
  return {
    active:{name:active,scaling,factor,hits:['Warrior','Archer'].includes(role)?2:1,
      counter:role==='Warrior'?4:0,stun:role==='Mage'?1.4:0,...options,description:effect||description+extra},
    ultimate:{name:ultimate,execute:options.execute,single:options.single,target:options.ultimateTarget,scaling:role==='Tank'?'shieldStrength':scaling,
      factor:options.single?9:({Tank:.65,Assassin:11,Support:10})[role]??5,hits:1,stun:role==='Mage'?3:0,description:bonus||(options.execute?'Deal 40% more damage below 35% HP.':options.single?'Burst against the weakest enemy.':finisher)}
  }
}
function freezeContent(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.values(value).forEach(freezeContent)
    Object.freeze(value)
  }
  return value
}
function defineHero(data,profile,skillReferences,artIndex=classArt[data.class]){
  const role=data.class,kit=kits[role],offset=initialContributions[role]
  const [hp,atk,def,rate,passive,boost={}]=profile
  const magic=['Mage','Support'].includes(role)
  const str=magic?4:12,int=magic?12:4
  const rarity=1+.065*(data.originStar-1)
  // Apply the rarity premium before deducting starting STR and INT contributions.
  const baseAttributes={
    hp:hp*rarity,str,int,physicalAtk:(magic?12:atk)*rarity-offset.physicalAtk,
    physicalDef:def*rarity-offset.physicalDef,magicAtk:(magic?atk:10)*rarity-offset.magicAtk,
    magicDef:def*rarity+6-offset.magicDef,maxMp:100-offset.maxMp,
    healingPower:(magic?atk:6)*rarity-offset.healingPower,attackSpeed:1/rate,
    mpRegen:kit.regen,criticalRate:kit.crit,criticalDamage:160,accuracy:100,evasion:0,
    healingBonus:0,shieldStrength:0,cooldownReduction:0,threat:role==='Tank'?150:72
  }
  const growthAttributes=Object.fromEntries(Object.entries(baseAttributes).map(([key,n])=>
    [key,['hp','str','int','physicalAtk','physicalDef','magicAtk','magicDef','healingPower'].includes(key)?n*(.082+.004*(data.originStar-1)):0]))
  const folder='assets/heroes/'+data.id+'/'
  const card=data.original?'assets/hero'+artIndex+'.webp':folder+'card.webp'
  const preview=data.id==='original-alden'?'example/Alden_ Three-Star Crimson Swordmaster.png':
    data.original?card:folder+'preview.webp'
  const battle=data.original?
    {motion:'assets/motion.webp',actions:'assets/actions.webp',column:artIndex}:
    {motion:folder+'motion.webp',actions:folder+'actions.webp',column:0,
      contact:({briska:3,garrick:2,marek:2,rovan:2,oren:2,yara:2,silas:2,veyra:3})[data.id]}
  return freezeContent({...data,baseAttributes,growthAttributes,statCoefficients:classScaling[role],skillReferences,
    passiveReference:{name:passive||role+' training',bonus:boost},
    visualReferences:{camera:'eye-level',focus:'50% 50%',style:data.original?'Original':rarityStyle[data.originStar]},
    assetReferences:{card,profile:card,preview,battle}})
}
const originalDefinitions=originalRoster.map(([name,role,title,originStar,hp,atk,def,rate,skill,ult,effect,bonus,color],index)=>
  defineHero({id:'original-'+name.toLowerCase(),name,class:role,title,originStar,original:true,color,
    originWorld:'Skybound Spire',lore:title+' of the founding company.',personality:'',appearanceDescription:'Original portrait and sprite in docs/art.md.'},
    [hp,atk,def,rate],skillKit(role,skill,ult,{ultimateTarget:role==='Assassin'?'weakest':undefined},effect,bonus),index))
const summonedDefinitions=summonedRoster.map(([id,name,title,role,originStar,originWorld,personality,appearanceDescription,lore,gameplay,skill,ult])=>{
  const profile=heroKits[id]
  return defineHero({id,name,title,class:role,originStar,originWorld,personality,appearanceDescription,lore,gameplay,
    color:originalDefinitions[classArt[role]].color,original:false},profile,skillKit(role,skill,ult,profile[6]))
})
const definitions=freezeContent(Object.fromEntries([...originalDefinitions,...summonedDefinitions].map(h=>[h.id,h])))
const definitionOf=(p,id)=>definitions[p.heroes[id]?.heroDefinitionId]
function capFor(h){
  const cap=progression.caps[definitions[h.heroDefinitionId].originStar][h.ascensionRank]
  return Math.max(cap,h.legacyLevelCap||0)
}

function createInstance(heroDefinitionId,instanceId,createdAt=Date.now()){
  if(!Object.hasOwn(definitions,heroDefinitionId))throw Error('Unknown hero definition')
  return {instanceId,heroDefinitionId,level:1,experience:0,ascensionRank:0,resonanceRank:0,
    skillLevels:{active:1,ultimate:1},equipmentIds:Array(7).fill(null),createdAt}
}
function grantHero(p,definitionId){
  const h=createInstance(definitionId,p.nextInstanceId)
  p.heroes[h.instanceId]=h
  p.nextInstanceId++
  return h
}
function grantExperience(h,amount){
  if(!Number.isSafeInteger(amount)||amount<=0||h.level>=capFor(h))return
  h.experience+=amount
  while(h.level<capFor(h)&&h.experience>=progression.requiredExp(h.level)){
    h.experience-=progression.requiredExp(h.level)
    h.level++
  }
  if(h.level>=capFor(h))h.experience=0
}
function ascensionCost(h){
  const star=definitions[h.heroDefinitionId].originStar
  return h.ascensionRank+1<progression.caps[star].length?progression.ascensionCost(star,h.ascensionRank+1):null
}
function ascend(p,id){
  const h=p.heroes[id],cost=h&&ascensionCost(h)
  if(!cost||Object.entries(cost).some(([k,n])=>!(p[k]>=n)))return false
  for(const [k,n] of Object.entries(cost))p[k]-=n
  h.ascensionRank++
  return true
}
function fusionBlock(p,primaryId,duplicateId){
  const a=p.heroes[primaryId],b=p.heroes[duplicateId]
  if(!a||!b||a===b||a.heroDefinitionId!==b.heroDefinitionId)return 'Choose an identical duplicate.'
  if(a.resonanceRank>=progression.resonance.length-1)return 'Maximum resonance reached.'
  if(p.avatar===b.instanceId||p.parties.some(team=>team.includes(b.instanceId)))return 'Remove the copy from your avatar and all parties first.'
  if(b.equipmentIds.some(id=>id!==null))return 'Unequip the copy first.'
  return ''
}
function fuse(p,primaryId,duplicateId){
  if(fusionBlock(p,primaryId,duplicateId))return false
  delete p.heroes[duplicateId]
  p.heroes[primaryId].resonanceRank++
  return true
}

function derivedStats(def,h){
  const s={},growth=(h.level-1)*(1+progression.ascensionGrowth*h.ascensionRank)
  const mult=1+progression.resonance[h.resonanceRank]
  for(const [key,base] of Object.entries(def.baseAttributes)){
    s[key]=base+growth*def.growthAttributes[key]+(def.passiveReference.bonus[key]||0)
    if(['hp','str','int','physicalAtk','physicalDef','magicAtk','magicDef','maxMp','healingPower'].includes(key))s[key]*=mult
  }
  for(const [key,coefficient] of Object.entries(def.statCoefficients)){
    s[key]+=(key==='physicalAtk'||key==='physicalDef'?s.str:s.int)*coefficient
  }
  return s
}
