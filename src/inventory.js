'use strict'
let bagTab='All',bagSearch='',stockBack='inventory',bagScroll=0
const walletKeys=['gold','gems','energy']
const bagCategories=['Wallet','Materials','Consumables','Fragments']
const materialKeys=['ore','stone','herbs','tomes','shards',...chapters.map(c=>c.material)]
function bagEntries(){
  const entries=[]
  for(const [type,ids] of Object.entries({Wallet:walletKeys,Materials:materialKeys,Consumables:['tonic',...Object.keys(potions)]})){
    for(const key of ids)entries.push({key,type,name:keys[key],qty:p[key],art:resourceIcon(key),
      rank:potions[key]?.rarity??(chapters.some(c=>c.material===key)?2:['tonic','shards','tomes'].includes(key)?1:0)})
  }
  for(const id of ownedIds()){
    const h=heroFor(id)
    entries.push({key:'frag-'+id,id,type:'Fragments',name:h.name+' fragment',qty:p.fragments[h.id]||0,art:face(id),rank:h.originStar})
  }
  return entries
}
function updateBag(){
  p.bag??={favorites:[],seen:[],fresh:[],sort:'Name',hide:false}
  const bag=p.bag
  const initial=!bag.initialized
  for(const item of bagEntries()){
    if(item.qty&&item.type!=='Wallet'&&!bag.seen.includes(item.key)){
      bag.seen.push(item.key)
      if(!initial)bag.fresh.push(item.key)
    }
  }
  bag.initialized=true
}
function renderBag(){
  const bag=p.bag,fav=k=>bag.favorites.includes(k)
  const items=bagEntries().filter(it=>(bagTab==='All'||it.type===bagTab||bagTab==='Favorites'&&fav(it.key))&&
    (!bag.hide||it.qty)&&it.name.toLowerCase().includes(bagSearch.trim().toLowerCase()))
  const by=bag.sort==='Quantity'?'qty':bag.sort==='Rarity'?'rank':null
  items.sort((a,b)=>{
    const category=bagTab==='All'?bagCategories.indexOf(a.type)-bagCategories.indexOf(b.type):0
    return category||Number(fav(b.key))-Number(fav(a.key))||(by?b[by]-a[by]:0)||a.name.localeCompare(b.name)
  })
  $('#bagItems').innerHTML=items.map(it=>btn(it.art+'<strong>'+fmt(it.qty)+'</strong><span>'+it.name+'</span>'+
    (fav(it.key)?'<b>★</b>':'')+(bag.fresh.includes(it.key)?'<em>NEW</em>':''),
    'stock '+it.key,'bagTile rank'+it.rank+(it.qty?'':' emptyStock'))).join('')||
    '<p>'+(bagTab==='Favorites'&&!bag.favorites.length?'Open an item and tap Favorite to keep it here.':'No matching items. Try another search or show empty stacks.')+'</p>'
}
function inventoryPanel(){
  const bag=p.bag
  panel('Inventory','<div class="bagTools"><input type="search" id="bagSearch" aria-label="Search inventory" placeholder="Search items">'+
    '<select id="bagOrder" aria-label="Sort inventory">'+['Name','Quantity','Rarity'].map(k=>'<option>'+k+'</option>').join('')+'</select>'+
    '<label><input type="checkbox" id="bagHide" '+(bag.hide?'checked':'')+'> Hide empty</label>'+btn('Gear ›','gear','sub')+'</div>'+
    '<nav class="bagTabs">'+['All',...bagCategories,'Favorites'].map(k=>btn(k,'bagTab '+k,k===bagTab?'selected':'')).join('')+'</nav>'+
    '<div id="bagItems"></div>','',true)
  modal.classList.add('bagView')
  $('#bagSearch').value=bagSearch
  $('#bagOrder').value=bag.sort
  $('#bagSearch').oninput=e=>{bagSearch=e.target.value;renderBag()}
  $('#bagOrder').onchange=e=>{bag.sort=e.target.value;save();renderBag()}
  $('#bagHide').onchange=e=>{bag.hide=e.target.checked;save();renderBag()}
  renderBag()
  $('#bagItems').scrollTop=bagScroll
}
function stockPanel(k){
  const it=bagEntries().find(it=>it.key===k)
  if(!it)return go('inventory')
  const bag=p.bag,set=epicSets.find(s=>s.theme.material===k),dose=potions[k]
  if(bag.fresh.includes(k)){bag.fresh=bag.fresh.filter(id=>id!==k);save()}
  const sources=[],uses=[]
  const link=(label,cmd)=>btn(label+' ›',cmd,'sub')
  const floor=n=>link('Floor '+n+(n>nextFloor(p)?' · Continue at '+nextFloor(p):''),'browse '+Math.min(n,nextFloor(p)))
  const shop=(id,cmd)=>p.city[id]?cmd:'site '+id
  if(set){
    sources.push(floor(set.floor),link('Journey chests','qchapter '+(set.tier-1)))
    uses.push(link(set.name+' gear','stockForge '+(set.tier-1)))
  }
  if(materialKeys.includes(k)&&!set){
    sources.push(k==='tomes'||k==='shards'?link('Arcane Library','supply 2'):link('Ancient Quarry','supply 0'),floor(k==='shards'?5:k==='tomes'?3:1))
    if(['ore','stone'].includes(k))sources.push(link('Arcane Mine',shop(4,'mine')))
    if(k==='ore')sources.push(link('Market','site 7'))
  }
  if(k==='gold'||k==='gems')sources.push(link('Treasury','supply 1'),link('Tower','challenge'),link('Quest Journal','quests'))
  if(k==='ore'||k==='gold')uses.push(link('Blacksmith','forge'))
  if(['gold','stone','ore'].includes(k))uses.push(link('City upgrades','overview'))
  if(['shards','tomes','gold'].includes(k))uses.push(link('Heroes','heroes'))
  if(k==='gems')uses.push(link('Summon','summon'))
  if(k==='herbs'||dose)(dose?sources:uses).push(link('Alchemy Workshop',shop(3,'alchemy')))
  if(it.id!==undefined){
    sources.push(link('Summon','summon'))
    uses.push(link('Resonance','resonate '+it.id),link('Hero Fusion · Choose hero','heroes'),
      btn('Dismantle 1 · +'+it.rank*3+' shards','dismantle '+it.id,'sub',!it.qty))
  }
  if(k==='energy'){sources.push(link('Stamina Tonic','stock tonic'));uses.push(link('Daily dungeons','dailies'))}
  if(k==='tonic'){
    sources.push(link('Second Wind','qtab Daily'),link('First Steps','qchapter 0'))
    const gain=Math.min(60,staminaCap-p.energy)
    uses.push(action('Use 1 · +'+gain+' stamina','drinkTonic',!p.tonic||gain<=0))
    if(p.tonic>=2&&p.energy<staminaCap-60)uses.push(btn('Use 2 · +'+Math.min(120,staminaCap-p.energy)+' stamina','drinkTonic 2','sub'))
  }
  if(dose)uses.push(btn(p.defaultPotion===k?'Clear default':'Set as battle default','defaultDose '+k,'gold')+
    '<small>Selected before battle when stocked. You can switch it off before each fight.</small>')
  const note=resourceInfo[k]||(dose?rarities[dose.rarity]+' · '+dose.text:'Use for matching Resonance or select a hero and open Hero Fusion to grant EXP.')
  panel(it.name,'<div class="stockHero">'+it.art+'<div>'+heading(it.type,'× '+fmt(it.qty))+'<p>'+note+'</p></div></div>'+
    '<div class="cluster">'+btn(bag.favorites.includes(k)?'★ Favorited':'☆ Favorite','favorite '+k,'sub')+
    (it.id===undefined&&!walletKeys.includes(k)?btn('Track amount','amount '+k,'sub'):'')+'</div>'+
    '<h3>Where to obtain</h3><div class="cluster">'+sources.join('')+'</div><h3>Used for</h3><div class="cluster">'+uses.join('')+'</div>',stockBack)
}
function inventoryAction(cmd,key){
  if(cmd==='bagTab'){bagTab=key;bagScroll=0;return go('inventory')}
  if(cmd==='stock'){
    if(page==='inventory')bagScroll=$('#bagItems').scrollTop
    if(page!=='stock')stockBack=page==='site'||page==='plot'?'site '+currentSite:
      ['forge','alchemy','prepare','overview','targets'].includes(page)?page:'inventory'
  }
  if(cmd==='favorite'){
    const favorites=p.bag.favorites
    p.bag.favorites=favorites.includes(key)?favorites.filter(k=>k!==key):[...favorites,key]
    save()
  }
  if(cmd==='defaultDose'){
    p.defaultPotion=p.defaultPotion===key?null:key
    chosenPotion=undefined
    save()
  }
  if(cmd==='drinkTonic'||cmd==='confirmTonic'){
    const count=key==='2'?2:1,loss=p.energy+60*count-staminaCap
    if(p.tonic<count||loss>=60)return go('stock tonic')
    if(cmd==='drinkTonic'&&loss>0)return panel('Use Stamina Tonic?', '<p>Restore '+(staminaCap-p.energy)+' stamina. The remaining '+loss+' will be lost at the cap.</p>'+action('Use '+count+' tonic'+(count===2?'s':''),'confirmTonic'+(count===2?' 2':'')),'stock tonic')
    p.energy=Math.min(staminaCap,p.energy+60*count);p.tonic-=count;save();key='tonic'
  }
  if(cmd==='stockForge'){craftSet=Number(key);quality=2;recipeIndex=0;smithBack='inventory';return go('forge')}
  if(cmd==='supply'){tier=dailyTier(p);return go('daily '+key)}
  if(cmd==='amount'){
    page='amount'
    return panel(keys[key],'<label>Target quantity <input type="number" id="targetQty" min="1" max="999999" value="'+(p[key]+1)+'"></label>'+action('Track item','trackAmount '+key),'stock '+key)
  }
  page='stock'
  stockPanel(key)
}
