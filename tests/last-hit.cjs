const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    await Promise.all(['victory','defeat','timeout','daily','boss','pulse'].map(async mode=>{
      const page=await browser.newPage(mode==='defeat'?{viewport:{width:390,height:844}}:{})
      await page.addInitScript(()=>localStorage.setItem('skybound-spire.language','en'))
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      if(mode==='daily')await page.emulateMedia({reducedMotion:'reduce'})
      await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?guest')
      await page.evaluate(()=>tutorial.disable())
      const before=await page.evaluate(mode=>{
        stage=mode==='daily'?stageFor(p,1,0,1):stageFor(p,['boss','pulse'].includes(mode)?10:1)
        startBattle()
        cancelAnimationFrame(frame)
        game.time=2
        if(mode==='timeout'){
          game.time=stage.duration
          game.damage(game.foes[0],game.allies[0],100000,{})
        }else if(mode==='boss'){
          const boss=game.foes.find(m=>m.boss)
          boss.hp=1
          game.damage(game.allies[0],boss,100000,{})
        }else if(mode==='defeat'||mode==='pulse'){
          for(const h of game.allies)game.damage(game.foes[0],h,100000,{pulse:mode==='pulse'})
        }else for(const m of game.foes)game.damage(game.allies[0],m,100000,{})
        game.check()
        paint()
        finish()
        finish()
        return [game.time,p.gold,p.xp]
      },mode)
      const strip=page.locator('.finalBlow')
      assert.equal(await strip.count(),1)
      assert.match(await strip.innerText(),mode==='timeout'?/Time up/:mode==='pulse'?/War Cry/:mode==='defeat'?/Knocked out/:/Final blow/)
      assert.equal(await page.locator('dialog[open]').count(),0)
      await page.waitForFunction(()=>page==='result',null,{timeout:5000})
      assert.equal(await strip.count(),0)
      assert.deepEqual(await page.evaluate(()=>[game.time,p.gold,p.xp]),before)
      assert.deepEqual(errors,[])
      console.log(mode,'passed')
    }))
  }finally{await browser.close()}
})()
