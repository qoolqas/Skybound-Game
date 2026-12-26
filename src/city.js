
'use strict'
const town=$('#town'),mapView=$('#mapView'),mapWorld=$('#map')
// Set false to restore the fountain after Christmas.
const christmasCapital=true
// Coordinates are in the native 1672 × 941 map. Indices are stable facility IDs.
// Each compound has a distinct centre, footprint and street entrance.
const points=[
  [1058,161],[639,325],[572,176],[1027,326],[179,190],
  [699,181],[1494,190],[296,216],[1375,210]
]
const footprints=[[223,171],[200,83],[119,132],[210,85],[137,128],[104,125],[137,128],[101,103],[111,116]]
const siteArt=(i,lv,night=false)=>'assets/capital/'+i+'-'+(lv||1)+(night?'-night':'')+'.webp'
const position=([x,y])=>'left:'+x/16.72+'%;top:'+y/9.41+'%'
const siteOpen=i=>hasDistrict(p,siteDistrict[i])
const districtInfo=['Arcane Mine · Market','Hero Lodge · Airship Dock','Scenic terrace · No facilities yet']
function districtPanel(){
  page='districts'
  panel('City districts','<p>Each facility has a permanent home. Visit a district to see its grounds.</p>'+
    districts.map((d,k)=>list('<b>'+d.name+'</b><br><small>'+districtInfo[k]+'</small>',
      btn(hasDistrict(p,k)?'Visit':'F'+d.floor+' · Hall Lv. '+d.hall,'district '+k,'sub'))).join('')+
    '<p>Morning, day, dusk and night repeat every '+cityCycleMinutes+' minutes. Select a hero in town to follow them.</p>','overview')
}
function visitDistrict(k){
  if(town.hidden)enterCity()
  modal.close()
  centerAt([[222,266],[1450,266],[836,675]][k])
  if(hasDistrict(p,k))return
  const d=districts[k]
  page='district'
  panel(d.name,'<p>Open the bridge to build here · '+districtInfo[k]+'</p>'+costLine(d.cost)+
    '<small>Clear F'+d.floor+' · Town Hall Lv. '+d.hall+'</small>'+
    (p.clear<d.floor?btn('Clear F'+d.floor+' · Tower ›','challenge','sub'):
      p.city[0]<d.hall?btn('Town Hall Lv. '+d.hall+' required','site 0','sub'):action('Expand territory','expand '+k,!canPay(p,d.cost))),'districts')
}
function openDistrict(k){
  if(!expandCity(p,k))return toast('Check Tower progress, Town Hall and materials')
  save()
  visitDistrict(k)
  toast(districts[k].name+' · '+districtInfo[k])
}
function locatePlot(){
  for(let n=0;n<points.length;n++){
    locateIndex=(locateIndex+1)%points.length
    if(!p.city[locateIndex]&&!p.construction?.[locateIndex])return selectPlot(locateIndex)
  }
  cityOverview()
}
let zoomLevel=1,drag=null

