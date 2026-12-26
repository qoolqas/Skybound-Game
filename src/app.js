
'use strict'
const $=s=>document.querySelector(s)
const modal=$('#modal')
let player,saveReady=true
try{player=saveStore.read()}catch{player=seed();saveReady=false}
const p=player
let mailRows=[],loadingMail=false,claimingMail=false,mailError=false
const playerName=()=>SpireAccount.username??p.name
let toastTimer
function toast(message){
  if(!$('#toast'))return
  $('#toast').textContent=message
  if($('#toast').showPopover)$('#toast').showPopover()
  $('#toast').classList.add('visible')
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>{ $('#toast').classList.remove('visible');$('#toast').hidePopover?.() },2400)
}
function save(){
  if(claimingMail)return
  refresh(p)
  recordLogin(p)
  updateBag()
  const book=questBook(p)
  updateTargets(book)
  try{
    if(!saveReady)throw Error()
    if(!saveStore.write(p))toast('New save in another tab · Reload to resume saving')
  }
  catch{toast('Local save unavailable · Playing in memory')}
  hud(book)
  if(!$('#town').hidden)updateMap(book)
  window.spireAssets?.home(p)
}
const fmt=n=>n.toLocaleString('en-US')
const icon=id=>'<img alt="" src="assets/i'+id+'.webp">'
const btn=(label,action,cls='',disabled=false)=>`<button class="${cls}" data-do="${action}" ${disabled?'disabled':''}>${label}</button>`
const action=(label,doIt,disabled=false)=>btn(label,doIt,'gold',disabled)
const rich=loot=>Object.entries(loot).map(([k,v])=>`<span class="loot" title="${keys[k]}">${resourceIcon(k)}${fmt(v)} ${v===1&&keys[k].endsWith('s')?keys[k].slice(0,-1):keys[k]}</span>`).join('')
const bar=n=>`<i class="meter"><b style="width:${Math.min(100,n)}%"></b></i>`
function hud(book=questBook(p)){
  const menu=([name,image,target,dot])=>btn(image+name,target,'menu'+(dot?' dot':''))
  $('#hud').innerHTML=btn(profileFace()+`<div class="who"><strong></strong><span><small>Lv. ${rank(p)}</small>${bar(p.xp%100)}</span></div>`,'profile','profile')+
   '<div class="wallet">'+['energy','gold','gems'].map(k=>btn(icon(icons[k])+fmt(p[k])+(k==='energy'?'/'+staminaCap:'')+'<i>+</i>','resource '+k,'resource')).join('')+
   `<div class="hudActions"><button class="round donateIcon" aria-label="Donate" data-do="donate"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21C10 19 2 13 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-8 11-10 13"/></svg></button>
    <button class="round" aria-label="Settings" data-do="settings"><svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M10 1h4l.7 3 2 .9 2.7-1.5 2.8 3-1.7 2.5.6 1.7 2.9 1v3.3l-3 1-1 1.7 1.2 2.5-3 2.3-2.5-1.7-1.6.6-.8 2.6H9.5l-.8-3-1.8-.8-2.6 1.2-2.5-2.8 1.6-2.5-.6-1.7-2.7-1V10l3-1 .8-1.7L2.7 5l2.8-2.5L8 4l1.5-.6ZM12 7.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10"/></svg></button></div></div>`
  $('.who strong').textContent=playerName()
  $('#floor').textContent='Floor '+nextFloor(p)
  updateInvasionClock()
  $('#quick').innerHTML=[['Quests',icon(5),'quests',book.some(canClaimQuest)],['Summon','<img src="assets/summon-star.svg" alt="">','summon'],['Mail',icon(7),'mail',!p.mail||mailRows.some(m=>!m.claimed)]].map(menu).join('')
  $('#quick').insertAdjacentHTML('beforeend',btn(trophyIcon+'Ranks','hall power','menu hallMenu'))
  $('#quick').insertAdjacentHTML('beforeend',menu(['Event',eventIcon,'events',eventReady(p,'journey')||eventReady(p,'login')||eventReady(p,'christmas')]))
  $('#dock').innerHTML=[['Heroes',icon(0),'heroes'],['Formation',icon(1),'formation'],['Inventory',icon(2),'inventory'],['Gear','<img class="dockHelm" src="assets/loot/skyward/12.webp" alt="">','gear']].map(menu).join('')
}
$('.motes').innerHTML=Array.from({length:30},()=>`<i style="left:${Math.random()*100}%;top:${Math.random()*100+15}%;animation-delay:-${Math.random()*9}s"></i>`).join('')
let page='',back='',stage,selected=null,gearSlot=0,quality=0,tier=1
function panel(title,html,prev='',wide=false){
  back=prev
  modal.className=wide?'wide':''
  modal.innerHTML=`<div class="heading">${prev?btn('‹','back','x prev'):''}<h2>${title}</h2>${btn('×','close','x')}</div><div class="body">${html}</div>`
  if(!modal.open)modal.showModal()
  $('.x:last-child').focus({preventScroll:true})
}
function localSupportPreview(){
  return !SpireAccount.supportEnabled&&(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname))
}
function setupSupport(){
  const preview=localSupportPreview()
  const id=SpireLocale.language==='id'
  const host=$('.supportForm'),qr=$('.supportQR'),wall=$('.supportWall')
  if(!SpireAccount.supportEnabled&&!preview){
    $('.supportTabs').hidden=true
    return
  }
  qr.hidden=true
  host.setAttribute('translate','no')
  host.innerHTML=`<form>
    <label>${id?'Nama':'Name'}<input type="text" name="nickname" required maxlength="32" autocomplete="off"></label>
    <label><input type="checkbox" name="anonymous">${id?'Donasi anonim':'Donate anonymously'}</label>
    <label>${id?'Pesan (opsional)':'Message (optional)'}<textarea rows="3" name="message" maxlength="240"></textarea></label>
    <small>${id?'Setelah konfirmasi, nama, pesan, dan nominal akan tampil di daftar pendukung. Pilih anonim untuk menyembunyikan nama.':'After confirmation, your name, message and amount will be public. Choose anonymous to hide your name.'}</small>
    <small role="alert" hidden></small>
    <small>${id?'Tentukan nominal di aplikasi pembayaran setelah memindai QRIS.':'Choose the amount in your payment app after scanning the QRIS code.'}</small>
    <button type="submit" class="gold">${id?'Lanjut ke QRIS':'Continue to QRIS'} →</button>
  </form>`
  const form=host.querySelector('form'),error=host.querySelector('[role=alert]')
  const {nickname,anonymous,message}=form.elements
  let name=SpireAccount.username||(preview?p.name:''),ticket
  if(preview){
    form.querySelector('small').textContent=id?'Pratinjau lokal. Nama dan pesan tidak disimpan. QRIS tetap aktif.':'Local preview. Your name and message are not saved. The QRIS code is live.'
  }
  nickname.value=name
  nickname.oninput=()=>nickname.setCustomValidity('')
  anonymous.onchange=()=>{
    if(anonymous.checked)name=nickname.value
    nickname.disabled=anonymous.checked
    nickname.value=anonymous.checked?'':name
    nickname.setCustomValidity('')
  }
  form.onsubmit=async e=>{
    e.preventDefault()
    if(!anonymous.checked&&!nickname.value.trim()){
      nickname.setCustomValidity(id?'Isi nama atau pilih anonim.':'Enter a name or choose anonymous.')
      return nickname.reportValidity()
    }
    if(form.inert)return
    form.inert=true
    error.hidden=true
    try{
      if(!preview){
        ticket??=crypto.randomUUID()
        await SpireAccount.support({ticket,nickname:anonymous.checked?null:nickname.value.trim(),message:message.value.trim()})
      }
      host.hidden=true
      qr.hidden=false
      if(qr.isConnected)qr.scrollIntoView({block:'start'})
    }catch{
      error.textContent=id?'Belum bisa menyimpan. Coba lagi.':'Could not save. Please retry.'
      error.hidden=false
      form.inert=false
    }
  }
  showSupporters(wall,preview,id)
}
function showSupporters(wall,preview,id){
  const buttons=$('.supportTabs').querySelectorAll('button'),entry=$('.supportEntry')
  const size=10
  let request=0
  async function render(key,batch=0){
    const current=++request
    for(const button of buttons){
      const active=button.dataset.list===key
      button.classList.toggle('active',active)
      button.setAttribute('aria-pressed',String(active))
    }
    entry.hidden=key!=='form'
    wall.hidden=!entry.hidden
    if(wall.hidden)return
    const top=key==='top'
    wall.textContent=id?'Memuat…':'Loading…'
    try{
      const data=preview?previewSupporters():await SpireAccount.support(null,batch)
      if(current!==request)return
      const items=preview?data[key].slice(batch*size):data[key]
      wall.innerHTML=`<small></small><ol start="${batch*size+1}"></ol><div class="supportPages"></div>`
      wall.querySelector('small').textContent=(preview?(id?'Data contoh · ':'Sample data · '):'')+(top?
        (id?'Total donasi terkonfirmasi per nama':'Confirmed total by name'):
        (id?'Donasi terbaru yang sudah dikonfirmasi':'Recent confirmed donations'))
      const list=wall.querySelector('ol')
      if(!items.length)list.textContent=id?'Belum ada pendukung untuk ditampilkan.':'No supporters to show yet.'
      for(const item of items.slice(0,size)){
        const row=document.createElement('li'),name=document.createElement('span'),amount=document.createElement('b')
        name.textContent=item.nickname??'Anonymous'
        const value=top?item.total:item.amount
        amount.textContent=value==null?'—':'Rp'+value.toLocaleString('id-ID')
        name.append(amount)
        row.append(name)
        if(item.message){
          const note=document.createElement('small')
          note.textContent=item.message
          row.append(note)
        }
        list.append(row)
      }
      const pages=wall.querySelector('.supportPages')
      if(batch||items.length>size){
        pages.innerHTML=`<button class="sub" ${batch?'':'disabled'}>${id?'Kembali':'Previous'}</button>
          ${batch+1}<button class="sub" ${items.length>size?'':'disabled'}>${id?'Berikutnya':'Next'}</button>`
        pages.firstElementChild.onclick=()=>render(key,batch-1)
        pages.lastElementChild.onclick=()=>render(key,batch+1)
      }
    }catch{if(current===request)wall.textContent=id?'Daftar pendukung belum tersedia.':'Supporters unavailable.'}
  }
  for(const button of buttons)button.onclick=()=>render(button.dataset.list)
}
function previewSupporters(){
  const recent=['Luna',null,'Arka','Nova','Rin','Aster','Kai','Gale','Iris','Elio','Mira','Sol','Arka']
    .map((nickname,i)=>({nickname,amount:[10000,25000,50000,15000,5000][i%5]}))
  recent[0].message=SpireLocale.language==='id'?'Semangat bikin hero baru!':'Keep the new heroes coming!'
  recent[1].message='♥'
  const totals=new Map()
  for(const {nickname,amount} of recent)if(nickname)totals.set(nickname,(totals.get(nickname)||0)+amount)
  return {recent,top:Array.from(totals,([nickname,total])=>({nickname,total})).sort((a,b)=>b.total-a.total)}
}
function dismiss(){
  if(claimingMail)return
  if(page==='summoning')return revealPull()
  if(page==='pause')return resumeBattle()
  if(page==='result')return leaveBattle()
  page='';chosenPotion=undefined;modal.close()
}
const list=(a,b)=>`<div class="entry"><div>${a}</div>${b}</div>`
const heading=(label,value='')=>`<div class="between"><h3>${label}</h3><span>${value}</span></div>`
function fatigueText(h){
  if(h.mine)return 'Mining · '+shiftTime(h.mine)
  const seconds=Math.max(0,Math.ceil((h.restUntil-Date.now())/1000))
  return 'Fatigue '+(seconds?h.fatigue:0)+'/100'+(seconds?' · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'')
}
function fatigueBadge(id){
  const h=p.heroes[id]
  return '<small class="restClock'+(h.fatigue>=100?' exhausted':'')+'" data-rest="'+id+'">'+fatigueText(h)+'</small>'
}
function fatigueInfo(){
  return `<button type="button" class="fatigueInfo" popovertarget="fatigueHelp" aria-label="About Tower fatigue"><span>i</span> Fatigue</button>
    <section id="fatigueHelp" popover>
      <div class="between"><h3>Tower fatigue</h3><button class="sub" popovertarget="fatigueHelp" popovertargetaction="hide" aria-label="Close fatigue help">×</button></div>
      <p>All heroes in the party gain fatigue together, even if one is knocked out.</p>
      <div class="between">Each Tower attempt <b>+${towerFatigueCost}</b></div>
      <p>At 100/100, swap out tired heroes or let them rest. Fatigue resets to zero 3 minutes after each hero’s last Tower attempt. Daily battles never add fatigue or interrupt rest.</p>
    </section>`
}
function formationRoster(slots){
  return ownedIds().sort(heroOrder).filter(id=>formationFilter<0||heroFor(id).class===roles[formationFilter]).map(id=>{
    const pos=slots.indexOf(id),owner=p.parties.findIndex(team=>team.includes(id))
    const locked=owner>=0&&owner!==p.preset
    const tag=locked?'🔒 Party '+(owner+1):pos<0?'':frontSlot(pos)?'Front':'Back'
    return `<div class="recruit${locked?' reserved':''}">${card(id,'assign '+id,id===slots[selected]?'chosen':'')}
      ${tag?'<strong>'+tag+'</strong>':''}${fatigueBadge(id)}</div>`
  }).join('')
}
function finishPlacement(){
  save()
  soundscape.cue('deploy')
  go('edit')
}
function placeHero(dest,id){
  const team=party(p),owner=p.parties.findIndex(t=>t.includes(id))
  if(team[dest]===id)return go('edit')
  if(p.heroes[id].mine)return toast('Recall this hero from the mine first')
  if(team[dest]===null&&!team.includes(id)&&team.filter(k=>k!==null).length>=5)
    return toast('Party full · Select a hero to replace')
  const transfer=owner>=0&&owner!==p.preset
  if(transfer&&!confirm(SpireLocale.text('Move '+copyName(id)+' from Party '+(owner+1)+' to Party '+(p.preset+1)+'?')))return
  if(switchSlot(p,dest,id,transfer))finishPlacement()
}
function formationUnit(h,level){
  const {motion}=h.assetReferences.battle
  return `<i style="background-image:url(${motion});background-size:600% 200%;background-position:0 100%"></i>
    <span>${h.name} <small>Lv. ${level}</small></span>`
}
let formationFilter=-1,smithBack='',beforeAuto=null,formationScroll=0
function toggleAutoFormation(){
  const current=party(p)
  const next=beforeAuto??autoFormation(p,!!stage?.invasion||stage?.dungeon>=0)
  if(!next)return toast('No available heroes · Check other parties, mining and fatigue')
  if(next.every((id,i)=>id===current[i]))return toast('Recommended formation already active')
  beforeAuto=beforeAuto?null:current
  p.parties[p.preset]=next
  selected=null
  save()
  soundscape.cue('deploy')
  formation()
}
function formation(resetScroll=false){
  const top=resetScroll?0:$('.rosterScroll')?.scrollTop||0
  const slots=party(p),count=slots.filter(id=>id!==null).length
  const active=activeBonds(p)
  const focus=selected??slots.findIndex(id=>id!==null),id=slots[focus]
  const field=heroPositions.map(([col,row],k)=>{
    const hero=slots[k],empty=hero==null
    return `<button class="deploy${empty?' vacant':''}${focus===k?' chosen':''}" data-do="slot ${k}"
      aria-label="${col?'Front':'Back'} ${['top','middle','bottom'][row]} · ${empty?'Empty':copyName(hero)}"
      style="grid-area:${row+2}/${col+1};--phase:-${k*.43}s">${empty?'<b>+</b>':formationUnit(heroFor(hero),p.heroes[hero].level)}</button>`
  }).join('')
  panel('Formation',`<section class="activeParty"><div class="between presetBar"><div class="row">${[0,1,2].map(i=>btn('Party '+(i+1),'preset '+i,'sub '+(p.preset===i?'active':''))).join('')}</div><b>${count}/5　Power ${fmt(power(p))}</b></div>
  <div class="deployment">
    <div class="lines battlefield"><h3>Backline</h3><h3>Frontline</h3>${field}</div>
    <aside class="unitInfo">${id==null?(count===5?'<b>Party full</b><small>Tap a deployed hero to move here</small>':'<b>Empty position</b><small>Select a hero below</small>'):
      `<img src="${art(id)}" alt="" style="object-position:${heroFor(id).visualReferences.focus}">
      <div><h3>${copyName(id)}</h3><small>Lv. ${p.heroes[id].level} · ${heroFor(id).class} · ${frontSlot(focus)?'Frontline':'Backline'}</small>${fatigueBadge(id)}</div>
      <div class="unitActions">${btn('Equipment','equip '+id,'sub')}${btn('Remove','remove '+focus,'sub')}</div>`}</aside>
  </div>
  <div class="bondStrip">${btn('Synergies ⓘ','bonds','link')}<div>${active.map(b=>btn('✦ '+b.name,'bond '+b.key,'bond')).join('')||'<small>Pair heroes to activate bonuses</small>'}</div></div>
  <small id="bondHint" hidden></small>
  <div class="between formationHelp">${fatigueInfo()}
    <p>${selected===null?'Drag a hero or tap a position to assign.':'Select a hero or another position.'}</p>
    <div class="cluster">${partyMining(p)?btn('Recall<span> miners</span>','mine','sub'):''}
    ${btn(beforeAuto?'↶ Undo':'✦ Auto<span> Formation</span>','autoFormation','sub autoFormation')}
    ${action(stage?'Continue':'Done',stage?'brief':'close',!!stage&&!count)}</div>
  </div></section>
  <section class="rosterScroll" aria-label="Filter and choose heroes">
    ${rolePicker('formationFilter',formationFilter,true)}
    <div class="collection formationCards">${formationRoster(slots)||'<small>No heroes of this class yet.</small>'}</div>
  </section>`,stage?'brief':'',true)
  modal.classList.add('formationView')
  $('.rosterScroll').scrollTop=top
}
function eclipseReward(){
  if(!p.eclipseChoice)return ''
  return '<section><h3>F65 · Eclipse</h3><p>Choose one Main Hand. Your choice stays available in the Tower until claimed.</p><div class="cluster">'+
    roles.map((role,i)=>btn(gearImage({slot:0,role,rarity:2,setId:'eclipse'})+role,'eclipseGift '+i,'sub')).join('')+'</div></section>'
}
function towerMap(){
  panel('Tower · '+p.clear+' / '+lastFloor,eclipseReward()+chapters.map((theme,c)=>
    `<section class="chapter" style="--scene:url(${theme.art})">
      ${heading(theme.name,resourceIcon(theme.material)+' '+keys[theme.material])}
      <div class="floorGrid">${floors.slice(c*10,c*10+10).map(([name,type,ids],i)=>{
        const n=c*10+i+1
        const peak=ids.map(id=>monsterGrades[monsters[id].grade]).reduce((a,b)=>a.rank>b.rank?a:b)
        const number=peak.rank?`<b style="color:${peak.color}">${'◆'.repeat(peak.rank)} ${n}</b>`:`<b>${n}</b>`
        return btn(number+'<small>'+type+'</small>','browse '+n,n===stage?.floor?'active':n<=p.clear?'cleared':'',n>nextFloor(p))
      }).join('')}</div></section>`).join('')+
    gradeLegend()+
    '<p>Choose an unlocked floor to preview rewards. Farm every fifth floor for Diamonds and shards. Every tenth floor grants a rare crafting material, even on replays.</p>','brief',true)
}
function gradeLegend(){
  return '<small class="gradeList">'+Object.values(monsterGrades).map(g=>
    `<span style="color:${g.color}">${'◆'.repeat(g.rank)} ${g.label} · HP ×${g.hp} · ATK ×${g.atk} · DEF +${g.def}</span>`).join('')+'</small>'
}
function encounterStats(s){
  const growth=s.celestia?null:s.dungeon<0?towerGrowth(s.floor):dailyGrowth(s)
  const rows=[...new Set([...s.ids,...(s.reinforcements||[])])].map(id=>{
    const m=s.dungeon>=0?dailyMonster(id,s):monsters[id],stats=monsterStats(m,s)
    return `<tr><th style="color:${monsterGrades[m.grade].color}">${m.name}</th><td>${fmt(stats.hp)}</td><td>${fmt(stats.atk)}</td><td>${stats.def}</td></tr>`
  }).join('')
  return `<details class="enemyStats"><summary>Enemy stats</summary>
    <table><thead><tr><th>Enemy</th><th>HP</th><th>ATK</th><th>DEF</th></tr></thead><tbody>${rows}</tbody></table>
    ${growth?`<small>${s.dungeon>=0?'Tier '+s.tier+' · F'+s.floor+' curve':s.boss?'Boss':'Floor '+s.floor} before grade · HP ×${growth.hp.toFixed(2)} · ATK ×${growth.atk.toFixed(2)} · DEF +${growth.def}</small>${gradeLegend()}`:''}</details>`
}
function enemyRoster(stage){
  const {ids}=stage
  if(stage.dungeon<0&&stage.floor>10){
    const cells=Array(9).fill('<span>–</span>')
    enemyFormation(stage,ids).forEach(({cell},i)=>{
      const m=monsters[ids[i]],grade=monsterGrades[m.grade]
      cells[cell]='<span style="color:'+grade.color+'"><small>'+grade.label+'</small>'+m.name+'</span>'
    })
    if(stage.celestia){
      const pair=stage.celestia.grace
      if(pair)pair.forEach((index,k)=>{
        const cell=stage.celestia.cells[index]
        cells[cell]=cells[cell].replace('</small>',(k?' ◯':' <img width="15" height="15" src="assets/loot/eclipse/19.webp" alt="Fallen Grace">')+'</small>')
      })
      if(stage.boss){
        for(const cell of [1,3,4])cells[cell]=''
        cells[0]='<span style="grid-area:2/1/4/3;color:#ffdf95;border-color:#ffbf56"><small>Boss · 2 × 2</small>Azrael</span>'
      }
    }
    if(stage.floor===60)cells[7]='<span><small>Summon</small>Hollow Knight</span>'
    return '<div class="foeGrid"><b>Front</b><b>Middle</b><b>Back</b>'+cells.join('')+'</div>'
  }
  return '<small class="gradeList">'+ids.map(id=>{
    const m=stage.dungeon>=0?dailyMonster(id,stage):monsters[id],g=monsterGrades[m.grade]
    return `<span style="color:${g.color}"><b>${'◆'.repeat(g.rank)} ${g.label}</b> ${m.name}</span>`
  }).join('')+'</small>'
}
function lootRanges(ranges){
  return Object.entries(ranges).map(([key,[lo,hi]])=>
    `<span class="loot">${resourceIcon(key)}${fmt(lo)}–${fmt(hi)} ${keys[key]}</span>`).join('')
}
function dailyPanel(){
  const cap=dailyTier(p)
  const exp=progression.victoryExp({dungeon:0,tier},p)
  panel('Daily Dungeons',`
    ${heading(btn('‹','tier '+(tier-1),'sub',tier===1)+' Tier '+tier+' '+btn('›','tier '+(tier+1),'sub',tier>=cap),btn(rich({energy:p.energy})+' +','resource energy','sub'))}
    <p>${chapters[tier-1].name} · +${exp} EXP per hero · No fatigue · ${cap<6?'Clear F'+cap*10+' for Tier '+(cap+1):p.clear<60?'Clear F60 for higher Treasury rewards and EXP':'All tiers unlocked'}</p>
    <div class="dailyChoices">${dungeons.map(({name,art,description,type,duration},i)=>`<section class="dailyChoice">
      <img class="dailyArt" src="${art}" alt="">
      <h3>${name}</h3><small>${type} · ${duration}s</small><p>${description}</p>
      <div>${lootRanges(dailyRanges(i,tier,p))}</div>
      ${action('Enter · '+dailyCost+' stamina','daily '+i,p.energy<dailyCost)}
    </section>`).join('')}</div>
    <small>Base rewards shown. Earn Diamonds on every Treasury win. No daily limit.</small>`,'',true)
}
function bossGearSummary(s){
  if(!s.boss||!s.chapter)return ''
  const set=epicSets[s.chapter-1]
  const team=party(p).filter(id=>id!==null)
  const active=team.map(id=>bossGear(p,id,s))
  const reduced=team.map(id=>bossResistance(p,id,s))
  return `<details class="enemyStats"><summary>${set.name} Epic or higher · ${active.filter(Boolean).length}/${team.length} heroes boosted${reduced.some(Boolean)?' · '+reduced.filter(Boolean).length+' resisted':''}</summary>
    <small>Craft with ${keys[set.theme.material]} from Floor ${set.floor}. Prioritize Main Hand for damage and Chest Armor for survival. ${bossGearText()}</small>
    ${s.chapter>=3?'<p>Boss resistance · Equip one '+epicSets[s.chapter-2].name+' or higher core piece per hero to avoid reduced damage. Each tier below costs 20%, up to 40%.</p>':''}
    <div class="gradeList">${team.map((id,i)=>{
      const resist=reduced[i]
      return `<span>${copyName(id)} · ${active[i]}/${bossGearBonus.limit}${resist?' · −'+resist+'% damage':''}</span>`
    }).join('')}</div></details>`
}
function briefing(){
  if(stage.invasion)return invasionPanel()
  // Recompute the first-clear equipment class after formation edits.
  if(stage.dungeon<0)stage=stageFor(p,stage.floor)
  window.spireAssets?.encounter(p,stage)
  const s=stage
  const tower=s.dungeon<0
  chosenPotion=availablePotion(p,chosenPotion)
  panel(tower?'Floor '+s.floor+' · '+s.name:s.name+' · Tier '+s.tier,`
  <div class="chapter" style="--scene:url(${arenaArt(s)})">
    ${heading((tower?s.theme.name:s.duration+'s')+' · '+s.type,tower?btn('Floors · '+s.floor+' / '+lastFloor,'floors','sub'):'Tier '+s.tier)}
    <section class="lumiHint">${p.lumi?.hidden?'':lumi.portrait(s.boss?'think':'map')}<p>${s.hint}</p></section><small>Tap a hero portrait, then an enemy. Repeat to release.${s.boss?' Breakers drain double stagger. At 0, interrupt attacks and deal +15% damage for 2.5s.':''}</small>
    ${s.celestia?'<small style="display:block;margin-top:5px">'+s.duration+'s · '+monsters[s.ids.find(id=>monsters[id].captain)].skill+(s.celestia.grace?' · Fallen Grace <img style="display:inline-block;vertical-align:middle" width="15" height="15" src="assets/loot/eclipse/19.webp" alt=""> '+s.celestia.grace.map(i=>monsters[s.ids[i]].name).join(' → ')+' ◯':'')+'</small>':''}
    ${enemyRoster(s)}${encounterStats(s)}${bossGearSummary(s)}
  </div>
  <div class="between partySummary"><h3>Party · ${fmt(power(p))} power</h3><div class="cluster">${tower?fatigueInfo():''}${btn('Edit formation','edit','link')}</div></div>
  <div class="squad">${party(p).filter(id=>id!==null).map(id=>'<div>'+card(id,'edit')+(tower?fatigueBadge(id):'')+'</div>').join('')}</div>
  ${s.floor===65&&s.first?'<p>First clear · A6 + Eclipse Main Hand</p>':''}
  ${tower?eclipseReward():''}
  ${heading(tower?s.first?'First clear':'Replay rewards':'Base rewards','+'+progression.victoryExp(s,p)+' hero EXP')}
  ${tower&&!s.first&&s.floor%5===0?'<small>Diamond rewards on replays of every fifth floor · '+Math.max(0,5-(p.replayGems||0))+'/5 left today across the tower</small>':''}
  ${tower?'<small>'+epicSets[s.chapter].name+' Necklace or Ring · '+accessoryChance(s.floor)+'% per win · equal chance, including replays</small>':''}
  <div>${tower?rich(s.loot):lootRanges(s.ranges)}${s.drop?'<span class="loot r'+s.drop.rarity+'">'+gearImage(s.drop)+rarities[s.drop.rarity]+' · '+gearName(s.drop)+'</span>':''}</div>
  ${heading('Auto potion',btn('Alchemy','prepare','link'))}
  <div class="cluster filters potionRow">${btn('Off','potion off','sub '+(!chosenPotion?'active':''))}
    ${Object.entries(potions).map(([k,v])=>btn(resourceIcon(k)+'<span class="r'+v.rarity+'">'+v.name.split(' ')[0]+'</span> · '+v.heal*100+'% ×'+p[k],'potion '+k,'sub '+(chosenPotion===k?'active':''),!p[k])).join('')}</div>
  ${chosenPotion?'<div class="cluster">Drink at HP ≤ '+[10,20].map(n=>btn(n+'%','threshold '+n,'sub '+(potionThreshold===n?'active':''))).join('')+'</div><small>'+potions[chosenPotion].name+' · '+potions[chosenPotion].text+' Auto-switches when empty. Two doses per hero, shared stock. Cannot revive.</small>':'<small>Off · No potions will be used.</small>'}
  <div class="between battleLaunch"><div>${tower?btn('‹','browse '+(s.floor-1),'sub',s.floor<=1)+' Floor '+s.floor+' '+btn('›','browse '+(s.floor+1),'sub',s.floor>=nextFloor(p)):rich({energy:p.energy})}</div>
  ${partyMining(p)?btn('Recall miners','mine','sub'):''}
  ${action(!power(p)?'Choose heroes':partyMining(p)?'Mining · edit party':tower&&exhausted(p)?'Rest or swap heroes':'Start Battle'+(s.cost?' · '+s.cost+' stamina':''),'fight',!power(p)||partyMining(p)||p.energy<s.cost||tower&&exhausted(p))}</div>`,tower?'':'dailies',true)
  modal.classList.add('briefView')
  modal.append($('.battleLaunch'))
}
function spend(cost){
  const missing=Object.keys(cost).find(k=>p[k]<cost[k])
  if(missing){toast('Not enough '+keys[missing].toLowerCase());return false}
  if(cost.energy&&p.energy===staminaCap)p.regen=Date.now()
  return pay(p,cost)
}
let locateIndex=-1,mineBack='',forgeReturn=null
function go(command){
  if(claimingMail)return
  const [cmd,arg,b]=command.split(' '),i=Number(arg),j=Number(b)
  const v=p.heroes[i]
  if(page==='gear'){
    gearView.top=$('.body').scrollTop
    gearView.expanded=$('.gearFilters details').open
    if($('.equippedGear'))gearView.collapsed=!$('.equippedGear').open
  }
  if(cmd==='gear'&&!page){
    gearFilter=-1
    resetGearView()
  }
  if(page==='heroes'&&cmd==='hero')collectionScroll=$('.collection').scrollTop
  if(cmd==='filter'||(cmd==='heroes'&&page!=='hero'))collectionScroll=0
  refresh(p)
  if(p.events?.date!==p.date&&p.events?.days<7)save()
  if(!['plot','develop','locate','buy','hidePlot','pin'].includes(cmd))closePlot()
  switch(cmd){
    case 'language':
      SpireLocale.set(arg)
      return go('settings')
    case 'hall':case 'hallPlayer':case 'hallBack':
      return hallAction(cmd,arg)
    case 'photoSave':case 'photoRemove':return changePhoto(cmd)
    case 'lumi':return lumi.command(arg,b)
    case 'learn':return tutorial.command(arg,b)
    case 'bagTab':case 'stock':case 'favorite':case 'defaultDose':case 'drinkTonic':case 'confirmTonic':
    case 'stockForge':case 'supply':case 'amount':return inventoryAction(cmd,arg)
    case 'targets':case 'hideGoals':case 'trackedForge':case 'trackedQuest':case 'trackAmount':
    case 'pin':case 'unpin':return targetAction(cmd,arg)
    case 'overview':case 'indicators':case 'autoMine':case 'collectMine':case 'repeatMine':return cityAction(cmd,i)
    case 'close':return dismiss()
    case 'back':return go(back)
    case 'home':return enterCity()
    case 'locate':return locatePlot()
    case 'districts':return districtPanel()
    case 'district':return visitDistrict(i)
    case 'expand':return openDistrict(i)
    case 'resident':return visitResident(i)
    case 'follow':return followResident(i)
    case 'plot':return selectPlot(i)
    case 'hidePlot':return closePlot()
    case 'develop':return buildPlot(i)
    case 'mine':
      if(!p.city[4])return go('site 4')
      if(page!=='mine')mineBack=['brief','edit','formation','overview'].includes(page)?page:''
      page='mine';return miningPanel(arg===undefined?mineIndex:i)
    case 'worker':
      if(!startMining(p,i,j))return toast('Check capacity and fatigue. Keep one party hero available.')
      save();return miningPanel(j)
    case 'recall':{
      const loot=recallMiner(p,i)
      if(loot){save();toast('Collected '+loot.ore+' ore · '+loot.stone+' stone')}
      return miningPanel()
    }
    case 'zoom':return zoomMap(i)
    case 'eclipseGift':
      if(chooseEclipse(p,roles[i])){
        save()
        if(game)leaveBattle()
        go('floors');toast(gearName(p.gear.at(-1)))
      }
      return
    case 'tower':return towerLobby()
    case 'invasion':if(p.clear>=60)return invasionPanel();return
    case 'raidParty':p.preset=i;save();return go('edit')
    case 'challenge':stage=stageFor(p);return go('brief')
    case 'floors':page='floors';return towerMap()
    case 'threshold':
      potionThreshold=i===10?10:20
      go('brief')
      $('.body').scrollTop=$('.body').scrollHeight
      return
    case 'potion':
      chosenPotion=potions[arg]?arg:null
      go('brief')
      $('.body').scrollTop=$('.body').scrollHeight
      return
    case 'prepare':
      page='prepare'
      if(p.city[3])alchemyPanel()
      else showFacility(3)
      back='brief';return
    case 'browse':if(i>nextFloor(p))return
      stage=stageFor(p,i);return go('brief')
    case 'daily':stage=stageFor(p,1,i,tier);return go('brief')
    case 'tier':tier=clamp(i,1,dailyTier(p));return dailyPanel()
    case 'bond':{
      const info=activeBonds(p).find(b=>b.key===arg),hint=$('#bondHint')
      if(!info||!hint)return
      hint.hidden=hint.dataset.key===arg&&!hint.hidden
      hint.textContent=info.effect
      hint.dataset.key=arg
      return
    }
    case 'bonds':{
      const active=activeBonds(p)
      panel('Synergies','<small>Each bonus activates once in battle. Only the listed heroes or classes benefit. Power shows base party stats.</small>'+
        [false,true].map(classes=>'<h3>'+(classes?'Class':'Lore')+'</h3>'+bonds.filter(b=>!!b.roles===classes).map(b=>
          '<section class="bondInfo '+(active.includes(b)?'on':'')+'">'+heading(b.name,active.includes(b)?'✦ Active':'Inactive')+
          '<small>'+(b.roles||b.pair.map(id=>definitions[id].name)).join(' + ')+'</small><p>'+b.effect+'</p></section>').join('')).join(''),'edit')
      return
    }
    case 'autoFormation':return toggleAutoFormation()
    case 'resumeFormation':
      page='edit'
      formation()
      $('.rosterScroll').scrollTop=formationScroll
      return
    case 'formationFilter':formationFilter=i;return formation(true)
    case 'formation':stage=null;selected=null;beforeAuto=null;formationFilter=-1;break
    case 'edit':selected=null;beforeAuto=null;break
    case 'preset':p.preset=i;selected=null;save();return go('edit')
    case 'slot':
    case 'assign':{
      const a=party(p)
      if(cmd==='assign'&&v?.mine)return toast('Recall this hero from the mine first')
      if(selected===null){
        if(cmd==='assign'&&!a.includes(i)){
          if(!a.some(id=>id!==null))return placeHero(0,i)
          return toast('Select a position first')
        }
        selected=cmd==='slot'?i:a.indexOf(i)
        return formation()
      }
      if(cmd==='assign')return placeHero(selected,i)
      if(a[selected]===a[i])return go('edit')
      ;[a[selected],a[i]]=[a[i],a[selected]]
      return finishPlacement()
    }
    case 'remove':
      party(p)[i]=null;save();return go('edit')
    case 'fusionStar':case 'fusionLock':case 'fusionPlus':case 'fusionMinus':
    case 'fusionAuto':case 'fusionClear':case 'fusionSpend':return fusionAction(cmd,i)
    case 'dismantle':
      return panel('Dismantle fragment?', '<p>Exchange 1 '+copyName(i)+' fragment for '+heroFor(i).originStar*3+' shards. This cannot be undone.</p>'+
        action('Dismantle 1','confirmDismantle '+i),'stock frag-'+i)
    case 'confirmDismantle':
      if(!dismantleFragment(p,i))return
      save();go('stock frag-'+i);return toast('+'+heroFor(i).originStar*3+' shards')
    case 'train':case 'ascend':case 'resonateUp':{
      const previous=stats(p,i).power
      const scroll=page==='hero'?$('.body').scrollTop:0
      let message
      if(cmd==='train'){
        if(!trainSkill(p,i,b))return
        message=b==='passive'?heroFor(i).passiveReference.name:heroFor(i).skillReferences[b].name
        message+=' Lv. '+effectiveSkills(v)[b]
      }else if(cmd==='ascend'){
        if(!ascend(p,i))return toast('Check ascension materials and rank')
        message='Ascended · A'+v.ascensionRank+' · Cap '+capFor(v)
      }else{
        if(!resonate(p,i))return toast('Check matching fragments and rank')
        message='Resonance R'+v.resonanceRank+' · +'+progression.resonance[v.resonanceRank]*100+'%'
      }
      save();go('hero '+i);$('.body').scrollTop=scroll;return celebrate(message+powerChange(previous,stats(p,i).power))
    }
    case 'ownedOnly':ownedOnly=!ownedOnly;return go('heroes')
    case 'filter':collectionFilter=arg;return go('heroes')
    case 'avatar':
      if(!owned(p,i))return
      if(avatarState.photo)return changePhoto('photoRemove',i)
      p.avatar=i;save();return go('profile')
    case 'sound':case 'music':
      p[cmd]=!p[cmd];soundscape.sync();save()
      if(page==='pause')return battleControl('pause')
      return go('settings')
    case 'qtab':case 'qchapter':case 'qfilter':case 'claim':case 'qgo':return questAction(cmd,arg)
    case 'gift':if(!p.mail){p.mail=true;reward(p,welcomeGift);save()}return renderMail()
    case 'claimMail':return claimMail(arg)
    case 'refill':
      if(p.energy<staminaCap&&p.tonic>0){p.tonic--;p.energy=Math.min(staminaCap,p.energy+60);save()}
      return go('resource energy')

    case 'clearGearFilters':
      gearFilter=-1
      Object.assign(gearView,{slot:-1,region:-1,rarity:-1,status:-1})
      return go('gear')
    case 'quickRemove':return quickRemove(i)
    case 'gearTab':gearView.tab=i;gearView.slot=-1;return go('gear')
    case 'gearLock':p.gear[i].locked=!p.gear[i].locked;save();return gearDetails(i)
    case 'salvage':
      if(salvageOre(p,p.gear[i]))panel('Dismantle duplicate',itemText(p.gear[i])+'<p>Permanently remove this copy? Only ore is returned.</p>'+
        action('Dismantle · +'+salvageOre(p,p.gear[i])+' ore','salvageConfirm '+i),page+' '+i)
      return
    case 'salvageConfirm':
      if(dismantle(p,i)){save();go('gear');toast('Ore recovered')}
      return
    case 'gearFilter':
      gearFilter=i
      if(i>=0){craftRole=i;recipeIndex=0}
      return go('gear')
    case 'blueprint':recipeIndex=i;return go('forge')
    case 'craftRole':craftRole=i;recipeIndex=0;return go('forge')
    case 'slotGear':page='slotGear';return chooseSlot(i)
    case 'gearSlot':gearSlot=i;recipeIndex=0;return go('forge')
    case 'quality':quality=i;return go('forge')
    case 'epicSet':craftSet=i;return go('forge')
    case 'craft':{
      if(!smith(p,recipesFor(roles[craftRole],gearSlot)[recipeIndex],gearSlot,quality,epicSets[craftSet].id))return toast('Check Tower progress, Blacksmith and materials')
      p.targets=p.targets.filter(t=>t!==recipeKey())
      const top=$('.body').scrollTop
      save()
      forgePanel(p.gear.length-1)
      $('.body').scrollTop=top
      $('.forgeResult').scrollIntoView({block:'nearest'})
      soundscape.cue('forge')
      return
    }
    case 'equipForged':
      forgeReturn={craftRole,gearSlot,recipeIndex,quality,craftSet,smithBack,equipmentBack,
        top:$('.body').scrollTop,item:p.gear[i],previous:equipmentBack==='resumeForge'?forgeReturn:null}
      gearTarget=null
      return go('craftedItem '+i)
    case 'resumeForge':
      ;({craftRole,gearSlot,recipeIndex,quality,craftSet,smithBack,equipmentBack}=forgeReturn)
      page='forge'
      forgePanel(p.gear.indexOf(forgeReturn.item))
      $('.body').scrollTop=forgeReturn.top
      forgeReturn=forgeReturn.previous
      return
    case 'removeAll':{
      if(i!==gearTarget||!v)return
      const items=v.equipmentIds.filter(index=>index!==null&&p.gear[index]?.owner===i)
      if(!items.length)return
      for(const index of items)equipItem(p,index,null)
      save()
      heroEquipment(i)
      return toast(items.length+' returned to Armory')
    }
    case 'autoEquip':{
      const {changed,gain}=autoEquip(p,i)
      if(!changed)return toast('No Power upgrade available from free gear')
      save()
      heroEquipment(i)
      return celebrate(changed+' equipped · +'+fmt(gain)+' Power')
    }
    case 'wear':case 'unwear':{
      const previous=power(p)
      if(!equipItem(p,i,cmd==='wear'?j:null))return toast('Requires '+classLabel(p.gear[i]))
      if(gearTarget===null)equipmentBack=page==='craftedItem'?'resumeForge':'gear'
      save();go('equip '+(gearTarget??j))
      return celebrate((cmd==='wear'?eventText('Equipped to ','Dipasang pada ')+copyName(j):eventText('Returned to Gear','Dilepas'))+powerChange(previous,power(p),true))
    }
    case 'build':return startConstruction(i)
    case 'brewQty':return updateBrew(arg,b)
    case 'brew':{
      const amount=modal.querySelector('[data-brew="'+arg+'"] input')?.valueAsNumber??1
      const top=$('.body').scrollTop
      if(!brew(p,arg,amount))return toast('Check materials and workshop level')
      p.targets=p.targets.filter(t=>t!=='brew:'+arg)
      save();go(page==='prepare'?'prepare':'alchemy')
      $('.body').scrollTop=top
      return celebrate(potions[arg].name+' +'+fmt(amount))
    }
    case 'pull':return pullHeroes(i)
    case 'ticketPull':return pullHeroes(10,true)
    case 'events':return showEvents(arg)
    case 'eventClaim':return claimEvent(arg,b)
    case 'welcomeRoute':
      if(game){leaveBattle();enterCity()}
      return go(p.mail?'summon':'mail')
    case 'skipSummon':return revealPull()
    case 'repeatFloor':
      if(page!=='result'||game?.result!=='Victory'||stage.invasion||stage.dungeon>=0)return
      leaveBattle()
      chosenPotion=stage.potion
      stage=stageFor(p,stage.floor)
      if(exhausted(p)||partyMining(p))return go('brief')
      return go('fight')
    case 'repeatDaily':
      if(page!=='result'||game?.result!=='Victory'||stage.dungeon<0)return
      leaveBattle()
      chosenPotion=stage.potion
      stage=stageFor(p,1,stage.dungeon,stage.tier)
      if(p.energy<stage.cost||partyMining(p))return go('brief')
      return go('fight')
    case 'buy':
      if(p.city[7]&&spend({gold:500})){p.ore+=p.city[7]*4;save();toast('Ore purchased')}
      else toast('Not enough gold')
      return
    case 'fight':
      if(stage.invasion){
        if(page!=='invasion'||game||!beginInvasion(p))return
        stage=invasionStage()
        save();return startBattle()
      }
      if(!power(p))return go('edit')
      if(partyMining(p))return toast('Recall or swap mining heroes first')
      if(stage.dungeon<0&&exhausted(p))return toast('Rest or swap exhausted heroes')
      if(!spend({energy:stage.cost}))return
      if(stage.cost)countActivity(p,{stamina:stage.cost})
      stage.potion=availablePotion(p,chosenPotion)
      stage.threshold=potionThreshold
      chosenPotion=undefined
      save();return startBattle()
    case 'advice':case 'skill':case 'ult':case 'auto':case 'speed':case 'pause':case 'resume':case 'retreat':case 'next':return battleControl(cmd,i)
  }
  if(cmd==='site'&&i===2&&page!=='forge'&&page!=='site'){
    smithBack=page==='gear'?page:page==='equip'?'equip '+gearTarget:''
  }
  if(cmd==='forge'&&page==='slotGear')smithBack='equip '+gearTarget
  if(cmd==='equip'){
    if(page==='formation'||page==='edit'){
      formationScroll=$('.rosterScroll').scrollTop
      equipmentBack='resumeFormation'
    }else if(page==='hero')equipmentBack='hero '+i
  }
  page=cmd
  switch(cmd){
    case 'brief':return briefing()
    case 'formation':case 'edit':return formation()
    case 'chooseAvatar':
      panel('Change portrait',photoControls()+`<div class="bench avatarChoices">${roster('avatar',avatarState.photo?-1:p.avatar)}</div>`,'profile')
      if($('#photoFile'))$('#photoFile').onchange=preparePhoto
      return
    case 'profile':
      panel('Adventurer',`<section class="playerIdentity">
        <button class="changePortrait" data-do="chooseAvatar" aria-label="Change profile picture" title="Change profile picture">
          ${profileFace()}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16 16 4a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4"/></svg>
        </button>
        <h3 id="profileUsername"></h3>
        <small>Heroes owned · <b>${ownedIds().length} / ${catalog.length}</b></small>
      </section>
      ${p.legacyHighestFloor?'<small>Previous tower record · Floor '+p.legacyHighestFloor+'</small>':''}<p>Level ${rank(p)} · ${p.xp%100}/100 XP · 25 XP per victory</p>${bar(p.xp%100)}
      <p>${p.wins} victories · ${p.clear} floors cleared · ${p.parries} parries</p>${accountRecords()}`)
      $('#profileUsername').textContent=playerName()
      return
    case 'account':return SpireAccount.leave()
    case 'donate':
      panel('Donate',`
      <section class="donate">
        <div class="supportTabs" translate="no">
          <button type="button" class="sub active" aria-pressed="true" data-list="form">${SpireLocale.language==='id'?'Donasi':'Donate'}</button>
          <button type="button" class="sub" aria-pressed="false" data-list="recent">Recent Supporters</button>
          <button type="button" class="sub" aria-pressed="false" data-list="top">Top Supporters</button>
        </div>
        <div class="supportEntry">
        <p>Thanks for climbing the Spire with me! Your donations help me keep developing Skybound Spire.</p>
        <p><strong>Skybound Spire is free to play.</strong> Donations are optional and give no in-game rewards or advantages.</p>
          <div class="supportForm"></div>
          <div class="supportQR">
          <p>Scan the code or save it to your phone. Check that the recipient is GEMARSTORE before paying.</p>
          <strong translate="no">♥ ${SpireLocale.language==='id'?'Terima kasih sudah mendukung Skybound Spire!':'Thank you for supporting Skybound Spire!'}</strong>
          <img src="assets/donate-qris.jpeg" alt="QRIS · GEMARSTORE" width="1129" height="1600">
          <a href="assets/donate-qris.jpeg" download="Skybound-Spire-QRIS.jpeg">Save QRIS</a>
          </div>
        <p>Got an idea or feedback? Share it with me on <a href="https://www.threads.com/@raveendra.ak" target="_blank" rel="noopener noreferrer">Threads @raveendra.ak</a>.</p>
        </div>
        <div class="supportWall" translate="no" hidden></div>
      </section>`)
      return setupSupport()
    case 'settings':return panel('Settings',`<section class="languageChoice">
      <h3>Language</h3><div class="cluster" role="group" aria-label="Language">
      ${[['id','Bahasa Indonesia'],['en','English']].map(([code,label])=>
        `<button lang="${code}" class="sub ${SpireLocale.language===code?'active':''}" aria-pressed="${SpireLocale.language===code}" data-do="language ${code}">${label}</button>`).join('')}
      </div></section>${audioControls()}
      <p>Skybound Spire v${document.querySelector('meta[name="game-version"]').content}</p>
      ${btn('Lumi · Guide settings','lumi options','sub')}
      <h3>Battle controls</h3><p>Heroes move and attack automatically. Select a hero portrait, then tap an enemy to focus it even on Auto. Repeat to release. Ranged heroes move into range and may draw melee attacks. Breakers drain double stagger. At 0 stagger a boss is interrupted and takes 15% extra damage for 2.5s. Toggle Auto to cast skills and ultimates, or use 1–5 for skills and Shift + 1–5 for ultimates. Only Tanks and Warriors auto-parry. Their shield shows the cooldown. A successful parry blocks 75% of the hit on every floor. Press Esc for tactics and pause.</p>
      <p id="saveStatus">${SpireAccount.status()}</p>
      <p>Battles in progress are not saved.</p>${btn('Player profile','profile','sub')}
      ${btn(SpireAccount.online?'Log out':'Return to welcome','account','sub')}`)
    case 'resource':return panel(keys[arg],`<div>${rich({[arg]:p[arg]})}</div>`+({
      energy:'<p>Recover '+staminaPerTick+' stamina every '+(staminaInterval/60000)+' minutes, up to '+staminaCap+'. Each Daily attempt costs 20 stamina.</p>'+rich({tonic:p.tonic})+action('Use 1 tonic · +'+Math.min(60,staminaCap-p.energy)+' stamina','refill',p.energy>=staminaCap||!p.tonic)+btn('Quests','quests','sub'),
      gold:'<p>Earn gold from tower battles, quests and the Treasury.</p>'+action('Daily dungeons','dailies'),
      gems:'<p>Earn Diamonds from Tower clears, milestone replays, Treasury, quests and achievements. Daily and Weekly rewards grow every 10 floors cleared.</p>'+action('Daily dungeons','dailies')
    })[arg])
    case 'heroes':return collection()
    case 'fusion':return openFusion(i)
    case 'hero':return detail(i)
    case 'preview':return preview(i,b)
    case 'resonate':return resonancePanel(i)
    case 'mail':renderMail();return fetchMail()
    case 'quests':return questPanel()
    case 'towerDaily':
    case 'dailies':tier=dailyTier(p);return dailyPanel()
    case 'inventory':return inventoryPanel()
    case 'viewOwner':
      equipmentBack=back==='resumeForge'?'resumeForge':'gear'
      return go('equip '+i)
    case 'compareGear':{
      const crafted=back==='resumeForge'
      equipmentBack=crafted?'resumeForge':'gear'
      return heroEquipment(j,i,crafted?'pickForged':'pickGear')
    }
    case 'pickGear':case 'pickForged':
      gearTarget=null
      return go((cmd==='pickForged'?'craftedItem ':'item ')+i)
    case 'gear':return gearPanel()
    case 'bulkGear':case 'toggleGear':case 'autoSalvage':case 'allSalvage':case 'clearSalvage':
    case 'reviewSalvage':case 'editSalvage':case 'finishSalvage':return salvagePanel(cmd,i)
    case 'equip':return heroEquipment(i)
    case 'craftedItem':case 'item':return gearDetails(i)
    case 'forge':return forgePanel()
    case 'alchemy':return alchemyPanel()
    case 'summon':return summonPanel()
    case 'city':return enterCity()
    case 'site':return showFacility(i)
  }
}
function renderMail(){
  const safe=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const disabled=loadingMail||claimingMail
  const count=mailRows.filter(m=>!m.claimed).length+Number(!p.mail)
  const controls=SpireAccount.online?heading(claimingMail?'Claiming…':loadingMail?'Checking…':count+' unclaimed',
    btn('Refresh','mail','sub',disabled)+action('Claim All','claimMail all',disabled||!count)):''
  const rows=mailRows.map(m=>list(
    '<div style="overflow-wrap:anywhere"><h3 translate="no">'+safe(m.subject)+'</h3><small><span translate="no">'+safe(m.sender)+'</span>'+
    ' · Expires '+new Date(m.expires_at).toLocaleString()+'</small><p translate="no" style="white-space:pre-wrap">'+
    safe(m.body)+'</p>'+rich(m.rewards)+'</div>',
    action(m.claimed?'Claimed':Object.keys(m.rewards).length?'Claim':'Read','claimMail '+m.id,disabled||!!m.claimed)
  )).join('')
  panel('Mail',controls+(mailError?'<p>Cloud mail unavailable. Refresh to retry.</p>':'')+(p.mail?welcomePrompt():'')+
    list(icon(7)+'<h3>Welcome to Skybound Spire</h3><p>A gift for your first ascent.</p>'+rich(welcomeGift),
      action(p.mail?'Claimed':'Claim','gift',p.mail||claimingMail))+rows)
  modal.classList.add('mailbox')
  modal.querySelector('.x').disabled=claimingMail
}
async function fetchMail(){
  if(!SpireAccount.online||loadingMail||claimingMail)return
  loadingMail=true
  if(page==='mail')renderMail()
  try{
    mailRows=await SpireAccount.inbox()
    mailError=false
  }catch{mailError=true}
  loadingMail=false
  const button=$('#quick [data-do="mail"]')
  button?.classList.toggle('dot',!p.mail||mailRows.some(m=>!m.claimed))
  if(page==='mail')renderMail()
}
async function claimMail(which){
  if(loadingMail||!SpireAccount.online||!saveReady)return
  const ids=mailRows.filter(m=>!m.claimed&&(which==='all'||which===m.id)).map(m=>m.id)
  claimingMail=true
  renderMail()
  try{
    if(ids.length){
      const result=await SpireAccount.claim(ids,p)
      for(const m of mailRows)if(result.taken.includes(m.id))m.claimed=true
      toast(result.taken.length?'Mail claimed':'Mail no longer available')
    }
    if(which==='all'&&!p.mail){p.mail=true;reward(p,welcomeGift)}
    claimingMail=false
    save()
    renderMail()
    if(ids.length)fetchMail()
  }catch(error){
    claimingMail=false
    renderMail()
    toast(error.message)
  }
}
if(SpireAccount.online){
  loadPhoto()
  fetchMail()
  setInterval(()=>{if(!document.hidden&&!modal.open&&!$('#home').hidden)fetchMail()},120000)
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-do]')
  if(!button||button.disabled)return
  const cmd=button.dataset.do.split(' ')[0]
  const placing=selected!==null&&(cmd==='slot'||cmd==='assign')||
    cmd==='assign'&&!party(p).some(id=>id!==null)
  if(!placing&&!['skill','ult','sound','craft','pull','skipSummon','autoFormation','autoEquip'].includes(cmd))soundscape.cue('tap')
  go(button.dataset.do)
})
modal.addEventListener('cancel',e=>{e.preventDefault();back?go(back):dismiss()})
modal.addEventListener('click',e=>{
  if(e.target!==modal)return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
})
setInterval(()=>{if(!modal.open&&!$('#home').hidden)save()},60000)
// Update timers without replacing the panel during a drag or losing scroll.
setInterval(()=>{
  updateCityTimers()
  if(!game||page==='result'&&stage.invasion)updateInvasionClock()
  if(page==='quests'&&modal.open&&p.date!==day()){save();questPanel()}
  if(page==='events'&&modal.open&&p.date!==day()){save();showEvents(eventTab)}
  if(page==='mine'&&modal.open)for(const node of modal.querySelectorAll('[data-shift]')){
    const job=p.heroes[node.dataset.shift].mine
    node.textContent=shiftTime(job)
    const amounts=rich(miningYield(job))
    const line=$('[data-yield="'+node.dataset.shift+'"]')
    if(line.dataset.amounts!==amounts){line.innerHTML='Now · '+amounts;line.dataset.amounts=amounts}
    if(job.end<=Date.now())$('[data-do="recall '+node.dataset.shift+'"]').textContent='Collect'
  }
  if(!modal.open||!modal.querySelector('[data-rest]'))return
  refresh(p)
  for(const node of modal.querySelectorAll('[data-rest]')){
    const h=p.heroes[node.dataset.rest]
    const label=fatigueText(h)
    if(node.textContent!==label)node.textContent=label
    node.classList.toggle('exhausted',h.fatigue>=100)
  }
  const fight=modal.querySelector('[data-do="fight"]')
  if(fight&&!stage.invasion&&stage.dungeon<0&&fight.disabled&&!partyMining(p)&&!exhausted(p)){
    fight.disabled=false
    fight.textContent='Start Battle'
  }
},1000)
