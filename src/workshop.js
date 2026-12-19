'use strict'
let craftSet=0,craftRole=1,recipeIndex=0,gearFilter=-1,gearTarget=null,chosenPotion=null,potionThreshold=20,equipmentBack='gear'
const lootIcon=id=>`<img alt="" src="assets/loot/${id}.webp">`
function resourceIcon(k){
  const source={acorns:'greenveil',tusks:'redrock',fangs:'fanghollow'}[k]
  if(source)return lootIcon(source+'/19')
  const id=potions[k]?.icon??({herbs:23,frost:21,ember:22,cores:17,shards:16,tomes:10})[k]
  return id===undefined?icon(icons[k]):lootIcon(id)
}
const resourceInfo={
  gold:'Ascension, city construction and crafting. Earn in the tower and Treasury.',
  gems:'Summon heroes. Earn on first clears, milestone replays and in Treasury.',
  tonic:'Earn from quests. Tap + next to stamina to restore up to 60.',
  energy:'Spend 20 to enter a daily dungeon. Recover 1 every five minutes.',
  ore:'Blacksmith metal. Collect in the tower, Material dungeon, market or Expedition Guild.',
  stone:'Build and upgrade facilities. Earn in the tower and Material dungeon.',
  tomes:'Train active and ultimate skills. Collect in Material dungeon and the tower.',
  shards:'Ascension material. Run the Material dungeon or replay floors divisible by five.',
  ...Object.fromEntries(epicSets.map(set=>[set.theme.material,
    'Forge '+set.name+' Epic gear. Defeat '+set.boss+' on floor '+set.floor+'.'])),
  herbs:'Brew potions at the Alchemy Workshop. Earn on Tower and Material victories.'
}
function inventoryPanel(){
  const group=(title,ids)=>`<section><h3>${title}</h3><div class="resourceGrid">${ids.map(k=>
    `<div>${resourceIcon(k)}<div><b>${keys[k]} · ${fmt(p[k])}</b><p>${resourceInfo[k]||rarities[potions[k].rarity]+' · '+potions[k].text}</p></div></div>`).join('')}</div></section>`
  panel('Inventory',`<div class="cluster">${btn('Gear','gear','sub')}${btn('Visit Alchemy','site 3','sub')}${btn('Dailies','dailies','sub')}</div>
    ${group('Wallet',['gold','gems','energy','tonic'])}
    ${group('Materials',['ore','stone','tomes','shards',...chapters.map(c=>c.material),'herbs'])}
    ${group('Potions · Select one before battle',Object.keys(potions))}
    ${heading('Resonance fragments')}<div class="cluster">${ownedIds().filter(id=>p.fragments[heroFor(id).id]).map(id=>btn(face(id)+copyName(id)+' ×'+p.fragments[heroFor(id).id],'resonate '+id,'sub')).join('')||'<small>Summon a hero again to collect a fragment.</small>'}</div>`,'',true)
}
const statNames={atk:'ATK',def:'DEF',hp:'HP',physicalAtk:'Physical ATK',physicalDef:'Physical DEF',magicAtk:'Magic ATK',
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
const classLabel=g=>gearClasses(g).join(' / ')
const itemText=g=>`<div class="itemInfo">${gearImage(g)}<div><b class="r${g.rarity}">${gearName(g)}</b>
  <small>${rarities[g.rarity]} · ${classLabel(g)} · ${slots[g.slot]}</small><p>${gearStats(g)}</p></div></div>`
const gearDescription=g=>
  ['Primary weapon','Secondary equipment','Head protection','Body armor','Leg protection','Footwear','Personal relic'][g.slot]+
  '. Improves '+statNames[specialties[roles.indexOf(g.role)]]+'.'+(epicSet(g)?' Part of the '+epicSet(g).name+' set.':'')
const costLine=cost=>`<div class="costLine">${Object.entries(cost).map(([k,n])=>
  `<span class="${p[k]<n?'short':''}">${resourceIcon(k)}${keys[k]} · ${fmt(p[k])} / ${fmt(n)}</span>`).join('')}</div>`
const rolePicker=(cmd,active,all=false)=>`<div class="cluster filters">${all?btn('All',cmd+' -1','sub '+(active===-1?'active':'')):''}
  ${roles.map((name,i)=>btn(lootIcon(i)+name,cmd+' '+i,'sub '+(active===i?'active':''))).join('')}</div>`
function gearButton(g,index){
  return `<button class="gearTile" data-gear="${index}" data-do="item ${index}">
    ${itemText(g)}<small>${g.owner===null?'Available':'On '+copyName(g.owner)}</small></button>`
}
const gearGrid=predicate=>p.gear.map((g,i)=>predicate(g)?gearButton(g,i):'').join('')
function gearPanel(){
  gearTarget=null
  const items=gearGrid(g=>gearFilter<0||gearClasses(g).includes(roles[gearFilter]))
  panel('Gear',`${heading('Armory · '+p.gear.length,btn('Blacksmith ›','site 2','link'))}
    ${rolePicker('gearFilter',gearFilter,true)}
    <p>Drag an item onto a hero or tap it to inspect and equip.</p>
    <div class="bench targets">${ownedIds().filter(id=>gearFilter<0||heroFor(id).class===roles[gearFilter]).map(id=>
      `<button class="portrait" data-owner="${id}" data-do="equip ${id}">${face(id)}<small>${copyName(id)}</small></button>`).join('')}</div>
    <div class="gearGrid">${items||'<p>No gear here yet. Craft your first piece at the Blacksmith in the city.</p>'}</div>`,'',true)
}
function heroEquipment(id){
  gearTarget=id
  const h=heroFor(id),s=stats(p,id)
  craftRole=roles.indexOf(h.class);recipeIndex=0
  const equipped=p.heroes[id].equipmentIds
  const candidates=gearGrid(g=>g.owner!==id&&canEquip(p,g,id))
  panel(copyName(id)+' · '+h.class,`
    ${heading('Equipment · '+equipped.filter(n=>n!==null).length+' / 7',btn('Gear','gear','link'))}
    <small>${s.hp} HP · ${s.atk} ATK · ${s.def} DEF · ${+s.attackSpeed.toFixed(2)} attacks/s</small>
    <div class="worn">${slots.map((slot,k)=>{
      const index=equipped[k],g=p.gear[index]
      return `<button data-owner="${id}" data-slot="${k}" data-do="${g?'item '+index:'slotGear '+k}" class="${g?'filled':''}">
        ${g?gearImage(g):'<strong>＋</strong>'}<small>${slot}</small>${g?'<b class="r'+g.rarity+'">'+(epicSet(g)?.name??rarities[g.rarity])+'</b>':''}</button>`
    }).join('')}</div>
    ${epicSets.filter(set=>s.sets[set.id]).map(set=>setBonuses(set,s.sets[set.id])).join('')||'<small>Equip 2, 3, 5 or 7 pieces of one Epic set to unlock stacking bonuses.</small>'}
    ${heading('Compatible gear',btn('Blacksmith ›','site 2','link'))}
    <p>Drag gear onto its slot or tap an empty slot to see matching items. Equipped items can be transferred.</p>
    <div class="gearGrid">${candidates||'<small>No other compatible gear. Tap an empty slot to find its recipe.</small>'}</div>`,equipmentBack,true)
}
function chooseSlot(slot){
  const id=gearTarget
  craftRole=roles.indexOf(heroFor(id).class)
  gearSlot=slot;quality=0;recipeIndex=0
  const matches=gearGrid(g=>g.slot===slot&&canEquip(p,g,id))
  if(!matches)return go(p.city[2]?'forge':'site 2')
  panel(copyName(id)+' · '+slots[slot],heading('Choose gear',btn('Blacksmith ›','forge','link'))+
    '<div class="gearGrid">'+matches+'</div>','equip '+id)
}
function gearDetails(index){
  const g=p.gear[index],id=gearTarget
  const recipients=id===null?ownedIds().filter(k=>canEquip(p,g,k)):[id]
  panel('Equipment',itemText(g)+'<p>'+gearDescription(g)+'</p>'+
    (epicSet(g)?setBonuses(epicSet(g),g.owner===null?0:stats(p,g.owner).sets[g.setId]):'')+
    (g.owner!==null?list('Equipped by '+copyName(g.owner),btn('Remove','unwear '+index+' '+g.owner,'sub')):'')+
    recipients.filter(k=>k!==g.owner).map(k=>{
      const current=p.gear[p.heroes[k].equipmentIds[g.slot]]
      return list(face(k)+copyName(k)+(current?'<p>Replaces '+gearName(current)+' · '+gearStats(current)+'</p>':''),
        action(g.owner===null?'Equip':'Transfer','wear '+index+' '+k))
    }).join('')+(!recipients.length?'<p>Requires '+classLabel(g)+'.</p>':''),
    id===null?'gear':'equip '+id)
}
const setStats={hp:'HP',atk:'ATK & healing',def:'Both defenses',speed:'Attack speed'}
function bossGearText(){
  const {damage,pulse,limit}=bossGearBonus
  return `Each qualifying piece gives its wearer +${damage*100}% damage to the boss and −${pulse*100}% damage taken from its ultimate. Max ${limit} pieces per hero.`
}
function setBonuses(set,count=0){
  return `<section class="setBonus" data-set="${set.id}">
    ${heading(set.name+' set',count?count+' / 7 equipped':'Cumulative bonuses')}
    <div>${set.bonuses.map(([stat,value],i)=>{
      const threshold=setMilestones[i],on=count>=threshold
      return `<div class="${on?'earned':''}"><small>${on?'✓ ':''}${threshold} pieces</small>
        <b>+${value}% ${setStats[stat]}</b></div>`
    }).join('')}</div></section>`
}
function forgePanel(){
  const wearer=roles[craftRole],choices=recipesFor(wearer,gearSlot)
  const set=quality===2?epicSets[craftSet]:null
  const bossFloors=set?epicSets.slice(1,set.tier+1).map(s=>s.floor).join(' · '):''
  const g={role:choices[recipeIndex],slot:gearSlot,rarity:quality,setId:set?.id}
  const cost=recipe(gearSlot,quality,g.setId,p.city[2])
  const locked=p.city[2]<quality+1
  const pieces=p.gear.filter(item=>item.slot===g.slot&&item.role===g.role&&item.rarity===quality&&item.setId===g.setId)
  const selectSet=set?`<div class="setPicker">${epicSets.map((option,i)=>
    `<button data-do="epicSet ${i}" aria-pressed="${i===craftSet}" style="--scene:url(${option.theme.art})">
      ${gearImage({...g,setId:option.id})}<span><b>${option.name}</b><small>Floor ${option.floor} · Base ${option.base}</small></span>
    </button>`).join('')}</div>`:''
  panel('Blacksmith · Lv. '+p.city[2],`
    <div class="between forgeTop"><div class="cluster filters">${rarities.map((r,i)=>
      btn(r+(i>=p.city[2]?' · Lv.'+(i+1):''),'quality '+i,'sub r'+i+(quality===i?' active':''))).join('')}</div>
      ${btn('Gear ›','gear','link')}</div>
    ${selectSet}
    ${rolePicker('craftRole',craftRole)}
    <div class="worn recipes">${slots.map((name,i)=>btn(gearImage({...g,role:i===gearSlot?g.role:wearer,slot:i})+'<small>'+name+'</small>','gearSlot '+i,gearSlot===i?'active':'')).join('')}</div>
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
      <div class="blueprint">${heading('Materials','Owned / needed')}${costLine(cost)}
        ${set?`<small>${keys[set.theme.material]} · Floor ${set.floor} · ${set.boss}<br>First clear +2 · Each replay +1</small>`:
          '<small>Find ore in the tower or the Material dungeon.</small>'}
        ${p.city[2]===4?'<small>Blacksmith Lv. 4 · 10% gold discount applied</small>':''}
        ${locked?btn('Requires Blacksmith Lv. '+(quality+1),'site 2','sub'):action('Forge · '+fmt(cost.gold)+' gold','craft',!canPay(p,cost))}
      </div>
    </div>`,'site 2',true)
  modal.classList.add('forgeView')
}
function alchemyPanel(){
  panel('Alchemy Workshop',`<p>Select a potion and HP threshold before battle. Living heroes automatically drink up to twice per battle from your shared stock.</p>`+
    Object.entries(potions).map(([k,v])=>`<div class="blueprint">${heading(v.name,'Owned · '+p[k])}
      <div class="itemInfo">${resourceIcon(k)}<p class="r${v.rarity}">${rarities[v.rarity]} · ${v.text}</p></div>${costLine(v.cost)}
      ${p.city[3]<v.lv?btn('Workshop Lv. '+v.lv+' required','site 3','sub'):action('Brew','brew '+k,!canPay(p,v.cost))}</div>`).join(''),'site 3')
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
