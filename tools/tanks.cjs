// Compare tanks without changing player saves or combat definitions on disk.
const {readFileSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat']
  .map(name=>readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n')
const {definitions,seed,grantHero,stats,Battle,stageFor}=new Function(code+
  '\nreturn {definitions,seed,grantHero,stats,Battle,stageFor}')()
const tanks=Object.values(definitions).filter(h=>h.class==='Tank')
const teams=['briska','original-aria']
function setup(id,last){
  const p=seed()
  p.autoBattle=true
  p.parties[0]=[id,'kessa','lio','nera',last].map(key=>{
    const h=grantHero(p,key)
    h.level=6
    return h.instanceId
  })
  return p
}
console.table(tanks.map(({id,name})=>{
  const p=setup(id,teams[0])
  const {hp,physicalDef,magicDef,evasion,shieldStrength}=stats(p,p.parties[0][0])
  return {name,hp,physicalDef,magicDef,evasion,shieldStrength,physicalEHP:Math.round(hp*(1+physicalDef*.02))}
}))
function run(id,last,floor,variant){
  const p=setup(id,last),b=new Battle(p,stageFor(p,floor))
  const tank=b.allies[0],others=b.allies.slice(1)
  const {active,ultimate}=tank.skillReferences
  // Keep cast timing, cost and targeting rules even when removing an effect.
  if(variant==='no barrier')tank.skillReferences={active:{...active,barrier:0},ultimate}
  if(variant==='no ultimate DR')tank.skillReferences={active,ultimate:{...ultimate,factor:0}}
  if(variant==='party 65%')tank.skillReferences={active,ultimate:{...ultimate,scope:'party',factor:.65}}
  if(variant==='no fortify')tank.passive=0
  if(variant==='no parry')tank.parryCD=0
  if(variant==='10% barrier')tank.skillReferences={active:{...active,barrier:.10},ultimate}
  if(variant==='old 14% barrier')tank.skillReferences={active:{...active,barrier:.14},ultimate}
  if(variant==='10% + party 50%')tank.skillReferences={active:{...active,barrier:.10},ultimate:{...ultimate,scope:'party',factor:.50}}
  let solo=0
  while(!b.result){
    if(tank.hp&&others.every(h=>!h.hp))solo++
    b.tick()
  }
  return {last,floor,win:b.result==='Victory',solo:solo/60,allies:others.filter(h=>h.hp).length,
    seconds:b.time,tankHP:Math.round(tank.hp/tank.max*100)}
}
function compare(id,variant){
  const rows=[]
  for(const last of teams)for(let floor=10;floor<=25;floor++){
    if(stageFor(seed(),floor).type!=='Defense')rows.push(run(id,last,floor,variant))
  }
  if(id==='garrick'&&!variant)console.table(rows.filter(r=>r.solo>=5).map(r=>({...r,seconds:Math.round(r.seconds),solo:Math.round(r.solo)})))
  const sum=key=>rows.reduce((s,r)=>s+Number(r[key]),0)
  return {tank:variant||id,runs:rows.length,wins:sum('win'),alliesAlive:sum('allies'),
    solo5s:rows.filter(r=>r.solo>=5).length,soloSeconds:Math.round(sum('solo'))}
}
console.table(tanks.map(h=>compare(h.id)))
console.table(['no fortify','no barrier','no ultimate DR','no parry','10% barrier','old 14% barrier','party 65%','10% + party 50%'].map(v=>compare('garrick',v)))
