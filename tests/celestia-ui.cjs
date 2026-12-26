'use strict'
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const tab=await browser.newPage({viewport:{width:1320,height:840}})
 const errors=[]
 tab.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 tab.on('requestfailed',r=>{if(r.url().includes('assets/'))errors.push(r.url())})
 await tab.goto(pathToFileURL(path.resolve('index.html')).href+'?guest')
 const shot=async name=>{if(process.env.SNAPSHOTS)await tab.screenshot({path:path.join(process.env.SNAPSHOTS,'cel-'+name+'.jpg')})}
 await tab.evaluate(()=>{
   tutorial.disable()
   if(modal.open)modal.close()
   const team=['gideon','alsar','nerissa',null,'cassian','khunphaen']
   Object.assign(p,testingGuest('test',60,[team],team),{tutorial:p.tutorial})
   p.city.fill(4);p.sound=p.music=false
   p.tutorial.off=false
   go('challenge')
 })
 assert.equal(await tab.evaluate(()=>!skyStory.open&&stage.floor===61),true)
 await shot('61')
 await tab.evaluate(()=>{
   tutorial.completed(false,stage)
   if(p.tutorial.story)throw Error('Story on defeat')
   go('fight');cancelAnimationFrame(frame)
   game.result='Victory';showResult(true,settleBattle(game,true))
 })
 assert.deepEqual(await tab.locator('.storyMember b').allTextContents(),['Gideon','Lumi','Alsar'])
 assert.equal(await tab.locator('.storyChibi').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).animationName).join()),'storyTalk,none')
 await tab.locator('[data-vn="skip"]').click()
 await tab.evaluate(()=>{
   go('repeatFloor');cancelAnimationFrame(frame)
   game.result='Victory';showResult(true,settleBattle(game,true))
 })
 assert.equal(await tab.evaluate(()=>skyStory.open),false)
 await tab.emulateMedia({reducedMotion:'reduce'})
 await tab.evaluate(()=>{
   leaveBattle()
   p.tutorial.prologueAnswer=2
   for(let f=62;f<=70;f++){
     for(const h of Object.values(p.heroes))h.fatigue=0
     go('browse '+f)
     if(skyStory.open)throw Error('Story on preview '+f)
     go('fight');cancelAnimationFrame(frame)
     game.result='Victory';showResult(true,settleBattle(game,true))
     const names=game.allies.map(h=>h.name)
     const speakers=new Set()
     if(p.tutorial.story!==skyStory.sceneIndex(f))throw Error('Missing scene '+f)
     for(let i=0;skyStory.open&&i<10;i++){
       const name=$('.storyMember.lit b').textContent
       if(name!=='Lumi'&&!names.includes(name))throw Error('Wrong speaker '+name)
       speakers.add(name)
       if(f===65&&!i&&!$('.words').textContent.startsWith('Dulu kamu tanya'))throw Error('Lost prologue choice')
       $('.storyActions button').click()
     }
     if(skyStory.open||speakers.size!==3||!speakers.has('Lumi'))throw Error('Incomplete story '+f)
     leaveBattle()
   }
   // Check the shared line, a 3-star memory, and a solo party.
   for(const [team,expected] of [[['dain'],'Aku hafal'],[['dain','briska'],'Aku hafal'],[['pippa','briska'],'Bunyi sumbat']]){
     p.tutorial.celestiaCast[66]=skyStory.speakers(66,team)
     tutorial.command('replay',skyStory.sceneIndex(66))
     $('.storyActions button').click()
     if(!$('.words').textContent.startsWith(expected)||document.querySelectorAll('.storyChibi').length!==team.length)throw Error('Wrong echo '+team)
     $('[data-vn="skip"]').click()
   }
   tutorial.disable();p.clear=69;go('browse 70')
 })
 await tab.emulateMedia({reducedMotion:'no-preference'})
 await shot('70')
 for(const f of [61,62,63,64,65,66,67,68,69,70]){
   await tab.evaluate(f=>{
     if(game)leaveBattle()
     for(const h of Object.values(p.heroes))h.fatigue=0
     go('browse '+f);go('fight')
     cancelAnimationFrame(frame)
   },f)
   await tab.evaluate(()=>Promise.all(Array.from(images.values()).map(im=>im.decode())))
   const result=await tab.evaluate(f=>{
     const boss=game.foes[0]
     for(let i=0;i<85;i++){
       game.step(.1);updateCommands();paint()
       if(game.result)throw Error(f+' ended too early')
     }
     return [stage.floor,game.foes.map(m=>enemyFrame(m,game.time,'idle',0,false))]
   },f)
   assert.equal(result[0],f)
 }
 await tab.evaluate(()=>{
   const boss=game.foes[0]
   boss.hp=Math.ceil(boss.max*.51)
   game.damage(game.allies[0],boss,100000,{})
   game.step(.5);updateCommands();paint()
 })
 await shot('ward')
 await tab.setViewportSize({width:390,height:844})
 await tab.evaluate(()=>{paint();updateCommands()})
 await shot('phone')
 await tab.evaluate(()=>{
   const boss=game.foes[0]
   for(const h of game.allies){h.hp=h.max;h.avatarUntil=0;h.stormUntil=0;h.shield=200}
   boss.hp=Math.floor(boss.max*.29)
   game.step(7)
   updateCommands();paint()
 })
 await shot('judgment')
 await tab.evaluate(()=>{for(let i=0;i<64&&!game.result;i++){game.step(.1);updateCommands();paint()}})
 assert.equal(await tab.evaluate(()=>game.celestia.used),true)
 await tab.evaluate(()=>{
   leaveBattle()
   p.clear=64
   complete(p,stageFor(p,65),()=>1)
   go('browse 66')
 })
 await tab.locator('[data-do="eclipseGift 1"]').click()
 assert.deepEqual(await tab.evaluate(()=>[p.eclipseChoice,p.gear.at(-1).setId,p.gear.at(-1).role]),[false,'eclipse','Warrior'])
 const cores=await tab.evaluate(()=>p.eclipseCores??0)
 await tab.evaluate(()=>{
   p.clear=70
   go('browse 70')
   go('fight');cancelAnimationFrame(frame)
   game.foes[0].hp=0;game.check()
   const drop=settleBattle(game,true)
   showResult(true,drop)
 })
 assert.equal(await tab.evaluate(()=>p.eclipseCores),cores+1)
 assert.deepEqual(errors,[])
 console.log('Celestia UI passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
