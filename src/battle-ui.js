'use strict'
const canvas=$('#field'),battleBounds=$('#battleBounds')
const phonePortrait=matchMedia('(pointer:coarse) and (max-width:600px) and (orientation:portrait)')
// Keep touch laptops on the desktop path. Orientation changes don't change the device.
const mobileBattle=matchMedia('(pointer:coarse)').matches&&
  (navigator.userAgentData?.mobile??/Android|iPhone|iPod|Mobile/i.test(navigator.userAgent))
function updateBattleLayout(){
  battleBounds.classList.toggle('phonePortrait',phonePortrait.matches)
}
phonePortrait.addEventListener('change',updateBattleLayout)
updateBattleLayout()
function targetCenterY(u){
  if(u.celestial==='azrael')return u.y-heightOf(u)*.47
  return u.y-(phonePortrait.matches?heightOf(u)*.45:55)
}
function selectHero(hero){
  if(!hero?.hp||game.result||paused)return
  game.selectedHero=game.selectedHero===hero?null:hero
  updateCommands()
  paint()
}
canvas.addEventListener('click',e=>{
  if(!game||game.result||paused)return
  const r=battleBounds.getBoundingClientRect()
  const x=(e.clientX-r.left)*1200/r.width,y=(e.clientY-r.top)*580/r.height
  const distanceTo=m=>Math.hypot((m.x-x)*r.width/1200,(targetCenterY(m)-y)*r.height/580)
  const hero=game.selectedHero
  const pool=hero?.hp?game.foes:game.allies
  const nearest=living(pool).sort((a,b)=>distanceTo(a)-distanceTo(b))[0]
  const hit=nearest?.dragon&&x>580&&y>90&&y<475?nearest:
    nearest&&distanceTo(nearest)<Math.max(30,(nearest.celestial==='azrael'?114:78)*r.height/580)?nearest:null
  if(!hero?.hp){
    if(hit)selectHero(hit)
    return
  }
  game.focusOn(hero,hit)
  if(hit)tutorial.targeted()
  game.selectedHero=null
  updateCommands()
  paint()
})
const controls=new Map()
let game,paused=false,lastTime=0,frame,slowUntil=0,impactUntil=0,hitStopUntil=0,battleRate=1
function battleDelta(now,dt){
  if(reducedMotion.matches){
    battleRate=1
    return dt
  }
  if(now<hitStopUntil)return 0
  const target=now<impactUntil ? .38 : now<slowUntil ? .58 : 1
  // Integrate the easing curve in real seconds, independent of display refresh rate.
  const tau=target<battleRate ? .028 : .065
  const change=(target-battleRate)*-Math.expm1(-dt/tau)
  battleRate+=change
  return target*dt-change*tau
}
const shieldMark='<svg viewBox="0 0 24 26" aria-hidden="true"><path fill="currentColor" d="M12 1 23 5V12Q22 20 12 25Q2 20 1 12V5ZM12 4v17q7-4 8-10V7Z" fill-rule="evenodd"/></svg>'
const clockMark='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6v6l4 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
function startBattle(){
  modal.close();page=''
  $('#home').hidden=true
  $('#arena').hidden=false
  $('#arena').style.setProperty('--arena-art','url("'+arenaArt(stage)+'")')
  game=new Battle(p,stage)
  if(stage.invasion==='hunt')battleImage('assets/invasion-clear.webp')
  game.foes.forEach(enemyArt)
  if(stage.celestia){
    for(const m of game.foes)enemySpecialArt(m)
    for(const i of [19,20])battleImage('assets/loot/eclipse/'+i+'.webp')
    if(stage.boss)battleImage('assets/celestia-dawn.webp')
  }
  if(stage.invasion)for(const id of Object.keys(invasionEnemies))enemyArt(invasionMonster(id))
  for(const id of stage.reinforcements||[])enemyArt(monsters[id])
  for(const m of game.foes)if(m.summon)enemyArt(monsters[m.summon])
  if(recordFatigue(p,game))save()
  soundscape.select(musicScene(stage))
  for(const hero of game.allies)hero.art=loadHeroArt(hero.assetReferences)
  paused=false
  slowUntil=impactUntil=hitStopUntil=0
  battleRate=1
  $('#battleHUD').innerHTML=`
    <div class="objective"><small>${stage.invasion?'Party '+(stage.boss?1:2):stage.dungeon<0?'Floor '+stage.floor:'Tier '+stage.tier}　✦　${stage.type}</small>
      <strong>${stage.name}</strong><span id="progress"></span></div>
    <div class="timepiece">${clockMark}<b id="timer"></b></div>
    <div class="battleTools">
      <div class="row"><button class="sub" data-do="auto" aria-pressed="${game.auto}" title="Automatically use skills and ultimates">Auto</button>${btn(p.speed+'×','speed','sub')}${btn('Ⅱ','pause','sub')}</div>
      <div id="ranking" aria-label="Top damage dealers">
        <div class="rankHead"><b>Top DPS</b><span>DMG</span><span>DPS</span></div>
        <div class="rankList" tabindex="0">${game.allies.map((_,i)=>`<div class="rankLine"><b>${i+1}</b><strong></strong><span></span><em></em></div>`).join('')}</div>
      </div>
    </div>
    ${stage.boss||stage.dungeon===0?'<div class="boss"><span></span>'+bar(100)+'<small id="breakText"></small><i class="meter balanceBar"><b></b></i></div>':''}`
  $('[data-do="pause"]').ariaLabel='Pause and inspect battle'
  game.hudPanels=[...document.querySelectorAll('#battleHUD .boss,#battleHUD .battleTools,#battleHUD .objective')]
  controls.clear()
  $('#commands').innerHTML=game.allies.map((h,i)=>`
    <div class="command" id="u${h.id}" style="--tint:${h.color}">
      <button class="unit" type="button" aria-label="Choose target for ${h.name}">
        <div class="combatFace" style="background-image:url(${art(h.id)})">
          ${h.parryCD?'<span class="auto" title="Auto-parry">'+shieldMark+'<b></b></span>':''}
        </div>
        <div class="vitals">
          <div><b>${h.name}</b><small class="aggro"></small></div>
          <div class="hp">${bar(100)}<span></span></div>
          <div class="mp">${bar(100*h.mp/h.maxMp)}<span></span></div>
        </div>
      </button>
      <div class="abilities">
        ${btn('<b>Skill</b><small></small>','skill '+h.id,'skill')}
        ${btn('<b>Ult</b><small></small>','ult '+h.id,'ult')}
      </div>
    </div>`).join('')
  for(const [i,h] of game.allies.entries()){
    const view=$('#u'+h.id),get=sel=>view.querySelector(sel)
    const skill=get('.skill'),ult=get('.ult')
    skill.title=(i+1)+' · '+h.skill+' · '+h.cost+' MP · '+h.cooldown+'s · '+h.effect
    ult.title='Shift + '+(i+1)+' · '+h.ult+' · '+h.bonus
    skill.ariaLabel=h.name+' · '+h.skill
    ult.ariaLabel=h.name+' · '+h.ult
    const unit=get('.unit')
    unit.addEventListener('click',()=>selectHero(h))
    controls.set(h,{unit,view,skill,ult,mp:get('.mp span'),hp:get('.hp span'),parry:get('.auto b'),
      price:get('.skill small'),energy:get('.ult small'),aggro:get('.aggro'),bars:view.querySelectorAll('.meter b')})
  }
  updateCommands()
  lastTime=performance.now()
  frame=requestAnimationFrame(loop)
}
function advanceBattle(now,dt,background){
  game.step(battleDelta(now,dt)*p.speed)
  if(game.events.some(e=>e.potion&&!e.played))save()
  for(const e of game.events){
    if(e.played)continue
    e.played=true
    if(background)continue
    if(!reducedMotion.matches){
      if(e.kind==='pulse')impactUntil=now+175
      if(e.kind==='ultimate'&&!e.compact)slowUntil=now+abilityStyle(e).slow
      if(soulExecutionHit(e)){
        hitStopUntil=now+85
        impactUntil=now+260
      }
      else if(e.kind==='divineSlam'||e.finishingThrust||e.ult&&e.source?.element==='Gravity'){
        hitStopUntil=now+55
        impactUntil=now+225
      }
      else if(e.kind==='parry'||e.heavy||e.ult&&e.kind==='hit'&&!e.rapidHit)impactUntil=now+(e.ult?18*abilityStyle(e).tier:54)
    }
    playEffect(e)
  }
  return !game.result&&tutorial.battle(game)
}
let backgroundTimer
function loop(now,visibilityChanged=false){
  clearTimeout(backgroundTimer)
  if(!game||paused||game.result||tutorial.holding)return
  // Background timers can fire seconds apart. Keep potion saves and tutorial
  // checks frequent even when catching up after a suspended tab.
  const hidden=document.hidden
  if(!hidden&&!visibilityChanged)lastTime=Math.max(lastTime,now-100)
  const until=Math.max(now,lastTime)
  let held=false
  do{
    const next=Math.min(until,lastTime+100)
    const dt=(next-lastTime)/1000
    lastTime=next
    held=advanceBattle(next,dt,hidden||next<until)
  }while(lastTime<until&&!held&&!game.result)
  if(hidden&&!held&&!game.result){
    backgroundTimer=setTimeout(()=>loop(performance.now()),250)
    return
  }
  paint()
  updateCommands()
  if(held)return
  if(!game.result)frame=requestAnimationFrame(loop)
  else finish(now)
}
// Compare the source label, since the visible text may already be localized.
const battleLabels=new WeakMap()
function setText(node,text){
  if(battleLabels.get(node)===text)return
  battleLabels.set(node,text)
  node.textContent=text
}
function updateRanking(){
  if(game.time<game.rankAt&&!game.result)return
  game.rankAt=game.time+.22
  const leaders=game.damageRanking()
  document.querySelectorAll('.rankLine').forEach((row,i)=>{
    const h=leaders[i]
    row.style.setProperty('--share',100*h.total/Math.max(1,leaders[0].total)+'%')
    row.style.setProperty('--hero',h.color)
    setText(row.children[1],h.name)
    setText(row.children[2],fmt(h.total))
    setText(row.children[3],fmt(h.dps))
  })
}
function updateCommands(){
  const t=game.time,foes=living(game.foes)
  updateRanking()
  if(!game.selectedHero?.hp)game.selectedHero=null
  for(const [h,c] of controls){
    const hp=h.hp/h.max*100,mp=100*h.mp/h.maxMp
    if(!mobileBattle||c.hpWidth!==hp)c.bars[0].style.width=hp+'%'
    if(!mobileBattle||c.mpWidth!==mp)c.bars[1].style.width=mp+'%'
    setText(c.hp,h.hp+' / '+h.max)
    setText(c.mp,Math.floor(h.mp)+' MP'+(stage.potion?' · '+h.drinks+'/2':''))
    const incoming=foes.filter(m=>m.cast?.area?inBlast(m.cast.area,h):!m.cast?.summon&&m.focus===h)
    const capacity=h.capacity&&game.allies.some(a=>a!==h&&a.hp)?'/'+(h.capacity+Number(h.taunt>t)):''
    setText(c.aggro,h.hp&&(incoming.length||capacity)?'◆ '+incoming.length+capacity:'')
    const title=incoming.map(m=>m.name).join(', ')
    if(!mobileBattle||c.aggroTitle!==title)c.aggro.title=title
    c.view.classList.toggle('danger',h.hp>0&&h.hp/h.max<.32)
    c.view.classList.toggle('down',!h.hp)
    const selected=game.selectedHero===h
    if(!mobileBattle||c.unit.disabled!==!h.hp)c.unit.disabled=!h.hp
    if(!mobileBattle||c.selected!==selected)c.unit.setAttribute('aria-pressed',String(selected))
    const focused=!!h.order?.hp
    c.unit.classList.toggle('focused',focused)
    const target=focused?h.name+' → '+h.order.name:'Choose target for '+h.name
    if(c.targetLabel!==target){
      c.targetLabel=target
      c.unit.title=target
      c.unit.ariaLabel=target
    }
    if(c.parry){
      setText(c.parry,!h.hp?'KO':h.parryReady<=t?'Parry':(h.parryReady-t).toFixed(1)+'s')
      c.parry.parentElement.classList.toggle('spent',h.parryReady>t)
    }
    const approaching=h.hp&&!game.inReach(h)
    const skillDisabled=approaching||h.stun>t||!h.hp||h.mp<h.cost||h.cd>t||h.busy>t
    if(!mobileBattle||c.skill.disabled!==skillDisabled)c.skill.disabled=skillDisabled
    const cd=Math.max(0,h.cd-t)/h.cooldown*100
    if(!mobileBattle||c.cd!==cd)c.skill.style.setProperty('--cd',cd+'%')
    setText(c.price,!h.hp?'KO':approaching?(h.skillReferences.active.blessing?'No ally':'Closing'):h.cd>t?(h.cd-t).toFixed(1)+'s':h.cost+' MP')
    const gauge=Math.floor(100*h.energy/h.energyCost)
    const ultDisabled=!game.inReach(h,true)||stage.type==='Sealed'||h.stun>t||!h.hp||gauge<100||h.busy>t
    if(!mobileBattle||c.ult.disabled!==ultDisabled)c.ult.disabled=ultDisabled
    if(!mobileBattle||c.gauge!==gauge)c.ult.style.setProperty('--energy',gauge+'%')
    if(mobileBattle){
      c.hpWidth=hp
      c.mpWidth=mp
      c.aggroTitle=title
      c.selected=selected
      c.cd=cd
      c.gauge=gauge
    }
    setText(c.energy,stage.type==='Sealed'?'Sealed':gauge===100?'Ready':gauge+'%')
  }
  const left=Math.max(0,Math.ceil(stage.duration-t))
  setText($('#timer'),Math.floor(left/60)+':'+String(left%60).padStart(2,'0'))
  const goal={
    Defense:'Keep all heroes alive',Retrieval:game.kills+' / '+stage.quota+' relics',Hunt:'Hunt the '+(monsters[stage.huntId]?.name||'target'),
    Survival:stage.swarm&&game.nextWave<stage.duration&&game.nextWave-t<=2?'Reinforcements · '+Math.ceil(game.nextWave-t)+'s':'Hold the line', 'Elite Hunt':'Defeat all elite guards', 'Boss Battle':game.foes[0].name,
    Silence:'Defeat the healer',Sealed:'Ultimates disabled',Blitz:'Clear before time runs out'
  }
  const progress=(stage.invasion?invasionProgress(game):stage.dungeon>=0?dailyPerformance(game).text:goal[stage.type]||game.kills+' / '+stage.ids.length+' enemies')+(stage.potion?' · Potions ×'+potionCount(p):'')
  const order=game.celestia?.steps.find(s=>s.owner.captain)
  setText($('#progress'),order?order.owner.skill+' · '+Math.max(0,order.at-t).toFixed(1)+'s':progress)
  if(stage.dungeon===0){
    const b=game.foes[0]
    setText($('.boss span'),'Gorath · '+fmt(b.hp)+' HP · '+game.breaks+' breaks'+(b.rage?' · Rage':''))
    setText($('#breakText'),b.stagger?'Armor '+Math.ceil(b.stagger)+'%':b.stun>t?'Break +25%':'Armor returns in '+Math.ceil(b.restoreAt-t)+'s')
    $('.balanceBar b').style.width=b.stagger+'%'
    $('.boss b').style.width=b.hp/b.max*100+'%'
  }
  if(stage.boss){
    const boss=game.foes[0]
    const left=boss.nextPulse-t
    const mark=boss.shatter
    const danger=boss.hp>0&&(!!mark||left<=(boss.dragon?3:pulseLead))
    $('.boss').classList.toggle('incoming',danger)
    const ultimate=game.celestia?.ultimate
    const status=ultimate?'Last Judgment · '+ultimate.target.name+' · '+(ultimate.hit?ultimate.hit+'/6':Math.max(0,ultimate.start+3-t).toFixed(1)+'s'):
      game.celestia&&left===Infinity?(boss.wardUsed?'Black Dawn':'Crown of Light'):
      boss.dragon?(left===Infinity?'Ice Dragon':(boss.rage?'Frozen Rage · ':'')+'Absolute Zero · '+Math.ceil(left)+'s'):
      boss.wardActive?'Break ward '+fmt(boss.barrier)+' · 2× pulse in '+Math.ceil(boss.nextPulse-t)+'s':
      boss.armored?(boss.broken>t?'Armor broken · '+(boss.broken-t).toFixed(1)+'s':'Armored')+' · Pulse '+Math.ceil(boss.nextPulse-t)+'s':
      (boss.id===10?(foes.some(m=>m.mend)?'Shielded · ':'')+'Frost nova':
        (boss.frenzy&&boss.hp<boss.max/2?'Enraged · ':'')+pulseName(boss))+' in '+Math.ceil(boss.nextPulse-t)+'s'
    const warning=mark?'Shatter → '+mark.target.name+' · '+Math.max(0,mark.at-t).toFixed(1)+'s':
      (boss.wardActive?'2× ':'')+pulseName(boss)+' · All heroes · '+left.toFixed(1)+'s'
    setText($('.boss span'),(danger?warning:status)+'　'+fmt(boss.hp)+' HP')
    setText($('#breakText'),boss.stun>t?'0 / 100 · Break +15% · '+(boss.stun-t).toFixed(1)+'s':'Stagger '+boss.stagger+' / 100')
    $('.balanceBar b').style.width=boss.stagger+'%'
    $('.boss b').style.width=boss.hp/boss.max*100+'%'
  }
}
function recap(){
  return '<div class="recap"><b>Hero</b><b>Damage</b><b>Heal</b><b>Parry</b>'+
    game.allies.map(h=>{
      const boss=game.stage.boss?`<small class="bossDamage">Boss ${fmt(h.bossDamage)}</small>`:''
      return `<span>${h.name}</span><span>${fmt(h.total)}${boss}</span><span>${fmt(h.healed)}</span><span>${h.parryCD?h.blocked:'–'}</span>`
    }).join('')+'</div>'
}
function decidingHit(battle,won){
  // A timeout can coincide with an unrelated KO on the same tick.
  if(!won&&battle.stage.type!=='Defense'&&battle.allies.some(h=>h.hp))return
  const {type,boss,huntId}=battle.stage
  if(won&&['Survival','Monster Rush','Crystal Defense'].includes(type))return
  return battle.events.findLast(e=>{
    if(e.kind!=='hit'||e.at!==battle.time||e.unit.hp||e.unit.enemy!==won)return false
    if(!won)return true
    if(boss)return e.unit.boss
    if(type==='Hunt')return e.unit.id===huntId
    if(type==='Elite Hunt')return e.unit.elite
    if(type==='Silence')return e.unit.mend
    return true
  })
}
function finish(now=performance.now()){
  const ended=game
  if(ended.ending)return
  ended.ending=true
  const won=game.result==='Victory'
  let drop
  if(stage.invasion){
    if(won&&!stage.boss)return dragonEntrance(ended)
    drop=settleInvasion(p,game)
  }else drop=settleBattle(ended,won)
  save()
  if(won&&stage.invasion==='hunt')return dragonVictory(ended,drop)
  if(won&&stage.celestia&&stage.boss)$('#arena').style.setProperty('--arena-art','url("assets/celestia-dawn.webp")')
  finalBlow(ended,won,drop,now)
}
function settleBattle(ended,won){
  recordFatigue(p,game,true)
  if(stage.dungeon<0)for(const unit of game.allies)p.heroes[unit.id].lastLoss=!won
  refresh(p)
  const previous=new Set(questBook(p).filter(canClaimQuest).map(q=>q.id))
  const goals=trackedRows()
  recordQuestBattle(p,game)
  if(won)ended.growth=game.allies.map(h=>growthBefore(h.id))
  const drop=won&&complete(p,stage)
  tutorial.completed(won,stage)
  ended.newQuests=questBook(p).filter(q=>canClaimQuest(q)&&!previous.has(q.id))
  ended.goalChanges=trackedRows().flatMap(t=>{
    const before=goals.find(old=>old.key===t.key)
    return before&&before.progress!==t.progress?[`<span>${t.name}</span> · <span>${before.progress}</span> → <span>${t.progress}</span>`]:[]
  })
  return drop
}
function finalBlow(ended,won,drop,now){
  const hit=decidingHit(ended,won)
  const strip=document.createElement('div')
  strip.className='finalBlow'+(won?'':' loss')
  strip.setAttribute('role','status')
  const title=document.createElement('b'),detail=document.createElement('span')
  title.textContent=hit?(won?'Final blow':'Knocked out'):won?'Objective complete':game.crystal?.hp===0?'Crystal destroyed':'Time up'
  if(hit){
    const attack=hit.pulse?pulseName(hit.source):hit.dot?'Damage over time':hit.counter?'Counter':
      hit.ult?hit.source.ult:hit.attackName||(hit.skill?hit.source.skill:'Attack')
    detail.textContent=hit.source.name+' → '+hit.unit.name+' · '+attack+' · '+hit.n+' DMG'
  }else detail.textContent=stage.name
  strip.append(title,detail)
  $('#arena').append(strip)
  const duration=hit?1850:1200
  function lastHit(stamp){
    if(game!==ended){strip.remove();return}
    const progress=clamp((stamp-now)/duration,0,1)
    if(progress>=1){
      strip.remove()
      return showResult(won,drop)
    }
    // Ease out of hit stop across the 850 ms KO animation. No extra simulation ticks.
    if(!reducedMotion.matches&&hit){
      const age=.85*progress*(.35+.65*progress)
      paint(ended,canvas,ended.time+age,{hit,progress,won})
    }
    frame=requestAnimationFrame(lastHit)
  }
  frame=requestAnimationFrame(lastHit)
}
function defeatPanel(){
  const report=game.advice=defeatAdvice(p,game)
  return `<section class="defeatCause"><h3>${report.cause}</h3><p>${report.facts.map(f=>'<span>'+f+'</span>').join(' ')}</p></section>
    ${report.tips.length?`<section class="defeatTips"><h3>Before your next attempt</h3>
      ${report.tips.map((tip,i)=>list(tip.text,btn(tip.label+' ›','advice '+i,'sub'))).join('')}
    </section>`:''}`
}
function showResult(won,drop){
  page='result'
  soundscape.select(musicScene(stage),true)
  soundscape.cue(won?'win':'loss')
  if(stage.invasion)return invasionResult(won,drop)
  panel(game.result,`<div class="lumiHint">${p.lumi?.hidden?'':lumi.portrait(!won?'worried':stage.accessory?'gem':stage.boss?'excited':'proud')}<h3>${stage.name} · ${game.time.toFixed(1)}s</h3></div>
    ${won?growthReport(game.growth):''}
    ${won&&stage.celestia?eclipseReward():''}
    ${won&&stage.first&&stage.floor===1&&stage.dungeon<0?welcomePrompt():''}
    <p>${game.kills} enemies defeated · ${game.parries} auto-parries</p>
    ${game.newQuests?.length?'<details class="resultQuests"><summary>✦ <span>Quests completed</span> ('+game.newQuests.length+')</summary><ul>'+game.newQuests.map(q=>'<li>'+q.name+'</li>').join('')+'</ul></details>':''}
    ${game.goalChanges?.length?'<small>★ Tracked goals<br>'+game.goalChanges.join('<br>')+'</small>':''}
    ${won?'<div>'+rich(stage.loot)+'</div><b>+25 Adventurer XP · +'+progression.victoryExp(stage,p)+' EXP per party hero below cap</b>':defeatPanel()}
    ${stage.dungeon>=0?'<p>'+dailyPerformance(game).text+(won&&Object.keys(stage.extra).length?' · Included bonus '+rich(stage.extra):'')+'</p>':''}
    ${drop?itemText(drop):''}
    ${won&&stage.accessory?'<h3>Rare drop · '+accessoryChance(stage.floor)+'% pool</h3>'+itemText(stage.accessory):''}
    ${recap()}
    ${stage.dungeon<0?'<small>Tower fatigue +'+towerFatigueCost+' · '+game.allies.map(h=>h.name+' '+p.heroes[h.id].fatigue+'/100').join(' · ')+'</small>':''}
    ${stage.potion?'<p>Potions · Used '+game.allies.reduce((n,h)=>n+h.drinks,0)+' · Left '+potionCount(p)+'</p>':''}
    ${won&&stage.dungeon>=0?action('Repeat · '+stage.cost+' stamina','repeatDaily',p.energy<stage.cost):''}
    ${won&&stage.dungeon<0?action('Repeat Floor '+stage.floor,'repeatFloor'):''}
    <div class="between">${btn('Home','retreat','sub')}${action(!won?'Try again':stage.dungeon>=0?'Dungeons':stage.floor===lastFloor?'Tower cleared':'Next floor','next')}</div>`)
  if(!won)modal.classList.add('defeatView')
  tutorial.result()
}
function leaveBattle(){
  tutorial.clear()
  cancelAnimationFrame(frame)
  clearTimeout(backgroundTimer)
  $('#arena .finalBlow')?.remove()
  $('#arena .dragonIntro')?.remove()
  if(game?.stage.invasion&&!game.settled){settleInvasion(p,game);save()}
  if(game&&recordFatigue(p,game,true))save()
  game=null;paused=false
  soundscape.select('home')
  $('#home').hidden=false;$('#arena').hidden=true
  window.spireAssets?.resume()
  modal.close();page=''
}
function resumeBattle(){
  if(!game||!paused)return
  modal.close();page='';paused=false
  soundscape.select(musicScene(stage))
  lastTime=performance.now();frame=requestAnimationFrame(loop)
}
function battleControl(cmd,i){
  if(!game)return
  if(cmd==='advice'){
    const tip=game.advice?.tips[i]
    if(!tip||game.result!=='Defeat')return
    leaveBattle()
    if(stage.dungeon>=0&&['edit','brief','prepare'].includes(tip.command))
      stage=stageFor(p,1,stage.dungeon,stage.tier)
    if(tip.recipe){
      craftRole=roles.indexOf(tip.recipe.role)
      gearSlot=tip.recipe.slot
      quality=tip.recipe.rarity
      craftSet=Math.max(0,epicSets.indexOf(epicSet(tip.recipe)))
      recipeIndex=0;smithBack=''
    }
    if(tip.command==='edit')formationFilter=-1
    if(tip.command.startsWith('equip '))equipmentBack='gear'
    return go(tip.command)
  }
  if(cmd==='retreat'){leaveBattle();return enterCity()}
  if(cmd==='next'){
    const win=game.result==='Victory'
    leaveBattle()
    if(stage.invasion)return invasionPanel()
    if(stage.dungeon>=0){
      if(win)return go('dailies')
      stage=stageFor(p,1,stage.dungeon,stage.tier)
      return go('brief')
    }
    if(win&&stage.floor===lastFloor)return go('floors')
    if(win)stage=stageFor(p,stage.floor+1)
    return go('brief')
  }
  if(cmd==='resume')return resumeBattle()
  if(game.result)return
  if(cmd==='pause'){
    tutorial.clear()
    paused=true;cancelAnimationFrame(frame)
    clearTimeout(backgroundTimer)
    page='pause'
    soundscape.select(musicScene(stage),true)
    const targets=living(game.foes).map(m=>{
      const pending=game.celestia?.steps.find(s=>s.actor===m||s.owner===m)
      const target=pending?.target||(m.boss&&game.celestia?.ultimate?.target)||m.shatter?.target||(m.cast?.summon?monsters[m.cast.summon]:m.cast?.v||m.focus||game.target(m))
      const grade=monsterGrades[m.grade]
      return `<div><b style="color:${grade.color}">${grade.label}</b> · ${m.name}${pending?' · '+pending.owner.skill:m.shatter?' · Shatter':m.cast?.name?' · '+m.cast.name:''} → ${target?.name||'—'}${!m.cast?.summon&&m.intent&&m.intent!==m.focus?' (protecting '+m.intent.name+')':''}</div>`
    }).join('')
    panel('Battle paused',`<p>${stage.hint}</p>
      <h3>Enemy targets</h3><div>${targets}</div>
      ${stage.invasion||stage.celestia?'':'<p>Red diamonds count attackers. Kael holds 2 enemies, or 3 with Shield Bash. Intercept the knight’s heavy strike and parry it to stop the shockwave. Auto uses skills and ultimates.</p>'}
      ${audioControls()}${recap()}<div class="between">${btn('Retreat','retreat','sub')}${action('Resume','resume')}</div>`)
  }
  if(paused)return
  if(cmd==='speed'){
    p.speed=p.speed===1?2:1
    $('[data-do="speed"]').textContent=p.speed+'×'
    save()
  }
  if(cmd==='auto'){
    p.autoBattle=game.auto=!game.auto
    $('[data-do="auto"]').setAttribute('aria-pressed',String(game.auto))
    save()
  }
  if(cmd==='skill'||cmd==='ult')game.use(i,cmd==='ult')
}
document.addEventListener('keydown',e=>{
  if(!game||modal.open||e.repeat||tutorial.holding)return
  if(e.code==='Escape'){
    e.preventDefault()
    battleControl('pause')
  }else if(/^Digit[1-5]$/.test(e.code)){
    const h=game.allies[Number(e.code.slice(-1))-1]
    if(h)battleControl(e.shiftKey?'ult':'skill',h.id)
  }
})
document.addEventListener('visibilitychange',()=>{
  if(!game||paused||game.result||tutorial.holding)return
  cancelAnimationFrame(frame)
  loop(performance.now(),true)
})

