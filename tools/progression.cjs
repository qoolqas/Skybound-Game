'use strict'
// Deterministic headless checks. The budget assumes wins on a schedule.
// The combat benchmark below is separate and does not assume a clear date.
const {readFileSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','quests','combat']
  .map(n=>readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')
const {seed,welcomeGift,party,reward,complete,refresh,countActivity,claimQuests,stageFor,summon,buildSite,expandCity,ascend,trainSkill,
  heroByDefinition,definitionOf,Battle,skillWeights}=new Function(code+
  '\nreturn {seed,welcomeGift,party,reward,complete,refresh,countActivity,claimQuests,stageFor,summon,buildSite,expandCity,ascend,trainSkill,heroByDefinition,definitionOf,Battle,skillWeights}')()

const lineup=['brann','dain','fenna','nera','original-aria']
const runs=[]
for(const level of [1,5,10,15,20,25])for(const pieces of [0,3,6]){
  const p=seed(true)
  p.autoBattle=true
  p.parties[0]=lineup.map(k=>heroByDefinition(p,k).instanceId)
  for(const id of party(p)){
    const h=p.heroes[id]
    h.level=level
    h.ascensionRank=level>20?1:0
    for(const k in skillWeights)h.skillLevels[k]=level===1?1:Math.min(6,2+level/5)
    for(let slot=0;slot<pieces;slot++){
      p.gear.push({role:definitionOf(p,id).class,slot,rarity:pieces===3?0:1,owner:id})
    }
  }
  let firstLoss=null
  const wins=[]
  for(let floor=1;floor<=60;floor++){
    const b=new Battle(p,stageFor(p,floor))
    b.step(122)
    if(b.result!=='Victory')firstLoss??=floor
    else if(floor%10===0)wins.push(floor)
  }
  runs.push({level,pieces,firstLoss,bosses:wins.join(', ')})
}
console.table(runs)

// Spend on the city, starter duo and summons. No trading, crafting, mining
// or stamina refills. Banked resources include unspent first-clear loot.
let state=77
function random(){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  return state/4294967296
}
// This budget models only the first 30 floors.
const budgets=[]
for(const [daily,replays] of [[2,2],[6,5]]){
  const totals={}
  for(let trial=0;trial<100;trial++){
    const p=seed()
    reward(p,welcomeGift)
    let pulls=0
    for(let day=1;day<=90;day++){
      refresh(p,new Date(2026,0,4+day,12).getTime())
      const target=day>=12?30:day>=7?20:day>=3?10:5
      // Credit scheduled wins and entry costs only. Combat actions need a real battle.
      function win(s){
        countActivity(p,{wins:1,bosses:+s.boss,dungeons:+(s.dungeon>=0),stamina:s.cost})
        complete(p,s,random)
      }
      while(p.clear<target)win(stageFor(p))
      for(let i=0;i<daily;i++)win(stageFor(p,1,[0,1,2,1][i%4]))
      for(let i=0;i<replays;i++)win(stageFor(p,p.clear))
      claimQuests(p)
      while(p.gems>=100){summon(p,1,random);pulls++}
      for(let i=0;i<p.city.length;i++){
        if(i===4)expandCity(p,0)
        if(i===6)expandCity(p,1)
        buildSite(p,i)
      }
      for(const id of party(p).filter(id=>id!==null)){
        if(p.heroes[id].level>=20)ascend(p,id)
        for(const key in skillWeights)while(trainSkill(p,id,key)){}
      }
      if(![7,14,30,90].includes(day))continue
      const row=totals[day]??={daily,replays,day}
      for(const [key,n] of Object.entries({gold:p.gold,ore:p.ore,stone:p.stone,tomes:p.tomes,
        shards:p.shards,pulls,heroes:Object.keys(p.heroes).length,cityLevels:p.city.reduce((a,b)=>a+b)})){
        row[key]=(row[key]||0)+n
      }
    }
  }
  for(const row of Object.values(totals)){
    for(const key of Object.keys(row).slice(3))row[key]=Math.round(row[key]/10)/10
    budgets.push(row)
  }
}
console.table(budgets)
