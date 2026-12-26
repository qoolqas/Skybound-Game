'use strict'
function invasionTime(seconds){
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
function updateInvasionClock(){
  const entry=$('#towerModes .invasion')
  if(!entry||p.clear<60)return
  const {available,wait,remaining}=invasionStatus(p)
  entry.disabled=false
  const label=wait?invasionTime(wait):'Ice Dragon'
  if(entry.dataset.time!==label){
    entry.dataset.time=label
    entry.querySelector('span').textContent=label
  }
  const timer=$('#raidClock')
  if(!timer)return
  const counter=timer.previousElementSibling
  if(counter.dataset.wait!==String(!!wait)){
    counter.dataset.wait=String(!!wait)
    counter.textContent=wait?'Next attempt':'Attempts'
  }
  timer.textContent=wait?label:remaining+' / 3'
  const launch=$('.raidActions [data-do="fight"]')
  if(launch)launch.disabled=!available
}
function invasionProgress(b){
  if(b.stage.boss)return b.foes[0].rage?'Frozen Rage':'Defeat Ice Dragon'
  if(b.nextWave)return 'Next wave · '+Math.ceil(b.nextWave-b.time)+'s'
  return 'Wave '+(b.waveIndex+1)+'/3'
}
function invasionTeam(index){
  const team={...p,preset:index}
  const ids=party(team).filter(id=>id!==null)
  const faces=ids.map(id=>'<img src="'+art(id)+'" title="'+copyName(id)+'" alt="'+copyName(id)+'">')
  while(faces.length<5)faces.push('<i>+</i>')
  return `<button class="raidTeam" data-do="raidParty ${index}">
    <strong>Party ${index+1} · <span>${index?'Wave Defense':'Dragon Hunt'}</span></strong>
    <small>${index?'3 × Wave · 120s':'Ice Dragon · 180s'}</small>
    <div>${faces.join('')}</div>
    <small>${partyMining(team)?'Recall or swap mining heroes first':ids.length+'/5 · '+fmt(power(team))}</small>
    <b>Edit formation</b></button>`
}
function dragonGemReward(amount){
  return `<div class="dragonGems"><span>${amount===1500?'First clear':'Replay rewards'}</span> · ${rich({gems:amount})}</div>`
}
function invasionPanel(){
  page='invasion'
  stage=invasionStage()
  const status=invasionStatus(p)
  const boss=invasionMonster('iceDragon'),stats=monsterStats(boss,stage)
  panel('Invasion',`<div class="raidBrief">
    <div class="raidBanner"><div><small>9 slots · Colossal</small><h3>Ice Dragon</h3>
    <span>${fmt(stats.hp)} HP</span><span>${fmt(stats.atk)} ATK · ${stats.def} DEF</span></div></div>
    ${heading('Recommended gear','Epic Skyward · F60')}
    <div class="raidTeams">${invasionTeam(1)}${invasionTeam(0)}</div>
    <p>${stage.hint}</p>
    <p>${invasionStage(true).hint}</p>
    <details><summary>Enemies and Freeze</summary>
      <p>No stamina, fatigue or potions. Each party fights alone.</p>
      ${invasionWaves.map((wave,i)=>'<p><b>Wave '+(i+1)+'</b> · '+[...new Set(wave)].map(id=>{
        const m=invasionMonster(id)
        return wave.filter(k=>k===id).length+' × '+m.name+(m.cells?' ('+m.cells+')':'')
      }).join(' · ')+'</p>').join('')}
      <p>Freeze lasts 4s. It cannot be broken. Healing and shields still work. After thawing, heroes resist Freeze for 5s.</p>
      <p>Dragon Claw and Tail Sweep deal physical damage. Frozen Breath deals magic damage and slows attacks. Three Chill stacks cause Freeze.</p>
      <p>Dragon Claw deals 50% more damage to frozen heroes. After Ice Prison, shield the red target within 1.5s to soften Shatter. A Break interrupts it.</p>
      <p>At 70% HP, Ice Prison and Absolute Zero unlock. Watch for the 3s warning. At 30% HP, Frozen Rage speeds up attacks.</p>
    </details>
    ${dragonGemReward(invasionDiamonds(p))}
    <details><summary class="r3">1 Unique armor + 1 Unique weapon + 5% bonus accessory</summary>
      <p>Both parties must win to earn all rewards.</p>
      <div class="raidLoot">${[0,1,2,3,4,5,6,7].map(slot=>gearImage({slot,role:'Tank',rarity:3,setId:iceDragonSet.id})).join('')}</div>
      <p>Weapons grant ATK. Shields and armor grant DEF or HP. Accessories grant HP or ATK.</p>
      ${setBonuses(iceDragonSet)}<p>${pairText(iceDragonSet)}</p>
    </details>
    <p>Win or fail 3 times to start a 15-minute wait. Retreating or closing the game counts as a failure. Each attempt starts at Wave 1.</p>
    ${status.ready?'':'<small>Assign heroes to both parties and recall any miners.</small>'}
    <div class="between raidActions"><span><b></b> · <strong id="raidClock"></strong></span>
    ${action('Start Battle','fight',!status.available)}</div>
  </div>`)
  modal.classList.add('invasionView')
  updateInvasionClock()
}
function dragonEntrance(ended){
  const intro=document.createElement('div')
  intro.className='dragonIntro'
  intro.innerHTML=`<div class="dragonScene"><div class="dragonActor"><i></i></div></div>
    <div class="dragonCaption" role="status">
      <strong>Party 2</strong><b>All waves cleared</b>
    </div><button class="sub">Skip</button>`
  $('#arena').append(intro)
  const skip=intro.querySelector('button')
  const reduced=reducedMotion.matches
  const start=performance.now()
  function hunt(){
    if(game!==ended||!intro.isConnected)return
    cancelAnimationFrame(frame)
    intro.remove()
    stage={...invasionStage(true),waveTime:ended.time}
    startBattle()
    const christmas=p.events?.christmas2026
    if(christmasCapital&&christmas&&!christmas.hunt){
      christmas.hunt=true
      save()
    }
  }
  skip.onclick=hunt
  function tick(now){
    if(game!==ended){intro.remove();return}
    const elapsed=now-start
    if(elapsed>=(reduced?2000:3600))return hunt()
    if(elapsed>=(reduced?900:1100)&&!intro.classList.contains('hunt')){
      intro.classList.add('hunt')
      intro.querySelector('strong').textContent='Party 1'
      intro.querySelector('b').textContent='Ice Dragon'
    }
    frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
}
function dropSource(g){
  if(g.slot>=6)return '<span>Bonus drop</span>'
  return g.slot<2?'<span>Party 1</span> · <span>Dragon Hunt</span>':'<span>Party 2</span> · <span>Wave Defense</span>'
}
function dragonVictory(ended,loot){
  const scene=document.createElement('div')
  scene.className='dragonIntro dragonVictory'
  // Cut the idle pose into adjoining shards around the dragon's chest.
  const edges=[[0,0],[25,0],[46,0],[70,0],[100,0],[100,42],[100,100],[62,100],[37,100],[12,100],[0,100],[0,58]]
  const shards=edges.map(([x,y],i)=>{
    const [a,b]=edges[(i+1)%edges.length]
    return `<i style="clip-path:polygon(32% 60%,${x}% ${y}%,${a}% ${b}%);--dx:${(x+a)/2-32}%;--dy:${(y+b)/2-60}%;--spin:${i%2?28:-32}deg"></i>`
  }).join('')
  scene.innerHTML=`<div class="clearCity"></div><div class="iceShards">${shards}</div>
    <div class="dragonCaption"><b>Skybound is safe</b></div>
    <div class="uniqueReveal" role="status"><h2>Unique drops</h2><div>
      ${loot.map((g,i)=>`<div class="dropCard" style="--delay:${i*.4}s">
        <small>${dropSource(g)}</small>${gearImage(g)}<b>${gearName(g)}</b>
        <span>${g.role||slots[g.slot]}</span></div>`).join('')}
    </div>${dragonGemReward(ended.dragonGems)}</div><button class="sub">Skip</button>`
  $('#arena').append(scene)
  const start=performance.now(),reduced=reducedMotion.matches
  function done(){
    if(game!==ended||!scene.isConnected)return
    cancelAnimationFrame(frame)
    scene.remove()
    $('#arena').style.setProperty('--arena-art','url(assets/invasion-clear.webp)')
    showResult(true,loot)
  }
  scene.querySelector('button').onclick=done
  function tick(now){
    if(game!==ended){scene.remove();return}
    const age=now-start
    if(age>=(reduced?900:2500))scene.classList.add('revealed')
    if(age>=(reduced?2500:4600+(loot.length-2)*400))return done()
    frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
}
function invasionResult(won,loot){
  const clear=game.dragonClear
  const times=clear?`<div class="dragonTimes">
    <div class="between"><span>Party 2</span><b>${dragonTime(clear.waves)}</b></div>
    <div class="between"><span>Party 1</span><b>${dragonTime(clear.boss)}</b></div>
    <div class="between"><strong>Total Time</strong><strong>${dragonTime(clear.total)}</strong></div>
    ${clear.best?'<strong>🏆 New personal best!</strong>':'<small>Personal best</small> '+dragonTime(p.dragonBestCs)}
  </div>`:''

  panel(game.result,`<div class="raidBrief">
    ${heading(stage.name,clear?'Invasion':'Party '+(stage.boss?1:2)+' · '+game.time.toFixed(1)+'s')}
    ${times}
    ${won?dragonGemReward(game.dragonGems):''}
    ${won?loot.map(g=>'<small>'+dropSource(g)+'</small>'+itemText(g)).join(''):'<p>'+(game.time>=stage.duration?'Time up':stage.hint)+'</p>'}
    ${recap()}
    <p><b></b> · <strong id="raidClock"></strong></p>
    <div class="between">${btn('Home','retreat','sub')}${action('Invasion','next')}</div>
  </div>`)
  updateInvasionClock()
}
