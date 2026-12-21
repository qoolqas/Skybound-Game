'use strict'
// Isolated Auto battles, no potions, fixed investment per chapter. Not a save progression simulation.
const fs=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat']
  .map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')
const {seed,grantHero,definitionOf,stageFor,epicSets,Battle,equipItem,capFor,power}=new Function(code+
  '\nreturn {seed,grantHero,definitionOf,stageFor,epicSets,Battle,equipItem,capFor,power}')()
const teams={
  budget:['dain','nera','lio','fenna',null,'brann'],
  mixed:['marek','briska','original-aria','original-selene',null,'garrick'],
  original:['original-alden',null,'original-aria','original-selene','original-lyra','original-kael'],
  alsar:['alsar','original-alden','original-aria','original-selene',null,'original-kael']
}
function trial(team,floor,profile){
  const c=Math.floor((floor-1)/10),p=seed()
  p.autoBattle=true
  p.city[1]=p.city[3]=p.city[5]=profile?2:Math.min(c+1,4)
  p.parties[0]=teams[team].map((key,i)=>{
    if(!key)return null
    const h=grantHero(p,key),id=h.instanceId
    const level=profile?[17,21,21,16,0,18][i]:[5,12,19,28,37,46][c]
    while(h.ascensionRank<5&&level>capFor(h))h.ascensionRank++
    h.level=Math.min(level,capFor(h))
    const carry=i<profile?.dps
    const preset=typeof profile==='string'?profile:''
    const skill=carry?profile.skill:profile?(preset.includes('trained')?5:1):[2,4,5,7,9,11][c]
    h.skillLevels={active:skill,ultimate:skill,passive:skill}
    const count=carry?6:profile?(preset.includes('rare')?3:0):[0,2,3,4,5,6][c]
    for(const slot of [0,3,1,4,2,5].slice(0,count)){
      const set=carry&&slot<profile.epics?epicSets[1]:!profile&&c>=2?epicSets[c-1]:null
      p.gear.push({slot,role:definitionOf(p,id).class,rarity:set?2:1,setId:set?.id,owner:null})
      if(!equipItem(p,p.gear.length-1,id))throw Error('Incompatible slot '+slot+' for '+key)
    }
    return id
  })
  const s=stageFor(p,floor),b=new Battle(p,s)
  b.step(s.duration+1)
  console.log([profile?.label||profile||team,floor,power(p),b.result,b.time.toFixed(1),b.allies.filter(h=>h.hp).length,b.kills,
    s.boss?(100*b.foes[0].hp/b.foes[0].max).toFixed(1):''].join(','))
}
console.log('team,floor,power,result,seconds,survivors,kills,bossHpPercent')
if(process.argv.includes('--quick')){
  for(const team of Object.keys(teams))for(let f=10;f<=60;f+=10)trial(team,f)
  trial('alsar',30,'bare')
  for(const [dps,skill,epics] of [[1,1,0],[1,3,0],[1,3,1],[1,3,2],[1,5,2],[2,3,2],[2,5,2]]){
    trial('alsar',30,{dps,skill,epics,label:dps+'dps-L'+skill+'-'+epics+'epic'})
  }
}else{
  for(const profile of ['bare','rare','trained','rare-trained'])trial('alsar',30,profile)
  for(const team of Object.keys(teams))for(let f=1;f<=60;f++)trial(team,f)
}
