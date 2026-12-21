const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await browser.newPage()
    // Use one test origin so Chrome permits reading pixels from the atlas.
    await page.route('http://spire.test/**',route=>{
      const file=new URL(route.request().url()).pathname.slice(1)
      return route.fulfill({path:path.join(__dirname,'..',file)})
    })
    await page.goto('http://spire.test/index.html?guest')
    await page.evaluate(()=>tutorial.disable())
    const selected=process.argv.includes('--expansion')?Array.from({length:19},(_,i)=>23+i):
      process.argv.includes('--escorts')?[10,16,17,18,19,20,21,22]:null
    const results=await page.evaluate(async ids=>{
      const surface=document.createElement('canvas')
      surface.width=340;surface.height=288
      ctx=surface.getContext('2d',{willReadFrequently:true})
      const data=[]
      for(const m of ids?ids.map(id=>monsters[id]):monsters){
        const sheet=enemyArt(m)
        await sheet.decode()
        if(!sheet.src.endsWith('/'+(m.sheet??m.id)+'.webp'))throw Error(m.name+' wrong sheet')
        if(sheet.naturalWidth!==1360||sheet.naturalHeight!==864)throw Error(m.name+' sheet size')
        const u=unitAt(170,245,{...m,...tactics[m.family],enemy:true,boss:m.grade==='boss',elite:m.grade==='elite',nextPulse:10,face:-1})
        const cells=[]
        for(let i=0;i<12;i++){
          ctx.clearRect(0,0,340,288)
          ctx.drawImage(sheet,i%4*340,Math.floor(i/4)*288,340,288,0,0,340,288)
          const pixels=ctx.getImageData(0,0,340,288).data
          let count=0,bottom=0
          for(let j=3;j<pixels.length;j+=4)if(pixels[j]>100){count++;bottom=Math.floor(j/1360)}
          if(count<2000||Math.abs(bottom-275)>3)throw Error(m.name+' bad baseline or empty frame '+i)
        }
        for(let i=0;i<4;i++){
          u.walk=i*enemyStep(u)
          cells.push(enemyFrame(u,0,'idle',0,true))
        }
        for(const [action,f] of [['idle',0],['wind',.8],['attack',0],['attack',.8]]){
          cells.push(enemyFrame(u,0,action,f,false))
          drawEnemy(u,0,action,f,false,256,340)
        }
        cells.push(enemyFrame(u,0,'wind',.1,false))
        u.guardPose=.4
        cells.push(enemyFrame(u,0,'idle',0,false))
        u.hp=0
        cells.push(enemyFrame(u,0,'defeat',0,false),enemyFrame(u,0,'defeat',.5,false))
        data.push(cells)
      }
      ctx=null
      return data
    },selected)
    assert.equal(results.length,selected?.length??42)
    for(const frames of results){
      assert.ok([8,9].includes(frames[8]))
      assert.deepEqual(frames.slice(0,8).concat(frames.slice(9)),[0,1,2,3,4,5,6,7,9,10,11])
    }
    console.log(results.length+' enemy sheets, baselines and action sequences passed')
  }finally{await browser.close()}
})()
