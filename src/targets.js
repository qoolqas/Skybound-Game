'use strict'
// Store recipe parameters, never a snapshot of changing material prices.
function trackButton(key){
  return btn(p.targets.includes(key)?'★ Tracked':'☆ Track','pin '+key,'pinTarget')
}
function recipeKey(){
  return ['forge',gearSlot>=2?0:craftRole,gearSlot,recipeIndex,quality,quality===2?craftSet:0].join(':')
}
function describeTarget(key,book){
  const [kind,a,b,c,d,e]=key.split(':'),i=Number(a),v=p.heroes[i]
  let name,cmd,cost,gate='',done=false
  switch(kind){
    case 'quest':{
      const q=book.find(q=>String(q.id)===a)
      if(!q||q.claimed)return null
      return {key,name:q.name,cmd:'trackedQuest '+a,progress:q.done?'Ready to claim':fmt(q.value)+' / '+fmt(q.target),ready:q.done}
    }
    case 'site':{
      if(p.city[i]>=Number(b)||p.construction?.[i]?.level>=Number(b))return null
      name=facilities[i][0]+' Lv. '+b;cmd='site '+i;cost=buildingCost(p,i)
      const req=requirement(i,p.city[i])
      if(i&&p.city[0]<req)gate='Town Hall Lv. '+req
      else if(!hasDistrict(p,siteDistrict[i]))gate=districts[siteDistrict[i]].name
      break
    }
    case 'forge':{
      if(Number(b)>=6)return null
      const rarity=Number(d),slot=Number(b),set=epicSets[e],role=recipesFor(roles[i],slot)[c]
      name=rarities[rarity]+' · '+gearName({rarity,slot,role,setId:set.id})
      cmd='trackedForge '+key;cost=recipe(slot,rarity,set.id,p.city[2])
      if(p.city[2]<rarity+1)gate='Blacksmith Lv. '+(rarity+1)
      break
    }
    case 'brew':
      name=keys[a];cmd=p.city[3]?'alchemy':'site 3';cost=potions[a].cost
      if(p.city[3]<potions[a].lv)gate='Workshop Lv. '+potions[a].lv
      break
    case 'ascend':
      if(!v||v.ascensionRank>=Number(b))return null
      name=copyName(i)+' · A'+b;cmd='hero '+i;cost=ascensionCost(v)
      break
    case 'train':{
      if(!v||v.skillLevels[b]>=Number(c))return null
      const training=trainingCost(v,b)
      name=copyName(i)+' · '+b+' Lv. '+c;cmd='hero '+i;cost={tomes:training.tomes}
      if(v.level<training.heroLevel)gate='Hero Lv. '+training.heroLevel
      break
    }
    case 'item':
      name=keys[a];cost={[a]:Number(b)};cmd='stock '+a;done=p[a]>=Number(b)
      break
    default:return null
  }
  const ready=!gate&&canPay(p,cost)
  const progress=done?'Collected':ready?'Ready':gate||Object.entries(cost).filter(([k,n])=>p[k]<n).map(([k,n])=>keys[k]+' '+fmt(p[k])+'/'+fmt(n)).join(' · ')
  return {key,name,cost,cmd,gate,progress,ready}
}
function trackedRows(book=questBook(p)){
  return (p.targets||[]).map(key=>describeTarget(key,book)).filter(Boolean)
}
function updateTargets(book){
  p.targets??=[]
  const rows=p.targets.length?trackedRows(book):[]
  p.targets=rows.map(t=>t.key)
  $('#targetToggle').textContent='Goals '+rows.length+'/3'
  $('#cityGoals').hidden=!rows.length||!!p.hideGoals
  $('#cityGoals').innerHTML=rows.map(t=>btn('<b>'+t.name+'</b><small>'+t.progress+'</small>','targets',t.ready?'ready':'')).join('')
}
function targetPanel(){
  page='targets'
  panel('Tracked goals · '+p.targets.length+' / 3','<p>Track quests, materials, recipes, city upgrades or hero growth. Goals share your stock and do not reserve items.</p>'+
    trackedRows().map(t=>'<section class="blueprint">'+heading(t.name,t.gate||t.progress)+
      (t.cost?costLine(t.cost):'')+'<div class="cluster">'+action('Go',t.cmd)+btn('Remove','unpin '+t.key,'sub')+'</div></section>').join('')+
    '<div class="cluster">'+btn('Quests','quests','sub')+btn('Inventory','inventory','sub')+btn('City overview','overview','sub')+
    btn(p.hideGoals?'Show on map':'Hide on map','hideGoals','sub')+'</div>')
}
function targetAction(cmd,key){
  if(cmd==='targets')return targetPanel()
  if(cmd==='hideGoals'){p.hideGoals=!p.hideGoals;save();return targetPanel()}
  if(cmd==='trackedForge'){
    const [,role,slot,variant,rarity,set]=key.split(':').map(Number)
    craftRole=role;gearSlot=slot;recipeIndex=variant;quality=rarity;craftSet=set;smithBack='targets'
    return go('forge')
  }
  if(cmd==='trackedQuest'){
    const q=questBook(p).find(q=>String(q.id)===key)
    if(!q)return targetPanel()
    questTab=q.tab;questFilter='All'
    if(q.chapter!==undefined)questChapter=q.chapter
    questPanel()
    modal.querySelector('[data-do="'+(q.done?'claim ':'qgo ')+key+'"]')?.scrollIntoView({block:'center'})
    return
  }
  if(cmd==='trackAmount'){
    const input=$('#targetQty')
    if(!input.value||!input.reportValidity())return
    p.targets=p.targets.filter(t=>!t.startsWith('item:'+key+':'))
    key='item:'+key+':'+input.valueAsNumber
  }
  const removing=p.targets.includes(key)
  if(removing)p.targets=p.targets.filter(t=>t!==key)
  else if(cmd!=='unpin'){
    if(p.targets.length>=3)return panel('Three goals tracked','<p>Remove a goal to make room for another.</p>'+action('Manage goals','targets'))
    p.targets.push(key)
  }
  save()
  if(cmd!=='pin')return targetPanel()
  document.querySelectorAll('[data-do="pin '+key+'"]').forEach(el=>el.textContent=removing?'☆ Track':'★ Tracked')
  toast(removing?'Goal removed':'Tracking · '+p.targets.length+' / 3')
}
