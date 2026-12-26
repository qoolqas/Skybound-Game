'use strict'
// Party 1 is independent of the party currently selected for combat.
function hallGear(g){
  return {slot:g.slot,role:g.role,setId:g.setId,name:gearName(g),rarity:rarities[g.rarity],stats:gearStats(g)}
}
function hallBattleStats(s){
  const {hp,maxMp,physicalAtk,magicAtk,healingPower,physicalDef,magicDef,criticalRate}=s
  return {hp,maxMp,physicalAtk,magicAtk,healingPower,physicalDef,magicDef,criticalRate}
}
function hallParty(state,index=0){
  return state.parties[index].flatMap((key,slot)=>{
    if(key==null)return []
    const h=state.heroes[key]
    const gear=state.gear.filter(g=>g.owner===key).sort((a,b)=>a.slot-b.slot)
      .map(hallGear)
    const battle=stats(state,key)
    return [{slot,id:h.heroDefinitionId,level:h.level,power:battle.power,battle:hallBattleStats(battle),
      ascension:h.ascensionRank,resonance:h.resonanceRank,skills:{...h.skillLevels},gear}]
  })
}
const trophyIcon='<svg class="cup" viewBox="0 0 48 48" aria-hidden="true"><path fill="none" stroke="#e4a34a" stroke-width="4" d="M13 10H4Q4 26 18 25M35 10H44Q44 26 30 25"/><path fill="#ffd67a" stroke="#794322" stroke-width="1.5" d="M10 5H38Q38 26 27 30L28 36L36 39V44H12V39L20 36L21 30Q10 26 10 5Z"/><path fill="#945329" d="M24 9L26 15L33 15L28 19L30 25L24 21L18 25L20 19L15 15L22 15Z"/></svg>'
const hallTabs={power:'Party Power',floor:'Top Floor',pulls:'Most Pulls',dragon:'Ice Dragon'}
const hallCache=new Map()
let hallCategory='power',hallRequest=0
const hallText=value=>String(value??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const hallNumber=value=>Number.isFinite(value)?fmt(value):'—'
function hallFace(id,photo){
  const def=Object.hasOwn(definitions,id)?definitions[id]:definitions.dain
  const card=def.assetReferences.card
  const clean=photo?.replace(/\s/g,'')
  if(clean&&/^[A-Za-z0-9+/]+=*$/.test(clean))
    return `<i class="face photoFace" style="background-image:url(data:image/webp;base64,${clean}),url(${card})"></i>`
  return `<i class="face" style="background-image:url(${card})"></i>`
}
const hallCollection=row=>'Hero '+hallNumber(row.owned)+'/'+catalog.length
function hallRow(row,mine=false){
  const medal=row.place<=3?'medal'+row.place:''
  const score=hallCategory==='dragon'?dragonTime(row.score):(hallCategory==='floor'?'F':'')+hallNumber(row.score)
  const collection=hallCategory==='pulls'?'<small>'+hallCollection(row)+'</small>':''
  return btn(`<b>#${row.place}</b>${hallFace(row.portrait,row.photo)}<strong>${hallText(row.username)}${row.mine?' · You':''}</strong><b class="hallScore">${score}${collection}</b><span>›</span>${hallCategory==='power'?hallPartyPreview(row.party):hallCategory==='dragon'?hallDragonTeams(row.dragonTeams):''}`,
    'hallPlayer '+row.username,`hallRow ${hallCategory} ${medal} ${mine?'myRank':''}`)
}
function hallList(data){
  const tabs=Object.entries(hallTabs).map(([id,label])=>btn(label,'hall '+id,'sub '+(hallCategory===id?'active':''))).join('')
  const rows=data.rows.filter(r=>r.place>=1&&r.place<=20)
  const me=data.rows.find(r=>r.mine)
  const info={power:'Best recorded Party 1 · Tap a player for builds',floor:'Highest floor cleared',pulls:'Lifetime summons · Each 10× counts as 10',dragon:'Fastest total time · Waves + Ice Dragon'}
  panel('Hall of Fame',`<div class="hallTabs">${tabs}</div><small>${info[hallCategory]}</small>
    <div class="hallRows" aria-label="Top 20">${rows.map(r=>hallRow(r)).join('')||'<p>No ranked players yet.</p>'}</div>
    ${me?hallRow(me,true):SpireAccount.online?'<small>Your rank · Unranked</small>':''}
    <small>Top 20 · ${data.preview?'Local preview':'Updated '+new Date(data.updated).toLocaleString()+' · Every 15 min'}</small>`)
  modal.classList.add('hall')
}
function hallFormation(party){
  const field=heroPositions.map(([col,row],slot)=>{
    const hero=party.find(h=>h.slot===slot)
    const unit=hero?formationUnit(definitions[hero.id],hallNumber(hero.level)):''
    return `<div class="deploy ${hero?'':'vacant'}" style="grid-area:${row+2}/${col+1};--phase:-${slot*.43}s">${unit}</div>`
  })
  return '<div class="hallField battlefield"><h3>Backline</h3><h3>Frontline</h3>'+field.join('')+'</div>'
}
function hallEquipment(hero){
  return '<div class="hallGear">'+slots.map((name,k)=>{
    const g=hero.gear.find(item=>item?.slot===k)
    if(!g)return '<div><b>—</b><small>'+name+'</small></div>'
    const rarity=rarities.indexOf(g.rarity)
    const item={slot:k,rarity,role:roles.includes(g.role)?g.role:'Tank',setId:g.setId}
    const label=epicSet(item)?.name??g.rarity
    return `<div title="${hallText(g.stats).replaceAll('"','&quot;')}">${gearImage(item)}<small>${name}</small><b class="r${rarity}">${hallText(label)}</b></div>`
  }).join('')+'</div>'
}
function hallHero(h){
  if(!Object.hasOwn(definitions,h.id)||!heroPositions[h.slot])return ''
  const def=definitions[h.id],[front,row]=heroPositions[h.slot]
  const skills=['active','ultimate','passive'].map(k=>{
    const skill=k==='passive'?def.passiveReference:def.skillReferences[k]
    const bonus=h.skills?.[k]&&h.resonance>=progression.skillRanks[k]?' <strong class="resBonus">+1</strong>':''
    return `<p>${k} · ${hallText(skill.name)} · Lv. ${hallNumber(h.skills?.[k])}${bonus}</p>`
  }).join('')
  const fields=['hp','maxMp',def.skillReferences.active.scaling,'physicalDef','magicDef','criticalRate']
  const statsPanel=h.battle&&fields.every(key=>Number.isFinite(h.battle[key]))&&Number.isFinite(h.power)
    ?statTable(def,{level:h.level,ascensionRank:h.ascension,resonanceRank:h.resonance},{...h.battle,power:h.power},true):''
  return `<details class="hallHero" data-slot="${h.slot}"><summary>${hallFace(h.id)}<span><b>${def.name}</b> · ${'★'.repeat(def.originStar)} · Lv. ${hallNumber(h.level)}
    <br><small>${front?'Front':'Back'} ${['top','middle','bottom'][row]} · ${hallNumber(h.power)} power</small></span></summary>
    <p>${def.class} · Ascension ${hallNumber(h.ascension)} · Resonance ${hallNumber(h.resonance)}</p>
    <h3>Skills</h3>${skills}<h3>Equipment</h3>${hallEquipment(h)}${statsPanel}</details>`
}
function hallPartyPreview(party=[]){
  const cards=Array.from({length:5},(_,i)=>{
    const hero=party?.[i]
    if(!hero||!Object.hasOwn(definitions,hero.id))return '<i class="hallMini empty">—</i>'
    const def=definitions[hero.id]
    return `<i class="hallMini"><img loading="lazy" src="${def.assetReferences.card}" alt="${def.name}">
      <small>Lv. ${hallNumber(hero.level)}</small></i>`
  })
  return '<i class="hallPartyPreview">'+cards.join('')+'</i>'
}
function hallDragonTeams(teams){
  if(!Array.isArray(teams)||teams.length!==2)return '<small class="hallTeamsMissing">Teams unavailable for this record</small>'
  return '<i class="hallDragonTeams">'+teams.map((party,i)=>
    '<small>Party '+(i+1)+'</small>'+hallPartyPreview(party)).join('')+'</i>'
}
function hallPartyDetails(team,index,power){
  const party=(team??[]).filter(h=>Object.hasOwn(definitions,h.id)&&Number.isInteger(h.slot)&&heroPositions[h.slot]).slice(0,5)
  if(!party.length)return '<p>No Party 1 record yet.</p>'
  const total=power??party.reduce((sum,h)=>sum+h.power,0)
  return `<section class="hallTeam" data-party="${index+1}">
    <h3><span>Party ${index+1}</span> · <span>${hallNumber(total)} power</span></h3>
    ${hallFormation(party)}${party.map(hallHero).join('')}</section>`
}
function hallDragonDetails(data){
  const preview=hallDragonTeams(data.dragonTeams)
  if(!data.dragonTeams)return preview
  if(!data.dragonBuilds)return preview+'<p>Hero details unavailable for this record</p>'
  return preview+data.dragonBuilds.map((team,i)=>hallPartyDetails(team,i)).join('')
}
async function hallAction(cmd,arg){
  const request=++hallRequest
  const profile=cmd==='hallPlayer'?arg:null
  if(cmd==='hall')hallCategory=arg
  page='hall'
  const prev=profile?'hallBack':''
  panel('Hall of Fame','<p>Loading rankings…</p>',prev)
  try{
    const key=hallCategory
    const cached=hallCache.get(key)
    const data=!profile&&cached?.until>Date.now()?cached.data:await SpireAccount.ranking(hallCategory,0,profile)
    if(request!==hallRequest||page!=='hall')return
    if(!profile){
      if(data!==cached?.data)hallCache.set(key,{data,until:Date.now()+300000})
      return hallList(data)
    }
    if(!data)return panel('Adventurer','<p>Profile unavailable.</p>',prev)
    panel('Adventurer',`<div class="hallIdentity">${hallFace(data.portrait,data.photo)}
      <h3>${hallText(data.username)} · Lv. ${hallNumber(data.level)}</h3>
      <p>Floor ${hallNumber(data.floor)} · ${hallNumber(data.pulls)} pulls · ${hallCollection(data)}</p>
      ${data.dragon?'<p>Ice Dragon · '+dragonTime(data.dragon)+'</p>':''}</div>
      ${hallCategory==='dragon'?hallDragonDetails(data):hallPartyDetails(data.party,0,data.power)}`,prev)
  }catch{
    if(request===hallRequest&&page==='hall')panel('Hall of Fame','<p>Online rankings unavailable. Please try again later.</p>'+btn('Retry','hall '+hallCategory,'sub'),prev)
  }
}

let avatarState={},photoBusy=false,photoVersion=0
const profileFace=()=>hallFace(p.heroes[p.avatar].heroDefinitionId,avatarState.photo)
async function loadPhoto(){
  const version=++photoVersion
  try{
    const result=await SpireAccount.photo('read')
    if(version!==photoVersion)return
    avatarState=result
    const current=$('#hud .profile .face')
    if(current)current.outerHTML=profileFace()
    if(page==='profile'||page==='chooseAvatar'&&!$('#cropCanvas'))go(page)
  }catch{/* The selected hero is always available offline. */}
}
function photoControls(){
  if(!SpireAccount.online)return '<small>Log in to upload a public photo.</small>'
  return `<div class="photoControls"><p>Public photo · JPG, PNG or WebP up to 10 MB</p>
    ${avatarState.blocked?'<small>Photo uploads disabled</small>':'<input id="photoFile" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose public photo">'}
    ${avatarState.photo?btn('Remove photo','photoRemove','sub'):''}
    <div id="cropArea"></div></div><h3>Hero portraits</h3>`
}
async function preparePhoto(event){
  const input=event.target,file=input.files[0],area=$('#cropArea')
  if(!file)return
  area.replaceChildren()
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10485760)return toast('Choose a JPG, PNG or WebP up to 10 MB')
  try{
    const image=await createImageBitmap(file)
    if(!input.isConnected||input.files[0]!==file){image.close();return}
    area.innerHTML='<canvas width="256" height="256" id="cropCanvas"></canvas>'+
      ['Zoom','Horizontal','Vertical'].map((label,i)=>`<label>${label}<input type="range" min="${i?0:100}" max="${i?100:300}" value="${i?50:100}"></label>`).join('')+action('Use public photo','photoSave')
    const canvas=$('#cropCanvas'),ctx=canvas.getContext('2d',{alpha:false})
    const draw=()=>{
      const [zoom,x,y]=[...area.querySelectorAll('input')].map(el=>+el.value)
      const side=Math.min(image.width,image.height)*100/zoom
      ctx.fillStyle='#15243b';ctx.fillRect(0,0,256,256)
      ctx.drawImage(image,(image.width-side)*x/100,(image.height-side)*y/100,side,side,0,0,256,256)
    }
    area.oninput=draw
    draw()
  }catch{toast('Unable to open this image')}
}
function avatarWebp(canvas,limit){
  for(const quality of [.86,.75,.6,.45,.3,.15]){
    const url=canvas.toDataURL('image/webp',quality)
    if(!url.startsWith('data:image/webp;base64,'))break
    const raw=atob(url.split(',')[1])
    // Some browsers wrap the opaque frame with VP8X and an ICC profile.
    // Send just the lossy frame, without metadata or animation chunks.
    const sizes=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer)
    for(let i=12;i+8<=raw.length;){
      const size=sizes.getUint32(i+4,true)
      const end=i+8+size+(size%2)
      if(raw.slice(i,i+4)==='VP8 '&&end<=raw.length&&12+end-i<=limit){
        sizes.setUint32(4,4+end-i,true)
        return btoa('RIFF'+String.fromCharCode(...new Uint8Array(sizes.buffer,4,4))+'WEBP'+raw.slice(i,end))
      }
      i=end
    }
  }
  throw Error('Cannot compress this photo in this browser')
}
async function changePhoto(cmd,hero){
  if(photoBusy)return
  photoBusy=true
  photoVersion++
  try{
    if(cmd==='photoSave'){
      const canvas=$('#cropCanvas'),thumb=document.createElement('canvas')
      thumb.width=thumb.height=64
      thumb.getContext('2d',{alpha:false}).drawImage(canvas,0,0,64,64)
      avatarState=await SpireAccount.photo('upload',avatarWebp(canvas,40960),avatarWebp(thumb,5120))
    }else avatarState=await SpireAccount.photo('remove')
    hallCache.clear()
    if(hero!==undefined)p.avatar=hero
    save()
    if(page==='chooseAvatar'||page==='profile')go('profile')
    toast(avatarState.photo?'Photo updated':'Hero portrait selected')
  }catch(e){
    toast(['Wait five minutes','Uploads disabled','Cannot compress this photo in this browser'].includes(e.message)?e.message:'Photo update failed. Please retry.')
  }finally{photoBusy=false}
}
