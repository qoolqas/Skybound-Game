const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage()
    await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?guest')
    await page.evaluate(()=>tutorial.disable())
    for(const hz of [60,120]){
      const result=await page.evaluate(async hz=>{
        const profile=seed(true),scene=new Battle(profile,stageFor(profile,10))
        for(const h of scene.allies)h.art=loadHeroArt(h.assetReferences)
        await Promise.all(scene.allies.flatMap(h=>Object.values(h.art)).map(img=>img.decode()))
        const tank=scene.allies[0]
        tank.energy=100
        if(!scene.use(tank.id,true))throw Error('Ultimate failed')
        const surface=document.createElement('canvas')
        surface.width=1200;surface.height=580
        const original=drawScene,times=[],ticks=[]
        drawScene=(g,c,t)=>{times.push(t);original(g,c,t)}
        battleRate=1
        impactUntil=0;slowUntil=550
        try{
          for(let i=0;i<hz;i++){
            const now=i*1000/hz
            if(i===hz/4)impactUntil=now+54
            scene.step(battleDelta(now,1/hz))
            ticks.push(scene.time)
            paint(scene,surface)
          }
        }finally{drawScene=original}
        return {frames:new Set(times).size,ticks:new Set(ticks).size,
          increasing:times.every((t,i)=>!i||t>times[i-1]),rate:battleRate}
      },hz)
      console.log(hz,result)
      assert.equal(result.frames,hz)
      assert.ok(result.increasing&&result.ticks<hz&&result.rate>.99)
    }
    await page.emulateMedia({reducedMotion:'reduce'})
    assert.equal(await page.evaluate(()=>battleDelta(10,1/60)),1/60)
  }finally{await browser.close()}
})()

