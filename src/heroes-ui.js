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
function powerChange(previous,next,team=false){
  if(previous===next)return ''
  const label=team?eventText('Party Power','Kekuatan tim'):eventText('Power','Kekuatan')
  return ' · '+label+' '+(next>previous?'+':'')+fmt(next-previous)
}
function growthBefore(id){
  return {id,level:p.heroes[id].level,base:stats(p,id)}
}
function growthReport(before=[]){
  let gain=0
  const details=[]
  const rows=before.filter(h=>h.level<p.heroes[h.id].level).map(({id,level,base},i)=>{
    const next=stats(p,id)
    gain+=next.power-base.power
    const changes=[['hp','HP'],['atk','ATK'],['def','DEF'],['magicDef','M.DEF'],['healingPower','Heal']]
      .filter(([key])=>next[key]>base[key]).map(([key,label])=>label+' +'+(next[key]-base[key]))
    const name=copyName(id),after=p.heroes[id].level
    details.push(`<div><b>${name} · Lv. ${level} → ${after}</b><small>${changes.join(' · ')}</small></div>`)
    return `<span class="growthHero" style="--delay:${i*85}ms" title="${name}">${face(id)}
      <span>${level} → <strong>${after}</strong></span></span>`
  })
  if(!rows.length)return ''
  return `<details class="levelBurst"><summary>
    <span class="growthTitle"><strong>✦ ${eventText('Level up','Naik level')}</strong>
      <b>${eventText('Power','Kekuatan')} +${fmt(gain)}</b></span>
    <span class="growthLine">${rows.join('')}</span>
    </summary><div class="growthStats">${details.join('')}</div></details>`
}
function card(id,command,cls='',subtitle=heroFor(id).specialty){
  const h=heroFor(id),v=p.heroes[id]
  const image=`<img src="${art(id)}" style="object-position:${h.visualReferences.focus}" alt="">`
  return btn(`${image}<span class="stars">${'★'.repeat(h.originStar)}</span>
    <span><b>${copyName(id)}</b><em class="specialty">${subtitle}</em><small>${v?v.mine?'Mining':h.class+' · Lv. '+v.level:'Summon'}</small></span>`,command,'card '+cls+(h.originStar===5?' divine':h.originStar===4?' elite':'')+(v?'':' locked'))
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
    return h.originStar===({common:1,mercenary:2,original:3,elite:4,divine:5})[collectionFilter]
  })
  const total=new Set(Object.values(p.heroes).map(h=>h.heroDefinitionId)).size
  const filters=[['all','All'],['common','1★ Common Folk'],['mercenary','2★ Mercenaries'],['original','3★ Veterans'],['elite','4★ Elite'],['divine','5★ Divine']]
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
      <div class="between"><div><h3 translate="no">${ability.name}</h3><p>${ability.description}</p></div>
      ${btn('Replay','preview '+id+' '+mode,'sub')}</div>`,'hero '+id,true)
    return previewAbility(h,mode==='ultimate',$('.abilityDemo'))
  }
  const poses=mode==='actions',row=battle.column*2+Number(mode==='attack')
  const sheet=poses?battle.actions:battle.motion
  const portrait=`<img class="preview" src="${refs.preview}" alt="${h.name} · ${h.title}">`
  const preview=mode==='card'?
    (h.originStar===5?'<div class="jadeArt">'+portrait+'</div>':portrait):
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
  const divine=h.instinct==='qinglong'?`<section class="talent oath">
    <small>Divine Trait · ★★★★★</small><b translate="no">Guardian of Honor</b>
    <p>Once per battle, cancel a lethal hit on another ally, shield them for 20% of Guan Yu’s max HP for 4s and awaken Qinglong.</p>
    <small>Basic Attack</small><b translate="no">Crescent Slash</b>
    <p>Hit for 100% Physical ATK and cleave nearby enemies for 60%. Every third slash hits the main target for 150%.</p>
  </section>`:''
  const blade=h.instinct==='spiritOrb'?`<section class="talent">
    <div class="between"><small>Basic Attack</small></div><b translate="no">Enchanted Blade</b>
    <p>Every third basic hit adds a spiritual slash for 80% Physical ATK.</p>
  </section>`:''
  const levels=effectiveSkills(v),skills=effectiveKit(h,v?.resonanceRank)
  const abilities='<div class="abilitiesList">'+divine+blade+['active','ultimate','passive'].map(key=>{
    const base=v?.skillLevels[key]||1,level=levels[key]
    const cost=v&&trainingCost(v,key)
    const passive=key==='passive',ability=passive?h.passiveReference:skills[key]
    const wall=key==='ultimate'&&ability.scaling==='shieldStrength'
    const value=n=>{
      if(ability.aegis)return aegisPercent(ability,n)+'%'
      if(ability.blessing)return +(100*blessingDamage(ability,n)).toFixed(1)+'%'
      if(passive)return passivePower(h,n)+'%'
      if(wall)return +(7+.3*(n-1)).toFixed(1)+'s'
      const factor=f=>+(f*skillLevelMultiplier(n)+1e-9).toFixed(3)
      if(ability.phoenix)return factor(ability.factor)+'× – '+factor(ability.factor+3*ability.phoenix.bonus)+'×'
      if(ability.wrath)return factor(ability.wrath.primary)+'× + '+factor(ability.factor)+'×'
      if(ability.fang)return factor(ability.factor)+'× / '+factor(ability.awakenedFactor)+'×'
      if(ability.chain)return ability.hits+' × '+factor(ability.factor/ability.hits)+'×'
      const storm=ability.storm
      if(storm)return storm.bolts+' × '+factor(storm.factor)+' + '+factor(ability.factor-storm.bolts*storm.factor)+'×'
      const b=ability.barrage
      if(b)return b.count+' × '+factor(b.factor)+' + '+factor(ability.factor-b.count*b.factor)+'×'
      return factor(ability.factor)+'×'
    }
    const unit=passive?(divine?'Jade Echo · Physical ATK':blade||h.instinct==='hwarang'?'Physical ATK':''):
      ability.fang?'Normal / Awakening · Physical ATK':
      ability.wrath?'Target + all foes · Physical ATK':ability.aegis?'Gideon’s max HP':ability.avatar?'Extra strike · Physical ATK':
      ability.blessing?'Damage bonus':wall?'Shield duration':({physicalAtk:'Physical ATK',magicAtk:'Magic ATK',healingPower:'Healing power'})[ability.scaling]
    const label=key==='active'?'Active · '+(ability.cost??kit.cost)+' MP · '+(ability.cooldown??kit.cooldown)+'s':passive?'Passive':'Ultimate · '+(ability.energyCost??100)+' Energy'
    const bonus=passive?Object.entries(ability.bonus).map(([stat,n])=>'+'+n+' '+stat.replace(/([A-Z])/g,' $1').toUpperCase()).join(' · '):''
    const desc=passive?instincts[h.instinct][0]:ability.blessing?ability.description.replace('15%',value(level)):wall?ability.description.replace('7s',value(level)):ability.description
    const locked=cost&&v.level<cost.heroLevel
    return `<section class="talent ${key}">
      <div class="between"><small>${label}</small><small>Lv. ${base} / ${progression.skillMax}${level>base?' <strong class="resBonus">+1 → '+level+'</strong>':''}</small></div>
      <b translate="no">${ability.name}</b><p>${desc}</p>
      ${bonus?'<small>Innate · '+bonus+'</small>':''}
      <div class="talentAction"><div><strong>${value(level)}</strong>${cost?' → <strong>'+value(level+1)+'</strong>':''}
      <small>${unit}${ability.hits>1?' · '+ability.hits+' hits':''}</small></div>
      ${!v?'':cost?'<div>'+btn('Upgrade · '+cost.tomes+' tome'+(cost.tomes===1?'':'s'),'train '+id+' '+key,'sub',locked||p.tomes<cost.tomes)+
        (locked?'<small>Requires hero Lv. '+cost.heroLevel+'</small>':'')+trackButton('train:'+id+':'+key+':'+(base+1))+'</div>':'<b>MAX</b>'}</div></section>`
  }).join('')+(kit.parryCD?'<small>Auto-parry · '+kit.parryCD+'s cooldown</small>':'')+'</div>'
  const artwork=`<div class="heroArt">${card(id,'preview '+id)}<small class="artNote">View art & animations</small></div>`
  const profile=`<div class="split heroProfile">${artwork}${intro}</div>`
  if(!v)return panel(h.name,`<div class="dossier">${profile}${action('Go to Summon','summon')}${abilities}${awakeningDetails(h,0)}</div>`,'heroes',true)
  const s=stats(p,id),cap=capFor(v),max=v.level>=cap,need=progression.requiredExp(v.level)
  const cost=ascensionCost(v),lockedA6=ascensionLocked(p,v)
  const fragments=p.fragments[h.id]||0
  const options=p.gear.filter(g=>g.owner!==id&&canEquip(p,g,id)).length
  const upgrade=(control,note)=>`<div class="upgradeRow">${control}<small>${note}</small></div>`
  panel(copyName(id),`<div class="dossier">${profile}
    <div class="heroColumns"><div class="heroProgress">
    <div class="growth">
      <div class="between">${fatigueInfo()}${fatigueBadge(id)}</div>
      ${heading('Lv. '+v.level+' / '+cap,'A'+v.ascensionRank+'　R'+v.resonanceRank)}
      ${bar(max?100:v.experience/need*100)}
      <small>${max?'Level cap reached':v.experience+' / '+need+' EXP · Tower, Daily & Hero Fusion'}</small>
      <div>${rich({gold:p.gold,shards:p.shards})}</div>
      ${cost&&!lockedA6?trackButton('ascend:'+id+':'+(v.ascensionRank+1)):''}
      ${upgrade(btn(lockedA6?'A6 · Clear F65':cost?'Ascend · A'+(v.ascensionRank+1):'Max A6','ascend '+id,'sub',lockedA6||!cost||!canPay(p,cost)),
        cost?fmt(cost.gold)+' gold + '+cost.shards+' shards · Cap '+cap+' → '+capFor({...v,ascensionRank:v.ascensionRank+1})+' · Growth +4%':'Ascension complete')}
      ${upgrade(btn('Hero Fusion','fusion '+id,'sub',max),'Use fragments from any hero for EXP')}
      ${upgrade(btn('Resonance','resonate '+id,'sub'),v.resonanceRank===5?'Max R5 · +7.5%':fragments+'/'+progression.fragmentCosts[v.resonanceRank]+' fragments · R'+(v.resonanceRank+1)+' grants +1.5% core stats')}
    </div>
    <div class="loadout">${action('Equipment · '+v.equipmentIds.filter(n=>n!==null).length+'/8','equip '+id)}
      <small>${options} compatible items available</small></div>
    ${statTable(h,v,s)}
    </div><div class="heroSkills">
    ${heading('Skills',rich({tomes:p.tomes}))}
    ${abilities}${awakeningDetails(h,v.resonanceRank)}
  </div></div></div>`,'heroes',true)
}
function awakeningDetails(def,rank){
  const effect=resonanceAwakening(def)
  if(!effect)return ''
  return `<section class="talent"><small class="${rank===5?'resBonus':''}">${rank===5?'✓ ':''}R5 · Resonance Awakening</small>
    <b translate="no">${effect[0]}</b><p>${effect[1]}</p></section>`
}
function resonancePanel(id){
  const v=p.heroes[id],rank=v.resonanceRank,bonus=progression.resonance,needed=progression.fragmentCosts[rank]
  const name=copyName(id),stock=p.fragments[v.heroDefinitionId]||0
  const def=heroFor(id)
  const milestones=Object.entries(progression.skillRanks).map(([key,r])=>{
    const skill=key==='passive'?def.passiveReference:def.skillReferences[key]
    const label=key==='passive'?'Passive':key==='active'?'Active':'Ultimate'
    return `<div class="between ${rank>=r?'resBonus':''}">
      <span>${rank>=r?'✓ ':''}R${r} · ${label} · +1 Lv.</span><b translate="no">${skill.name}</b></div>`
  }).join('')
  panel('Resonance',`${heading(name,'R'+rank+' · +'+bonus[rank]*100+'%')}
    <p>Summoning ${name} again gives a fragment. Spend ${progression.fragmentCosts.join(" / ")} fragments for R1–R5 respectively to gain +1.5% core stats per rank, up to +7.5%. Rarity stays the same.</p>
    <p>Train skills to Lv. 15. Resonance adds one free level, up to Lv. 16.</p>
    ${milestones}
    ${awakeningDetails(def,rank)}
    ${heading(name+' fragments',stock)}
    ${rank>=bonus.length-1?'<b>Maximum resonance reached</b>':action('Use '+needed+' fragment'+(needed===1?'':'s')+' · R'+rank+' → R'+(rank+1),'resonateUp '+id,stock<needed)}`,'hero '+id)
}

let fusion
function openFusion(id){
  fusion={id,stars:[],selection:{}}
  renderFusion()
}
function fusionAction(cmd,i){
  if(page!=='fusion')return
  const {id,stars,selection}=fusion
  if(cmd==='fusionSpend'){
    const before=growthBefore(id)
    const result=fuseFragments(p,id,selection)
    if(!result)return
    save();go('hero '+id)
    $('.body').insertAdjacentHTML('afterbegin',growthReport([before]))
    return celebrate(copyName(id)+' · Lv. '+result.next.level+' · +'+result.exp+' EXP')
  }
  if(cmd==='fusionStar'){
    if(stars.includes(i)){
      fusion.stars=stars.filter(n=>n!==i)
      for(const key of Object.keys(selection))if(definitions[key].originStar===i)delete selection[key]
    }else stars.push(i)
  }else if(cmd==='fusionClear')fusion.selection={}
  else if(cmd==='fusionAuto'){
    fusion.selection=planFusion(p,id,selection,stars).used
  }else{
    const key=heroFor(i).id
    if(cmd==='fusionLock'){
      p.fusionLocks??={}
      p.fusionLocks[key]=!fusionLocked(p,key)
      delete selection[key]
      save()
    }else{
      const count=(selection[key]||0)+(cmd==='fusionPlus'?1:-1)
      if(count>0)selection[key]=count
      else delete selection[key]
    }
  }
  renderFusion()
}
function renderFusion(){
  const {id,stars,selection}=fusion,h=p.heroes[id],cap=capFor(h)
  const plan=planFusion(p,id,selection)
  if(!plan)return go('hero '+id)
  const {next,exp,total,waste}=plan,max=next.level>=cap
  const need=progression.requiredExp(next.level)
  const sources=fusionSources(p),visible=sources.filter(key=>stars.includes(definitions[key].originStar))
  const rows=visible.map(key=>{
    const source=heroByDefinition(p,key).instanceId,def=definitions[key],n=selection[key]||0
    const locked=fusionLocked(p,key),stock=p.fragments[key]
    return `<div class="fusionRow ${n?'chosen':''}">${face(source)}
      <div><b>${def.name}</b> · ${def.originStar}★
        <small>×${stock} ${max?'':' · +'+fragmentExp(next,key)+' EXP'}</small></div>
      ${btn(locked?'Unlock':'Lock','fusionLock '+source,'sub')}
      ${locked?'<small>Locked</small>':btn('−','fusionMinus '+source,'sub',!n)+'<b>'+n+'</b>'+
        btn('+','fusionPlus '+source,'sub',max||n>=stock)}
    </div>`
  }).join('')
  const scroll=$('.fusionList')?.scrollTop||0,top=$('.body')?.scrollTop||0
  panel('Hero Fusion',`<section class="fusion">
    <div class="fusionTarget">${face(id)}<div>
      <strong>${copyName(id)} · ${heroFor(id).originStar}★</strong>
      <div class="between"><b>Lv. ${h.level} → ${next.level}</b><b>+${exp} EXP</b></div>
      ${bar(max?100:next.experience/need*100)}
      <small>${max?'Level cap reached':next.experience+' / '+need+' EXP at Lv. '+next.level}</small>
    </div></div>
    <div class="between"><b>Fragment stars</b><div class="cluster filters">
      ${[1,2,3,4,5].map(star=>btn(star+'★','fusionStar '+star,'sub '+(stars.includes(star)?'active':''))).join('')}
    </div></div>
    <small>Choose stars first. Auto Select adds up to one level, lowest stars first. Removing a filter clears that rarity.</small>
    <div class="fusionList">${rows||'<p>'+(!sources.length?'Summon duplicate heroes to collect fragments.':stars.length?'No fragments for these stars.':'Select one or more stars to see fragments.')+'</p>'}</div>
    ${waste?'<small>'+waste+' excess EXP will be lost at the cap.</small>':''}
    <div class="cluster filters">
      ${btn('Auto Select','fusionAuto','sub',max||!visible.some(k=>!fusionLocked(p,k)&&(selection[k]||0)<p.fragments[k]))}
      ${btn('Clear','fusionClear','sub',!total)}
      ${action('Consume '+total+' fragment'+(total===1?'':'s'),'fusionSpend',!total)}
    </div></section>`,'hero '+id)
  $('.fusionList').scrollTop=scroll
  $('.body').scrollTop=top
}

// Run the real skill and renderer against training targets. No stage rewards,
// stamina, cooldown or hero inventory is shared with the player's account.
async function previewAbility(hero,ultimate,surface){
  const sample=seed()
  sample.heroes[0]=createInstance(hero.id,0)
  const slam=ultimate&&hero.class==='Tank'&&hero.skillReferences.ultimate.scope==='area'
  const avatar=ultimate&&hero.skillReferences.ultimate.avatar
  const protective=!slam&&!avatar&&['Tank','Support'].includes(hero.class)
  if(protective&&!sample.heroes[1])sample.heroes[1]=createInstance('dain',1)
  sample.parties[0]=[0,protective?1:null,null,null,null,null]
  const gravity=hero.element==='Gravity'
  const storm=ultimate&&hero.skillReferences.ultimate.storm
  const hymn=ultimate&&hero.skillReferences.ultimate.hymn
  const scene=new Battle(sample,{...stageFor(sample,1),ids:hymn?[4,1,2]:protective?[4]:gravity?[1,2,0]:[4,1,2]})
  scene.auto=false
  const caster=scene.allies[0]
  const divine=caster.instinct==='qinglong'
  const phoenix=ultimate&&caster.skillReferences.ultimate.phoenix
  if(phoenix)caster.feathers=3
  if(divine&&!ultimate)caster.awakenedUntil=10
  const barrage=ultimate&&caster.skillReferences.ultimate.barrage
  if(caster.skillReferences.ultimate.flurry||caster.instinct==='spiritOrb')caster.order=scene.foes[0]
  if(caster.instinct==='spiritOrb'&&!ultimate){caster.orbHits=4;caster.next=.8}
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
    if(phoenix||divine||barrage||gravity||ultimate&&caster.skillReferences.ultimate.flurry)m.hp=m.max=900
    m.x=m.homeX=(caster.ranged?725:caster.skillReferences.active.melee?440+caster.reach:610)+i*135
    m.y=m.homeY=caster.skillReferences.active.lineLength?[407,385,430][i]:[412,339,467][i]
    if(divine&&!ultimate){
      // Keep one foe just outside the thrust, unlike the arena-wide ultimate.
      m.x=m.homeX=caster.x+caster.reach+[0,76,253][i]
      m.y=m.homeY=caster.y+[0,-61,28][i]
    }
    if(m===caster.order)m.y=m.homeY=caster.y
    if(caster.instinct==='spiritOrb'){
      m.max=3000
      m.hp=i===0?1200:m.max
      m.x=m.homeX=[650,805,915][i]
    }
    if(hero.skillReferences.active.chain){
      caster.x=caster.homeX=storm?555:370
      m.hp=m.max=1500
      m.x=m.homeX=(storm?[690,350,803]:[510,723,900])[i]
      m.y=m.homeY=[404,350,473][i]
    }
    if(hymn)m.x=m.homeX=[545,730,910][i]
    if(slam)m.x=m.homeX=535+i*45
    if(avatar){
      m.hp=m.max=5000
      m.x=m.homeX=[560,635,665][i]
    }
    if(gravity){
      m.x=m.homeX=ultimate?[570,790,965][i]:[565,650,681][i]
      // Demonstrate consuming stacks and the passive burst in the sandbox only.
      m.gravity=ultimate?i+1:i===0?4:0
    }
  })
  for(const u of [...scene.allies,...scene.foes]){u.next=Infinity;u.speed=0}
  if(avatar){caster.next=1;caster.speed=kits.Tank.speed}
  await Promise.allSettled(images.map(img=>img.decode()))
  const end=divine&&ultimate?caster.skillReferences.ultimate.duration+1.6:storm||phoenix?caster.skillReferences.ultimate.duration+.65:avatar?avatar.seconds+1:hymn?caster.skillReferences.ultimate.duration+hymn.ticks+.9:barrage?caster.skillReferences.ultimate.duration+.9:2.2
  let last=performance.now(),cast=false,holdUntil=0
  function render(now){
    if(!surface.isConnected||!modal.open)return
    if(now>=holdUntil)scene.step(clamp((now-last)/1000,0,.08)*(divine||hymn||avatar||storm||phoenix?1:barrage?.83:ultimate?.53:.72))
    last=now
    if(!cast&&scene.time>.14)cast=scene.use(0,ultimate)
    for(const e of scene.events)if(!e.played){
      if((e.finishingThrust||soulExecutionHit(e))&&!reducedMotion.matches)holdUntil=now+85
      e.played=true
      playEffect(e)
    }
    paint(scene,surface)
    if(!scene.result&&scene.time<end)requestAnimationFrame(render)
  }
  requestAnimationFrame(render)
}
