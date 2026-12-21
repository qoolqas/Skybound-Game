// Controlled Auto comparisons, independent of the economy in tower-run.cjs.
const fs=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat']
  .map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')
const {seed,grantHero,party,definitionOf,stageFor,epicSets,Battle,equipItem,capFor,monsterStats,monsters}=new Function(code+
  '\nreturn {seed,grantHero,party,definitionOf,stageFor,epicSets,Battle,equipItem,capFor,monsterStats,monsters}')()

const groups=[
  ['brann','dain','fenna','lio','nera'],
  ['brann','dain','fenna','original-selene','original-aria'],
  ['garrick','marek','briska','original-selene','original-aria'],
  ['garrick','marek','briska','original-selene','original-ren'],
  ['original-kael','original-alden','original-lyra','original-selene','original-aria'],
  ['original-kael','arthur','original-lyra','elian','original-aria']
]
const levels=[5,10,16,24,34,43],skills=[3,4,5,7,9,11]
function trial(i,group,gear,options={}){
  const p=seed(),level=options.level??levels[i],skill=options.skill??skills[i]
  p.autoBattle=true
  p.parties[0]=groups[group].map(key=>grantHero(p,key).instanceId)
  p.city[1]=p.city[5]=p.city[3]=Math.min(4,i+1)
  for(const id of party(p)){
    const h=p.heroes[id]
    while(h.ascensionRank<5&&level>capFor(h))h.ascensionRank++
    h.level=Math.min(level,capFor(h))
    h.skillLevels={active:skill,ultimate:skill,passive:skill}
    // Mixed uses one current weapon, prepared also adds the matching chest and off-hand.
    const slots=[0,3,1,4,2,5].slice(0,gear==='none'?0:Math.min(i+1,6))
    if(options.accessories&&i>0)slots.push(6,7)
    for(const slot of slots){
      const set=i&&(slot>=6||gear==='mixed'&&slot===0||gear==='prepared'&&[0,1,3].includes(slot)||gear==='full')?epicSets[i-1]:null
      p.gear.push({slot,role:definitionOf(p,id).class,rarity:set?2:i?1:0,setId:set?.id,owner:null})
      equipItem(p,p.gear.length-1,id)
    }
  }
  const s=stageFor(p,10*(i+1))
  if(options.potion){s.potion=options.potion;s.threshold=20;p[s.potion]=10}
  const b=new Battle(p,s)
  b.step(s.duration+1)
  return {win:b.result==='Victory',seconds:Math.round(b.time),left:Math.ceil(100*b.foes[0].hp/b.foes[0].max)}
}
if(require.main===module){
  console.log('W = win time in seconds, - = remaining boss HP %. Party index follows groups above.')
  console.log('Party | unequipped | Rare (Normal on F10) | mixed | prepared | prepared skill 1 | prepared 70% level | prepared with potions | full')
  for(let i=0;i<6;i++){
    const stage=stageFor(seed(),10*(i+1))
    console.log(stage.floor,monsterStats(monsters[stage.ids[0]],stage))
    for(let g=0;g<groups.length;g++){
      const runs=[trial(i,g,'none'),trial(i,g,'rare'),trial(i,g,'mixed'),
        trial(i,g,'prepared'),trial(i,g,'prepared',{skill:1}),trial(i,g,'prepared',{level:Math.ceil(levels[i]*.7)}),
        trial(i,g,'prepared',{potion:i===0?'less':'full'}),trial(i,g,'full')]
      console.log(g,runs.map(r=>r.win?'W'+r.seconds:'-'+r.left).join(' '))
    }
  }
}
module.exports={trial,groups,levels,skills}
