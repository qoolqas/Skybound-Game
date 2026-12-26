const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const [width,height] of [[1366,768],[390,844]]){
      const page=await browser.newPage({viewport:{width,height}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto(pathToFileURL(path.resolve('index.html')).href+'?guest')
      await page.evaluate(()=>tutorial.disable())
      await page.waitForFunction(()=>[...residents.values()].some(r=>r.talk&&!r.speech.hidden),null,{timeout:12000})
      const report=await page.evaluate(()=>{
        const [a,b]=residents.values()
        const origin=a.place.name,firstLine=a.speech.textContent
        const locations=[],sizes=[]
        const step=(r,now)=>advanceResident(r,.1,now)
        const begin=a.talk.start
        step(a,begin+3000)
        step(b,begin+3000)
        const response=b.speech.textContent
        for(const zoom of [-10,10,0]){
          zoomMap(zoom)
          const box=a.el.getBoundingClientRect()
          sizes.push([box.width/mapWorld.offsetWidth,box.height/box.width])
        }
        const blocked=meetingPlaces.filter(place=>!placeOpen(place)).map(m=>m.name)
        Object.assign(p,seed(true))
        p.city.fill(4)
        save()
        for(const r of residents.values())r.el.remove()
        residents.clear()
        const ids=ownedIds().slice(0,3)
        let now=Date.now()
        for(const id of ids)spawnResident(id,now)
        const team=[...residents.values()]
        const [one,two,third]=team
        const speeds={}
        for(const run of [false,true]){
          one.x=500;one.y=267;one.run=run;one.steps=[[750,267]]
          step(one,now)
          speeds[one.el.dataset.pace]=Math.round((one.x-500)*10)
        }
        const quiet=[]
        for(const place of meetingPlaces){
          for(const r of team){
            leaveMeeting(r,now)
            r.site=null;r.exit=[];r.node=place.node
            ;[r.x,r.y]=roads[place.node]
          }
          gather(one,place,now)
          gather(two,place,now)
          const overflow=gather(third,place,now)
          for(let i=0;i<160&&(one.steps.length||two.steps.length);i++){
            now+=100
            step(one,now)
            step(two,now)
          }
          const spacing=Math.hypot(one.x-two.x,one.y-two.y)
          if(place.quiet){
            now+=5000
            for(const r of [one,two])step(r,now)
            quiet.push({node:place.node,spacing,overflow,resting:[one,two].every(r=>
              r.place===place&&!r.talk&&r.speech.hidden&&r.el.dataset.pace==='idle'&&
              r.action.startsWith('Enjoying the moment')&&r.face===Math.sign(839-r.x))})
            continue
          }
          locations.push({name:place.name,spacing,overflow,talking:one.talk?.other===two.id,
            facing:one.face===1&&two.face===-1,sparring:one.talk?.practice})
        }
        // Walkers pass through the same point without displacing one another.
        let onRoute=true
        for(let i=-20;i<=20;i++){
          one.x=839+i;two.x=839-i
          for(const r of [one,two]){r.y=315;r.steps=[[900,315]]}
          drawResidents()
          for(const r of [one,two]){
            const dx=parseFloat(r.el.style.left)-r.x*mapWorld.offsetWidth/1672
            const dy=parseFloat(r.el.style.top)-r.y*mapWorld.offsetHeight/941
            if(Math.hypot(dx,dy)>.01)onRoute=false
          }
        }
        one.steps=[];two.steps=[]
        p.heroes[one.id].mine={end:now+2000}
        step(one,now)
        return {origin,firstLine,response,locations,quiet,sizes,blocked,speeds,onRoute,
          cancelled:one.site===4&&!one.talk&&!two.talk&&one.speech.hidden&&two.speech.hidden}
      })
      assert.equal(report.origin,width<600?'Town Hall':await page.evaluate(()=>christmasCapital?'Christmas Tree':'Crystal Fountain'))
      assert.ok(report.firstLine&&report.response&&report.firstLine!==report.response)
      for(const [scale,ratio] of report.sizes){
        assert.ok(Math.abs(scale-.02532)<.0001&&Math.abs(ratio-256/340)<.001)
      }
      assert.deepEqual(report.quiet.map(l=>l.node),[2,4,3])
      for(const l of report.quiet)assert.ok(l.resting&&!l.overflow&&l.spacing>=36)
      assert.deepEqual(report.speeds,{walk:17,run:32})
      assert.equal(report.blocked.length,4)
      assert.equal(report.locations.length,6)
      for(const l of report.locations){
        assert.ok(l.talking&&l.facing&&!l.overflow&&l.spacing>=64,l.name)
        assert.equal(l.sparring,l.name==='Training Ground')
      }
      assert.ok(report.onRoute)
      assert.ok(report.cancelled)
      assert.deepEqual(errors,[])
      await page.close()
    }
    console.log('Town conversations, spacing, movement, mining interruption and zoom passed')
  }finally{await browser.close()}
})()
