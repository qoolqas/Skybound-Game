'use strict'
const dungeons = [
  ['Gold Vault',8,'gold',1800],['Training Grounds',0,'tomes',10],['Monster Hunting',1,'shards',6],
  ['Arcane Sanctum',9,'gems',60],['Ancient Quarry',11,'ore',24],['Ruined Settlement',4,'stone',18]
]
const facilities = [
  ['Town Hall',4,'Raises the city level limit and opens new sites.'],
  ['Training Ground',0,'+5% party attack per level.'],
  ['Blacksmith',3,'Lv. 2 unlocks Rare. Lv. 3 unlocks all Epic sets. Lv. 4 reduces forging gold by 10%.'],
  ['Alchemy Workshop',11,'Start battle with +10 MP per level.'],
  ['Expedition Guild',2,'Collect ore every hour, up to 12 hours.'],
  ['Arcane Archive',5,'+5% party health per level.'],
  ['Hero Lodge',7,'10% off hero level costs per level.'],
  ['Market',8,'Exchange gold for ore. Higher levels yield more.'],
  ['Airship Dock',6,'+10% gold from tower battles per level.']
]
const keys={gold:'Gold',gems:'Gems',energy:'Stamina',ore:'Arcane ore',stone:'Sky stone',tomes:'Tomes',shards:'Star shards',cores:'Crown cores',frost:'Frost hearts',ember:'Ember shards',herbs:'Herbs'}
const icons={gold:8,gems:9,energy:10,ore:11,stone:4,tomes:5,shards:6,cores:1}
for(const [id,potion] of Object.entries(potions))keys[id]=potion.name
const newResources={herbs:4,frost:0,ember:0,vitality:0,focus:0,fury:0,introRemaining:summonRules.intro}
const day=(now=Date.now())=>new Date(now).toLocaleDateString('sv-SE')
function seed(fullRoster=false){
  return populateInventory({
    version:5,...newResources,name:'Skyfarer', avatar:0, xp:0, gold:3000, gems:1000, energy:120, ore:18, stone:12, tomes:4, shards:3, cores:0,
    clear:0, wins:0, parries:0,
    parties:[[2,0,1,3,4],[0,2,3,4,1],[2,0,4,1,3]],preset:0,
    gear:[],city:[1,0,1,0,0,0,0,0,0], gathered:0, quests:[], mail:false,
    date:day(),daily:[],sound:true,music:true,soundVolume:72,musicVolume:54,speed:1,autoBattle:false,regen:Date.now()
  },[],fullRoster)
}

