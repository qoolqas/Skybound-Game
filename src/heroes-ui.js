'use strict'
// Negative IDs refer to catalog previews, never to inventory slots.
const catalog=Object.values(definitions)
const heroFor=id=>id<0?catalog[-id-1]:definitionOf(p,id)
const art=id=>heroFor(id).assetReferences.card
const face=id=>`<i class="face" style="background-image:url(${art(id)})"></i>`
const ownedIds=()=>Object.values(p.heroes).map(h=>h.instanceId)
const roster=(prefix,current=-1,role=null)=>ownedIds().filter(id=>!role||heroFor(id).class===role).map(id=>
  btn(face(id)+'<small>'+copyName(id)+'</small>',prefix+' '+id,'portrait '+(current===id?'active':''))).join('')
const copyName=id=>heroFor(id).name
function card(id,command,cls='',subtitle=heroFor(id).specialty){
  const h=heroFor(id),v=p.heroes[id]
  const image=`<img src="${art(id)}" style="object-position:${h.visualReferences.focus}" alt="">`
  return btn(`${image}<span class="stars">${'★'.repeat(h.originStar)}</span>
    <span><b>${copyName(id)}</b><em class="specialty">${subtitle}</em><small>${v?v.mine?'Mining':h.class+' · Lv. '+v.level:'Summon'}</small></span>`,command,'card '+cls+(h.originStar===4?' elite':'')+(v?'':' locked'))
}
let collectionFilter='all',ownedOnly=false,collectionScroll=0
const heroOrder=(a,b)=>heroFor(b).originStar-heroFor(a).originStar||catalog.indexOf(heroFor(a))-catalog.indexOf(heroFor(b))
function collection(){
  const ids=ownedIds()
  const unlocked=new Set(ids.map(id=>heroFor(id)))
  if(!ownedOnly)catalog.forEach((h,index)=>{if(!unlocked.has(h))ids.push(-index-1)})
  ids.sort(heroOrder)
  const visible=ids.filter(id=>{
    const h=heroFor(id)
    if(collectionFilter==='all')return true
    return h.originStar===({common:1,mercenary:2,original:3,elite:4})[collectionFilter]
  })
  const total=new Set(Object.values(p.heroes).map(h=>h.heroDefinitionId)).size
  const filters=[['all','All'],['common','1★ Common Folk'],['mercenary','2★ Mercenaries'],['original','3★ Veterans'],['elite','4★ Elite']]
  panel('Heroes',`<div class="between library"><div class="cluster">${filters.map(([value,text])=>btn(text,'filter '+value,'sub '+(collectionFilter===value?'active':''))).join('')}</div>
    <button class="sub ${ownedOnly?'active':''}" data-do="ownedOnly" aria-pressed="${ownedOnly}">${ownedOnly?'☑':'☐'} Owned only</button>
    ${btn("Summon","summon","link")}<small>${total} / ${Object.keys(definitions).length} heroes</small></div>
    <div class="collection ${collectionFilter}">${visible.map(id=>card(id,'hero '+id)).join('')||'<p style="grid-column:1/-1">You don’t own any heroes of this rarity yet.</p>'}</div>`,'',true)
  modal.classList.add('heroLibrary')
  $('.collection').scrollTop=collectionScroll
}
function preview(id,mode='card'){
  const h=heroFor(id),refs=h.assetReferences,{battle}=refs
  const tabs={card:'Card',run:'Run',attack:'Attack',actions:'Actions',skill:'Skill',ultimate:'Ultimate'}
  const controls=Object.entries(tabs).map(([key,label])=>
    btn(label,'preview '+id+' '+key,'sub '+(key===mode?'active':''))).join('')
  if(mode==='skill'||mode==='ultimate'){
    const ability=h.skillReferences[mode==='skill'?'active':'ultimate']
    panel(h.name+' · '+'★'.repeat(h.originStar),`<div class="center artTabs">${controls}</div>
      <canvas class="abilityDemo" aria-label="${ability.name} demonstration"></canvas>
      <div class="between"><div><h3>${ability.name}</h3><p>${ability.description}</p></div>
      ${btn('Replay','preview '+id+' '+mode,'sub')}</div>`,'hero '+id,true)
    return previewAbility(h,mode==='ultimate',$('.abilityDemo'))
  }
  const poses=mode==='actions',row=battle.column*2+Number(mode==='attack')
  const sheet=poses?battle.actions:battle.motion
  const preview=mode==='card'?
    `<img class="preview" src="${refs.preview}" alt="${h.name} · ${h.title}">`:
    `<div class="spriteStage">
      <div class="spriteSample ${poses?'poseCycle':'motionCycle'}" role="img" aria-label="${h.name} · ${tabs[mode]}"
        style="background-image:url(${sheet});--size:${poses?'100% 400%':'600% 200%'};
        --offset:${poses?0:row*100}%;--cycle:${mode==='run'?'.6s':'1.2s'}"></div>
    </div>`
  panel(h.name,`<div class="center artTabs">${controls}</div>${preview}`,'hero '+id)
}
function statTable(h,v,s,compact=false){
  const basic=derivedStats(h,v)
  const primary=h.skillReferences.active.scaling
  const names={physicalAtk:'Physical ATK',magicAtk:'Magic ATK',healingPower:'Healing'}
  const core=[
    ['hp','Max HP','#ff958c','M12 21 3 12C-2 5 7 0 12 6 17 0 26 5 21 12Z'],
    ['maxMp','Max MP','#79caff','M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2Z'],
    [primary,names[primary],'#ffd27e','M21 3 20 9 10 19 5 14 15 4Z M3 14 10 21 M3 21 6 18'],
    ['physicalDef','Physical DEF','#8fe0cb','M12 2 3 6V11Q3 18 12 22 21 18 21 11V6Z'],
    ['magicDef','Magic DEF','#c3a4ff','M12 2 21 12 12 22 3 12Z M12 2V22'],
    ['criticalRate','Crit rate','#ffaa71','M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9Z']
  ]
  const number=n=>fmt(+n.toFixed(2))
  const tiles=core.map(([key,title,color,path])=>{
    const percent=key==='criticalRate'
    const added=s[key]-(percent?basic[key]:Math.round(basic[key]))
    return `<div class="statTile" style="--ink:${color}">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>
      <div>${title}<div><b>${number(s[key])}${percent?'%':''}</b>
      ${added>0?'<em>+'+number(added)+(percent?' pts':'')+'</em>':''}</div></div></div>`
  }).join('')
  if(compact)return '<section class="statPanel">'+heading('Battle stats','Power '+fmt(s.power))+'<div class="statTiles">'+tiles+'</div></section>'
  const group=(title,entries)=>'<h4>'+title+'</h4><dl>'+entries.map(([label,key,suffix=''])=>
    '<div><dt>'+label+'</dt><dd>'+number(s[key])+suffix+'</dd></div>').join('')+'</dl>'
  return `<section class="statPanel">
    ${heading('Battle stats','Power '+fmt(s.power))}
    <div class="statTiles">${tiles}</div>
    <small>Green values show gear and city bonuses included in totals.</small>
    <details><summary>All attributes</summary>
    ${group('Offense',[['Strength','str'],['Intelligence','int'],['Physical ATK','physicalAtk'],['Magic ATK','magicAtk'],['Attacks / sec','attackSpeed'],['Accuracy','accuracy','%'],['Crit rate','criticalRate','%'],['Crit damage','criticalDamage','%']])}
    ${group('Defense',[['Max HP','hp'],['Physical DEF','physicalDef'],['Magic DEF','magicDef'],['Evasion','evasion','%'],['Shield strength','shieldStrength','%'],['Threat','threat','%']])}
    ${group('Recovery & skills',[['Max MP','maxMp'],['MP / sec','mpRegen'],['Healing power','healingPower'],['Healing bonus','healingBonus','%'],['Cooldown reduction','cooldownReduction','%']])}
    </details></section>`
}
function rarityDetails(hero){
  const {basePercent,growthPercent}=rarityRule(hero.originStar)
  const peers=catalog.filter(h=>h.class===hero.class).sort((a,b)=>a.originStar-b.originStar)
  const rows=peers.map(h=>{
    // Compare every hero at a level all rarities can reach without Ascension.
    const s=derivedStats(h,{level:20,ascensionRank:0,resonanceRank:0})
    const atk=['Mage','Support'].includes(h.class)?s.magicAtk:s.physicalAtk
    return `<tr class="${h===hero?'current':''}"><th scope="row">${h.originStar}★ ${h.name}</th>
      <td>${Math.round(s.hp)}</td><td>${Math.round(atk)}</td><td>${Math.round(s.physicalDef)}</td></tr>`
  }).join('')
  return `<details class="rarityDetails">
    <summary>${hero.originStar}★ · ${basePercent}% base · ${growthPercent}% growth / level</summary>
    <small>Stars boost base HP, ATK, DEF and healing. Growth uses base stats each level and increases with Ascension.</small>
    <table class="tierStats"><caption>${hero.class} · Lv. 20 · A0 · R0</caption>
      <thead><tr><th>Hero</th><th>HP</th><th>ATK</th><th>DEF</th></tr></thead>
      <tbody>${rows}</tbody></table>
    <small>Includes passives. No gear or city bonuses. DEF shows physical defense.</small>
  </details>`
}
function detail(id){
  const h=heroFor(id),v=p.heroes[id],kit=kits[h.class]
  const intro=`<section class="heroStory">
    <div class="identity">${heading(h.name,h.element?h.element+' · '+h.class:h.class)}
    <div class="heroTitle">${h.title}</div>
    <small>${h.originWorld} · ${h.personality}</small></div>
    ${rarityDetails(h)}
    <p>${h.lore}</p>
    <blockquote>“${h.line}”</blockquote>
    <small><b>${h.specialty}</b> · ${h.gameplay}${h.specialty==='Breaker'?' · Double boss stagger':''}<br>Life skill · ${lifeSkill(h).label}</small>
  </section>`
  const abilities='<div class="abilitiesList">'+['active','ultimate','passive'].map(key=>{
    const level=v?.skillLevels[key]||1
    const cost=v&&trainingCost(v,key)
    const passive=key==='passive',ability=passive?h.passiveReference:h.skillReferences[key]
    const wall=key==='ultimate'&&ability.scaling==='shieldStrength'
    const value=n=>{
      if(ability.blessing)return +(100*blessingDamage(ability,n)).toFixed(1)+'%'
      if(passive)return passivePower(h,n)+'%'
      if(wall)return +(7+.3*(n-1)).toFixed(1)+'s'
      const factor=f=>+(f*skillLevelMultiplier(n)+1e-9).toFixed(3)
      const b=ability.barrage
      if(b)return b.count+' × '+factor(b.factor)+' + '+factor(ability.factor-b.count*b.factor)+'×'
      return factor(ability.factor)+'×'
    }
    const unit=passive?'':ability.blessing?'Damage bonus':wall?'Shield duration':({physicalAtk:'Physical ATK',magicAtk:'Magic ATK',healingPower:'Healing power'})[ability.scaling]
    const label=key==='active'?'Active · '+(ability.cost??kit.cost)+' MP · '+(ability.cooldown??kit.cooldown)+'s':passive?'Passive':'Ultimate · '+(ability.energyCost??100)+' Energy'
    const bonus=passive?Object.entries(ability.bonus).map(([stat,n])=>'+'+n+' '+stat.replace(/([A-Z])/g,' $1').toUpperCase()).join(' · '):''
    const desc=passive?instincts[h.instinct][0]:ability.blessing?ability.description.replace('15%',value(level)):wall?ability.description.replace('7s',value(level)):ability.description
    const locked=cost&&v.level<cost.heroLevel
    return `<section class="talent ${key}">
      <div class="between"><small>${label}</small><small>Lv. ${level} / 15</small></div>
      <b>${ability.name}</b><p>${desc}</p>
      ${bonus?'<small>Innate · '+bonus+'</small>':''}
      <div class="talentAction"><div><strong>${value(level)}</strong>${cost?' → <strong>'+value(level+1)+'</strong>':''}
      <small>${unit}${ability.hits>1?' · '+ability.hits+' hits':''}</small></div>
      ${!v?'':cost?'<div>'+btn('Upgrade · '+cost.tomes+' tome'+(cost.tomes===1?'':'s'),'train '+id+' '+key,'sub',locked||p.tomes<cost.tomes)+
        (locked?'<small>Requires hero Lv. '+cost.heroLevel+'</small>':'')+trackButton('train:'+id+':'+key+':'+(level+1))+'</div>':'<b>MAX</b>'}</div></section>`
  }).join('')+(kit.parryCD?'<small>Auto-parry · '+kit.parryCD+'s cooldown</small>':'')+'</div>'
  const artwork=`<div class="heroArt">${card(id,'preview '+id)}<small class="artNote">View art & animations</small></div>`
  const profile=`<div class="split heroProfile">${artwork}${intro}</div>`
  if(!v)return panel(h.name,`<div class="dossier">${profile}${action('Go to Summon','summon')}${abilities}</div>`,'heroes',true)
  const s=stats(p,id),cap=capFor(v),max=v.level>=cap,need=progression.requiredExp(v.level)
  const cost=ascensionCost(v)
  const fragments=p.fragments[h.id]||0
  const options=p.gear.filter(g=>g.owner!==id&&canEquip(p,g,id)).length
  const upgrade=(control,note)=>`<div class="upgradeRow">${control}<small>${note}</small></div>`
  panel(copyName(id),`<div class="dossier">${profile}
    <div class="heroColumns"><div class="heroProgress">
    <div class="growth">
      <div class="between">${fatigueInfo()}${fatigueBadge(id)}</div>
      ${heading('Lv. '+v.level+' / '+cap,'A'+v.ascensionRank+'　R'+v.resonanceRank)}
      ${bar(max?100:v.experience/need*100)}
      <small>${max?'Level cap reached':v.experience+' / '+need+' EXP · Earned in Tower & Daily victories'}</small>
      <div>${rich({gold:p.gold,shards:p.shards})}</div>
      ${cost?trackButton('ascend:'+id+':'+(v.ascensionRank+1)):''}
      ${upgrade(btn(cost?'Ascend · A'+(v.ascensionRank+1):'Max A5','ascend '+id,'sub',!cost||!canPay(p,cost)),
        cost?fmt(cost.gold)+' gold + '+cost.shards+' shards · Cap '+cap+' → '+capFor({...v,ascensionRank:v.ascensionRank+1})+' · Growth +4%':'Ascension complete')}
      ${upgrade(btn('Resonance','resonate '+id,'sub'),v.resonanceRank===5?'Max R5 · +5%':fragments+'/'+progression.fragmentCosts[v.resonanceRank]+' fragments · R'+(v.resonanceRank+1)+' grants +1% core stats')}
    </div>
    <div class="loadout">${action('Equipment · '+v.equipmentIds.filter(n=>n!==null).length+'/8','equip '+id)}
      <small>${options} compatible items available</small></div>
    ${statTable(h,v,s)}
    </div><div class="heroSkills">
    ${heading('Skills',rich({tomes:p.tomes}))}
    ${abilities}
  </div></div></div>`,'heroes',true)
}
function resonancePanel(id){
  const v=p.heroes[id],rank=v.resonanceRank,bonus=progression.resonance,needed=progression.fragmentCosts[rank]
  const name=copyName(id),stock=p.fragments[v.heroDefinitionId]||0
  panel('Resonance',`${heading(name,'R'+rank+' · +'+bonus[rank]*100+'%')}
    <p>Summoning ${name} again gives a fragment. Spend ${progression.fragmentCosts.join(" / ")} fragments for R1–R5 respectively to gain +1% core stats, up to +5%. Rarity stays the same.</p>
    ${heading(name+' fragments',stock)}
    ${rank>=bonus.length-1?'<b>Maximum resonance reached</b>':action('Use '+needed+' fragment'+(needed===1?'':'s')+' · R'+rank+' → R'+(rank+1),'resonateUp '+id,stock<needed)}`,'hero '+id)
}

