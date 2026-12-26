'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')

;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const mobile of [true,false]){
      const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},
        isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.setDefaultTimeout(5000)
      const click=key=>page.locator('[data-do="'+key+'"]:visible').last().click()
      await page.goto(pathToFileURL(path.resolve('index.html')).href+'?guest')
      await page.evaluate(()=>{
        p.seenUpdate=releaseNotes.id;tutorial.disable();p.music=p.sound=false
        p.gems=1000;go('heroes')
      })
      await click('filter divine')
      assert.equal(await page.locator('.collection .card').count(),1)
      await page.locator('.collection .divine').click()
      assert.match(await page.innerText('.oath'),/Guardian of Honor/)
      await page.locator('.heroArt .card').click()
      await page.locator('.jadeArt img').evaluate(img=>img.decode())
      const id=await page.evaluate(()=>-1-catalog.indexOf(definitions.guanyu))
      for(const mode of ['skill','ultimate']){
        await click('preview '+id+' '+mode)
        await page.waitForFunction(()=>document.querySelector('.abilityDemo')?.width>=1200)
        await page.waitForTimeout(mode==='skill'?950:3100)
      }
      await page.evaluate(()=>go('summon'))
      assert.match(await page.innerText('.divineGate'),/0.2%/)
      assert.ok(await page.evaluate(()=>{
        const gate=document.querySelector('.divineGate')
        return gate.clientHeight>=gate.scrollHeight&&gate.getBoundingClientRect().bottom<=gate.nextElementSibling.getBoundingClientRect().top
      }))
      await page.evaluate(()=>{p.lastEliteId='gideon';p.eliteMisses=75;p.divineMisses=449;go('summon')})
      await page.locator('.summonPanel details summary').click()
      const chances=await page.innerText('.eliteOdds')
      assert.match(chances,/Peluang tiap hero 4★/)
      assert.match(chances,/Gideon 0\.541%/)
      assert.match(chances,/Nerissa 0\.637%/)
      const boosts=await page.locator('.softPity').allInnerTexts()
      assert.equal(boosts.length,2)
      assert.match(boosts[0],/soft pity aktif.*4★ #76 · 1% → 5%/i)
      assert.match(boosts[1],/5★ #450 · 0.2% → 15%/)
      assert.ok(await page.locator('.starGate').evaluate(el=>el.scrollWidth<=el.clientWidth))
      await page.evaluate(()=>{p.eliteMisses=89;go('summon')})
      assert.equal(await page.locator('.softPity').count(),1)
      assert.match(await page.innerText('.rates'),/85%/)
      await page.evaluate(()=>{p.eliteMisses=p.divineMisses=0;go('summon')})
      // Force only the test roll. Cinematic skip must not change the saved result.
      await page.evaluate(()=>{
        const original=Math.random
        try{Math.random=()=>.999;go('pull 1')}finally{Math.random=original}
      })
      if(!mobile){
        await page.locator('.jadeFlight .summonDragon').evaluate(img=>img.decode())
        await click('skipSummon')
      }
      assert.equal(await page.locator('.pullGrid .divine .stars').textContent(),'★★★★★')
      assert.equal(await page.evaluate(()=>p.gems),900)
      await page.evaluate(()=>{
        const hero=heroByDefinition(p,'guanyu')
        p.parties[0]=[hero.instanceId,6,7,null,null,null]
        stage=stageFor(p,15);startBattle();game.auto=false
        game.guardian.energy=game.guardian.energyCost
      })
      await page.waitForFunction(()=>game.inReach(game.guardian,true))
      assert.ok(await page.evaluate(()=>game.use(game.guardian.id,true)))
      await page.waitForFunction(()=>game.guardian.awakenedUntil>game.time)
      assert.deepEqual(errors,[])
      await page.close()
    }
    console.log('Guan Yu · hero preview, Summon, battle and reduced motion passed')
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
