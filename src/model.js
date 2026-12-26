'use strict'
const facilities = [
  ['Town Hall',4,'City levels 2, 3 and 4 require clearing F10, F30 and F60.'],
  ['Training Ground',0,'+5% party attack per level.'],
  ['Blacksmith',3,'Clear each set’s boss to forge Epic gear. Lv. 2 covers F1–30 and Rare, Lv. 3 covers F31–60, Lv. 4 covers F61+ and saves 10% gold.'],
  ['Alchemy Workshop',11,'Start battle with +10 MP per level.'],
  ['Arcane Mine',2,'Assign heroes to mine ore and stone. Each upgrade adds 10% base yield.'],
  ['Arcane Archive',5,'+5% party health per level.'],
  ['Hero Lodge',7,'+5% hero EXP per level on Tower and Daily victories.'],
  ['Market',8,'Exchange gold for ore. Higher levels yield more.'],
  ['Airship Dock',6,'+10% gold from tower battles per level.']
]
const keys={tonic:'Stamina Tonic',gold:'Gold',gems:'Diamonds',energy:'Stamina',ore:'Arcane ore',stone:'Sky stone',tomes:'Tomes',shards:'Star shards',acorns:'Verdant acorns',tusks:'War tusks',fangs:'Venom fangs',cores:'Crown cores',eclipseCores:'Eclipse Core',frost:'Frost hearts',ember:'Ember shards',herbs:'Herbs'}
const icons={tonic:10,gold:8,gems:9,energy:10,ore:11,stone:4,tomes:5,shards:6,cores:1}
for(const [id,potion] of Object.entries(potions))keys[id]=potion.name
const newResources={eclipseCores:0,tonic:0,acorns:0,tusks:0,fangs:0,herbs:4,frost:0,ember:0,less:0,half:0,full:0,eliteMisses:0,divineMisses:0,pityRemaining:summonRules.interval}
const day=(now=Date.now())=>new Date(now).toLocaleDateString('sv-SE')
const staminaCap=240, staminaPerTick=20, staminaInterval=6*60*1000
const welcomeGift={gold:1500,gems:1000}
function seed(fullRoster=false){
  const p=populateInventory({
    version:8,restMinutes:towerRestMinutes,mineConverted:true,fragments:{},...newResources,name:'Skyfarer', avatar:0, xp:0, gold:3000, gems:0, energy:staminaCap, ore:18, stone:12, tomes:4, shards:3, cores:0,
    clear:0, wins:0, parries:0,
    parties:[[2,0,1,3,4,null],Array(6).fill(null),Array(6).fill(null)],preset:0,
    gear:[],city:[1,0,1,0,0,0,0,0,0], gathered:0, quests:[], mail:false,
    date:day(),daily:[],sound:true,music:true,soundVolume:72,musicVolume:54,speed:1,autoBattle:true,regen:Date.now()
  },[],fullRoster)
  if(!fullRoster){
    const dain=grantHero(p,'dain').instanceId,fenna=grantHero(p,'fenna').instanceId
    p.avatar=dain
    p.parties[0]=[dain,fenna,null,null,null,null]
  }
  return p
}

function invasionGuest(){
  return testingGuest('Ashen',60,[
    ['gideon','cassian','savyra','nerissa','arthur',null],
    ['original-kael','original-lyra','original-alden','original-selene','original-aria',null]
  ],['savyra','original-lyra'])
}

function guanYuGuest(){
  const team=['guanyu','alsar','nerissa',null,'cassian','khunphaen']
  return testingGuest('Guan Yu',59,[team],team,55)
}

