'use strict'
const {readFileSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat','invasion','workshop','hall']
  .map(n=>readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')
const {guanYuGuest,stageFor,invasionStage,Battle}=new Function('document',code+
  '\nreturn {guanYuGuest,stageFor,invasionStage,Battle}')({addEventListener(){}})
const balance=process.argv.includes('--balance')

console.log('mode,run,seed,result,seconds,hero,damage,bossDamage,dps,heal,hp'+(balance?',aliveSeconds,aliveDps':''))
for(let i=0;i<10;i++){
  for(const mode of balance?['F60','Ice Dragon']:['focus','auto']){
    const p=guanYuGuest(),b=new Battle(p,mode==='Ice Dragon'?invasionStage(true):stageFor(p,60))
    // Keep the live floor seed for the first pair. Vary only combat rolls after that.
    const seed=b.seed=(b.seed+Math.imul(i,0x9e3779b9))>>>0
    if(mode==='focus')b.focusOn(b.allies.find(h=>h.heroDefinitionId==='khunphaen'),b.foes[0])
    const alive=new Map()
    if(balance){
      while(!b.result&&b.time<b.stage.duration+1){
        for(const h of b.allies)if(h.hp>0)alive.set(h,b.time)
        b.step(1/60)
      }
    }else b.step(b.stage.duration+1)
    if(!b.auto||!b.result||!b.foes[0].boss)throw Error('Invalid F60 simulation')
    for(const h of b.allies){
      const row=[mode,i+1,seed,b.result,b.time.toFixed(3),h.name,h.total,h.bossDamage,
        (h.total/b.time).toFixed(2),h.healed,h.hp]
      if(balance){
        const seconds=alive.get(h)+1/60
        row.push(seconds.toFixed(3),(h.total/seconds).toFixed(2))
      }
      console.log(row.join(','))
    }
  }
}
