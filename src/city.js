
'use strict'
const town=$('#town'),mapView=$('#mapView'),mapWorld=$('#map')
const points=[
  [71,48],[13,48],[87,48],[29,48],[18,28],[82,28],[17,70],[83,70],[32,70]
]
let zoomLevel=1,drag=null

function updateMap(){
  $('#sites').innerHTML=points.map(([x,y],i)=>p.city[i]?
    `<button class="siteBuilding" data-do="site ${i}" style="left:${x}%;top:${y}%">
      <img src="assets/sites/${i}.webp" draggable="false" alt="">
      <span>${facilities[i][0]} · ${p.city[i]}</span></button>`:'').join('')+
    '<button class="pin gate" data-do="tower">Skybound Spire · Floor '+nextFloor(p)+'</button>'
  $('#treasury').innerHTML=rich({gold:p.gold,stone:p.stone,ore:p.ore})
}
function enterCity(){
  modal.close()
  $('#home').hidden=true
  town.hidden=false
  updateMap()
  zoomMap(0)
}
function leaveCity(){
  town.hidden=true
  $('#home').hidden=false
}
function showFacility(i){
  updateMap()
  const [title,id,text]=facilities[i],lv=p.city[i]
  const required=requirement(i,lv)
  const locked=i>0&&p.city[0]<required
  let extra=''
  if(i===4&&lv)extra=btn('Gather '+harvest()+' ore','gather','sub',!harvest())
  if(i===7&&lv)extra=btn('Buy '+lv*4+' ore · 500 gold','buy','sub')
  if(i===2&&lv)extra=action('Craft gear','forge')
  if(i===3&&lv)extra=action('Brew potions','alchemy')
  if(i===6&&lv)extra=btn('View heroes','heroes','sub')
  const control=lv>=4?'<b>Max level</b>':locked?btn('Town Hall Lv. '+required+' required','site 0','sub'):
    btn(lv?'Upgrade':'Build','build '+i,extra?'sub':'gold',!canPay(p,buildingCost(p,i)))
  panel(title,`<div class="facility row"><img src="assets/sites/${i}.webp" alt=""><div><h3>${lv?'Level '+lv:'Undeveloped'}</h3><p>${text}</p></div></div>
    ${lv<4?costLine(buildingCost(p,i)):''}
        <div class="cluster">${control}${extra}</div>`,'directory')
}
function zoomMap(step,x=mapView.clientWidth/2,y=mapView.clientHeight/2){
  const dx=step?(mapView.scrollLeft+x)/mapWorld.offsetWidth:.5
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
  mapView.setPointerCapture(e.pointerId)
  drag={x:mapView.scrollLeft+e.clientX,y:mapView.scrollTop+e.clientY}
})
mapView.addEventListener('pointermove',e=>{
  if(drag)mapView.scrollTo(drag.x-e.clientX,drag.y-e.clientY)
})
mapView.addEventListener('lostpointercapture',()=>{drag=null})
window.addEventListener('resize',()=>{if(!town.hidden)zoomMap(0)})
document.addEventListener('keydown',e=>{
  if(!town.hidden&&!modal.open&&e.key==='Escape')leaveCity()
})

