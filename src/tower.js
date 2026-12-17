'use strict'
const chapters=[
  {name:'Skyward Citadel',art:'assets/arena.webp',material:'cores'},
  {name:'Moonfrost Sanctum',art:'assets/frost.webp',material:'frost'},
  {name:'Ashen Caldera',art:'assets/ember.webp',material:'ember'}
]
// Template sprite IDs are independent of enemy IDs and combat behavior.
const monsters=[
  ['Azure Slime',290,45,2.6,0],['Goblin',380,53,2.4,1],['Bone Archer',280,46,3.1,2],
  ['Dire Wolf',430,51,2.1,3],['Stone Golem',800,74,3.3,4],['Dread Knight',2400,98,2.8,5],
  ['Rimecaller',360,58,3,0],['Glacier Guard',750,66,3.1,4],['Frostfang',455,55,2,3],
  ['Snow Priest',390,38,3.5,2],['Winter Regent',2900,98,3,5],
  ['Cinder Imp',440,65,2,1],['Pyre Seer',420,68,2.9,2],['Basalt Hulk',900,78,3,4],
  ['Ash Prowler',490,61,1.9,3],['Ember Sovereign',3650,112,2.8,5]
].map(([name,hp,atk,rate,sprite],id)=>({id,name,hp,atk,rate,sprite}))
const floors = [
  ['Skyward Gate','Elimination',[0,1,0],'Defeat every enemy.'],
  ['Gale Bridge','Hunt',[1,3,2],'The wolf flanks your backline. Taunt it with Kael. Defeat it to recruit Ren.'],
  ['Sunken Court','Retrieval',[3,1,2,0],'Recover two relics by defeating two enemies.'],
  ['Ivory Ramparts','Defense',[3,2,1,1],'Eliminate the enemies without losing a hero.'],
  ['Windswept Pass','Survival',[1,3,2,0],'Survive reinforcements for 30 seconds.'],
  ['Silent Cloister','Elimination',[3,2,1,3],'Bone Archers target your backline.'],
  ['Sentinel Garden','Elite Hunt',[1,4,2],'Bring down the Stone Golem.'],
  ['Moonlit Steps','Elimination',[4,3,2,2],'Use taunt to protect vulnerable allies.'],
  ['Hall of Echoes','Elite Hunt',[3,4,4,2],'Defeat both Stone Golems.'],
  ['The Black Crown','Boss Battle',[5,2],'Parry the knight to break its armor for 6s. Every third attack calls a wolf.'],
  ['First Snow','Elimination',[6,8,6],'Rimecallers slow attacks. Use a burst skill to interrupt them.'],
  ['Icebound Causeway','Defense',[7,6,8],'Keep all five positions safe against the flanker. No casualties.'],
  ['Quiet Bells','Silence',[7,9,6,8],'Defeat the Snow Priest before it restores the party. Assassins prioritize healers.'],
  ['Frozen Hour','Blitz',[8,6,7,6],'Clear the bridge within 28 seconds.'],
  ['Whiteout','Survival',[8,6,8,9],'Hold out for 35 seconds against endless waves.'],
  ['Shattered Reliquary','Retrieval',[7,6,8,9],'Defeat three enemies to reclaim the shards.'],
  ['Pale Sentinel','Elite Hunt',[7,9,7,6],'Eliminate both Glacier Guards. Their allies heal them.'],
  ['Stillwater Chapel','Sealed',[8,7,6,9],'Ultimates are sealed. Spend MP on active skills.'],
  ['The Northern Watch','Defense',[7,8,8,9],'No casualties. Flankers pursue your weakest allies.'],
  ['Throne of Winter','Boss Battle',[10,9,6],'The priest heals and shields the Regent. Kill it first. A frost nova freezes your party every 9s.'],
  ['Smoldering Steps','Elimination',[11,12,14],'Cinder Imps hit faster below half HP. Pyre Seers burn their target.'],
  ['Furnace Walk','Blitz',[11,11,12,14],'Defeat the ambush within 24 seconds.'],
  ['Ember Stores','Retrieval',[13,11,14,12],'Collect three embers from fallen enemies.'],
  ['Hall of Cinders','Sealed',[11,13,14,12],'Ultimates are sealed. Prepare a potion before entry.'],
  ['Flame Tide','Survival',[14,11,12,11],'Survive 40 seconds. Pyre Seers leave a lingering burn.'],
  ['Blackglass Keep','Defense',[13,12,14,14],'No casualties. Defend the backline from both prowlers.'],
  ['Anvil of Ash','Elite Hunt',[13,12,13,11],'Destroy both Basalt Hulks. Their attacks stun.'],
  ['Burning Clock','Blitz',[14,12,13,12],'Wipe out the garrison within 22 seconds.'],
  ['Last Bastion','Defense',[13,14,12,13],'Keep everyone alive through the final guard.'],
  ['Crown of Cinders','Boss Battle',[15,12,14],'A firestorm hits every 8s. Below half HP the Sovereign enrages and attacks faster. Save shields and healing.']
]
const lastFloor=floors.length
const nextFloor=p=>Math.min(p.clear+1,lastFloor)
const dailyTier=p=>Math.min(4,1+Math.floor(p.clear/10))
function stageFor(p,floor=nextFloor(p),dungeon=-1,tier=1){
  const daily=dungeon>=0
  if(daily)floor=1+Math.min(29,(tier-1)*10)
  if(!floors[floor-1])throw RangeError('Unknown floor')
  const [name,type,ids,hint]=floors[floor-1]
  const chapter=Math.floor((floor-1)/10),theme=chapters[chapter]
  const boss=!daily&&floor%10===0,first=!daily&&floor>p.clear
  const challenge=!daily&&type!=='Elimination'
  const gold=Math.round((185+floor*38)*(first?1.4:1)*(1+p.city[8]*.1))
  const loot=daily?{[dungeons[dungeon][2]]:dungeons[dungeon][3]*tier,herbs:2*tier}:
    {gold,ore:2+chapter+(challenge?1:0),stone:2+chapter,herbs:1+chapter,
      ...(first?{gems:challenge?45:25}:{}),
      ...(floor%3===0||first?{tomes:1+chapter}:{}),
      ...(floor%5===0?{shards:3+chapter,gems:first?120:10}:{}),
      ...(boss?{[theme.material]:first?2:1}:{}),
    }
  const duration=type==='Survival'?30+chapter*5:({14:28,22:24,28:22})[floor]||120
  const roster=[[0,1,2],[6,8,7],[11,12,14],[13,11,12,14]][tier-1]
  const drop=!daily&&first&&(floor%3===0||boss)?
    {rarity:boss?2:1,...(boss?{setId:epicSets[chapter].id}:{}),slot:(floor+2)%7,owner:null,role:definitionOf(p,party(p).filter(id=>id!==null)[0]).class}:null
  return {floor,dungeon,tier,boss,loot,cost:daily?10:0,chapter,theme,first,drop,
    duration:daily?120:duration,quota:chapter?3:2,
    name:daily?dungeons[dungeon][0]:name,type:daily?'Elimination':type,
    ids:daily?roster:ids,hint:daily?'Defeat all enemies to collect the materials.':hint}
}
function reward(p,loot){for(const [key,n] of Object.entries(loot))p[key]+=n}
function complete(p,stage){
  reward(p,stage.loot)
  p.xp+=25;p.wins++
  for(const id of party(p))if(id!==null)grantExperience(p.heroes[id],progression.victoryExp(stage))
  if(stage.dungeon>=0){if(!p.daily.includes(stage.dungeon))p.daily.push(stage.dungeon);return}
  if(p.clear<2&&stage.floor>=2)p.heroes[5]=createInstance(originalDefinitions[5].id,5)
  p.clear=Math.max(stage.floor,p.clear)
  if(stage.drop){p.gear.push({...stage.drop});return stage.drop}
}
