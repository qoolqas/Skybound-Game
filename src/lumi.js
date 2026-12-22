'use strict'
const lumi=(()=>{
  const root=$('#lumi'),fox=$('#lumiFox'),image=fox.querySelector('img'),speech=$('#lumiSpeech')
  const art=pose=>'assets/lumi/'+pose+'.webp'
  const portrait=pose=>'<img class="lumiPortrait" alt="Lumi" src="'+art(pose)+'">'
  const prefs=()=>p.lumi??={}
  const lines=[
    ['map','Follow my stars! Tap Open guide for your next step.'],
    ['curious','Do you think the clouds look like my tail?'],
    ['proud','I know every shortcut. Well… every scenic shortcut.'],
    ['wink','I packed the map. You packed the snacks, right?'],
    ['blush','You came back to see me?'],
    ['happy','One more floor together?']
  ]
  let pose='map',hold,timeout,gesture,lastTap=0,taps=0,line=0,lastMove=Date.now()
  function show(next){
    if(next!==pose){image.src=art(next);pose=next}
  }
  function quiet(){
    clearTimeout(timeout)
    speech.hidden=true
    fox.setAttribute('aria-expanded','false')
    show('map')
    lastMove=Date.now()
  }
  function speak(next,text){
    quiet()
    show(next)
    speech.querySelector('p').textContent=text
    speech.hidden=false
    fox.setAttribute('aria-expanded','true')
    const rect=fox.getBoundingClientRect()
    const x=clamp(rect.left+rect.width/2-speech.offsetWidth/2,8,innerWidth-speech.offsetWidth-8)
    const y=rect.top>speech.offsetHeight+16?rect.top-speech.offsetHeight-6:rect.bottom+8
    speech.style.left=x+'px';speech.style.top=clamp(y,6,innerHeight-speech.offsetHeight-6)+'px'
    timeout=setTimeout(quiet,6500)
  }
  function talk(){
    refresh(p)
    const now=Date.now()
    taps=now-lastTap<900?taps+1:1
    lastTap=now
    if(pose==='sleep'||pose==='yawn')return speak('surprised','I’m awake! I was just counting clouds.')
    if(taps>=5)return speak('angry','My ears need a break!')
    if(taps>=3)return speak('laugh','That tickles!')
    if(taps===2)return speak('excited','Ready for an adventure?')
    if(!line){line=1;return speak('map','Hi, '+playerName()+'! I’m Lumi. Let’s climb the Spire together.')}
    speak(...lines[line++%lines.length])
  }
  // Keep the guide between the HUD and city controls, including after rotation.
  function bounds(){
    const top=Math.max(8,$('#hud').getBoundingClientRect().bottom+7)
    const bottom=$('#town .zoom').getBoundingClientRect().top-12
    return {top,width:Math.max(1,innerWidth-root.offsetWidth-16),height:Math.max(1,bottom-top-root.offsetHeight)}
  }
  function place(x=p.lumi?.x??.97,y=p.lumi?.y??.58){
    if(town.hidden||$('#home').hidden||root.hidden)return
    const area=bounds()
    root.style.left=8+x*area.width+'px'
    root.style.top=area.top+y*area.height+'px'
  }
  function reset(){
    root.hidden=!!p.lumi?.hidden
    root.classList.toggle('still',!!p.lumi?.still)
    quiet();place()
  }
  fox.onpointerdown=e=>{
    if(gesture||e.button!==0)return
    const r=root.getBoundingClientRect()
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,area:bounds()}
    fox.setPointerCapture(e.pointerId)
    hold=setTimeout(()=>{
      gesture.held=true
      go('lumi guide')
    },520)
  }
  fox.onpointermove=e=>{
    const g=gesture
    if(!g||g.id!==e.pointerId||g.held)return
    const dx=e.clientX-g.x,dy=e.clientY-g.y
    if(!g.moving&&Math.hypot(dx,dy)<7)return
    if(!g.moving){clearTimeout(hold);quiet();show('lifted');root.classList.add('carried')}
    g.moving=true
    g.px=clamp((g.left+dx-8)/g.area.width,0,1)
    g.py=clamp((g.top+dy-g.area.top)/g.area.height,0,1)
    place(g.px,g.py)
  }
  function release(e){
    const g=gesture
    if(!g||g.id!==e.pointerId)return
    gesture=null;clearTimeout(hold);root.classList.remove('carried')
    if(e.type!=='pointerup'){reset();return}
    if(g.held)return
    if(!g.moving)return talk()
    const r=fox.getBoundingClientRect()
    const overlaps=[...document.querySelectorAll('#quick button,#cityClock,#cityGoals button')].some(el=>{
      const b=el.getBoundingClientRect()
      return b.width&&b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top
    })
    if(overlaps){place();return speak('confused','Let’s keep the buttons clear.')}
    Object.assign(prefs(),{x:g.px,y:g.py})
    save();speak('smile','A new lookout! I can see the whole city.')
  }
  fox.onpointerup=fox.onpointercancel=fox.onlostpointercapture=release
  fox.onclick=e=>{if(e.detail===0)talk()}
  fox.oncontextmenu=e=>e.preventDefault()
  document.addEventListener('pointerdown',e=>{
    lastMove=Date.now()
    if(!root.contains(e.target)&&!gesture)quiet()
  },true)
  document.addEventListener('keydown',e=>{
    lastMove=Date.now()
    if(e.key==='Escape'&&!speech.hidden)quiet()
  })
  window.addEventListener('resize',reset)
  new MutationObserver(reset).observe(town,{attributes:true,attributeFilter:['hidden']})
  new MutationObserver(reset).observe($('#home'),{attributes:true,attributeFilter:['hidden']})
  setInterval(()=>{
    if(root.hidden||town.hidden||$('#home').hidden||modal.open||gesture||!speech.hidden){lastMove=Date.now();return}
    const idle=Date.now()-lastMove
    show(idle>45000?'sleep':idle>39000?'yawn':idle>17000?'curious':idle>9500&&idle<11500?'blink':'map')
  },1000)
  function guide(){
    const floor=nextFloor(p),s=stageFor(p,floor)
    const suggestions=[]
    if(partyMining(p))suggestions.push(['worried','Party on duty','A party member is mining. Recall them or swap heroes before you fight.','Manage miners','mine'])
    if(exhausted(p))suggestions.push(['yawn','Time to rest','A hero is too tired for the Tower. Swap them out or earn EXP in a Daily dungeon.','Edit formation','formation'])
    const ready=questBook(p).filter(canClaimQuest).length
    if(ready)suggestions.push(['excited','Quest rewards',ready+(ready===1?' reward':' rewards')+' ready! Check the journal before we climb.','Open quests','quests'])
    if(activeJobs().some(job=>job.end<=Date.now()))suggestions.push(['proud','Mining complete','Your miners brought back ore and stone. Collect completed shifts to free your heroes.','Visit the mine','mine'])
    const climb=['map',(p.clear>=lastFloor?'Replay':'Floor')+' '+floor+' · '+s.name,s.hint,'Preview floor '+floor,'challenge']
    const lessons=[
      ['left','Prepare your party','Tap a position, then a hero. Put a sturdy hero in front and keep ranged allies behind them.','Open formation','formation'],
      ['right','Climb the Tower','Check the objective before you start. Tap a hero portrait, then an enemy to direct that hero. Tap again to release the target.','Preview battle','challenge'],
      ['down','Skills and Break','Auto casts skills for you. To interrupt a boss, drain its stagger bar to zero. Save your ultimates for the opening!','Meet your heroes','heroes'],
      ['book','Follow the journal','Main quests follow your climb. Side quests can be done in any order. Track one to see it in the city.','Quest Journal','quests'],
      ['hammer','Craft equipment','Choose a recipe at the Blacksmith. Tap a missing material to find where it drops. Rings and necklaces come from Tower victories.','Blacksmith','site 2'],
      ['potion','Prepare potions','Open Consumables in Inventory to choose a default potion. Set the HP threshold before battle.','Consumables','bagTab Consumables'],
      ['up','Explore the city','Open Overview to see buildings and their bonuses. Track an upgrade to check its cost as you play.','Overview','overview'],
      ['gem','Daily practice','Daily dungeons use stamina. Choose Quarry or Library for supplies and Treasury for gold and Diamonds. Heroes can earn EXP here while resting from the Tower.','Daily dungeons','dailies']
    ]
    return {suggestions,climb,lessons}
  }
  function command(cmd,arg){
    quiet()
    if(cmd==='quiet')return
    page='lumi'
    if(cmd==='options'||cmd==='hidden'||cmd==='still'||cmd==='reset'){
      const config=prefs()
      if(cmd==='reset'){delete config.x;delete config.y}
      if(cmd==='hidden'||cmd==='still')config[cmd]=!config[cmd]
      if(cmd!=='options'){reset();save()}
      return panel('Lumi settings','<div class="lumiCard">'+portrait('wink')+'<p>Tap me to chat, hold for the guide or drag me to a new spot. You can always find me in Settings.</p></div>'+
        btn(config.hidden?'Show Lumi':'Hide Lumi','lumi hidden','sub')+
        btn(config.still?'Enable floating':'Pause floating','lumi still','sub')+
        btn('Reset position','lumi reset','sub')+btn('Open guide','lumi guide','gold')+tutorial.menu(),'settings')
    }
    const {suggestions,climb,lessons}=guide()
    const lesson=cmd==='lesson'?Number(arg):-1
    const [face,title,copy,label,route]=lessons[lesson]||suggestions[0]||climb
    const cards=lessons.map((l,i)=>btn(l[1],'lumi lesson '+i,'sub'+(i===lesson?' active':''))).join('')
    panel('Lumi’s guide','<div class="lumiCard">'+portrait(face)+'<div><small>'+(lesson<0?'Next step':'Lesson '+(lesson+1)+' / '+lessons.length)+'</small><h3>'+title+'</h3><p>'+copy+'</p></div></div>'+
      '<div class="cluster">'+action(label,route)+(lesson<0?(route!==climb[4]?btn(climb[3],climb[4],'sub'):''):btn(lesson===lessons.length-1?'Finish':'Next lesson',lesson===lessons.length-1?'lumi guide':'lumi lesson '+(lesson+1),'sub'))+'</div>'+
      '<div class="lumiTopics">'+cards+'</div>'+tutorial.menu()+btn('Lumi settings','lumi options','link'),lesson<0?'':'lumi guide')
  }
  reset()
  return {command,portrait}
})()
