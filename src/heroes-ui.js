'use strict'
// Ren can be previewed before the floor-two reward creates his instance.
const catalog=Object.values(definitions)
const heroFor=id=>id<0?catalog[-id-1]:definitionOf(p,id)??(id===5?originalDefinitions[5]:null)
const art=id=>heroFor(id).assetReferences.card
const face=id=>`<i class="face" style="background-image:url(${art(id)})"></i>`
const ownedIds=()=>Object.values(p.heroes).map(h=>h.instanceId)
const roster=(prefix,current=-1,role=null)=>ownedIds().filter(id=>!role||heroFor(id).class===role).map(id=>
  btn(face(id)+'<small>'+copyName(id)+'</small>',prefix+' '+id,'portrait '+(current===id?'active':''))).join('')
function copies(id){
  return ownedIds().filter(other=>other!==id&&heroFor(other).id===heroFor(id).id)
}
function copyName(id){
  return heroFor(id).name+(copies(id).length?' #'+id:'')
}
function card(id,command,cls=''){
  const h=heroFor(id),v=p.heroes[id]
  const image=`<img src="${art(id)}" style="object-position:${h.visualReferences.focus}" alt="">`
  return btn(`${image}<span class="stars">${'★'.repeat(h.originStar)}</span>
    <span><b>${copyName(id)}</b><small>${v?h.class+' · Lv. '+v.level:id===5?'Clear floor 2':'Summon'}</small></span>`,command,'card '+cls+(v?'':' locked'))
}
let collectionFilter='all',collectionScroll=0
function collection(){
  const ids=ownedIds()
  if(p.clear<2)ids.push(5)
  const unlocked=new Set(ids.map(id=>heroFor(id)))
  catalog.forEach((h,index)=>{if(!unlocked.has(h))ids.push(-index-1)})
  ids.sort((a,b)=>catalog.indexOf(heroFor(a))-catalog.indexOf(heroFor(b)))
  const visible=ids.filter(id=>{
    const h=heroFor(id)
    if(collectionFilter==='all')return true
    if(h.original)return collectionFilter==='original'
    return h.originStar===({common:1,mercenary:2})[collectionFilter]
  })
  const total=new Set(Object.values(p.heroes).map(h=>h.heroDefinitionId)).size
  const filters=[['all','All'],['common','1★ Common Folk'],['mercenary','2★ Mercenaries'],['original','3★ Originals']]
  panel('Heroes',`<div class="between library"><div class="cluster">${filters.map(([value,text])=>btn(text,'filter '+value,'sub '+(collectionFilter===value?'active':''))).join('')}</div>
    ${btn("Summon","summon","link")}<small>${total} / ${Object.keys(definitions).length} heroes</small></div>
    <div class="collection ${collectionFilter}">${visible.map(id=>card(id,'hero '+id)).join('')}</div>`,'',true)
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
  const columns=h.original?6:1
  const preview=mode==='card'?
    `<img class="preview" src="${refs.preview}" alt="${h.title}">`:
    `<div class="spriteStage">
      <div class="spriteSample ${poses?'poseCycle':'motionCycle'}" role="img" aria-label="${h.name} · ${tabs[mode]}"
        style="background-image:url(${sheet});--size:${poses?columns*100:600}% ${poses?400:columns*200}%;
        --offset:${poses?battle.column*20:row*100/(columns*2-1)}%;--cycle:${mode==='run'?'.6s':'1.2s'}"></div>
    </div>`
  panel(h.name,`<div class="center artTabs">${controls}</div>${preview}`,'hero '+id)
}
function statTable(s){
  const items={HP:s.hp,MP:s.maxMp,STR:s.str,INT:s.int,'Physical ATK':s.physicalAtk,'Magic ATK':s.magicAtk,
    'Physical DEF':s.physicalDef,'Magic DEF':s.magicDef,'Healing power':s.healingPower,'MP / sec':s.mpRegen,
    'Attacks / sec':s.attackSpeed,'Crit rate':s.criticalRate+'%','Crit damage':s.criticalDamage+'%',
    Accuracy:s.accuracy+'%',Evasion:s.evasion+'%','Healing bonus':s.healingBonus+'%',
    'Shield strength':s.shieldStrength+'%','Cooldown reduction':s.cooldownReduction+'%',Threat:s.threat+'%'}
  return `<div class="attributes">${Object.entries(items).map(([key,n])=>`<div>${key}<b>${typeof n==='number'?+n.toFixed(2):n}</b></div>`).join('')}</div>`
}
function detail(id){
  const h=heroFor(id),v=p.heroes[id],kit=kits[h.class]
  const {active,ultimate}=h.skillReferences
  const intro=`${heading(h.title,h.class)}${h.original?'':`<p>${h.originWorld} · ${h.personality}</p><p>${h.lore}</p>`}`
  const hitText=active.hits>1?active.hits+' hits · ':''
  const scaleText={physicalAtk:'Physical ATK',magicAtk:'Magic ATK',healingPower:'Healing power'}
  const activeLevel=v?.skillLevels.active||1,ultimateLevel=v?.skillLevels.ultimate||1
  const strength=(ability,n)=>+(ability.factor*(1+.15*(n-1))).toFixed(3)+'× '+scaleText[ability.scaling]
  const ultText=h.class==='Tank'?ultimate.description.replace('7s',+(7+.3*(ultimateLevel-1)).toFixed(1)+'s'):ultimate.description
  const abilities=`<div class="abilitiesList">
    <b>${active.name} · ${kit.cost} MP · ${kit.cooldown}s</b><p>${active.description}</p><small>${hitText}${strength(active,activeLevel)} at Lv. ${activeLevel}</small>
    <br><b>${ultimate.name} · Ultimate</b><p>${ultText}</p>${h.class==='Tank'?'':'<small>'+strength(ultimate,ultimateLevel)+' at Lv. '+ultimateLevel+'</small><br>'}
    ${h.original?'':'<b>'+h.passiveReference.name+' · Passive</b><p>'+Object.entries(h.passiveReference.bonus).map(([k,n])=>'+'+n+' '+k.replace(/([A-Z])/g,' $1').toUpperCase()).join(' · ')+'</p>'}
    ${kit.parryCD?'<p>Auto-parry · '+kit.parryCD+'s cooldown</p>':''}</div>`
  const artwork=`<div>${card(id,'preview '+id)}<small class="artNote">View art & animations</small></div>`
  if(!v)return panel(h.name,`<div class="split">${artwork}<div>${intro}${id===5?'<p>Recruit by clearing floor 2.</p>':action('Go to Summon','summon')}<hr>${abilities}</div></div>`,'heroes',true)
  const s=stats(p,id),cap=capFor(v),max=v.level>=cap,need=progression.requiredExp(v.level)
  const cost=ascensionCost(v),level=v.skillLevels.active
  const eligible=copies(id).filter(other=>!fusionBlock(p,id,other)).length
  const next=max?s:stats({...p,heroes:{...p.heroes,[id]:{...v,level:v.level+1}}},id)
  const skillBoost=n=>100+15*(n-1)+'%'
  const options=p.gear.filter(g=>g.owner!==id&&canEquip(p,g,id)).length
  const upgrade=(control,note)=>`<div class="upgradeRow">${control}<small>${note}</small></div>`
  const gold=levelCost(p,id)
  panel(copyName(id),`<div class="split dossier"><div>${artwork}
    <div class="loadout">${action('Equipment · '+v.equipmentIds.filter(n=>n!==null).length+'/7','equip '+id)}
      <small>${options} compatible items available</small></div></div><div>
    ${intro}
    <div class="growth">
      ${heading('Lv. '+v.level+' / '+cap,'A'+v.ascensionRank+'　R'+v.resonanceRank)}
      ${bar(max?100:v.experience/need*100)}
      <small>${max?'Level cap reached':v.experience+' / '+need+' EXP · Tower & daily victories'}</small>
      <div>${rich({gold:p.gold,tomes:p.tomes,shards:p.shards})}</div>
      ${upgrade(action(max?'Max level':'Level up','level '+id,max||p.gold<gold),max?cost?'Ascend to raise your cap.':'Maximum level reached.':fmt(gold)+' gold · +'+(next.hp-s.hp)+' HP · +'+(next.atk-s.atk)+' ATK · +'+(next.def-s.def)+' DEF')}
      ${upgrade(btn('Skills Lv. '+level,'train '+id,'sub',level>=10||p.tomes<level),
        level>=10?'Max skills':level+(level===1?' tome':' tomes')+' · '+(h.class==='Support'?'Healing':'Skill damage')+' '+skillBoost(level)+' → '+skillBoost(level+1)+(h.class==='Tank'?' · Wall +0.3s':''))}
      ${upgrade(btn(cost?'Ascend · A'+(v.ascensionRank+1):'Max A5','ascend '+id,'sub',!cost||!canPay(p,cost)),
        cost?fmt(cost.gold)+' gold + '+cost.shards+' shards · Cap '+cap+' → '+capFor({...v,ascensionRank:v.ascensionRank+1})+' · Growth +4%':'Ascension complete')}
      ${upgrade(btn('Resonance','resonate '+id,'sub'),v.resonanceRank===5?'Max R5 · +5%':eligible+' eligible copies · R'+(v.resonanceRank+1)+' grants +1% core stats')}
    </div>
    <div class="cluster quickStats"><b>${s.hp} HP</b><b>${s.atk} ATK</b><b>${s.def} DEF</b><b>${+s.str.toFixed(1)} STR</b><b>${+s.int.toFixed(1)} INT</b></div>
    <details><summary>All attributes</summary>${statTable(s)}</details>
    ${abilities}
  </div></div>`,'heroes',true)
}
function resonancePanel(id){
  const v=p.heroes[id],listIds=copies(id),rank=v.resonanceRank,bonus=progression.resonance
  panel('Resonance',`${heading(copyName(id),'R'+rank+' · +'+bonus[rank]*100+'%')}
    <p>Fuse an identical copy to increase core stats by 1% per rank, up to R5. Stars and ascension stay the same.</p>
    ${rank>=bonus.length-1?'<b>Maximum resonance reached</b>':listIds.map(other=>{
      const b=p.heroes[other],block=fusionBlock(p,id,other)
      return list('<b>'+copyName(other)+'</b> · Lv. '+b.level+' · A'+b.ascensionRank+' R'+b.resonanceRank+(block?'<p>'+block+'</p>':''),btn('Review','review '+id+' '+other,'sub',!!block))
    }).join('')||'<small>No duplicate available.</small>'}
    ${rank<5?btn('Summon heroes','summon','sub'):''}`,'hero '+id)
}
function reviewFusion(id,other){
  const b=p.heroes[other]
  panel('Confirm fusion',`<p>Keep <b>${copyName(id)}</b> and advance to R${p.heroes[id].resonanceRank+1}.</p>
    <p>Permanently consume <b>${copyName(other)}</b> · Lv. ${b.level} · ${b.experience} EXP · A${b.ascensionRank} R${b.resonanceRank} · Skills Lv. ${b.skillLevels.active}. Its progress will be lost.</p>
    <div class="between">${btn('Cancel','resonate '+id,'sub')}${action('Fuse copy','fuse '+id+' '+other)}</div>`,'resonate '+id)
}

