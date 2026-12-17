'use strict'
const canvas=$('#field')
const controls=new Map()
let game,paused=false,lastTime=0,frame,slowUntil=0,impactUntil=0
const shieldMark='<svg viewBox="0 0 24 26" aria-hidden="true"><path fill="currentColor" d="M12 1 23 5V12Q22 20 12 25Q2 20 1 12V5ZM12 4v17q7-4 8-10V7Z" fill-rule="evenodd"/></svg>'
const clockMark='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6v6l4 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
function startBattle(){
  modal.close();page=''
  $('#home').hidden=true
  $('#arena').hidden=false
  $('#arena').style.setProperty('--arena-art','url("'+stage.theme.art+'")')
  game=new Battle(p,stage)
  soundscape.select(musicScene(stage))
  for(const hero of game.allies)hero.art=loadHeroArt(hero.assetReferences)
  paused=false
  slowUntil=impactUntil=0
  $('#battleHUD').innerHTML=`
    <div class="objective"><small>${stage.dungeon<0?'Floor '+stage.floor:'Tier '+stage.tier}　✦　${stage.type}</small>
      <strong>${stage.name}</strong><span id="progress"></span></div>
    <div class="timepiece">${clockMark}<b id="timer"></b></div>
    <div class="battleTools">
      <div class="row"><button class="sub" data-do="auto" aria-pressed="${game.auto}" title="Automatically use skills and ultimates">Auto</button>${btn(p.speed+'×','speed','sub')}${btn('Ⅱ','pause','sub')}</div>
      <div id="ranking" aria-label="Top damage dealers">
        <div class="rankHead"><b>Top DPS</b><span>DMG</span><span>DPS</span></div>
        ${game.allies.slice(0,3).map((_,i)=>`<div class="rankLine"><b>${i+1}</b><strong></strong><span></span><em></em></div>`).join('')}
      </div>
    </div>
    ${stage.boss?'<div class="boss"><span></span>'+bar(100)+'</div>':''}`
  $('[data-do="pause"]').ariaLabel='Pause and inspect battle'
  controls.clear()
  $('#commands').innerHTML=game.allies.map((h,i)=>`
    <div class="command" id="u${h.id}" style="--tint:${h.color}">
      <div class="unit">
        <div class="combatFace" style="background-image:url(${art(h.id)})">
          ${h.parryCD?'<span class="auto" title="Auto-parry">'+shieldMark+'<b></b></span>':''}
        </div>
        <div class="vitals">
          <div><b>${h.name}</b><small class="aggro"></small></div>
          <div class="hp">${bar(100)}<span></span></div>
          <div class="mp">${bar(100*h.mp/h.maxMp)}<span></span></div>
        </div>
      </div>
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
    controls.set(h,{view,skill,ult,mp:get('.mp span'),hp:get('.hp span'),parry:get('.auto b'),
      price:get('.skill small'),energy:get('.ult small'),aggro:get('.aggro'),bars:view.querySelectorAll('.meter b')})
  }
  updateCommands()
  lastTime=performance.now()
  frame=requestAnimationFrame(loop)
}
function loop(now){
  if(!game||paused)return
  const dt=clamp((now-lastTime)/1000,0,.1)*p.speed
  lastTime=now
  game.step(dt*(now<impactUntil?.18:now<slowUntil?.58:1))
  for(const e of game.events){
    if(e.played)continue
    e.played=true
    if(!reducedMotion.matches){
      if(e.kind==='ultimate')slowUntil=now+abilityStyle(e).slow
      if(e.kind==='parry'||e.heavy||e.ult&&e.kind==='hit')impactUntil=now+(e.ult?18*abilityStyle(e).tier:54)
    }
    playEffect(e)
  }
  paint()
  updateCommands()
  if(!game.result)frame=requestAnimationFrame(loop)
  else finish()
}
function setText(node,text){
  if(node.textContent!==text)node.textContent=text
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
  for(const [h,c] of controls){
    c.bars[0].style.width=h.hp/h.max*100+'%'
    c.bars[1].style.width=100*h.mp/h.maxMp+'%'
    setText(c.hp,h.hp+' / '+h.max)
    setText(c.mp,Math.floor(h.mp)+' MP')
    const incoming=foes.filter(m=>m.focus===h)
    const capacity=h.capacity&&game.allies.some(a=>a!==h&&a.hp)?'/'+(h.capacity+Number(h.taunt>t)):''
    setText(c.aggro,h.hp&&(incoming.length||capacity)?'◆ '+incoming.length+capacity:'')
    c.aggro.title=incoming.map(m=>m.name).join(', ')
    c.view.classList.toggle('danger',h.hp>0&&h.hp/h.max<.32)
    c.view.classList.toggle('down',!h.hp)
    if(c.parry){
      setText(c.parry,!h.hp?'KO':h.parryReady<=t?'Parry':(h.parryReady-t).toFixed(1)+'s')
      c.parry.parentElement.classList.toggle('spent',h.parryReady>t)
    }
    c.skill.disabled=h.stun>t||!h.hp||h.mp<h.cost||h.cd>t||h.busy>t
    c.skill.style.setProperty('--cd',Math.max(0,h.cd-t)/h.cooldown*100+'%')
    setText(c.price,!h.hp?'KO':h.cd>t?(h.cd-t).toFixed(1)+'s':h.cost+' MP')
    c.ult.disabled=stage.type==='Sealed'||h.stun>t||!h.hp||h.energy<100||h.busy>t
    c.ult.style.setProperty('--energy',h.energy+'%')
    setText(c.energy,stage.type==='Sealed'?'Sealed':h.energy===100?'Ready':h.energy+'%')
  }
  const left=Math.max(0,Math.ceil(stage.duration-t))
  setText($('#timer'),Math.floor(left/60)+':'+String(left%60).padStart(2,'0'))
  const goal={
    Defense:'Keep all heroes alive',Retrieval:game.kills+' / '+stage.quota+' relics',Hunt:'Hunt the Dire Wolf',
    Survival:'Hold the line', 'Elite Hunt':'Defeat all elite guards', 'Boss Battle':game.foes[0].name,
    Silence:'Defeat the Snow Priest',Sealed:'Ultimates disabled',Blitz:'Clear before time runs out'
  }
  setText($('#progress'),goal[stage.type]||game.kills+' / '+stage.ids.length+' enemies')
  if(stage.boss){
    const boss=game.foes[0]
    const status=boss.armored?(boss.broken>t?'Armor broken · '+(boss.broken-t).toFixed(1)+'s':'Armored'):
      (boss.id===10?(foes.some(m=>m.mend)?'Shielded · ':'')+'Frost nova':
        (boss.hp<boss.max/2?'Enraged · ':'')+'Firestorm')+' in '+Math.ceil(boss.nextPulse-t)+'s'
    setText($('.boss span'),status+'　'+fmt(boss.hp)+' HP')
    $('.boss b').style.width=boss.hp/boss.max*100+'%'
  }
}
function recap(){
  return '<div class="recap"><b>Hero</b><b>Damage</b><b>Heal</b><b>Parry</b>'+
    game.allies.map(h=>'<span>'+h.name+'</span><span>'+fmt(h.total)+'</span><span>'+fmt(h.healed)+'</span><span>'+(h.parryCD?h.blocked:'–')+'</span>').join('')+'</div>'
}
function finish(){
  const won=game.result==='Victory'
  const recruit=won&&stage.dungeon<0&&stage.floor===2&&p.clear<2
  p.parries+=game.parries
  const drop=won&&complete(p,stage)
  save()
  page='result'
  soundscape.select(musicScene(stage),true)
  soundscape.cue(won?'win':'loss')
  panel(game.result,`<h3>${stage.name} · ${game.time.toFixed(1)}s</h3>
    <p>${game.kills} enemies defeated · ${game.parries} auto-parries</p>
    ${won?'<div>'+rich(stage.loot)+'</div><b>+25 Adventurer XP · +'+progression.victoryExp(stage)+' EXP per party hero below cap</b>':'<p>'+stage.hint+' Upgrade your heroes or try a different formation.</p>'}
    ${drop?itemText(drop):''}
    ${recruit?'<div class="row">'+face(5)+'Ren joined your collection!</div>':''}
    ${recap()}
    ${won&&stage.dungeon>=0?action('Repeat · 10 stamina','repeatDaily',p.energy<stage.cost):''}
    <div class="between">${btn('Home','retreat','sub')}${action(!won?'Try again':stage.dungeon>=0?'Dungeons':stage.floor===lastFloor?'Tower cleared':'Next floor','next')}</div>`)
}
function leaveBattle(){
  cancelAnimationFrame(frame)
  game=null;paused=false
  soundscape.select('home')
  $('#home').hidden=false;$('#arena').hidden=true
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
  if(cmd==='retreat')return leaveBattle()
  if(cmd==='next'){
    const win=game.result==='Victory'
    leaveBattle()
    if(win&&stage.dungeon>=0)return go('dailies')
    if(win&&stage.floor===lastFloor)return go('floors')
    if(win)stage=stageFor(p,stage.floor+1)
    return go('brief')
  }
  if(cmd==='resume')return resumeBattle()
  if(game.result)return
  if(cmd==='pause'){
    paused=true;cancelAnimationFrame(frame)
    page='pause'
    soundscape.select(musicScene(stage),true)
    const targets=living(game.foes).map(m=>`<div>${m.name} → ${(m.cast?.v||m.focus||game.target(m))?.name||'—'}${m.intent&&m.intent!==m.focus?' (protecting '+m.intent.name+')':''}</div>`).join('')
    panel('Battle paused',`<p>${stage.hint}</p>
      <h3>Enemy targets</h3><div>${targets}</div>
      <p>Red diamonds count attackers. Kael holds 2 enemies, or 3 with Shield Bash. Intercept the knight’s heavy strike and parry it to stop the shockwave. Auto uses skills and ultimates.</p>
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
  if(!game||modal.open||e.repeat)return
  if(e.code==='Escape'){
    e.preventDefault()
    battleControl('pause')
  }else if(/^Digit[1-5]$/.test(e.code)){
    const h=game.allies[Number(e.code.slice(-1))-1]
    if(h)battleControl(e.shiftKey?'ult':'skill',h.id)
  }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game)battleControl('pause')})

