'use strict'
// Read-only. Use the deployed slots, even when someone died early in the fight.
function defeatAdvice(p,battle,now=Date.now()){
  if(battle.result!=='Defeat')return null
  const {stage:s,allies,foes,firstKO,lastKO}=battle
  const alive=living(allies),enemies=living(foes)
  const defense=s.type==='Defense'&&alive.length<allies.length
  const timeout=!defense&&alive.length>0
  const first=allies.find(h=>h.id===firstKO?.id)||allies.find(h=>!h.hp)
  const boss=foes.find(m=>m.boss)
  const damageDealers=allies.filter(h=>!['Tank','Support'].includes(h.role))
  const leader=best(damageDealers.length?damageDealers:allies,h=>h.total)
  const focus=timeout?leader:first||leader
  const team=[focus,...allies.filter(h=>h!==focus)]
  const hero=h=>p.heroes[h.id]
  const lv=h=>hero(h).level
  const hp=m=>Math.ceil(m.hp*100/m.max)+'% HP'
  const blow=k=>k.source+'’s '+(k.charged?'2× ':'')+(k.attack==='Attack'?'basic attack':k.attack)
  const cause=battle.crystal?.hp===0?'Crystal destroyed':timeout&&s.dungeon===1?'Treasure target missed':defense?'Defense failed':timeout?'Time ran out':'Party wiped out'
  const facts=[]
  if(defense)facts.push('All heroes must survive.')
  if(s.type==='Survival')facts.push(Math.max(0,s.duration-battle.time).toFixed(1)+'s short of survival.')
  if(firstKO)facts.push(`${first.name} fell at ${firstKO.at.toFixed(1)}s to ${blow(firstKO)}.`)
  if(!timeout&&lastKO&&lastKO!==firstKO)facts.push('Final blow · '+blow(lastKO)+'.')
  if(s.dungeon===2)facts.push('Focus Arcane Devourers and Dark Sorcerers. Taunt them away from the crystal.')
  else if(s.dungeon===1)facts.push(battle.points+'/10 points. Target thieves before they escape.')
  else if(boss?.hp)facts.push(boss.name+' had '+hp(boss)+' left.')
  else if(timeout){
    if(s.type==='Retrieval')facts.push(`${battle.kills}/${s.quota} collected. Focus the weakest enemies first.`)
    else if(s.type==='Hunt')facts.push('Focus '+monsters[s.huntId].name+' to finish the hunt.')
    else if(s.type==='Silence')facts.push('Focus the enemy healer to end the battle.')
    else if(s.type==='Elite Hunt')facts.push('Focus the remaining Elite enemies.')
    else facts.push(enemies.length===1?enemies[0].name+' had '+hp(enemies[0])+' left.':enemies.length+' enemies remained.')
  }
  const resisted=allies.filter(h=>h.bossResistance)
  if(resisted.length)facts.push('Reduced boss damage for '+resisted.map(h=>h.name+' (−'+h.bossResistance+'%)').join(', ')+'. Equip one '+epicSets[s.chapter-2].name+' or higher core piece each.')
  const tank=allies.find(h=>h.role==='Tank')
  const healer=allies.find(h=>h.role==='Support')
  if(battle.failedWard)facts.push('The ward doubled the ultimate. Save burst damage for the 4s window at half HP.')
  else if(boss?.wardActive)facts.push('Save burst damage for the ward at half HP.')
  else if(firstKO?.pulse||lastKO?.pulse)facts.push(healer?
    `Watch the countdown. Save ${healer.name}’s party heal for the boss ultimate.`:
    'The boss ultimate hits every hero. Bring a healer or stock up on potions.')
  else if(s.celestia)facts.push(s.hint)
  else if(boss?.quarry)facts.push('Use Breakers against mineral armor and save ultimates for the 4s stun.')
  else if(boss?.spire&&enemies.some(m=>m.mend))facts.push('Snow Priest was still protecting the Regent. Focus the priest with area attacks.')
  else if(boss?.armored&&enemies.some(m=>m.summon))facts.push('Focus the Lich after Shield Bash to stop reinforcements.')
  else if(boss?.armored)facts.push('Parry Crown Cleaver, then attack during the 6s armor break.')
  else if(s.type==='Sealed')facts.push('Ultimates are sealed here. Spend MP on active skills.')
  else if(timeout&&s.type==='Blitz')facts.push('Focus one target at a time and use skills early.')

  const tips=[]
  const suggest=(label,text,command,recipe)=>tips.push({label,text,command,recipe})
  const bench=Object.values(p.heroes).filter(h=>!allies.some(a=>a.id===h.instanceId)&&!h.mine&&
    !(s.dungeon<0&&h.fatigue>=100&&h.restUntil>now))
  const role=h=>definitionOf(p,h.instanceId).class
  const needsTank=!tank&&(!timeout||!allies.some(h=>frontSlot(h.slot)))
  const needsHeal=!healer&&!!first
  const useful=h=>timeout? !['Tank','Support'].includes(role(h)):
    needsHeal&&role(h)==='Support'||needsTank&&role(h)==='Tank'
  const sub=best(bench,h=>h.level+(useful(h)?100:0))
  const misplaced=backSlot(tank?.slot)?tank:frontSlot(healer?.slot)?healer:null
  const addSub=sub&&(allies.length<5||useful(sub)&&(!timeout||!damageDealers.length))
  if(addSub){
    const name=definitionOf(p,sub.instanceId).name
    const where=role(sub)==='Tank'?' up front':role(sub)==='Support'?' in the backline':''
    suggest('Formation',`Try ${name} (Lv. ${sub.level} ${role(sub)})${where}.`+
      (allies.length<5?' You have an open slot.':''),'edit')
  }else if(misplaced){
    suggest('Formation','Move '+misplaced.name+' to the '+(misplaced===tank?'frontline.':'backline.'),'edit')
  }else if(allies.length<5&&!bench.length){
    const open=`Only ${allies.length}/5 slots filled. `
    if(Object.keys(p.heroes).length>allies.length)suggest('Formation',open+'Check resting or mining heroes.','edit')
    else suggest('Summon',open+(p.gems<summonRules.price?
      `Collect ${summonRules.price-p.gems} more Diamonds for a summon.`:'Try a summon to expand your roster.'),'summon')
  }else if(!tank&&frontSlot(first?.slot)&&first.ranged&&allies.some(h=>backSlot(h.slot)&&h.role==='Warrior')){
    suggest('Formation',`Move a Warrior up front and keep ${first.name} in the backline.`,'edit')
  }else if(firstKO?.flank&&backSlot(first.slot)&&tank&&first!==tank){
    suggest('Formation',`Use ${tank.name}’s taunt early to draw attackers away from ${first.name}.`,'edit')
  }else if(timeout&&!damageDealers.length){
    suggest('Formation','Swap a defensive slot for a damage dealer to beat the timer.','edit')
  }

  const gearTip=()=>{
    const set=s.boss&&s.chapter?epicSets[s.chapter-1]:null
    const priority=timeout?[0,1,3,4,2,5]:[3,4,2,5,0,1]
    const worn=(h,slot)=>p.gear[hero(h).equipmentIds[slot]]
    const rank=g=>!g?0:g.rarity>=2?2+epicSet(g).tier:g.rarity+1
    const current=g=>g&&g.slot<6&&set&&epicSet(g)?.tier>=set.tier
    // Two cheap armor pieces can cap the boss bonus while the main hand is outdated.
    const primary=set&&team.find(h=>!current(worn(h,priority[0]))&&(!timeout||damageDealers.includes(h)))
    const target=set&&(primary||team.find(h=>!h.bossGear)||team.find(h=>h.bossGear<bossGearBonus.limit))
    const candidates=p.gear.filter(g=>g.owner===null)
    for(const h of team){
      const spare=best(candidates.filter(g=>canEquip(p,g,h.id)&&rank(g)>rank(worn(h,g.slot))&&
        (!target||current(g)&&!current(worn(h,g.slot))&&(h.bossGear<bossGearBonus.limit||g.slot===priority[0]))),
        g=>rank(g)*10-[...priority,6,7].indexOf(g.slot))
      if(spare){
        suggest('Equip',`Give ${h.name} the unused ${gearName(spare)} in your bag.`,'equip '+h.id)
        return
      }
    }
    const smith=p.city[2]
    const upgrade=(a,k)=>!worn(a,k)||smith>=2&&worn(a,k).rarity===0
    const h=target||team.find(a=>priority.some(k=>upgrade(a,k)))
    if(!h)return
    const slot=target?priority.find(k=>!current(worn(h,k))):priority.find(k=>upgrade(h,k))
    if(target&&smith<epicSmithLevel(set.floor)){
      suggest('Blacksmith',`Upgrade Blacksmith Lv. ${smith} to Lv. ${epicSmithLevel(set.floor)} to craft ${set.name} Epic gear for ${h.name}.`,'site 2')
      return
    }
    if(!smith){
      suggest('Blacksmith','Build the Blacksmith to fill '+h.name+'’s empty '+slots[slot]+' slot.','site 2')
      return
    }
    const rarity=target?2:Math.min(1,smith-1)
    const item={role:h.role,slot,rarity,setId:target?set.id:undefined}
    const cost=recipe(slot,rarity,item.setId,smith)
    const missing=Object.entries(cost).filter(([key,n])=>p[key]<n)
    const need=missing.map(([key,n])=>{
      const amount=n-p[key]
      return amount+' '+(amount===1?keys[key].replace(/s$/,''):keys[key])
    }).join(', ')
    const source=target&&p[set.theme.material]<cost[set.theme.material]?' Replay Floor '+set.floor+' for the material.':''
    const gear=target?set.name+' Epic':rarities[rarity]
    suggest('Forge',`${h.name} · ${gear} ${slots[slot]}.`+(need?' Need '+need+'.':' Ready to craft.')+source,'forge',item)
  }
  gearTip()

  const low=best(team,h=>-lv(h))
  const gap=Math.max(...team.map(lv))-lv(low)
  const train=()=>{
    if(gap>=3&&lv(low)<capFor(hero(low))){
      suggest('Hero',`${low.name} is Lv. ${lv(low)}, ${gap} levels behind the team lead. Earn EXP in easier fights.`,'hero '+low.id)
      return
    }
    const capped=team.find(h=>lv(h)>=capFor(hero(h))&&!ascensionLocked(p,hero(h))&&ascensionCost(hero(h)))
    if(capped){
      const cost=ascensionCost(hero(capped))
      suggest('Ascend',`${capped.name} reached Lv. ${lv(capped)} cap. `+
        (canPay(p,cost)?'Ascension is available.':`Ascension costs ${cost.gold} gold and ${cost.shards} shards.`),'hero '+capped.id)
      return
    }
    const preferred=timeout?damageDealers:[healer,tank,first].filter(Boolean)
    const choices=[],locked=[]
    for(const h of new Set([...preferred,...team])){
      for(const key of s.type==='Sealed'?['active','passive']:['active','ultimate','passive']){
        const cost=trainingCost(hero(h),key)
        if(!cost)continue
        if(lv(h)>=cost.heroLevel)choices.push({h,key,cost})
        else if(cost.heroLevel<=capFor(hero(h)))locked.push({h,key,cost})
      }
    }
    const choice=choices.find(c=>c.cost.tomes<=p.tomes)||choices[0]||locked[0]
    if(!choice)return
    const {h,key,cost}=choice,n=hero(h).skillLevels[key]
    const name=key==='active'?h.skill:key==='ultimate'?h.ult:h.passiveReference.name
    if(lv(h)<cost.heroLevel){
      suggest('Hero',`Raise ${h.name} from Lv. ${lv(h)} to Lv. ${cost.heroLevel} to unlock ${name} Lv. ${n+1}.`,'hero '+h.id)
      return
    }
    const price=cost.tomes>p.tomes?`Farm tomes in Material (${p.tomes}/${cost.tomes}).`:`Costs ${cost.tomes} tomes.`
    suggest('Skills',`${h.name} · ${name} Lv. ${n} → ${n+1}. ${price}`,'hero '+h.id)
  }
  train()
  if(!timeout&&!healer&&!(addSub&&role(sub)==='Support')){
    const stocked=Object.keys(potions).reverse().find(key=>p[key]>0&&key!==s.potion&&(!s.potion||potions[key].heal>potions[s.potion].heal))
    if(stocked){
      tips.splice(1,0,{label:'Potions',text:`No healer deployed. Select ${potions[stocked].name} at 20% HP before retrying.`,command:'brief'})
    }else if(s.potion&&p[s.potion]&&s.threshold===10){
      tips.splice(1,0,{label:'Potions',text:'Raise the auto-potion threshold from 10% to 20% HP for an earlier heal.',command:'brief'})
    }else if(!s.potion||!p[s.potion]){
      tips.splice(1,0,{label:'Alchemy',text:'No healer deployed. '+(p.city[3]?'Brew a health potion before retrying.':'Build the Alchemy Workshop to brew health potions.'),command:'prepare'})
    }
  }
  return {cause,facts,detail:facts.join(' '),tips:tips.slice(0,3)}
}