// Run the real skill and renderer against training targets. No stage rewards,
// stamina, cooldown or hero inventory is shared with the player's account.
async function previewAbility(hero,ultimate,surface){
  const sample=seed()
  sample.heroes[0]=createInstance(hero.id,0)
  const protective=['Tank','Support'].includes(hero.class)
  sample.parties[0]=[0,protective?1:null,null,null,null]
  const scene=new Battle(sample,{...stageFor(sample,1),ids:protective?[4]:[4,1,2]})
  const caster=scene.allies[0]
  caster.x=caster.homeX=caster.ranged?335:440
  caster.y=caster.homeY=407
  caster.energy=100
  if(protective){
    const ally=scene.allies[1]
    ally.x=ally.homeX=220;ally.y=ally.homeY=460
  }
  const images=[atlas,enemies]
  for(const ally of scene.allies){
    ally.art=loadHeroArt(ally.assetReferences)
    images.push(...Object.values(ally.art))
    if(hero.class==='Support')ally.hp=Math.round(ally.max*.35)
  }
  scene.foes.forEach((m,i)=>{
    m.x=m.homeX=(caster.ranged?725:610)+i*135
    m.y=m.homeY=[412,339,467][i]
  })
  for(const u of [...scene.allies,...scene.foes]){u.next=Infinity;u.speed=0}
  await Promise.allSettled(images.map(img=>img.decode()))
  let last=performance.now(),cast=false
  function render(now){
    if(!surface.isConnected||!modal.open)return
    scene.step(clamp((now-last)/1000,0,.08)*(ultimate?.53:.72))
    last=now
    if(!cast&&scene.time>.14)cast=scene.use(0,ultimate)
    for(const e of scene.events)if(!e.played){e.played=true;playEffect(e)}
    paint(scene,surface)
    if(!scene.result&&scene.time<2.2)requestAnimationFrame(render)
  }
  requestAnimationFrame(render)
}
