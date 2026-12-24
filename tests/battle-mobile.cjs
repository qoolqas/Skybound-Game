const assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const mobile of [true,false]){
      const page=await browser.newPage(mobile?devices['Pixel 7']:{hasTouch:true})
      await page.route('http://spire.test/**',route=>{
        const file=new URL(route.request().url()).pathname.slice(1)
        return route.fulfill({path:path.join(__dirname,'..',file)})
      })
      await page.goto('http://spire.test/index.html?guest')
      assert.equal(await page.evaluate(()=>mobileBattle),mobile)
      await page.evaluate(async()=>{
        tutorial.disable()
        p.parties[0][2]=grantHero(p,'nerissa').instanceId
        stage=stageFor(p,1)
        startBattle()
        cancelAnimationFrame(frame)
        canvas.getContext('2d',{willReadFrequently:true})
        await Promise.all([...game.foes.map(enemyArt),...game.allies.flatMap(h=>Object.values(h.art))].map(img=>img.decode()))
        const h=game.allies.find(u=>u.heroDefinitionId==='nerissa')
        h.energy=120
        if(!game.use(h.id,true))throw Error('Hymn failed')
        for(let i=0;i<12;i++){
          const v=game.foes[i%game.foes.length]
          game.events.push({kind:'hit',at:.32+i*.01,x:v.x+i*5,y:v.y,unit:v,source:h,color:h.color,n:100+i,rapidHit:i})
        }
        updateCommands()
      })
      for(const [width,height] of mobile?[[390,844],[844,390]]:[[1280,720]]){
        await page.setViewportSize({width,height})
        const result=await page.evaluate(()=>{
          const c=canvas.getContext('2d')
          let gradients=0
          const original=c.createRadialGradient
          c.createRadialGradient=function(...args){gradients++;return original.apply(this,args)}
          // A separate scene uses the uncached renderer on the same surface.
          const reference={...game}
          const pixels=(scene,t)=>{
            paint(scene,canvas,t)
            return new Uint32Array(c.getImageData(0,0,canvas.width,canvas.height).data.buffer)
          }
          let baseline=0,actual=0
          for(const t of [.45,.49,.81,1.15]){
            gradients=0
            const a=pixels(reference,t)
            baseline+=gradients
            gradients=0
            const b=pixels(game,t)
            actual+=gradients
            const diff=a.findIndex((pixel,i)=>pixel!==b[i])
            if(diff!==-1)throw Error('Pixel mismatch at '+t+'s, index '+diff+' '+a[diff].toString(16)+' vs '+b[diff].toString(16))
          }
          c.createRadialGradient=original
          const observer=new MutationObserver(()=>{})
          observer.observe(document.querySelector('#commands'),{attributes:true,subtree:true})
          updateCommands()
          const writes=observer.takeRecords().length
          observer.disconnect()
          game.selectedHero=game.allies[0]
          updateCommands()
          const selected=controls.get(game.selectedHero).unit.getAttribute('aria-pressed')
          game.selectedHero=null
          updateCommands()
          return {baseline,actual,writes,selected}
        })
        console.log(width,height,result)
        assert.equal(result.selected,'true')
        assert.ok(mobile?result.actual<result.baseline:result.actual===result.baseline)
        if(mobile)assert.equal(result.writes,0)
        if(mobile){
          const reads=await page.evaluate(async()=>{
            const panel=game.hudPanels[0],measure=panel.getBoundingClientRect.bind(panel)
            let reads=0
            panel.getBoundingClientRect=()=>{reads++;return measure()}
            paint()
            reads=0
            paint()
            const stable=reads
            panel.style.height=(measure().height+24)+'px'
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
            paint()
            panel.style.height=''
            delete panel.getBoundingClientRect
            return [stable,reads]
          })
          assert.deepEqual(reads,[0,1])
        }
      }
      await page.close()
    }
  }finally{await browser.close()}
})()
