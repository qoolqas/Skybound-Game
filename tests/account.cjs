const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage()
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
  assert.equal(await page.evaluate(()=>page),'updateNotes')
  await page.getByRole('button',{name:'Got it'}).click()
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
