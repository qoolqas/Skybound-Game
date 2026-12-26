'use strict'
let craftSet=0,craftRole=1,recipeIndex=0,gearFilter=-1,gearTarget=null,chosenPotion,potionThreshold=20,equipmentBack='gear'
const lootIcon=id=>`<img alt="" src="assets/loot/${id}.webp">`
function resourceIcon(k){
  if(k==='eclipseCores')return lootIcon('eclipse/18')
  const source={acorns:'greenveil',tusks:'redrock',fangs:'fanghollow'}[k]
  if(source)return lootIcon(source+'/19')
  const id=potions[k]?.icon??({herbs:23,frost:21,ember:22,cores:17,shards:16,tomes:10})[k]
  return id===undefined?icon(icons[k]):lootIcon(id)
}
const resourceInfo={
  gold:'Ascension, city construction and crafting. Earn in the tower and Treasury.',
  gems:'Summon heroes. Earn from the Tower, Treasury, quests and achievements.',
  tonic:'Earn from quests. Tap + next to stamina to restore up to 60.',
  energy:'Spend 20 to enter a daily dungeon. Recover '+staminaPerTick+' every '+(staminaInterval/60000)+' minutes.',
  ore:'Blacksmith metal. Collect in the tower, Ancient Quarry, Market or Arcane Mine.',
  stone:'Build and upgrade facilities. Earn in the tower and Ancient Quarry.',
  tomes:'Train passive, active and ultimate skills. Collect in Arcane Library and the tower.',
  shards:'Ascension material. Run Arcane Library or replay floors divisible by five.',
  ...Object.fromEntries(epicSets.map(set=>[set.theme.material,
    'Forge '+set.name+' Epic gear. Defeat '+set.boss+' on floor '+set.floor+'.'])),
  herbs:'Brew potions at the Alchemy Workshop. Earn on Tower, Quarry and Library victories.'
}
const statNames={defPercent:'DEF %',hpPercent:'HP %',freezeResistance:'Freeze RES %',power:'Power',magicDef:'Magic DEF',cooldownReduction:'CDR %',speed:'ASPD %',atkPercent:'ATK %',atk:'ATK',def:'DEF',hp:'HP',physicalAtk:'Physical ATK',physicalDef:'Physical DEF',magicAtk:'Magic ATK',
  criticalRate:'Crit %',healingPower:'Healing',attackSpeed:'Attacks/s'}
function gearStatsDiff(g,previous){
  const before=modifiers({...g,setId:previous})
  const delta=Object.entries(modifiers(g)).map(([key,n])=>[key,n-before[key]])
  return formatGearStats(delta)
}
const gearStats=g=>formatGearStats(Object.entries(modifiers(g)))
const formatGearStats=entries=>entries.filter(([,n])=>n).map(([k,n])=>'+'+(+n.toFixed(3))+' '+statNames[k]).join(' · ')
const gearArt=g=>'assets/loot/'+(epicSet(g)?epicSet(g).id+'/':'')+gearIcon(g)+'.webp'
const gearImage=g=>`<img class="gearPic r${g.rarity}" src="${gearArt(g)}" alt="${gearName(g)}">`
const classLabel=g=>g.slot>=2?'Universal':gearClasses(g).join(' / ')
const itemText=g=>`<div class="itemInfo">${gearImage(g)}<div><b class="r${g.rarity}">${gearName(g)}</b>
  <small>${rarities[g.rarity]} · ${classLabel(g)} · ${slots[g.slot]}</small><p>${gearStats({...g,substat:null})}</p>${g.substat?'<small>Roll · '+formatGearStats(Object.entries(g.substat))+'</small>':''}</div></div>`
const accessoryGuide='Tower · 2% normally, 3% on floors ending in 5, 5% on bosses. Invasion · 5% Unique accessory.'
const regionGuide=()=>'<div class="gradeList">'+epicSets.map(set=>'<span>'+set.name+' · F'+(set.floor-9)+'–'+set.floor+'</span>').join('')+'</div>'
const pairText=set=>set.name+' pair · '+formatGearStats(Object.entries(set.pair))
function gearDescription(g){
  const set=epicSet(g)
  if(g.slot>=6&&set===iceDragonSet)return pairText(set)+'<br>Invasion · Ice Dragon'
  if(g.slot>=6)return set?pairText(set)+'<br>Floors '+(set.floor-9)+'–'+set.floor+' · '+accessoryGuide:'Legacy accessory'
  return (g.slot>=2?'Fits every class.':'Specialty · '+statNames[specialties[roles.indexOf(g.role)]])+ (set?' Part of the '+set.name+' set.':'')
}
const costLine=cost=>`<div class="costLine">${Object.entries(cost).map(([k,n])=>
  `<button data-do="stock ${k}" class="${p[k]<n?'short':''}">${resourceIcon(k)}${keys[k]} · ${fmt(p[k])} / ${fmt(n)} ${p[k]<n?"&middot; Find "+fmt(n-p[k]):"&rsaquo;"}</button>`).join('')}</div>`
