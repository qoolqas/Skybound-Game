const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:740,height:360}]){
      const tab=await browser.newPage({viewport,reducedMotion:'reduce'})
      tab.setDefaultTimeout(4000)
      const errors=[]
      tab.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
      const click=cmd=>tab.locator('[data-do="'+cmd+'"]:visible').last().click()
      await tab.goto(pathToFileURL('index.html').href+'?guest')
      await tab.evaluate(()=>tutorial.disable())
      assert(await tab.evaluate(()=>$('#quick').getBoundingClientRect().bottom<=$('footer').getBoundingClientRect().top))
      await click('events')
      assert.match(await tab.innerText('#modal'),/Perjalanan Pemula/)
      assert(await tab.locator('.body').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
      assert.equal(await tab.locator('.eventTabs button').first().getAttribute('data-do'),'events christmas')
      assert.equal(await tab.locator('.eventTabs .gold').getAttribute('data-do'),'events christmas')
      await tab.locator('.eventArt').evaluate(img=>img.decode())
      assert.equal(await tab.evaluate(()=>eventRows(p,'christmas').reduce((sum,row)=>sum+row[4].gems,0)),4000)
      assert(await tab.evaluate(()=>$('.eventArt').nextElementSibling.matches('.eventIntro')&&$('.body').scrollWidth<=$('.body').clientWidth+1))
      await tab.evaluate(()=>go('eventClaim xmas26Wins'))
      assert.equal(await tab.evaluate(()=>p.gems),0)
      await click('eventClaim xmas26Gift')
      await tab.evaluate(()=>{
        go('eventClaim xmas26Gift')
        countActivity(p,{wins:5,kills:25,ultimates:10})
        save()
      })
      await tab.reload()
      await click('events')
      assert.equal(await tab.locator('.eventArt').count(),1)
      assert.equal(await tab.locator('.eventRow.ready').count(),3)
      await click('eventClaim xmas26Wins')
      assert.equal(await tab.evaluate(()=>p.gems),700)
      await click('events login')
      assert.equal(await tab.locator('.eventArt').count(),0)
      await click('eventClaim day0')
      await tab.evaluate(()=>{go('eventClaim day0');go('eventClaim day1')})
      await tab.reload()
      assert.deepEqual(await tab.evaluate(()=>[p.events.days,p.gems,p.gear.length]),[1,900,0])
      await tab.evaluate(()=>{
        p.events.date='2000-01-01'
        save();save()
        if(p.events.days!==2)throw Error('Skipped day')
        for(let i=0;i<5;i++){p.events.date='2000-01-01';save()}
        go('events login')
        for(let i=1;i<7;i++)go('eventClaim day'+i)
        p.clear=20;save();go('events journey')
      })
      await click('eventClaim floor10')
      await tab.locator('.eventChoices button').first().click()
      await tab.evaluate(()=>{go('eventClaim floor3');go('summon')})
      await click('ticketPull')
      assert.deepEqual(await tab.evaluate(()=>[p.gems,p.events.tickets,p.gear.length,questLog(p).total.summons]),[1200,0,2,10])
      await tab.evaluate(()=>{
        p.parties[0]=ownedIds().slice(0,5).concat(null)
        go('challenge');go('fight')
        for(const h of game.allies)p.heroes[h.id].experience=progression.requiredExp(1)-1
        game.result='Victory';finish()
      })
      await tab.waitForSelector('.levelBurst')
      assert.equal(await tab.locator('.growthHero').count(),5)
      const fits=()=>tab.evaluate(()=>{
        const box=$('.levelBurst'),r=box.getBoundingClientRect()
        return box.scrollHeight<=box.clientHeight+1&&$('.body').scrollWidth<=$('.body').clientWidth+1&&
          [...box.querySelectorAll('.growthHero>span')].every(el=>{
            const b=el.getBoundingClientRect()
            return b.bottom<=r.bottom&&b.left>=r.left&&b.right<=r.right
          })
      })
      assert(await fits())
      assert(await tab.locator('.levelBurst').evaluate(el=>el.offsetHeight<130))
      await tab.locator('.levelBurst summary').click()
      assert(await fits())
      assert.equal(await tab.locator('.growthStats b:visible').count(),5)
      assert.match(await tab.innerText('.levelBurst'),/Naik level/)
      assert.deepEqual(await tab.evaluate(()=>{
        const balances=[],before=p.gems
        for(const floor of [59,60,61,69,70,70]){
          p.clear=floor
          go('events christmas')
          for(const [key] of eventRows(p,'christmas'))go('eventClaim '+key)
          balances.push(p.gems-before)
        }
        return balances
      }),[300,800,1300,1300,2800,2800])
      assert.deepEqual(errors,[])
      console.log('Events and growth passed',viewport)
      await tab.close()
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
