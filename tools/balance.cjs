// Floor 10 playtest. Each party uses the same combat seed and one formation.
// Counts describe coverage of compositions, not probabilities of winning.
const {readFileSync}=require('node:fs')
const modules=['originals','roster','characters','tower','economy','model','combat']
const code=modules.map(name=>readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n')
const {seed,switchSlot,summonedDefinitions,grantHero,Battle,stageFor}=new Function(code+
  '\nreturn {seed,switchSlot,summonedDefinitions,grantHero,Battle,stageFor}')()

function combinations(pool,n){
  if(!n)return [[]]
  return pool.flatMap((hero,i)=>combinations(pool.slice(i+1),n-1).map(rest=>[hero,...rest]))
}
const starters=Object.values(seed().heroes).map(h=>h.heroDefinitionId)
const candidates=summonedDefinitions.filter(h=>h.originStar===1&&!starters.includes(h.id))
const priority=h=>['Tank','Warrior','Assassin','Archer'].indexOf(h.class)
function challenge(level,extra){
  const p=seed()
  p.autoBattle=true
  switchSlot(p,2,7) // Fenna in the first back slot
  extra.sort((a,b)=>priority(a)-priority(b)).forEach((h,i)=>{
    switchSlot(p,[1,3,4][i],grantHero(p,h.id).instanceId)
  })
  for(const hero of Object.values(p.heroes)){
    hero.level=level
    hero.skillLevels={active:3,ultimate:3}
  }
  const battle=new Battle(p,stageFor(p,10))
  battle.step(battle.stage.duration+1)
  return battle.result==='Victory'
}
const rows=[]
for(const level of [3,5,8]){
  const row={level}
  for(const size of [2,3,5]){
    const teams=combinations(candidates,size-2)
    row[size+' heroes']=teams.filter(team=>challenge(level,team)).length+'/'+teams.length
  }
  rows.push(row)
}
console.table(rows)
