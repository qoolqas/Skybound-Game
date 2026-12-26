const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const source=fs.readFileSync(require.resolve('../src/audio.js'),'utf8')
const events={},steps=[],p={music:true,musicVolume:54}
let tick,player
const ramps=[]
const ac={
  currentTime:0,state:'running',
  createGain:()=>({gain:{setTargetAtTime(){},cancelScheduledValues(){},setValueAtTime(){},
    linearRampToValueAtTime(value,time){ramps.push([value,time])}},connect(){},disconnect(){}}),
  suspend(){this.state='suspended'},
  async resume(){this.state='running'}
}
class Audio{
  constructor(src){this.src=src;player=this}
  async play(){this.paused=false}
  pause(){this.paused=true}
}
const document={addEventListener(name,fn){events[name]=fn}}
const sound=vm.runInNewContext(source.slice(source.indexOf('const soundscape='),source.indexOf('function playCue'))+'\nsoundscape',{
  p,document,Audio,window:{Audio,AudioContext:true},AudioContext:function(){return ac},
  setTimeout(){},setInterval(fn){tick=fn;return 1},clearInterval(){tick=null},
  createMixer:()=>({music:ac.createGain(),effects:ac.createGain(),band(){}}),
  scoreFor:name=>({name,bpm:78}),scoreStep:(score,i)=>steps.push([score.name,i])
})
events.click()
function advance(seconds){
  const end=ac.currentTime+seconds
  while(ac.currentTime<end){ac.currentTime+=.065;tick?.()}
}
advance(49)
assert.equal(steps.length,128)
assert.equal(player,undefined)
advance(.5)
assert.equal(player.src,'assets/music/Skygarden.mp3')
assert.ok(fs.statSync(require.resolve('../'+player.src)).size>0)
assert.ok(player.volume>0&&player.volume<.54)
advance(1.3)
assert.equal(player.volume,.54)
document.hidden=true
events.visibilitychange()
assert.equal(player.paused,true)
document.hidden=false
events.visibilitychange()
assert.equal(player.paused,false)
sound.select('sky')
assert.equal(player.paused,false)
advance(.5)
assert.ok(player.volume>0&&player.volume<.54)
const partial=player.volume
sound.select('home')
advance(.3)
assert.ok(player.volume>partial)
sound.select('sky')
assert.deepEqual(steps.at(-1),['sky',0])
advance(1.3)
assert.equal(player.paused,true)
assert.equal(player.volume,0)
sound.select('ember')
assert.deepEqual(ramps.slice(-2),[[0,ac.currentTime+1.2],[1,ac.currentTime+1.2]])
sound.select('home')
assert.equal(player.paused,false)
p.music=false
sound.sync()
assert.equal(player.paused,true)
p.music=true
sound.sync()
assert.equal(player.paused,false)
advance(1.3)
player.duration=60
player.currentTime=59
advance(.1)
assert.deepEqual(steps.at(-1),['home',0])
assert.ok(player.volume>0&&player.volume<.54)
player.onended()
assert.equal(player.currentTime,0)
advance(50)
assert.equal(player.paused,false)
player.onerror()
advance(51)
assert.equal(sound.playing,'home')
assert.ok(steps.at(-1)[1]>128)
console.log('City playlist, pause, battle, mute and fallback passed')
