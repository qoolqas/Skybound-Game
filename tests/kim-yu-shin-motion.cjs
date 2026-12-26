// Run with Node, Sharp and Playwright (Chrome).
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const sharp=require('sharp')
const root=path.join(__dirname,'..')
async function atlas(file,cols,rows,w,h){
  const {data,info}=await sharp(path.join(root,'assets/heroes/kimyushin',file+'.webp')).raw().toBuffer({resolveWithObject:true})
  assert.deepEqual([info.width,info.height,info.channels],[w*cols,h*rows,4])
  for(let i=0;i<cols*rows;i++){
    let left=w,right=0,top=h,bottom=0,pixels=0
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const offset=(Math.floor(i/cols)*h+y)*info.width+(i%cols)*w+x
      if(data[offset*4+3]<100)continue
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=y;pixels++
    }
    assert.ok(pixels>5000&&left>1&&right<w-2&&top>1&&bottom<h-2,file+' clipped or empty cell '+i)
    if(file!=='phoenix')assert.ok(Math.abs(h-11-bottom)<=2,file+' baseline '+i)
  }
}
async function main(){
  for(const [file,w,h] of [['card',432,576],['preview',1086,1448]]){
    const {width,height}=await sharp(path.join(root,'assets/heroes/kimyushin',file+'.webp')).metadata()
    assert.deepEqual([width,height],[w,h],file)
  }
  await atlas('motion',6,2,340,256)
  await atlas('actions',1,4,340,288)
  await atlas('ultimate',4,2,340,256)
  await atlas('phoenix',4,1,320,320)
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await browser.newPage({viewport:{width:1100,height:820},reducedMotion:'no-preference'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(pathToFileURL(path.join(root,'docs/kim-yu-shin.html')).href)
    await page.waitForFunction(()=>document.querySelector('#scrub').valueAsNumber>0,null,{timeout:5000})
    await page.click('#play')
    const seen=await page.evaluate(()=>{
      const seen=new Set(),draw=ctx.drawImage
      ctx.drawImage=function(img,x,y,...rest){
        const key=Object.keys(sceneArt).find(k=>sceneArt[k]===img)
        if(key)seen.add([key,x,y].join('/'))
        return draw.call(this,img,x,y,...rest)
      }
      for(const button of document.querySelectorAll('nav button')){
        button.click()
        for(let t=0;t<duration;t+=1/30)showFrame(t)
      }
      const launch=phoenixLift(phoenixRelease)
      if(launch<140||phoenixLift(0)!==0||phoenixLift(.95)!==0)throw Error('Invalid leap')
      return [...seen]
    })
    for(const [sheet,n] of Object.entries({motion:12,actions:4,ultimate:8,phoenix:4}))
      assert.equal(seen.filter(key=>key.startsWith(sheet+'/')).length,n,sheet)
    await page.setViewportSize({width:390,height:844})
    await page.click('#zoom')
    await page.selectOption('#power','0')
    await page.getByText('Ultimate',{exact:true}).click()
    assert.equal(await page.evaluate(()=>{showFrame(1.94);return document.documentElement.scrollWidth}),390)
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForFunction(()=>reducedMotion.matches)
    assert.equal(await page.evaluate(()=>{showFrame(1.4);return phoenixLift(.5)}),0)
    assert.deepEqual(errors,[])
    console.log('28 frames, pivots, preview, mobile and reduced motion passed')
  }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})

