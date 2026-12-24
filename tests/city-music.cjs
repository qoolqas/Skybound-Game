const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const source=fs.readFileSync(require.resolve('../src/audio.js'),'utf8')
const events={},steps=[],p={music:true,musicVolume:54}
let tick,player
const ac={
  currentTime:0,state:'running',
  createGain:()=>({gain:{setTargetAtTime(){}},connect(){},disconnect(){}}),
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
  setTimeout(){},setInterval(fn){tick=fn},clearInterval(){tick=null},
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
assert.equal(player.volume,.54)
document.hidden=true
events.visibilitychange()
assert.equal(player.paused,true)
document.hidden=false
events.visibilitychange()
assert.equal(player.paused,false)
sound.select('sky')
assert.equal(player.paused,true)
assert.deepEqual(steps.at(-1),['sky',0])
sound.select('home')
assert.equal(player.paused,false)
p.music=false
sound.sync()
assert.equal(player.paused,true)
p.music=true
sound.sync()
assert.equal(player.paused,false)
player.onended()
assert.deepEqual(steps.at(-1),['home',0])
advance(50)
assert.equal(tick,null)
player.onerror()
advance(51)
assert.equal(sound.playing,'home')
assert.ok(steps.at(-1)[1]>128)
console.log('City playlist, pause, battle, mute and fallback passed')
