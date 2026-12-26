'use strict'
const skyStory=(()=>{
  const answers=[
    ['Who chose them?', 'The Spire did. I heard its bell twice. Once for Dunfell, once for Skeld.'],
    ['Can they hear me?', 'Only I can hear you. Speak through me and I’ll pass your orders on.'],
    ['Can we get them home?', 'I don’t know yet. But the same bell is ringing on the first floor. Let’s follow it.']
  ]
  const chaptersText=[
    ['The western bridge','The first bell has fallen silent. Look west, Player. There’s a bridge where the mist used to be.','Beyond Redrock Pass I can hear another bell. Let’s get our city ready before we go.'],
    ['The eastern lights','See those lanterns across the eastern ridge? Someone has kept them burning all this time.','A thread of silver runs from the last lantern into Fanghollow Cave. I’ll mark it on our map.'],
    ['A frostbound echo','I thought that was rain on the cave roof. Listen. It’s ice cracking above us.','Moonfrost Sanctum is open. Pack something warm for me, will you?'],
    ['Embers in the snow','A warm wind just blew straight through the sanctuary. There’s ash on my scarf!','We can see the rim of Ashen Caldera from here. Stay close, Player.'],
    ['The highest gate','That crest above the clouds… I’ve seen it on the gates of our city.','The last flight of stairs leads to Skyward Citadel. I wonder who built both gates.'],
    ['Above the clouds','Sixty floors. I ran out of space on my map three landings ago.','The bell is quiet, Player. Let’s fly home and show everyone how far we came.']
  ]
  // F66 only. Heroes without a personal memory use the shared line.
  const echoes={
    'original-alden':'That ring! My apprentices are back at the anvil.',
    'original-lyra':'Leaves brushing the orchard gate. Must be windy in Nehra.',
    'original-kael':'The Gale Bridge creaks like that when the children run across.',
    'original-selene':'Snow slipping through the observatory roof. Still haven’t fixed it, I see.',
    'original-aria':'The morning ferry song! Someone’s singing my verse.',
    'original-ren':'Coins on a wooden counter. I hope I paid that one back.',
    'elian':'Glass singing in the sun. The observatory prisms!',
    'arthur':'The dawn watch crossing the east bridge. I used to lead them.',
    'savyra':'Wings under the east bridge. The couriers are flying again.',
    'alsar':'Footsteps on the western stair. The stones held.',
    'drazek':'Rocco! You’d better be tearing up someone else’s map!',
    'renji':'Swallows over the castle tiles. Still faster than me.',
    'nerissa':'The fishermen are humming my song. They found their way home.',
    'gideon':'Children tapping spoons on pots. They remember my signal.',
    'pippa':'A cork popping, then fireworks! Someone found my recipe!',
    'cassian':'A bell, then thunder. I remember that night at the cathedral.',
    'guanyu':'My sworn brothers calling across the bridge. I hear you, brothers.',
    'khunphaen':'The shrine bell. For once, the voice in my blade is quiet.',
    'kimyushin':'Three points of light on the ridge. My scouts are coming home.'
  }
  // Numbers select a party member. Strings select Lumi’s expression.
  const celestia=[
    {title:'The Seventh Gate',floor:61,art:'gates',lines:[
      [0,'Lumi, hold still. There’s a feather caught in your scarf.'],
      ['surprised','A white one with a black tip. Oh! It’s writing on my map!'],
      [1,'That line starts at Skyward Citadel. I know the gate at the other end.'],
      ['map','It has our city’s crest! Player, who put a second gate up here?']
    ]},
    {title:'A Feather in Flight',floor:62,art:'gates',lines:[
      ['think','Vela’s bow is broken. Why is the string still humming?'],
      [0,'Pluck it. Gently. Now listen to the other bow.'],
      ['surprised','It answered! There’s a gold feather tied to each string.'],
      [1,'Even if one fell, the other could still find her in the dark.']
    ]},
    {title:'Two Bells',floor:63,art:'gates',lines:[
      [0,'Two bells, and two names just appeared on the steps. Dunfell. Skeld.'],
      ['surprised','I heard those bells the day the Spire called Dain and Fenna!'],
      [1,'Here’s my name, too. They even got the spelling right.'],
      ['book','One name, one home, one bell. The angels kept a record of every summons.']
    ]},
    {title:'The Last Prayer',floor:64,art:'gates',lines:[
      ['worried','Iria called us intruders. Why did she reach for my hand?'],
      [0,'Look at your palm. She healed that cut.'],
      ['sad','Just for a moment, the black crystal slipped off her halo. She smiled at me.'],
      [1,'Then let’s find out how to lift this eclipse. I’d like to thank her.']
    ]},
    {title:'The Promise',floor:65,art:'cathedral',lines:[
      ['book','Ever since Dain and Fenna came here, I’ve been looking for a way to send them home.'],
      [0,'Look where Rovanis planted his sword. Can you read the glass now?'],
      ['surprised','“When the hundredth floor falls, all those summoned by the Spire shall return home.”'],
      [1,'All of us… Lumi, read that part again.'],
      ['happy','“All those summoned.” Player, we have our answer.']
    ]},
    {title:'An Echo of Home',floor:66,art:'cathedral',lines:[
      ['curious','Orris fell silent, but the glass is still singing. Put your ear to it.'],
      [0,'I’d know that sound anywhere. That’s home.'],
      ['excited','You heard that through the glass? Let me try!'],
      [1,'Well, Lumi? What do you hear?'],
      ['confused','Just… my own voice.']
    ]},
    {title:'Under Their Wings',floor:67,art:'cathedral',lines:[
      [0,'Garron and the other guard wore the marble down here. See the two hollows?'],
      ['think','They took turns standing here. What were they guarding all this time?'],
      [1,'A little bench under their wings. There’s a message scratched into the seat.'],
      ['book','“Wait here if you’re lost. We’ll come find you.”']
    ]},
    {title:'The Way Back',floor:68,art:'cathedral',lines:[
      ['surprised','Lyss shot three arrows into the wall. How did she miss us by that much?'],
      [0,'She hit the same little crest three times. Give me a hand with this stone.'],
      ['excited','A hidden stair! And a gold feather on every step!'],
      [1,'I think we’ve just been found, Lumi.']
    ]},
    {title:'The Unfinished List',floor:69,art:'cathedral',lines:[
      [0,'Edda left the book open. There’s a shard of crystal stuck to the last line.'],
      ['surprised','Let me brush it off… Lumi. That’s my name!'],
      [1,'Your name is here, but the space beside it is empty.'],
      ['worried','If I don’t know where home is… does the promise still count for me?'],
      [0,'“All those summoned.” You read it to us twice.']
    ]},
    {title:'The Sound of Home',floor:70,art:'dawn',lines:[
      ['excited','The eclipse is over! Azrael’s folded his wings. Look at all the names behind the throne!'],
      [0,'Dunfell and Skeld are glowing. Listen… an axe biting into oak. Wind on a bridge.'],
      ['happy','Dain’s tree! And Fenna’s bridge! Oh… someone’s calling my name, too.'],
      [1,'Lumi? Where’s the voice coming from?'],
      ['smile','There it is again. It’s your voice. I’d know it anywhere.'],
      [0,'Save a spot for yourself on that map, Lumi.'],
      ['map','Right next to you. There, Floor 100. Thirty more floors, Player.']
    ]}
  ]
  const titles=['The Spire calls','First steps',...chaptersText.map(c=>c[0]),...celestia.map(c=>c.title)]
  const sceneIndex=floor=>8+floor-61
  function speakers(floor,team){
    const ids=[...new Set(team)].filter(key=>Object.hasOwn(definitions,key))
    if(ids.length<2)return ids
    const start=(floor-61)%ids.length
    const order=ids.slice(start).concat(ids.slice(0,start))
    if(floor===66){
      const lead=order.findIndex(key=>definitions[key].originStar>=3)
      if(lead>0)order.unshift(...order.splice(lead,1))
    }
    return order.slice(0,2)
  }
  let companions=[]
  function script(id,choice){
    if(id===0)return [
      ['Dain',1,'I was halfway through an oak in Dunfell. Where’s the rest of the tree?'],
      ['Fenna',1,'Quiet. Look beneath the bridge. Those are clouds.'],
      ['Dain',2,'Then what’s holding us up?!'],
      ['Lumi','surprised','Two bells at once! The Skybound Spire chose both of you. Welcome to the Floating City.'],
      ['Fenna',3,'I was on watch in Skeld. Why bring us here?'],
      ['Lumi','think','The Tower keeps its reasons to itself. But there’s someone who can help us climb it.'],
      ['Lumi','map','Player, can you hear me?'],
      ['Player',0,answers[choice][0]],
      ['Lumi','book',answers[choice][1]],
      ['Dain',3,'Hold on. Who are you talking to?'],
      ['Lumi','smile','Our Player! I’ll relay their instructions. You’ll know where to strike, even in the thick of battle.'],
      ['Fenna',2,'A voice from beyond the clouds…'],
      ['Fenna',5,'Movement in the trees. Dain, take the front. I’ll cover you.'],
      ['Dain',5,'All right, Player. Lead the way!']
    ]
    if(id===1)return [
      ['Dain',4,'Ha! That last one went down faster than a pine.'],
      ['Fenna',4,'I felt the signal, Lumi. Tell our Player I’ll watch the trail from here.'],
      ['Lumi','happy','They heard you! Player, let’s collect your first quest reward.']
    ]
    if(id>=8){
      const {floor,lines}=celestia[id-8]
      return lines.map(([role,line],i)=>{
        if(floor===65&&choice===2&&i===0)line='You asked me if we could get them home. I had no answer then.'
        if(typeof role==='string')return ['Lumi',role,line]
        const hero=companions[role]??companions[0]
        if(floor===66&&role===0&&hero.originStar>=3)line=echoes[hero.id]??line
        return [hero.name,null,line]
      })
    }
    const [,first,second]=chaptersText[id-2]
    const unlocks=[
      'Daily tier 2 is ready. Upgrade Town Hall to level 2 before opening West Gardens.',
      'Daily tier 3 is ready. With Town Hall level 2 you can open East Heights and build the Hero Lodge.',
      'Daily tier 4 is ready. Upgrade Town Hall to level 3 for the Market in the west and the Airship Dock in the east.',
      'Daily tier 5 is ready. Check the Treasury and your Daily and Weekly quests. They now pay more Diamonds.',
      'Daily tier 6 is ready. Our Treasury runs and repeatable quests pay even more Diamonds now.',
      'We can upgrade Town Hall to level 4. The Treasury and repeatable quests are at their highest rewards.'
    ]
    return [['Lumi','curious',first],['Lumi',id===7?'happy':'map',second],['Lumi','book',unlocks[id-2]]]
  }
  const box=document.createElement('dialog')
  box.id='skyStory'
  box.setAttribute('aria-label','Story')
  let id,pos,choice,auto,history,typing,timer,callback,checkpoint,instant
  const control=(text,key)=>'<button data-vn="'+key+'">'+text+'</button>'
  function stop(){clearTimeout(timer);clearInterval(typing);typing=null}
  function finish(){
    stop();box.close();box.remove();box.replaceChildren()
    companions=[]
    const done=callback
    callback=null
    done?.()
  }
  function partyCast(speaker,face){
    const actor=(name,art)=>'<div class="storyMember'+(speaker===name?' lit':'')+'">'+art+
      '<b translate="no">'+name+'</b></div>'
    // Battle idle is the first cell of the second row of motion.webp.
    const sprite=h=>actor(h.name,'<div class="storyChibi" style="background-image:url('+h.assetReferences.battle.motion+')"></div>')
    const lumi=actor('Lumi','<img alt="" src="assets/lumi/'+(face??'curious')+'.webp">')
    return '<section class="cast storyParty">'+sprite(companions[0])+lumi+(companions[1]?sprite(companions[1]):'')+'</section>'
  }
  function draw(){
    stop()
    const rows=script(id,choice),[speaker,face,line]=rows[pos]
    const text=window.SpireLocale?.text(line)??line
    const choose=!id&&pos===6
    const cast=id<2
    const hero=(name,k)=>'<img class="actor '+name+(speaker===name?' lit':'')+'" alt="'+name+'" src="assets/story/'+name.toLowerCase()+(speaker===name?face:k)+'.webp">'
    const scene=id>=8?'assets/celestia-'+celestia[id-8].art+'.webp':id<2?'assets/spire.webp':chapters[id-2].art
    box.style.setProperty('--scene','url("'+scene+'")')
    box.innerHTML='<header><b>✦ '+titles[id]+'</b><div>'+control(history?'Return':'History','history')+
      control(auto?'Auto ✓':'Auto','auto')+control('Skip »','skip')+(checkpoint?control('Skip all tutorials','off'):'')+'</div></header>'+
      (companions.length?partyCast(speaker,face):'<section class="cast">'+(cast?hero('Dain',0)+hero('Fenna',0):'')+
      (id||pos>=3?'<img class="actor spirit '+(cast?'':'solo ')+(speaker==='Lumi'?' lit':'')+'" alt="Lumi" src="assets/lumi/'+(speaker==='Lumi'?face:'curious')+'.webp">':'')+'</section>')+
      '<section class="speech"><b>✦ '+speaker+'</b><button class="words" data-vn="advance"></button>'+
      '<div class="storyActions">'+(choose?answers.map(([q],i)=>control(q,i)).join(''):control(pos===rows.length-1?'Finish ›':'Next ›','advance'))+'</div></section>'+
      (history?'<section class="storyHistory">'+rows.slice(0,pos+1).map(([who,,line])=>'<p><b>'+who+'</b> '+line+'</p>').join('')+'</section>':'')
    const words=box.querySelector('.words')
    words.setAttribute('aria-label',text)
    let i=0
    function reveal(){
      clearInterval(typing);typing=null;words.textContent=text
      if(auto&&!choose&&!history)timer=setTimeout(advance,Math.max(2000,text.length*43))
    }
    instant=reveal
    if(history||reducedMotion.matches||choose)reveal()
    else typing=setInterval(()=>{words.textContent=text.slice(0,++i);if(i>=text.length)reveal()},22)
    if(history){const log=box.querySelector('.storyHistory');log.scrollTop=log.scrollHeight}
    box.querySelector(history?'[data-vn="history"]':'.storyActions button').focus({preventScroll:true})
  }
  function advance(){
    if(typing)return instant()
    if(history||(!id&&pos===6))return
    if(pos+1>=script(id,choice).length)return finish()
    pos++;checkpoint?.(pos,choice);draw()
  }
  box.addEventListener('cancel',e=>{e.preventDefault();if(history){history=false;draw()}else finish()})
  box.addEventListener('click',e=>{
    const key=e.target.closest('[data-vn]')?.dataset.vn
    if(key==='off'){callback=null;finish();tutorial.disable();return}
    if(key==='skip')return finish()
    if(key==='auto'){auto=!auto;draw();if(typing)instant();return}
    if(key==='history'){history=!history;draw();if(typing)instant();return}
    if(history)return
    if(key==='advance')return advance()
    if(chooseReply(key)){choice=Number(key);pos++;checkpoint?.(pos,choice);draw()}
  })
  function chooseReply(key){return !id&&pos===6&&['0','1','2'].includes(key)}
  function play(index,done,record,start=0,reply=0){
    id=index;pos=start;choice=reply;auto=false;history=false;callback=done;checkpoint=record
    if(index>=8){
      const {floor}=celestia[index-8]
      // Old memories predate saved casts. Use the current formation for those.
      const ids=p.tutorial.celestiaCast?.[floor]??speakers(floor,party(p).map(key=>p.heroes[key]?.heroDefinitionId))
      companions=ids.map(key=>definitions[key]).filter(Boolean)
      if(!companions.length)return finish()
    }
    document.body.append(box);draw();box.showModal()
  }
  return {play,titles,celestia,sceneIndex,speakers,cancel(){callback=null;finish()},get open(){return box.open}}
})()