// Reserve original instance IDs 0..5 so old formations and gear owners stay valid.
function populateInventory(p,legacy=[],fullRoster=true){
  p.heroes={}
  p.nextInstanceId=originalDefinitions.length
  originalDefinitions.forEach((def,id)=>{
    if(id===5&&p.clear<2)return
    const h=createInstance(def.id,id),old=legacy[id]
    if(old){
      h.level=old.level
      h.skillLevels={active:old.skill,ultimate:old.skill}
      const caps=progression.caps[def.originStar]
      const needed=caps.findIndex(n=>n>=old.level)
      // A legacy Kael may already be level 50. Honor the earned level.
      if(needed<0)h.legacyLevelCap=old.level
      h.ascensionRank=Math.max(old.stars-[3,2,1,5,4,3][id],needed<0?caps.length-1:needed)
    }
    p.heroes[id]=h
  })
  if(fullRoster)for(const def of summonedDefinitions)grantHero(p,def.id)
  p.gear.forEach((item,index)=>{
    if(item.owner!==null)p.heroes[item.owner].equipmentIds[item.slot]=index
  })
  return p
}
function decodeSave(raw){
  if(raw==null)return seed()
  let p=JSON.parse(raw)
  if(p.version===1)p=populateInventory({...p,version:3},p.heroes)
  if(![2,3,4,5].includes(p.version))throw Error('Unknown save version')
  const ids=Object.keys(p.heroes)
  for(const id of ids){
    const h=p.heroes[id]
    if(h.instanceId!==Number(id)||!definitionOf(p,id)||!capFor(h)||progression.resonance[h.resonanceRank]==null||
       h.equipmentIds.length!==7||h.instanceId>=p.nextInstanceId)throw Error('Invalid hero')
  }
  if(!p.heroes[p.avatar]||p.parties.some(team=>team.length!==5||team.some(id=>id!==null&&!p.heroes[id])))throw Error('Invalid formation')
  if(p.version===2){
    // A practice copy may already use ID 17. Append instead of rebuilding.
    const existing=new Set(Object.values(p.heroes).map(h=>h.heroDefinitionId))
    for(const h of summonedDefinitions)if(h.originStar===2&&!existing.has(h.id))grantHero(p,h.id)
    p.version=3
  }
  if(p.version===3){
    p={...newResources,...p,version:4}
    for(const h of Object.values(p.heroes)){
      if(h.level>capFor(h))h.legacyLevelCap=h.level
    }
    if(p.clear>lastFloor){p.legacyHighestFloor=p.clear;p.clear=lastFloor}
  }
  if(p.version===4){
    // v4 recorded pulls since the last 3-star, not lifetime pulls. A previous
    // original copy, including a fused one, also settles the starter guarantee.
    const alreadyWon=Object.values(p.heroes).some(h=>definitions[h.heroDefinitionId].original&&
      (h.instanceId>=originalDefinitions.length||h.resonanceRank>0))
    p.introRemaining=alreadyWon?0:Math.max(0,summonRules.intro-(p.sinceEpic??0))
    delete p.sinceEpic
    delete p.sinceRare
    for(const g of p.gear){
      g.role??=definitionOf(p,g.owner)?.class??'Tank'
      if(g.rarity>=2){
        g.setId=g.rarity===3?'ashen':'skyward'
        g.rarity=2
      }
    }
    p.version=5
  }
  // A player who muted the old audio should also start with music off.
  p.music??=p.sound
  p.musicVolume??=54
  p.soundVolume??=72
  return p
}
// Same snapshot format for guest and account storage. A cloud client can send
// the snapshot with the revision returned by its account service.
function accountStore(accountId='guest',storage){
  const key='skybound-spire:'+encodeURIComponent(accountId)+':v1'
  let last
  return {key,
    read(){
      last=(storage??localStorage).getItem(key)
      return decodeSave(last)
    },
    write(snapshot){
      const target=storage??localStorage
      if(last===undefined||target.getItem(key)!==last)return false
      const next=JSON.stringify(snapshot)
      if(next!==last)target.setItem(key,next)
      last=next
      return true
    }
  }
}
const saveStore=accountStore()
function refresh(p,now=Date.now()){
  if(p.date!==day(now)){p.daily=[];p.date=day(now)}
  const gain=Math.floor((now-p.regen)/300000)
  if(p.energy>=120)return
  else if(gain>0){p.energy=Math.min(120,p.energy+gain);p.regen+=gain*300000}
}
const party=p=>p.parties[p.preset]
const owned=(p,id)=>Object.hasOwn(p.heroes,id)
const rank=p=>1+Math.floor(p.xp/100)
const levelCost=(p,id)=>Math.round((120+110*p.heroes[id].level)*(1-p.heroes[id].experience/progression.requiredExp(p.heroes[id].level))*(1-p.city[6]*.1))
function equipItem(p,index,owner){
  const g=p.gear[index]
  if(!g||owner!==null&&!canEquip(p,g,owner))return false
  if(g.owner!==null)p.heroes[g.owner].equipmentIds[g.slot]=null
  if(owner!==null){
    const ids=p.heroes[owner].equipmentIds
    if(ids[g.slot]!==null)p.gear[ids[g.slot]].owner=null
    ids[g.slot]=index
  }
  g.owner=owner
  return true
}
function stats(p,id){
  const def=definitionOf(p,id),s=derivedStats(def,p.heroes[id])
  const items=p.gear.filter(g=>g.owner===id)
  const {counts,bonus}=setProgress(items)
  for(const item of items){
    const add=modifiers(item)
    for(const key of ['physicalAtk','magicAtk','healingPower'])s[key]+=add.atk
    for(const key of ['physicalDef','magicDef'])s[key]+=add.def
    s.hp+=add.hp
    for(const stat of specialties)if(add[stat])s[stat]+=add[stat]
  }
  s.hp*=1+p.city[5]*.05+bonus.hp/100
  s.attackSpeed*=1+bonus.speed/100
  for(const key of ['physicalDef','magicDef'])s[key]*=1+bonus.def/100
  for(const key of ['physicalAtk','magicAtk','healingPower'])s[key]*=1+p.city[1]*.05+bonus.atk/100
  for(const key of ['hp','physicalAtk','physicalDef','magicAtk','magicDef','maxMp','healingPower'])s[key]=Math.round(s[key])
  const atk=['Mage','Support'].includes(def.class)?s.magicAtk:s.physicalAtk
  return {...s,atk,def:s.physicalDef,sets:counts,setBonus:bonus,power:Math.round(s.hp*.45+atk*9+s.physicalDef*6)}
}
const power=p=>party(p).reduce((n,id)=>n+(id===null?0:stats(p,id).power),0)
