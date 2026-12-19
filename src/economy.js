'use strict'
// Class order also indexes the two weapon rows of the loot atlas.
const roles=['Tank','Warrior','Assassin','Archer','Mage','Support']
const slots=['Main Hand','Off Hand','Helmet','Chest Armor','Leg Armor','Boots','Accessory']
const rarities=['Normal','Rare','Epic']
const setMilestones=[2,3,5,7]
const epicSets=[
  {id:'greenveil',name:'Greenveil',bonuses:[['hp',10],['atk',6],['def',9],['speed',8]]},
  {id:'redrock',name:'Redrock',bonuses:[['def',12],['hp',14],['atk',9],['def',11]]},
  {id:'fanghollow',name:'Fanghollow',bonuses:[['speed',7],['atk',9],['hp',14],['atk',11]]},
  {id:'moonfrost',name:'Moonfrost',bonuses:[['def',15],['hp',16],['atk',12],['speed',12]]},
  {id:'ashen',name:'Ashen',bonuses:[['atk',10],['speed',8],['hp',16],['atk',16]]},
  {id:'skyward',name:'Skyward',bonuses:[['hp',18],['atk',12],['def',18],['atk',18]]}
].map((set,i)=>({...set,base:10+3*i,tier:i+1,theme:chapters[i],floor:(i+1)*10,boss:monsters[floors[(i+1)*10-1][2][0]].name}))
const epicSet=g=>g.rarity===2?epicSets.find(set=>set.id===(g.setId??'skyward')):null
// A current Epic helps against the next boss without requiring a complete set.
function bossGear(p,id,stage){
  if(!stage.boss||!stage.chapter)return 0
  const slots=new Set()
  for(const item of p.gear){
    if(item.owner===id&&epicSet(item)?.tier>=stage.chapter)slots.add(item.slot)
  }
  return Math.min(bossGearBonus.limit,slots.size)
}
const bossGearBonus={damage:.15,pulse:.15,limit:2}
function setProgress(items){
  const counts={},bonus={hp:0,atk:0,def:0,speed:0}
  for(const set of epicSets){
    const count=new Set(items.filter(g=>epicSet(g)===set).map(g=>g.slot)).size
    counts[set.id]=count
    set.bonuses.forEach(([stat,value],i)=>{
      if(count>=setMilestones[i])bonus[stat]+=value
    })
  }
  return {counts,bonus}
}
const gearSets=[
  ['Bastion','Sentinel sword','Tower shield','Greathelm','Cuirass','Greaves','Iron treads','Guardian seal'],
  ['Lion','Battle axe','Buckler','War helm','Brigandine','Plate leggings','War boots','Duelist ring'],
  ['Night','Twin knives','Throwing blades','Hood','Shadow vest','Silent wraps','Soft boots','Fang pendant'],
  ['Wildwood','Longbow','Quiver','Ranger hood','Hunting coat','Trail leggings','Pathfinders','Hawk ring'],
  ['Astral','Star wand','Grimoire','Circlet','Silk robe','Rune leggings','Moon shoes','Mana focus'],
  ['Dawn','Scepter','Sacred orb','Diadem','Vestments','Sacred wraps','Pilgrim boots','Sun pendant']
]
const gearName=g=>{
  const set=gearSets[roles.indexOf(g.role??'Tank')]
  return (epicSet(g)?.name??set[0])+' '+set[g.slot+1]
}
function gearIcon(g){
  const i=roles.indexOf(g.role??'Tank')
  if(g.slot===0)return [0,1,2,3,4,5][i]??0
  if(g.slot===1)return 6+Math.max(i,0)
  return g.slot===6&&[1,3].includes(i)?17:g.slot+10
}
const specialties=['physicalDef','physicalAtk','criticalRate','attackSpeed','magicAtk','healingPower']
function modifiers(g){
  const r=g.rarity,set=epicSet(g),base=set?.base??[3,6][r],i=roles.indexOf(g.role)
  const add={atk:[0,1,6].includes(g.slot)?base:set?set.tier+1:r,def:[2,3,4].includes(g.slot)?Math.ceil(base/2):0,
    hp:[3,4,5,6].includes(g.slot)?base*7:0}
  if(i>=0){
    const stat=specialties[i]
    const specialty=set?set.tier+2:r+1
    add[stat]=[specialty,specialty,specialty*.65,specialty*.009,specialty,specialty+1][i]
  }
  return add
}
// role + slot identifies the recipe, including on saves made before shared gear.
const swordUsers=['Tank','Warrior','Assassin']
const magicUsers=['Mage','Support']
const sharedGear={
  Tank:{0:swordUsers},
  Mage:{0:magicUsers,1:magicUsers,6:magicUsers},
  Support:{0:magicUsers,1:magicUsers,6:magicUsers}
}
function gearClasses(g){
  if(g.role==null)return gearClasses({...g,role:'Tank'})
  if(!roles.includes(g.role))return []
  return sharedGear[g.role]?.[g.slot]??[g.role]
}
function recipesFor(wearer,slot){
  return [wearer,...roles.filter(r=>r!==wearer&&gearClasses({role:r,slot}).includes(wearer))]
}
function canEquip(p,g,id){
  return !!g&&owned(p,id)&&gearClasses(g).includes(definitionOf(p,id).class)
}
function recipe(slot,rarity,setId='skyward',smithLevel=1){
  const set=epicSet({rarity,setId})
  const discount=smithLevel>=4?.9:1
  const gold=Math.round((set?900+set.floor*30:[260,580][rarity])*discount)
  const ore=(set?12+set.floor*.4:[5,10][rarity])+Number(slot<2)*2
  return {gold,ore,...(set?{[set.theme.material]:1}:{})}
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
  if(!roles.includes(role)||!slots[slot]||!rarities[rarity]||p.city[2]<rarity+1)return false
  const item={role,slot,rarity,owner:null}
  if(rarity===2){
    item.setId=setId
    if(!epicSet(item))return false
  }
  if(!pay(p,recipe(slot,rarity,setId,p.city[2])))return false
  p.gear.push(item)
  return true
}
function brew(p,key){
  const potion=potions[key]
  if(!potion||p.city[3]<potion.lv||!pay(p,potion.cost))return false
  p[key]++
  return true
}
function requirement(i,level){return Math.max(level+1,i>6?3:i>3?2:1)}
function buildingCost(p,i){
  const n=p.city[i]+1
  return {gold:Math.round((i===0?640:360)*n**1.5),stone:(i===0?8:5)*n,...(n>=3?{ore:n*3}:{})}
}
function buildSite(p,i){
  const level=p.city[i]
  if(!facilities[i]||level>=4||i!==0&&p.city[0]<requirement(i,level)||!pay(p,buildingCost(p,i)))return false
  if(i===4&&!level)p.gathered=Date.now()
  p.city[i]++
  return true
}
const summonRules={price:100,interval:10,chance:[69,25,5,1]}
function poolFor(p,star){
  return Object.values(definitions).filter(h=>h.originStar===star)
}
function summon(p,count,random=Math.random){
  if(![1,10].includes(count)||!pay(p,{gems:summonRules.price*count}))return []
  const results=[]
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
  reward(p,loot)
  delete h.mine
  return loot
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
