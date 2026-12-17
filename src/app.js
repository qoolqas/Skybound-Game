
'use strict'
const $=s=>document.querySelector(s)
const modal=$('#modal')
let player,saveReady=true
try{player=saveStore.read()}catch{player=seed();saveReady=false}
const p=player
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
  refresh(p)
  try{
    if(!saveReady)throw Error()
    if(!saveStore.write(p))toast('New save in another tab · Reload to resume saving')
  }
  catch{toast('Local save unavailable · Playing in memory')}
  hud()
  if(!$('#town').hidden)updateMap()
}
const fmt=n=>n.toLocaleString('en-US')
const icon=id=>'<img alt="" src="assets/i'+id+'.webp">'
const btn=(label,action,cls='',disabled=false)=>`<button class="${cls}" data-do="${action}" ${disabled?'disabled':''}>${label}</button>`
const action=(label,doIt,disabled=false)=>btn(label,doIt,'gold',disabled)
const rich=loot=>Object.entries(loot).map(([k,v])=>`<span class="loot" title="${keys[k]}">${resourceIcon(k)}${fmt(v)} ${v===1&&keys[k].endsWith('s')?keys[k].slice(0,-1):keys[k]}</span>`).join('')
const bar=n=>`<i class="meter"><b style="width:${Math.min(100,n)}%"></b></i>`
const quests=[
  ['First Steps','Clear floor 1',()=>p.clear>=1,{gold:600,gems:50}],
  ['Blade Master','Block 3 hits with auto-parry',()=>p.parries>=3,{ore:10,shards:4}],
  ['Armed for Battle','Own a piece of equipment',()=>p.gear.length>0,{tomes:6}],
  ['Above the Clouds','Clear floor 5',()=>p.clear>=5,{stone:30,gems:100}],
  ['Crown Breaker','Clear floor 10',()=>p.clear>=10,{cores:3,shards:8}],
  ['Northern lights','Clear floor 20',()=>p.clear>=20,{frost:2,gems:200}],
  ['Lord of the spire','Clear floor 30',()=>p.clear>=30,{ember:2,gems:300}]
]
function hud(){
  const menu=([name,id,target,dot])=>btn(icon(id)+name,target,'menu'+(dot?' dot':''))
  $('#hud').innerHTML=btn(face(p.avatar)+`<div class="who"><strong></strong><span><small>Lv. ${rank(p)}</small>${bar(p.xp%100)}</span></div>`,'profile','profile')+
   '<div class="wallet">'+['energy','gold','gems'].map(k=>btn(icon(icons[k])+fmt(p[k])+(k==='energy'?'/120':'')+'<i>+</i>','resource '+k,'resource')).join('')+
   `<button class="round" aria-label="Settings" data-do="settings"><svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M10 1h4l.7 3 2 .9 2.7-1.5 2.8 3-1.7 2.5.6 1.7 2.9 1v3.3l-3 1-1 1.7 1.2 2.5-3 2.3-2.5-1.7-1.6.6-.8 2.6H9.5l-.8-3-1.8-.8-2.6 1.2-2.5-2.8 1.6-2.5-.6-1.7-2.7-1V10l3-1 .8-1.7L2.7 5l2.8-2.5L8 4l1.5-.6ZM12 7.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10"/></svg></button></div>`
  $('.who strong').textContent=p.name
  $('#floor').textContent='Floor '+nextFloor(p)
  $('#quick').innerHTML=[['Quests',5,'quests',quests.some((q,i)=>q[2]()&&!p.quests.includes(i))],['Dailies',6,'dailies'],['Summon',9,'summon'],['Mail',7,'mail',!p.mail]].map(menu).join('')
  $('#dock').innerHTML=[['Heroes',0,'heroes'],['Formation',1,'formation'],['Inventory',2,'inventory'],['Gear',3,'gear'],['City',4,'city']].map(menu).join('')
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
function dismiss(){
  if(page==='summoning')return revealPull()
  if(page==='pause')return resumeBattle()
  if(page==='result')return leaveBattle()
  page='';chosenPotion=null;modal.close()
}
const list=(a,b)=>`<div class="entry"><div>${a}</div>${b}</div>`
const heading=(label,value='')=>`<div class="between"><h3>${label}</h3><span>${value}</span></div>`
let formationFilter=-1
function formation(){
  const slots=party(p)
  const line=(label,start,end)=>`<div><h3>${label}</h3><div class="row">${slots.slice(start,end).map((id,i)=>{
    const k=i+start,cmd='slot '+k,cls=k===selected?'chosen':''
    return id===null?btn('+',cmd,'card empty '+cls):card(id,cmd,cls)
  }).join('')}</div></div>`
  panel('Formation',`<div class="between"><div class="row">${[0,1,2].map(i=>btn('Party '+(i+1),'preset '+i,'sub '+(p.preset===i?'active':''))).join('')}</div><b>Power ${fmt(power(p))}</b></div>
  <div class="lines">${line('Frontline',0,2)}${line('Backline',2,5)}</div>
  <p>${selected===null?'Drag heroes onto positions to swap or replace. Or tap a position, then a hero.':'Choose another position or select a hero below.'}</p>
  ${rolePicker('formationFilter',formationFilter,true)}
  <div class="bench">${roster('assign',slots[selected],roles[formationFilter])||'<small>No heroes of this class yet.</small>'}</div><div class="between">
  <div class="cluster">${selected!==null?btn('Remove','remove','sub',slots[selected]===null||slots.filter(x=>x!==null).length<2):''}
  ${action(stage?'Continue':'Done',stage?'brief':'close')}</div></div>`,stage?'brief':'',true)
}
function towerMap(){
  panel('Tower · '+p.clear+' / '+lastFloor,chapters.map((theme,c)=>
    `<section class="chapter" style="--scene:url(${theme.art})">
      ${heading(theme.name,resourceIcon(theme.material)+' '+keys[theme.material])}
      <div>${floors.slice(c*10,c*10+10).map(([name,type],i)=>{
        const n=c*10+i+1
        return btn('<b>'+n+'</b><small>'+type+'</small>','browse '+n,n===stage.floor?'active':n<=p.clear?'cleared':'',n>nextFloor(p))
      }).join('')}</div></section>`).join('')+
    '<p>Choose an unlocked floor to preview rewards. Farm every fifth floor for gems and shards. Every tenth floor grants a rare crafting material, even on replays.</p>','brief',true)
}
function briefing(){
  // Recompute the first-clear equipment class after formation edits.
  const s=stage=stageFor(p,stage.floor,stage.dungeon,stage.tier)
  const tower=s.dungeon<0
  panel(tower?'Floor '+s.floor+' · '+s.name:s.name+' · Tier '+s.tier,`
  <div class="chapter" style="--scene:url(${s.theme.art})">
    ${heading(s.theme.name+' · '+s.type,tower?btn('Floors · '+s.floor+' / '+lastFloor,'floors','sub'):'Tier '+s.tier)}
    <p>${s.hint}</p><small>${s.ids.map(i=>monsters[i].name).join('　·　')}</small>
  </div>
  ${heading('Party · '+fmt(power(p))+' power',btn('Edit formation','edit','link'))}
  <div class="squad">${party(p).map(id=>id===null?'<div></div>':card(id,'edit')).join('')}</div>
  ${heading(tower?s.first?'First clear':'Replay rewards':'Victory rewards','+'+progression.victoryExp(s)+' hero EXP')}
  <div>${rich(s.loot)}${s.drop?'<span class="loot r'+s.drop.rarity+'">'+gearImage(s.drop)+rarities[s.drop.rarity]+' · '+gearName(s.drop)+'</span>':''}</div>
  <div class="cluster filters">${Object.entries(potions).map(([k,v])=>btn(resourceIcon(k)+v.name+' ×'+p[k],'potion '+k,'sub '+(chosenPotion===k?'active':''),!p[k])).join('')}
    ${btn('Alchemy','prepare','link')}</div>
  <small>${chosenPotion?potions[chosenPotion].text+' Consumes one on entry.':'Optional · Select a potion for one attempt.'}</small>
  <div class="between"><div>${tower?btn('‹','browse '+(s.floor-1),'sub',s.floor<=1)+' Floor '+s.floor+' '+btn('›','browse '+(s.floor+1),'sub',s.floor>=nextFloor(p)):rich({energy:p.energy})}</div>
  ${action('Start Battle'+(s.cost?' · 10 stamina':''),'fight',p.energy<s.cost)}</div>`,tower?'':'dailies',true)
}
function spend(cost){
  const missing=Object.keys(cost).find(k=>p[k]<cost[k])
  if(missing){toast('Not enough '+keys[missing].toLowerCase());return false}
  if(cost.energy&&p.energy===120)p.regen=Date.now()
  return pay(p,cost)
}
const harvest=()=>Math.min(12,Math.floor((Date.now()-p.gathered)/3600000))*p.city[4]


function go(command){
  const [cmd,arg,b]=command.split(' '),i=Number(arg),j=Number(b)
  const v=p.heroes[i]
  if(page==='heroes'&&cmd==='hero')collectionScroll=$('.collection').scrollTop
  if(cmd==='filter'||(cmd==='heroes'&&page!=='hero'))collectionScroll=0
  refresh(p)
  switch(cmd){
    case 'close':return dismiss()
    case 'back':return go(back)
    case 'home':return leaveCity()
    case 'zoom':return zoomMap(i)
    case 'tower':leaveCity();stage=stageFor(p);return go('brief')
    case 'floors':page='floors';return towerMap()
    case 'potion':chosenPotion=chosenPotion===arg?null:arg;return go('brief')
    case 'prepare':
      page='prepare'
      if(p.city[3])alchemyPanel()
      else showFacility(3)
      back='brief';return
    case 'browse':if(i>nextFloor(p))return
      stage=stageFor(p,i);return go('brief')
    case 'daily':stage=stageFor(p,1,i,tier);return go('brief')
    case 'tier':tier=clamp(i,1,dailyTier(p));return go('dailies')
    case 'formationFilter':formationFilter=i;return formation()
    case 'formation':stage=null;selected=null;formationFilter=-1;break
    case 'edit':selected=null;break
    case 'preset':p.preset=i;selected=null;save();return go('edit')
    case 'slot':
    case 'assign':{
      const a=party(p)
      if(selected===null){
        if(cmd==='assign'&&!a.includes(i))return toast('Select a position first')
        selected=cmd==='slot'?i:a.indexOf(i)
        return formation()
      }
      if(cmd==='assign')switchSlot(p,selected,i)
      else [a[selected],a[i]]=[a[i],a[selected]]
      save();return go('edit')
    }
    case 'remove':party(p)[selected]=null;save();return go('edit')
    case 'level':case 'train':case 'ascend':case 'fuse':{
      const scroll=page==='hero'?$('.body').scrollTop:0
      let message
      if(cmd==='level'){
        if(v.level>=capFor(v)||!spend({gold:levelCost(p,i)}))return
        grantExperience(v,progression.requiredExp(v.level)-v.experience)
        message='Level '+v.level+' · '+stats(p,i).hp+' HP'
      }else if(cmd==='train'){
        if(v.skillLevels.active>=10||!spend({tomes:v.skillLevels.active}))return
        v.skillLevels.active++;v.skillLevels.ultimate++
        message='Skills Lv. '+v.skillLevels.active
      }else if(cmd==='ascend'){
        if(!ascend(p,i))return toast('Check ascension materials and rank')
        message='Ascended · A'+v.ascensionRank+' · Cap '+capFor(v)
      }else{
        if(!fuse(p,i,j))return toast(fusionBlock(p,i,j))
        message='Resonance R'+v.resonanceRank+' · +'+v.resonanceRank+'%'
      }
      save();go('hero '+i);$('.body').scrollTop=scroll;return celebrate(message)
    }
    case 'filter':collectionFilter=arg;return go('heroes')
    case 'avatar':p.avatar=i;save();return go('profile')
    case 'rename':p.name=$('#name').value.trim()||p.name;save();return dismiss()
    case 'sound':case 'music':
      p[cmd]=!p[cmd];soundscape.sync();save()
      if(page==='pause')return battleControl('pause')
      return go('settings')
    case 'claim':if(quests[i][2]()&&!p.quests.includes(i)){reward(p,quests[i][3]);p.quests.push(i);save()}return go('quests')
    case 'gift':if(!p.mail){p.mail=true;reward(p,{gold:1500,gems:100});save()}return go('mail')
    case 'refill':if(p.energy<120&&spend({gems:30})){p.energy=Math.min(120,p.energy+60);save()}return go('resource energy')
    case 'exchange':if(spend({gems:50})){p.gold+=1500;save()}return go('resource gold')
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
    case 'craft':
      if(!smith(p,recipesFor(roles[craftRole],gearSlot)[recipeIndex],gearSlot,quality,epicSets[craftSet].id))return toast('Check materials and Blacksmith level')
      gearTarget=null;save();go('item '+(p.gear.length-1));return celebrate('Equipment forged')
    case 'wear':case 'unwear':
      if(!equipItem(p,i,cmd==='wear'?j:null))return toast('Requires '+classLabel(p.gear[i]))
      save();go('equip '+j);return celebrate(cmd==='wear'?'Equipped to '+copyName(j):'Returned to Gear')
    case 'build':
      if(!buildSite(p,i))return toast('Check materials and city level')
      save();go(page==='prepare'?'prepare':'site '+i);return celebrate(facilities[i][0]+' Lv. '+p.city[i])
    case 'brew':
      if(!brew(p,arg))return toast('Check materials and workshop level')
      save();go(page==='prepare'?'prepare':'alchemy');return celebrate(potions[arg].name+' +1')
    case 'pull':return pullHeroes(i)
    case 'skipSummon':return revealPull()
    case 'repeatDaily':leaveBattle();return go('brief')
    case 'gather':p.ore+=harvest();p.gathered=Date.now();save();return go('site 4')
    case 'buy':if(spend({gold:500})){p.ore+=p.city[7]*4;save()}return go('site 7')
    case 'fight':
      if(chosenPotion&&!p[chosenPotion])return toast('Potion unavailable')
      if(!spend({energy:stage.cost}))return
      stage.potion=chosenPotion
      if(chosenPotion)p[chosenPotion]--
      chosenPotion=null
      save();return startBattle()
    case 'skill':case 'ult':case 'auto':case 'speed':case 'pause':case 'resume':case 'retreat':case 'next':return battleControl(cmd,i)
  }
  page=cmd
  switch(cmd){
    case 'brief':return briefing()
    case 'formation':case 'edit':return formation()
    case 'profile':
      panel('Adventurer',`<div class="bench">${roster('avatar',p.avatar)}</div><label>Player name <input id="name" maxlength="14" autocomplete="off"></label>
      ${p.legacyHighestFloor?'<small>Previous tower record · Floor '+p.legacyHighestFloor+'</small>':''}<p>Level ${rank(p)} · ${p.xp%100}/100 XP · 25 XP per victory</p>${bar(p.xp%100)}
      <p>${p.wins} victories · ${p.clear} floors cleared · ${p.parries} parries</p>${action('Save name','rename')}`)
      $('#name').value=p.name
      return
    case 'settings':return panel('Settings',`${audioControls()}
      <h3>Battle controls</h3><p>Heroes move and attack automatically. Toggle Auto to cast skills and ultimates, or use 1–5 for skills and Shift + 1–5 for ultimates. Only Tanks and Warriors auto-parry. Their shield shows the cooldown. Press Esc for tactics and pause.</p>
      <p>Progress saves locally in this browser. Battles in progress are not saved.</p>${btn('Player profile','profile','sub')}`)
    case 'resource':return panel(keys[arg],`<div>${rich({[arg]:p[arg]})}</div>`+({
      energy:'<p>Recover 1 stamina every 5 minutes, up to 120. Daily dungeons cost 10 stamina each.</p>'+action('Restore up to 60 · 30 gems','refill',p.energy>=120),
      gold:'<p>Earn gold from tower battles, quests and the Gold Vault.</p>'+action('Get 1,500 gold · 50 gems','exchange'),
      gems:'<p>Earn gems on challenge floors or in the Arcane Sanctum.</p>'+action('Daily dungeons','dailies')
    })[arg])
    case 'heroes':return collection()
    case 'hero':return detail(i)
    case 'preview':return preview(i,b)
    case 'resonate':return resonancePanel(i)
    case 'review':return reviewFusion(i,j)
    case 'mail':return panel('Mail',list(icon(7)+'<h3>Welcome to Skybound Spire</h3><p>A gift for your first ascent.</p>'+rich({gold:1500,gems:100}),action(p.mail?'Claimed':'Claim','gift',p.mail)))
    case 'quests':return panel('Quests',quests.map(([name,desc,ready,loot],k)=>list('<h3>'+name+'</h3><p>'+desc+'</p>'+rich(loot),action(p.quests.includes(k)?'Claimed':ready()?'Claim':'In progress','claim '+k,p.quests.includes(k)||!ready()))).join(''))
    case 'dailies':{
      const cap=dailyTier(p)
      return panel('Daily Dungeons',heading(btn('‹','tier '+(tier-1),'sub',tier===1)+' Tier '+tier+' '+btn('›','tier '+(tier+1),'sub',tier>=cap),rich({energy:p.energy}))+'<p>Choose a reward and repeat any dungeon for 10 stamina per attempt. Each win also grants '+2*tier+' herbs and '+50*tier+' hero EXP. Higher tiers open every 10 floors.</p>'+
      dungeons.map(([name,id,key,a],k)=>list(resourceIcon(key)+'<b>'+name+'</b><p>'+fmt(a*tier)+' '+keys[key]+'</p>',action('Enter · 10','daily '+k,p.energy<10))).join(''))
    }
    case 'inventory':return inventoryPanel()
    case 'gear':return gearPanel()
    case 'equip':return heroEquipment(i)
    case 'item':return gearDetails(i)
    case 'forge':return forgePanel()
    case 'alchemy':return alchemyPanel()
    case 'summon':return summonPanel()
    case 'city':return enterCity()
    case 'directory':return panel('Facilities',facilities.map(([name,id],k)=>
      list('<img src="assets/sites/'+k+'.webp" alt="">'+name,btn(p.city[k]?'Lv. '+p.city[k]:'Build','site '+k,'sub'))).join(''))
    case 'site':return showFacility(i)
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-do]')
  if(!button||button.disabled)return
  const cmd=button.dataset.do.split(' ')[0]
  if(!['skill','ult','sound','craft','pull','skipSummon'].includes(cmd))soundscape.cue('tap')
  go(button.dataset.do)
})
modal.addEventListener('cancel',e=>{e.preventDefault();back?go(back):dismiss()})
modal.addEventListener('click',e=>{
  if(e.target!==modal)return
  const r=modal.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
})
save()
setInterval(()=>{if(!modal.open&&!$('#home').hidden)save()},60000)
