const {chromium,devices}=require('playwright')
const {execFileSync}=require('node:child_process')
const path=require('node:path')
const fs=require('node:fs')
const root=path.resolve(__dirname,'..')
// node tests/benchmark-battle-mobile.cjs [baseline-commit-or-src-directory] [--60hz] [--paired] [--verify]
const revision=process.argv.slice(2).find(arg=>!arg.startsWith('--'))||'7a33e5f'
const baseline=new Map(['battle-ui','battle-fx','abilities-fx'].map(name=>{
  const file='src/'+name+'.js'
  return [file,fs.existsSync(revision)?fs.readFileSync(path.join(revision,name+'.js')):execFileSync('git',['show',revision+':'+file],{cwd:root})]
}))
async function prepare(){
  tutorial.disable()
  p.sound=p.music=p.autoBattle=false
  p.speed=2
  p.parties[0]=['renji','savyra','alsar','nerissa','drazek'].map(id=>grantHero(p,id).instanceId).concat(null)
  stage={...stageFor(p,7),ids:[0,4,17,5,0]}
  startBattle()
  cancelAnimationFrame(frame)
  await Promise.all([...game.foes.map(enemyArt),...game.allies.flatMap(h=>Object.values(h.art))].map(img=>img.decode()))
  await document.fonts.ready
  return [game.allies.map(h=>h.name),devicePixelRatio,typeof mobileBattle!=='undefined'&&mobileBattle]
}
async function run({cap,verify}){
  startBattle()
  cancelAnimationFrame(frame)
  for(const [i,v] of game.foes.entries()){
    v.hp=v.max=1000000
    v.x=610+i%2*85
    v.y=220+i*51
  }
  for(const [i,h] of game.allies.entries()){
    h.x=i<3?530:260
    h.y=220+i*51
    h.energy=h.energyCost
  }
  for(const h of game.allies)if(!game.use(h.id,true))throw Error(h.name+' out of reach')
  if(game.ultimates!==5||p.speed!==2||document.hidden||reducedMotion.matches)throw Error('Invalid setup')
  if(verify){
    const c=canvas.getContext('2d',{willReadFrequently:true})
    const capture=side=>{
      window.chooseRenderer(side)
      paint()
      return new Uint32Array(c.getImageData(0,0,canvas.width,canvas.height).data.buffer)
    }
    for(const t of [.12,.25,.47,.69,.77,.88,.96,1.06,1.2,1.57,1.88,2.2,2.51,2.78]){
      game.step(t-game.time-game.elapsed)
      const b=capture('after'),a=capture('before')
      const index=a.findIndex((v,i)=>v!==b[i])
      if(index>=0)throw Error('Pixel mismatch at '+t+'s: '+index%canvas.width+','+Math.floor(index/canvas.width))
    }
    return [canvas.width,canvas.height]
  }
  const frames=[]
  // On high refresh hosts, sample at most once per 60 Hz time slot.
  let deadline=0
  const tick=()=>new Promise(resolve=>{
    function onFrame(t){
      if(cap){
        if(t<deadline-.25)return requestAnimationFrame(onFrame)
        if(!deadline)deadline=t
        do{deadline+=1000/60}while(deadline<=t+.25)
      }
      resolve(t)
    }
    requestAnimationFrame(onFrame)
  })
  lastTime=await tick()
  let now=await tick()
  while(game.time<2.9){
    const start=performance.now()
    loop(now)
    cancelAnimationFrame(frame)
    const cost=performance.now()-start
    if(game.result||paused||tutorial.holding||document.hidden)throw Error('Battle interrupted')
    const next=await tick()
    frames.push([next-now,cost,game.time])
    now=next
  }
  return frames
}
// Alternate the changed functions within one Chrome renderer.
// This keeps the CPU throttling session, Canvas, assets and JIT warm across both versions.
function installPair(){
  const names=['updateCommands','firePlume','rollingTide','drawHymn','glow','burst','banner','paint','drawScene','sparkle','drawThousandCuts','heroImpact']
  const source=[...baseline.values()].join('\n')
  if(source.includes('function mobileEffectsFor('))names.push('mobileEffectsFor')
  const old=names.map(name=>{
    const match=source.match(new RegExp('^function '+name+'\\([\\s\\S]*?^}', 'm'))
    if(!match)throw Error('Missing '+name)
    return match[0]
  })
  return `{
    const before=[${old.join(',')}],after=[${names.join(',')}]
    window.chooseRenderer=label=>{[${names.join(',')}]=label==='before'?before:after}
  }`
}
function stats(frames){
  const dt=frames.map(f=>f[0]).sort((a,b)=>a-b)
  const sum=dt.reduce((a,b)=>a+b,0)
  return {frames:dt.length,fps:1000*dt.length/sum,p95:dt[Math.ceil(dt.length*.95)-1],
    over25:100*dt.filter(t=>t>25).length/dt.length,over50:100*dt.filter(t=>t>50.1).length/dt.length,
    js:frames.reduce((a,b)=>a+b[1],0)/dt.length}
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const cap=process.argv.includes('--60hz')
    const verify=process.argv.includes('--verify')
    const paired=verify||process.argv.includes('--paired')
    console.log(browser.version(),revision,cap?'60 Hz target':'native',paired?'paired':'separate pages')
    for(const rate of cap?[4,8]:[1,4]){
      const groups={before:[],after:[]}
      for(const label of paired?['after']:['before','after','after','before']){
        const page=await browser.newPage({...devices['Pixel 7'],viewport:{width:390,height:844},reducedMotion:'no-preference',serviceWorkers:'block'})
        await page.route('http://spire.test/**',route=>{
          const file=new URL(route.request().url()).pathname.slice(1)
          if(label==='before'&&baseline.has(file))return route.fulfill({body:baseline.get(file),contentType:'application/javascript'})
          return route.fulfill({path:path.join(root,file)})
        })
        await page.goto('http://spire.test/index.html?guest')
        const [heroes,dpr,optimized]=await page.evaluate(prepare)
        if(!optimized&&label==='after')throw Error('Wrong renderer')
        if(!groups.before.length)console.log(heroes,dpr)
        const cdp=await page.context().newCDPSession(page)
        if(paired)await page.addScriptTag({content:installPair()})
        if(verify){
          for(const [width,height] of [[390,844],[844,390]]){
            await page.setViewportSize({width,height})
            console.log('Pixel match',await page.evaluate(run,{verify}))
          }
          return
        }
        await cdp.send('Emulation.setCPUThrottlingRate',{rate})
        const order=paired?['before','after','after','before']:Array(4).fill(label)
        for(const side of new Set(order)){
          if(paired)await page.evaluate(s=>window.chooseRenderer(s),side)
          await page.evaluate(run,{cap})
        }
        for(let i=0;i<(paired?16:4);i++){
          const side=order[i%4]
          if(paired)await page.evaluate(s=>window.chooseRenderer(s),side)
          const frames=await page.evaluate(run,{cap})
          groups[side].push(frames)
          console.log(rate,side,JSON.stringify(stats(frames)))
        }
        await page.close()
      }
      for(const [label,runs] of Object.entries(groups)){
        const all=runs.flat()
        console.log('TOTAL',rate,label,stats(all),'overlap',stats(all.filter(f=>f[2]<=1.1)))
      }
    }
  }finally{await browser.close()}
})()
