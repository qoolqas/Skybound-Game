'use strict'
// Class order also indexes the two weapon rows of the loot atlas.
const roles=['Tank','Warrior','Assassin','Archer','Mage','Support']
const slots=['Main Hand','Off Hand','Helmet','Chest Armor','Leg Armor','Boots','Necklace','Ring']
const rarities=['Normal','Rare','Epic','Unique']
const setMilestones=[2,3,5,6]
const epicSets=['Greenveil','Redrock','Fanghollow','Moonfrost','Ashen','Skyward'].map((name,i)=>({
  id:name.toLowerCase(),name,base:[10,15,24,40,64,96][i],tier:i+1,theme:chapters[i],
  floor:(i+1)*10,boss:monsters[floors[(i+1)*10-1][2][0]].name,
  bonuses:[{atk:[8,10,13,17,22,28][i]},{def:[5,6,8,10,13,17][i],hp:[80,100,130,170,220,280][i]},
    {speed:[3,3.5,4,4.5,5,6][i]},{atkPercent:[4,6,9,14,20,24][i]}],
  necklace:{hp:[80,100,130,165,210,270][i],magicDef:[4,5,7,9,11,14][i]},
  ring:{atk:[7,9,11,14,18,24][i],criticalRate:[1,1.4,1.8,2.2,2.6,3][i]},
  pair:{hp:[60,80,100,130,170,220][i],cooldownReduction:[2,2.5,3,3.5,4,5][i]}
}))
epicSets.push({id:'eclipse',name:'Eclipse',tier:7,theme:chapters[6],floor:70,boss:'Azrael',base:124,
  bonuses:[{atk:35},{def:25,hp:350},{speed:8},{atkPercent:26}],
  necklace:{hp:340,magicDef:15},ring:{atk:31,criticalRate:3.5},pair:{hp:270,cooldownReduction:5.5}})
