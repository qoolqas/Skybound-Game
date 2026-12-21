const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:2})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const tap=cmd=>page.locator('[data-do="'+cmd+'"]:visible').last().tap({timeout:4000})
    await page.goto(pathToFileURL(path.resolve('index.html')).href+'?guest')
    await page.evaluate(()=>tutorial.disable())
    for(const [width,height] of [[320,568],[360,640],[390,740],[390,844],[430,932]]){
      await page.setViewportSize({width,height})
      await tap('zoom 0')
      const issues=await page.evaluate(()=>{
        const issues=[]
        const rect=s=>document.querySelector(s).getBoundingClientRect()
        for(const [upper,lower] of [['.wallet','.pin.gate'],['#quick','.zoom'],['#cityClock','.zoom'],['.zoom','.enter'],['.enter','footer']]){
          if(rect(upper).bottom>rect(lower).top)issues.push(upper+' overlaps '+lower)
        }
        for(const el of document.querySelectorAll('.zoom button,#quick button,#dock button,.resource')){
          const r=el.getBoundingClientRect()
          if(r.left<0||r.right>innerWidth||r.bottom>innerHeight||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(el.dataset.do)
        }
        for(const el of document.querySelectorAll('.capital,#oldTown,.country,.country>div')){
          if(!getComputedStyle(el).maskImage.includes('linear-gradient'))issues.push('Missing edge fade')
        }
        return issues
      })
      assert.deepEqual(issues,[],width+'×'+height+' '+issues)
      for(const cmd of ['overview','heroes','formation','inventory','gear','quests','dailies','summon']){
        await tap(cmd)
        assert.ok(await page.locator('dialog .body').evaluate(el=>el.scrollWidth<=el.clientWidth+1),cmd+' '+width)
        await tap('close')
      }
    }
    await page.setViewportSize({width:320,height:568})
    await page.locator('.enter').tap()
    await tap('challenge')
    await tap('fight')
    await tap('auto')
    await tap('pause')
    assert.equal(await page.evaluate(()=>paused),true)
    assert.deepEqual(errors,[])
    console.log('Portrait city, menus and touch battle passed')
  }finally{await browser.close()}
})()
