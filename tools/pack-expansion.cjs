// Rebuild the first three Tower chapters with node tools/pack-expansion.cjs (Sharp).
const sharp=require('sharp')
const path=require('node:path')
const fs=require('node:fs')
const root=path.resolve(__dirname,'../assets')
const source=name=>path.join(root,'../example/assets/expansion',name+'.png')

// Allow for uneven spacing by finding the most transparent gutter near each split.
function cuts(counts,n){
  const result=[0]
  for(let i=1;i<n;i++){
    const center=counts.length*i/n
    let best=Infinity,cut
    for(let x=Math.round(center)-48;x<center+48;x++){
      const score=counts[x]*100+Math.abs(center-x)
      if(score<best){best=score;cut=x}
    }
    result.push(cut)
  }
  return [...result,counts.length]
}
async function pack(key){
  const {width,height}=await sharp(source(key)).metadata()
  for(const [i,suffix] of ['','-boss'].entries()){
    await sharp(source(key)).extract({left:0,top:i*height/2+1,width,height:height/2-2})
      .webp({quality:91}).toFile(path.join(root,key+suffix+'.webp'))
  }
  const dir=path.join(root,'loot',key)
  fs.mkdirSync(dir,{recursive:true})
  const atlas=source(key+'Gear')
  const {data,info}=await sharp(atlas).extractChannel('alpha').raw().toBuffer({resolveWithObject:true})
  const rows=new Uint32Array(info.height)
  for(let i=0;i<data.length;i++)if(data[i]>65)rows[Math.floor(i/info.width)]++
  const ys=cuts(rows,4)
  for(let r=0;r<4;r++){
    const cols=new Uint32Array(info.width)
    for(let i=ys[r]*info.width;i<ys[r+1]*info.width;i++)if(data[i]>65)cols[i%info.width]++
    const xs=cuts(cols,5)
    for(let c=0;c<5;c++){
      if(5*r+c===18)continue // Reserved potion art stays in example.
      const bounds={left:xs[c],top:ys[r],width:xs[c+1]-xs[c],height:ys[r+1]-ys[r]}
      const icon=await sharp(atlas).extract(bounds).png().toBuffer()
      await sharp(icon).trim({threshold:14}).resize(144,144,{fit:'contain',background:'#0000'})
        .webp({quality:93}).toFile(path.join(dir,(5*r+c)+'.webp'))
    }
  }
}
Promise.all(['greenveil','redrock','fanghollow'].map(pack)).catch(e=>{console.error(e);process.exitCode=1})
