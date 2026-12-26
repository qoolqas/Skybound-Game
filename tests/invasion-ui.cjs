const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    for(const width of [1366,390]){
      const tab=await browser.newPage({viewport:{width,height:width===390?844:768},hasTouch:width===390,isMobile:width===390})
      tab.setDefaultTimeout(5500)
      const errors=[]
      tab.on('pageerror',e=>{errors.push(e.message);console.error(e)})
      const click=cmd=>tab.locator('[data-do="'+cmd+'"]:visible').last().click()
      const snap=async name=>{
        if(process.env.SNAPSHOTS)await tab.waitForTimeout(260)
        if(process.env.SNAPSHOTS)await tab.screenshot({path:path.join(process.env.SNAPSHOTS,name+width+'.jpg'),quality:88})
      }
      await tab.goto(pathToFileURL(path.resolve('index.html')).href+'?guest')
      await tab.waitForFunction(()=>typeof tutorial!=='undefined')
      await tab.evaluate(()=>{
        tutorial.disable()
        p.seenUpdate=releaseNotes.id
        go('close');go('tower')
      })
      assert.equal(await tab.locator('.invasion').isDisabled(),true)
      await tab.evaluate(()=>{
        p.clear=60
        p.city.fill(4)
        p.autoBattle=true
        save()
      })
      await click('invasion')
      assert.equal(await tab.locator('[data-do="fight"]').isDisabled(),true)
      await tab.evaluate(()=>{
        const teams=[['original-kael','arthur','original-lyra','elian','original-aria'],['brann','dain','fenna','lio','nera']]
        for(const [i,names] of teams.entries()){
          p.parties[i]=[...names.map(key=>grantHero(p,key).instanceId),null]
          for(const id of p.parties[i].slice(0,5)){
            Object.assign(p.heroes[id],{level:42,ascensionRank:5,skillLevels:{active:11,passive:11,ultimate:11}})
            for(let slot=0;slot<8;slot++){
              p.gear.push({slot,role:definitionOf(p,id).class,rarity:2,setId:'skyward',owner:null})
              equipItem(p,p.gear.length-1,id)
            }
          }
        }
        save();go('invasion')
      })
      await click('raidParty 1')
      await click('brief')
      await tab.waitForFunction(()=>document.querySelector('.raidTeam img')?.complete)
      await snap('brief')
      await tab.evaluate(()=>document.querySelectorAll('.raidBrief details').forEach(d=>d.open=true))
      if(width===390)await tab.setViewportSize({width:320,height:640})
      await tab.evaluate(async()=>{
        await Promise.all([...document.querySelectorAll('.raidLoot img')].map(img=>img.decode()))
        if($('.body').scrollWidth>$('.body').clientWidth+1)throw Error('Invasion detail overflow')
        if($('.raidBrief').innerText.includes('undefined'))throw Error('Missing set bonus')
        document.querySelectorAll('.raidBrief details').forEach(d=>d.open=false)
      })
      if(width===390)await tab.setViewportSize({width,height:844})
      else await tab.evaluate(()=>SpireLocale.set('en'))
      await click('fight')
      await tab.evaluate(async()=>{
        cancelAnimationFrame(frame)
        if(game.allies[0].id!==p.parties[1][0])throw Error('Expected Party 2')
        game.step(15.4)
        await Promise.all([...images.values()].map(im=>im.decode()))
        paint();updateCommands()
      })
      await snap('waves')
      await tab.evaluate(async()=>{
        game.step(121)
        if(game.result!=='Victory')throw Error('Defense failed')
        finish();finish()
        if(game.stage.boss)throw Error('Hunt started during intro')
      })
      assert.equal(await tab.locator('.dragonIntro').count(),1)
      assert.equal(await tab.evaluate(()=>eventRows(p,'christmas').find(r=>r[0]==='xmas26Dragon')[2]),0)
      await tab.waitForSelector('.dragonIntro.hunt')
      await snap('entrance')
      if(process.env.SNAPSHOTS){
        await tab.waitForTimeout(1050)
        await snap('breath')
      }
      await tab.waitForFunction(()=>game.stage.boss)
      assert.deepEqual(await tab.evaluate(()=>eventRows(p,'christmas').find(r=>r[0]==='xmas26Dragon').slice(2,5)),[1,1,{gems:500}])
      await tab.evaluate(async()=>{
        cancelAnimationFrame(frame)
        if(game.allies[0].id!==p.parties[0][0])throw Error('Expected Party 1')
        game.step(4)
        await Promise.all([...images.values()].map(im=>im.decode()))
        paint();updateCommands()
      })
      await snap('hunt')
      await tab.evaluate(()=>{
        const dragon=game.foes[0]
        while(!game.result&&!dragon.shatter)game.step(.05)
        if(!dragon.shatter)throw Error('Expected a marked hero')
        paint();updateCommands()
        const hud=$('.boss.incoming span')
        if(!hud?.textContent.includes('Shatter → '+dragon.shatter.target.name))throw Error('Missing Shatter warning')
      })
      await snap('shatter')
      if(width===390){
        for(const w of [320,375,390]){
          await tab.setViewportSize({width:w,height:844})
          await tab.evaluate(()=>{
            const rect=s=>document.querySelector(s).getBoundingClientRect()
            const boss=rect('.boss'),ranking=rect('#ranking'),title=rect('.objective'),timer=rect('.timepiece')
            if(Math.abs(boss.top-ranking.top)>1||boss.right>=ranking.left||
              boss.top-title.bottom>6||boss.top<=title.bottom||title.right>=timer.left||
              timer.right>=rect('[data-do="auto"]').left)throw Error('Portrait HUD overlap at '+innerWidth)
          })
        }
      }else{
        for(const [w,h] of [[568,320],[844,390],[960,640],[1366,768]]){
          await tab.setViewportSize({width:w,height:h})
          await tab.evaluate(()=>{
            const rect=s=>document.querySelector(s).getBoundingClientRect()
            const boss=rect('.boss'),timer=rect('.timepiece'),objective=rect('.objective')
            const auto=rect('[data-do="auto"]')
            if(Math.abs(boss.top-objective.top)>1||boss.left<objective.right||boss.right>rect('.battleTools').left)
              throw Error('Ice Dragon gauges overlap at '+innerWidth)
            if(innerWidth>=960 ? timer.left<boss.right||timer.right>auto.left||Math.abs(timer.top-auto.top)>1
              : timer.top<objective.bottom||timer.right>boss.left)throw Error('Timer overlap at '+innerWidth)
          })
        }
      }
      await tab.evaluate(()=>{
        while(!game.result&&game.foes[0].nextPulse-game.time>2)game.step(.1)
        paint();updateCommands()
      })
      await snap('warn')
      await tab.evaluate(()=>{
        game.step(2.2)
        paint();updateCommands()
      })
      await snap('freeze')
      await tab.evaluate(()=>{
        while(!game.result&&!game.foes[0].rage)game.step(.05)
        if(!game.foes[0].rage)throw Error('Missing rage phase')
        paint();updateCommands()
      })
      await snap('rage')
      await tab.evaluate(bonus=>{
        game.step(181)
        if(game.result!=='Victory')throw Error('Hunt failed')
        const random=Math.random
        Math.random=()=>bonus ? .02 : .6
        try{finish();finish()}finally{Math.random=random}
      },width===390)
      await tab.waitForSelector('.dragonVictory')
      if(process.env.SNAPSHOTS){
        await tab.waitForTimeout(1600)
        await snap('clear')
      }
      await tab.waitForSelector('.revealed .dropCard')
      assert.equal(await tab.locator('.dropCard').count(),width===390?3:2)
      assert.equal(await tab.evaluate(()=>p.gear.length-80),width===390?3:2)
      if(process.env.SNAPSHOTS)await tab.waitForTimeout(850)
      await snap('loot')
      if(width===390)await tab.locator('.dragonVictory button').click()
      await tab.waitForFunction(()=>page==='result')
      await snap('result')
      const best=await tab.evaluate(()=>p.dragonBestCs)
      assert.ok(best>600)
      assert.equal(await tab.locator('.dragonTimes .between strong').last().innerText(),await tab.evaluate(()=>dragonTime(p.dragonBestCs)))
      assert.match(await tab.locator('.dragonTimes').innerText(),width===390?/Rekor pribadi baru/:/New personal best/)
      assert.equal(await tab.evaluate(()=>p.gear.filter(g=>g.rarity===3&&g.slot<6).length),2)
      await click('next')
      assert.equal(await tab.locator('[data-do="fight"]').isDisabled(),true)
      await tab.reload()
      await tab.waitForFunction(()=>typeof tutorial!=='undefined')
      assert(await tab.evaluate(best=>p.dragonBestCs===best&&invasionStatus(p).wait>880&&p.preset===1&&p.gear.length>=82,best))
      await tab.evaluate(()=>{
        tutorial.disable()
        go('close');go('tower')
        p.invasion.until=Date.now()-1
        go('invasion')
        go('fight')
        go('pause');go('retreat')
        if(p.invasion.failures!==1)throw Error('Retreat did not consume one attempt')
        go('tower');go('invasion');go('fight')
        cancelAnimationFrame(frame)
        game.allies.forEach(h=>h.hp=0)
        game.check();finish()
      })
      await tab.waitForFunction(()=>page==='result')
      await click('next')
      assert.equal(await tab.locator('#raidClock').innerText(),'1 / 3')
      await click('fight')
      await tab.evaluate(()=>{
        cancelAnimationFrame(frame)
        if(game.waveIndex!==0||game.stage.boss)throw Error('Expected first defense wave')
        game.step(121)
        finish()
        document.querySelector('.dragonIntro button').click()
        if(game.time!==0||document.querySelector('.dragonIntro'))throw Error('Skip failed')
        cancelAnimationFrame(frame)
        if(!game.stage.boss)throw Error('Expected hunt')
        game.allies.forEach(h=>h.hp=0)
        game.check();finish()
      })
      await tab.waitForFunction(()=>page==='result')
      await click('next')
      assert.equal(await tab.locator('[data-do="fight"]').isDisabled(),true)
      assert(await tab.evaluate(()=>invasionStatus(p).wait>880))
      assert.deepEqual(errors,[])
      console.log('Invasion passed',width)
      await tab.close()
    }
  }finally{await browser.close()}
})()
