'use strict'
let craftSet=0,craftRole=1,recipeIndex=0,gearFilter=-1,gearTarget=null,chosenPotion,potionThreshold=20,equipmentBack='gear'
const lootIcon=id=>`<img alt="" src="assets/loot/${id}.webp">`
function resourceIcon(k){
  const source={acorns:'greenveil',tusks:'redrock',fangs:'fanghollow'}[k]
  if(source)return lootIcon(source+'/19')
  const id=potions[k]?.icon??({herbs:23,frost:21,ember:22,cores:17,shards:16,tomes:10})[k]
  return id===undefined?icon(icons[k]):lootIcon(id)
}
const resourceInfo={
  gold:'Ascension, city construction and crafting. Earn in the tower and Treasury.',
  gems:'Summon heroes. Earn from the Tower, Treasury, quests and achievements.',
  tonic:'Earn from quests. Tap + next to stamina to restore up to 60.',
  energy:'Spend 20 to enter a daily dungeon. Recover 1 every five minutes.',
  ore:'Blacksmith metal. Collect in the tower, Material dungeon, Market or Arcane Mine.',
  stone:'Build and upgrade facilities. Earn in the tower and Material dungeon.',
  tomes:'Train passive, active and ultimate skills. Collect in Material dungeon and the tower.',
  shards:'Ascension material. Run the Material dungeon or replay floors divisible by five.',
  ...Object.fromEntries(epicSets.map(set=>[set.theme.material,
    'Forge '+set.name+' Epic gear. Defeat '+set.boss+' on floor '+set.floor+'.'])),
  herbs:'Brew potions at the Alchemy Workshop. Earn on Tower and Material victories.'
}
const statNames={power:'Power',magicDef:'Magic DEF',cooldownReduction:'CDR %',speed:'ASPD %',atkPercent:'ATK %',atk:'ATK',def:'DEF',hp:'HP',physicalAtk:'Physical ATK',physicalDef:'Physical DEF',magicAtk:'Magic ATK',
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
const accessoryGuide='Tower wins only · 2% normally, 3% on floors ending in 5, 5% on bosses. Equal odds for either slot. Replays count.'
const regionGuide=()=>'<div class="gradeList">'+epicSets.map(set=>'<span>'+set.name+' · F'+(set.floor-9)+'–'+set.floor+'</span>').join('')+'</div>'
const pairText=set=>set.name+' pair · '+formatGearStats(Object.entries(set.pair))
function gearDescription(g){
  const set=epicSet(g)
  if(g.slot>=6)return set?pairText(set)+'<br>Floors '+(set.floor-9)+'–'+set.floor+' · '+accessoryGuide:'Legacy accessory'
  return (g.slot>=2?'Fits every class.':'Specialty · '+statNames[specialties[roles.indexOf(g.role)]])+ (set?' Part of the '+set.name+' set.':'')
}
const costLine=cost=>`<div class="costLine">${Object.entries(cost).map(([k,n])=>
  `<button data-do="stock ${k}" class="${p[k]<n?'short':''}">${resourceIcon(k)}${keys[k]} · ${fmt(p[k])} / ${fmt(n)} ${p[k]<n?"&middot; Find "+fmt(n-p[k]):"&rsaquo;"}</button>`).join('')}</div>`
const rolePicker=(cmd,active,all=false)=>`<div class="cluster filters">${all?btn('All',cmd+' -1','sub '+(active===-1?'active':'')):''}
  ${roles.map((name,i)=>btn(lootIcon(i)+name,cmd+' '+i,'sub '+(active===i?'active':''))).join('')}</div>`
function gearButton(g,index){
  return `<button class="gearTile" data-gear="${index}" data-do="item ${index}">
    ${itemText(g)}<small>${g.fresh?'NEW · ':''}${g.locked?'Locked · ':''}${g.owner===null?'Available':'On '+copyName(g.owner)}</small></button>`
}
const gearGrid=predicate=>p.gear.map((g,i)=>predicate(g)?gearButton(g,i):'').join('')
const gearView={tab:0,slot:-1,region:-1,rarity:-1,status:-1}
function gearSelect(key,title,options){
  const choices=[[-1,title],...options.map((name,i)=>[i,name]).filter(([,name])=>name)]
  return '<select aria-label="'+title+'" data-filter-gear="'+key+'">'+choices.map(([i,name])=>
    '<option value="'+i+'" '+(gearView[key]===i?'selected':'')+'>'+name+'</option>').join('')+'</select>'
}
document.addEventListener('change',e=>{
  const key=e.target.dataset.filterGear
  if(key){gearView[key]=Number(e.target.value);go('gear')}
})
function gearPanel(){
  gearTarget=null
  const {tab,slot,region,rarity,status}=gearView
  const items=gearGrid(g=>(gearFilter<0||gearClasses(g).includes(roles[gearFilter]))&&
    (!tab||(tab===2)===(g.slot>=6))&&(slot<0||slot===g.slot)&&(region<0||epicSet(g)===epicSets[region])&&
    (rarity<0||rarity===g.rarity)&&(status<0||[g.owner===null,g.owner!==null,g.locked,g.fresh][status]))
  panel('Gear',`${heading('Armory · '+p.gear.length,btn('Blacksmith ›','site 2','link'))}
    <div class="cluster filters">${['All gear','Core','Accessories'].map((name,i)=>btn(name,'gearTab '+i,'sub '+(tab===i?'active':''))).join('')}</div>
    <div class="cluster gearFilters">${gearSelect('slot','All slots',slots.map((name,i)=>!tab||(tab===2)===(i>=6)?name:null))}
    ${gearSelect('region','All regions',epicSets.map(s=>s.name))}${gearSelect('rarity','All rarities',rarities)}
    ${gearSelect('status','Any status',['Available','Equipped','Locked','New'])}</div>
    ${tab===2?'<p>'+accessoryGuide+'</p>'+regionGuide():''}
    ${rolePicker('gearFilter',gearFilter,true)}
    <p>Drag an item onto a hero or tap it to inspect and equip.</p>
    <div class="bench targets">${ownedIds().filter(id=>gearFilter<0||heroFor(id).class===roles[gearFilter]).map(id=>
      `<button class="portrait" data-owner="${id}" data-do="equip ${id}">${face(id)}<small>${copyName(id)}</small></button>`).join('')}</div>
    <div class="gearGrid">${items||'<p>No matching gear.</p>'}</div>`,'',true)
}
function heroEquipment(id){
  gearTarget=id
  const h=heroFor(id),s=stats(p,id)
  craftRole=roles.indexOf(h.class);recipeIndex=0
  const equipped=p.heroes[id].equipmentIds
  const candidates=gearGrid(g=>g.owner!==id&&canEquip(p,g,id))
  panel(copyName(id)+' · '+h.class,`
    ${heading('Equipment · '+equipped.filter(n=>n!==null).length+' / 8',btn('Gear','gear','link'))}
    <small>${s.hp} HP · ${s.atk} ATK · ${s.def} DEF · ${+s.attackSpeed.toFixed(2)} attacks/s</small>
    <div class="worn">${slots.map((slot,k)=>{
      const index=equipped[k],g=p.gear[index]
      return `<button data-owner="${id}" data-slot="${k}" data-do="${g?'item '+index:'slotGear '+k}" class="${g?'filled':''}">
        ${g?gearImage(g):'<strong>＋</strong>'}<small>${slot}</small>${g?'<b class="r'+g.rarity+'">'+(epicSet(g)?.name??rarities[g.rarity])+'</b>':''}</button>`
    }).join('')}</div>
    ${epicSets.filter(set=>s.sets[set.id]).map(set=>setBonuses(set,s.sets[set.id])).join('')||'<small>Equip 2, 3, 5 or 6 pieces of one Epic set to unlock stacking bonuses.</small>'}
    <p>${s.pair?'✓ '+pairText(epicSets.find(set=>set.id===s.pair)):'Match a Necklace and Ring from one region for HP and CDR.'}</p>
    ${heading('Compatible gear',btn('Blacksmith ›','site 2','link'))}
    <p>Drag gear onto its slot or tap an empty slot to see matching items. Equipped items can be transferred.</p>
    <div class="gearGrid">${candidates||'<small>No other compatible gear. Tap an empty slot to find its source.</small>'}</div>`,equipmentBack,true)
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
function previewGear(id,g,remove=false){
  const before=stats(p,id),items=p.gear.filter(x=>x.owner===id&&x.slot!==g.slot)
  if(!remove)items.push(g)
  const after=stats(p,id,items)
  const active=s=>epicSets.flatMap(set=>setMilestones.filter(n=>s.sets[set.id]>=n).map(n=>set.name+' ×'+n))
    .concat(s.pair?[epicSets.find(set=>set.id===s.pair).name+' pair']:[])
  const a=active(before),b=active(after)
  const changes=[...a.filter(x=>!b.includes(x)).map(x=>'Lost '+x),...b.filter(x=>!a.includes(x)).map(x=>'Active '+x)]
  const values=['power','hp','physicalAtk','magicAtk','healingPower','physicalDef','magicDef','criticalRate','attackSpeed','cooldownReduction']
    .filter(k=>after[k]!==before[k]).map(k=>statNames[k]+' '+(+before[k].toFixed(3))+' → '+(+after[k].toFixed(3)))
  return '<p>'+[...values,...changes].join(' · ')+'</p>'
}
function gearDetails(index){
  const g=p.gear[index],id=gearTarget
  if(g.fresh){delete g.fresh;save()}
  const ore=salvageOre(p,g)
  const recipients=id===null?ownedIds().filter(k=>canEquip(p,g,k)):[id]
  panel('Equipment',itemText(g)+'<p>'+gearDescription(g)+'</p>'+
    btn(g.locked?'Unlock':'Lock','gearLock '+index,'sub')+(ore?btn('Dismantle · +'+ore+' ore','salvage '+index,'sub'):'')+
    (g.slot<6&&epicSet(g)?setBonuses(epicSet(g),g.owner===null?0:stats(p,g.owner).sets[g.setId]):'')+
    (g.owner!==null?list('Equipped by '+copyName(g.owner)+previewGear(g.owner,g,true),btn('Remove','unwear '+index+' '+g.owner,'sub')):'')+
    recipients.filter(k=>k!==g.owner).map(k=>{
      const current=p.gear[p.heroes[k].equipmentIds[g.slot]]
      return list(face(k)+copyName(k)+previewGear(k,g)+(current?'<p>Replaces '+gearName(current)+' · '+gearStats(current)+'</p>':''),
        action(g.owner===null?'Equip':'Transfer','wear '+index+' '+k))
    }).join('')+(!recipients.length?'<p>Requires '+classLabel(g)+'.</p>':''),
    id===null?'gear':'equip '+id)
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
function forgePanel(){
  const wearer=roles[craftRole],choices=recipesFor(wearer,gearSlot)
  const set=quality===2?epicSets[craftSet]:null
  const bossFloors=set?epicSets.slice(1,set.tier+1).map(s=>s.floor).join(' · '):''
  const g={role:choices[recipeIndex],slot:gearSlot,rarity:quality,setId:set?.id}
  const cost=recipe(gearSlot,quality,g.setId,p.city[2])
  const locked=p.city[2]<quality+1
  const pieces=p.gear.filter(item=>sameRecipe(item,g))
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
      <div class="itemInfo">${resourceIcon(k)}<p class="r${v.rarity}">${rarities[v.rarity]} · ${v.text}</p></div>${costLine(v.cost)}${trackButton('brew:'+k)}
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
