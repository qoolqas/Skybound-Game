'use strict'
// Map-space crossroads. Each plot has a short spur from the road to its door.
const roads=[
  [839,208],[761,226],[744,267],[839,315],[933,267],[917,226],
  [576,267],[627,267],[470,270],[253,274],[1063,267],[1134,267],[1200,270],[1419,274],
  [836,407],[836,589],[744,653],[923,653],[836,724],[839,151],
  [684,267],[777,303],[902,303],[963,267],[224,250],[1448,250],[680,645],[995,645],
  [177,250],[299,274],[1506,250],[1375,274]
]
const streetLinks=[
  [0,1,2,21,3,22,4,5,0],[2,20,7,6,8,29,9,24,28],[4,23,10,11,12,31,13,25,30],
  [3,14,15,16,18,17,15],[16,26],[17,27],[0,19]
]
const paths=roads.map(()=>[])
for(const chain of streetLinks)for(let i=1;i<chain.length;i++){
  const a=chain[i-1],b=chain[i]
  paths[a].push(b)
  paths[b].push(a)
}
const approaches=[10,6,6,23,28,20,30,29,31]
// Explicit waypoints keep walkers on the stairs and out of walls. Retrace them on exit.
const entrances=[
  [[1063,235],[1063,183]],[[580,297],[600,325]],[[577,228],[589,195]],
  [[973,284],[981,303]],[[175,218]],[[684,240],[695,215]],
  [[1506,221]],[[299,245]],[[1375,235]]
]
function route(start,end){
  const queue=[[start]],seen=new Set([start])
  for(const path of queue){
    const node=path.at(-1)
    if(node===end)return path.map(k=>roads[k])
    for(const next of paths[node])if(!seen.has(next)){
      seen.add(next)
      queue.push([...path,next])
    }
  }
  return []
}
const mineSeats=[[175,213],[116,236],[222,176]]
const residents=new Map()
let followId=null,night=false
const cityCycleMinutes=12
const cityMinuteMs=cityCycleMinutes*60000/1440
function updateLight(now=Date.now()){
  const minutes=Math.floor(now/cityMinuteMs)%1440
  const hour=minutes/60
  night=hour<5||hour>=20
  const phase=night?'Night':hour<10?'Morning':hour<16?'Day':'Dusk'
  const clock=$('#cityClock')
  clock.textContent=followId!=null?'Stop following':phase+' · '+String(Math.floor(hour)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')+'  ◇'
  clock.dataset.do=followId!=null?'follow -1':'districts'
  const dark=clamp(Math.max((6.5-hour)/2.5,(hour-17.5)/2.5),0,1)
  const amber=Math.max(0,1-Math.min(Math.abs(hour-6),Math.abs(hour-18))/2.5)
  $('#skyLight').style.background='linear-gradient(120deg,rgba(255,133,35,'+(.32*amber)+'),transparent)'
  mapWorld.style.setProperty('--night',dark)
}
function visitResident(id){
  const r=residents.get(id)
  if(!r)return
  page='resident'
  panel(copyName(id),'<div class="row">'+face(id)+'<div>'+heroFor(id).personality+' · '+heroFor(id).class+'<p>'+r.action+'</p></div></div><div class="cluster">'+action('Follow','follow '+id)+btn('Hero profile','hero '+id,'sub')+'</div>')
}
function followResident(id){
  modal.close()
  followId=residents.has(id)?id:null
  updateLight()
}
// A reservation includes the walk there. Quiet visitors face the landmark.
// city.js supplies the seasonal setting after this script loads.
function plaza(node,spots,lines){
  return {node,spots,lines,quiet:!lines,get name(){return christmasCapital?'Christmas Tree':'Crystal Fountain'}}
}
const meetingPlaces=[
  plaza(3,[[807,320],[871,320]],
    [['Make a wish?','One more floor!'],['See that shimmer?','Like a tiny star!'],['Race to the gate?','You’re on!']]),
  {name:'Town Hall',node:10,spots:[[1031,231],[1095,231]],
    lines:[['Ready to climb?','Right behind you.'],['Hear the bells?','Time to head out!'],['A new quest!','Let’s take a look.']]},
  {name:'Training Ground',node:6,site:1,via:[[580,298],[601,322]],spots:[[607,333],[671,333]],
    lines:[['One more round?','On guard!'],['Watch my stance.','Now try mine!']]},
  {name:'Hero Lodge',node:30,site:6,spots:[[1474,234],[1538,234]],
    lines:[['Saved you a seat.','Thanks!'],['Time for tea?','And a story!']]},
  {name:'Farm path',node:9,district:0,via:[[239,294]],spots:[[207,324],[271,324]],
    lines:[['Fresh apples!','I’ll take two.'],['Look at the wheat!','A good harvest.']]},
  {name:'Market',node:29,site:7,spots:[[268,255],[332,255]],
    lines:[['Smell that bread?','Let’s share one!'],['Found a bargain!','Show me!']]},
  plaza(2,[[766,239],[775,274]]),
  plaza(4,[[912,239],[903,274]]),
  plaza(3,[[817,352],[861,352]])
]
function placeOpen(place){
  if(place.site!=null)return p.city[place.site]>0
  return place.district==null||hasDistrict(p,place.district)
}
const atPlace=place=>[...residents.values()].filter(r=>r.place===place)
function bonded(a,b){
  const one=heroFor(a.id).id,two=heroFor(b.id).id
  return bonds.some(b=>b.pair?.includes(one)&&b.pair.includes(two))
}
function activity(r,label){
  r.action=label
  r.el.title=copyName(r.id)+' · '+label
}
function clearTalk(r){
  r.speech.hidden=true
  r.el.classList.remove('speaking')
  r.talk=null
}
function leaveMeeting(r,now){
  if(!r.place)return
  if(r.talk){
    const partner=residents.get(r.talk.other)
    if(partner?.talk?.other===r.id){
      clearTalk(partner)
      partner.wait=now+850
      activity(partner,'Taking a break · '+partner.place.name)
    }
    clearTalk(r)
  }
  r.lastPlace=r.place
  r.place=null
}
function gather(r,place,now){
  const guests=atPlace(place)
  if(!placeOpen(place)||guests.length>=place.spots.length||guests.includes(r))return false
  const slot=place.spots.findIndex((_,i)=>!guests.some(g=>g.slot===i))
  sendResident(r,place.node,'Heading to '+place.name)
  r.place=place
  r.slot=slot
  r.steps.push(...(place.via||[]),place.spots[slot])
  r.exit=(place.via||[]).slice().reverse()
  if(!place.quiet&&guests.length)guests[0].wait=Math.max(guests[0].wait,now+8000)
  return true
}
function chooseMeeting(r,now){
  const options=meetingPlaces.filter(m=>placeOpen(m)&&m!==r.lastPlace&&atPlace(m).length<m.spots.length)
  const score=place=>{
    const [other]=atPlace(place)
    const [x,y]=place.spots[0]
    return Math.random()*3-Math.hypot(x-r.x,y-r.y)/400+
      (other?(bonded(r,other)?8:5):0)
  }
  const [best]=options.map(place=>({place,value:score(place)})).sort((a,b)=>b.value-a.value)
  return best&&gather(r,best.place,now)
}
function arriveAtMeeting(r,now){
  const place=r.place
  if(place.quiet){
    r.face=r.x<roads[3][0]?1:-1
    activity(r,'Enjoying the moment · '+place.name)
    r.wait=now+12000+Math.random()*8000
    return
  }
  const other=atPlace(place).find(g=>g!==r&&!g.steps.length&&!g.talk&&!p.heroes[g.id].mine)
  r.face=r.slot===0?1:-1
  activity(r,'Taking a break · '+place.name)
  r.wait=now+10000
  if(!other)return
  const [a,b]=r.slot===0?[r,other]:[other,r]
  const close=bonded(a,b)
  const lines=place.lines[Math.floor(Math.random()*place.lines.length)]
  const practice=place.site===1
  for(const [who,partner] of [[a,b],[b,a]]){
    who.talk={other:partner.id,start:now,lines,practice,close}
    who.wait=now+7400
    activity(who,(practice?'Sparring with ':'Chatting with ')+copyName(partner.id)+' · '+place.name)
  }
}
function showConversation(r,now){
  const {start,lines,practice,close}=r.talk
  const elapsed=now-start
  const turn=elapsed<2450?0:elapsed<4900?1:2
  const speaking=turn===r.slot
  const content=speaking?lines[r.slot]:turn===2?(close?'♥':practice?'⚔':'♪'):''
  if(r.speech.textContent!==content){
    r.speech.textContent=content
    r.speech.hidden=!content
    r.el.classList.toggle('speaking',speaking)
  }
  if(practice&&turn===2)return Math.floor((elapsed-4900+600*r.slot)/135)%6
  return -1
}
function sendResident(r,node,action,site=null,retire=false){
  r.steps=[...r.exit,...route(r.node,node)]
  r.exit=[]
  r.node=node
  r.mineSeat=null
  r.site=site
  r.retire=retire
  activity(r,action)
  if(site!=null){
    const entry=entrances[site]
    r.steps.push(...entry)
    r.exit=entry.slice(0,-1).reverse()
  }
  const distance=Math.hypot(roads[node][0]-r.x,roads[node][1]-r.y)
  r.run=distance>310||site===1||Math.random()<.16
  r.el.style.opacity=1
  r.wait=0
}
function visitSite(r,i,label,retire=false){
  sendResident(r,approaches[i],label,i,retire)
}
function routine(r,now){
  const h=p.heroes[r.id],hero=heroFor(r.id)
  const home=p.city[6]?6:0
  if(r.place&&!r.place.quiet&&!r.talk&&!h.mine&&atPlace(r.place).some(g=>g.steps.length)){
    r.wait=now+1000
    return
  }
  leaveMeeting(r,now)
  if(h.mine&&p.city[4]){
    if(r.site===4){
      r.wait=now+3500
      activity(r,h.mine.end<=now?'Waiting for collection':'Working at the mine')
      return
    }
    visitSite(r,4,'Working at the mine')
    // Keep occupied seats stable when a different worker is recalled.
    r.mineSeat=mineSeats.find(seat=>![...residents.values()].some(g=>p.heroes[g.id].mine&&g.mineSeat===seat))
    r.steps.push(r.mineSeat)
    r.exit=[entrances[4][0]]
    return
  }
  if(r.id!==followId&&(now>r.until||night&&residents.size>Math.max(2,Math.ceil(ownedIds().length/3))))
    return visitSite(r,home,'Heading home',true)
  if(h.restUntil>now&&(h.fatigue>=50||h.lastLoss)&&Math.random()<.8)
    return visitSite(r,home,h.lastLoss?'Recovering after defeat':'Resting')
  const joining=meetingPlaces.some(place=>place!==r.lastPlace&&atPlace(place).length===1)
  if((joining||Math.random()<.45)&&chooseMeeting(r,now))return
  if(night&&Math.random()<.45)return visitSite(r,home,'Turning in for the night')
  const favorite=/Inquisitive|Observant|Curious/.test(hero.personality)?5:/Warm|Kind/.test(hero.personality)?6:
    ({Tank:1,Warrior:2,Archer:1,Support:3,Mage:5,Assassin:7})[hero.class]
  const available=i=>p.city[i]&&i!==4&&![...residents.values()].some(g=>g.site===i)
  if(favorite===1&&available(1)&&gather(r,meetingPlaces.find(m=>m.site===1),now))return
  if(favorite!==1&&available(favorite)&&Math.random()<.52)return visitSite(r,favorite,'Visiting '+facilities[favorite][0])
  const places=p.city.flatMap((_,i)=>i!==1&&available(i)?[i]:[])
  if(places.length&&Math.random()<.35)return visitSite(r,places[Math.floor(Math.random()*places.length)],'Running errands')
  const stops=[0,1,2,4,5,7,11,19,8,12,14,15,16,17,18,26,27]
  if(hasDistrict(p,1))stops.push(13)
  const free=stops.filter(node=>![...residents.values()].some(g=>g.node===node))
  sendResident(r,free[Math.floor(Math.random()*free.length)],night?'Night patrol':'Walking around town')
}
function spawnResident(id,now){
  const h=p.heroes[id],ref=heroFor(id).assetReferences.battle
  const el=document.createElement('button')
  el.className='resident'
  el.dataset.do='resident '+id
  el.innerHTML='<i></i><span hidden></span>'
  const figure=el.firstChild,speech=el.lastChild
  // Compensate for extra transparent padding in a few movement sheets.
  const scale=({pell:1.18,tilda:1.13,marek:1.09,silas:.91})[heroFor(id).id]||1
  figure.style.setProperty('--body-scale',scale)
  figure.style.backgroundImage='url("'+ref.motion+'")'
  const rows=2
  figure.style.backgroundSize='600% '+rows*100+'%'
  $('#residents').append(el)
  const active=[...residents.values()].filter(g=>!p.heroes[g.id].mine)
  const first=innerWidth<600?1:0
  const welcome=active.length<2&&!h.mine&&(!active.length||active[0].place===meetingPlaces[first])
  const node=h.mine&&p.city[4]?28:welcome?[[21,22],[23,11]][first][active.length]:19
  const [x,y]=roads[node]
  const r={id,el,figure,speech,node,x,y,face:1,rows,row:ref.column*2,until:now+65000+Math.random()*65000,
    steps:[],exit:[],wait:0,frame:0}
  residents.set(id,r)
  if(welcome){
    const place=meetingPlaces[first]
    gather(r,place,now)
    // Arrive from opposite ends of the plaza without crossing at its centre.
    r.steps=[place.spots[r.slot]]
    r.run=false
  }else routine(r,now)
}
// Walkers can pass through one another. Only destinations are reserved.
function drawResidents(){
  const sx=mapWorld.offsetWidth/1672,sy=mapWorld.offsetHeight/941
  for(const r of residents.values()){
    if(r.el.style.opacity==='0')continue
    const x=r.x*sx,y=r.y*sy
    r.el.style.left=x+'px'
    r.el.style.top=y+'px'
    r.el.style.zIndex=String(1+Math.round(y))
    if(followId===r.id)mapView.scrollTo(x-innerWidth/2,y-innerHeight/2)
  }
}
function advanceResident(r,dt,now){
  if(!r.steps.length&&(now>=r.wait||!!p.heroes[r.id].mine!==(r.site===4))){
    if(r.retire&&followId!==r.id&&!p.heroes[r.id].mine){
      r.el.remove()
      residents.delete(r.id)
      return
    }
    routine(r,now)
  }
  const walking=r.steps.length>0
  if(walking){
    const [tx,ty]=r.steps[0],dx=tx-r.x,dy=ty-r.y,d=Math.hypot(dx,dy)
    const running=r.run&&(r.steps.length>1||d>24)
    const step=dt*(running?32:17)
    r.el.dataset.pace=running?'run':'walk'
    if(d<=step){
      r.x=tx;r.y=ty;r.steps.shift()
      if(!r.steps.length){
        r.wait=now+2400+Math.random()*4700
        if(r.place)arriveAtMeeting(r,now)
        else if(r.site!=null&&r.site!==4&&r.site!==1&&r.id!==followId)r.el.style.opacity=0
      }
    }else{
      r.x+=step*dx/d;r.y+=step*dy/d
      if(Math.abs(dx)>1)r.face=dx<0?-1:1
    }
    r.frame+=dt*(running?8:4.5)
  }else r.el.dataset.pace='idle'
  const strike=r.talk?showConversation(r,now):-1
  const cell=strike>=0?strike:walking?Math.floor(r.frame)%6:0
  r.figure.style.setProperty('--face',r.face)
  r.figure.style.backgroundPosition=cell*20+'% '+(r.row+Number(strike>=0||!walking))*100/(r.rows-1)+'%'
  r.el.style.pointerEvents=r.el.style.opacity==='0'?'none':'auto'
}
let nextArrival=0,lastTick=0,layoutKey=''
function animateTown(t){
  requestAnimationFrame(animateTown)
  if(town.hidden||$('#home').hidden||modal.open||t-lastTick<40)return
  const dt=Math.min(100,t-lastTick)/1000,now=Date.now()
  lastTick=t
  const ids=ownedIds(),key=ids.join()
  if(layoutKey!==key){
    for(const r of residents.values())r.el.remove()
    residents.clear()
    layoutKey=key
  }
  const cap=Math.min(ids.length,night?Math.max(2,ids.filter(id=>p.heroes[id].mine).length,Math.ceil(ids.length/3)):ids.length,ids.length<=3?3:ids.length<=10?5:ids.length<=30?8:12)
  if(followId!=null&&!ids.includes(followId))followId=null
  const waitingMiner=ids.some(id=>p.heroes[id].mine&&!residents.has(id))
  if(waitingMiner&&residents.size>=cap){
    const reserve=[...residents.values()].find(r=>r.id!==followId&&!p.heroes[r.id].mine)
    if(reserve)reserve.until=0
  }
  if(now>=nextArrival&&residents.size<cap){
    const pool=ids.filter(id=>!residents.has(id))
    const id=pool.find(i=>p.heroes[i].mine)??pool.find(i=>p.heroes[i].arrivedAt>now-60000)??pool[Math.floor(Math.random()*pool.length)]
    if(id!=null)spawnResident(id,now)
    nextArrival=now+1300
  }
  for(const r of residents.values())advanceResident(r,dt,now)
  drawResidents()
}
