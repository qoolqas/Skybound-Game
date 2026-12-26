'use strict'
window.spireAssets=(()=>{
  const local=location.protocol==='file:'
  const connection=navigator.connection
  const limited=()=>connection?.saveData||['slow-2g','2g','3g'].includes(connection?.effectiveType)
  const loaded=new Set()
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))

  async function enableCache(){
    const worker=document.querySelector('meta[name="asset-worker"]')?.content
    if(!worker||!navigator.serviceWorker)return
    try{
      const registration=await navigator.serviceWorker.register(worker,{updateViaCache:'none'})
      const current=registration.installing||registration.waiting||registration.active
      if(current&&current.state!=='activated')await new Promise(resolve=>{
        current.addEventListener('statechange',()=>{
          if(['activated','redundant'].includes(current.state))resolve()
        })
      })
    }catch{/* Browser HTTP caching remains available without a worker. */}
  }

  function imageReady(url){
    return new Promise(resolve=>{
      const image=new Image()
      const timer=setTimeout(()=>{image.removeAttribute('src');resolve(false)},12000)
      image.onload=image.onerror=event=>{
        clearTimeout(timer)
        resolve(event.type==='load')
      }
      image.src=url
    })
  }

  async function prepare(){
    const el=id=>document.getElementById(id)
    const status=el('loadStatus'),skip=el('skipAssets'),retry=el('retryAssets')
    const core=['tower-gate','districts','lumi/map','lumi/smile',
      ...[0,1,2,4,5,6,7,8,9,10,11].map(i=>'i'+i),'loot/skyward/12']
    if(!limited())core.push('capital/day0','capital/night0','capital/day1','capital/night1',
      'heroes/dain/card','heroes/fenna/card')
    const urls=core.map(name=>'assets/'+name+'.webp')
    let stopped=false
    const skipped=new Promise(resolve=>skip.onclick=()=>{stopped=true;resolve()})
    const timer=setTimeout(()=>skip.hidden=false,6000)
    async function run(){
      await Promise.race([enableCache(),wait(1800)])
      while(!stopped){
        const pending=urls.filter(url=>!loaded.has(url))
        status.textContent='Loading city and heroes…'
        retry.hidden=true
        async function load(){
          while(!stopped&&pending.length){
            const url=pending.shift()
            if(await imageReady(url)&&!stopped){
              loaded.add(url)
              const percent=Math.round(loaded.size/urls.length*100)
              el('loadProgress').value=percent
              el('loadPercent').textContent=percent+'%'
            }
          }
        }
        await Promise.all(Array.from({length:limited()?2:4},load))
        if(stopped||loaded.size===urls.length)return
        status.textContent='Some images failed to load.'
        retry.hidden=skip.hidden=false
        await Promise.race([skipped,new Promise(resolve=>retry.onclick=resolve)])
      }
    }
    await Promise.race([run(),skipped])
    clearTimeout(timer)
    skip.onclick=retry.onclick=null
  }

  // Only keep URLs in memory. Consume response bodies without decoding sprite sheets.
  let queue=[],running=false
  const canLoad=()=>!document.hidden&&!limited()&&navigator.onLine&&document.getElementById('arena').hidden
  async function drain(){
    if(running||!canLoad())return
    running=true
    try{
      while(queue.length&&canLoad()){
        const url=queue.shift()
        if(loaded.has(url))continue
        try{
          const response=await fetch(url,{priority:'low',signal:AbortSignal.timeout(12000)})
          if(response.ok&&response.headers.get('content-type')?.startsWith('image/')){
            await response.blob()
            loaded.add(url)
          }
        }catch{/* Normal image requests can retry on demand. */}
        await wait(150)
      }
    }finally{running=false}
  }
  for(const event of ['online','visibilitychange'])window.addEventListener(event,drain)
  connection?.addEventListener('change',drain)
  function prioritize(urls){
    if(local)return
    queue=[...new Set([...urls,...queue])].filter(url=>url&&!loaded.has(url))
    drain()
  }
  function encounter(player,s,extra=[]){
    const heroes=party(player).filter(id=>id!==null).map(id=>definitionOf(player,id).assetReferences)
    const enemies=[...s.ids,...(s.reinforcements||[])]
    if(enemies.includes(17))enemies.push(18)
    prioritize([...heroes.map(h=>h.battle.motion),arenaArt(s),
      ...enemies.flatMap(id=>{
        const m=monsters[id],file='assets/monsters/'+(m.sheet??id)
        return m.celestial?[file+'.webp',file+'-special.webp']:[file+'.webp']
      }),
      ...heroes.flatMap(({battle,card})=>[battle.actions,battle.ultimate,battle.wave,card]),...extra])
  }
  let previous=''
  function home(player){
    if(local)return
    const owned=Object.values(player.heroes).map(h=>h.heroDefinitionId)
    const state=JSON.stringify([party(player),player.clear,owned,player.city])
    if(previous===state)return
    previous=state
    // City layers are already requested by paintCity. Warm the remaining roster and next area.
    const cards=ids=>ids.map(id=>definitions[id].assetReferences.card)
    const next=chapters[Math.floor((nextFloor(player)-1)/10)+1]
    encounter(player,stageFor(player),[...cards(owned),...owned.map(id=>definitions[id].assetReferences.battle.motion),
      ...cards(Object.keys(definitions)),next?.art])
  }
  function welcome(){
    prioritize(['assets/heroes/dain/motion.webp','assets/heroes/fenna/motion.webp',chapters[0].art])
  }
  return {prepare,home,encounter,welcome,resume:drain}
})()