function testingGuest(name,clear,teams,skywardHeroes,levelLimit=Infinity){
  const p=seed()
  p.name=name
  p.clear=clear
  p.tutorial={off:true}
  teams.forEach((team,i)=>{
    p.parties[i]=team.map(key=>{
      if(!key)return null
      const h=grantHero(p,key),owner=h.instanceId
      h.ascensionRank=clear>=65?6:5
      h.level=Math.min(levelLimit,capFor(h))
      h.skillLevels={active:12,ultimate:12,passive:12}
      const setId=skywardHeroes.includes(key)?'skyward':'ashen'
      for(let slot=0;slot<8;slot++){
        h.equipmentIds[slot]=p.gear.length
        p.gear.push({owner,slot,role:definitions[key].class,rarity:2,setId})
      }
      return owner
    })
  })
  p.avatar=p.parties[0][0]
  return p
}

// Save migrations grant only the recruits available at the time of each upgrade.
const legacyMercenaries=['garrick','sella','rovan','marek','silas','veyra','briska','tarek']
const legacyRecruits=['brann','mara','oren','tilda','dain','kessa','pell','yara','nera','lio','fenna',...legacyMercenaries]
// Reserve original instance IDs 0..5 so old formations and gear owners stay valid.
function populateInventory(p,legacy=[],fullRoster=true){
  p.heroes={}
  p.nextInstanceId=originalDefinitions.length
  if(fullRoster||legacy.length)originalDefinitions.forEach((def,id)=>{
    if(id===5&&p.clear<2)return
    const h=createInstance(def.id,id),old=legacy[id]
    if(old){
      h.level=old.level
      h.skillLevels={active:old.skill,ultimate:old.skill}
      const caps=progression.caps[def.originStar]
      const needed=caps.findIndex(n=>n>=old.level)
      // A legacy Kael may already be level 50. Honor the earned level.
      if(needed<0)h.legacyLevelCap=old.level
      h.ascensionRank=Math.min(5,Math.max(old.stars-[3,2,1,5,4,3][id],needed<0?5:needed))
    }
    p.heroes[id]=h
  })
  // Legacy v1 inventories only included the pre-Elite recruits.
  if(fullRoster)for(const id of legacy.length?legacyRecruits:summonedDefinitions.map(h=>h.id))grantHero(p,id)
  p.gear.forEach((item,index)=>{
    if(item.owner!==null)p.heroes[item.owner].equipmentIds[item.slot]=index
  })
  return p
}
// Preserve the first ID, the best investments and all equipment across copies.
function mergeCopies(p){
  const keepers=new Map()
  p.fragments={}
  for(const hero of Object.values(p.heroes)){
    const key=hero.heroDefinitionId,main=keepers.get(key)
    if(!main){
      keepers.set(key,hero)
      hero.fatigue=0;hero.restUntil=0
      continue
    }
    if(hero.level>main.level||hero.level===main.level&&hero.experience>main.experience){
      main.level=hero.level;main.experience=hero.experience
    }
    if(hero.legacyLevelCap)main.legacyLevelCap=Math.max(main.legacyLevelCap||0,hero.legacyLevelCap)
    main.ascensionRank=Math.max(main.ascensionRank,hero.ascensionRank)
    for(const skill in hero.skillLevels)main.skillLevels[skill]=Math.max(main.skillLevels[skill],hero.skillLevels[skill])
    const lesser=Math.min(main.resonanceRank,hero.resonanceRank)
    main.resonanceRank=Math.max(main.resonanceRank,hero.resonanceRank)
    addFragments(p,main,lesser+1)
    if(p.avatar===hero.instanceId)p.avatar=main.instanceId
    for(const g of p.gear)if(g.owner===hero.instanceId){
      g.owner=null
      if(main.equipmentIds[g.slot]===null){
        g.owner=main.instanceId
        main.equipmentIds[g.slot]=hero.equipmentIds[g.slot]
      }
    }
    delete p.heroes[hero.instanceId]
    for(const team of p.parties){
      const i=team.indexOf(hero.instanceId)
      if(i>=0)team[i]=team.includes(main.instanceId)?null:main.instanceId
    }
  }
}
function decodeSave(raw){
  if(raw==null){
    const fresh=seed()
    const [dain,fenna]=party(fresh)
    fresh.parties[0]=[dain,null,fenna,null,null,null]
    return {...fresh,tutorial:{intro:true}}
  }
  let p=JSON.parse(raw)
  if(p.version===1)p=populateInventory({...p,version:3},p.heroes)
  if(![2,3,4,5,6,7,8].includes(p.version))throw Error('Unknown save version')
  const ids=Object.keys(p.heroes)
  for(const id of ids){
    const h=p.heroes[id]
    if(h.instanceId!==Number(id)||!definitionOf(p,id)||!capFor(h)||progression.resonance[h.resonanceRank]==null||
       !(p.version===8?[8]:[7,8]).includes(h.equipmentIds.length)||h.instanceId>=p.nextInstanceId)throw Error('Invalid hero')
  }
  if(!p.heroes[p.avatar]||p.parties.length!==3||!p.parties[p.preset]||p.parties.some(team=>![5,6].includes(team.length)||team.some(id=>id!==null&&!p.heroes[id])))throw Error('Invalid formation')
  if(p.version===2){
    // A practice copy may already use ID 17. Append instead of rebuilding.
    const existing=new Set(Object.values(p.heroes).map(h=>h.heroDefinitionId))
    for(const id of legacyMercenaries)if(!existing.has(id))grantHero(p,id)
    p.version=3
  }
  if(p.version===3){
    p={...newResources,...p,version:4}
    for(const h of Object.values(p.heroes)){
      if(h.level>capFor(h))h.legacyLevelCap=h.level
    }
    if(p.clear>30){p.legacyHighestFloor=p.clear;p.clear=30}
  }
  if(p.version===4){
    // v4 recorded pulls since the last 3-star, not lifetime pulls. A previous
    // original copy, including a fused one, also settles the starter guarantee.
    const alreadyWon=Object.values(p.heroes).some(h=>definitions[h.heroDefinitionId].original&&
      (h.instanceId>=originalDefinitions.length||h.resonanceRank>0))
    p.pityRemaining=alreadyWon?0:Math.max(0,summonRules.interval-(p.sinceEpic??0))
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
  if(p.version<8){
    // Rebuild slot indexes from the original item owners before merging old copies.
    for(const h of Object.values(p.heroes))h.equipmentIds=Array(8).fill(null)
    p.gear.forEach((g,index)=>{
      if(g.slot===6){
        if(['Warrior','Archer'].includes(g.role))g.slot=7
        // Stable even if the same legacy snapshot is imported twice.
        g.substat??=rollSubstat(g,()=>((index*37+g.slot*13)%101)/101)
      }
      if(g.owner!==null)p.heroes[g.owner].equipmentIds[g.slot]=index
    })
    if(p.targets)p.targets=[...new Set(p.targets.filter(t=>!/^forge:\d+:[67]:/.test(t))
      .map(t=>t.replace(/^forge:\d+:([2-5]):\d+:/,'forge:0:$1:0:')))]
  }
  if(p.version===5){
    mergeCopies(p)
    for(const [old,key] of [['vitality','less'],['focus','half'],['fury','full']]){
      p[key]=p[old]??p[key]??0
      delete p[old]
    }
    p.version=6
  }
  // Preserve the active team first when importing overlapping five-slot presets.
  const deployed=new Set()
  for(const team of [party(p),...p.parties.filter(t=>t!==party(p))]){
    if(team.length===5)team.push(null)
    const ids=team.filter(id=>id!==null).map(id=>p.heroes[id].heroDefinitionId)
    if(ids.length>5||ids.length!==new Set(ids).size)throw Error('Invalid party')
    team.forEach((id,k)=>{
      if(id===null)return
      if(deployed.has(id))team[k]=null
      else deployed.add(id)
    })
  }
  // Older fatigue timers were ten minutes from the last attempt.
  if(p.version===6){
    for(const h of Object.values(p.heroes))if(h.restUntil)h.restUntil-=4*60*1000
    p.version=7
    p.daily=[]
  }
  const previousRest=p.version<8?6:p.restMinutes??6
  if(previousRest>towerRestMinutes){
    for(const h of Object.values(p.heroes))if(h.restUntil)h.restUntil-=(previousRest-towerRestMinutes)*60*1000
  }
  p.restMinutes=towerRestMinutes
  p.version=8
  for(const h of Object.values(p.heroes))h.skillLevels.passive??=1
  if(p.city[4]&&!p.mineConverted){
    p.ore+=Math.max(0,Math.min(12,Math.floor((Date.now()-(p.gathered||Date.now()))/3600000)))*p.city[4]
  }
  // Keep unfinished starter progress from pre-pity saves. A completed cycle starts fresh.
  p.pityRemaining??=p.introRemaining
  if(!(p.pityRemaining>0))p.pityRemaining=summonRules.interval
  if(!Number.isInteger(p.eliteMisses)||p.eliteMisses<0||p.eliteMisses>=summonRules.eliteLimit)p.eliteMisses=0
  if(!Number.isSafeInteger(p.divineMisses)||p.divineMisses<0)p.divineMisses=0
  delete p.introRemaining
  p.mineConverted=true
  // A player who muted the old audio should also start with music off.
  // Keep numeric progress, quest indices and existing set IDs across the expansion.
  for(const chapter of chapters)p[chapter.material]??=0
  p.tonic??=0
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
let saveStore=accountStore()
const towerRestMinutes=3, towerRestMs=towerRestMinutes*60*1000
const towerFatigueCost=10
const exhausted=(p,now=Date.now())=>party(p).some(id=>id!==null&&p.heroes[id].fatigue>=100&&p.heroes[id].restUntil>now)
// All deployed heroes share the result. A retreat or interrupted run keeps the entry cost.
function recordFatigue(p,battle,finished=false,now=Date.now()){
  if(battle.stage.invasion||battle.stage.dungeon>=0||battle.settled)return false
  for(const unit of battle.allies){
    const h=p.heroes[unit.id]
    unit.beforeFatigue??=h.restUntil>now?h.fatigue:0
    h.fatigue=Math.min(100,unit.beforeFatigue+towerFatigueCost)
    h.restUntil=now+towerRestMs
  }
  battle.settled=finished
  return true
}
const routineDaily=[
  ['dungeons','Second Wind','Win a Daily dungeon',1,{tonic:1},'dailies'],
  ['wins','On Patrol','Win battles',3,{gold:300}],
  ['kills','Monster Hunt','Defeat enemies',30,{ore:4}],
  ['ultimates','Unleashed','Cast ultimates',5,{tomes:2}],
  ['parries','Steady Hands','Auto-parry hits',5,{stone:5}],
  ['shifts','Clocking Out','Collect a finished mining shift',1,{herbs:3},'mine'],
  ['stamina','Full Stride','Spend stamina',40,{shards:1},'dailies']
]
function mondayOf(date){
  const d=new Date(date+'T12:00:00')
  d.setDate(d.getDate()-(d.getDay()+6)%7)
  return day(d)
}
function questLog(p){
  const log=p.journal??={total:{},regions:{}}
  if(log.today?.date!==p.date){
    const week=mondayOf(p.date)
    if(log.week?.date!==week)log.week={date:week,claimed:[]}
    else if(log.today)log.week.tasks=(log.week.tasks||0)+routineDaily.filter(([key,,,n])=>log.today[key]>=n).length
    log.today={date:p.date,claimed:[],dungeons:p.daily.length}
  }
  return log
}
function countActivity(p,changes){
  const log=questLog(p)
  for(const record of [log.total,log.today,log.week]){
    for(const [key,n] of Object.entries(changes))if(n)record[key]=(record[key]||0)+n
  }
}
function refresh(p,now=Date.now()){
  for(const h of Object.values(p.heroes))if(h.restUntil&&now>=h.restUntil){
    h.fatigue=0;h.restUntil=0
  }
  if(p.date!==day(now)){p.daily=[];p.date=day(now);p.replayGems=0}
  questLog(p)
  const ticks=Math.floor((now-p.regen)/staminaInterval)
  if(p.energy>=staminaCap)return
  if(ticks>0){p.energy=Math.min(staminaCap,p.energy+ticks*staminaPerTick);p.regen+=ticks*staminaInterval}
}
// Keep legacy slot IDs. The new center-front position is slot 5.
const heroPositions=[
  [1,0,335,357],[1,2,373,470],[0,0,117,330],
  [0,1,197,413],[0,2,105,504],[1,1,405,413]
]
const frontSlot=k=>heroPositions[k]?.[0]===1
const backSlot=k=>heroPositions[k]?.[0]===0
const party=p=>p.parties[p.preset]
const owned=(p,id)=>Object.hasOwn(p.heroes,id)
const rank=p=>1+Math.floor(p.xp/100)
function equipItem(p,index,owner){
  const g=p.gear[index]
  if(!g||owner!==null&&!canEquip(p,g,owner))return false
  if(g.owner!==null)p.heroes[g.owner].equipmentIds[g.slot]=null
  if(owner!==null){
    delete g.fresh
    const ids=p.heroes[owner].equipmentIds
    if(ids[g.slot]!==null)p.gear[ids[g.slot]].owner=null
    ids[g.slot]=index
  }
  g.owner=owner
  if(owner!==null){
    const totals=questLog(p).total
    const items=p.gear.filter(item=>item.owner===owner)
    totals.equipped=Math.max(totals.equipped||0,items.filter(g=>g.slot<6).length)
    totals.setPieces=Math.max(totals.setPieces||0,...Object.values(setProgress(items).counts))
  }
  return true
}
function stats(p,id,items=p.gear.filter(g=>g.owner===id)){
  return gearStatsFor(p,id,items.map(modifiers),setProgress(items))
}
function gearStatsFor(p,id,adds,{counts,bonus,pair}){
  const def=definitionOf(p,id),s=derivedStats(def,p.heroes[id])
  const attacks=['physicalAtk','magicAtk','healingPower']
  for(const add of [...adds,bonus]){
    for(const key of attacks)s[key]+=add.atk||0
    for(const key of ['physicalDef','magicDef'])s[key]+=add.def||0
    for(const key of ['hp',...specialties,'magicDef','cooldownReduction'])s[key]+=add[key]||0
  }
  const percent=key=>adds.reduce((sum,item)=>sum+(item[key]||0),bonus[key]||0)/100
  s.hp*=1+p.city[5]*.05+percent('hpPercent')
  for(const key of ['physicalDef','magicDef'])s[key]*=1+percent('defPercent')
  s.freezeResistance=bonus.freezeResistance||0
  s.attackSpeed*=1+bonus.speed/100
  for(const key of attacks)s[key]*=1+p.city[1]*.05+percent('atkPercent')
  for(const key of ['hp','physicalAtk','physicalDef','magicAtk','magicDef','maxMp','healingPower'])s[key]=Math.round(s[key])
  const atk=['Mage','Support'].includes(def.class)?s.magicAtk:s.physicalAtk
  const offense=def.class==='Support'?(atk+s.healingPower)/2:atk
  const power=Math.round(s.hp*.45+(s.physicalDef+s.magicDef)*3+
    offense*9*(1+s.criticalRate*.006+s.cooldownReduction*.005)*(.7+.3*s.attackSpeed))
  return {...s,atk,def:s.physicalDef,sets:counts,pair,setBonus:bonus,power}
}
const power=p=>party(p).reduce((n,id)=>n+(id===null?0:stats(p,id).power),0)