let plotIndex=-1,currentSite=0,mineIndex=1
const canDevelop=i=>!p.construction?.[i]&&p.city[i]<4&&!buildingGate(p,i)&&canPay(p,buildingCost(p,i))
function siteEffect(i,lv){
  if(!lv)return 'Not built'
  return ['City cap '+lv,'ATK +'+lv*5+'%',['','Normal gear','Rare + Epic F1–30','Epic through F60','Epic F61+ · −10% gold'][lv],
    'Starting MP +'+lv*10,Math.ceil(lv*.75)+' workers · +'+lv*10+'% yield','HP +'+lv*5+'%',
    'Hero EXP +'+lv*5+'%',lv*4+' ore / 500 gold','Tower gold +'+lv*10+'%'][i]
}
function activeJobs(){
  return Object.values(p.heroes).filter(h=>h.mine).map(h=>h.mine).sort((a,b)=>a.end-b.end)
}
function mineSummary(jobs){
  if(!jobs.length)return 'Idle'
  const ready=jobs.filter(job=>job.end<=Date.now()).length
  return ready?ready+' ready':shiftTime(jobs[0])
}
function siteBadge(i,goals,awards){
  const marks=[]
  if(canDevelop(i))marks.push('↑')
  if(i===4)marks.push('<small data-mine-clock>'+mineSummary(activeJobs())+'</small>')
  if(i===2&&goals.some(t=>t.key.startsWith('forge:')))marks.push('Forge')
  if(i===3&&goals.some(t=>t.key.startsWith('brew:')))marks.push('Brew')
  if(awards.has('site '+i)||awards.has(({2:'forge',3:'alchemy',4:'mine'})[i]))marks.push('◆')
  return marks.length?'<b class="siteBadge">'+marks.join(' ')+'</b>':''
}
function collectButton(){
  return action('Collect All','collectMine',!activeJobs().some(job=>job.end<=Date.now()))
}
function updateCityTimers(){
  settleConstruction()
  updateBuildClocks()
  if(!town.hidden)updateLight()
  if(!p.city[4]||!$('#arena').hidden)return
  const jobs=activeJobs()
  for(const el of document.querySelectorAll('[data-mine-clock]'))el.textContent=mineSummary(jobs)
  const collect=modal.querySelector('[data-do="collectMine"]')
  if(collect)collect.disabled=!jobs.some(job=>job.end<=Date.now())
  if(page==='mine')for(const el of modal.querySelectorAll('[data-shift]')){
    const id=el.dataset.shift
    if(p.heroes[id].mine.end<=Date.now())modal.querySelector('[data-do="repeatMine '+id+'"]').disabled=false
  }
}
function cityOverview(){
  page='overview'
  const jobs=activeJobs(),available=facilities.filter((_,i)=>canDevelop(i)).length
  const tired=ownedIds().filter(id=>p.heroes[id].fatigue>=100).length
  panel('City Overview',`<div class="cityTotals">
    ${btn('<b>'+available+'</b> Build or upgrade','site '+Math.max(0,facilities.findIndex((_,i)=>canDevelop(i))))}
    ${btn('<b>'+questBook(p).filter(canClaimQuest).length+'</b> Rewards ready','quests')}
    ${btn('<b>'+tired+'</b> Exhausted heroes','heroes')}
    ${btn('<b>'+p.targets.length+' / 3</b> Tracked goals','targets')}</div>
    ${p.city[4]?'<div class="cluster">'+btn('Mine · '+jobs.length+'/'+mineSlots(p)+' · <small data-mine-clock>'+mineSummary(jobs)+'</small>','mine','sub')+collectButton()+'</div>':''}
    <div class="between"><small>↑ Ready to build · Tower F${p.clear} cleared</small>${btn(p.hideIndicators?'Show indicators':'Hide indicators','indicators','link')}</div>
    ${btn('City districts · West, East & South','districts','sub')}
    <div class="cityGrid">${facilities.map(([name],i)=>btn('<img alt="" src="'+siteArt(i,p.city[i]||1)+'"><span><b>'+name+'</b><small>'+siteEffect(i,p.city[i])+'</small></span><strong>'+
      (p.construction?.[i]?'<small data-build="'+i+'"></small>':(canDevelop(i)?'↑ ':'')+(p.city[i]?'Lv. '+p.city[i]:'Build'))+'</strong>','site '+i,canDevelop(i)?'available':'')).join('')}</div>`,'',true)
}
function cityAction(cmd,i){
  if(cmd==='overview')return cityOverview()
  if(cmd==='indicators'){p.hideIndicators=!p.hideIndicators;save();return cityOverview()}
  if(cmd==='collectMine'){
    const loot=collectFinished(p)
    toast('Collected '+loot.ore+' ore · '+loot.stone+' stone')
  }
  if(cmd==='autoMine'){
    const ids=autoWorkers(p,i).filter(id=>startMining(p,id,i))
    toast(ids.length+' reserves assigned')
  }
  if(cmd==='repeatMine'){
    const h=p.heroes[i]
    if(h.mine){
      if(h.mine.end>Date.now())return
      recallMiner(p,i)
    }
    toast(startMining(p,i,h.lastShift)?copyName(i)+' started another shift':'Check fatigue, party and available slots')
  }
  save()
  return page==='overview'?cityOverview():miningPanel()
}
const bubble=$('#siteActions')
// All five capital paintings share the same camera. Cut along roads and
// garden walls so each construction level can change independently.
const parcels={
  0:'60% 0,100% 0,100% 61%,66% 61%,62% 52%,60% 36%',
  1:'0 61%,19% 61%,20% 59%,28% 59%,29% 61%,35% 61%,43% 75%,43% 100%,0 100%',
  2:'0 0,27% 0,27% 28%,25% 34%,23% 61%,0 61%',
  3:'65% 61%,79% 61%,81% 57%,86% 57%,88% 61%,100% 61%,100% 100%,56% 100%,56% 77%',
  5:'27% 19%,40% 19%,41% 49%,35% 61%,23% 61%,25% 34%,27% 28%'
}
let paintedLevels=''
function paintCity(){
  const levels=p.city.join(',')
  if(levels===paintedLevels)return
  paintedLevels=levels
  $('#oldTown').innerHTML=['day','night'].map(time=>{
    const layer=(level,clip='')=>'<img src="assets/capital/'+time+level+'.webp" alt="" draggable="false" style="'+(clip?'clip-path:polygon('+clip+')':'')+'">'
    // Keep the daylight scenery and take only the tree and gifts from the seasonal painting.
    const tree='polygon(49% 26%,52% 26%,52% 31%,54% 36%,53% 36%,55% 42%,54% 42%,56% 46%,55% 47%,56.5% 51%,55% 51%,57% 56%,56% 56%,58% 59%,58% 63%,55% 67%,51% 69%,46% 67%,43% 63%,43% 59%,45% 56%,44% 56%,46% 51%,44% 51%,46% 47%,45% 46%,47% 42%,46% 42%,48% 36%,47% 36%,49% 31%)'
    const day=time==='day'
    const base=!christmasCapital?layer(0):(day?layer(0):'')+
      '<img src="assets/capital/night-christmas.jpg" alt="" draggable="false" style="'+(day?'clip-path:'+tree:'')+'">'
    return '<div class="'+time+'">'+base+Object.entries(parcels).map(([i,shape])=>p.city[i]?layer(p.city[i],shape):'').join('')+'</div>'
  }).join('')
  $('#outskirts').innerHTML=[4,7,6,8].filter(i=>p.city[i]).map(i=>{
    const style=siteStyle(i)
    return '<img alt="" src="'+siteArt(i,p.city[i])+'" style="'+style+'">'+
      '<img class="night" alt="" src="'+siteArt(i,p.city[i],true)+'" style="'+style+'">'
  }).join('')
}
function siteStyle(i){
  const [w,h]=footprints[i]
  return position(points[i])+';width:'+w/16.72+'%;height:'+h/9.41+'%'
}
// Keep the building tappable when its caption slides behind the activity menu.
const siteCaptions=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('obscured',entry.intersectionRatio<.99)
},{root:mapView,rootMargin:'0px -2px 0px -72px',threshold:.99})
function updateMap(book=questBook(p)){
  paintCity()
  const ready=trackedRows(book).filter(t=>t.ready)
  const awards=new Set(book.filter(canClaimQuest).map(q=>q.go))
  $('#districtLayer').innerHTML=districts.slice(0,2).map((d,k)=>hasDistrict(p,k)?'':
    '<div class="mist" style="'+position([[211,263],[1461,263]][k])+'"></div><button class="pin boundary" style="'+position([[422,271],[1250,271]][k])+'" data-do="district '+k+'">+ '+d.name+'</button>').join('')
  $('#sites').innerHTML=points.map((_,i)=>{
    if(!siteOpen(i))return ''
    const built=p.city[i],job=p.construction?.[i]
    const label=job?'⚒ <small data-build="'+i+'"></small>':built?facilities[i][0]+' · '+built:'+ '+facilities[i][0]
    return `<button class="${built||job?'siteBuilding':'plot'} ${job?'buildingNow':''}" data-do="plot ${i}" style="${siteStyle(i)}">
      <span>${label}</span>
      ${built&&!job&&!p.hideIndicators?siteBadge(i,ready,awards):''}</button>`
  }).join('')+'<button class="pin gate" data-do="tower">Skybound Spire · Floor '+nextFloor(p)+'</button>'
  siteCaptions.disconnect()
  for(const label of document.querySelectorAll('#sites span'))siteCaptions.observe(label)
  updateLight()
  updateBuildClocks()
}
function updateBuildClocks(){
  for(const el of document.querySelectorAll('[data-build]')){
    const job=p.construction?.[el.dataset.build]
    el.textContent=job?Math.max(0,Math.ceil((job.end-Date.now())/1000))+'s':'Done'
  }
}
function settleConstruction(){
  if(!p.construction)return
  const done=completeSites(p)
  if(!done.length)return
  save()
  if(plotIndex>=0&&!modal.open)selectPlot(plotIndex)
  if(modal.open){
    if(page==='site'&&(done.includes(0)||done.includes(currentSite)))showFacility(currentSite)
    if(page==='overview')cityOverview()
    if(page==='prepare'&&done.includes(3))go('prepare')
  }
  if(!town.hidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(const i of done){
      const el=$('[data-do="plot '+i+'"] span')
      el?.animate([{transform:'translateX(-50%) scale(1.15)',color:'#fff'},{transform:'translateX(-50%)'}],550)
    }
  }
  if(!town.hidden&&$('#arena').hidden)toast(done.map(i=>facilities[i][0]+' Lv. '+p.city[i]).join(' · '))
}
function closePlot(){
  if(plotIndex<0)return
  plotIndex=-1
  bubble.hidden=true
  bubble.innerHTML=''
  updateMap()
}
function enterCity(){
  if(typeof tutorial!=='undefined')tutorial.returnCity()
  followId=null
  const completed=completeSites(p)
  modal.close()
  $('#home').hidden=false
  $('#home').classList.remove('spireMode')
  $('#towerModes').hidden=true
  town.hidden=false
  closePlot()
  updateMap()
  zoomMap(0)
  if(completed.length)save()
  if(innerWidth<600)centerAt([points[0][0],275])
}
function towerLobby(){
  followId=null
  closePlot()
  town.hidden=true
  $('#home').classList.add('spireMode')
  $('#dailyPrice').textContent=dailyCost+' stamina'
  $('#towerModes').hidden=false
}
function positionBubble(){
  if(plotIndex<0)return
  const node=$('[data-do="plot '+plotIndex+'"]')
  const r=node.getBoundingClientRect()
  const x=r.left+r.width/2,y=r.top+r.height/2
  const bottom=$('#town .zoom').getBoundingClientRect().top-8
  bubble.style.maxHeight=Math.max(100,bottom-8)+'px'
  const left=clamp(x-bubble.offsetWidth/2,8,innerWidth-bubble.offsetWidth-8)
  bubble.style.left=left+'px'
  bubble.style.setProperty('--tip',clamp(x-left,20,bubble.offsetWidth-20)+'px')
  const above=r.top>bubble.offsetHeight+18||r.bottom+8+bubble.offsetHeight>bottom&&y>bottom/2
  bubble.classList.toggle('below',!above)
  bubble.style.top=clamp(above?r.top-bubble.offsetHeight-8:r.bottom+8,8,bottom-bubble.offsetHeight)+'px'
}
function selectPlot(i){
  if(!points[i])return
  if(!siteOpen(i))return visitDistrict(siteDistrict[i])
  followId=null
  modal.close()
  if(i===2)smithBack=''
  page='plot'
  plotIndex=i
  const r=$('[data-do="plot '+i+'"]').getBoundingClientRect()
  if(r.left<50||r.right>innerWidth-10||r.top<100||r.bottom>innerHeight-110)centerAt(points[i])
  bubble.hidden=false
  bubble.innerHTML=facilityContent(i,true)
  positionBubble()
}
function buildPlot(i){
  if(plotIndex===i)startConstruction(i)
}
function startConstruction(i){
  if(!siteOpen(i))return visitDistrict(siteDistrict[i])
  if(!buildSite(p,i,Date.now()))return toast(buildingGate(p,i)||'Check materials and city level')
  save()
  if(plotIndex>=0)selectPlot(i)
  else go(page==='prepare'?'prepare':'site '+i)
}
function facilityContent(i,onMap=false){
  currentSite=i
  const [title,id,text]=facilities[i],lv=p.city[i]
  const required=requirement(i,lv),floor=lv<4?buildingFloor(i,lv):0
  let extra=''
  if(i===4&&lv)extra=action('Manage miners','mine')
  if(i===7&&lv)extra=btn('Buy '+lv*4+' ore · 500 gold','buy','sub')
  if(i===2&&lv)extra=action('Craft gear','forge')
  if(i===3&&lv)extra=action('Brew potions','alchemy')
  if(i===6&&lv)extra=btn('View heroes','heroes','sub')
  if(i===1&&lv)extra=btn('Formation','formation','sub')
  const pending=p.construction?.[i]
  const control=pending?'<b>Building · <small data-build="'+i+'"></small></b>':lv>=4?'<b>Max level</b>':
    !siteOpen(i)?btn('Open '+districts[siteDistrict[i]].name,'district '+siteDistrict[i],'gold'):
    p.clear<floor?btn('Clear F'+floor+' · Tower ›','challenge','sub'):
    i&&p.city[0]<required?btn('Town Hall Lv. '+required+' required',onMap?'plot 0':'site 0','sub'):
    btn(lv?'Upgrade':'Build',(onMap?'develop ':'build ')+i,extra?'sub':'gold',!canPay(p,buildingCost(p,i)))
  return `${onMap?'<div class="between"><b>'+(lv?'Lv. '+lv:'Building preview')+'</b>'+btn('×','hidePlot','x')+'</div>':''}
    <small>${siteDistrict[i]===-1?'Capital':districts[siteDistrict[i]].name}${lv<4&&floor?' · Clear F'+floor+(i?' · Hall Lv. '+required:''):''}</small>
    <div class="facility row"><img src="${siteArt(i,lv||1)}" alt=""><div><h3>${onMap?title:lv?'Level '+lv:'Undeveloped'}</h3><p>${text}</p></div></div>
    ${lv>0&&lv<4?'<div class="evolution"><img src="'+siteArt(i,lv)+'" alt=""> → <img src="'+siteArt(i,lv+1)+'" alt=""> Lv. '+(lv+1)+'</div>':''}
    ${lv<4&&!pending?'<small>Construction · '+buildSeconds[lv]+'s</small>'+'<div class="sitePreview">'+siteEffect(i,lv)+' → '+siteEffect(i,lv+1)+'</div>'+costLine(buildingCost(p,i))+trackButton('site:'+i+':'+(lv+1)):''}
    <div class="cluster">${control}${extra}${!i?btn('Territory','districts','sub'):''}</div>`
}
function showFacility(i){
  panel(facilities[i][0],facilityContent(i),i===2?smithBack:'')
}
mapView.addEventListener('scroll',positionBubble)
window.addEventListener('resize',()=>{if(plotIndex>=0)requestAnimationFrame(positionBubble)})
function miningPanel(index=mineIndex){
  mineIndex=index
  const miners=ownedIds().filter(id=>p.heroes[id].mine)
  const full=miners.length>=mineSlots(p)
  const candidates=autoWorkers(p,index)
  panel('Arcane Mine',`${heading('Workers '+miners.length+' / '+mineSlots(p),rich({ore:p.ore,stone:p.stone}))}
    <small>Miners are unavailable for Tower and Daily in every preset. Swap them out to fight. Recall early for partial rewards, or collect after the shift.</small>
    ${miners.length?collectButton():''}
    ${miners.map(id=>{
      const job=p.heroes[id].mine
      return list(face(id)+copyName(id)+' · <small data-shift="'+id+'">'+shiftTime(job)+'</small><br>Full shift · '+rich(job.loot)+'<br><small data-yield="'+id+'">Now · '+rich(miningYield(job))+'</small>',
        '<div class="mineActions">'+btn(job.end<=Date.now()?'Collect':'Recall','recall '+id,'sub')+
        btn('Repeat','repeatMine '+id,'sub',job.end>Date.now())+'</div>')
    }).join('')}
    <div class="cluster">${shifts.map(({minutes},k)=>btn(minutes<60?minutes+'m':minutes/60+'h','mine '+k,'sub '+(index===k?'active':''))).join('')}</div>
    <div class="between"><small>Excludes all party presets · ${candidates.map(copyName).join(', ')||'No free reserves'}</small>${action('Auto Assign','autoMine '+index,!candidates.length)}</div>
    ${ownedIds().filter(id=>!p.heroes[id].mine).map(id=>list(face(id)+copyName(id)+(party(p).includes(id)?' · ⚠ Active party':p.parties.some(team=>team.includes(id))?' · In preset':'')+'<br><small>'+lifeSkill(heroFor(id)).label+'</small><br>'+rich(shiftLoot(p,id,index)),
      '<div class="mineActions">'+btn('Assign','worker '+id+' '+index,'sub',full||p.heroes[id].fatigue>=100)+
      (shifts[p.heroes[id].lastShift]?btn('Repeat '+shifts[p.heroes[id].lastShift].minutes+'m','repeatMine '+id,'sub',full):'')+'</div>')).join('')}`,mineBack,true)
}
function shiftTime(job){
  const n=Math.ceil((job.end-Date.now())/1000)
  return n<=0?'Ready':Math.floor(n/60)+'m '+n%60+'s left'
}
function centerAt([x,y]){
  followId=null
  mapView.scrollTo(x*mapWorld.offsetWidth/1672-innerWidth/2,y*mapWorld.offsetHeight/941-innerHeight*.5)
}
function zoomMap(step,x=mapView.clientWidth/2,y=mapView.clientHeight/2){
  if(!step)followId=null
  const dx=step?(mapView.scrollLeft+x)/mapWorld.offsetWidth:.5
  const dy=step?(mapView.scrollTop+y)/mapWorld.offsetHeight:.275
  zoomLevel=step?clamp(zoomLevel+.15*step,.65,2):1
  mapWorld.style.width=Math.ceil(Math.max(mapView.clientWidth,mapView.clientHeight*1672/941,Math.max(2030,Math.min(mapView.clientWidth*2.03,mapView.clientHeight*3.69),mapView.clientHeight*3.28)*zoomLevel))+'px'
  mapView.scrollTo(dx*mapWorld.offsetWidth-x,dy*mapWorld.offsetHeight-y)
  drawResidents()
}
mapView.addEventListener('wheel',e=>{
  e.preventDefault()
  zoomMap(-Math.sign(e.deltaY),e.clientX,e.clientY)
},{passive:false})
const pointers=new Map()
let pinch=0,suppressTap=false
mapView.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  if(!pointers.size)suppressTap=false
  pointers.set(e.pointerId,e)
  const target=e.target.closest('button')||mapView
  target.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,left:mapView.scrollLeft,top:mapView.scrollTop}
  if(!e.target.closest('button'))closePlot()
})
mapView.addEventListener('pointermove',e=>{
  if(!drag||!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,e)
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!suppressTap&&pointers.size===1&&Math.hypot(dx,dy)<5)return
  suppressTap=true
  followId=null
  if(pointers.size===2){
    const [a,b]=pointers.values(),distance=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
    if(pinch&&distance!==pinch)zoomMap((distance-pinch)/40,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2)
    pinch=distance
  }else mapView.scrollTo(drag.left-dx,drag.top-dy)
})
function endPan(e){
  if(!pointers.has(e.pointerId))return
  pointers.delete(e.pointerId)
  pinch=0
  drag=null
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(event,endPan)
mapView.addEventListener('click',e=>{if(suppressTap&&e.detail)e.stopPropagation()},true)
window.addEventListener('resize',()=>{if(!town.hidden)zoomMap(0)})
document.addEventListener('keydown',e=>{
  if(!town.hidden&&!modal.open&&e.key==='Escape'){
    if(followId!=null)followResident(-1)
    else closePlot()
  }
  if(town.hidden&&!$('#home').hidden&&!modal.open&&e.key==='Escape')enterCity()
})


$('#home').prepend(town)
$('#home').append(bubble)
enterCity()
save()
requestAnimationFrame(animateTown)
