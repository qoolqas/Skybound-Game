'use strict'
// One Web Audio context, shared instruments and separate music/effects buses.
function createInstruments(ac){
  const curves={
    pad:[1,.36,.22,.09,.06,.02],strings:[1,.6,.42,.33,.24,.18,.1,.08,.06,.04,.03],
    siren:[.85,1,.37,.09,.055,.12,.08,.023,.009],
    flute:[1,.17,.08,.026,.009],horn:[.68,1,.84,.48,.28,.13,.08,.03],
    harp:[1,.54,.32,.18,.07,.035],bass:[1,.43,.21,.08],bell:[1,.2,.04,.12]
  }
  const waves={}
  for(const [type,partials] of Object.entries(curves)){
    waves[type]=ac.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0,...partials]))
  }
  const noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*1.5),ac.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  return function band(bus){
    function envelope(node,t,duration,level,pan,attack,sustain){
      const amp=ac.createGain(),g=amp.gain
      g.setValueAtTime(0,t)
      g.linearRampToValueAtTime(level,t+attack)
      if(sustain)g.linearRampToValueAtTime(level*.8,t+duration*.79)
      g.exponentialRampToValueAtTime(.00001,t+duration)
      node.connect(amp)
      if(pan&&ac.createStereoPanner){
        const side=ac.createStereoPanner()
        side.pan.value=pan
        amp.connect(side).connect(bus)
      }else amp.connect(bus)
    }
    function pitch(type,hz,end,t,len,level,pan=0,attack=.004,sustain=false){
      const osc=ac.createOscillator()
      if(waves[type])osc.setPeriodicWave(waves[type])
      else osc.type=type
      osc.frequency.setValueAtTime(hz,t)
      if(end!==hz)osc.frequency.exponentialRampToValueAtTime(end,t+len)
      if(['flute','horn','strings','siren'].includes(type)&&len>.32){
        const vibrato=ac.createOscillator(),depth=ac.createGain()
        vibrato.frequency.value=5.2
        depth.gain.setValueAtTime(0,t)
        depth.gain.linearRampToValueAtTime(11,t+.27)
        vibrato.connect(depth).connect(osc.detune)
        vibrato.start(t);vibrato.stop(t+len)
      }
      envelope(osc,t,len,level,pan,Math.min(len*.29,attack),sustain)
      osc.start(t);osc.stop(t+len)
    }
    function air(t,hz,end,len,level,pan=0,attack=.004,q=.8){
      const src=ac.createBufferSource(),filter=ac.createBiquadFilter()
      src.buffer=noise
      filter.type='bandpass';filter.Q.value=q
      filter.frequency.setValueAtTime(hz,t)
      filter.frequency.exponentialRampToValueAtTime(end,t+len)
      src.connect(filter)
      envelope(filter,t,len,level,pan,attack,false)
      src.start(t,Math.random()*.24);src.stop(t+len)
    }
    function note(type,key,t,len,level,pan=0){
      const hz=440*2**((key-69)/12)
      const pluck=type==='harp'||type==='bell'
      const attack={pad:.32,flute:.084,strings:.043,horn:.06,bass:.022}[type]||.005
      const tail=type==='pad'?.61:pluck?1:.12
      pitch(type,hz,hz,t,len+tail,level,pan,attack,!pluck)
      if(type==='bell')pitch('sine',hz*2.73,hz*2.73,t,len+.3,level*.2,pan)
      if(type==='flute')air(t,1350,2400,.18,level*.24,pan)
      if(type==='pad'||type==='strings')pitch(type,hz*1.005,hz*1.004,t,len+tail,level*.54,-pan,attack,true)
    }
    function drum(t,key,level){
      pitch('sine',key*2.8,key,t,.072,level)
      pitch('bass',key*1.08,key*.8,t,.55,level*.94,0,.021)
      air(t,750,110,.22,level*.48)
    }
    function snare(t,level){
      air(t,3850,1270,.31,level)
      pitch('triangle',240,145,t,.18,level)
    }
    return {note,air,pitch,drum,snare,
      tick:(t,level)=>air(t,8700,6300,.13,level,.32),
      cymbal:(t,level)=>air(t,8800,4100,1.2,level,-.38,.018)}
  }
}
function createMixer(ac){
  const output=ac.createDynamicsCompressor()
  output.threshold.value=-14;output.ratio.value=4
  output.connect(ac.destination)
  // Short, diffuse stereo hall for both the instruments and battle sounds.
  const hall=ac.createConvolver()
  const impulse=ac.createBuffer(2,Math.round(ac.sampleRate*1.45),ac.sampleRate)
  for(let side=0;side<2;side++){
    const samples=impulse.getChannelData(side)
    for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*(1-i/samples.length)**3
  }
  hall.buffer=impulse;hall.connect(output)
  function channel(wet){
    const bus=ac.createGain(),send=ac.createGain()
    bus.connect(output);send.gain.value=wet;bus.connect(send).connect(hall)
    return bus
  }
  const music=channel(.42),effects=channel(.2),band=createInstruments(ac)
  return {music,effects,band,fx:band(effects)}
}

