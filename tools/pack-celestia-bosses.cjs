// Run with Node and Sharp. Rebuild only the four Fallen Celestia bosses.
'use strict'
const {split,atlas,target}=require('./pack-celestia.cjs')
const fs=require('node:fs')
// Hip positions as percentages of each trimmed frame, in reading order.
// Anchor the body, not the midpoint of an extended axe or sword.
const specs={
  rovanis:[216, [52,55,51,54,53,49,57,56,53,55,51,50], [48,48,54,53]],
  edda:[207, [48,49,49,50,48,52,54,51,49,53,54,50], [48,48,50,48]],
  cael:[205, [48,47,48,48,50,55,59,48,48,52,55,50], [56,50,51,47]],
  azrael:[373, [50,50,50,50,50,48,59,53,50,49,53,50],
    [50,50,50,50, 52,50,55,51, 50,51,54,46]]
}
async function pack(name,[size,hips,castHips]){
  const big=name==='azrael'
  const [w,h,base]=big?[640,448,428]:[340,288,276]
  const read=(suffix,cols,rows)=>split('bosses/'+name+'-'+suffix,cols,rows)
  const motion=await read('motion',4,3)
  const standard=motion[4].box.height
  const [idle]=await read('idle',1,1)
  motion[4]=idle
  const cast=await read('special',2,2)
  if(big)cast.push(...await read('dawn-special',2,2),...await read('last-judgment',2,2))
  for(const [suffix,frames,pivots] of [['',motion,hips],['-special',cast,castHips]]){
    await atlas(name+suffix,frames,w,h,base,(i,{box})=>{
      const ref=suffix?frames[i-i%4].box.height:i===4?idle.box.height:standard
      return {hip:box.width*pivots[i]/100,scale:Math.min(size/ref,(w-12)/box.width)}
    })
  }
}
async function main(){
  fs.mkdirSync(target,{recursive:true})
  for(const [name,spec] of Object.entries(specs))await pack(name,spec)
}
main().catch(err=>{console.error(err);process.exitCode=1})
