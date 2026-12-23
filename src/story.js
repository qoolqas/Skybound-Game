'use strict'
// Only the opening lesson has a cast. Chapter memories belong to Lumi and the Player.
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
  const titles=['The Spire calls','First steps',...chaptersText.map(c=>c[0])]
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
    const done=callback
    callback=null
    done?.()
  }
  function draw(){
    stop()
    const rows=script(id,choice),[speaker,face,line]=rows[pos]
    const text=window.SpireLocale?.text(line)??line
    const choose=!id&&pos===6
    const cast=id<2
    const hero=(name,k)=>'<img class="actor '+name+(speaker===name?' lit':'')+'" alt="'+name+'" src="assets/story/'+name.toLowerCase()+(speaker===name?face:k)+'.webp">'
    const scene=id<2?'assets/spire.webp':chapters[id-2].art
    box.style.setProperty('--scene','url("'+scene+'")')
    box.innerHTML='<header><b>✦ '+titles[id]+'</b><div>'+control(history?'Return':'History','history')+
      control(auto?'Auto ✓':'Auto','auto')+control('Skip »','skip')+(checkpoint?control('Skip all tutorials','off'):'')+'</div></header>'+
      '<section class="cast">'+(cast?hero('Dain',0)+hero('Fenna',0):'')+
      (id||pos>=3?'<img class="actor spirit '+(cast?'':'solo ')+(speaker==='Lumi'?' lit':'')+'" alt="Lumi" src="assets/lumi/'+(speaker==='Lumi'?face:'curious')+'.webp">':'')+'</section>'+
      '<section class="speech"><b>✦ '+speaker+'</b><button class="words" data-vn="advance" aria-label="'+text+'"></button>'+
      '<div class="storyActions">'+(choose?answers.map(([q],i)=>control(q,i)).join(''):control(pos===rows.length-1?'Finish ›':'Next ›','advance'))+'</div></section>'+
      (history?'<section class="storyHistory">'+rows.slice(0,pos+1).map(([who,,line])=>'<p><b>'+who+'</b> '+line+'</p>').join('')+'</section>':'')
    const words=box.querySelector('.words')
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
    if(key==='auto'){auto=!auto;draw();instant();return}
    if(key==='history'){history=!history;draw();instant();return}
    if(history)return
    if(key==='advance')return advance()
    if(chooseReply(key)){choice=Number(key);pos++;checkpoint?.(pos,choice);draw()}
  })
  function chooseReply(key){return !id&&pos===6&&['0','1','2'].includes(key)}
  function play(index,done,record,start=0,reply=0){
    id=index;pos=start;choice=reply;auto=false;history=false;callback=done;checkpoint=record
    document.body.append(box);draw();box.showModal()
  }
  return {play,titles,cancel(){callback=null;finish()},get open(){return box.open}}
})()
