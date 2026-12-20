const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const width of [1366,390]){
      const tab=await browser.newPage({viewport:{width,height:844}})
      const errors=[]
      tab.on('pageerror',e=>errors.push(e.message))
      tab.setDefaultTimeout(3500)
      const play=async keys=>{
        for(const key of keys.split('|'))await tab.locator('[data-do="'+key+'"]:visible').last().click()
      }
      await tab.goto(pathToFileURL(process.cwd()+'/index.html').href)
      await tab.evaluate(()=>{
        Object.assign(p,{ore:100,gold:10000})
        smith(p,'Mage',2,0)
        smith(p,'Tank',2,0)
        complete(p,stageFor(p,1),()=>0)
        const rolls=[0,.6,.9]
        complete(p,stageFor(p,1),()=>rolls.shift())
        go('gear')
      })
      await play('gearTab 2')
      assert.equal(await tab.locator('[data-gear]').count(),2)
      await tab.selectOption('[data-filter-gear=slot]','7')
      assert.equal(await tab.locator('[data-gear]').count(),1)
      assert.match(await tab.locator('[data-gear]').innerText(),/NEW/)
      await play('item 3|wear 3 6|slotGear 6|item 2')
      assert.match(await tab.locator('dialog').innerText(),/Active Greenveil pair/)
      await play('wear 2 6')
      assert.equal(await tab.locator('[data-slot]').count(),8)
      assert.ok(await tab.locator('.body').evaluate(el=>el.scrollWidth<=el.clientWidth))
      await play('item 3')
      assert.match(await tab.locator('dialog').innerText(),/Lost Greenveil pair/)
      await play('back|gear|gearTab 1|item 0|gearLock 0')
      assert.equal(await tab.locator('[data-do="salvage 0"]').count(),0)
      await play('gearLock 0|salvage 0|salvageConfirm 0')
      await tab.reload()
      assert.deepEqual(await tab.evaluate(()=>p.heroes[6].equipmentIds.slice(6)),[1,2])
      await tab.evaluate(()=>{
        stage=stageFor(p,10)
        startBattle()
        cancelAnimationFrame(frame)
        game.result='Victory'
        const drop=complete(p,stage,()=>0)
        showResult(true,drop)
      })
      assert.match(await tab.locator('dialog').innerText(),/Rare drop · 5%/)
      assert.equal(await tab.locator('dialog .itemInfo').count(),2)
      assert.deepEqual(errors,[])
      await tab.close()
      console.log(width,'Gear UI passed')
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
