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
  caps: [null,...[20,25,30,35,40].map(start=>Array.from({length:7},(_,rank)=>start+5*rank))],
  ascensionGrowth:.04,
  resonance:[0,.015,.03,.045,.06,.075],
  fragmentCosts:[1,1,1,2,2],
  skillRanks:{passive:1,active:3,ultimate:4},
  skillMax:15,
  ascensionCost:(star,next)=>({gold:250*next*(next+1)*star,shards:2*star+next*(next-1)/2}),
  requiredExp:level=>100+20*(level-1),
  victoryExp:(stage,p)=>Math.round((stage.dungeon<0?(30+stage.floor*5)*towerRewards.training[stage.chapter]:dailyExp(stage.tier,p))*(1+.05*p.city[6]))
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
const rarityStyle=['','Common Folk','Mercenary','Veteran','Elite','Divine']

// HP, primary damage, physical defense, seconds per attack, passive, passive bonus.
// Active and ultimate tuning is shared with the existing battle simulator.
const heroKits={
  kimyushin:[350,35,9,1.32,'Oath of the Hwarang',{},{
    element:'Fire',basicName:'Royal Arrow',cost:30,cooldown:6,hits:1,factor:3.5,duration:.84,delay:.84*.34,
    command:{seconds:5,bonus:.25},
    activeText:'Gain 1 Phoenix Feather. Mark the target on hit for 5s. Feather hits deal 25% more damage to it. Prioritize bosses, minibosses, elites, then the foe with the most HP.'
  }],
  khunphaen:[375,36,10,1.3,'Spirit Resonance',{},{
    element:'Spirit',basicName:'Enchanted Blade',reach:142,factor:3.5,delay:.18,duration:.54,
    phantom:{seconds:4,echo:.5,evasion:25,dodgeTime:3},
    activeText:'Blink behind a priority foe and slash. Against large bosses, keep your position if in range or blink to an open spot. Gain 25 Evasion for 3s. A shadow repeats your basic hits at 50% Physical ATK for 4s.'
  }],
  guanyu:[500,36,14,1.64,'Azure Dragon Spirit',{},{
    element:'Divine',basicName:'Crescent Slash',melee:true,reach:165,scope:'area',hits:1,counter:0,
    fang:true,factor:5.5,awakenedFactor:7.5,cost:30,cooldown:6,radius:105,delay:.42,duration:.82,
    activeText:'Drive the guandao into a small area (radius 105), reducing Physical DEF by 20% for 5s. Awakening strengthens the thrust.'
  }],
  pippa:[320,23,9,1.62,'Emergency Dose',{},{
    basicName:'Flask Toss',scaling:'magicAtk',factor:2.5,travel:true,armorBreak:5,cost:30,cooldown:8,
    activeText:'Throw a flask at one enemy, reducing physical defense by 30% for 5s.'
  }],
  cassian:[410,38,11,1.48,'Static Charge',{},{
    element:'Lightning',basicName:'Blade Wand',melee:true,reach:152,speed:232,scope:'single',
    chain:true,hits:3,factor:5.1,stun:0,cost:35,cooldown:7,delay:.16,interval:.18,duration:.62,
    activeText:'Strike a nearby foe and jump twice to other enemies. With two foes, return to the first. A lone foe takes all three hits.'
  }],
  gideon:[710,24,22,1.72,'Sacred Resolve',{},{
    element:'Light',basicName:'Mace Strike',scope:'party',cost:30,cooldown:10,
    aegis:true,factor:10,shieldTime:5,
    activeText:'Shield all allies for 5s based on Gideon’s max HP. Shields refresh without stacking. Divine Avatar doubles the shield.'
  }],
  nerissa:[345,24,10,1.75,'Ocean’s Embrace',{},{
    element:'Water',basicName:'Aqua Orb',blessing:true,cost:35,cooldown:10,factor:15,speedBonus:.10,durationBuff:6,
    activeText:'Boost the highest-DPS teammate for 6s (+15% damage, +10% basic attack speed). Use estimated DPS before the first hit.'
  }],
  renji:[355,34,9,1.29,'Swallow Step',{evasion:4},{melee:true,activeText:'Slash a nearby priority target with a hooked dagger.'}],
  zarek:[326,21,9,1.62,'Sea Breeze',{evasion:3},{factor:4,activeText:'Heal the ally with the lowest HP percentage.'}],
  finn:[310,30,8,1.23,'Sea Legs',{evasion:6},{hits:2,activeText:'Slash a priority target twice.'}],
  scarlett:[333,31,10,1.45,'Powder Charge',{physicalAtk:2},{hits:1,factor:3.6,activeText:'Fire a pistol at the weakest enemy.'}],
  boran:[670,23,20,1.85,'Iron Hide',{physicalDef:2},{}],
  drazek:[495,31,13,1.48,"Rocco's Eye",{},{pull:110,counter:0,activeText:'Hook a non-boss closer and slash twice. Bosses take both hits without moving.'}],
  elian:  [310,42,7,1.58,'Refraction',{criticalRate:4},{element:'Light',beam:true,scope:'single',factor:4.8,stun:0,
    activeText:'Fire a narrow beam of light at one enemy. Other enemies in its path are unharmed.'}],
  arthur: [500,34,14,1.46,'Sunforged Aegis',{shieldStrength:5},{element:'Light',melee:true,hits:2,factor:3.8,counter:0,
    activeText:'Cross two slashes of light on one nearby enemy. Each hit charges Sunforged Aegis.'}],
  savyra:[440,38,11,1.48,'Diamond Edge',{criticalRate:4},{element:'Light',melee:true,scope:'area',hits:1,counter:0,
    factor:4.2,lineLength:720,halfWidth:90,delay:.4,duration:.74,activeText:'Aim through a nearby enemy. After 0.4s, pierce all enemies in a 720-unit line of light.'}],
  alsar: [470,36,12,1.5,'Crushing Weight',{},{element:'Gravity',melee:true,scope:'area',hits:1,counter:0,
    factor:3.2,radius:285,halfAngle:Math.PI*5/12,delay:.19,duration:.56,drawTime:.24,
    activeText:'Sweep a 150° arc in front of you. Pull enemies within 285 units to the center. Bosses resist the pull.'}],
  brann: [642,20,19,1.8,'Wooden Guard',{physicalDef:2},{barrier:.14}],
  mara:  [620,21,20,1.8,'River Stance',{hp:25},{intercept:3}],
  oren:  [680,19,18,1.9,'Burden Bearer',{hp:30},{recover:.13}],
  tilda: [625,21,18,1.7,'Sure Footing',{evasion:6},{protectWeakest:true}],
  dain:  [475,31,12,1.55,'Oak Grip',{str:2},{hits:1,factor:3.5,counter:0,melee:true,activeText:'Chop one enemy in melee range.'}],
  kessa: [465,31,12,1.55,'Millstone',{physicalAtk:2},{hits:1,stun:1.1,counter:0,melee:true,activeText:'Stagger one enemy for 1.1s.'}],
  pell:  [438,27,11,1.32,'Quick Hands',{attackSpeed:.05},{hits:3,pull:110,counter:0,activeText:'Hook one enemy and pull it closer.'}],
  yara:  [455,29,12,1.4,'Light Guard',{evasion:4},{counter:6,parryBoost:2,melee:true}],
  nera:  [324,32,8,1.32,'Natural Prodigy',{criticalRate:4,evasion:5},{factor:4.3}],
  lio:   [312,28,8,1.25,'Watchful Eye',{criticalRate:3},{mark:5}],
  fenna: [323,32,8,1.5,'Steady Aim',{accuracy:10},{hits:1,factor:3.8,delay:.55}],
  garrick:[680,22,21,1.8,'Road Guard',{physicalDef:2},{barrier:.08}],
  sella:  [648,23,20,1.7,'Steadfast',{shieldStrength:5},{protectWeakest:true}],
  rovan:  [485,32,13,1.4,'Sword Practice',{str:2},{hits:3,factor:3.45,melee:true,counter:0,activeText:'Slash one enemy three times.'}],
  marek:  [506,34,12,1.6,'Splitter',{physicalAtk:2},{hits:1,factor:3.6,armorBreak:5,melee:true,counter:0,activeText:'Reduce one enemy’s physical defense by 30% for 5s.'}],
  silas:  [350,34,9,1.34,'Bounty Seal',{criticalRate:3},{mark:5,execute:true}],
  veyra:  [338,32,9,1.28,'Night Steps',{evasion:7},{poison:3,factor:3.4}],
  briska: [325,32,9,1.45,'Steel Bolt',{accuracy:8},{hits:1,factor:3.6,pierce:.5}],
  tarek:  [348,30,10,1.35,'Tracker',{criticalRate:3},{stun:1,eliteBonus:.3}]
}
// Target scope is explicit for every recruit. Originals retain their own kits.
const selfGuard={scope:'self',factor:.78,description:'Reduce own damage taken by 78% for 7s.'}
const partyGuard={scope:'party',factor:.65,description:'Reduce party damage taken by 65% for 7s.'}
const singleUltimate=(factor,description,extra={})=>({scope:'single',factor,description,...extra})
const recruitUltimates={
  kimyushin:singleUltimate(11,'Rain 6 feathers on one foe, then spend stored feathers to empower a Phoenix Arrow. Nearby enemies take 40% of the final hit.',{
    duration:2.5,hits:7,phoenix:{first:.36,interval:.057,release:.62,impact:.86,bonus:1.5,radius:155,splash:.4,retain:0}
  }),
  khunphaen:singleUltimate(12,'Strike the weakest foe once, ignoring 35% Physical DEF. Deal up to 40% more damage based on missing HP. A kill refunds 50% Energy.',
    {target:'weakest',pierce:.35,execution:{bonus:.4,refund:.5},delay:.6,duration:1.1}),
  guanyu:{energyCost:100,duration:3,wrath:{slash:1.55,wave:2.25,primary:4},factor:8,pierce:.3,stun:1.5,
    description:'Become immune for 3s. Slash the target, then Qinglong bites all foes and stuns non-bosses for 1.5s. Ignore 30% Physical DEF. Awaken for 10s when the attack ends.'},
  pippa:{factor:7,duration:1.55,cocktail:1,haste:{bonus:.05,duration:4},
    description:'Shake a large test tube for 1s. Healing fireworks restore HP to all allies and increase basic attack speed by 5% for 4s.'},
  cassian:{initialEnergy:50,scope:'area',radius:320,hits:9,factor:12,stun:1.5,duration:4,
    storm:{start:1.2,interval:.25,bolts:8,factor:1,finish:3.2,reduction:.7},
    description:'Rise for 4s, immune to control and taking 70% less damage. Call down 8 lightning strikes within 320 units, then a final bolt that stuns non-bosses for 1.5s.'},
  gideon:{scope:'self',scaling:'physicalAtk',factor:1.5,
    avatar:{seconds:8,speed:.3,power:4,reach:155},
    description:'Become immune to damage and control for 8s. Reset Holy Aegis, draw enemies and gain 30% attack speed. Basic attacks deal 4× Physical ATK in an area. Every third swing adds a divine mace strike.'},
  nerissa:{energyCost:120,duration:2.5,factor:11,hymn:{start:1.5,range:900,initial:5,regen:1.5,ticks:4},
    description:'Sing for 2.5s. Sweep the first 75% of the arena without damage, pushing foes 220 units, elites 110, and bosses or minibosses 55. Heal all allies for 5× Healing Power, then 1.5× each second for 4s.'},
  renji:singleUltimate(11,'Circle one nearby enemy and slash eight times. The cuts stop when the target falls.',
    {flurry:true,hits:8,delay:.22,interval:.1,duration:1.12}),
  zarek:singleUltimate(4,'Fire two pistol shots at one enemy. All allies attack 5% faster for 4s. Recasting refreshes the duration.',{
    scaling:'magicAtk',hits:2,travel:true,haste:{bonus:.05,duration:4}
  }),
  finn:singleUltimate(9,'Blind one priority target for 2s (-40 accuracy) and strike three times.',{hits:3,blind:2}),
  scarlett:{scope:'area',factor:5,radius:155,description:'Explode a shell within 155 units of the weakest enemy.'},
  boran:{scope:'area',scaling:'physicalAtk',factor:3,radius:170,stun:1,description:'Slam the anchor within 170 units of Boran. Stun non-bosses for 1s.'},
  drazek:{scope:'area',factor:4.5,radius:210,hits:5,interval:.16,duration:1.1,description:'Fire five cannonballs at the target’s position. Each hits enemies within 210 units.'},
  elian:{scope:'area',factor:5.6,stun:1.5,description:'Call down pillars of light on all enemies. Stun non-bosses for 1.5s.'},
  arthur:{scope:'area',factor:6.8,radius:175,stun:1,description:'Mark a target’s position. After 0.4s, strike within 175 units of the mark and stun non-bosses for 1s.'},
  savyra:{scope:'area',factor:10,hits:9,lineLength:720,halfWidth:90,delay:2.4,duration:2.7,
    barrage:{start:.7,interval:.15,count:8,factor:.75},
    description:'Strike one nearby enemy 8 times, then pierce all enemies along the original line. Each hit can crit independently.'},
  alsar:{scope:'area',factor:7.5,radius:225,delay:1,duration:1.54,drawTime:1,
    description:'Pull all non-bosses toward the target’s position for 1s. Slam within 225 units, consuming Gravity for an extra 0.3× Physical ATK per stack.'},
  brann:selfGuard,mara:partyGuard,oren:selfGuard,tilda:partyGuard,
  dain:singleUltimate(6.5,'Deliver one crushing blow in melee range.'),
  kessa:singleUltimate(6,'Smash one enemy and stagger it for 1.5s.',{stun:1.5}),
  pell:singleUltimate(6,'Pull one enemy in and strike three times.',{hits:3,pull:110}),
  yara:singleUltimate(5.5,'Strike one enemy and ready your parry 3s sooner.',{parryBoost:3}),
  nera:singleUltimate(11,'Backstab one priority target.'),
  lio:singleUltimate(6.5,'Shoot a marked enemy first, otherwise target the weakest.',{target:'marked'}),
  fenna:singleUltimate(7,'Charge for 0.55s and fire one arrow at the weakest enemy.',{delay:.55}),
  garrick:selfGuard,sella:partyGuard,
  rovan:singleUltimate(7.5,'Land four consecutive hits on one enemy.',{hits:4}),
  marek:{scope:'area',factor:5,description:'Cleave all enemies with a sweeping axe strike.'},
  silas:singleUltimate(11,'Execute one priority target. Deal 40% more damage below 35% HP.',{execute:true}),
  veyra:singleUltimate(8.5,'Poison one priority target for 3s.',{poison:3}),
  briska:singleUltimate(9,'Fire a siege bolt at the weakest enemy.'),
  tarek:singleUltimate(7,'Prioritize an Elite, Miniboss or Boss and deal 30% more damage to them.',{target:'elite',eliteBonus:.3})
}
const blessingDamage=(ability,level)=>(ability.factor+.5*(level-1))/100
const aegisPercent=(ability,level)=>+(ability.factor+.3*(level-1)).toFixed(1)
const skillLevelMultiplier=level=>1+(level-1)/10
// Only trained levels are persisted and charged for.
function effectiveSkills(hero){
  const levels={}
  for(const [key,rank] of Object.entries(progression.skillRanks)){
    levels[key]=Math.min(progression.skillMax,hero?.skillLevels[key]??1)+Number(hero?.resonanceRank>=rank)
  }
  return levels
}
const resonanceAwakenings={
  kimyushin:['Eternal Brotherhood','Keep 1 Phoenix Feather after Ultimate if any were stored'],
  elian:['Prism Focus','Active damage +4%'],
  arthur:['Solar Cross','Active damage +4%'],
  savyra:['Diamond Ray','Active damage +4%'],
  alsar:['Dense Core','Active damage +4%'],
  cassian:['Live Wire','Active damage +4%'],
  nerissa:['Lingering Tide','Active buff lasts 0.5s longer'],
  gideon:['Steadfast Faith','Holy Aegis lasts 0.5s longer'],
  khunphaen:['Twin Spirits','Shadow attacks deal 55% instead of 50% Physical ATK'],
  guanyu:['Enduring Dragon','Awakening after Ultimate lasts 11s instead of 10s']
}
function resonanceAwakening(def){
  return def.originStar>=4?resonanceAwakenings[def.id]:null
}
function effectiveKit(def,rank){
  const kit=def.skillReferences
  if(rank!==5||!resonanceAwakening(def))return kit
  const {active,ultimate}=kit
  switch(def.id){
    case 'kimyushin':return {...kit,ultimate:{...ultimate,phoenix:{...ultimate.phoenix,retain:1}}}
    case 'guanyu':return {...kit,ultimate:{...ultimate,awakeningSeconds:11,description:ultimate.description.replace('10s','11s')}}
    case 'khunphaen':return {...kit,active:{...active,phantom:{...active.phantom,echo:.55},description:active.description.replace('50%','55%')}}
    case 'gideon':return {...kit,active:{...active,shieldTime:active.shieldTime+.5,description:active.description.replace('5s','5.5s')}}
    case 'nerissa':return {...kit,active:{...active,durationBuff:active.durationBuff+.5,description:active.description.replace('6s','6.5s')}}
    default:return {...kit,active:{...active,factor:active.factor*1.04}}
  }
}
function skillKit(role,active,ultimate,options={},effect,bonus,finisherKit){
  const scaling=role==='Support'?'healingPower':role==='Mage'?'magicAtk':'physicalAtk'
  const defaults={
    Tank:[2.5,'Taunt for 5s and halve incoming damage.','Reduce party damage taken by 65% for 7s.'],
    Warrior:[3,'Strike a single enemy.','Cleave all enemies.'],
    Assassin:[4,'Backstab a priority target.','Deliver a heavy blow to a priority target.'],
    Archer:[3,'Shoot the weakest enemy.','Volley against all enemies.'],
    Mage:[1.65,'Stun all enemies.','Freeze the field.'],
    Support:[6,'Heal one ally.','Heal and empower the party.']
  }
  const extra=options.armorBreak?' Reduce physical defense by 30% for 5s.':
    options.poison?' Poison for 3s.':options.pierce?' Ignore half the target’s physical defense.':
    options.eliteBonus?' Trap for 1s. Deal 30% more to Elites, Minibosses and Bosses.':options.intercept?' Intercept hits on the weakest ally for 3s.':options.barrier?' Gain a '+Math.round(options.barrier*100)+'% max HP barrier.':options.protectWeakest?' Guard the weakest ally for 3s.':
    options.recover?' Recover 13% max HP.':options.stun?' Stagger for 1.1s.':options.pull?' Pull the target closer.':
    options.parryBoost?' Counter for 6s and reduce parry cooldown by 2s.':options.mark?' Mark for 10% more damage for 5s.':options.delay?' Charge for 0.55s.':''
  const [factor,description,finisher]=defaults[role]
  return {
    active:{name:active,scaling,factor,scope:role==='Mage'?'area':'single',hits:['Warrior','Archer'].includes(role)?2:1,
      counter:role==='Warrior'?4:0,stun:role==='Mage'?1.4:0,...options,description:options.activeText||effect||description+extra},
    ultimate:{name:ultimate,element:options.element,melee:options.melee,target:options.ultimateTarget,scaling:role==='Tank'?'shieldStrength':scaling,
      scope:['Tank','Support'].includes(role)?'party':role==='Assassin'?'single':'area',
      factor:({Tank:.65,Assassin:11,Support:10})[role]??5,hits:1,stun:role==='Mage'?3:0,
      description:bonus||finisher,...finisherKit}
  }
}
function freezeContent(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.values(value).forEach(freezeContent)
    Object.freeze(value)
  }
  return value
}
// Compound the base premium by tier, rounded once to whole percentage points.
// Growth is linear and always uses the hero's starting attributes.
function rarityRule(star){
  return {basePercent:Math.round(100*1.15**(star-1)),growthPercent:(82+5*(star-1))/10}
}
// A specialty is a quick guide to a kit, never a targeting restriction.
const traits={
  kimyushin:['DPS','hwarang'],
  khunphaen:['DPS','spiritOrb'],
  guanyu:['AoE','qinglong'],
  pippa:['Support','mend'],
  cassian:['AoE','staticCharge'],
  gideon:['Guard','sacredResolve'],
  nerissa:['Support','embrace'],
  renji:['DPS','finish'],
  zarek:['Support','mend'],
  finn:['DPS','finish'],scarlett:['AoE','opener'],boran:['Guard','fortify'],drazek:['Support','rocco'],
  elian:['DPS','refraction'],arthur:['Breaker','aegis'],savyra:['DPS','diamondEdge'],
  alsar:['AoE','gravity'],
  brann:['Guard','fortify'],mara:['Guard','weaken'],oren:['Guard','fortify'],tilda:['Guard','weaken'],
  dain:['Breaker','crush'],kessa:['Breaker','crush'],pell:['DPS','finish'],yara:['DPS','resolve'],
  nera:['DPS','finish'],lio:['Support','weaken'],fenna:['DPS','opener'],
  garrick:['Guard','fortify'],sella:['Guard','resolve'],rovan:['DPS','resolve'],marek:['Breaker','crush'],
  silas:['DPS','finish'],veyra:['DPS','opener'],briska:['Breaker','crush'],tarek:['Breaker','crush'],
  'original-alden':['AoE','resolve','Crimson Resolve'],'original-lyra':['AoE','opener','First Light'],
  'original-kael':['Guard','fortify','Citadel Oath'],'original-selene':['AoE','weaken','Fading Stars'],
  'original-aria':['Support','mend','Morning Prayer'],'original-ren':['DPS','finish','Silent Verdict']
}
const instincts={
  hwarang:['Gain 1 Phoenix Feather every 3 basic hits, up to 3. Each stored feather adds one hit based on Physical ATK. These hits can crit and grant no Energy.',30,1],
  spiritOrb:['Every fifth basic hit releases the Spirit Orb for extra damage based on Physical ATK. Only direct basic hits charge the orb.',250,10],
  qinglong:['Gain 1 Spirit on a basic hit and 2 on parry or Dragon Fang. Each grants 3% ATK and damage reduction. At 5, gain a dark jade aura for 10s with 30% ATK, 25% damage reduction, 20% attack speed and a second slash per basic attack.',60,3],
  staticCharge:['Start battle with 50 Energy. Every third basic hit on the same foe triggers Shock, dealing damage based on Magic ATK within 145 units.',150,5],
  sacredResolve:['Max HP restored every 5 incoming direct hits. Taunt nearby enemies for 2s.',4,.2],
  embrace:['Overhealing converted to a shield for 5s, capped at 10% of the recipient’s max HP',30,.5],
  rocco:['Every 8s Rocco marks one enemy for 5s, increasing damage from all allies',10,.3],
  gravity:['Basic attacks and Gravitational Cleave add 1 Gravity stack per hit. Each increases Alsar’s damage. At 5, explode for 1.5× Physical ATK within 145 units and reset.',5,.3],
  diamondEdge:['Extra damage when Dawnpiercer or the final thrust pierces at least two enemies',12,1],
  refraction:['Extra beam damage on consecutive hits against the same target',10,1],
  aegis:['Max HP as a barrier every third basic or Dawn Cross hit. Refreshes instead of stacking',6,.5],
  fortify:['Damage reduction below 50% HP',4,.6],
  weaken:['Reduces enemy attack damage for 4s on skill hits',2,.3],
  crush:['Extra damage to Elites, Minibosses and Bosses',5,1],
  finish:['Extra damage against enemies below 40% HP',6,1],
  resolve:['Extra damage while below 60% HP',6,1],
  opener:['Extra damage against enemies above 60% HP',5,.8],
  mend:['Extra healing for allies below 50% HP',6,1]
}
function passivePower(def,level){
  const [,base,step]=instincts[def.instinct]
  return +(base+step*(level-1)).toFixed(1)
}
const bonds=[
  {key:'dunfell',name:'Dunfell',pair:['brann','dain'],effect:'Brann & Dain gain 5% physical DEF and take 3% less damage below half HP.'},
  {key:'nehra',name:'Nehra',pair:['yara','lio'],effect:'Yara & Lio deal 5% more damage to marked enemies.'},
  {key:'skeld',name:'Skeld',pair:['tilda','fenna'],effect:'Tilda & Fenna gain 4% max HP.'},
  {key:'ilyros',name:'Ilyros',pair:['nera','silas'],effect:'Nera & Silas gain 3 points of crit chance.'},
  {key:'vanguard',name:'Vanguard',roles:['Tank','Warrior'],effect:'Tanks gain 6% threat and 4 pts shield strength. Warriors gain 4% physical ATK.'},
  {key:'watch',name:'Overwatch',roles:['Archer','Assassin'],effect:'Archers & Assassins gain 3% attack speed.'},
  {key:'dawn',name:'Dawnlight',roles:['Mage','Support'],effect:'Mages and Supports regenerate 0.25 extra MP/s.'}
]
function activeBonds(p){
  const team=party(p).filter(id=>id!==null).map(id=>definitionOf(p,id))
  return bonds.filter(b=>b.pair?b.pair.every(id=>team.some(h=>h.id===id)):b.roles.every(role=>team.some(h=>h.class===role)))
}
function applyBonds(unit,active){
  for(const b of active){
    if(!(b.pair?b.pair.includes(unit.heroDefinitionId):b.roles.includes(unit.role)))continue
    switch(b.key){
      case 'dunfell':unit.physicalDef*=1.05;unit.dunfell=true;break
      case 'nehra':unit.nehra=true;break
      case 'skeld':unit.hp=unit.max=Math.round(unit.max*1.04);break
      case 'ilyros':unit.crit+=3;break
      case 'vanguard':
        if(unit.role==='Tank'){unit.threat*=1.06;unit.shieldStrength+=4}
        else unit.atk=unit.physicalAtk=unit.physicalAtk*1.04
        break
      case 'watch':unit.rate/=1.03;break
      case 'dawn':unit.regen+=.25;break
    }
  }
}
function defineHero(data,profile,skillReferences,artIndex=classArt[data.class]){
  const role=data.class,kit=kits[role],offset=initialContributions[role]
  const [hp,atk,def,rate,passive,boost={}]=profile
  const magic=['Mage','Support'].includes(role)
  const str=magic?4:12,int=magic?12:4
  const {basePercent,growthPercent}=rarityRule(data.originStar)
  const rarity=basePercent/100
  // Apply the rarity premium before deducting starting STR and INT contributions.
  const baseAttributes={
    hp:hp*rarity,str,int,physicalAtk:(magic?12:atk)*rarity-offset.physicalAtk,
    physicalDef:def*rarity-offset.physicalDef,magicAtk:(magic?atk:10)*rarity-offset.magicAtk,
    magicDef:(def+6)*rarity-offset.magicDef,maxMp:100-offset.maxMp,
    healingPower:(magic?atk:6)*rarity-offset.healingPower,attackSpeed:1/rate,
    mpRegen:kit.regen,criticalRate:kit.crit,criticalDamage:160,accuracy:100,evasion:0,
    healingBonus:0,shieldStrength:0,cooldownReduction:0,threat:role==='Tank'?150:72
  }
  const growthAttributes=Object.fromEntries(Object.entries(baseAttributes).map(([key,n])=>
    [key,['hp','str','int','physicalAtk','physicalDef','magicAtk','magicDef','healingPower'].includes(key)?n*(growthPercent/100):0]))
  const folder='assets/heroes/'+data.id+'/'
  const card=data.original?'assets/hero'+artIndex+'.webp':folder+'card.webp'
  const preview=data.id==='original-alden'?'assets/alden-preview.png':
    data.original?card:folder+'preview.webp'
  const battle={motion:folder+'motion.webp',actions:folder+'actions.webp',column:0,
      contact:({renji:3,scarlett:3,briska:3,garrick:2,marek:2,rovan:2,oren:2,yara:2,silas:2,veyra:3})[data.id]}
  if(skillReferences.ultimate.hymn)battle.wave=folder+'wave.webp'
  const ult=skillReferences.ultimate
  if(ult.phoenix)battle.phoenix=folder+'phoenix.webp'
  if(ult.phoenix||ult.execution||ult.wrath||ult.cocktail||ult.hymn||ult.barrage||ult.avatar||ult.storm||data.id==='alsar')battle.ultimate=folder+'ultimate.webp'
  const [specialty,instinct,uniqueName]=traits[data.id]
  return freezeContent({...data,specialty,instinct,line:heroLines[data.id],baseAttributes,growthAttributes,statCoefficients:classScaling[role],skillReferences,
    passiveReference:{name:passive||uniqueName,bonus:boost},
    visualReferences:{camera:'eye-level',focus:'50% 50%',style:data.original?'Original':rarityStyle[data.originStar],
      bannerY:data.id==='savyra'||ult.execution?-79:data.originStar===4?-49:data.original?-58:-68},
    assetReferences:{card,profile:card,preview,battle,...(ult.wrath?{summonDragon:folder+'qinglong.webp'}:{})}})
}
const originalDefinitions=originalRoster.map(([name,role,title,originStar,hp,atk,def,rate,skill,ult,effect,bonus,color],index)=>
  defineHero({id:'original-'+name.toLowerCase(),name,class:role,title,originStar,original:true,color,
    ...foundingProfiles['original-'+name.toLowerCase()]},
    [hp,atk,def,rate],skillKit(role,skill,ult,{ultimateTarget:role==='Assassin'?'weakest':undefined},effect,bonus,
      name==='Aria'?{factor:6.5,energyCost:120}:undefined),index))