const iceDragonSet={
  id:'ice-dragon',name:'Ice Dragon',tier:7,base:150,
  bonuses:[{atk:42},{def:34,hp:420},{speed:10},{atkPercent:30,freezeResistance:15}],
  necklace:{hp:420,magicDef:12},ring:{atk:38,criticalRate:4},pair:{hp:320,cooldownReduction:6}
}
const gearCollections=[...epicSets,iceDragonSet]
function epicSet(g){
  if(g.rarity===3&&g.setId===iceDragonSet.id)return iceDragonSet
  return g.rarity===2?epicSets.find(set=>set.id===(g.setId??'skyward')):null
}
// A current Epic helps against the next boss without requiring a complete set.
function bossGear(p,id,stage){
  if(!stage.boss||!stage.chapter)return 0
  const slots=new Set()
  for(const item of p.gear){
    if(item.slot<6&&item.owner===id&&epicSet(item)?.tier>=(stage.gearTier??stage.chapter))slots.add(item.slot)
  }
  return Math.min(bossGearBonus.limit,slots.size)
}
// Allow a full chapter of catch-up. One recent core piece bypasses resistance.
function bossResistance(p,id,stage){
  if(!stage.boss||stage.chapter<3)return 0
  let best=0
  for(const g of p.gear)if(g.owner===id&&g.slot<6)best=Math.max(best,epicSet(g)?.tier??0)
  return Math.max(0,Math.min(2,(stage.gearTier??stage.chapter)-1-best))*20
}
const bossGearBonus={damage:.05,pulse:.05,limit:2}
function setProgress(items){
  const counts={},bonus={hp:0,atk:0,def:0,speed:0,atkPercent:0,cooldownReduction:0}
  let pair=null
  function add(values){for(const [k,v] of Object.entries(values))bonus[k]=(bonus[k]||0)+v}
  for(const set of gearCollections){
    const worn=new Set(items.filter(g=>epicSet(g)===set).map(g=>g.slot))
    if(worn.has(6)&&worn.has(7)){pair=set.id;add(set.pair)}
    worn.delete(6);worn.delete(7)
    counts[set.id]=worn.size
    set.bonuses.forEach((values,i)=>{if(worn.size>=setMilestones[i])add(values)})
  }
  return {counts,bonus,pair}
}
const gearSets=[
  ['Bastion','Sentinel sword','Tower shield'],['Lion','Battle axe','Buckler'],
  ['Night','Twin knives','Throwing blades'],['Wildwood','Longbow','Quiver'],
  ['Astral','Star wand','Grimoire'],['Dawn','Scepter','Sacred orb']
]
const gearName=g=>{
  if(g.setId==='eclipse'&&g.slot>=6)return g.slot===6?'Halo of Dawn':'Ring of Dusk'
  const set=gearSets[roles.indexOf(g.role??'Tank')]
  if(g.rarity===3){
    if(g.slot>=6)return g.slot===6?'Ice Dragon Heart':'Ice Dragon Fang'
    if(g.slot<2)return 'Ice Dragon '+[['Sword','Axe','Twin Daggers','Bow','Staff','Scepter'],
      ['Shield','Buckler','Throwing Blade','Quiver','Grimoire','Orb']][g.slot][roles.indexOf(g.role??'Tank')]
  }
  if(g.slot>=2)return (epicSet(g)?.name??rarities[g.rarity])+' '+slots[g.slot]
  return (epicSet(g)?.name??set[0])+' '+set[g.slot+1]
}
function gearIcon(g){
  return g.slot>=2?g.slot+10:6*g.slot+Math.max(0,roles.indexOf(g.role))
}
const specialties=['physicalDef','physicalAtk','criticalRate','attackSpeed','magicAtk','healingPower']
function rollSubstat(g,random){
  const n=epicSet(g)?.tier??1
  const choices=g.slot===6?[{atk:n+1},{physicalDef:n+1}]:[{hp:12*n+12},{magicDef:n+1}]
  choices.push({attackSpeed:.005*(n+1)},{cooldownReduction:.5+.25*n})
  return choices[Math.floor(random()*choices.length)]
}
function modifiers(g){
  const stats=baseModifiers(g)
  if(g.rarity!==3)return stats
  const shield=g.slot===1&&['Tank','Warrior'].includes(g.role)
  const extra=[{atkPercent:3},shield?{defPercent:2}:{atkPercent:2},{defPercent:2},{hpPercent:3},
    {defPercent:2},{hpPercent:2},{hpPercent:2},{atkPercent:2}]
  return {...stats,...extra[g.slot]}
}
function baseModifiers(g){
  const r=g.rarity,set=epicSet(g),base=set?.base??[3,6][r],i=roles.indexOf(g.role??'Tank')
  const n=set?set.tier+2:r+1
  if(g.slot>=6){
    const main=set?(g.slot===6?set.necklace:set.ring):g.slot===6?{hp:base*7,magicDef:n}:{atk:base,criticalRate:n*.3}
    return {...main,...g.substat}
  }
  if(g.slot>=2)return [
    {def:Math.round(base*.6),magicDef:n},{hp:base*12,physicalDef:n},
    {def:Math.round(base*.8),hp:n*5},{hp:base*6,magicDef:n}
  ][g.slot-2]
  const shield=g.slot===1&&i<=1
  const add=shield?{def:Math.round(base*.8)}:{atk:Math.round(base*(g.slot ? .8 : 1.5))}
  add[specialties[i]]=[n,n,n*.65,n*.009,n,n+1][i]
  return add
}
const swordUsers=['Tank','Warrior','Assassin']
const magicUsers=['Mage','Support']
const sharedGear={
  Tank:{0:swordUsers},
  Mage:{0:magicUsers,1:magicUsers},
  Support:{0:magicUsers,1:magicUsers}
}
function gearClasses(g){
  if(g.slot>=2)return roles
  if(g.role==null)return gearClasses({...g,role:'Tank'})
  if(!roles.includes(g.role))return []
  return sharedGear[g.role]?.[g.slot]??[g.role]
}
function recipesFor(wearer,slot){
  if(slot>=6)return []
  if(slot>=2)return [wearer]
  return [wearer,...roles.filter(r=>r!==wearer&&gearClasses({role:r,slot}).includes(wearer))]
}
function autoEquip(p,id){
  const worn=p.heroes[id].equipmentIds
  const choices=slots.map(()=>new Map())
  p.gear.forEach((g,index)=>{
    if(g.owner!==id&&(g.owner!==null||!canEquip(p,g,id)))return
    const add=modifiers(g),group=choices[g.slot]
    const key=JSON.stringify([epicSet(g)?.id,add])
    // Identical copies are interchangeable. Prefer the one already equipped.
    if(!group.has(key)||g.owner===id)group.set(key,{g,index,add})
  })
  const groups=choices.filter(group=>group.size).map(group=>{
    const options=Array.from(group.values())
    for(const option of options)option.power=stats(p,id,[option.g]).power
    return options.sort((a,b)=>b.power-a.power)
  })
  const maxima=groups.map(group=>{
    const max={}
    for(const {add} of group)for(const [key,value] of Object.entries(add))
      max[key]=Math.max(max[key]||0,value)
    return max
  })
  const remaining=groups.map((_,i)=>groups.slice(i).flat().map(o=>o.g))
  const before=stats(p,id).power
  let best=before,plan=[]
  const picked=[],items=[],adds=[]
  function visit(i){
    if(i===groups.length){
      const score=gearStatsFor(p,id,adds,setProgress(items)).power
      if(score>best){
        best=score
        plan=picked.filter(({g,index})=>worn[g.slot]!==index)
      }
      return
    }
    // Bound unfinished sets by counting every available set once per slot.
    // Accessory pairs are ordered by increasing tier, so the strongest wins.
    const sets=setProgress(items.concat(remaining[i]))
    if(gearStatsFor(p,id,adds.concat(maxima.slice(i)),sets).power<=best)return
    for(const option of groups[i]){
      picked.push(option)
      items.push(option.g)
      adds.push(option.add)
      visit(i+1)
      adds.pop()
      items.pop()
      picked.pop()
    }
  }
  visit(0)
  for(const {index} of plan)equipItem(p,index,id)
  return {changed:plan.length,gain:best-before}
}
function canEquip(p,g,id){
  return !!g&&owned(p,id)&&gearClasses(g).includes(definitionOf(p,id).class)
}
const epicSmithLevel=floor=>floor<=30?2:floor<=60?3:4
function forgeGate(p,rarity,set){
  const level=set?epicSmithLevel(set.floor):rarity+1
  return [p.city[2]<level?'Blacksmith Lv. '+level:'',set&&p.clear<set.floor?'Clear F'+set.floor:''].filter(Boolean).join(' · ')
}
function recipe(slot,rarity,setId='skyward',smithLevel=1){
  const set=epicSet({rarity,setId})
  if(rarity>2||!Number.isInteger(slot)||slot<0||slot>=6||rarity===2&&!set)return null
  const steps=set?set.floor/10-1:0,m=[130,115,85,120,100,75][slot]
  const gold=Math.round([400,1000,1800][rarity]*1.5**steps*m*(smithLevel>=4?9:10)/1000)
  const ore=Math.round([6,12,18][rarity]*1.35**steps*m/100)
  return {gold,ore,...(set?{[set.theme.material]:1}:{})}
}
function sameRecipe(a,b){
  return a.slot===b.slot&&a.rarity===b.rarity&&epicSet(a)===epicSet(b)&&(a.slot>=2||a.role===b.role)
}
function copyOre(g){
  if(!g||g.rarity===3||g.owner!==null||g.locked||g.slot>=6)return 0
  return Math.round(recipe(g.slot,g.rarity,g.setId).ore/4)
}
function salvageOre(p,g){
  const ore=copyOre(g)
  return ore&&p.gear.some(x=>x!==g&&sameRecipe(g,x))?ore:0
}
function salvageChoices(p,visible){
  const groups=[]
  p.gear.forEach((g,index)=>{
    let group=groups.find(row=>sameRecipe(row.g,g))
    if(!group)groups.push(group={g,items:[],protected:false})
    const ore=copyOre(g)
    if(!ore||!visible.has(index))group.protected=true
    else group.items.push({g,index,ore,rank:g.rarity+(epicSet(g)?.tier??0)})
  })
  // An equipped, locked or filtered-out copy already satisfies the reserve.
  return groups.flatMap(group=>group.items.slice(group.protected?0:1)).sort((a,b)=>a.rank-b.rank)
}
function dismantleBatch(p,indices){
  const remove=new Set(indices)
  if(!remove.size||remove.size!==indices.length)return false
  const kept=[],remap=[]
  p.gear.forEach((g,i)=>{
    if(!remove.has(i))remap[i]=kept.push(g)-1
  })
  let ore=0
  for(const i of remove){
    if(!Number.isInteger(i))return false
    const value=salvageOre({gear:kept},p.gear[i])
    if(!value)return false
    ore+=value
  }
  p.gear=kept
  for(const h of Object.values(p.heroes))h.equipmentIds=h.equipmentIds.map(i=>i===null?null:remap[i])
  p.ore+=ore
  return true
}
function dismantle(p,index){
  return dismantleBatch(p,[index])
}
function availablePotion(p,preferred=p.defaultPotion??undefined){
  if(preferred===null)return null
  return potions[preferred]&&p[preferred]>0?preferred:Object.keys(potions).find(k=>p[k]>0)
}
const potionCount=p=>p.less+p.half+p.full
const potions={
  less:{name:'Less Health Potion',rarity:0,heal:.3,icon:18,lv:1,cost:{gold:130,herbs:4},text:'Restore 30% of max HP.'},
  half:{name:'Half Health Potion',rarity:1,heal:.5,icon:19,lv:2,cost:{gold:390,herbs:10},text:'Restore 50% of max HP.'},
  full:{name:'Full Health Potion',rarity:2,heal:1,icon:20,lv:3,cost:{gold:1170,herbs:25},text:'Restore 100% of max HP.'}
}
const canPay=(p,cost)=>Object.entries(cost).every(([k,n])=>Number.isFinite(n)&&n>=0&&p[k]>=n)
function pay(p,cost){
  if(!canPay(p,cost))return false
  for(const [k,n] of Object.entries(cost))p[k]-=n
  return true
}
function smith(p,role,slot,rarity,setId='skyward'){
  if(!Number.isInteger(slot)||!Number.isInteger(rarity)||!roles.includes(role)||slot>=6||!slots[slot]||rarity>2||!rarities[rarity])return false
  const item={role,slot,rarity,owner:null,fresh:true}
  if(rarity===2){
    item.setId=setId
    if(!epicSet(item))return false
  }
  if(forgeGate(p,rarity,epicSet(item))||!pay(p,recipe(slot,rarity,setId,p.city[2])))return false
  p.gear.push(item)
  countActivity(p,{crafted:1})
  return true
}
function brewCost(key,amount){
  const {gold,herbs}=potions[key].cost
  return {gold:gold*amount,herbs:herbs*amount}
}
function maxBrew(p,key){
  const {gold,herbs}=potions[key].cost
  return Math.floor(Math.min(p.gold/gold,p.herbs/herbs))
}
function brew(p,key,amount=1){
  if(!Object.hasOwn(potions,key)||!Number.isSafeInteger(amount)||amount<1)return false
  const potion=potions[key]
  if(p.city[3]<potion.lv||!pay(p,brewCost(key,amount)))return false
  p[key]+=amount
  countActivity(p,{brewed:amount})
  return true
}
function requirement(i,level){return Math.max(level+1,i>6?3:i>3?2:1)}
const cityFloors=[0,10,30,60]
// Price by the earliest eligible floor, never by the player's current progress.
function buildingFloor(i,level){
  return Math.max(cityFloors[requirement(i,level)-1],districts[siteDistrict[i]]?.floor??0)
}
function buildingGate(p,i){
  if(p.city[i]>=4)return 'Max level'
  const level=p.city[i],hall=requirement(i,level),floor=buildingFloor(i,level)
  if(!hasDistrict(p,siteDistrict[i]))return districts[siteDistrict[i]].name
  if(p.clear<floor)return 'Clear F'+floor
  if(i&&p.city[0]<hall)return 'Town Hall Lv. '+hall
  return ''
}
function buildingCost(p,i){
  const level=p.city[i],steps=buildingFloor(i,level)/10
  return {gold:Math.round((i===0?640:360)*1.8**level*1.4**steps),
    stone:Math.round((i===0?8:5)*1.5**level*1.25**steps),
    ...(level>=2?{ore:Math.round(3*1.4**steps)}:{})}
}
const buildSeconds=[5,10,20,40]
const expansion=(name,floor)=>({name,hall:2,floor,cost:{
  gold:Math.round(900*1.4**(floor/10-1)),stone:Math.round(12*1.25**(floor/10-1))
}})
const districts=[
  expansion('West Gardens',10),
  expansion('East Heights',20),
  {name:'South Terrace'}
]
// Facility IDs are stable across saves. Town Hall, Training, Smith, Alchemy and Archive stay central.
const siteDistrict=[-1,-1,-1,-1,0,-1,1,0,1]
function hasDistrict(p,k){
  return k===-1||k===2||!!p.districts?.[k]||siteDistrict.some((d,i)=>d===k&&(p.city[i]>0||p.construction?.[i]))
}
function expandCity(p,index){
  const d=districts[index]
  if(!d||hasDistrict(p,index)||p.clear<d.floor||p.city[0]<d.hall||!pay(p,d.cost))return false
  p.districts??=[false,false,false]
  p.districts[index]=true
  return true
}
function buildSite(p,i,start=null){
  const level=p.city[i]
  if(!facilities[i]||p.construction?.[i]||level>=4||buildingGate(p,i)||!pay(p,buildingCost(p,i)))return false
  if(start===null)finishSite(p,i)
  else{
    p.construction??={}
    p.construction[i]={level:level+1,end:start+buildSeconds[level]*1000}
  }
  return true
}
function finishSite(p,i){
  if(i===4&&!p.city[i])p.gathered=Date.now()
  p.city[i]++
}
function completeSites(p,now=Date.now()){
  const done=[]
  for(const [key,job] of Object.entries(p.construction||{})){
    if(job.end>now)continue
    delete p.construction[key]
    const i=Number(key)
    if(facilities[i]&&job.level===p.city[i]+1&&job.level<=4){
      finishSite(p,i)
      done.push(i)
    }
  }
  return done
}
const summonRules={price:100,interval:10,eliteLimit:90,divineCapPull:450,chance:[68.8,25,5,1,.2]}
function summonOdds(p){
  const pull=p.eliteMisses+1
  const [common,uncommon,rare,base,baseDivine]=summonRules.chance
  const divinePull=(p.divineMisses??0)+1
  const divine=divinePull>=summonRules.divineCapPull?15:divinePull>=426?5:divinePull>=401?2:divinePull>=376?1:divinePull>=351?0.5:baseDivine
  if(pull>=summonRules.eliteLimit)return [0,0,0,100-divine,divine]
  const elite=pull>=86?20:pull>=81?10:pull>=76?5:pull>=71?3:base
  if(p.pityRemaining===1)return [0,0,100-elite-divine,elite,divine]
  return [+(common+base-elite+baseDivine-divine).toFixed(1),uncommon,rare,elite,divine]
}
function poolFor(p,star){
  return Object.values(definitions).filter(h=>h.originStar===star)
}
function elitePool(p){
  const entries=poolFor(p,4).map(hero=>({hero,weight:hero.id===p.lastEliteId?85:100}))
  return {entries,total:entries.reduce((sum,entry)=>sum+entry.weight,0)}
}
function pickSummonHero(p,star,roll){
  if(star!==4){
    const pool=poolFor(p,star)
    return pool[Math.floor(roll*pool.length)]
  }
  const {entries,total}=elitePool(p)
  let target=roll*total
  for(const {hero,weight} of entries){
    if(target<weight)return hero
    target-=weight
  }
  return entries[entries.length-1].hero
}
function summon(p,count,random=Math.random,ticket=false){
  if(ticket){
    if(count!==10||!(p.events?.tickets>0))return []
    p.events.tickets--
  }else if(![1,10].includes(count)||!pay(p,{gems:summonRules.price*count}))return []
  const results=[]
  countActivity(p,{summons:count})
  for(let k=0;k<count;k++){
    const odds=summonOdds(p)
    // Divine occupies the top of the roll even on guaranteed pulls.
    let roll=random()*100
    let star=roll>=100-odds[4]?5:4
    while(star>1&&star<5&&roll>=odds[star-1]){
      roll-=odds[star-1]
      star--
    }
    p.eliteMisses=star===4||p.eliteMisses+1>=summonRules.eliteLimit?0:p.eliteMisses+1
    p.divineMisses=star===5?0:(p.divineMisses??0)+1
    p.pityRemaining=p.pityRemaining===1?summonRules.interval:p.pityRemaining-1
    const h=pickSummonHero(p,star,random())
    if(star===4)p.lastEliteId=h.id
    const existing=heroByDefinition(p,h.id)
    const v=existing||grantHero(p,h.id)
    if(existing)addFragments(p,v)
    results.push({id:v.instanceId,star,label:existing?'+1 fragment':'New hero'})
  }
  return results
}
const shifts=[
  {minutes:15,ore:3,stone:1},{minutes:60,ore:10,stone:4},
  {minutes:240,ore:34,stone:14},{minutes:480,ore:60,stone:26}
]
function lifeSkill(h){
  if(['kessa','brann','marek','original-kael','yara','sella','garrick'].includes(h.id))return {label:'Stoneworker · +30% mining stone',stone:.30}
  if(['oren','pell','tilda','lio','original-aria','mara'].includes(h.id))return {label:'Hauler · +12% mining yield',stone:.12,ore:.12}
  return {label:'Prospector · +18% mining ore',ore:.18}
}
const mineSlots=p=>Math.ceil(p.city[4]*.75)
const partyMining=p=>party(p).some(id=>id!==null&&p.heroes[id].mine)
function shiftLoot(p,id,index){
  const bonus=lifeSkill(definitionOf(p,id)),shift=shifts[index]
  return Object.fromEntries(['ore','stone'].map(k=>[k,Math.round(shift[k]*(1+(p.city[4]-1)*.1+(bonus[k]||0)))]))
}
function startMining(p,id,index,now=Date.now()){
  const h=p.heroes[id]
  if(!h||h.mine||!shifts[index]||h.fatigue>=100&&h.restUntil>now||
    Object.values(p.heroes).filter(v=>v.mine).length>=mineSlots(p)||
    party(p).includes(id)&&!party(p).some(v=>v!==null&&v!==id&&!p.heroes[v].mine))return false
  h.mine={start:now,end:now+shifts[index].minutes*60000,loot:shiftLoot(p,id,index)}
  return true
}
function miningYield(job,now=Date.now()){
  const progress=Math.min(1,Math.max(0,(now-job.start)/(job.end-job.start)))
  return Object.fromEntries(Object.entries(job.loot).map(([k,n])=>[k,Math.floor(n*progress)]))
}
function recallMiner(p,id,now=Date.now()){
  const h=p.heroes[id]
  if(!h?.mine)return false
  const loot=miningYield(h.mine,now)
  if(now>=h.mine.end){
    countActivity(p,{shifts:1})
    h.lastShift=shifts.findIndex(s=>s.minutes*60000===h.mine.end-h.mine.start)
  }
  reward(p,loot)
  delete h.mine
  return loot
}
function collectFinished(p,now=Date.now()){
  const total={ore:0,stone:0}
  for(const h of Object.values(p.heroes)){
    if(!h.mine||h.mine.end>now)continue
    const loot=recallMiner(p,h.instanceId,now)
    total.ore+=loot.ore;total.stone+=loot.stone
  }
  return total
}
function autoWorkers(p,index,now=Date.now()){
  const protectedIds=new Set(p.parties.flat())
  const heroes=Object.values(p.heroes)
  const free=mineSlots(p)-heroes.filter(h=>h.mine).length
  const yieldScore=id=>Object.values(shiftLoot(p,id,index)).reduce((a,b)=>a+b,0)
  return heroes.filter(h=>!protectedIds.has(h.instanceId)&&!h.mine&&!(h.fatigue>=100&&h.restUntil>now))
    .map(h=>h.instanceId).sort((a,b)=>yieldScore(b)-yieldScore(a)).slice(0,Math.max(0,free))
}
// Rank complete parties, so a slightly weaker hero can complete a useful pair.
// These are selection weights only. They never change combat stats or displayed Power.
function autoFormation(p,daily=false,now=Date.now()){
  const reserved=new Set(p.parties.filter((_,i)=>i!==p.preset).flat())
  const pool=[]
  for(const hero of Object.values(p.heroes)){
    const id=hero.instanceId
    if(reserved.has(id)||hero.mine||(!daily&&hero.fatigue>=100&&hero.restUntil>now))continue
    const {class:role,id:key}=definitionOf(p,id)
    const {power,hp,physicalDef,magicDef}=stats(p,id)
    const training=Object.values(hero.skillLevels).reduce((sum,n)=>sum+n-1,0)
    pool.push({id,key,role,value:power*(1+.008*training),bulk:hp+5*(physicalDef+magicDef)})
  }
  if(!pool.length)return null
  pool.sort((a,b)=>b.value-a.value||a.id-b.id)
  const size=Math.min(5,pool.length),picked=[],counts={},keys=new Set()
  let bestScore=-1,bestTeam
  function choose(start,total){
    const needed=size-picked.length
    if(!needed){
      const guards=(counts.Tank||0)+(counts.Warrior||0)
      let bonus=counts.Tank ? .10 : guards ? .05 : 0
      if(guards>=2)bonus+=.05
      if(counts.Support)bonus+=.07
      if(counts.Archer||counts.Mage)bonus+=.05
      if(counts.Support>1)bonus-=.05*(counts.Support-1)
      if(guards>3)bonus-=.05*(guards-3)
      for(const bond of bonds){
        const [a,b]=bond.pair||bond.roles
        if(bond.pair?keys.has(a)&&keys.has(b):counts[a]&&counts[b])bonus+=.015
      }
      const score=total*(1+bonus)
      if(score>bestScore){bestScore=score;bestTeam=picked.slice()}
      return
    }
    for(let i=start;i<=pool.length-needed;i++){
      const h=pool[i]
      picked.push(h)
      keys.add(h.key)
      counts[h.role]=(counts[h.role]||0)+1
      choose(i+1,total+h.value)
      counts[h.role]--
      keys.delete(h.key)
      picked.pop()
    }
  }
  choose(0,0)

  // Put the strongest guard in the center, then fill the flanks.
  const order=['Tank','Warrior','Assassin','Archer','Mage','Support']
  const priority=h=>h.role==='Mage'&&definitions[h.key].skillReferences.active.melee?2.5:order.indexOf(h.role)
  bestTeam.sort((a,b)=>priority(a)-priority(b)||b.bulk-a.bulk)
  const melee=bestTeam.filter(h=>priority(h)<3).length
  const front=bestTeam.splice(0,Math.min(3,Math.max(melee,size-3)))
  const slots=Array(6).fill(null)
  front.forEach((h,i)=>slots[[5,0,1][i]]=h.id)
  bestTeam.reverse().forEach((h,i)=>slots[[3,2,4][i]]=h.id)
  return slots
}
function switchSlot(p,dest,id,transfer=false){
  const team=party(p)
  if(!Number.isInteger(dest)||dest<0||dest>=team.length||!owned(p,id)||p.heroes[id].mine)return false
  if(team.some(k=>k!==null&&k!==id&&definitionOf(p,k)===definitionOf(p,id)))return false
  const other=team.indexOf(id)
  if(other<0&&team[dest]===null&&team.filter(k=>k!==null).length>=5)return false
  const source=p.parties.find(t=>t!==team&&t.includes(id))
  if(source&&!transfer)return false
  if(source)source[source.indexOf(id)]=null
  if(other>=0)team[other]=team[dest]
  team[dest]=id
  return true
}
