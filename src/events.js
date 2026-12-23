'use strict'
const eventText=(en,id)=>SpireLocale.language==='id'?id:en
const eventIcon='<svg class="cup" viewBox="0 0 48 48" aria-hidden="true"><g stroke="#6c3927" stroke-width="1.6" stroke-linejoin="round"><rect x="5" y="8" width="38" height="35" rx="6" fill="#ffe4a5"/><path fill="#b83544" d="M5 18V13Q5 8 11 8H37Q43 8 43 13V18Z"/><path d="M15 5V12M33 5V12" stroke="#ffce62" stroke-linecap="round" stroke-width="5"/><path fill="#e59728" d="M24 20L27 26L34 27L29 32L30 39L24 36L18 39L19 32L14 27L21 26Z"/></g></svg>'
const loginPrizes=[{gems:200},'armor','random',{gold:5000,tomes:3},{gems:300},{tomes:5,shards:5},'ticket']
function recordLogin(p){
  const e=p.events??={days:0,claimed:[],tickets:0}
  if(e.days<loginPrizes.length&&(!e.date||e.date<p.date)){
    e.date=p.date
    e.days++
  }
  e.equipped=Math.max(e.equipped||0,p.gear.filter(g=>g.owner!=null).length)
}
function eventRows(p,tab){
  const e=p.events
  if(tab==='login')return loginPrizes.map((prize,i)=>['day'+i,eventText('Day ','Hari ')+(i+1),e.days,i+1,prize])
  const floor=(n,prize)=>['floor'+n,'Clear floor '+n,p.clear,n,prize,'challenge']
  return [
    floor(1,'gift'),
    ['pulls',eventText('Summon heroes','Summon hero'),questLog(p).total.summons||0,10,{gold:2000},'summon'],
    floor(3,'weapon'),floor(5,{gems:300}),
    ['gear',eventText('Equip items at once','Pasang perlengkapan sekaligus'),e.equipped,3,{tomes:5},'gear'],
    floor(10,'select'),floor(15,{gems:500}),floor(20,{shards:10})
  ]
}
function eventClaimed(p,[key,,,,prize]){
  return prize==='gift'?p.mail:p.events.claimed.includes(key)
}
function eventReady(p,tab){
  return eventRows(p,tab).some(row=>row[2]>=row[3]&&!eventClaimed(p,row))
}
function prizeLabel(prize){
  if(typeof prize==='object')return rich(prize)
  return {
    gift:eventText('Welcome gift in Mail','Hadiah selamat datang di Surat'),
    armor:eventText('Rare chest armor','Pelindung dada Rare'),
    weapon:eventText('Rare Archer weapon','Senjata Rare Pemanah'),
    random:eventText('Random 3★ hero','Hero 3★ acak'),
    select:eventText('Choose a 3★ hero','Pilih satu hero 3★'),
    ticket:eventText('×10 Summon ticket','Tiket 10× Summon')
  }[prize]
}
let eventTab='journey'
function showEvents(tab){
  page='events'
  eventTab=tab==='login'?'login':'journey'
  const login=eventTab==='login',rows=eventRows(p,eventTab)
  const done=rows.filter(row=>eventClaimed(p,row)).length
  const tabs=['journey','login'].map((key,i)=>btn(i?eventText('Daily login','Login harian'):eventText('Beginner Journey','Perjalanan Pemula'),'events '+key,
    (key===eventTab?'gold':'sub')+(eventReady(p,key)?' dot':''))).join('')
  panel('Event','<div class="eventTabs">'+tabs+'</div><section class="eventIntro">'+
    heading(login?eventText('Days played','Hari bermain'):eventText('Rewards claimed','Hadiah diambil'),(login?p.events.days:done)+' / '+rows.length)+
    bar(100*(login?p.events.days:done)/rows.length)+
    '<p>'+(login?eventText('Missed days never reset progress. Claim unlocked rewards anytime.','Absen sehari tidak mengulang progres. Hadiah yang terbuka bisa diambil kapan saja.'):
    eventText('Clear F10 to choose a 3★ hero. Duplicates give one fragment.','Tuntaskan F10 untuk memilih hero 3★. Hero duplikat memberi satu fragmen.'))+'</p></section>'+
    rows.map(row=>{
      const [key,title,value,target,prize,route]=row,claimed=eventClaimed(p,row),ready=value>=target
      const progress=!login&&target>1?' · '+Math.min(value,target)+'/'+target:''
      const control=claimed?'<small>✓ <span>Claimed</span></small>':ready?action('Claim',prize==='gift'?'mail':'eventClaim '+key):
        login?'<small>'+eventText('Locked','Terkunci')+'</small>':btn(eventText('Go','Buka'),route,'sub')
      return '<div class="eventRow '+(claimed?'taken':ready?'ready':'')+'"><div><b><span>'+title+'</span>'+progress+'</b><div>'+prizeLabel(prize)+'</div></div>'+control+'</div>'
    }).join(''))
}
function claimEvent(key,choice){
  if(page!=='events'&&page!=='eventChoice')return
  const row=eventRows(p,eventTab).find(r=>r[0]===key)
  if(!row||row[2]<row[3]||eventClaimed(p,row))return
  const prize=row[4]
  let message=eventText('Reward claimed','Hadiah diambil')
  if(prize==='select'||prize==='random'){
    const pool=poolFor(p,3)
    if(prize==='select'&&!choice){
      page='eventChoice'
      return panel(prizeLabel(prize),'<div class="eventChoices">'+pool.map(h=>btn(
        '<img src="'+h.assetReferences.card+'" alt=""><b>'+h.name+'</b><small>'+(heroByDefinition(p,h.id)?'+1 fragment':'New hero')+'</small>',
        'eventClaim '+key+' '+h.id,'sub')).join('')+'</div>','events journey')
    }
    const def=prize==='select'?pool.find(h=>h.id===choice):pool[Math.floor(Math.random()*pool.length)]
    if(!def||prize==='select'&&page!=='eventChoice')return
    const existing=heroByDefinition(p,def.id)
    if(existing)addFragments(p,existing)
    else grantHero(p,def.id).arrivedAt=Date.now()
    message=def.name+(existing?eventText(' +1 fragment',' +1 fragmen'):' ★★★')
  }else if(prize==='ticket')p.events.tickets++
  else if(prize==='armor'||prize==='weapon'){
    p.gear.push({role:prize==='armor'?'Tank':'Archer',slot:prize==='armor'?3:0,rarity:1,owner:null,fresh:true})
  }else if(typeof prize==='object')reward(p,prize)
  else return
  p.events.claimed.push(key)
  save()
  showEvents(eventTab)
  celebrate(message)
}
function welcomePrompt(){
  if(!p.clear||questLog(p).total.summons||p.mail&&p.gems<10*summonRules.price)return ''
  return '<div class="eventIntro">'+(p.mail?
    eventText('Your Diamonds cover 10 summons.','Diamond kamu cukup untuk 10× Summon.'):
    eventText('Your welcome gift includes 1,000 Diamonds for 10 summons.','Hadiah selamat datang berisi 1.000 Diamond untuk 10× Summon.'))+
    ' '+btn(p.mail?eventText('View Summon','Lihat Summon'):eventText('Open Mail','Buka Surat'),'welcomeRoute','gold')+'</div>'
}
