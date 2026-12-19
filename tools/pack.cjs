// One-time atlas packing for the browser. Pass the original ImageGen folder.
const sharp = require('sharp')
const fs = require('node:fs')
const dir = process.argv[2]
const art = prefix => sharp(dir+'/'+fs.readdirSync(dir).find(f=>f.startsWith('exec-'+prefix)))
async function pack(){
  if(process.argv.includes('--monsters')){
    return atlas('e3a0','../example/assets/monsters',[
      [0,238,502,740,1007,1260,1536],
      [0,257,488,740,1006,1278,1536],
      [0,216,484,738,994,1250,1536],
      [0,233,506,751,1000,1268,1536]
    ],[0,257,514,765,1024],256)
  }
  for(const [name,id] of Object.entries({spire:'e0aaf',arena:'018aa'})){
    await art(id).webp({quality:93}).toFile('assets/'+name+'.webp')
  }
  for (let i=0;i<6;i++){
    await art('22237').extract({left:Math.round(i%3*443.33)+3,top:i<3?3:595,width:437,height:584})
      .webp({quality:94}).toFile('assets/hero'+i+'.webp')
  }
  for(let i=0;i<12;i++){
    if(i===3)continue
    await art('aed77').extract({left:i%4*362,top:Math.floor(i/4)*362,width:362,height:362})
      .resize(168).webp({quality:94}).toFile('assets/i'+i+'.webp')
  }
  const xs=[[0,270,512,758,1020,1268,1536],[0,271,514,765,1020,1275,1536],[0,275,508,750,1021,1275,1536],[0,226,465,687,951,1211,1536]]
  const ys=[0,263,514,758,1024]
  await atlas('205e','atlas',xs,ys,256)
  await atlas('e87a','actions',[
    [0,256,507,751,1018,1274,1536],
    [0,253,495,749,1015,1275,1536],
    [0,234,501,742,1010,1265,1536],
    [0,259,502,753,1018,1275,1536]
  ],[0,292,554,827,1024],288)
}
async function atlas(id,name,xs,ys,height){
  const layers=[]
  for(let y=0;y<4;y++)for(let x=0;x<6;x++){
    const left=xs[y][x],top=ys[y]
    const {data:input,info}=await sharp(await art(id).extract({left,top,width:xs[y][x+1]-left,height:ys[y+1]-top}).png().toBuffer())
      .trim({threshold:10}).png().toBuffer({resolveWithObject:true})
    layers.push({input,left:x*340+Math.floor((340-info.width)/2),top:(y+1)*height-10-info.height})
  }
  await sharp({create:{width:2040,height:height*4,channels:4,background:'#0000'}})
    .composite(layers).webp({quality:95}).toFile('assets/'+name+'.webp')
}
pack()

