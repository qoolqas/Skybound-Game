'use strict'
// Class order also indexes the two weapon rows of the loot atlas.
const roles=['Tank','Warrior','Assassin','Archer','Mage','Support']
const slots=['Main Hand','Off Hand','Helmet','Chest Armor','Leg Armor','Boots','Necklace','Ring']
const rarities=['Normal','Rare','Epic']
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
const epicSet=g=>g.rarity===2?epicSets.find(set=>set.id===(g.setId??'skyward')):null
// A current Epic helps against the next boss without requiring a complete set.
function bossGear(p,id,stage){
  if(!stage.boss||!stage.chapter)return 0
  const slots=new Set()
  for(const item of p.gear){
    if(item.slot<6&&item.owner===id&&epicSet(item)?.tier>=stage.chapter)slots.add(item.slot)
  }
  return Math.min(bossGearBonus.limit,slots.size)
}
// Allow a full chapter of catch-up. One recent core piece bypasses resistance.
function bossResistance(p,id,stage){
  if(!stage.boss||stage.chapter<3)return 0
  let best=0
  for(const g of p.gear)if(g.owner===id&&g.slot<6)best=Math.max(best,epicSet(g)?.tier??0)
  return Math.max(0,Math.min(2,stage.chapter-1-best))*20
}
const bossGearBonus={damage:.05,pulse:.05,limit:2}
function setProgress(items){
  const counts={},bonus={hp:0,atk:0,def:0,speed:0,atkPercent:0,cooldownReduction:0}
  let pair=null
  function add(values){for(const [k,v] of Object.entries(values))bonus[k]+=v}
  for(const set of epicSets){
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
  const set=gearSets[roles.indexOf(g.role??'Tank')]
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
  if(!Number.isInteger(slot)||slot<0||slot>=6||rarity===2&&!set)return null
  const steps=set?set.floor/10-1:0,m=[130,115,85,120,100,75][slot]
  const gold=Math.round([400,1000,1800][rarity]*1.5**steps*m*(smithLevel>=4?9:10)/1000)
  const ore=Math.round([6,12,18][rarity]*1.35**steps*m/100)
  return {gold,ore,...(set?{[set.theme.material]:1}:{})}
}
function sameRecipe(a,b){
  return a.slot===b.slot&&a.rarity===b.rarity&&epicSet(a)===epicSet(b)&&(a.slot>=2||a.role===b.role)
}
function salvageOre(p,g){
  if(!g||g.owner!==null||g.locked||g.slot>=6||!p.gear.some(x=>x!==g&&sameRecipe(g,x)))return 0
  return Math.round(recipe(g.slot,g.rarity,g.setId).ore/4)
}
function dismantle(p,index){
  const ore=salvageOre(p,p.gear[index])
  if(!ore)return false
  p.gear.splice(index,1)
  for(const h of Object.values(p.heroes))h.equipmentIds=h.equipmentIds.map(i=>i>index?i-1:i)
  p.ore+=ore
  return true
}
const potions={
  less:{name:'Less Health Potion',rarity:0,heal:.3,icon:18,lv:1,cost:{gold:80,herbs:2},text:'Restore 30% of max HP.'},
  half:{name:'Half Health Potion',rarity:1,heal:.5,icon:19,lv:2,cost:{gold:180,herbs:4},text:'Restore 50% of max HP.'},
  full:{name:'Full Health Potion',rarity:2,heal:1,icon:20,lv:3,cost:{gold:420,herbs:7},text:'Restore 100% of max HP.'}
}
const canPay=(p,cost)=>Object.entries(cost).every(([k,n])=>Number.isFinite(n)&&n>=0&&p[k]>=n)
function pay(p,cost){
  if(!canPay(p,cost))return false
  for(const [k,n] of Object.entries(cost))p[k]-=n
  return true
}
function smith(p,role,slot,rarity,setId='skyward'){
  if(!Number.isInteger(slot)||!Number.isInteger(rarity)||!roles.includes(role)||slot>=6||!slots[slot]||!rarities[rarity])return false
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
function brew(p,key){
  const potion=potions[key]
  if(!potion||p.city[3]<potion.lv||!pay(p,potion.cost))return false
  p[key]++
  countActivity(p,{brewed:1})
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
const summonRules={price:100,interval:10,chance:[69,25,5,1]}
function poolFor(p,star){
  return Object.values(definitions).filter(h=>h.originStar===star)
}
function summon(p,count,random=Math.random){
  if(![1,10].includes(count)||!pay(p,{gems:summonRules.price*count}))return []
  const results=[]
  countActivity(p,{summons:count})
  for(let k=0;k<count;k++){
    let roll=random()*100,star=summonRules.chance.length
    while(star>1&&roll>=summonRules.chance[star-1]){
      roll-=summonRules.chance[star-1]
      star--
    }
    // The recurring guarantee raises low rolls without replacing a natural Elite.
    if(p.pityRemaining===1)star=Math.max(3,star)
    p.pityRemaining=p.pityRemaining===1?summonRules.interval:p.pityRemaining-1
    const pool=poolFor(p,star),h=pool[Math.floor(random()*pool.length)]
    const existing=heroByDefinition(p,h.id)
    const v=existing||grantHero(p,h.id)
    const label=!existing?'New hero':addFragments(p,v)?'+1 fragment':'+'+star*3+' shards'
    results.push({id:v.instanceId,star,label})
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
function switchSlot(p,dest,id){
  const team=party(p)
  if(!Number.isInteger(dest)||dest<0||dest>=5||!owned(p,id)||p.heroes[id].mine)return false
  if(team.some(k=>k!==null&&k!==id&&definitionOf(p,k)===definitionOf(p,id)))return false
  const other=team.indexOf(id)
  if(other>=0)team[other]=team[dest]
  team[dest]=id
  return true
}
