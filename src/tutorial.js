'use strict'
// Change the id and highlights together when shipping a new release.
const releaseNotes={
  id:'roster-36-fusion-1',
  highlights:[
    ['7 new heroes · 29 → 36','4★ Nerissa (Support) empowers your top damage dealer and heals the party. 3★ Renji (Assassin) finishes foes with Thousand Cuts.'],
    ['Meet the Blackwake Pirates','Captain Drazek (3★ Warrior) leads Scarlett (2★ Archer), Boran (2★ Tank), Zarek (2★ Support) and Finn (1★ Assassin).'],
    ['Hero Fusion','Turn spare fragments into EXP for any hero at no Gold cost. Preview the result before consuming them. 3★ and 4★ fragments start locked.'],
    ['Hall of Fame','Open Ranks to see the Top 20. Tap a player to inspect their first party, equipment and battle stats.'],
    ['Gear and crafting','Pick an item in Gear to choose who wears it. At the Blacksmith, equip your new gear or craft another copy.'],
    ['Repeat Floor','After a Tower victory, replay the floor with the same formation and potions. Replay rewards and fatigue apply.'],
    ['Battle visuals','See new sprites and ultimate animations for Nerissa, Alsar and Savyn.']
  ]
}
function showUpdateNotes(resume){
  if(p.seenUpdate===releaseNotes.id)return resume()
  page='updateNotes'
  panel('Update Notes',releaseNotes.highlights.map(([title,copy])=>
    '<section><h3>'+title+'</h3><p>'+copy+'</p></section>').join('')+action('Got it','close'))
  p.seenUpdate=releaseNotes.id
  save()
  modal.addEventListener('close',resume,{once:true})
}
// Keep all checkpoints on this account. Replays deliberately have no checkpoint.
const tutorial=(()=>{
  const t=p.tutorial??={legacy:true}
  t.seen??={}
  t.levels??=[...p.city]
  const seen=t.seen
  let active=null,holding=false,quietUntil=0
  const byCommand=cmd=>'[data-do="'+cmd+'"]'
  function clear(){
    if(!active)return
    active.card.remove();active.ring.remove()
    active=null;holding=false
    quietUntil=Date.now()+1600
  }
  function coach(target,title,text,actions,pose='book',onTap=null){
    clear()
    const node=typeof target==='string'?$(target):target
    const host=modal.open?modal:document.body
    const ring=document.createElement('div'),card=document.createElement('aside')
    ring.className='tutorFocus';card.className='coach'
    card.setAttribute('role','status')
    card.innerHTML='<img src="assets/lumi/'+pose+'.webp" alt="Lumi"><b>'+title+'</b><p>'+text+'</p><div></div>'
    for(const [label,run] of actions){
      const button=document.createElement('button')
      button.textContent=label
      button.onclick=()=>{clear();run()}
      card.lastChild.append(button)
    }
    active={card,ring,get node(){return typeof target==='string'?$(target):target},onTap,skip:actions.at(-1)[1]}
    if(node&&host===modal)node.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
    for(const el of [ring,card]){
      el.setAttribute('popover','manual')
      host.append(el);el.showPopover?.()
    }
    if(!node)ring.hidden=true
    function place(){
      if(active?.card!==card)return
      if(!card.isConnected||host===modal&&!modal.open){clear();return}
      const r=active.node?.getBoundingClientRect()
      if(node&&!r){skip();return}
      if(r)Object.assign(ring.style,{left:r.left-4+'px',top:r.top-4+'px',width:r.width+8+'px',height:r.height+8+'px'})
      const w=card.offsetWidth,h=card.offsetHeight
      const x=r?r.left+r.width/2:innerWidth-w/2-14
      const y=!r?innerHeight-h-100:r.top>innerHeight-r.bottom?r.top-h-16:r.bottom+16
      card.style.left=clamp(x-w/2,6,innerWidth-w-6)+'px'
      card.style.top=clamp(y,6,innerHeight-h-6)+'px'
      requestAnimationFrame(place)
    }
    place()
  }
  const noop=()=>{}
  function skip(){
    const run=active?.skip
    clear();run?.()
  }
  document.addEventListener('keydown',e=>{
    if(active&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();skip()}
  },true)
  document.addEventListener('click',e=>{
    if(!active||active.card.contains(e.target))return
    const {node,onTap}=active
    if(node?.contains(e.target)||node?.dataset?.do==='tower'&&e.target.closest(byCommand('tower'))){
      if(onTap){clear();setTimeout(onTap,0)}
      return
    }
    if(node){e.preventDefault();e.stopImmediatePropagation()}
    else clear()
  },true)

  function disable(){
    clear()
    if(skyStory.open)skyStory.cancel()
    if(page==='welcome')dismiss()
    Object.assign(t,{off:true,legacy:false,intro:false,story:null,route:false,home:false})
    save()
  }
  function menu(){
    return btn('Game Handbook · Lessons & stories','learn archive','sub')+
      btn(t.off?'Enable tutorials':'Disable tutorials','learn '+(t.off?'on':'off'),'sub')
  }
  function walk(step='tower'){
    const fenna=ownedIds().find(i=>heroFor(i).id==='fenna')
    const back=backSlot(party(p).indexOf(fenna))
    const steps={
      tower:['.enter[data-do="tower"]','Enter the Tower','Tap the gate to visit the Spire.','challenge'],
      challenge:['#towerModes [data-do="challenge"]','Challenge Tower','Preview your next floor before you climb.',back?'fight':'edit'],
      edit:['.partySummary '+byCommand('edit'),'Your first formation','Open Edit formation. Let’s put our archer behind Dain.','slot'],
      slot:[byCommand('slot 2'),'Choose a position','Tap the first empty backline slot.','assign'],
      assign:[byCommand('assign '+fenna),'Move Fenna','Choose Fenna in the roster. Dain can hold the front.','continue'],
      continue:['.formationHelp '+byCommand('brief'),'Ready to climb','Continue to check the objective and your party.','fight'],
      fight:[byCommand('fight'),'Start Battle','Tap Start Battle. I’ll meet you on the field.']
    }
    const [selector,title,text,next]=steps[step]
    const end=()=>{t.route=false;save()}
    if(!$(selector)||$(selector).disabled)return end()
    t.route=step;save()
    coach(selector,title,text,[['Skip tour',end]],'map',()=>next?walk(next):end())
  }
  function restoreWalk(){
    const step=t.route
    if(!['challenge','edit','slot','assign','continue','fight'].includes(step))return walk()
    towerLobby()
    if(step!=='challenge')go('challenge')
    if(['slot','assign','continue'].includes(step))go('edit')
    if(step==='assign')go('slot 2')
    walk(step)
  }
  function play(){
    const index=t.intro?0:t.story
    skyStory.play(index,()=>{
      t.intro=false;t.story=null;t.pos=t.answer=0
      if(!index&&!p.clear){t.route=true;formationFilter=-1;enterCity();showUpdateNotes(()=>walk())}
      else if(index){t.home=index;home()}
      save()
    },(pos,answer)=>{t.pos=pos;t.answer=answer;save()},t.pos,t.answer)
  }
  function completed(won,s){
    if(t.off||s.dungeon>=0)return
    if(!won){t.loss=!seen.loss;return}
    if(s.first&&(s.floor===1||s.floor%10===0)){
      t.story=s.floor===1?1:1+s.floor/10
      t.pos=t.answer=0
    }
  }
  function result(){
    if(t.off)return
    if(t.story)return play()
    if(t.loss){
      seen.loss=true;t.loss=false;save()
      coach(null,'Regroup','Check the defeat report for the biggest threat. Try changing formation or improving gear before your next attempt.',[['Got it',noop]],'worried')
      return
    }
    const key={3:'gear',5:'daily',6:'smith',7:'skills',8:'potion'}[stage.floor]
    if(stage.first&&game.result==='Victory'&&key&&!seen[key])teach(key)
  }
  function home(){
    const index=t.home
    if(!index)return
    if(game){
      coach(byCommand('retreat'),'Back to the city',index===1?'Go Home to claim First Steps.':'Go Home to see what changed in the city. You can also keep climbing.',
        [['Keep climbing',()=>go('next')],['Later',noop]],'map',home)
      return
    }
    t.home=false;save()
    if(index===1&&!p.quests.includes(0)){
      questTab='Journey';questChapter=0;questFilter='All';go('quests')
      coach(byCommand('claim 0'),'First Steps','Claim your first Journey reward. Other chapters have their own quest lists.',
        [['Later',noop]],'happy',()=>{if(p.gems>=summonRules.price&&!seen.summon)teach('summon')})
    }else cityTour()
  }

  function resume(){
    if(!holding)return
    clear()
    if(game&&!paused&&!game.result){lastTime=performance.now();frame=requestAnimationFrame(loop)}
  }
  function battle(g){
    if(t.off||g.stage.dungeon>=0||g.time<.35)return false
    const f=g.stage.floor,boss=g.foes.find(m=>m.boss)
    function hint(key,target,title,body,label='Continue',tap=null){
      seen[key]=true;save()
      coach(target,title,body,[[label,()=>restart(g)]],'think',tap)
      holding=true
      return true
    }
    if(f===1&&!seen.auto&&!g.auto)return hint('auto',byCommand('auto'),'Auto battle','Heroes attack on their own. Tap Auto to let them cast skills and ultimates too.','Play manually',()=>restart(g))
    if(f===2&&!seen.focus&&living(g.foes).length){
      return hint('focus','#commands .unit','Focus fire','Select a hero portrait to give a targeting order.','Skip',()=>{
        const m=living(g.foes)[0]
        if(!g.selectedHero||!m)return restart(g)
        const point={contains:el=>el===canvas,getBoundingClientRect(){
          const r=canvas.getBoundingClientRect(),x=r.left+m.x*r.width/1200,y=r.top+(m.y-55)*r.height/580
          return {left:x-26,top:y-26,bottom:y+26,width:52,height:52}
        }}
        coach(point,'Choose an enemy','Tap the marked foe. Repeat the order to release focus, even on Auto.',[['Skip',()=>restart(g)]],'right')
        holding=true
      })
    }
    if(f===4&&!seen.skill)return hint('skill','#commands .abilities','Skills & ultimates','Skills spend MP. When energy fills, Ult becomes available. Time it yourself by switching Auto off.')
    if(f===5&&!seen.survival)return hint('survival','#battleHUD .objective','Survival','Keep someone alive until the timer runs out. Save healing for the last wave.')
    if(f===9&&!seen.prep)return hint('prep','#commands .unit','A boss awaits','Before floor 10, check fatigue, equipment and your potion supply.')
    if(boss&&!seen.boss)return hint('boss','#battleHUD .boss','Your first boss','Watch the pulse timer. Drain stagger to interrupt the boss. Breakers deal double stagger.')
    if(boss?.wardActive&&!seen.ward)return hint('ward','#battleHUD .boss','Break the ward','Destroy the barrier before the next pulse or it hits twice as hard.')
    if(g.breaks&&!seen.break)return hint('break','#battleHUD .boss','Break!','The boss is interrupted and takes 15% more damage for 2.5 seconds. Use your strongest attacks now.')
    return false
  }
  function restart(g){
    if(game===g&&!paused&&!g.result){lastTime=performance.now();frame=requestAnimationFrame(loop)}
  }

  const lessons={
    summon:['Summon a hero','You have enough Diamonds for a summon. Review the odds before spending.','summon',()=>p.clear>=1&&p.gems>=summonRules.price],
    recruit:['A new ally','Select an empty position and tap your new hero to fill it.','formation',()=>ownedIds().length>2],
    gear:['Equipment','Compare gear and equip a piece on a hero. Armor can be shared across classes.','gear',()=>p.clear>=3],
    daily:['Daily dungeons','Spend stamina for materials, gold or EXP while your Tower party rests.','dailies',()=>p.clear>=5],
    smith:['Blacksmith','Choose a recipe. Tap a missing material to find its source or track the cost.','site 2',()=>p.clear>=6],
    skills:['Skill training','Inspect a hero’s skills and level requirements before spending tomes.','heroes',()=>p.clear>=7],
    potion:['Prepare potions','Choose a default potion. Set the HP threshold in the battle preview.','bagTab Consumables',()=>p.clear>=8],
    fragments:['Resonance','Duplicates grant fragments. Use them for matching Resonance or give any hero EXP with Hero Fusion.','heroes',()=>Object.values(p.fragments).some(n=>n>0)],
    cap:['Level cap','Check Ascension for the shards and gold needed to increase a hero’s level cap.','heroes',()=>Object.values(p.heroes).some(h=>h.level>=capFor(h))],
    accessory:['Rare discovery','Rings and necklaces only drop in the Tower. Compare the random substat before equipping.','gear',()=>p.gear.some(g=>g.slot>=6)],
    pair:['Accessory pair','A matching necklace and ring give a separate bonus from the six main pieces.','gear',()=>sets().some(s=>s.pair)],
    set:['Set bonus','Check the active bonuses on your hero. Two matching Epic pieces add flat attack.','gear',()=>sets().some(s=>Object.values(s.counts).some(n=>n>=2))],
    bond:['Party synergy','Your team has a bond. Open Synergies to check who benefits.','formation',()=>activeBonds(p).length>0],
    fatigue:['Tower fatigue','At 100 fatigue a hero must rest. Swap in a reserve or run a Daily dungeon.','formation',()=>Object.values(p.heroes).some(h=>h.fatigue>=80&&h.restUntil>Date.now())],
    tonic:['Stamina Tonic','A tonic restores up to 60 stamina. Check your remaining stamina first.','inventory',()=>p.energy<20&&p.tonic>0],
    preset:['Party presets','Save another formation in Party 2. Switching presets keeps the first lineup intact.','formation',()=>ownedIds().length>=6]
  }
  function sets(){
    return ownedIds().map(id=>setProgress(p.gear.filter(g=>g.owner===id)))
  }
  function teach(key){
    const [title,copy,route]=lessons[key]
    seen[key]=true;save()
    coach(null,title,copy,[['Show me',()=>{
      if(game?.result){leaveBattle();enterCity()}
      go(route)
    }],['Later',noop]])
  }
  // Only point at a site. Buying or expanding always uses the game's normal controls.
  function site(i){
    centerAt(points[i])
    const ready=canPay(p,buildingCost(p,i))
    coach('#map '+byCommand('plot '+i),facilities[i][0],
      (i?'Inspect this plot. ':'Review your next city upgrade. ')+(ready?'Check the cost before building.':'Tap a missing material to find it, or Track this goal.'),
      [['Later',noop]],'hammer',()=>{
        if(!ready&&!seen.shortage){
          seen.shortage=true;save()
          coach(null,'Missing materials','Tap a resource to see where it comes from. Track keeps the cost in Goals.',[['Got it',noop]],'think')
        }
      })
  }
  function cityTour(manual=false){
    const cap=p.clear>=60?4:p.clear>=30?3:p.clear>=10?2:1
    if(cap<2)return false
    if(p.city[0]<cap&&!p.construction?.[0]&&(manual||!seen['hall'+cap])){
      seen['hall'+cap]=true;save();site(0);return true
    }
    if(p.city[0]<2)return false
    for(const k of [0,1]){
      if(p.clear<districts[k].floor)continue
      if(!hasDistrict(p,k)){
        if(!manual&&seen['district'+k])continue
        seen['district'+k]=true;save()
        centerAt([k?1250:422,271])
        coach('#map '+byCommand('district '+k),districts[k].name,'Tap the bridge to review expansion costs. '+districtInfo[k]+'.',
          [['Later',noop]],'map',()=>{
            if(!canPay(p,districts[k].cost))coach(null,'Save for the bridge','Tap a resource in the cost list to find its source.',[['Got it',noop]])
          })
        return true
      }
      for(const i of [k?6:4,k?8:7]){
        if(!p.city[i]&&!p.construction?.[i]&&!buildingGate(p,i)&&(manual||!seen['plot'+i])){
          seen['plot'+i]=true;save();site(i);return true
        }
      }
    }
    return false
  }
  function tick(){
    if(t.off||t.legacy||active||skyStory.open||game||town.hidden||document.hidden||Date.now()<quietUntil)return
    if(!$('#lumiSpeech').hidden||$('#lumi').classList.contains('carried'))return
    const changed=p.city.findIndex((lv,i)=>lv>t.levels[i])
    if(changed>=0&&(!modal.open||page==='site'&&currentSite===changed)&&(plotIndex<0||plotIndex===changed)){
      const i=changed,lv=t.levels[i]=p.city[i]
      save()
      coach(null,facilities[i][0]+' · Lv. '+lv,siteEffect(i,lv)+'. '+facilities[i][2],
        [[i===0?'Explore':'View',()=>{enterCity();if(i!==0||!cityTour(true))go('site '+i)}],['Got it',noop]],'hammer')
      return
    }
    if(modal.open||plotIndex>=0||followId!=null||pointers.size)return
    if(t.story)return play()
    if(t.home)return home()
    if(cityTour())return
    if(tipShown)return
    const next=Object.keys(lessons).find(k=>!seen[k]&&lessons[k][3]())
    if(next){tipShown=true;teach(next)}
  }
  let tipShown=false
  function archive(){
    page='archive'
    panel('Game Handbook',btn('Lumi’s guide','lumi guide','sub')+
      (p.clear>=10?btn('Show city expansion','learn city','gold'):'')+
      (!p.clear?btn('Practice first formation','learn walk','sub'):'')+
      '<h3>Story memories</h3><div class="lumiTopics">'+skyStory.titles.map((title,i)=>{
        const floor=i?(i===1?1:(i-1)*10):0
        return btn(p.clear<floor?'Clear F'+floor:title,'learn replay '+i,'sub',p.clear<floor)
      }).join('')+'</div><h3>Lessons</h3><div class="lumiTopics">'+
      Object.entries(lessons).map(([key,[name]])=>btn(name,'learn lesson '+key,'sub')).join('')+
      '</div><h3>Battle</h3><p>Auto casts skills and ultimates. Select a portrait and tap an enemy to focus it. Repeat to release. Survive until time expires on Survival floors. Interrupt a boss by draining stagger. Break grants +15% damage for 2.5s. Destroy a ward before the next pulse.</p>'+
      btn('Replay battle tips on next encounters','learn practice','sub')+
      '<h3>Floating City</h3>'+facilities.map(([name,,desc],i)=>list('<b>'+name+'</b><p>'+desc+'</p>',btn('View','site '+i,'sub'))).join(''),'lumi guide')
  }
  function command(cmd,arg){
    if(cmd==='archive')return archive()
    if(cmd==='lesson')return teach(arg)
    if(cmd==='replay')return skyStory.play(Number(arg),noop)
    if(cmd==='city'){enterCity();if(!cityTour(true))go('districts');return}
    if(cmd==='walk'){enterCity();formationFilter=-1;walk();return}
    if(cmd==='practice'){
      for(const k of ['auto','focus','skill','survival','prep','boss','ward','break'])delete seen[k]
      t.off=false;save();return toast('Battle tips enabled')
    }
    if(cmd==='off'){disable();return go('lumi options')}
    t.off=false;t.legacy=false;save()
    if(cmd==='on'){t.levels=[...p.city];save();return go('lumi options')}
    dismiss()
    if(cmd==='intro'){t.intro=true;t.pos=t.answer=0;save();play()}
    if(cmd==='skip')disable()
  }
  function start(){
    if(!t.off&&t.intro)play()
    else showUpdateNotes(resumeCity)
    setInterval(tick,800)
  }
  function resumeCity(){
    if(t.legacy){
      for(const [key,row] of Object.entries(lessons))if(row[3]())seen[key]=true
      for(const [key,f] of Object.entries({auto:1,focus:2,skill:4,survival:5,prep:9,boss:10,ward:10,break:10}))if(p.clear>=f)seen[key]=true
      for(const cap of [2,3,4])if(p.clear>=buildingFloor(0,cap-1))seen['hall'+cap]=true
      for(const k of [0,1])if(p.clear>=districts[k].floor)seen['district'+k]=true
      for(const i of [4,6,7,8])if(!buildingGate(p,i))seen['plot'+i]=true
      page='welcome'
      panel('Welcome back, Player',lumi.portrait('smile')+'<p>Keep your progress and choose how I can help.</p>'+
        btn('Watch the prologue','learn intro','gold')+btn('New lessons only','learn new','sub')+btn('Skip all tutorials','learn skip','sub'))
      modal.addEventListener('close',()=>{if(t.legacy){t.legacy=false;save()}},{once:true})
      save()
    }else if(!t.off){
      if(t.intro||t.story)play()
      else if(t.route&&!p.clear)restoreWalk()
      else if(t.home)home()
    }
  }
  return {start,menu,command,disable,clear,completed,result,battle,targeted:resume,get holding(){return holding},returnCity(){tipShown=false}}
})()
tutorial.start()
