const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const tab=await browser.newPage({reducedMotion:'reduce'})
    await tab.goto(pathToFileURL('index.html').href+'?guest')
    await tab.evaluate(()=>{
      tutorial.disable()
      stage=stageFor(p,1)
      startBattle()
      window.setHidden=value=>{
        Object.defineProperty(document,'hidden',{value,configurable:true})
        document.dispatchEvent(new Event('visibilitychange'))
      }
      setHidden(true)
    })
    await tab.waitForFunction(()=>!paused&&game.time>.3,null,{timeout:4000})
    const [before,after,frozen]=await tab.evaluate(()=>{
      const before=game.time
      lastTime-=1000
      setHidden(false)
      const after=game.time
      battleControl('pause')
      setHidden(true)
      setHidden(false)
      return [before,after,paused&&game.time===after]
    })
    assert.ok(after-before>.9)
    assert.ok(frozen)
    console.log('Background battle and manual pause passed')
  }finally{await browser.close()}
})()
