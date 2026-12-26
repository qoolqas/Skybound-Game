// Run with Node, Sharp and Playwright (Chrome). Only covers Celestia art and preview.
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const sharp=require('sharp')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'..')
const names=['guardian','paladin','executioner','valkyrie','seraph','priestess']
const bosses=['rovanis','edda','cael','azrael']
async function checkSheet(name,special){
  const sheet=sharp(path.join(root,'assets/monsters/celestia',name+(special?'-special':'')+'.webp'))
  const {data,info}=await sheet.raw().toBuffer({resolveWithObject:true})
  const [w,h,base]=name==='azrael'?[640,448,428]:[340,288,276]
  const rows=special&&name!=='azrael'?1:3
  assert.deepEqual([info.width,info.height,info.channels],[4*w,rows*h,4])
  for(let cell=0;cell<rows*4;cell++){
    let pixels=0,bottom=0,left=w,right=0,top=h
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const index=(y+Math.floor(cell/4)*h)*info.width+x+cell%4*w
      if(data[4*index+3]<100)continue
      pixels++;bottom=y;left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y)
    }
    assert.ok(pixels>2000&&Math.abs(bottom-(base-1))<=3&&left>1&&right<w-2&&top>1,
      name+' '+(special?'skill':'motion')+' '+cell+' empty or clipped')
  }
}
async function main(){
  for(const name of [...names,...bosses])for(const special of [false,true])await checkSheet(name,special)
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await browser.newPage({viewport:{width:1120,height:840},reducedMotion:'no-preference'})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.goto(pathToFileURL(path.join(root,'docs/fallen-celestia/preview.html')).href)
    await page.waitForFunction(()=>document.querySelector('#scrub').valueAsNumber>100,null,{timeout:5000})
    await page.locator('#play').click()
    assert.equal(await page.locator('#play').textContent(),'Putar')
    const cells=await page.evaluate(()=>{
      const seen=new Set()
      for(const [k,start] of marks.entries()){
        seek(start)
        seen.add(sequence[k].cell)
      }
      return [...seen].sort((a,b)=>a-b)
    })
    assert.deepEqual(cells,Array.from({length:16},(_,i)=>i))
    for(const width of [1120,390]){
      await page.setViewportSize({width,height:844})
      await page.waitForFunction(w=>document.getElementById('art').width===(w<620?1280:1920),width)
      await page.locator('#small').setChecked(width<620)
      await page.locator('#fx').setChecked(width>620)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
      for(let i=1;i<=7;i++){
        await page.locator('#mode').selectOption({index:i})
        await page.locator('#next').click()
        await page.locator('#back').click()
        assert.equal(await page.locator('#scrub').inputValue(),'0')
      }
    }
    assert.deepEqual(errors,[])
    console.log('Celestia: 96 cells, 7 clips, playback, frame controls, desktop and portrait passed')
    await page.goto(pathToFileURL(path.join(root,'docs/fallen-celestia/bosses/motion.html')).href)
    await page.waitForFunction(()=>ready&&clock>0,null,{timeout:6000})
    await page.locator('#play').click()
    assert.equal(await page.locator('#play').textContent(),'Putar')
    for(const id of bosses){
      await page.locator('#'+id).click()
      await page.waitForFunction(id=>unit===id,id)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
      const used=await page.evaluate(()=>{
        const seen=new Set()
        for(const option of $('clip').options){
          $('clip').value=option.value
          $('clip').onchange()
          for(const [at,cell] of poses){draw(at);seen.add(cell)}
          for(let t=0;t<clip[1];t+=120)draw(t)
          if(!$('break').disabled){
            $('break').checked=true;selectClip()
            draw(interruptAt());draw(clip[1]-1)
            const lost=poses.find(([at])=>at===interruptAt())
            if(lost[1]!==({ward:15,judgment:23}[key]??10))throw Error(key+' interruption')
          }
        }
        return [...seen].sort((a,b)=>a-b)
      })
      assert.deepEqual(used,Array.from({length:id==='azrael'?24:16},(_,i)=>i))
    }
    await page.setViewportSize({width:1280,height:900})
    await page.locator('#clip').selectOption('judgment')
    await page.locator('#zoom').check()
    await page.locator('#fx').uncheck()
    await page.locator('#next').click()
    assert.equal(await page.locator('#seek').inputValue(),'800')
    await page.locator('#prev').click()
    assert.equal(await page.locator('#seek').inputValue(),'0')
    assert.deepEqual(errors,[])
    console.log('Bosses: 72 cells, all commands, Fallen Grace, phase changes, interrupts and controls passed')
  }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})