// Run the real skill and renderer against training targets. No stage rewards,
// stamina, cooldown or hero inventory is shared with the player's account.
async function previewAbility(hero,ultimate,surface){
  const sample=seed()
  sample.heroes[0]=createInstance(hero.id,0)
  const slam=ultimate&&hero.class==='Tank'&&hero.skillReferences.ultimate.scope==='area'
  const protective=!slam&&['Tank','Support'].includes(hero.class)
  if(protective&&!sample.heroes[1])sample.heroes[1]=createInstance('dain',1)
  sample.parties[0]=[0,protective?1:null,null,null,null,null]
  const gravity=hero.element==='Gravity'
  const hymn=ultimate&&hero.skillReferences.ultimate.hymn
  const scene=new Battle(sample,{...stageFor(sample,1),ids:hymn?[4,1,2]:protective?[4]:gravity?[1,2,0]:[4,1,2]})
  const caster=scene.allies[0]
  const barrage=ultimate&&caster.skillReferences.ultimate.barrage
  if(caster.skillReferences.ultimate.flurry)caster.order=scene.foes[0]
  caster.x=caster.homeX=caster.ranged?335:440
  caster.y=caster.homeY=407
  caster.energy=caster.energyCost
  if(protective){
    const ally=scene.allies[1]
    ally.x=ally.homeX=220;ally.y=ally.homeY=460
  }
  const images=scene.foes.map(enemyArt)
  for(const ally of scene.allies){
    ally.art=loadHeroArt(ally.assetReferences)
    images.push(...Object.values(ally.art))
    if(hero.class==='Support')ally.hp=Math.round(ally.max*.35)
  }
  scene.foes.forEach((m,i)=>{
    // Keep the practice target alive for the full combo.
    if(barrage||gravity||ultimate&&caster.skillReferences.ultimate.flurry)m.hp=m.max=900
    m.x=m.homeX=(caster.ranged?725:caster.skillReferences.active.melee?440+caster.reach:610)+i*135
    m.y=m.homeY=caster.skillReferences.active.lineLength?[407,385,430][i]:[412,339,467][i]
    if(m===caster.order)m.y=m.homeY=caster.y
    if(hymn)m.x=m.homeX=[545,730,910][i]
    if(slam)m.x=m.homeX=535+i*45
    if(gravity){
      m.x=m.homeX=ultimate?[570,790,965][i]:[565,650,681][i]
      // Demonstrate consuming stacks and the passive burst in the sandbox only.
      m.gravity=ultimate?i+1:i===0?4:0
    }
  })
  for(const u of [...scene.allies,...scene.foes]){u.next=Infinity;u.speed=0}
  await Promise.allSettled(images.map(img=>img.decode()))
  const end=hymn?caster.skillReferences.ultimate.duration+hymn.ticks+.9:barrage?caster.skillReferences.ultimate.duration+.9:2.2
  let last=performance.now(),cast=false,holdUntil=0
  function render(now){
    if(!surface.isConnected||!modal.open)return
    if(now>=holdUntil)scene.step(clamp((now-last)/1000,0,.08)*(hymn?1:barrage?.83:ultimate?.53:.72))
    last=now
    if(!cast&&scene.time>.14)cast=scene.use(0,ultimate)
    for(const e of scene.events)if(!e.played){
      if(e.finishingThrust&&!reducedMotion.matches)holdUntil=now+85
      e.played=true
      playEffect(e)
    }
    paint(scene,surface)
    if(!scene.result&&scene.time<end)requestAnimationFrame(render)
  }
  requestAnimationFrame(render)
}
