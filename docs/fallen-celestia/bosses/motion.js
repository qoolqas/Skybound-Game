'use strict'
// All timestamps are relative to the start of a clip, in milliseconds.
// Each pose is [time, atlas cell]. The special sheet starts at cell 12.
const $=id=>document.getElementById(id), c=$('art').getContext('2d')
const units={
  rovanis:['Rovanis','The Oathbreaker',65,['oath','grace']],
  edda:['Edda','Keeper of the Scales',69,['heal','twin','grace']],
  cael:['Cael','Warden of Names',70,['guard','volley','ambush','grace']],
  azrael:['Azrael','The Fallen Archangel',70,['crown','ward','dawn','judgment']]
}
const basics={
  idle:['Idle',1800,[[0,4]]],
  move:['Gerak',1760,Array.from({length:16},(_,i)=>[i*110,i%4])],
  attack:['Serangan biasa',1580,[[0,4],[260,5],[610,6],[830,7],[1140,4]]],
  cast:['Persiapan',1470,[[0,4],[240,8],[1160,4]]],
  block:['Bertahan',1400,[[0,4],[220,9],[1000,4]]],
  hit:['Terkena hit',1060,[[0,4],[280,10],[620,4]]],
  down:['Tumbang',1850,[[0,4],[300,10],[560,11]]]
}
const edict=cell=>[[0,8],[260,12],[720,cell],[2360,12],[2630,4]]
const litany=cell=>[[0,8],[290,12],[720,cell],[2280,15],[2810,4]]
const skills={
  grace:['Fallen Grace',11400,[[0,4],[500,4],[2500,4],[10500,4]],
    'Bulu emas berpindah selama 2 detik. Guardian mewariskan shield kepada Rovanis atau Cael. Di F69, Paladin mewariskan ATK kepada Valkyrie selama 8 detik.'],
  oath:['Sundered Oath',5000,[[0,8],[350,12],[900,13],[2800,14],[4210,15],[4610,4]],
    'Guardian menghantam barisan depan pada detik ke-2. Executioner menyusul ke belakang tepat dua detik kemudian.'],
  heal:['Final Litany · Heal',3600,litany(13),'Saat HP Guardian di bawah 40%, Edda memilih tetes hijau. Guardian yang ditandai menerima heal.'],
  twin:['Final Litany · Panah ganda',3600,litany(14),'Saat kedua Guardian masih kuat, Edda memilih panah merah. Valkyrie menembak target yang sama dua kali.'],
  guard:['Eclipse Edict · Perisai',7600,edict(13),'Guardian melindungi Priestess selama 5 detik. Perhatikan lambang perisai dan garis penghubung.'],
  volley:['Eclipse Edict · Salvo',3400,edict(14),'Cael mengangkat tangan. Valkyrie membidik dan menyerang hero belakang.'],
  ambush:['Eclipse Edict · Serbuan',3450,edict(15),'Setelah ward berakhir, Cael mengirim Executioner untuk menyerbu barisan belakang.'],
  crown:['Crown of Light',2100,[[0,4],[300,5],[1040,6],[1290,7],[1650,4]],'Tebasan ke depan dapat ditangkis. Aktifkan simulasi interupsi untuk melihat parry.'],
  ward:['Total Eclipse',6100,[[0,12],[500,13],[4500,14],[5230,15],[5700,4]],'HP 50% · Sayap menutup selama 4 detik. Pecahkan ward untuk melemahkan pulse dari 2× menjadi 1×.'],
  dawn:['Black Dawn',3800,[[0,16],[400,17],[2400,18],[2800,19],[3350,4]],'Sesudah ward, Azrael mengangkat pedang selama 2 detik lalu menyapu barisan depan.'],
  judgment:['Last Judgment',7100,[[0,4],[800,20],[2090,21],[3800,22],[5550,23],[6300,4]],'HP 30% · Tanda mengunci Nerissa selama 3 detik. Empat tebasan mengenai tim lalu dua bilah kristal menghantam Nerissa. Break saat persiapan membatalkan Ultimate.']
}
const assets='../../../assets/',mon=assets+'monsters/celestia/',pics={}
const paths={cathedral:assets+'celestia-cathedral.webp',throne:assets+'celestia-throne.webp'}
const party=[['cassian',149,337],['gideon',350,383],['nerissa',150,451],['alsar',350,511],['khunphaen',144,566]]
for(const [name] of party)paths[name]=assets+'heroes/'+name+'/motion.webp'
for(const id of [...Object.keys(units),'guardian','valkyrie','executioner','priestess','paladin']){
  for(const suffix of ['','-special'])paths[id+suffix]=mon+id+suffix+'.webp'
}
let unit,key,clip,poses,ready=false,clock=0,run=!matchMedia('(prefers-reduced-motion: reduce)').matches,previous
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,f)=>a+(b-a)*clamp(f)
const gold='#ffd579',violet='#da91ff',red='#ff8185',green='#60ffbb',blue='#84e7ff'
function line(x,y,u,v,color,w=3){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function oval(x,y,w,h,color,width=0){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2)
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function glow(x,y,r,col){
  if(!$('fx').checked)return
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'white');g.addColorStop(.23,col);g.addColorStop(1,col+'00');oval(x,y,r,r,g)
}
function mark(x,y,col){
  oval(x,y,72,18,'#291c43',6);oval(x,y,72,18,col,3);oval(x,y,63,14,col,1)
}
function badge(x,y,type,col){
  c.save();c.translate(x,y)
  oval(0,0,23,23,'#15112b');oval(0,0,23,23,col,2)
  c.strokeStyle=col;c.fillStyle=col;c.lineWidth=3;c.lineJoin='round'
  const symbols={
    guard:'M-12 -10 L0 -14 L12 -10 Q13 6 0 15 Q-13 6 -12 -10 Z',
    heal:'M0 -15 Q-21 11 0 14 Q21 11 0 -15 Z',
    volley:'M-11 -12 Q13 0 -11 12 Z M-15 0 H14 M8 -6 L14 0 L8 6',
    twin:'M-14 -5 H13 L8 -10 M13 -5 L8 0 M-14 6 H13 L8 1 M13 6 L8 11',
    ambush:'M-13 13 L-9 1 L5 -8 L8 -5 L-1 9 Z M2 -12 L12 -2 M7 -7 L14 -14',
    oath:'M-10 14 L7 -13 M-9 -10 Q-1 -1 12 1 L14 -9 Q4 -5 -3 -15 Z',
    judgment:'M0 -15 L9 0 L0 15 L-9 0 Z'
  }
  const icon=new Path2D(symbols[type])
  if(type==='heal'||type==='judgment')c.fill(icon)
  else c.stroke(icon)
  c.restore()
}
function sprite(id,cell,x,y,z){
  const big=id==='azrael',w=big?640:340,h=big?448:288,pivot=big?428:276
  const im=pics[id+(cell>=12?'-special':'')],index=cell>=12?cell-12:cell
  oval(x,y,(big?164:71)*z,10,'#10082077')
  const lift=id==='cael'&&cell!==11?10+4*Math.sin(clock*.005):0
  c.drawImage(im,index%4*w,Math.floor(index/4)*h,w,h,x-w*z/2,y-pivot*z-lift,w*z,h*z)
}
function burst(x,y,age,col){
  if(age<0||age>350||!$('fx').checked)return
  const f=age/350
  c.save();c.globalAlpha=1-f
  glow(x,y,65+f*62,col)
  for(let j=0;j<9;j++){
    const a=j*2.4,dx=Math.cos(a),dy=Math.sin(a)
    line(x+dx*f*65,y+dy*f*65,x+dx*(36+f*74),y+dy*(36+f*74),col,3)
  }
  c.restore()
}
function arc(x,y,f,col){
  if(f<0||f>1||!$('fx').checked)return
  c.save();c.globalAlpha=Math.sin(f*Math.PI);c.shadowColor=col;c.shadowBlur=18
  c.fillStyle=col;c.strokeStyle='#fffbe6';c.lineWidth=2
  c.beginPath();c.moveTo(x+150,y-78);c.quadraticCurveTo(x-72,y-135,x-160,y+92)
  c.quadraticCurveTo(x-22,y-108,x+150,y-78);c.stroke();c.fill();c.restore()
}
function arrow(x,y,u,v,age,col){
  if(age>=0&&age<320){
    c.save();c.translate(mix(x,u,age/320),mix(y,v,age/320));c.rotate(Math.atan2(v-y,u-x))
    line(-86,0,0,0,col,6);line(-70,0,0,0,'white',2);line(-18,-9,0,0,col);line(-18,9,0,0,col)
    glow(0,0,22,col);c.restore()
  }
  burst(u,v,age-320,col)
}
// A support cast has one locked recipient. All follow-up effects use the same clock.
function grace(t,x,y){
  const atk=unit==='edda',a=atk?690:x,b=atk?536:y
  const f=clamp((t-500)/2000),col=atk?red:blue
  sprite(atk?'paladin':'guardian',t<310?4:t<500?10:11,543,382,.62)
  if(atk)sprite('valkyrie',4,a,b,.6)
  if(t<2500){
    oval(a,b-155,15,15,gold,3)
    c.save();c.translate(mix(543,a,f),mix(225,b-155,f)-118*Math.sin(Math.PI*f))
    c.rotate(.6+Math.sin(f*8)*.38);glow(0,0,37,gold)
    c.fillStyle=gold;c.strokeStyle='#462023';c.lineWidth=2
    const feather=new Path2D('M0 18 Q-25 -7 1 -34 Q16 -15 12 -6 L5 0 L12 -2 Q8 16 0 18 Z')
    c.fill(feather);c.stroke(feather);line(0,23,0,-15,'#69362b',2);c.restore()
    return t<500?'Pemberi warisan':'Bulu emas → '+(atk?'Valkyrie':units[unit][0])
  }
  if(t>=10500)return 'Warisan berakhir'
  burst(a,b-73,t-2500,gold);mark(a,b,col)
  if(atk){
    for(const dy of [0,11]){line(a-12,b-144+dy,a,b-154+dy,col,5);line(a,b-154+dy,a+12,b-144+dy,col,5)}
  }else oval(a,b-79,105,96,col,3)
  return (atk?'ATK +15%':'Shield 12% HP')+' · '+((10500-t)/1000).toFixed(1)+' s'
}
function command(t,x,y,cancelled=false){
  const kind=key==='oath'&&t>=2000?'ambush':key
  const release=kind==='ambush'&&key==='oath'?4000:2000
  const age=t-release
  const shield=kind==='guard',heal=kind==='heal',dash=kind==='ambush',bash=kind==='oath'
  const archer=kind==='twin'||kind==='volley'
  const color=heal?green:shield?blue:dash?violet:archer?red:gold
  const [u,v]=dash?[730,525]:archer?[700,465]:[685,400]
  const [a,b]=heal?[u,v]:shield?[1000,549]:bash?[350,383]:[150,451]
  const f=clamp((age+330)/330)-clamp((age-170)/420)
  const moving=dash||bash
  if(cancelled){
    sprite(archer?'valkyrie':dash?'executioner':'guardian',4,u,v,.61)
    if(key==='oath')sprite('executioner',4,730,525,.55)
    if(shield)sprite('priestess',4,a,b,.55)
    return
  }
  const px=mix(u,a+106,moving?f:0),py=mix(v,b,moving?f:0)
  if(age<0){
    mark(a,b,color)
    c.save();c.setLineDash([8,8]);c.lineDashOffset=-t/36
    line(x,y-86,px,py-58,'#211631',6);line(x,y-86,px,py-58,color,3)
    if(!heal)line(px,py-58,a,b-54,color,2)
    c.restore()
    badge(x-59,y-167,kind,color)
  }
  if(shield)sprite('priestess',4,a,b,.55)
  if(key==='oath'){
    if(bash)sprite('executioner',4,730,525,.55)
    else{
      const back=(t-2170)/420
      sprite('guardian',t<2180?6:t<2590?7:4,mix(456,685,back),mix(383,400,back),.61)
      burst(350,333,t-2000,gold)
    }
    burst(x+38,y-5,t-900,gold)
  }
  if(heal){
    sprite('guardian',9,u,v,.61)
    c.fillStyle='#22172b';c.fillRect(u-52,v+13,104,11)
    c.fillStyle=age<0?red:green;c.fillRect(u-50,v+15,32+15*clamp(age/460),7)
    if(age>=0&&age<1250){
      mark(u,v,green)
      for(let i=0;i<6;i++){
        const xx=u-65+i*26,yy=v-145*((age/1250+i*.39)%1)
        line(xx-7,yy,xx+7,yy,green,5);line(xx,yy-7,xx,yy+7,green,5)
      }
      burst(u,v-55,age,green)
    }
  }else if(shield){
    sprite('guardian',age< -1400?12:age<0?13:age<400?14:age<5000?9:4,u,v,.61)
    if(age>=0&&age<5000){
      line(u,v-66,a,b-56,blue,3);oval(a,b-64,78,79,'#6addff2b');oval(a,b-64,78,79,blue,4)
      badge(a,b-144,'guard',blue)
    }
  }else if(archer){
    const second=kind==='twin'&&age>=220
    const shot=second?age-500:age
    sprite('valkyrie',shot< -1300?12:shot<0?13:shot<215?14:shot<530?15:4,u,v,.61)
    arrow(u-40,v-70,a,b-66,age,red)
    if(kind==='twin')arrow(u-40,v-70,a,b-66,age-500,red)
  }else{
    const cell=age< -1300?4:age< -280?dash?13:5:age<180?dash?14:6:age<550?dash?15:7:4
    sprite(dash?'executioner':'guardian',cell,px,py,.61)
    arc(a,b-56,(age+90)/360,color);burst(a,b-50,age,color)
  }
  return age<0?({heal:'Pulihkan Guardian',guard:'Lindungi Priestess',oath:'Guardian → Gideon',ambush:'Executioner → Nerissa',volley:'Valkyrie → Nerissa',twin:'Dua panah → Nerissa'})[kind]+' · '+(-age/1000).toFixed(1)+' s':
    shield&&age<5000?'Perlindungan · '+((5000-age)/1000).toFixed(1)+' s':heal?'HP Guardian pulih':age<640?'Perintah dilepas':'Pemulihan'
}
function ward(t,broken){
  const age=t-4500
  if(age<0){
    if(!broken){
      oval(840,311,148,143,'#a36aff38');oval(840,311,148,143,violet,4)
      c.save();c.translate(840,311);c.rotate(t*.001)
      for(let i=0;i<6;i++){c.rotate(Math.PI/3);glow(142,0,22,violet)}
      c.restore()
    }else{
      for(let i=0;i<12;i++){
        const r=147+(t-3200)*.15,a=i*Math.PI/6
        burst(840+r*Math.cos(a),311+r*Math.sin(a),t-3200,blue)
      }
    }
    return broken?'Ward pecah · Pulse 1×':'Ward · '+(-age/1000).toFixed(1)+' s'
  }
  const col=broken?blue:violet
  if(age<740){
    oval(840,311,age*1.33,age*.57,col,broken?5:14)
    if(!broken&&age>110)oval(840,311,(age-110)*1.33,(age-110)*.57,gold,4)
  }
  for(const [,x,y] of party)burst(x,y-60,age-(840-x)/1.33,col)
  return broken?'Pulse · 1×':'Pulse · 2×'
}
function judgment(t){
  if(t<3000){
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3+t*.00085
      glow(840+Math.cos(a)*mix(210,45,t/3000),311+Math.sin(a)*mix(140,60,t/3000),26,j<4?gold:violet)
    }
    return 'Nerissa · '+((3000-t)/1000).toFixed(1)+' s'
  }
  for(let j=0;j<4;j++){
    const age=t-3000-j*215,q=age/360
    if(q<0||q>1)continue
    const x=mix(740,-150,q*1.6),y=163+j*117
    c.save();c.globalAlpha=Math.sin(Math.PI*q);c.fillStyle=gold
    if($('fx').checked){c.shadowColor=gold;c.shadowBlur=20}
    c.beginPath();c.moveTo(740,307);c.quadraticCurveTo(430,y-120,x,y)
    c.quadraticCurveTo(430,y-64,740,307);c.fill();c.restore()
    for(const [,a,b] of party)glow(a,b-53,43,gold)
  }
  for(let j=0;j<2;j++){
    const age=t-3920-j*380,q=age/520
    if(q<0||q>1)continue
    const k=j?1:-1,r=1-clamp(q*1.65)
    c.save();c.translate(150-k*230*r,417-280*r);c.rotate(-k*.64)
    c.globalAlpha=clamp((1-q)*3);c.fillStyle='#a546fe';c.strokeStyle='#ffebff';c.lineWidth=3
    const blade=new Path2D('M0 0 L-20 -121 L0 -190 L20 -121 Z')
    c.fill(blade);c.stroke(blade);line(0,-10,0,-172,'#fff6ff',4);c.restore()
    burst(150,417,age-315,violet)
  }
  return t<3920?'Empat tebasan cahaya':t<4800?'Dua bilah kristal':'Pemulihan'
}
function draw(t){
  if(!ready)return
  clock=t
  const cell=poses.findLast(([at])=>at<=t)[1]
  const big=unit==='azrael',skill=key in skills
  const cut=$('break').checked&&!$('break').disabled
  const stop=cut&&t>=interruptAt()
  const zoom=$('zoom').checked
  const moving=key==='move',physical=unit==='rovanis'||big
  const heavy=key==='dawn'||key==='crown'
  const impact=key==='dawn'?2400:key==='crown'?1040:610
  const hit=t-impact
  const step=clamp((hit+260)/260)-clamp((hit-170)/410)
  const melee=physical&&(heavy||key==='attack')
  const home=big?840:905
  const x=moving?mix(1000,520,t/clip[1]):melee?mix(home,big?535:478,step):home
  const y=big?421:404
  const effect=key==='judgment'||key==='ward'
  const darkness=effect?clamp((t-230)/640)*clamp((clip[1]-t-530)/700):0
  c.save()
  if(zoom){c.translate(600,507);const s=big?1.65:2.4;c.scale(s,s);c.translate(-Math.min(x,1200-600/s),-y)}
  c.drawImage(pics[units[unit][2]===70?'throne':'cathedral'],0,0,1200,600)
  c.fillStyle='rgba(14,8,37,'+(.2+.47*darkness)+')';c.fillRect(0,0,1200,600)
  if(darkness&&$('fx').checked){
    c.save();c.globalAlpha=darkness
    glow(600,103,109,violet);oval(600,103,60,60,'#0a0820');oval(600,103,61,61,gold,3);c.restore()
  }
  let caption='Pose '+String(cell).padStart(2,'0')
  if(!zoom)for(const [name,u,v] of party){
    const marked=key==='judgment'&&t>=800&&t<5620&&!stop&&name==='nerissa'
    if(marked)mark(u,v,violet)
    if(heavy&&u===350&&hit<0)mark(u,v,gold)
    oval(u,v,47,9,'#1a0d2b88')
    c.drawImage(pics[name],0,256,340,256,u-93,v-135,186,140)
    if(marked)badge(u+65,v-114,'judgment',violet)
  }
  const bob=cell===4?2*Math.sin(t*Math.PI/900):moving?5*Math.sin(t*Math.PI/220):0
  sprite(unit,cell,x,y+bob,big ? .6 : .70)
  if(stop&&key!=='ward'){
    if(!big)command(t,x,y,true)
    caption=key==='crown'?'Parry · Tebasan ditangkis':key==='judgment'?'Break · Ultimate batal':'Stun · Perintah batal'
    burst(key==='crown'?410:x,y-81,t-interruptAt(),blue)
  }else if(key==='grace')caption=grace(t,x,y)
  else if(skill&&!big)caption=command(t,x,y)
  else if(key==='ward')caption=t<500?'Sayap menutup':ward(t,stop)
  else if(key==='judgment')caption=t<800?'Persiapan':judgment(t-800)
  else if(heavy||key==='attack'){
    if(melee){
      arc(370,346,(hit+100)/440,key==='dawn'?violet:gold)
      burst(350,329,hit,gold)
      if(heavy)burst(350,461,hit+10,violet)
    }else arrow(x-63,y-81,350,330,hit,unit==='cael'?violet:green)
    caption=hit<0?'Persiapan · '+(-hit/1000).toFixed(1)+' s':hit<390?'Serangan':'Pemulihan'
  }else if(key==='hit'||key==='down')burst(x,y-75,t-280,red)
  else if(key==='cast'&&cell===8)glow(x-60,y-100,38,violet)
  c.restore()
  c.fillStyle='#100e22df';c.fillRect(0,0,441,89)
  c.fillStyle='#ffe3aa';c.font='bold 26px Georgia';c.fillText(clip[0],22,36,397)
  c.font='19px system-ui';c.fillStyle='#eee2ff';c.fillText(caption,22,68,397)
  c.fillStyle=stop?blue:gold;c.fillRect(0,86,441*t/clip[1],3)
  $('seek').value=t;$('time').textContent=(t/1000).toFixed(2)+' / '+(clip[1]/1000).toFixed(2)+' s'
}
function interruptAt(){
  return ({crown:1040,judgment:3150,ward:3200})[key]??1450
}
function selectClip(){
  key=$('clip').value
  clip=skills[key]||basics[key]
  $('seek').max=clip[1]-1
  $('break').disabled=!(key in skills)||key==='dawn'||key==='grace'
  const interrupted=$('break').checked&&!$('break').disabled
  poses=clip[2]
  if(interrupted){
    const at=interruptAt()
    const outcome=key==='ward'?[[at,15],[4500,14],[5230,15],[5700,4]]:
      [[at,key==='judgment'?23:10],[at+(key==='judgment'?1220:510),4]]
    poses=poses.filter(([t])=>t<at).concat(outcome)
  }
  $('note').textContent=clip[3]||'Gunakan tombol ‹ dan › untuk melihat setiap pose atau perbesar karakter untuk memeriksa detail.'
  clock=0;draw(0)
}
function selectUnit(){
  const id=location.hash.slice(1)
  unit=Object.hasOwn(units,id)?id:'rovanis'
  const [name,title,floor,options]=units[unit]
  $('title').textContent=name+' · '+title
  $('floor').textContent='F'+floor
  for(const btn of $('units').children)btn.setAttribute('aria-pressed',String(btn.id===unit))
  $('clip').replaceChildren()
  for(const k of [...options,...Object.keys(basics)])$('clip').add(new Option((skills[k]||basics[k])[0],k))
  $('break').checked=false
  selectClip()
}
function play(on){
  run=on;$('play').textContent=run?'Jeda':'Putar';previous=undefined
}
function tick(now){
  if(run&&ready)draw((clock+(now-(previous??now))*Number($('speed').value))%clip[1])
  previous=now;requestAnimationFrame(tick)
}
function jump(dir){
  play(false)
  const i=poses.findLastIndex(([at])=>at<=clock)
  draw(poses[(i+dir+poses.length)%poses.length][0])
}
for(const [id,[name]] of Object.entries(units)){
  const b=document.createElement('button');b.id=id;b.textContent=name
  b.onclick=()=>{location.hash=id};$('units').append(b)
}
window.onhashchange=selectUnit
$('clip').onchange=()=>{$('break').checked=false;selectClip()}
$('break').onchange=selectClip
$('fx').onchange=$('zoom').onchange=()=>draw(clock)
$('seek').oninput=()=>{play(false);draw($('seek').valueAsNumber)}
$('play').onclick=()=>play(!run)
$('prev').onclick=()=>jump(-1)
$('next').onclick=()=>jump(1)
Promise.all(Object.entries(paths).map(async ([k,path])=>{
  const im=new Image();im.src=path;await im.decode();pics[k]=im
})).then(()=>{
  ready=true;selectUnit();play(run);requestAnimationFrame(tick)
}).catch(()=>{$('note').textContent='Atlas tidak dapat dimuat. Periksa folder assets/monsters/celestia.'})
