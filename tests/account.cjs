const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage()
  await page.addInitScript(()=>localStorage.setItem('skybound-spire.language','en'))
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e);console.error(e)})
  await page.goto(pathToFileURL(path.resolve('index.html')).href)
  for(const [width,height] of [[1366,768],[390,844],[740,360]]){
    await page.setViewportSize({width,height})
    if(process.env.SNAPSHOTS)await page.screenshot({path:path.join(process.env.SNAPSHOTS,'welcome-'+width+'.jpg')})
    await page.click('#register')
    assert.equal(await page.locator('input[type=email]').count(),0)
    const name=page.locator('[autocomplete=username]')
    for(const invalid of ['ab','hero@example.org','bad name']){
      await name.fill(invalid)
      assert.equal(await name.evaluate(el=>el.checkValidity()),false)
    }
    await name.fill('Hero_123')
    await page.fill('input[type=password]','test-pass')
    await page.check('input[type=checkbox]')
    assert.equal(await page.getAttribute('[autocomplete=new-password]','type'),'text')
    await page.click('#back')
  }
  await page.click('#guest')
  await page.waitForFunction(()=>typeof tutorial!=='undefined')
  await page.evaluate(()=>{tutorial.disable();go('profile')})
  assert.equal(await page.textContent('#profileUsername'),await page.textContent('.who strong'))
  assert.equal(await page.locator('#name').count(),0)
  assert.match(await page.textContent('.playerIdentity'),/Heroes owned · 2 /)
  await page.click('[data-do=chooseAvatar]')
  assert.equal(await page.locator('.avatarChoices button').count(),2)
  await page.click('[data-do="avatar 7"]')
  assert.equal(await page.evaluate(()=>p.avatar),7)
  await page.evaluate(()=>go('avatar 999'))
  assert.equal(await page.evaluate(()=>p.avatar),7)
  await page.evaluate(()=>go('settings'))
  await page.click('[data-do=account]')
  await page.waitForSelector('#login')
  assert.deepEqual(errors,[])
  if(!process.env.SUPABASE_SDK)return console.log('Guest passed. Set SUPABASE_SDK for mock API checks.')
  let row=null,conflict=false,expired=false,authRequests=0
  await page.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({path:process.env.SUPABASE_SDK,headers:{'access-control-allow-origin':'*'}}))
  await page.route('https://spire.test/**',r=>{
    const file=new URL(r.request().url()).pathname.slice(1)
    if(file==='src/config.js')return r.fulfill({contentType:'application/javascript',body:'window.spireConfig={url:"https://mock.supabase.co",key:"sb_publishable_mock"}'})
    return r.fulfill({path:path.resolve(file)})
  })
  const user={id:'abc',email:'hero_123@skybound.invalid'}
  const mail=['one','two','three'].map(id=>({id,sender:'Team',subject:'<b>Bonus</b>',body:'Thanks!',
    expires_at:'2099-01-01',rewards:{gems:12}}))
  let photo=null,thumb=null
  await page.route('https://mock.supabase.co/**',r=>{
    const req=r.request(),url=new URL(req.url()),method=req.method()
    const send=json=>r.fulfill({json,headers:{'access-control-allow-origin':'*'}})
    if(url.pathname.endsWith('/user')){
      assert.equal(req.headers().authorization,'Bearer mock')
      if(expired)return r.fulfill({status:401,json:{message:'Session expired'}})
      return send({user})
    }
    if(url.pathname.endsWith('/signup')||url.pathname.endsWith('/token')){
      authRequests++
      assert.equal(req.postDataJSON().email,user.email)
      assert.equal(req.postDataJSON().password,'test-pass')
      return send({user,access_token:'mock',refresh_token:'mock',expires_in:3600,token_type:'bearer'})
    }
    if(url.pathname.endsWith('/logout'))return send({})
    if(url.pathname.endsWith('/spire_photo')){
      const {mode,avatar_data,thumb_data}=req.postDataJSON()
      if(mode==='upload'){photo=avatar_data;thumb=thumb_data}
      if(mode==='remove'){photo=null;thumb=null}
      return send({photo,blocked:false})
    }
    if(url.pathname.endsWith('/spire_ranking')){
      const {category,profile}=req.postDataJSON()
      const score={power:4100,floor:25,pulls:199}[category]
      if(profile)return send({username:profile,party:row.snapshot.hall,level:2,power:4100,floor:25,pulls:199,portrait:'dain',photo})
      return send({updated:new Date(),rows:Array.from({length:20},(_,i)=>({username:i?'hero_'+i:'hero_123',place:i+1,score,portrait:'dain',mine:i===0,photo:i?null:thumb}))})
    }
    if(url.pathname.endsWith('/spire_inbox'))return send(mail)
    if(url.pathname.endsWith('/spire_claim')){
      const {ids,expected,player}=req.postDataJSON()
      assert.equal(player,user.id)
      assert.equal(expected,row.revision)
      const taken=mail.filter(m=>ids.includes(m.id)&&!m.claimed)
      for(const m of taken)m.claimed=true
      const gems=taken.length*12
      row.snapshot.gems+=gems
      return send({revision:++row.revision,taken:taken.map(m=>m.id),rewards:{gems}})
    }
    assert.equal(url.pathname,'/rest/v1/player_saves')
    if(method==='GET')return send(row?[row]:[])
    if(method==='PATCH'){
      assert.equal(url.searchParams.get('revision'),'eq.'+row.revision)
      if(conflict)return r.fulfill({status:406,json:{code:'PGRST116',details:'The result contains 0 rows'}})
    }else assert.equal(method,'POST')
    row={...row,...req.postDataJSON()}
    return send({revision:row.revision})
  })
  await page.goto('https://spire.test/index.html')
  await page.click('#register')
  if(process.env.SNAPSHOTS)await page.screenshot({path:path.join(process.env.SNAPSHOTS,'register.jpg')})
  assert.ok(await page.locator('#back').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
  await page.fill('[autocomplete=username]','Hero_123')
  await page.fill('input[type=password]','test-pass')
  await page.click('#credentials .sun')
  await page.waitForFunction(()=>typeof tutorial!=='undefined')
  async function login(){
    await page.fill('[autocomplete=username]','HERO_123')
    await page.locator('input[type=password]').first().fill('test-pass')
    await page.click('#credentials .sun')
    await page.waitForFunction(()=>typeof tutorial!=='undefined')
  }
  await page.evaluate(()=>{tutorial.disable();go('profile')})
  assert.equal(await page.textContent('#profileUsername'),'hero_123')
  assert.equal(await page.textContent('.who strong'),'hero_123')
  const beforeMail=await page.evaluate(()=>{go('mail');return p.gems})
  await page.setViewportSize({width:320,height:640})
  await page.waitForSelector('[data-do="claimMail one"]')
  assert.ok(await page.locator('.mailbox .body').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await page.click('[data-do="claimMail one"]')
  await page.waitForFunction(()=>!claimingMail&&!loadingMail)
  assert.equal(await page.evaluate(()=>p.gems),beforeMail+12)
  assert.match(await page.innerText('#modal'),/<b>Bonus<\/b>/)
  await page.click('[data-do="claimMail all"]')
  await page.waitForFunction(()=>!claimingMail&&!loadingMail&&SpireAccount.status().includes('up to date'))
  assert.equal(row.snapshot.gems,beforeMail+36+1000)
  assert.ok(row.snapshot.mail)
  assert.deepEqual(row.snapshot.hall.map(h=>h.id),['dain','fenna'])
  await page.evaluate(()=>{p.preset=1;save();go('chooseAvatar')})
  await page.setInputFiles('#photoFile','assets/heroes/dain/card.webp')
  await page.click('[data-do="photoSave"]')
  await page.waitForSelector('.changePortrait .photoFace')
  for(const [encoded,edge,limit] of [[photo,256,40960],[thumb,64,5120]]){
    const bytes=Buffer.from(encoded,'base64')
    assert.ok(bytes.length<=limit)
    assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ')
    assert.equal(bytes.readUInt16LE(26),edge)
  }
  await page.evaluate(()=>go('hall power'))
  await page.waitForSelector('.hallRows .medal1')
  assert.equal(await page.locator('.hallRows button').count(),20)
  assert.ok(await page.locator('dialog .body').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
  await page.click('.hallRows .medal1')
  await page.click('.hallHero:first-of-type summary')
  assert.match(await page.innerText('.hallHero:first-of-type'),/Skills[\s\S]*Equipment/)
  await page.click('.prev')
  await page.click('[data-do="hall floor"]')
  await page.waitForSelector('.hallRows .medal2')
  assert.match(await page.innerText('.hallRows .medal2'),/F25/)
  await page.click('[data-do="hall pulls"]')
  await page.waitForSelector('.hallRows .medal3')
  assert.match(await page.innerText('.hallRows .medal3'),/199/)
  await page.evaluate(()=>{p.preset=0;go('chooseAvatar')})
  await page.click('[data-do="photoRemove"]')
  await page.waitForSelector('.changePortrait .face')
  assert.equal(photo,null)
  await page.setViewportSize({width:1366,height:768})
  async function refreshAccount(){
    const before=authRequests
    await page.waitForFunction(()=>SpireAccount.status().includes('up to date'))
    await page.reload()
    await page.waitForFunction(()=>typeof tutorial!=='undefined')
    assert.equal(authRequests,before)
    assert.equal(await page.textContent('.who strong'),'hero_123')
    assert.equal(await page.evaluate(()=>p.avatar),7)
  }
  await page.evaluate(()=>{go('avatar 7');go('settings')})
  assert.equal(await page.textContent('.who strong'),'hero_123')
  await refreshAccount()
  assert.equal(await page.evaluate(()=>p.gems),beforeMail+1036)
  assert.equal(await page.evaluate(()=>p.seenUpdate===releaseNotes.id&&page!=='updateNotes'),true)
  await page.evaluate(()=>go('settings'))
  await page.click('[data-do=account]')
  await page.waitForSelector('#login')
  await page.reload()
  await page.waitForSelector('#login')
  assert.equal(row.snapshot.avatar,7)
  await page.click('#login')
  await login()
  assert.equal(await page.evaluate(()=>p.seenUpdate===releaseNotes.id&&page!=='updateNotes'),true)
  await refreshAccount()
  await page.waitForFunction(()=>SpireAccount.status().includes('up to date'))
  expired=true
  await page.reload()
  await page.waitForSelector('#login')
  assert.match(await page.textContent('#accountNotice'),/expired/)
  expired=false
  await page.click('#login')
  await login()
  assert.equal(await page.evaluate(()=>p.avatar),7)
  assert.equal(await page.textContent('.who strong'),'hero_123')
  await page.waitForFunction(()=>SpireAccount.status().includes('up to date'))
  conflict=true
  await page.evaluate(()=>{p.avatar=6;save()})
  await page.waitForFunction(()=>SpireAccount.status().includes('conflict'))
  assert.equal(row.snapshot.avatar,7)
  assert.deepEqual(errors,[])
  console.log('Guest, registration, login, refresh, logout, expired session, cloud restore and conflict passed')
 }finally{await browser.close()}
})()
