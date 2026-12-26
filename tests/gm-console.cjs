const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {createConsole}=require('../gm-panel/server.cjs')
const player={id:crypto.randomUUID(),username:'alpha',floor:3,gems:20,gold:100}
let photo=null,removed=[]
const history=[]
let donationStatus='pending'
let manual
const server=createConsole({
  url:'https://mock.supabase.co',key:'sb_secret_just_for_local_tests',actor:'test',token:'local-test',
  request:async(url,opts)=>{
    assert.equal(opts.headers.apikey,'sb_secret_just_for_local_tests')
    const {op,args}=JSON.parse(opts.body)
    if(op==='manualDonation'){
      assert.equal(url,'https://mock.supabase.co/rest/v1/rpc/gm_donations')
      manual=args
      return Response.json(true)
    }
    if(op==='donations'&&manual)return Response.json([{id:player.id,manual_ref:manual.reference,amount:manual.amount,submitted:manual.paid,status:'confirmed'}])
    if(op==='donations'||op==='reviewDonation'){
      assert.equal(url,'https://mock.supabase.co/rest/v1/rpc/gm_donations')
      if(op==='reviewDonation'){
        assert.equal(args.previous,donationStatus)
        assert.equal(args.amount,10000)
        donationStatus=args.status
        return Response.json(true)
      }
      return Response.json(args.status===donationStatus?[{id:player.id,nickname:null,message:'<b>hello</b>',submitted:new Date(),status:donationStatus}]:[])
    }
    assert.equal(url,'https://mock.supabase.co/rest/v1/rpc/'+(['hall','removePhoto'].includes(op)?'gm_hall':'gm_console'))
    if(op==='removePhoto'){removed.push(args.id);photo=null;return Response.json(true)}
    if(op==='hall'&&args.category==='photos'&&!photo)return Response.json([])
    if(op==='hall')return Response.json([{...player,photo,portrait:'dain',power_rank:1,power:100,pulls:50,dragon:7235,dragon_rank:1,
      party:[{slot:0,id:'dain',level:1,gear:[],power:100}]}])
    if(op==='send')history.unshift({...args,recipients:args.audience==='all'?null:args.ids,claims:0,starts_at:new Date(),expires_at:'2099-01-01'})
    return Response.json({dashboard:{accounts:1},players:[player],player:{...player,save:{heroes:{}}},send:{},history,logs:[]}[op])
  }
})
async function test(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const origin='http://127.0.0.1:'+server.address().port
  for(const url of ['/.env','/server.cjs'])assert.equal((await fetch(origin+url)).status,404)
  assert.equal((await fetch(origin+'/api',{method:'POST',headers:{origin}})).status,403)
  assert.equal((await fetch(origin+'/api',{method:'POST',headers:{origin:'https://elsewhere.test',authorization:'Bearer local-test'}})).status,403)
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const p=await browser.newPage()
    p.setDefaultTimeout(4500)
    const errors=[]
    p.on('pageerror',e=>errors.push(e))
    await p.goto(origin)
    await p.fill('#code','local-test')
    await p.click('#login button')
    await p.waitForSelector('.stat')
    await p.click('nav [data-do=donations]')
    await p.getByText('<b>hello</b>',{exact:true}).waitFor()
    p.once('dialog',d=>d.accept())
    await p.fill('td input','10000')
    await p.click('[data-do=confirmed]')
    await p.getByText('Belum ada data.').waitFor()
    assert.equal(donationStatus,'confirmed')
    await p.click('main summary')
    await p.fill('#manualDonation [name=paid]','2020-01-01T13:25')
    await p.fill('#manualDonation [name=amount]','10000')
    await p.fill('#manualDonation [name=reference]','test-123')
    p.once('dialog',d=>d.accept())
    await p.click('#manualDonation button')
    await p.getByText('Manual · test-123').waitFor()
    assert.equal(manual.amount,10000)
    assert.equal(manual.paid,new Date('2020-01-01T13:25').toISOString())
    await p.click('nav [data-do=hall]')
    await p.click('[data-do=rankTab][data-id=dragon]')
    await p.getByText('01:12.35',{exact:true}).waitFor()
    await p.click('[data-do=rankTab][data-id=pulls]')
    await p.click('td [data-do=hall]')
    await p.waitForSelector('[data-do=hideRank]')
    assert.match(await p.innerText('main'),/dain/)
    await p.waitForFunction(()=>document.querySelector('.portrait').naturalWidth>0)
    photo=require('node:fs').readFileSync('assets/heroes/dain/card.webp','base64')
    await p.click('[data-do=photos]')
    await p.click('.photos button')
    await p.waitForFunction(()=>document.querySelector('#photoDialog img')?.naturalWidth>0)
    p.once('dialog',d=>d.dismiss())
    await p.click('[data-do=deleteUpload]')
    assert.deepEqual(removed,[])
    p.once('dialog',d=>d.accept())
    await p.click('[data-do=deleteUpload]')
    await p.waitForSelector('main [role=status]')
    assert.deepEqual(removed,[player.id])
    assert.equal(await p.locator('.photos button').count(),0)
    await p.click('[data-do=players]')
    await p.click('[data-do=player]')
    await p.click('[data-do=reviewPhoto]')
    await p.waitForSelector('#photoDialog[open]')
    assert.equal(await p.locator('[data-do=deleteUpload]').count(),0)
    await p.click('[data-do=closePhoto]')
    await p.click('[data-do=direct]')
    async function compose(){
      await p.fill('[name=subject]','<script>test</script>')
      await p.fill('[name=body]','Hello')
      await p.fill('[name=gems]','150')
      await p.click('#compose button.gold')
      await p.waitForSelector('dialog[open]')
      assert.equal(await p.textContent('#preview h2'),'<script>test</script>')
    }
    await compose()
    await p.click('[data-do=confirm]')
    await p.waitForSelector('article')
    assert.deepEqual(history[0].ids,[player.id])
    assert.equal(history[0].rewards.gems,150)
    await p.click('nav [data-do=compose]')
    await p.selectOption('[name=audience]','all')
    await compose()
    await p.fill('#broadcast','BROADCAST')
    await p.click('[data-do=confirm]')
    await p.waitForSelector('article')
    assert.equal(history[0].confirm,'BROADCAST')
    assert.equal(history.length,2)
    assert.deepEqual(errors,[])
    console.log('Local auth, player detail, preview, direct and broadcast GM UI passed')
  }finally{await browser.close()}
}
test().finally(()=>server.close())
