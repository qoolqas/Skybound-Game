const fs=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat','quests']
  .map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')
const api=new Function(code+'\nreturn {seed,grantHero,party,definitionOf,stageFor,epicSets,Battle,equipItem,autoEquip,recipe,rollSubstat,stats,complete,decodeSave,smith,dismantle,dismantleBatch,salvageChoices,accessoryChance,gearIcon,questLog}')()
module.exports=api
{
  const {seed,grantHero,party,definitionOf,stageFor,epicSets,Battle,equipItem,recipe,rollSubstat}=api
  const teams=[['brann','dain','fenna','nera','original-aria'],...require('./boss-balance.cjs').groups]
  const slots=[0,1,2,3,4,5]
  function run(team,floor,tier,random,mixed=false,level=35,skill=8){
    const p=seed()
    p.autoBattle=true;p.city.fill(4)
    p.parties[0]=team.map(key=>grantHero(p,key).instanceId)
    for(const id of party(p)){
      Object.assign(p.heroes[id],{level,ascensionRank:level>40?5:level>35?4:3,skillLevels:{active:skill,passive:skill,ultimate:skill}})
      for(const slot of tier<0?[]:random?[...slots,6,7]:slots){
        const set=mixed==='weapons'&&slot<2?epicSets[floor/10-2]:epicSets[tier-1-(mixed===true?Math.floor(slot/2):0)]
        const g={slot,role:definitionOf(p,id).class,rarity:set?2:1,setId:set?.id,owner:null}
        if(slot>=6)g.substat=random===true?undefined:rollSubstat(g,random)
        p.gear.push(g);equipItem(p,p.gear.length-1,id)
      }
    }
    const b=new Battle(p,stageFor(p,floor))
    b.step(121)
    return b.result==='Victory'?+b.time.toFixed(1):null
  }
  Object.assign(api,{teams,run})
  if(require.main!==module)return
  for(const floor of [50,60]){
    const [level,skill]=floor===50?[35,8]:[42,11]
    const t=floor/10-1
    console.log('Floor',floor,'Lv',level,'skill',skill,'columns in team order')
    for(const [tier,mix] of [...[-1,0,1,2,3,4,5,6].map(k=>[k,false]),[1,'weapons'],[t,true]]){
      const times=teams.map(team=>run(team,floor,tier,null,mix,level,skill))
      console.log(mix===true?'2+2+2':mix||epicSets[tier-1]?.name||(tier?'None':'Rare'),times.filter(Boolean).length,times.map(n=>n??'-').join(' '))
    }
  }
  for(const [i,team] of teams.entries()){
    const transition=slots.map(j=>run(team,10*(j+1),j,null,false,[5,10,16,24,35,42][j],[3,4,5,7,8,11][j]))
    console.log(i,'previous',transition)
  }
  let state=91
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/2**32)
  const rolls=Array.from({length:50},()=>run(teams[0],60,5,random,false,42,11)).filter(Boolean).sort((a,b)=>a-b)
  console.log('Ashen pairs F60 no substats',run(teams[0],60,5,true,false,42,11),'wins, min/median/max',rolls.length,rolls[0],rolls[Math.floor(rolls.length/2)],rolls.at(-1))
  for(let k=0;k<8;k++){
    const set=epicSets[k-2]
    const total=lv=>slots.reduce((cost,slot)=>{
      for(const [key,n] of Object.entries(recipe(slot,Math.min(k,2),set?.id,lv)))cost[key]=(cost[key]||0)+n
      return cost
    },{})
    const cost=total(3)
    const p=seed();p.clear=60;p.city.fill(4)
    const loot=stageFor(p,set?.floor??10).loot
    console.log(set?.name??k,cost,total(4).gold,'replays',Math.max(...Object.keys(cost).map(key=>Math.ceil(total(4)[key]/loot[key]))))
  }
}
