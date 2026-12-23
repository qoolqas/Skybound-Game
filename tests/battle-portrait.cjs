const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const tab=await browser.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'no-preference'})
    await tab.goto(pathToFileURL('index.html').href+'?guest')
    await tab.evaluate(()=>{
      tutorial.disable()
      stage=stageFor(p,1)
      startBattle()
      cancelAnimationFrame(frame)
      // Keep file:// sprite images out of the canvas so we can sample overlay pixels.
      canvas.width=1200
      canvas.getContext('2d').drawImage=()=>{}
    })
    for(const [width,height] of [[320,568],[390,844],[430,932],[844,390],[390,844]]){
      await tab.setViewportSize({width,height})
      await tab.waitForFunction(portrait=>battleBounds.classList.contains('phonePortrait')===portrait,width<height)
      const result=await tab.evaluate(()=>{
        const view=canvas.getBoundingClientRect(),c=canvas.getContext('2d')
        const unit={...game.allies[0],originStar:3,role:'Mage',element:'Dark',skillReferences:{ultimate:{}}}
        const hit=game.foes[0]
        const ratios=[]
        const ellipse=c.ellipse
        c.ellipse=function(x,y,rx,ry,...rest){
          if(rx===ry&&(rx===72||rx===12)){
            const m=c.getTransform()
            ratios.push(Math.hypot(m.a*view.width/canvas.width,m.b*view.height/canvas.height)/
              Math.hypot(m.c*view.width/canvas.width,m.d*view.height/canvas.height))
          }
          ellipse.call(c,x,y,rx,ry,...rest)
        }
        const edges=()=>[0,canvas.height-1].map(y=>c.getImageData(1,y,1,1).data[3])
        const scene={...game,events:[{kind:'ultimate',at:0,unit,x:unit.x,y:unit.y,dir:1,targets:[],text:'Eclipse'}],
          shots:[{travel:true,at:0,impact:1,x:unit.x,y:unit.y,u:{element:'Water'},v:hit}]}
        paint(scene,canvas,.565)
        const ultimate=edges()
        c.ellipse=ellipse
        paint(game,canvas,0,{hit:{unit:hit,x:hit.x,y:hit.y},progress:.5,won:true})
        const lane=battleBounds.getBoundingClientRect().height
        const scale=Math.min(lane/580,view.width/1000)
        const zoom=[{},{enemy:true,sprite:0},{enemy:true,sprite:0,boss:true}]
          .map((u,i)=>heightOf(u)*lane/580/scale/(i?116:140))
        return {zoom,ultimate,ending:edges(),ratios,top:view.top,gap:document.querySelector('#commands').getBoundingClientRect().top-view.bottom}
      })
      assert.deepEqual(result.zoom.map(z=>Math.round(z*100)),width<height?[135,130,120]:[100,100,100])
      assert.ok(result.top===0&&Math.abs(result.gap)<1,JSON.stringify(result))
      assert.ok([...result.ultimate,...result.ending].every(alpha=>alpha>80),JSON.stringify(result))
      assert.ok(result.ratios.length>=2&&result.ratios.every(r=>Math.abs(1-r)<.002),JSON.stringify(result))
      console.log(width,height,'battle effects passed')
    }
  }finally{await browser.close()}
})()