const soundscape=(()=>{
  let ac,mixer,track,scene='home',quiet=false,timer
  let player,cityNext=false,cityUnavailable=false
  const fadeSeconds=1.2
  let cityLevel=0,lastTick=0
  function pauseCity(){
    player.pause()
    player.volume=cityLevel=0
    if(!cityNext&&!cityUnavailable)player.currentTime=0
  }
  function finishCity(){
    cityNext=false
    pauseCity()
    if(track?.city){track=null;sync()}
  }
  function cityError(){
    cityUnavailable=true
    finishCity()
  }
  function playCity(){
    if(document.hidden||!track?.city)return
    player.play().catch(error=>{
      if(error.name==='NotAllowedError')document.addEventListener('click',playCity,{once:true})
      else if(error.name!=='AbortError'&&track?.city)cityError()
    })
  }
  function startCity(){
    if(!player){
      player=new Audio('assets/music/Skygarden.mp3')
      player.onended=finishCity
      player.onerror=cityError
    }
    track={scene:'home',city:true}
    mix()
    playCity()
  }
  const volume=(key,on)=>on?p[key]/100:0
  const musicLevel=()=>volume('musicVolume',p.music)*(quiet?.24:1)
  function mix(){
    if(!ac)return
    const {music,effects}=mixer
    if(player)player.volume=cityLevel*musicLevel()
    music.gain.setTargetAtTime(musicLevel(),ac.currentTime,.05)
    effects.gain.setTargetAtTime(volume('soundVolume',p.sound),ac.currentTime,.018)
  }
  // Keep the MP3 on its native player so local file playback also works.
  function tick(){
    if(ac.state!=='running'||document.hidden)return
    const delta=(ac.currentTime-lastTick)/fadeSeconds
    lastTick=ac.currentTime
    if(track?.city&&player.duration-player.currentTime<=fadeSeconds){
      cityNext=false
      track=null
      sync()
    }
    if(track?.city||cityLevel>0){
      cityLevel=track?.city?Math.min(1,cityLevel+delta):Math.max(0,cityLevel-delta)
      player.volume=cityLevel*musicLevel()
      if(!track?.city&&!cityLevel)pauseCity()
    }
    schedule()
  }
  function schedule(){
    if(!track||track.city||ac.state!=='running')return
    const step=30/track.score.bpm
    if(track.next<ac.currentTime-.1)track.next=ac.currentTime+.02
    while(track.next<ac.currentTime+.23){
      // Let both variations of Above the Clouds finish before switching.
      if(track.scene==='home'&&track.step===128&&window.Audio&&!cityUnavailable){
        if(ac.currentTime<track.next||document.hidden)return
        cityNext=true
        stopScore()
        startCity()
        return
      }
      scoreStep(track.score,track.step++,track.next,track.band)
      track.next+=step
    }
  }
  function stopScore(){
    const old=track.bus,now=ac.currentTime
    const level=Math.min(1,(now-track.started)/fadeSeconds)
    old.gain.cancelScheduledValues(now)
    old.gain.setValueAtTime(level,now)
    old.gain.linearRampToValueAtTime(0,now+fadeSeconds)
    setTimeout(()=>old.disconnect(),fadeSeconds*1000+50)
    track=null
  }
  function sync(){
    if(!ac)return
    mix()
    const next=p.music&&p.musicVolume>0?scene:null
    if((track?.scene??null)===next)return
    if(track?.city){
      if(!cityLevel||!next)pauseCity()
      track=null
    }else if(track)stopScore()
    if(!next){
      if(cityLevel)pauseCity()
      clearInterval(timer)
      timer=null
      return
    }
    if(timer==null){
      lastTick=ac.currentTime
      timer=setInterval(tick,30)
    }
    if(next==='home'&&cityNext)return startCity()
    const bus=ac.createGain(),started=ac.currentTime
    bus.gain.setValueAtTime(0,started)
    bus.gain.linearRampToValueAtTime(1,started+fadeSeconds)
    bus.connect(mixer.music)
    track={scene:next,score:scoreFor(next),step:0,next:started+.03,band:mixer.band(bus),bus,started}
    schedule()
  }
  function unlock(){
    if(!window.AudioContext||document.hidden||ac?.state==='running')return
    if(!ac){
      ac=new AudioContext()
      mixer=createMixer(ac)
      sync()
    }
    if(ac.state==='suspended')ac.resume().then(schedule)
  }
  function select(name,paused=false){
    scene=name;quiet=paused;sync()
  }
  function cue(kind,e){
    if(!ac||!p.sound||!p.soundVolume||document.hidden)return
    playCue(mixer.fx,ac.currentTime,kind,e)
  }
  document.addEventListener('visibilitychange',()=>{
    if(!ac)return
    if(document.hidden){
      if(track?.city)player.pause()
      else if(cityLevel)pauseCity()
      ac.suspend()
    }else{
      unlock()
      playCity()
    }
  })
  for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlock,true)
  return {select,cue,sync,get scene(){return scene},get playing(){return track?.scene},get state(){return ac?.state}}
})()

