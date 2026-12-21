const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
    const read=fn=>page.evaluate(fn)
    const play=async cmds=>{
      for(const cmd of cmds.split('|'))await page.locator('[data-do="'+cmd+'"]:visible').last().click({timeout:3500})
    }
    await page.goto(pathToFileURL(path.resolve('index.html')).href+'?guest')
    await page.evaluate(()=>{p.seenUpdate=releaseNotes.id;tutorial.disable()})
    await play('inventory')
    for(const order of ['Name','Quantity','Rarity']){
      await page.selectOption('#bagOrder',order)
      const groups=await read(()=>{
        const types=new Map(bagEntries().map(it=>['stock '+it.key,it.type]))
        return Array.from(document.querySelectorAll('.bagTile'),el=>types.get(el.dataset.do))
          .filter((type,i,all)=>type!==all[i-1])
      })
      assert.deepEqual(groups,['Wallet','Materials','Consumables','Fragments'])
    }
    await play('bagTab Materials')
    await page.fill('#bagSearch','acorn')
    assert.equal(await page.locator('.bagTile').count(),1)
    await play('stock acorns|favorite acorns|amount acorns')
    await page.fill('#targetQty','4')
    await play('trackAmount acorns|close|plot 0|pin site:0:2|stock stone|supply 0')
    assert.equal(await read(()=>stage.dungeon),0)
    await play('close|quests|pin quest:0|close')
    assert.equal(await read(()=>p.targets.length),3)
    await page.reload()
    assert.equal(await page.locator('#cityGoals button').count(),3)
    await play('targets|trackedQuest 0|close|inventory|bagTab Favorites|stock acorns|browse 1')
    assert.equal(await read(()=>stage.floor),1)
    await play('close|overview|indicators|site 0')
    await read(()=>{p.clear=10;p.stone=999;p.gold=50000;p.tonic=3;p.energy=215;p.less=2;save();go('site 0')})
    await play('build 0|close')
    assert.equal(await read(()=>p.targets.includes('site:0:2')),false)
    await play('inventory|bagTab Consumables|stock tonic|drinkTonic')
    assert.equal(await read(()=>p.tonic),3)
    await play('confirmTonic|back|stock less|defaultDose less|close|tower|challenge')
    assert.deepEqual(await read(()=>[p.energy,p.tonic,chosenPotion]),[240,2,'less'])
    await play('potion off|close|home|overview|site 2|forge|pin forge:1:0:0:0:0|stock ore|back|craft')
    assert.equal(await read(()=>p.targets.some(t=>t.startsWith('forge:'))),false)
    await play('close')
    await read(()=>{p.energy=130;p.regen=Date.now();save();go('stock tonic')})
    await play('drinkTonic 2|confirmTonic 2|close')
    assert.deepEqual(await read(()=>[p.energy,p.tonic]),[240,0])
    await read(()=>{p.targets=[];save();go('hero '+p.avatar)})
    const hero=await read(()=>p.avatar)
    await play('pin train:'+hero+':active:2|pin ascend:'+hero+':1|close|targets|hero '+hero+'|train '+hero+' active')
    assert.deepEqual(await read(()=>p.targets),['ascend:'+hero+':1'])
    await play('close')
    await read(()=>{
      Object.assign(p,seed(true))
      p.city[0]=4;p.city[4]=4;p.targets=[]
      save();go('mine 0')
    })
    await play('autoMine 0')
    assert.equal(await read(()=>activeJobs().length),3)
    assert.equal(await read(()=>p.parties.flat().some(id=>p.heroes[id]?.mine)),false)
    const id=await read(()=>{
      const ids=ownedIds().filter(id=>p.heroes[id].mine)
      for(const id of ids.slice(0,2)){
        const job=p.heroes[id].mine
        job.start-=910000;job.end-=910000
      }
      updateCityTimers()
      return ids[0]
    })
    await play('collectMine')
    assert.deepEqual(await read(()=>[activeJobs().length,p.journal.total.shifts]),[1,2])
    await play('repeatMine '+id)
    assert.equal(await page.evaluate(id=>p.heroes[id].mine.end-p.heroes[id].mine.start,id),900000)
    await play('close|overview|mine|worker 0 0|close|formation|mine|recall 0|back')
    assert.equal(await read(()=>partyMining(p)),false)
    await play('close')
    for(const [width,height] of [[320,640],[390,844],[844,390],[1366,768]]){
      await page.setViewportSize({width,height})
      for(const cmd of ['inventory','overview','mine','targets']){
        assert.ok(await page.evaluate(cmd=>{
          go(cmd)
          const el=document.querySelector('.body')
          return el.scrollWidth<=el.clientWidth+1&&el.clientHeight>80
        },cmd),cmd+' '+width)
      }
    }
    assert.deepEqual(errors,[])
    console.log('Inventory, tracking, upgrade and mining flows passed')
  }finally{await browser.close()}
})()