const summonedDefinitions=summonedRoster.map(([id,name,title,role,originStar,originWorld,personality,appearanceDescription,lore,gameplay,skill,ult])=>{
  const profile=heroKits[id]
  if(!recruitUltimates[id])throw Error('Missing ultimate for '+id)
  return defineHero({id,name,title,class:role,originStar,originWorld,personality,appearanceDescription,lore,gameplay,
    element:profile[6].element,color:({kimyushin:'#ffb22e',khunphaen:'#51ddff',guanyu:'#42ffbb',pippa:'#80ef76',cassian:'#6fcfff',gideon:'#ffcf46',nerissa:'#65edff',renji:'#ff594b',zarek:'#55dcb3',scarlett:'#ff9036',elian:'#ffe45e',arthur:'#ffb638',savyra:'#ff85be',alsar:'#bc87ff'})[id]||originalDefinitions[classArt[role]].color,
    original:false},profile,skillKit(role,skill,ult,profile[6],null,null,recruitUltimates[id]))
})
const definitions=freezeContent(Object.fromEntries([...originalDefinitions,...summonedDefinitions].map(h=>[h.id,h])))
const definitionOf=(p,id)=>definitions[p.heroes[id]?.heroDefinitionId]
function capFor(h){
  const cap=progression.caps[definitions[h.heroDefinitionId].originStar][h.ascensionRank]
  return Math.max(cap,h.legacyLevelCap||0)
}

