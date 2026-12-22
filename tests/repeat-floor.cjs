const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}})
    await page.goto(pathToFileURL('index.html').href+'?guest')
    await page.evaluate(()=>{
      tutorial.disable()
      p.seenUpdate=releaseNotes.id
      go('challenge')
      p.less=1
      chosenPotion='less'
      go('fight')
    })
    for(let i=0;i<3;i++){
      const result=await page.evaluate(round=>{
        cancelAnimationFrame(frame)
        if(round===1&&stage.potion!=='less')throw Error('Potion selection lost')
        if(round===1)p.less=0
        const before=p.gold,first=stage.first
        game.result='Victory'
        finish()
        if(round===2)p.heroes[game.allies[0].id].fatigue=100
        return {first,gold:p.gold-before,loot:stage.loot.gold}
      },i)
      assert.equal(result.first,i===0)
      assert.ok(result.gold>0)
      assert.equal(result.gold,result.loot)
      await page.locator('[data-do="repeatFloor"]').click({timeout:5000})
      assert.deepEqual(await page.evaluate(()=>[stage.floor,p.clear,!!game]),[1,1,i===0])
      if(i===1)await page.locator('[data-do="fight"]').click()
    }
    assert.ok(await page.locator('[data-do="fight"]').isDisabled())
    console.log('Tower repeat, replay rewards and exhaustion passed')
  }finally{await browser.close()}
})()