function playCue(fx,t,kind,e){
  const {air,pitch,drum,note}=fx
  const pan=e?clamp((e.x-600)/1000,-.58,.58):0
  const ring=(hz,gain=.07,delay=0,duration=.46)=>pitch('sine',hz,hz*.997,t+delay,duration,gain,pan)
  const chime=(keys,step=.08)=>keys.forEach((key,i)=>note('bell',key,t+i*step,.32,.096,pan))
  switch(kind){
    case 'tap':
      air(t,2200,820,.054,.09);ring(680,.047,0,.087);ring(1020,.025,.012,.092)
      break
    case 'deploy':
      pitch('sine',310,105,t,.105,.14)
      ring(587.33,.093,.018,.18)
      ring(880,.085,.09,.31)
      ring(1760,.026,.095,.19)
      break
    case 'forge':
      drum(t,97,.23);air(t,5100,1100,.27,.22);ring(794,.105);ring(1856,.05,.03,.69)
      break
    case 'upgrade':chime([67,71,74,79]);break
    case 'summon':
      air(t,400,5800,.98,.18,0,.25);chime([57,64,69,72,76,81,84],.097);break
    case 'win':case 'loss':{
      const keys=kind==='win'?[62,66,69,74,78]:[64,60,57,52]
      keys.forEach((key,i)=>note('horn',key,t+i*.14,i===keys.length-1?.72:.2,.12))
      drum(t,74,.22)
      if(kind==='win')chime([74,81,86],.28)
      break
    }
    case 'launch':
      air(t,240,5400,1.18,.29,0,.34)
      for(const hz of [130,195,260])pitch('pad',hz,hz*3,t,1.15,.094,0,.2)
      break
    case 'ascendStar':
      air(t,270,6900,.81,.19,0,.42)
      for(const side of [-1,1])pitch('pad',146,587,t,.78,.09,side*.65,.28)
      break
    case 'starLit':
      note('bell',74+e.index*5,t,.42,.085)
      break
    case 'eliteReward':
      chime([74,81,86,90,93],.066)
      note('harp',62,t,.85,.14)
      break
    case 'arrival':
      if(e.star>=4){
        drum(t,48,.34);fx.cymbal(t,.21)
        for(const key of [38,50,57,66,73])note('strings',key,t,1.9,.07)
        for(const [i,key] of [62,69,74,78].entries())note('horn',key,t+i*.16,i===3?1.1:.22,.105)
        break
      }
      drum(t,54,.27);fx.cymbal(t,.15)
      for(const key of [50,57,62,66])note('strings',key,t,1.12,.069)
      if(e.star!==3)chime([62,69,74,78,81,86,90].slice(0,3+e.star),.113)
      break
    case 'parry':
      air(t,5100,2400,.27,.21,pan)
      ring(880,.083);ring(1467,.07,.004);ring(2612,.034,.008,.72);break
    case 'heal':chime([76,83],.09);break
    case 'evade':air(t,1850,370,.22,.12,pan,.043);break
    case 'pulseWarning':
      for(const delay of [0,.32]){
        drum(t+delay,78,.19)
        note('horn',43,t+delay,.28,.09)
      }
      break
    case 'pulse':
      drum(t,45,e.charged?.38:.29)
      air(t,e.unit.id===10?6800:920,130,.84,.24,0,.04)
      if(e.unit.id===10)ring(1600,.047,.03,.78)
      break
    case 'intercept':
      if(e.unit.boss){
        drum(t,51,.32);air(t,e.unit.id===10?6200:580,180,1.1,.34,0,.095)
        if(e.unit.id===10)chime([88,83,80,76])
      }else drum(t,120,.14)
      break
    case 'hit':{
      if(e.collapse){
        pitch('triangle',450,50,t,.28,.17,pan)
        ring(1380,.042,0,.29)
        break
      }
      if(e.thrust){
        const power=e.thrust/8
        air(t,3900+e.thrust*230,720,.105,.11+.07*power,pan)
        ring(1050+e.thrust*105,.028+.022*power,0,.14)
        if(e.thrust===8)air(t+.04,450,5600,.32,.12,pan,.06)
        break
      }
      if(e.rapidHit){
        air(t,3900+e.rapidHit*230,720,.105,.14,pan)
        ring(1050+e.rapidHit*105,.035,0,.14)
        break
      }
      if(e.finishingThrust){
        air(t,5100,240,.4,.22,pan)
        drum(t,58,.18)
        pitch('triangle',280,46,t,.22,.14,pan)
        for(const [i,hz] of [3520,2794,4186,2349].entries())ring(hz,.024,.017*i,.21)
        for(const [i,hz] of [1175,1480,1760].entries())ring(hz,.045,i*.042,.46)
        break
      }
      const heavy=e.ult||e.heavy,magic=e.source.role==='Mage'
      const strength=heavy?.26:e.critical?.18:.13
      air(t,magic?2900:1650,180,heavy?.38:.18,strength*1.5,pan)
      pitch('triangle',heavy?154:210,47,t,heavy?.27:.14,strength,pan)
      if(e.critical||e.counter)ring(1175,.044,0,.26)
      if(heavy)drum(t,57,.2)
      break
    }
    case 'skill':case 'ultimate':{
      const {role,originStar:tier}=e.unit,ult=kind==='ultimate'
      if(e.unit.element==='Water'){
        if(ult){
          // A wordless rising phrase resolves as the crest crosses the arena.
          for(const [delay,hz,len] of [[0,392,.59],[.44,494,.57],[.87,587,.76],[1.46,523,1.09]]){
            pitch('siren',hz*.992,hz,t+delay,len,.098,pan,.11,true)
            pitch('pad',hz/2,hz/2,t+delay,len,.055,pan,.16,true)
          }
          air(t+1.24,360,2450,1.45,.26,0,.42,.65)
        }else chime([74,78,81])
        break
      }
      if(e.unit.element==='Gravity'){
        if(ult){
          pitch('pad',66,248,t,1,.17,pan)
          air(t,280,3600,.9,.23,pan,.13)
          ring(523,.064,.14,.68)
        }else{
          air(t,3200,180,.36,.24,pan)
          pitch('strings',330,55,t,.36,.12,pan)
        }
        break
      }
      if(ult){
        drum(t,74,.21)
        air(t,190,2800,.5,.16,pan,.14)
        if(tier===4)chime([62,69,74,78,81,86],.062)
        else if(tier===3)chime([57,64,69,76],.057)
      }
      switch(role){
        case 'Warrior':
          air(t,3600,240,.36,.27,pan,.065)
          pitch('strings',350,72,t+.042,.26,.091,pan)
          break
        case 'Assassin':
          for(const sign of [-1,1])air(t+(sign+1)*.044,5700,900,.22,.22,sign*.49,.031)
          ring(1570,.036,.085,.25)
          break
        case 'Archer':
          pitch('harp',460,130,t,.18,.135,pan)
          air(t+.054,1280,5600,.33,.185,pan,.035,2)
          break
        case 'Tank':
          drum(t,92,.24);ring(430,.09);ring(1077,.044,.012,.65)
          break
        case 'Mage':
          air(t,238,5100,.68,.15,pan,.13)
          for(const hz of [195,292,390])pitch('sine',hz,hz*3,t,.5,.059,pan,.089)
          break
        case 'Support':
          chime([72,76,79,84],.069);note('pad',64,t,.59,.11,pan);break
      }
      if(tier>=2)air(t+.115,2100,510,.39,.083,-pan,.026)
      if(tier>=3)ring(1320,.042,.17,.58)
      break
    }
  }
}
// Coalesce simultaneous AoE hits and party heals while retaining distinct attacks.
const lastCue=new Map()
function playEffect(e){
  if(!p.sound)return
  if(e.kind==='hit'||e.kind==='heal'||e.kind==='parry'){
    const key=e.kind+(e.ult?'Ultimate':''),now=performance.now()
    if(now-(lastCue.get(key)??-Infinity)<(e.kind==='heal'?145:45))return
    lastCue.set(key,now)
  }
  soundscape.cue(e.kind,e)
}
function audioControls(){
  const row=(key,label)=>`<div class="audioControl">
    <label for="${key}Volume">${label}</label>
    <input type="range" id="${key}Volume" min="0" max="100" value="${p[key+'Volume']}" data-volume="${key}">
    <output for="${key}Volume">${p[key+'Volume']}%</output>
    ${btn(p[key]?'On':'Off',key,'sub '+(p[key]?'active':''))}</div>`
  return `<section class="mixer">${heading('Audio',scoreFor(soundscape.scene).name)}
    ${row('music','Music')}${row('sound','Effects')}</section>`
}
document.addEventListener('input',e=>{
  const key=e.target.dataset.volume
  if(!key)return
  p[key+'Volume']=e.target.valueAsNumber
  e.target.nextElementSibling.textContent=p[key+'Volume']+'%'
  soundscape.sync()
})
document.addEventListener('change',e=>{
  if(e.target.dataset.volume)save()
})
