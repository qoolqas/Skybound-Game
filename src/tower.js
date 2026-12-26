'use strict'
const chapters=[
  {name:'Greenveil Woods',art:'assets/greenveil.webp',material:'acorns'},
  {name:'Redrock Pass',art:'assets/redrock.webp',material:'tusks'},
  {name:'Fanghollow Cave',art:'assets/fanghollow.webp',material:'fangs'},
  {name:'Moonfrost Sanctum',art:'assets/frost.webp',material:'frost'},
  {name:'Ashen Caldera',art:'assets/ember.webp',material:'ember'},
  {name:'Skyward Citadel',art:'assets/arena.webp',material:'cores'},
  {name:'Fallen Celestia',art:'assets/celestia-gates.webp',material:'eclipseCores'}
]
// Keyed by boss ID so the arena follows the encounter when chapters move.
const bossRooms={
  23:{art:'assets/greenveil-boss.webp',particles:'gold',color:'#d8ff73'},
  27:{art:'assets/redrock-boss.webp',particles:'embers',color:'#ffbf67'},
  33:{art:'assets/fanghollow-boss.webp',particles:'gold',color:'#77ffce'},
  5:{art:'assets/black-crown.webp',particles:'gold',color:'#ffdf8a'},
  10:{art:'assets/winter-throne.webp',particles:'snow',color:'#e8fcff'},
  15:{art:'assets/cinder-altar.webp',particles:'embers',color:'#ffaf48'}
}
const arenaArt=stage=>stage.art??stage.room?.art??stage.theme.art
// Grade controls encounter rules and UI. Sprite controls display size only.
const monsterGrades={
  normal:{label:'Normal',color:'#c1d1df',rank:0,hp:1,atk:1,def:0},
  elite:{label:'Elite',color:'#52dafa',rank:1,hp:1.4,atk:1.08,def:2},
  miniboss:{label:'Miniboss',color:'#dc9aff',rank:2,hp:2.6,atk:1.22,def:4},
  boss:{label:'Boss',color:'#ffbf56',rank:3,hp:8.4,atk:1.92,def:6}
}
const monsters=[
  ['Azure Slime',290,45,2.6,0],['Goblin',380,53,2.4,1],['Bone Archer',280,46,3.1,2],
  ['Dire Wolf',430,51,2.1,3],['Stone Golem',800,74,3.3,4,'elite'],['Dread Knight',710,78,2.8,5,'boss'],
  ['Rimecaller',360,58,3,0],['Glacier Guard',750,66,3.1,4,'elite'],['Frostfang',455,55,2,3],
  ['Snow Priest',390,38,3.5,2],['Winter Regent',585,68,3,5,'boss'],
  ['Cinder Imp',440,65,2,1],['Pyre Seer',420,68,2.9,2],['Basalt Hulk',900,78,3,4,'elite'],
  ['Ash Prowler',490,61,1.9,3],['Ember Sovereign',670,73,2.8,5,'boss'],
  ['Citadel Tank',590,36,3.2,4,'elite'],['Lich',340,45,3.2,2,'miniboss'],
  ['Hollow Knight',275,34,2.6,0],['Frostguard',750,66,3.1,4,'elite']
].map(([name,hp,atk,rate,sprite,grade='normal'],id)=>({id,name,hp,atk,rate,sprite,grade,family:id}))
// Dedicated escort sheets share the species' stats and AI with their ordinary counterparts.
for(const [family,grade] of [[9,'miniboss'],[12,'miniboss'],[13,'elite']]){
  monsters.push({...monsters[family],id:monsters.length,grade})
}
// Each pair corresponds to one motion atlas source, beginning at ID 23.
for(const [name,hp,atk,rate,sprite,grade='normal',family=monsters.length] of [
  ['Grimjaw',620,74,2.9,5,'boss'],['Goblin Raider',362,47,2.65,1],
  ['Goblin Shaman',280,46,3.1,2],['Thornbark',500,64,3.3,4,'elite'],
  ['Kragor',630,75,3.2,5,'boss'],['Orc Grunt',410,55,2.7,1],
  ['Orc Archer',323,48,3,2],['Orc Priest',332,37,3.5,2],
  ['Redrock Rhino',490,63,3.3,4,'elite'],['Cave Viper',315,44,1.95,3],
  ['Vesperfang',725,70,2.6,5,'boss'],['Gloom Bat',310,48,2.2,3],
  ['Crystal Bear',525,64,3.25,4,'elite'],['Silkspitter',350,48,3.2,2],
  ['Spire Sentry',485,65,2.8,1],['Sky Griffin',410,58,2.25,3],
  ['Goblin Hexer',325,45,3.1,2,'miniboss',25],['High Priest',375,41,3.5,2,'miniboss',30],
  ['Broodmother',395,52,3.2,4,'miniboss',36]
])monsters.push({id:monsters.length,name,hp,atk,rate,sprite,grade,family,
  ...(grade==='miniboss'?{sheet:family}:{})})
