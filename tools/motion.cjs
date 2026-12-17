// Pack the isolated keyframes around a consistent hip/foot pivot. Do not
// center on the bounding box: extended swords and capes would move the body.
const sharp=require('sharp')
const fs=require('node:fs')
const path=require('node:path')
const dir=process.argv[2]
const grid=[0,256,512,768,1024,1280,1536]
const rows=[
  // frame boundaries, hip X coordinates, foot baseline
  [grid,[138,397,653,909,1165,1421],238],
  [[0,248,508,758,1047,1280,1536],[139,398,643,883,1154,1410],491],
  [grid,[130,389,647,905,1161,1418],734],
  [grid,[139,393,636,895,1149,1397],998],
  [grid,[125,383,633,890,1147,1406],235],
  [grid,[126,396,643,889,1149,1400],487],
  [grid,[134,391,646,904,1161,1417],735],
  [[0,258,500,753,1024,1280,1536],[138,388,615,863,1126,1399],990],
  [grid,[131,387,641,898,1155,1411],234],
  [grid,[136,391,623,862,1124,1398],488],
  [grid,[128,389,646,906,1158,1415],741],
  [grid,[119,378,609,876,1137,1408],990]
]
async function pack(){
  const layers=[]
  for(const [index,prefix] of ['d374','495a','191b'].entries()){
    const file=path.join(dir,fs.readdirSync(dir).find(f=>f.startsWith('exec-'+prefix)))
    const ys=[0,246,511,758,1024]
    for(let y=0;y<4;y++){
      const row=index*4+y,[xs,pivots,base]=rows[row]
      for(let x=0;x<6;x++){
        const raw=await sharp(file).extract({left:xs[x],top:ys[y],width:xs[x+1]-xs[x],height:ys[y+1]-ys[y]}).png().toBuffer()
        const {data:input,info}=await sharp(raw).trim({threshold:12}).png().toBuffer({resolveWithObject:true})
        const left=170+xs[x]-info.trimOffsetLeft-pivots[x]
        const top=246+ys[y]-info.trimOffsetTop-base
        if(left<0||top<0||left+info.width>340||top+info.height>256)throw Error('Out of bounds '+row+','+x)
        layers.push({input,left:x*340+left,top:row*256+top})
      }
    }
  }
  await sharp({create:{width:2040,height:3072,channels:4,background:'#0000'}})
    .composite(layers).webp({quality:93}).toFile('assets/motion.webp')
}
pack()
