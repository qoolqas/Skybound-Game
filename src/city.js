
'use strict'
const town=$('#town'),mapView=$('#mapView'),mapWorld=$('#map')
const points=[
  [71,48],[13,48],[87,48],[29,48],[18,28],[82,28],[17,70],[83,70],[32,70]
]
let zoomLevel=1,drag=null

let plotIndex=-1,previewSite=-1
const bubble=$('#siteActions')
function plots(){return p.plots||points.map((_,i)=>i)}
function updateMap(){
  $('#sites').innerHTML=points.map(([x,y],slot)=>{
    const i=plots()[slot],built=p.city[i],preview=slot===plotIndex&&!built
    const site=preview?previewSite:i
    return `<button class="${built?'siteBuilding':'plot'}" data-do="plot ${slot}" style="left:${x}%;top:${y}%">
      ${built||preview?'<img src="assets/sites/'+site+'.webp" draggable="false" alt="">':''}
      <span>${built?facilities[i][0]+' · '+built+(i===4&&ownedIds().some(id=>p.heroes[id].mine?.end<=Date.now())?' ✦':''):'+ Vacant land'}</span></button>`
  }).join('')+'<button class="pin gate" data-do="tower">Skybound Spire · Floor '+nextFloor(p)+'</button>'
}
function closePlot(){
  if(plotIndex<0)return
  plotIndex=previewSite=-1
  bubble.hidden=true
  bubble.innerHTML=''
  updateMap()
}
function enterCity(){
  modal.close()
  $('#home').hidden=false
  $('#home').classList.remove('spireMode')
  $('#towerModes').hidden=true
  town.hidden=false
  closePlot()
  updateMap()
  zoomMap(0)
}
function towerLobby(){
  closePlot()
  town.hidden=true
  $('#home').classList.add('spireMode')
  $('#towerModes').hidden=false
}
function positionBubble(){
  if(plotIndex<0)return
  const node=$('[data-do="plot '+plotIndex+'"]')
  const r=node.getBoundingClientRect()
  const x=r.left+r.width/2,y=r.top+r.height/2
  const left=clamp(x-bubble.offsetWidth/2,8,innerWidth-bubble.offsetWidth-8)
  bubble.style.left=left+'px'
  bubble.style.setProperty('--tip',clamp(x-left,20,bubble.offsetWidth-20)+'px')
  const above=r.top>bubble.offsetHeight+18
  bubble.classList.toggle('below',!above)
  bubble.style.top=clamp(above?r.top-bubble.offsetHeight-8:r.bottom+8,8,innerHeight-bubble.offsetHeight-8)+'px'
}
function selectPlot(slot,site=plots()[slot]){
  if(slot<0||!facilities[site])return
  modal.close()
  if(site===2)smithBack=''
  page='plot'
  plotIndex=slot;previewSite=site
  updateMap()
  const [x,y]=points[slot]
  const el=$('[data-do="plot '+slot+'"]')
  const r=el.getBoundingClientRect()
  if(r.left<50||r.right>innerWidth-10||r.top<100||r.bottom>innerHeight-110){
    mapView.scrollTo(x*mapWorld.offsetWidth/100-innerWidth/2,y*mapWorld.offsetHeight/100-innerHeight*.55)
  }
  bubble.hidden=false
  bubble.innerHTML=facilityContent(site,true)
  positionBubble()
}
function buildPlot(i){
  if(plotIndex<0||previewSite!==i)return
  const order=plots().slice(),old=order.indexOf(i)
  if(!buildSite(p,i))return toast('Check materials and city level')
  ;[order[old],order[plotIndex]]=[order[plotIndex],order[old]]
  p.plots=order
  save()
  selectPlot(plotIndex,i)
  $('[data-do="plot '+plotIndex+'"] img').animate([{opacity:.2,transform:'translateY(-18%) scale(.72)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'})
  toast(facilities[i][0]+' Lv. '+p.city[i])
}
function facilityContent(i,onMap=false){
  const [title,id,text]=facilities[i],lv=p.city[i]
  const required=requirement(i,lv),locked=i>0&&p.city[0]<required
  let extra=''
  if(i===4&&lv)extra=action('Manage miners','mine')
  if(i===7&&lv)extra=btn('Buy '+lv*4+' ore · 500 gold','buy','sub')
  if(i===2&&lv)extra=action('Craft gear','forge')
  if(i===3&&lv)extra=action('Brew potions','alchemy')
  if(i===6&&lv)extra=btn('View heroes','heroes','sub')
  if(i===1&&lv)extra=btn('Formation','formation','sub')
  const control=lv>=4?'<b>Max level</b>':locked?btn('Town Hall Lv. '+required+' required',onMap?'plot '+plots().indexOf(0):'site 0','sub'):
    btn(lv?'Upgrade':'Build',(onMap?'develop ':'build ')+i,extra?'sub':'gold',!canPay(p,buildingCost(p,i)))
  return `${onMap?'<div class="between"><b>'+(lv?'Lv. '+lv:'Building preview')+'</b>'+btn('×','hidePlot','x')+'</div>':''}
    ${onMap&&!lv?'<select aria-label="Choose a building">'+facilities.map(([name],k)=>p.city[k]?'':'<option value="'+k+'" '+(i===k?'selected':'')+'>'+name+'</option>').join('')+'</select>':''}
    <div class="facility row"><img src="assets/sites/${i}.webp" alt=""><div><h3>${onMap?title:lv?'Level '+lv:'Undeveloped'}</h3><p>${text}</p></div></div>
    ${lv<4?costLine(buildingCost(p,i)):''}
    <div class="cluster">${control}${extra}</div>`
}
function showFacility(i){
  panel(facilities[i][0],facilityContent(i),i===2?smithBack:'')
}
bubble.addEventListener('change',e=>selectPlot(plotIndex,+e.target.value))
mapView.addEventListener('scroll',positionBubble)
window.addEventListener('resize',()=>{if(plotIndex>=0)requestAnimationFrame(positionBubble)})
function miningPanel(index=1){
  const miners=ownedIds().filter(id=>p.heroes[id].mine)
  const full=miners.length>=mineSlots(p)
  panel('Arcane Mine',`${heading('Workers '+miners.length+' / '+mineSlots(p),rich({ore:p.ore,stone:p.stone}))}
    <small>Miners are unavailable for Tower and Daily in every preset. Swap them out to fight. Recall early for partial rewards, or collect after the shift.</small>
    ${miners.map(id=>{
      const job=p.heroes[id].mine
      return list(face(id)+copyName(id)+' · <small data-shift="'+id+'">'+shiftTime(job)+'</small><br>Full shift · '+rich(job.loot)+'<br><small data-yield="'+id+'">Now · '+rich(miningYield(job))+'</small>',
        btn(job.end<=Date.now()?'Collect':'Recall','recall '+id,'sub'))
    }).join('')}
    <div class="cluster">${shifts.map(({minutes},k)=>btn(minutes<60?minutes+'m':minutes/60+'h','mine '+k,'sub '+(index===k?'active':''))).join('')}</div>
    ${ownedIds().filter(id=>!p.heroes[id].mine).map(id=>list(face(id)+copyName(id)+(party(p).includes(id)?' · In party':'')+'<br><small>'+lifeSkill(heroFor(id)).label+'</small><br>'+rich(shiftLoot(p,id,index)),
      btn('Assign','worker '+id+' '+index,'sub',full||p.heroes[id].fatigue>=100))).join('')}`,mineBack,true)
}
function shiftTime(job){
  const n=Math.ceil((job.end-Date.now())/1000)
  return n<=0?'Ready':Math.floor(n/60)+'m '+n%60+'s left'
}
function zoomMap(step,x=mapView.clientWidth/2,y=mapView.clientHeight/2){
  const dx=step?(mapView.scrollLeft+x)/mapWorld.offsetWidth:innerWidth<700?.745:.5
  const dy=step?(mapView.scrollTop+y)/mapWorld.offsetHeight:.5
  zoomLevel=step?Math.min(2.2,Math.max(1,zoomLevel+.2*step)):1
  mapWorld.style.width=Math.ceil(Math.max(970,mapView.clientWidth,mapView.clientHeight*1672/941)*zoomLevel)+'px'
  mapView.scrollTo(dx*mapWorld.offsetWidth-x,dy*mapWorld.offsetHeight-y)
}
mapView.addEventListener('wheel',e=>{
  e.preventDefault()
  zoomMap(-Math.sign(e.deltaY),e.clientX,e.clientY)
},{passive:false})
mapView.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button'))return
  closePlot()
  mapView.setPointerCapture(e.pointerId)
  drag={x:mapView.scrollLeft+e.clientX,y:mapView.scrollTop+e.clientY}
})
mapView.addEventListener('pointermove',e=>{
  if(drag)mapView.scrollTo(drag.x-e.clientX,drag.y-e.clientY)
})
mapView.addEventListener('lostpointercapture',()=>{drag=null})
window.addEventListener('resize',()=>{if(!town.hidden)zoomMap(0)})
document.addEventListener('keydown',e=>{
  if(!town.hidden&&!modal.open&&e.key==='Escape')closePlot()
  if(town.hidden&&!$('#home').hidden&&!modal.open&&e.key==='Escape')enterCity()
})


$('#home').prepend(town)
$('#home').append(bubble)
enterCity()
save()
