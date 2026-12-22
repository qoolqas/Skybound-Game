// Exercise actual Web Audio rendering in Chrome, independently of system volume.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await browser.newPage()
    await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?guest')
    await page.evaluate(()=>tutorial.disable())
    const scenes=await page.evaluate(()=>[musicScene(),...[1,10,11,20,21,30,31,40,41,50,51,60].map(n=>musicScene(stageFor(p,n))),'effects'])
    assert.deepEqual(scenes,['home','sky','boss0','ember','boss1','frost','boss2','frost','boss3','ember','boss4','sky','boss5','effects'])
    const clips=[],rate=24000
    scenes.push('deploy')
    for(const scene of scenes){
      const {peak,rms,clip}=await page.evaluate(async({scene,rate,record})=>{
        const duration=scene==='deploy'?1:scene==='effects'?12:6
        const ac=new OfflineAudioContext(2,rate*duration,rate)
        const mixer=createMixer(ac)
        mixer.music.gain.value=p.musicVolume/100
        mixer.effects.gain.value=p.soundVolume/100
        if(scene==='deploy'){
          playCue(mixer.fx,.06,'deploy')
        }else if(scene==='effects'){
          originalDefinitions.concat(definitions.elian,definitions.arthur,definitions.alsar).forEach((h,i)=>{
            const unit={...h,role:h.class}
            playCue(mixer.fx,i,'ultimate',{unit,x:450})
            playCue(mixer.fx,i+.43,'hit',{source:unit,x:740,ult:true})
          })
          playCue(mixer.fx,8,'parry',{x:500})
          playCue(mixer.fx,9,'ultimate',{unit:definitions.nerissa,x:300})
        }else{
          const score=scoreFor(scene)
          const band=mixer.band(mixer.music)
          for(let i=0;i*30/score.bpm<duration;i++)scoreStep(score,i,i*30/score.bpm,band)
        }
        const buffer=await ac.startRendering()
        const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
        let peak=0,energy=0,clip=''
        for(let i=0;i<left.length;i++){
          const v=(left[i]+right[i])/2
          peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
          energy+=v*v
          if(record){
            const sample=Math.round(v*32767*Math.min(1,i/1200,(left.length-i)/9000))
            clip+=String.fromCharCode(sample&255,(sample>>8)&255)
          }
        }
        return {peak,rms:Math.sqrt(energy/left.length),clip:btoa(clip)}
      },{scene,rate,record:!!process.env.AUDIO_PREVIEW})
      console.log(scene,'RMS',rms.toFixed(4),'peak',peak.toFixed(3))
      assert.ok(rms>.005&&peak<1,scene+' is silent, invalid or clipping')
      clips.push(Buffer.from(clip,'base64'))
    }
    if(process.env.AUDIO_PREVIEW){
      const data=Buffer.concat(clips),header=Buffer.alloc(44)
      header.write('RIFF');header.writeUInt32LE(36+data.length,4);header.write('WAVEfmt ',8)
      header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22)
      header.writeUInt32LE(rate,24);header.writeUInt32LE(rate*2,28)
      header.writeUInt16LE(2,32);header.writeUInt16LE(16,34)
      header.write('data',36);header.writeUInt32LE(data.length,40)
      fs.writeFileSync(process.env.AUDIO_PREVIEW,Buffer.concat([header,data]))
    }
  }finally{await browser.close()}
})()