const rolePicker=(cmd,active,all=false)=>`<div class="cluster filters">${all?btn('All',cmd+' -1','sub '+(active===-1?'active':'')):''}
  ${roles.map((name,i)=>btn(lootIcon(i)+name,cmd+' '+i,'sub '+(active===i?'active':''))).join('')}</div>`
function gearButton(g,index){
  return `<button class="gearTile" data-gear="${index}" data-do="item ${index}">
    ${gearImage(g)}<span><b class="r${g.rarity}">${gearName(g)}</b>
    <small>${g.fresh?'<strong>NEW</strong> · ':''}${g.locked?'Locked · ':''}${g.slot<2?rarities[g.rarity]+' · '+classLabel(g):g.substat?formatGearStats(Object.entries(g.substat)):'Universal'}</small></span>
    ${g.owner===null?'<small>Free</small>':'<span class="gearOwner">'+face(g.owner)+'<small>'+copyName(g.owner)+'</small></span>'}</button>`
}
const gearGrid=predicate=>p.gear.map((g,i)=>predicate(g)?gearButton(g,i):'').join('')
const gearView={}
function resetGearView(){
  Object.assign(gearView,{tab:0,slot:-1,region:-1,rarity:-1,status:-1,top:0,expanded:false,collapsed:false})
}
resetGearView()
function gearSelect(key,title,options){
  const choices=[[-1,title],...options.map((name,i)=>[i,name]).filter(([,name])=>name)]
  return '<select aria-label="'+title+'" data-filter-gear="'+key+'">'+choices.map(([i,name])=>
    '<option value="'+i+'" '+(gearView[key]===i?'selected':'')+'>'+name+'</option>').join('')+'</select>'
}
document.addEventListener('change',e=>{
  const key=e.target.dataset.filterGear
  if(key){
    gearView[key]=Number(e.target.value)
    go('gear')
  }
})
function filteredGear(){
  const {tab,slot,region,rarity,status}=gearView
  return p.gear.map((g,index)=>({g,index})).filter(({g})=>(gearFilter<0||gearClasses(g).includes(roles[gearFilter]))&&
    (!tab||(tab===2)===(g.slot>=6))&&(slot<0||slot===g.slot)&&(region<0||epicSet(g)===gearCollections[region])&&
    (rarity<0||rarity===g.rarity)&&(status<0||[g.owner===null,g.owner!==null,g.locked,g.fresh][status]))
}
let salvageItems=[]
function salvagePanel(cmd,index){
  const top=cmd==='toggleGear'?$('.body').scrollTop:0
  if(cmd==='bulkGear')salvageItems=salvageChoices(p,new Set(filteredGear().map(item=>item.index)))
  if(cmd==='toggleGear'){
    const item=salvageItems[index]
    item.selected=!item.selected
  }
  if(cmd==='autoSalvage'){
    const next=salvageItems.find(item=>!item.selected)
    if(next)for(const item of salvageItems)if(item.rank===next.rank)item.selected=true
  }
  if(cmd==='allSalvage'||cmd==='clearSalvage')for(const item of salvageItems)item.selected=cmd==='allSalvage'
  const selected=salvageItems.filter(item=>item.selected)
  if(cmd==='finishSalvage'){
    const valid=selected.every(({g,index,ore})=>p.gear[index]===g&&copyOre(g)===ore)
    const done=valid&&dismantleBatch(p,selected.map(item=>item.index))
    if(done)save()
    salvageItems=[]
    go('gear')
    return toast(done?'Ore recovered':'Gear changed. Review your selection again.')
  }
  const review=cmd==='reviewSalvage',full=selected.length===salvageItems.length
  const total=selected.reduce((sum,item)=>sum+item.ore,0)
  const rows=salvageItems.map(({g,ore,selected},i)=>{
    if(review&&!selected)return ''
    const tier=epicSet(g)?.tier
    const content=gearImage(g)+'<span><b class="r'+g.rarity+'">'+gearName(g)+'</b><small>'+
      rarities[g.rarity]+(tier?' · T'+tier:'')+' · +'+ore+' Ore</small></span>'
    return review?'<div class="gearTile">'+content+'</div>':
      '<button class="gearTile sub" aria-pressed="'+!!selected+'" data-do="toggleGear '+i+'">'+content+'<strong>'+(selected?'✓':'○')+'</strong></button>'
  }).join('')
  panel('Dismantle gear',!salvageItems.length?'<p>No eligible duplicates match your filters.</p>':
    (review?'<p>Permanently dismantle the selected gear? Only ore is returned.</p>':
      '<p>Auto Select adds Normal, then Rare, then one Epic tier per tap, lowest first. One copy of each item is kept.</p>'+
      '<div class="cluster">'+btn('Auto Select','autoSalvage','',full)+btn('Select all','allSalvage','sub',full)+btn('Clear selection','clearSalvage','sub',!selected.length)+'</div>')+
    heading(selected.length+' / '+salvageItems.length+' · +'+total+' Ore',btn(review?'Confirm':'Dismantle',review?'finishSalvage':'reviewSalvage','',!selected.length))+
    '<div class="gearGrid salvageGrid">'+rows+'</div>',review?'editSalvage':'gear',true)
  $('.body').scrollTop=top
}
function gearPanel(){
  gearTarget=null
  salvageItems=[]
  const {tab,slot,region,rarity,status}=gearView
  const items=filteredGear()
  const statuses=['Available','Equipped','Locked','New']
  const filters=[roles[gearFilter],gearCollections[region]?.name,rarities[rarity],statuses[status]].filter(Boolean)
  items.sort((a,b)=>b.g.rarity-a.g.rarity||a.g.slot-b.g.slot)
  const free=items.filter(({g})=>g.owner===null),worn=items.filter(({g})=>g.owner!==null)
  const grid=group=>'<div class="gearGrid">'+group.map(({g,index})=>gearButton(g,index)).join('')+'</div>'
  panel('Gear',`<div class="between cluster">
    <h3>All items · ${p.gear.length}</h3>
    <span class="row">${btn('Dismantle','bulkGear','link')}${btn('Blacksmith ›','site 2','link')}</span>
  </div>
    <div class="gearFilters">
      <nav>${['All gear','Core','Accessories'].map((name,i)=>btn(name,'gearTab '+i,tab===i?'active':'')).join('')}</nav>
      ${gearSelect('slot','All slots',slots.map((name,i)=>!tab||(tab===2)===(i>=6)?name:null))}
      <details ${gearView.expanded?'open':''}><summary>Filters${filters.length?' · '+filters.length:''}</summary>
        <div>${rolePicker('gearFilter',gearFilter,true)}<div class="cluster">
        ${gearSelect('region','All regions',gearCollections.map(s=>s.name))}${gearSelect('rarity','All rarities',rarities)}
        ${gearSelect('status','Any status',statuses)}</div></div>
      </details>
    </div>
    ${filters.length||slot>=0?'<div class="between"><small>'+filters.join(' · ')+'</small>'+btn('Clear filters','clearGearFilters','link')+'</div>':''}
    ${tab===2?'<details><summary>Where to find accessories</summary><p>'+accessoryGuide+'</p>'+regionGuide()+'</details>':''}
    ${free.length?'<section>'+heading('Available · '+free.length)+grid(free)+'</section>':''}
    ${worn.length?'<details class="equippedGear" '+(gearView.collapsed?'':'open')+'><summary>Equipped · '+worn.length+'</summary>'+grid(worn)+'</details>':''}
    ${items.length?'':p.gear.length?'<p>No matching gear.</p>':'<p>Craft gear at the Blacksmith or earn drops in the Tower.</p>'}`,'',true)
  modal.classList.add('armory')
  $('.body').scrollTop=gearView.top
}
function gearProfile(id,s=stats(p,id)){
  const h=heroFor(id),v=p.heroes[id]
  return `<div class="gearProfile"><figure><img alt="${h.name}" src="${h.assetReferences.preview}">
    <figcaption><b>${copyName(id)}</b><small>${h.class} · Lv. ${v.level}</small></figcaption></figure>
    ${statTable(h,v,s)}</div>`
}
function quickRemove(index){
  const slot=modal.querySelector('[data-do="quickRemove '+index+'"]')
  const popup=$('#removeGear')
  if(!slot||!popup||p.gear[index]?.owner!==gearTarget)return
  const rect=slot.getBoundingClientRect()
  popup.innerHTML=btn('Remove','unwear '+index+' '+gearTarget,'sub')
  popup.showPopover()
  const body=modal.querySelector('.body'),top=body.scrollTop
  body.onscroll=()=>{if(body.scrollTop!==top)popup.hidePopover()}
  popup.style.left=clamp(rect.left+(rect.width-popup.offsetWidth)/2,5,innerWidth-popup.offsetWidth-5)+'px'
  popup.style.top=Math.max(4,rect.top-popup.offsetHeight-7)+'px'
  popup.firstElementChild.focus({preventScroll:true})
}
function heroEquipment(id,index=null,returnTo){
  gearTarget=id
  const h=heroFor(id),s=stats(p,id)
  craftRole=roles.indexOf(h.class);recipeIndex=0
  const equipped=p.heroes[id].equipmentIds
  const comparing=index!==null
  const candidates=comparing?'':gearGrid(g=>g.owner!==id&&canEquip(p,g,id))
  panel('Equipment',`${gearProfile(id,s)}
    ${comparing?gearComparison(id,index):`<div class="between equipActions"><h3>Equipment · ${equipped.filter(n=>n!==null).length} / 8</h3>
      <div class="cluster">${btn('✦ Auto Equip','autoEquip '+id,'sub')}${btn('Remove All','removeAll '+id,'sub',equipped.every(n=>n===null))}${btn('Gear','gear','link')}</div></div>`}
    <div popover id="removeGear"></div>
    <div class="worn">${slots.map((slot,k)=>{
      const index=equipped[k],g=p.gear[index]
      return `<button ${comparing?'disabled':''} data-owner="${id}" data-slot="${k}" data-do="${g?'quickRemove '+index:'slotGear '+k}" class="${g?'filled':''}">
        ${g?gearImage(g):'<strong>＋</strong>'}<small>${slot}</small>${g?'<b class="r'+g.rarity+'">'+(epicSet(g)?.name??rarities[g.rarity])+'</b>':''}</button>`
    }).join('')}</div>
    <details class="gearSets"><summary>Set bonuses${s.pair?' · ✓ '+pairText(gearCollections.find(set=>set.id===s.pair)):''}
    ${gearCollections.filter(set=>s.sets[set.id]).map(set=>' · '+set.name+' set '+s.sets[set.id]+'/6').join('')}</summary>
    ${gearCollections.filter(set=>s.sets[set.id]).map(set=>setBonuses(set,s.sets[set.id])).join('')||'<small>Equip 2, 3, 5 or 6 pieces of one Epic set to unlock stacking bonuses.</small>'}
    ${s.pair?'':'<p>Match a Necklace and Ring from one region for HP and CDR.</p>'}</details>
    ${comparing?'':`${heading('Compatible gear',btn('Blacksmith ›','site 2','link'))}
    <div class="gearGrid">${candidates||'<small>Tap an empty slot to find gear.</small>'}</div>`}`,comparing?returnTo+' '+index:equipmentBack,true)
  modal.classList.add('equipmentView')
}
function chooseSlot(slot){
  const id=gearTarget
  craftRole=roles.indexOf(heroFor(id).class)
  const matches=gearGrid(g=>g.slot===slot&&canEquip(p,g,id))
  if(slot>=6)return panel(slots[slot],'<p>'+accessoryGuide+'</p>'+regionGuide()+'<div class="gearGrid">'+matches+'</div>','equip '+id)
  gearSlot=slot;quality=0;recipeIndex=0
  if(!matches)return go(p.city[2]?'forge':'site 2')
  panel(copyName(id)+' · '+slots[slot],heading('Choose gear',btn('Blacksmith ›','forge','link'))+
    '<div class="gearGrid">'+matches+'</div>','equip '+id)
}
function gearChanges(id,g,remove=false){
  const before=stats(p,id),items=p.gear.filter(x=>x.owner===id&&x.slot!==g.slot)
  if(!remove)items.push(g)
  const after=stats(p,id,items)
  const active=s=>gearCollections.flatMap(set=>setMilestones.filter(n=>s.sets[set.id]>=n).map(n=>set.name+' ×'+n))
    .concat(s.pair?[gearCollections.find(set=>set.id===s.pair).name+' pair']:[])
  const a=active(before),b=active(after)
  const changes=[...a.filter(x=>!b.includes(x)).map(x=>'Lost '+x),...b.filter(x=>!a.includes(x)).map(x=>'Active '+x)]
  const keys=['power','hp','physicalAtk','magicAtk','healingPower','physicalDef','magicDef','criticalRate','attackSpeed','cooldownReduction','freezeResistance']
    .filter(k=>after[k]!==before[k])
  return {before,after,keys,changes}
}
function previewGear(id,g,remove=false){
  const {before,after,keys,changes}=gearChanges(id,g,remove)
  const values=keys.map(k=>'<span class="'+(after[k]>before[k]?'gain':'loss')+'">'+statNames[k]+' '+(+before[k].toFixed(3))+' → '+(+after[k].toFixed(3))+'</span>')
  return '<div class="gearDelta">'+(values.join('')||'No stat change')+changes.map(x=>'<b>'+x+'</b>').join('')+'</div>'
}
function gearComparison(id,index){
  const g=p.gear[index],current=p.gear[p.heroes[id].equipmentIds[g.slot]]
  return '<section class="gearCompare">'+heading('Compare · '+slots[g.slot])+
    '<div class="compareItems"><div><small>Current</small>'+(current?itemText(current):'<p>Empty slot</p>')+'</div>'+
    '<div><small>Selected</small>'+itemText(g)+'</div></div>'+
    '<b>'+copyName(id)+'</b>'+previewGear(id,g)+
    (g.owner===null?'':'<b>'+copyName(g.owner)+' · After removal</b>'+previewGear(g.owner,g,true))+
    '<div class="cluster">'+btn('Cancel','back','sub')+action(g.owner===null?'Equip':'Transfer','wear '+index+' '+id)+'</div></section>'
}
function gearRecipients(index){
  const g=p.gear[index],team=party(p)
  const ids=ownedIds().filter(k=>k!==g.owner&&canEquip(p,g,k))
    .sort((a,b)=>heroFor(b).originStar-heroFor(a).originStar||p.heroes[b].level-p.heroes[a].level||heroOrder(a,b))
  function group(title,members){
    if(!members.length)return ''
    return heading(title)+members.map(k=>{
      const current=p.gear[p.heroes[k].equipmentIds[g.slot]]
      const {before,after,keys,changes}=gearChanges(k,g)
      const up=keys.some(key=>after[key]>before[key])||changes.some(c=>c.startsWith('Active'))
      const down=keys.some(key=>after[key]<before[key])||changes.some(c=>c.startsWith('Lost'))
      const label=!current?'Empty slot':up?(down?'Trade-off':'Upgrade'):down?'Downgrade':'No change'
      const delta=after.power-before.power
      return btn(face(k)+'<span><b>'+copyName(k)+'</b> '+'★'.repeat(heroFor(k).originStar)+' · Lv. '+p.heroes[k].level+
        '<small>'+(current?gearName(current):slots[g.slot])+'</small></span><span>'+label+
        '<small>'+(delta>0?'+':'')+delta+' Power ›</small></span>','compareGear '+index+' '+k,'gearRecipient')
    }).join('')
  }
  return group('Active party',ids.filter(k=>team.includes(k)))+group('Other heroes',ids.filter(k=>!team.includes(k)))||
    '<p>No '+(g.owner===null?'':'other ')+'compatible heroes. Requires '+classLabel(g)+'.</p>'
}
function gearEquipAction(id,index,inspect){
  const g=p.gear[index],current=p.gear[p.heroes[id].equipmentIds[g.slot]]
  return list(face(id)+copyName(id),action(g.owner===null?'Equip':'Transfer','wear '+index+' '+id))+
    '<section>'+(current?'<small>Replaces '+gearName(current)+' · '+gearStats(current)+'</small>':'')+previewGear(id,g)+inspect(id)+'</section>'
}
function gearDetails(index){
  const g=p.gear[index],id=gearTarget
  if(g.fresh){delete g.fresh;save()}
  const ore=salvageOre(p,g)
  const inspect=k=>'<details><summary>Hero & battle stats</summary>'+gearProfile(k)+'</details>'
  panel('Item details',itemText(g)+'<p>'+gearDescription(g)+'</p>'+
    '<div class="cluster">'+btn(g.locked?'Unlock':'Lock','gearLock '+index,'sub')+(ore?btn('Dismantle · +'+ore+' ore','salvage '+index,'sub'):'')+'</div>'+
    (g.slot<6&&epicSet(g)?setBonuses(epicSet(g),g.owner===null?0:stats(p,g.owner).sets[g.setId]):'')+
    (g.owner!==null?list(face(g.owner)+'On '+copyName(g.owner),'<div class="cluster">'+(id===null?btn('View hero','viewOwner '+g.owner,'link'):'')+btn('Remove','unwear '+index+' '+g.owner,'sub')+'</div>')+'<section><small>After removal</small>'+previewGear(g.owner,g,true)+inspect(g.owner)+'</section>':'')+
    (id===null?gearRecipients(index):id===g.owner?'':gearEquipAction(id,index,inspect)),
    page==='craftedItem'?'resumeForge':id===null?'gear':'equip '+id)
}
function bossGearText(){
  const {damage,pulse,limit}=bossGearBonus
  return `Each qualifying core piece gives its wearer +${damage*100}% damage to the boss and −${pulse*100}% damage taken from its ultimate. Max ${limit} pieces per hero.`
}
function setBonuses(set,count=0){
  return `<section class="setBonus" data-set="${set.id}">
    ${heading(set.name+' set',count?count+' / 6 equipped':'Cumulative bonuses')}
    <div>${set.bonuses.map((values,i)=>{
      const threshold=setMilestones[i],on=count>=threshold
      return `<div class="${on?'earned':''}"><small>${on?'✓ ':''}${threshold} pieces</small>
        <b>${formatGearStats(Object.entries(values))}</b></div>`
    }).join('')}</div></section>`
}
function forgePanel(result=-1){
  const wearer=roles[craftRole],choices=recipesFor(wearer,gearSlot)
  const set=quality===2?epicSets[craftSet]:null
  const bossFloors=set?epicSets.slice(1,set.tier+1).map(s=>s.floor).join(' · '):''
  const g={role:choices[recipeIndex],slot:gearSlot,rarity:quality,setId:set?.id}
  const cost=recipe(gearSlot,quality,g.setId,p.city[2])
  const gate=forgeGate(p,quality,set)
  const pieces=p.gear.filter(item=>sameRecipe(item,g))
  const selectSet=set?`<div class="setPicker">${epicSets.map((option,i)=>
    `<button data-do="epicSet ${i}" aria-pressed="${i===craftSet}" style="--scene:url(${option.theme.art})">
      ${gearImage({...g,setId:option.id})}<span><b>${option.name}</b><small>F${option.floor} · Smith Lv. ${epicSmithLevel(option.floor)}</small></span>
    </button>`).join('')}</div>`:''
  panel('Blacksmith · Lv. '+p.city[2],`
    <div class="between forgeTop"><div class="cluster filters">${rarities.slice(0,3).map((r,i)=>
      btn(r+(i===2?' · Lv. 2+':i>=p.city[2]?' · Lv.'+(i+1):''),'quality '+i,'sub r'+i+(quality===i?' active':''))).join('')}</div>
      ${btn('Gear ›','gear','link')}</div>
    ${selectSet}
    ${rolePicker('craftRole',craftRole)}
    <div class="worn recipes">${slots.slice(0,6).map((name,i)=>btn(gearImage({...g,role:i===gearSlot?g.role:wearer,slot:i})+'<small>'+name+'</small>','gearSlot '+i,gearSlot===i?'active':'')).join('')}</div>
    ${choices.length>1?`<div class="cluster filters">${choices.map((role,i)=>{
      const variant={...g,role}
      return btn(gearImage(variant)+gearSets[roles.indexOf(role)][gearSlot+1],'blueprint '+i,'sub '+(i===recipeIndex?'active':''))
    }).join('')}</div>`:''}
    <div class="forgeInfo">
      <div class="blueprint">${itemText(g)}
        <small>${pieces.length} owned · ${pieces.filter(item=>item.owner===null).length} available</small>
        ${set&&craftSet>0?`<small>vs ${epicSets[craftSet-1].name} · ${gearStatsDiff(g,epicSets[craftSet-1].id)}</small>`:''}
        ${set?setBonuses(set)+`<small>Boss bonus · ${bossFloors}<br>${bossGearText()}</small>`:'<p>'+gearDescription(g)+'</p>'}
      </div>
      <div class="blueprint">${heading('Materials',trackButton(recipeKey()))}${costLine(cost)}
        ${set?`<small>Base ${set.base} · Blacksmith Lv. ${epicSmithLevel(set.floor)} · Clear F${set.floor}<br>${keys[set.theme.material]} · ${set.boss} · First clear +2 · Replay +1</small>`:
          '<small>Find ore in the tower or Ancient Quarry.</small>'}
        ${p.city[2]===4?'<small>Blacksmith Lv. 4 · 10% gold discount applied</small>':''}
        ${gate?btn(gate+' ›',set&&p.clear<set.floor?'challenge':'site 2','sub'):result<0?
          action('Forge · '+fmt(cost.gold)+' gold','craft',!canPay(p,cost)):
          `<div class="forgeResult"><small role="status">✓ Forged · ${gearName(p.gear[result])}</small>
            ${action('Craft Again · '+fmt(cost.gold)+' gold','craft',!canPay(p,cost))}
            ${p.gear[result].owner===null?btn('Equip','equipForged '+result,'sub'):''}</div>`}
      </div>
    </div>`,'site 2',true)
  modal.classList.add('forgeView')
}
function updateBrew(key,step){
  const card=modal.querySelector('[data-brew="'+key+'"]')
  const input=card.querySelector('input'),limit=maxBrew(p,key)
  if(step){
    const next=step==='max'?limit:(input.valueAsNumber||0)+Number(step)
    input.value=Math.max(1,Math.min(limit,next))
  }
  const amount=input.valueAsNumber,valid=Number.isSafeInteger(amount)&&amount>0
  const cost=brewCost(key,valid?amount:1)
  card.querySelector('.costLine').outerHTML=costLine(cost)
  const [minus,plus,ten,max]=card.querySelectorAll('.brewQty button')
  minus.disabled=!valid||amount<=1
  plus.disabled=ten.disabled=!limit||amount>=limit
  max.disabled=!limit||amount===limit
  const submit=card.querySelector('.gold')
  submit.disabled=!valid||!canPay(p,cost)
  submit.textContent=eventText('Brew','Racik')+(valid?' ×'+fmt(amount):'')
}
function alchemyPanel(){
  panel('Alchemy Workshop',`<p>Select a potion and HP threshold before battle. Living heroes automatically drink up to twice per battle from your shared stock.</p>`+
    Object.entries(potions).map(([k,v])=>`<div class="blueprint" data-brew="${k}">${heading(v.name,'Owned · '+p[k])}
      <div class="itemInfo">${resourceIcon(k)}<p class="r${v.rarity}">${rarities[v.rarity]} · ${v.text}</p></div>${costLine(v.cost)}${trackButton('brew:'+k)}
      ${p.city[3]<v.lv?btn('Workshop Lv. '+v.lv+' required','site 3','sub'):`
        <div class="brewQty">
          ${btn('−','brewQty '+k+' -1','sub')}
          <input type="number" inputmode="numeric" min="1" max="${maxBrew(p,k)}" value="1" aria-label="${eventText('Quantity','Jumlah')} ${v.name}">
          ${btn('+','brewQty '+k+' 1','sub')}
          ${btn('+10','brewQty '+k+' 10','sub')}
          ${btn('Max','brewQty '+k+' max','sub')}
        </div>${action('Brew','brew '+k)}`}</div>`).join(''),'site 3')
  for(const input of modal.querySelectorAll('.brewQty input')){
    const key=input.closest('[data-brew]').dataset.brew
    input.oninput=()=>updateBrew(key)
    updateBrew(key)
  }
}
function celebrate(message){
  const container=$('.body')
  if(!container)return
  const fx=document.createElement('div')
  fx.className='upgradeFx'
  fx.textContent=message
  for(let i=0;i<14;i++){
    const spark=document.createElement('i')
    spark.style.setProperty('--angle',i*360/14+'deg')
    fx.append(spark)
  }
  modal.append(fx);soundscape.cue(message==='Equipment forged'?'forge':'upgrade')
  setTimeout(()=>fx.remove(),1700)
}
