const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:844,height:390}]){
      const page=await browser.newPage({viewport})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      const button=key=>page.locator('[data-do="'+key+'"]:visible').last()
      const click=key=>button(key).click({timeout:3000})
      await page.goto(pathToFileURL('index.html').href+'?guest')
      const id=await page.evaluate(()=>{
        p.seenUpdate=releaseNotes.id
        tutorial.disable()
        const h=grantHero(p,'alsar')
        p.fragments={dain:45,fenna:10,alsar:2}
        go('hero '+h.instanceId)
        return h.instanceId
      })
      await click('fusion '+id)
      assert.ok(await button('fusionAuto').isDisabled())
      await click('fusionStar 4')
      assert.ok(await button('fusionAuto').isDisabled())
      await click('fusionStar 1')
      await click('fusionAuto')
      await click('fusionAuto')
      assert.match(await page.locator('.fusionTarget').innerText(),/Lv. 1 → 3/)
      assert.ok(await page.evaluate(()=>Array.from(document.querySelectorAll('.fusion,.fusionList,.fusionRow')).every(el=>el.scrollWidth<=el.clientWidth+1)))
      await click('fusionMinus 6')
      await click('fusionPlus 6')
      await click('fusionSpend')
      assert.match(await page.locator('.growthHero').innerText(),/1 → 3/)
      await page.locator('.levelBurst summary').click()
      assert.match(await page.locator('.growthStats').innerText(),/Lv. 1 → 3/)
      assert.deepEqual(await page.evaluate(id=>[p.heroes[id].level,p.fragments.dain,p.fragments.alsar],id),[3,5,2])
      await page.evaluate(()=>go('stock frag-6'))
      await click('dismantle 6')
      await click('confirmDismantle 6')
      assert.equal(await page.evaluate(()=>p.fragments.dain),4)
      assert.deepEqual(errors,[])
      console.log('Fusion OK',viewport)
      await page.close()
    }
  }finally{await browser.close()}
})()
