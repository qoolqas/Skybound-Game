// Compare a single opening target order against Auto using identical combat rolls.
const fs=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat','invasion','quests']
  .map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')
const {testingGuest,party,Battle,stageFor,capFor,power}=new Function(code+
  '\nreturn {testingGuest,party,Battle,stageFor,capFor,power}')()
const team=['gideon','alsar','nerissa',null,'cassian','khunphaen']
const n=Number(process.argv[2]||10)
const first=Number(process.argv[3]||61),last=Number(process.argv[4]||70)
if(!Number.isInteger(n)||n<1||first<61||last>70||first>last)throw Error('Usage: node tools/simulate-celestia.cjs 10 61 70')
console.log('Floor,Rank,Set,Power,Focus,AutoWins,FocusWins,RunsPerMode,AutoMedianWin,FocusMedianWin,AutoKOs,FocusKOs')
for(let f=first;f<=last;f++){
  const builds=f<66?[[5,'skyward']]:[[6,'skyward'],[6,'eclipse']]
  if(f===70)builds.push([5,'skyward'],[5,'ice-dragon'])
  for(const [rank,setId] of builds){
    const p=testingGuest('test',f-1,[team],team)
    p.city.fill(4)
    for(const id of party(p).filter(x=>x!==null)){
      const h=p.heroes[id]
      h.ascensionRank=rank
      h.level=capFor(h)
      for(const k in h.skillLevels)h.skillLevels[k]=15
    }
    for(const g of p.gear){g.setId=setId;g.rarity=setId==='ice-dragon'?3:2}
    const priority=['priestess','valkyrie','executioner','priestess','executioner',
      'executioner','seraph','executioner','edda','azrael'][f-61]
    const role=f===65?'Warrior':[61,63,66,68].includes(f)?'Mage':'Assassin'
    let target
    const results=[false,true].map(focus=>{
      const wins=[]
      let kos=0
      for(let i=0;i<n;i++){
        const b=new Battle(p,stageFor(p,f))
        b.seed=(b.seed+Math.imul(i,0x9e3779b9))>>>0
        const enemy=b.foes.find(m=>m.celestial===priority)
        target=enemy.name
        if(focus)for(const h of b.allies){
          if(f===70?h.role!=='Tank'&&h.role!=='Support':h.role===role)b.focusOn(h,enemy)
        }
        b.step(145)
        kos+=b.allies.filter(h=>!h.hp).length
        if(b.result==='Victory')wins.push(b.time)
      }
      wins.sort((a,b)=>a-b)
      const mid=Math.floor(wins.length/2)
      const median=wins.length%2?wins[mid]:(wins[mid-1]+wins[mid])/2
      return [wins.length,wins.length?median.toFixed(1):'-',kos]
    })
    const [auto,focused]=results
    console.log([f,rank,setId,power(p),target,auto[0],focused[0],n,auto[1],focused[1],auto[2],focused[2]].join(','))
  }
}
