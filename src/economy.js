'use strict'
// Class order also indexes the two weapon rows of the loot atlas.
const roles=['Tank','Warrior','Assassin','Archer','Mage','Support']
const slots=['Main Hand','Off Hand','Helmet','Chest Armor','Leg Armor','Boots','Accessory']
const rarities=['Normal','Rare','Epic']
const setMilestones=[2,3,5,7]
const epicSets=[
  {id:'skyward',name:'Skyward',base:10,bonuses:[['hp',12],['atk',8],['def',12],['atk',12]]},
  {id:'moonfrost',name:'Moonfrost',base:13,bonuses:[['def',15],['hp',16],['atk',12],['speed',12]]},
  {id:'ashen',name:'Ashen',base:16,bonuses:[['atk',10],['speed',8],['hp',16],['atk',16]]}
].map((set,i)=>({...set,theme:chapters[i],floor:(i+1)*10,boss:monsters[floors[(i+1)*10-1][2][0]].name}))
const epicSet=g=>g.rarity===2?epicSets.find(set=>set.id===(g.setId??'skyward')):null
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
  const r=g.rarity,base=epicSet(g)?.base??[3,6][r],i=roles.indexOf(g.role)
  const add={atk:[0,1,6].includes(g.slot)?base:r,def:[2,3,4].includes(g.slot)?Math.ceil(base/2):0,
    hp:[3,4,5,6].includes(g.slot)?base*7:0}
  if(i>=0){
    const stat=specialties[i]
    add[stat]=[r+1,r+1,(r+1)*.65,(r+1)*.009,r+1,r+2][i]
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
  vitality:{name:'Vitality tonic',icon:18,lv:1,cost:{gold:100,herbs:3},text:'All allies gain 20% max HP for one battle.'},
  focus:{name:'Focus draught',icon:19,lv:1,cost:{gold:125,herbs:3},text:'Start with full MP and gain 2 more MP per second.'},
  fury:{name:'Fury elixir',icon:20,lv:2,cost:{gold:250,herbs:5,ore:2},text:'All allies deal 15% more damage for one battle.'}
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
const summonRules={price:100,intro:10,chance:[70,25,5]}
function poolFor(p,star){
  return Object.values(definitions).filter(h=>h.originStar===star&&(h.id!=='original-ren'||p.clear>=2))
}
function summon(p,count,random=Math.random){
  if(![1,10].includes(count)||!pay(p,{gems:summonRules.price*count}))return []
  const results=[]
  for(let k=0;k<count;k++){
    const roll=random()*100
    const star=p.introRemaining===1||roll<summonRules.chance[2]?3:
      roll<summonRules.chance[2]+summonRules.chance[1]?2:1
    p.introRemaining=star===3?0:Math.max(0,p.introRemaining-1)
    const pool=poolFor(p,star),h=pool[Math.floor(random()*pool.length)]
    const copies=Object.values(p.heroes).filter(v=>v.heroDefinitionId===h.id)
    // Only convert newly rolled surplus. Never consume a player's existing hero.
    const spare=copies.some(v=>v.resonanceRank>=progression.resonance.length-1)
    if(spare)p.shards+=star*3
    const v=spare?copies.find(v=>v.resonanceRank===progression.resonance.length-1):grantHero(p,h.id)
    results.push({id:v.instanceId,star,label:spare?'+'+star*3+' shards':copies.length?'Duplicate':'New hero'})
  }
  return results
}
function switchSlot(p,dest,id){
  const team=party(p)
  if(!Number.isInteger(dest)||dest<0||dest>=5||!owned(p,id))return false
  const other=team.indexOf(id)
  if(other>=0)team[other]=team[dest]
  team[dest]=id
  return true
}
