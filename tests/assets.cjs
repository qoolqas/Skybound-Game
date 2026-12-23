const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const http=require('node:http')
const path=require('node:path')

// Serve the Pages output with HTTP caching disabled to isolate Cache Storage.
const root=path.resolve(__dirname,'../dist')
const types={js:'text/javascript',html:'text/html',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml'}
const hits=[],errors=[]
let failed=true,updated=false,stalled=false
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost')
  const file=url.pathname==='/'?'/index.html':url.pathname
  const target=path.resolve(root,'.'+file)
  if(!target.startsWith(root+path.sep)||!fs.statSync(target,{throwIfNoEntry:false})?.isFile()){
    res.writeHead(404).end()
    return
  }
  if(file.startsWith('/assets/'))hits.push(file)
  if(stalled&&file==='/assets/i11.webp')return
  if(failed&&file==='/assets/i11.webp')return res.writeHead(503).end()
  let body=fs.readFileSync(target)
  if(updated&&file==='/index.html')body=body.toString().replace('asset-worker.js?v=','asset-worker.js?v=new')
  if(updated&&file==='/asset-worker.js')body=body.toString().replace('"assets/i10.webp":"','"assets/i10.webp":"new')
  res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Cache-Control':'no-store'})
  res.end(body)
})

;(async()=>{
  assert.ok(fs.existsSync(path.join(root,'asset-worker.js')),'Build dist with tools/pages.cjs first')
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    const url='http://127.0.0.1:'+server.address().port+'/'
    const page=await browser.newPage({viewport:{width:390,height:844}})
    page.setDefaultTimeout(8000)
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    await page.goto(url)
    await page.waitForSelector('#retryAssets')
    assert.ok(await page.locator('#guest').isHidden())
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
    if(process.env.SNAPSHOTS)await page.screenshot({path:path.join(process.env.SNAPSHOTS,'assets.png')})
    failed=false
    await page.click('#retryAssets')
    await page.waitForSelector('#guest')
    assert.equal(await page.textContent('#loadPercent'),'100%')
    assert.equal(hits.filter(f=>f==='/assets/i11.webp').length,2)
    assert.equal(hits.filter(f=>f==='/assets/tower-gate.webp').length,1)
    await page.click('#guest')
    await page.waitForFunction(()=>typeof tutorial!=='undefined')
    await page.waitForFunction(async()=>{
      const cache=await caches.open('skybound-images:'+location.origin+'/')
      return (await cache.keys()).some(r=>r.url.includes('monsters/3.webp'))
    })
    hits.length=0
    await page.reload()
    await page.waitForSelector('#guest')
    console.log('Repeat network images',hits)
    assert.ok(!hits.includes('/assets/tower-gate.webp'))
    updated=true
    hits.length=0
    await page.reload()
    await page.waitForSelector('#guest')
    console.log('Update network images',hits)
    assert.ok(hits.includes('/assets/i10.webp')&&!hits.includes('/assets/i11.webp'))
    await page.close()
    const slow=await browser.newPage({serviceWorkers:'block'})
    slow.on('pageerror',e=>errors.push(e))
    await slow.addInitScript(()=>Object.defineProperty(navigator.connection,'saveData',{value:true}))
    stalled=true
    hits.length=0
    await slow.goto(url+'?guest')
    await slow.waitForSelector('#skipAssets',{timeout:9000})
    assert.ok(!hits.includes('/assets/capital/day0.webp'))
    await slow.click('#skipAssets')
    await slow.waitForFunction(()=>typeof tutorial!=='undefined')
    assert.ok(!hits.includes('/assets/monsters/3.webp'))
    assert.deepEqual(errors,[])
    console.log('Asset loading passed')
  }finally{
    await browser.close()
    server.close()
  }
})().catch(error=>{console.error(error);process.exitCode=1})
