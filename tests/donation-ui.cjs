const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const width of [390,1366]){
      const page=await browser.newPage({viewport:{width,height:844}})
      page.setDefaultTimeout(4500)
      await page.goto(pathToFileURL(path.resolve('index.html')).href)
      await page.click('#guest')
      await page.click('[data-vn="off"]')
      await page.evaluate(()=>{
        p.seenUpdate=releaseNotes.id
        Object.defineProperties(SpireAccount,{supportEnabled:{value:true},username:{value:'alpha'}})
        SpireAccount.support=async note=>{
          if(!note)return {recent:[{nickname:null,message:'<b>hello</b>'}],top:[{nickname:'Bob',total:20000}]}
          window.sent=note
        }
      })
      await page.click('[data-do=donate]')
      await page.click('[data-list=recent]')
      await page.getByText('<b>hello</b>',{exact:true}).waitFor()
      await page.click('[data-list=top]')
      assert.equal(await page.textContent('.supportWall li'),'BobRp20.000')
      await page.click('[data-list=form]')
      assert.equal(await page.inputValue('.donate [name=nickname]'),'alpha')
      assert.equal(await page.isVisible('.donate img'),false)
      if(width===390)await page.check('.donate [name=anonymous]')
      else await page.fill('.donate [name=nickname]','Beta')
      await page.fill('.donate textarea','hello')
      await page.click('.supportForm button')
      await page.waitForSelector('.donate img')
      const note=await page.evaluate(()=>window.sent)
      assert.deepEqual(note,{ticket:note.ticket,nickname:width===390?null:'Beta',message:'hello'})
      assert.ok(await page.locator('.donate').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
      await page.close()
    }
    console.log('Donation UI passed')
  }finally{await browser.close()}
})()
