const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const tab=await browser.newPage()
    const errors=[]
    tab.on('pageerror',err=>errors.push(err.message))
    await tab.goto(pathToFileURL('index.html').href+'?guest')
    await tab.evaluate(()=>{
      tutorial.disable()
      p.seenUpdate=releaseNotes.id
      p.autoBattle=true
      p.treasuryWins=3
    })
    for(const width of [2535,1366,390,320]){
      await tab.setViewportSize({width,height:844})
      await tab.evaluate(()=>{go('close');go('home')})
      assert.equal(await tab.locator('#quick [data-do="dailies"]').count(),0)
      await tab.locator('.enter[data-do="tower"]').click({timeout:3000})
      const daily=tab.locator('#towerModes [data-do="towerDaily"]')
      assert.ok(await daily.isVisible())
      assert.match(await daily.innerText(),/20 stamina/i)
      assert.ok(await daily.evaluate(el=>{
        const title=el.querySelector('strong').getBoundingClientRect()
        return el.offsetWidth<=document.querySelector('.towerChallenge').offsetWidth+1 &&
          el.querySelector('img').getBoundingClientRect().right<=title.left &&
          el.querySelector('#dailyPrice').getBoundingClientRect().bottom<=el.getBoundingClientRect().bottom
      }))
      await daily.click({timeout:3000})
      assert.equal(await tab.locator('.dailyChoice').count(),3)
      assert.ok(await tab.evaluate(async()=>{
        await Promise.all([...document.querySelectorAll('.dailyArt')].map(img=>img.decode()))
        return [...document.querySelectorAll('.dailyChoice,.body')].every(el=>el.scrollWidth<=el.clientWidth+1)
      }))
    }
    for(const d of [0,2,1]){
      const summary=await tab.evaluate(d=>{
        if(d===0)for(const id of party(p))if(id!==null)p.heroes[id].experience=progression.requiredExp(p.heroes[id].level)-1
        go('dailies');go('daily '+d);go('fight')
        cancelAnimationFrame(frame)
        const before=p.gems
        for(let i=0;i<100&&!game.result;i++){
          game.step(1)
          updateCommands()
          paint()
        }
        finish(performance.now()-3000)
        return [game.result,p.gems-before]
      },d)
      assert.equal(summary[0],'Victory')
      if(d===1)assert.ok(summary[1]>=25)
      await tab.locator('[data-do="repeatDaily"]').waitFor({timeout:4000})
      if(d===0)assert.equal(await tab.locator('.growthHero').count(),2)
      if(d!==1)await tab.evaluate(()=>go('next'))
    }
    await tab.locator('[data-do="repeatDaily"]').click()
    assert.deepEqual(await tab.evaluate(()=>[p.energy,stage.dungeon,stage.tier,game.result]),[160,1,1,null])
    assert.deepEqual(errors,[])
    console.log('Daily UI, battle, unlimited Diamonds and direct repeat passed')
  }finally{await browser.close()}
})()