function createInstance(heroDefinitionId,instanceId,createdAt=Date.now()){
  if(!Object.hasOwn(definitions,heroDefinitionId))throw Error('Unknown hero definition')
  return {instanceId,heroDefinitionId,level:1,experience:0,ascensionRank:0,resonanceRank:0,fatigue:0,restUntil:0,
    skillLevels:{active:1,ultimate:1,passive:1},equipmentIds:Array(8).fill(null),createdAt}
}
const heroByDefinition=(p,id)=>Object.values(p.heroes).find(h=>h.heroDefinitionId===id)
function grantHero(p,definitionId){
  const existing=heroByDefinition(p,definitionId)
  if(existing)return existing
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
const skillWeights={passive:.65,active:.9,ultimate:1.2}
function trainingCost(h,key){
  if(!Object.hasOwn(skillWeights,key))return null
  const level=h.skillLevels[key]
  if(level>=progression.skillMax)return null
  const finalCap=progression.caps[definitions[h.heroDefinitionId].originStar][5]
  const heroLevel=level<=2?1:Math.ceil((level-2)*finalCap/(progression.skillMax-3))
  const tomes=1+Math.ceil((level+Math.floor((level-1)**2/4))*skillWeights[key])
  return {heroLevel,tomes}
}
function trainSkill(p,id,key){
  const h=p.heroes[id],cost=h&&trainingCost(h,key)
  if(!cost||h.level<cost.heroLevel||!pay(p,{tomes:cost.tomes}))return false
  h.skillLevels[key]++
  return true
}
function ascensionCost(h){
  const star=definitions[h.heroDefinitionId].originStar
  return h.ascensionRank+1<progression.caps[star].length?progression.ascensionCost(star,h.ascensionRank+1):null
}
const ascensionLocked=(p,h)=>h.ascensionRank===5&&!(p.clear>=65)
function ascend(p,id){
  const h=p.heroes[id],cost=h&&ascensionCost(h)
  if(!cost||ascensionLocked(p,h)||Object.entries(cost).some(([k,n])=>!(p[k]>=n)))return false
  for(const [k,n] of Object.entries(cost))p[k]-=n
  h.ascensionRank++
  return true
}
function addFragments(p,h,count=1){
  const key=h.heroDefinitionId
  p.fragments[key]=(p.fragments[key]||0)+count
  return count
}
function dismantleFragment(p,id){
  const key=p.heroes[id]?.heroDefinitionId
  if(!(p.fragments[key]>=1))return false
  p.fragments[key]--
  p.shards+=definitions[key].originStar*3
  return true
}
// Percentage of one level, indexed by fragment rarity then target rarity.
const fusionRates=[[10,8,6,5,4],[20,16,12,10,8],[50,40,30,25,20],[100,80,60,50,40],[200,160,120,100,80]]
function fragmentExp(target,source){
  const rate=fusionRates[definitions[source].originStar-1][definitions[target.heroDefinitionId].originStar-1]
  return Math.round(progression.requiredExp(target.level)*rate/100)
}
function fusionLocked(p,key){
  return p.fusionLocks?.[key]??(definitions[key].originStar>=3)
}
function fusionSources(p){
  return Object.keys(p.fragments).filter(key=>p.fragments[key]>0&&Object.hasOwn(definitions,key))
    .sort((a,b)=>definitions[a].originStar-definitions[b].originStar||a.localeCompare(b))
}
// Replay in stable rarity order so mixing fragments gives the same result in preview and on spend.
function planFusion(p,id,selection,autoStars=[]){
  const target=p.heroes[id]
  if(!target||target.level>=capFor(target))return null
  const next={...target},used={},sources=fusionSources(p),cap=capFor(next)
  let exp=0,total=0,waste=0
  function add(key){
    const amount=fragmentExp(next,key)
    const gain=next.level===cap-1?Math.min(amount,progression.requiredExp(next.level)-next.experience):amount
    grantExperience(next,gain)
    exp+=gain
    waste+=amount-gain
    used[key]=(used[key]||0)+1
    total++
  }
  for(const key of Object.keys(selection)){
    const n=selection[key]
    if(!sources.includes(key)||fusionLocked(p,key)||!Number.isSafeInteger(n)||n<1||n>p.fragments[key])return null
  }
  for(const key of sources){
    for(let i=0;i<(selection[key]||0);i++){
      if(next.level>=cap)return null
      add(key)
    }
  }
  let plan={next,used,exp,total,waste}
  // A newly selected lower rarity can move ahead of earlier picks.
  // Recalculate in spend order before deciding whether another fragment is needed.
  for(const key of sources){
    if(!autoStars.includes(definitions[key].originStar)||fusionLocked(p,key))continue
    while(plan.next.level===next.level&&next.level<cap&&(plan.used[key]||0)<p.fragments[key]){
      const count=(plan.used[key]||0)+1
      const candidate=planFusion(p,id,{...plan.used,[key]:count})
      if(!candidate)break
      plan=candidate
    }
  }
  return plan
}
function fuseFragments(p,id,selection){
  const plan=planFusion(p,id,selection)
  if(!plan?.total)return false
  for(const [key,n] of Object.entries(plan.used))p.fragments[key]-=n
  const {level,experience}=plan.next
  Object.assign(p.heroes[id],{level,experience})
  return plan
}
function resonate(p,id){
  const h=p.heroes[id]
  const cost=h&&progression.fragmentCosts[h.resonanceRank]
  if(!cost||!(p.fragments[h.heroDefinitionId]>=cost))return false
  p.fragments[h.heroDefinitionId]-=cost
  h.resonanceRank++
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