// Keep IDs 0–41 stable for older chapters and Invasion.
const celestiaIds={}
for(const [key,name,role,weight,atk,rate,sprite,def,reach,speed,skill] of [
  ['guardian','Fallen Guardian','Tank',165,3750,3.2,4,48,155,123,'Wingwall'],
  ['paladin','Corrupted Paladin','Warrior',120,4280,2.9,1,35,155,182,'Sundering Cleave'],
  ['executioner','Blackwing Executioner','Assassin',78,3380,2.6,3,22,129,303,'Dusk Ambush'],
  ['valkyrie','Fallen Valkyrie','Archer',82,3750,2.95,2,22,670,142,'Piercing Volley'],
  ['seraph','Eclipse Seraph','Mage',85,4200,3.3,2,23,642,137,'Totality'],
  ['priestess','Corrupted Priestess','Support',80,2550,3.6,2,21,640,145,'Last Prayer'],
  ['rovanis','Rovanis','Warrior',265,4750,2.8,4,42,172,190,'Sundered Oath'],
  ['edda','Edda','Support',230,3650,3.4,4,34,660,145,'Final Litany'],
  ['cael','Cael','Mage',150,4100,3.35,4,33,650,145,'Eclipse Edict'],
  ['azrael','Azrael','Warrior',690,5850,2.85,5,40,195,178,'Crown of Light']
]){
  const id=celestiaIds[key]=monsters.length
  const captain=['rovanis','edda','cael'].includes(key)
  monsters.push({id,family:id,name,role,hp:weight,atk,rate,sprite,def,reach,speed,skill,captain,
    celestial:key,sheet:'celestia/'+key,flanker:key==='executioner',
    grade:key==='azrael'?'boss':captain?'miniboss':'normal'})
}
for(const [name,base,skill] of [
  ['Brannoc','guardian','Wingwall'],['Vela','valkyrie','Twin Volley'],
  ['Sable','executioner','Black Feather'],['Iria','priestess','Last Prayer'],
  ['Orris','seraph','Echo of Night'],['Garron','guardian','Twin Aegis'],['Lyss','valkyrie','Dusk Hunt']
]){
  const id=celestiaIds[name]=monsters.length,m=monsters[celestiaIds[base]]
  monsters.push({...m,id,name,skill,captain:true,grade:'miniboss',hp:m.hp*1.85,atk:m.atk*1.16,def:m.def+6})
}
// Pairs are formation indices, never species IDs. The first Guardian and the
// second Guardian can have different duties even when they share a sheet.
const celestiaRooms=[
  ['Shattered Halo','Brannoc paladin executioner seraph priestess',[1,3,5,6,8],null,1.15,
    'Brannoc takes half the damage aimed at the Mage for 5s. Focus the Priestess while the wings are closed.'],
  ['Broken Quiver','guardian paladin executioner Vela valkyrie priestess',[1,3,5,6,7,8],[4,3],1.25,
    'Vela and her archer fire in sequence at the farthest hero. Shield the target or stop one shooter.'],
  ['Stair of Feathers','guardian paladin Sable valkyrie seraph',[1,3,5,6,8],[1,2],1.30,
    'Sable marks the hero with the lowest HP ratio. Taunt her before the archer fires.'],
  ['Chapel of Mercy','guardian guardian paladin executioner Iria seraph',[0,2,3,5,6,8],[0,4],1.40,
    'Iria restores 15% HP to the weakest Guardian. Interrupt her or finish the target first.'],
  ['Oath of the Hundredth Gate','guardian rovanis executioner seraph valkyrie priestess',[1,3,5,6,7,8],[0,1],1.55,
    'Rovanis orders a shield bash and a flank attack 2s later. Kill the Executioner first. Clear to unlock A6.'],
  ['Choir of Shadows','guardian paladin executioner Orris seraph priestess',[1,3,5,6,7,8],[4,3],1.65,
    'Orris locks the densest group. The second Mage echoes the blast 1.5s later. Spread out.'],
  ['The Folded Wings','Garron guardian paladin executioner valkyrie seraph',[0,2,3,5,6,8],[1,4],1.75,
    'Garron and his Guardian cover the archer for 3s each. Save burst for the opening or focus the Mage.'],
  ['Hunt at Vespers','guardian paladin executioner executioner Lyss priestess',[1,4,3,5,6,8],[2,4],1.85,
    'Lyss sends two Assassins after the same hero, 2s apart. Intercept or silence Lyss.'],
  ['The Book of Names','guardian guardian paladin executioner edda seraph valkyrie',[0,2,3,5,6,7,8],[2,6],1.95,
    'Edda heals a Guardian below 40% HP. Otherwise the red arrow orders two shots. Watch the scales.'],
  ['Throne of the Eclipse','azrael guardian executioner cael valkyrie priestess',[0,2,5,6,7,8],[1,3],2.10,
    'Defeat Azrael to win. Stop Cael to cancel orders. Break the ward in 4s at 50% HP. At 30%, Break Last Judgment or shield the marked hero.']
].map(([name,group,cells,grace,budget,hint],i)=>{
  const ids=group.split(' ').map(key=>celestiaIds[key])
  return {name,ids,cells,grace,budget,hint,weight:ids.reduce((n,id)=>n+monsters[id].hp,0),
    art:'assets/celestia-'+(i<4?'gates':i<9?'cathedral':'throne')+'.webp'}
})
const floors = [
  ['Goblin Trail','Elimination',[1,3],'Defeat the Goblin and Dire Wolf.'],
  ['Briar Bridge','Hunt',[1,3,25],'Hunt the Dire Wolf before it reaches your backline.'],
  ['Mossy Ruins','Retrieval',[3,1,25,0],'Collect two relics by defeating two enemies.'],
  ['Thornwatch','Defense',[3,25,1,1],'Defeat the scouts without losing a hero.'],
  ['Whispering Glade','Survival',[24,3,39],'A Goblin Hexer leads the first wave. Survive for 30 seconds.',[1,3,25,0]],
  ['Raider Camp','Elimination',[24,25,1,3],'Hold the front against the Shaman and intercept the wolf.'],
  ['Rootbound Path','Elite Hunt',[1,26,25],'Bring down the Thornbark.'],
  ['Canopy Crossing','Elimination',[26,3,25,24],'Use a taunt to protect the backline.'],
  ['Elder Grove','Elite Hunt',[3,26,26,25],'Defeat both Thornbarks.'],
  ['The Goblin Court','Boss Battle',[23,24,24],'Grimjaw · The Goblin Lord. Two melee raiders guard him. Parry Jawbreaker and prepare for War Cry every 12s.'],
  ['Dustwind Cut','Elimination',[28,29,28],'Keep your frontline alive to shield the back row from arrows.'],
  ['Redstone Crossing','Defense',[28,31,29],'Survive the charge without casualties.'],
  ['Drum Circle','Silence',[28,30,29,28],'Eliminate the Orc Priest before it heals the warband.'],
  ['Sunburn Trail','Blitz',[29,28,31,28],'Clear the pass in 28 seconds.'],
  ['War Drums','Survival',[28,29,40,28],'The High Priest heals its allies. Expect reinforcements.',[28,29,28,30]],
  ['Caravan Wreck','Retrieval',[31,28,29,30,28],'Recover three supply crates.'],
  ['Iron Stampede','Elite Hunt',[31,29,31,28],'Bring down both Redrock Rhinos.'],
  ['Oath of Iron','Sealed',[29,31,28,30,28],'Ultimates are sealed. Spend MP on skills.'],
  ['Siege Road','Defense',[31,28,29,29,28],'Keep all heroes alive under arrow fire.'],
  ['The War Throne','Boss Battle',[27,28,29,28,30],'Kragor · The Orc Warchief. Stop the Orc Priest and Archer, watch for a frontal axe slam and brace for Earthsplitter every 10s.'],
  ['Echoing Mouth','Elimination',[34,32,36,34],'Cave Vipers flank. The spider spits venom.'],
  ['Blind Descent','Blitz',[34,34,32,36],'Clear the swarm within 24 seconds.'],
  ['Crystal Nest','Retrieval',[35,34,32,36,34],'Recover three crystal eggs.'],
  ['Sunless Hollow','Sealed',[34,35,36,32,34],'Ultimates are sealed. Prepare a potion.'],
  ['Brood Chamber','Survival',[32,34,41,34],'The Broodmother opens with venom. Watch for reinforcements.',[32,34,36,34]],
  ['Chasm Bridge','Defense',[35,36,32,32,34],'Protect your backline from both vipers.'],
  ['Sleeping Giants','Elite Hunt',[35,36,35,34,36],'Bring down both Crystal Bears.'],
  ['Fang Tunnel','Blitz',[32,36,35,34],'Clear the tunnel in 30 seconds.'],
  ['Serpent Coil','Defense',[35,32,36,35,34,36],'Keep every hero alive.'],
  ['Sanctum of Fangs','Boss Battle',[33,32,32,35,36,34,34],'Vesperfang · The Cave Serpent. Break through the Crystal Bear. Watch for two flanking vipers. Venom Tide poisons all heroes every 9s.'],
  ['First Snow','Elimination',[6,8,6,7,6],'Rimecallers slow attacks. Use a burst skill to interrupt them.'],
  ['Icebound Causeway','Defense',[7,6,8,6],'Keep all five positions safe against the flanker. No casualties.'],
  ['Quiet Bells','Silence',[7,9,6,8,6],'Defeat the Snow Priest before it restores the party. Assassins prioritize healers.'],
  ['Frozen Hour','Blitz',[8,6,7,6],'Clear the bridge within 28 seconds.'],
  ['Whiteout','Survival',[8,6,8,20],'A Snow Priest miniboss leads the first wave. Watch for reinforcements.',[8,6,8,9]],
  ['Shattered Reliquary','Retrieval',[7,6,8,9,8,6],'Defeat three enemies to reclaim the shards.'],
  ['Pale Sentinel','Elite Hunt',[7,9,7,6,6,8],'Eliminate both Glacier Guards. Their allies heal them.'],
  ['Stillwater Chapel','Sealed',[8,7,6,9,6],'Ultimates are sealed. Spend MP on active skills.'],
  ['The Northern Watch','Defense',[7,8,8,9,6,6,8],'No casualties. Flankers pursue your weakest allies.'],
  ['Throne of Winter','Boss Battle',[10,19,19,7,6,8,20],'Two Frostguards cover the Snow Priest. Flank them or use area attacks to stop healing and protection. Glacial Spire slows a small area. Frost Nova freezes all every 9s.'],
  ['Smoldering Steps','Elimination',[11,12,14,11,12],'Cinder Imps hit faster below half HP. Pyre Seers burn their target.'],
  ['Furnace Walk','Blitz',[11,11,12,14],'Defeat the ambush within 24 seconds.'],
  ['Ember Stores','Retrieval',[13,11,14,12,11,14],'Collect three embers from fallen enemies.'],
  ['Hall of Cinders','Sealed',[11,13,14,12,11],'Ultimates are sealed. Prepare a potion before entry.'],
  ['Flame Tide','Survival',[14,11,21,11],'A Pyre Seer miniboss leads the first wave. Watch for Burn.',[14,11,12,11]],
  ['Blackglass Keep','Defense',[13,12,14,14,11,12],'No casualties. Defend the backline from both prowlers.'],
  ['Anvil of Ash','Elite Hunt',[13,12,13,11,11,11],'Destroy both Basalt Hulks. Their attacks stun.'],
  ['Burning Clock','Blitz',[14,12,13,12],'Wipe out the garrison within 30 seconds.'],
  ['Last Bastion','Defense',[13,14,12,13,11,11,12,14],'Keep everyone alive through the final guard.'],
  ['Crown of Cinders','Boss Battle',[15,22,11,11,14,14,12,21],'Defeat the Pyre Seer to stop Burn. Watch for the Hulk’s stun and the Sovereign’s frontal slam. Firestorm every 8s, then every 5s at half HP.'],
  ['Skyward Gate','Elimination',[37,38,2,37,2],'Spire Sentries defend the citadel.'],
  ['Gale Bridge','Hunt',[37,38,2,37,2],'Hunt the Sky Griffin before it reaches the backline.'],
  ['Sunken Court','Retrieval',[38,37,2,4,37,2],'Recover three relics.'],
  ['Ivory Ramparts','Defense',[38,2,37,37,2,37],'Eliminate the enemies without losing a hero.'],
  ['Windswept Pass','Survival',[37,38,17],'Stop the Lich from raising a Hollow Knight. Watch for reinforcements.',[37,38,2,37]],
  ['Silent Cloister','Sealed',[38,2,37,38,37,2],'Ultimates are sealed. Protect the backline.'],
  ['Sentinel Garden','Elite Hunt',[37,4,2,16,37,37,2],'Defeat the Stone Golem and Citadel Tank.'],
  ['Moonlit Steps','Blitz',[4,38,2,2],'Clear the stairs within 35 seconds.'],
  ['Hall of Echoes','Elite Hunt',[38,4,4,2,37,37,2,2,38],'Defeat both Stone Golems.'],
  ['The Black Crown','Boss Battle',[5,16,37,37,38,38,2,17],'Parry Crown Cleaver to open armor for 6s. After Shield Bash, target the Lich to stop Hollow Knight summons. Crown Pulse hits all every 12s.']
]
for(const room of celestiaRooms)floors.push([room.name,room===celestiaRooms.at(-1)?'Boss Battle':'Elimination',room.ids,room.hint])
const lastFloor=floors.length
const nextFloor=p=>Math.min(p.clear+1,lastFloor)
const dailyTier=p=>Math.min(6,1+Math.floor(p.clear/10))
// Keep the original gems save key. Regional rewards follow the floor being played,
// while repeatable quests follow the highest completed chapter.
const diamondRewards={
  first:[100,200,350,600,1000,1750,2000],
  replay:[10,15,22,32,48,70,95],
  bossQuest:[0,250,400,700,1200,2040,2800],
  chest:[50,100,160,270,440,700,1000],
  daily:[30,45,65,95,140,210,300,300],
  treasury:[[25,40],[38,60],[50,80],[63,100],[88,140],[125,200],[175,280]],
  achievement:[100,200,400,800]
}
const clearedChapters=p=>Math.min(chapters.length,Math.floor(p.clear/10))
// Training follows the party on every Tower win. Extra supplies come from
// first clears and boss replays, so short ordinary replays keep their base loot.
const towerRewards={
  training:[1,1.25,1.85,2.9,5,5,6],
  gold:[1,1,1.25,1.6,4,4,5],
  ore:[1,1,2,3,4,5,6]
}
const dailyCost=20
// Stable indices preserve saved daily completions and inventory shortcuts.
const dungeons=[
  {name:'Ancient Quarry',icon:'ore',art:'assets/quarry.webp',type:'Boss Hunt',duration:90,
    description:'Break mineral armor · up to +30% Ore and Stone',
    hint:'Defeat Gorath in 90s. Watch for falling rocks and a frontal slam. Armor absorbs 40% damage. Break it to stun him for 4s (+25% damage). Armor returns after 12s. Each break adds 10% Ore and Stone, up to 30%. Win within 30s for the full bonus.'},
  {name:'Goblin Treasury',icon:'gold',art:'assets/treasury.webp',type:'Monster Rush',duration:60,
    description:'Survive with 10 points · up to +40% Gold',
    hint:'Survive 60s with 10 points. Elites give 2, fleeing Thieves 3, Golden Goblin 5 at 30s and Goblin King 10 at 45s. Others give 1. Every 10 points beyond 10 adds 10% Gold (max 40%). Diamonds on every win.'},
  {name:'Arcane Library',icon:'tomes',art:'assets/library.webp',type:'Crystal Defense',duration:60,
    description:'Defend the crystal · up to +30% Tomes and +15% Shards',
    hint:'Clear 3 waves in 60s while protecting the crystal. Each wave starts when the previous one falls. Intercept or taunt crystal hunters. Preserve 40/60/80% HP for +10/20/30% Tomes and half that bonus in Shards.'}
]
// Tier, region, and the Tower combat curve are linked, independently of loot.
const dailyFloors=[1,8,18,28,38,48]
const dailyRegions=[[1,3,2,26],[28,32,29,31],[32,34,36,35],[6,8,6,7],[11,14,12,13],[37,38,2,16]]
const dailyGold=[[1500,2300],[2250,3450],[3000,4600],[3750,5750],[6000,9000],[9000,13500],[12000,18000]]
const dailyExp=(tier,p)=>[60,120,200,350,650,1000,1200][dailyRewardIndex(tier,p)]
function dailyRewardIndex(tier,p){
  return tier===6&&p?.clear>=60?6:tier-1
}
function dailyRanges(dungeon,tier,p){
  const index=dailyRewardIndex(tier,p)
  if(dungeon===1)return {gold:dailyGold[index],gems:diamondRewards.treasury[index]}
  const base={ore:[10,16],stone:[7,12],tomes:[4,7],shards:[2,4],herbs:[4,7]}
  const ranges={}
  for(const [key,range] of Object.entries(base)){
    ranges[key]=range.map(n=>{
      const amount=Math.round(n*(tier+1)/2)
      if(key==='herbs')return amount
      const extra=Math.round(amount/2)
      return amount+((dungeon===0)===(key==='ore'||key==='stone')?extra:-extra)
    })
  }
  return ranges
}
function dailyStage(p,dungeon,tier){
  if(!dungeons[dungeon]||!Number.isInteger(tier)||tier<1||tier>dailyTier(p))throw RangeError('Unavailable daily')
  const chapter=tier-1,[soldier,runner,caster,guard]=dailyRegions[chapter]
  const waves=[
    [[4]],
    [[1,1,25,soldier],[24,runner,guard,39,23]],
    [[soldier,runner,24],[runner,caster,24,25],[guard,soldier,24,25,39]]
  ][dungeon]
  const config=dungeons[dungeon]
  return {...config,floor:dailyFloors[chapter],dungeon,tier,chapter,theme:chapters[chapter],boss:false,
    first:false,drop:null,encounter:config.type,ids:waves[0],waves,reinforcements:waves.slice(1).flat(),
    cost:dailyCost,ranges:dailyRanges(dungeon,tier,p)}
}
function dailyMonster(id,s){
  const m=monsters[id]
  if(s.dungeon===0)return {...m,name:'Gorath',grade:'boss',hp:620,atk:65}
  if(s.dungeon===1){
    if(id===23)return {...m,name:'Goblin King',family:1,grade:'miniboss',points:10}
    if(id===39)return {...m,name:'Golden Goblin',family:1,points:5}
    if(id===24)return {...m,name:'Goblin Thief',points:3}
    if(id===1)return {...m,name:'Treasure Goblin'}
  }
  if(s.dungeon===2){
    if(id===24)return {...m,name:'Arcane Devourer',hunter:true}
    if(id===25)return {...m,name:'Dark Sorcerer',hunter:true}
    if(id===39)return {...m,name:'Void Sentinel',family:16,sentinel:true}
  }
  return m
}
function dailyPerformance(b){
  const s=b.stage
  if(s.dungeon===0){
    const bonus=b.time<=30&&b.result==='Victory'?30:Math.min(30,b.breaks*10)
    return {text:b.breaks+' breaks · +'+bonus+'%',rates:{ore:bonus,stone:bonus}}
  }
  if(s.dungeon===1){
    const bonus=Math.max(0,Math.min(4,Math.floor(b.points/10)-1))*10
    return {text:(b.points<10?b.points+'/10':b.points)+' pts · Gold +'+bonus+'%',rates:{gold:bonus}}
  }
  const hp=Math.floor(100*b.crystal.hp/b.crystal.max)
  const bonus=hp>=80?30:hp>=60?20:hp>=40?10:0
  return {text:'Wave '+b.waveIndex+'/3 · Crystal '+hp+'% · +'+bonus+'%',rates:{tomes:bonus,shards:bonus/2}}
}
function stageFor(p,floor=nextFloor(p),dungeon=-1,tier=dailyTier(p)){
  if(dungeon>=0)return dailyStage(p,dungeon,tier)
  if(!floors[floor-1])throw RangeError('Unknown floor')
  const [name,type,ids,hint,reinforcements]=floors[floor-1]
  const chapter=Math.floor((floor-1)/10),theme=chapters[chapter]
  const boss=floor%10===0,first=floor>p.clear
  const challenge=type!=='Elimination'
  const supplies=first||boss
  const gold=Math.round((185+floor*38)*(first?1.4:1)*(1+p.city[8]*.1))
  const ore=2+chapter+(challenge?1:0)
  const loot=
    {gold:supplies?Math.round(gold*towerRewards.gold[chapter]):gold,
      ore:supplies?ore*towerRewards.ore[chapter]:ore,stone:2+chapter,herbs:1+chapter,
      ...(first?{gems:diamondRewards.first[chapter]}:{}),
      ...(floor%3===0||first?{tomes:Math.round((1+chapter)*(supplies?towerRewards.training[chapter]:1))}:{}),
      ...(floor%5===0?{shards:3+chapter,...(!first&&!(p.replayGems>=5)?{gems:diamondRewards.replay[chapter]}:{})}:{}),
      ...(boss?{[theme.material]:first?2:1}:{}),
    }
  const swarm=type==='Survival'&&chapter?{
    interval:[0,15,13,11,10,8][chapter],limit:Math.min(9,5+chapter)
  }:null
  const celestia=celestiaRooms[floor-61]
  const duration=celestia&&floor>=65?140:type==='Survival'?[30,50,60,70,80,90][chapter]:({14:28,22:24,28:30,34:28,42:24,48:30,58:35})[floor]||120
  const drop=party(p).some(id=>id!==null)&&first&&(floor%3===0||boss)?
    {rarity:boss?2:1,...(boss?{setId:epicSets[chapter].id}:{}),slot:floor===70?3:Math.floor(floor/3)%6,owner:null,role:definitionOf(p,party(p).filter(id=>id!==null)[0]).class}:null
  if(celestia)return {floor,dungeon,tier,boss,loot,cost:0,chapter,theme,first,drop,duration,name,type,ids,
    celestia,art:celestia.art,room:boss?{art:celestia.art,particles:'gold',color:'#d9a7ff'}:null,hint}
  return {floor,dungeon,tier,boss,loot,cost:0,chapter,theme,first,drop,
    duration,swarm,quota:chapter?3:2,name,type,ids,reinforcements,huntId:type==='Hunt'?ids[1]:null,room:boss?bossRooms[ids[0]]:null,
    hint:swarm?hint+' Survive '+duration+'s. Reinforcements every '+swarm.interval+'s, up to '+swarm.limit+' enemies.':
      boss?hint+' Defeat the boss to win. At half HP, break the ward in 4s or take double area damage.':hint}
}
function chooseEclipse(p,role){
  if(!p.eclipseChoice||p.clear<65||!roles.includes(role))return false
  p.gear.push({rarity:2,setId:'eclipse',role,slot:0,owner:null,fresh:true})
  p.eclipseChoice=false
  return true
}
function accessoryChance(floor){return floor%10===0?5:floor%5===0?3:2}
function reward(p,loot){for(const [key,n] of Object.entries(loot))p[key]+=n}
function complete(p,stage,random=Math.random){
  if(stage.dungeon>=0){
    stage.loot=Object.fromEntries(Object.entries(stage.ranges).map(([key,[lo,hi]])=>
      [key,lo+Math.floor(random()*(hi-lo+1))]))
    stage.extra={}
    for(const [key,rate] of Object.entries(stage.performance?.rates||{})){
      const bonus=Math.round(stage.loot[key]*rate/100)
      if(bonus)stage.extra[key]=bonus
      stage.loot[key]+=bonus
    }
  }else if(stage.dungeon<0&&!stage.first&&stage.loot.gems){
    if(p.replayGems>=5)delete stage.loot.gems
    else p.replayGems=(p.replayGems||0)+1
  }
  reward(p,stage.loot)
  if(stage.loot.gold)countActivity(p,{battleGold:stage.loot.gold})
  p.xp+=25;p.wins++
  for(const id of party(p))if(id!==null)grantExperience(p.heroes[id],progression.victoryExp(stage,p))
  if(stage.dungeon>=0){if(!p.daily.includes(stage.dungeon))p.daily.push(stage.dungeon);return}
  if(stage.floor===65&&stage.first&&p.clear<65)p.eclipseChoice=true
  p.clear=Math.max(stage.floor,p.clear)
  if(stage.drop)p.gear.push({...stage.drop,fresh:true})
  stage.accessory=null
  if(random()<accessoryChance(stage.floor)/100){
    const g={rarity:2,setId:epicSets[stage.chapter].id,slot:random()<.5?6:7,owner:null,fresh:true}
    g.substat=rollSubstat(g,random)
    stage.accessory=g
    p.gear.push(g)
  }
  return stage.drop??undefined
}
