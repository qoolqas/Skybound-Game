const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}})
    await page.addInitScript(()=>localStorage.setItem('skybound-spire.language','en'))
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const read=fn=>page.evaluate(fn)
    const play=async commands=>{
      for(const cmd of commands.split('|'))await page.locator('[data-do="'+cmd+'"]:visible').last().click({timeout:3500})
    }
    await page.goto(pathToFileURL(path.resolve('index.html')).href+'?guest')
    await page.evaluate(()=>{p.seenUpdate=releaseNotes.id;tutorial.disable()})
    assert.equal(await page.locator('.plot').count(),3)
    assert.equal(await read(()=>expandCity(p,0)),false)
    await read(()=>{
      p.plots=[0,3,2,1,4,5,6,7,8]
      Object.assign(p,{stone:500,gold:50000,ore:200,acorns:8,tusks:8,fangs:8})
      save()
    })
    await page.reload()
    assert.equal(await read(()=>points.length),9)
    assert.equal(await page.locator('#siteActions select').count(),0)
    assert.ok(await read(()=>!siteOpen(4)&&!siteOpen(6)))
    await play('plot 0')
    assert.match(await page.locator('#siteActions').innerText(),/Clear F10/)
    assert.equal(await read(()=>canDevelop(0)||buildSite(p,0)),false)
    assert.equal(await read(()=>describeTarget('site:0:2',[]).gate),'Clear F10')
    await read(()=>{p.clear=10;selectPlot(0)})
    await play('develop 0')
    assert.equal(await read(()=>p.city[0]),1)
    assert.ok(await read(()=>!!p.construction[0]))
    assert.equal(await read(()=>buildSite(p,0,Date.now())),false)
    await read(()=>{p.construction[0].end=Date.now()-1;save()})
    await page.reload()
    assert.deepEqual(await read(()=>[p.city[0],p.stone,completeSites(p).length]),[2,485,0])
    assert.equal(await read(()=>buildSite(p,4,Date.now())),false)
    await play('overview|districts|district 0|expand 0')
    assert.equal(await read(()=>expandCity(p,0)),false)
    assert.equal(await page.locator('.plot').count(),5)
    await play('plot 4')
    assert.equal(await page.locator('#siteActions select').count(),0)
    await play('develop 4')
    await read(()=>{p.construction[4].end=Date.now()-1;updateCityTimers()})
    assert.equal(await page.locator('[data-do^="moveSite"]').count(),0)
    await read(()=>{p.districts=[];save()})
    await page.reload()
    assert.deepEqual(await read(()=>[siteOpen(4),p.city[4],p.acorns]),[true,1,8])
    assert.equal(await read(()=>expandCity(p,1)),false)
    await read(()=>{p.clear=20;p.tusks=0})
    await play('overview|districts|district 1|expand 1')
    assert.equal(await page.locator('#sites [data-do^="plot "]').count(),9)
    assert.equal(await read(()=>expandCity(p,2)),false)
    await read(async()=>{
      p.city=[2,4,1,3,1,2,1,2,1];save()
      await Promise.all([...document.querySelectorAll('#oldTown img,#outskirts img')].map(el=>el.decode()))
    })
    assert.deepEqual(await read(()=>Array.from(document.querySelectorAll('#oldTown .night img'),img=>img.getAttribute('src').split('/').pop())),[await read(()=>christmasCapital)?'night-christmas.jpg':'night0.webp','night2.webp','night4.webp','night1.webp','night3.webp','night2.webp'])
    assert.ok(await read(()=>Array.from({length:4},(_,i)=>i+1).every(l=>new Set(facilities.map((_,i)=>siteArt(i,l))).size===9)))
    assert.ok(await read(async()=>{
      const images=facilities.flatMap((_,i)=>[1,2,3,4].map(l=>{const img=new Image();img.src=siteArt(i,l);return img.decode()}))
      for(const name of ['east','west',...[4,6,7,8].flatMap(i=>[1,2,3,4].map(l=>i+'-'+l))]){
        const img=new Image()
        img.src='assets/capital/'+name+'-night.webp'
        images.push(img.decode())
      }
      await Promise.all(images)
      return true
    }))
    await page.addStyleTag({content:'#outskirts img{transition:none!important}'})
    if(await read(()=>christmasCapital)){
      assert.ok(await read(()=>[0,6,12,18,23].every(h=>{
        updateLight(h*30000)
        return $('#cityClock').textContent.startsWith('Night · 22:00')&&
          mapWorld.style.getPropertyValue('--night')==='1'&&
          document.querySelectorAll('#oldTown .winterSquare').length===0
      })))
    }
    for(const hour of [5.25,18.75]){
      assert.deepEqual(await page.evaluate(h=>{
        updateLight(h*30000,false)
        return Array.from(document.querySelectorAll('#outskirts img'),el=>Number(getComputedStyle(el).opacity))
      },hour),[1,.5,1,.5,1,.5,1,.5])
    }
    await play('zoom 0')
    await page.waitForFunction(()=>residents.size>0)
    assert.ok(await read(()=>[...residents.keys()].every(id=>ownedIds().includes(id))))
    assert.ok(await read(()=>roads.every((_,i)=>route(19,i).length>0)))
    assert.deepEqual(await read(()=>[6,12,18,23].map(h=>{updateLight(h*30000,false);return $('#cityClock').textContent.split(' ')[0]})),['Morning','Day','Dusk','Night'])
    assert.deepEqual(await read(()=>[0,500,719999,720000].map(ms=>{
      updateLight(ms,false)
      return $('#cityClock').textContent.match(/\d\d:\d\d/)[0]
    })),['00:00','00:01','23:59','00:00'])
    await page.setViewportSize({width:390,height:844})
    await play('overview|districts|district 2|zoom 0|plot 0')
    assert.ok(await read(()=>bubble.getBoundingClientRect().right<=innerWidth))
    assert.deepEqual(errors,[])
    console.log('Fixed sites, legacy layout, construction, art, residents and lighting passed')
  }finally{await browser.close()}
})()
