// Offline importer for the individual hero sheets. Source images stay untouched.
const fs=require('node:fs')
const path=require('node:path')
const sharp=require('sharp')
const root=path.resolve(__dirname,'../assets')

// JPEG ringing around a black matte must not join adjacent weapons or erase
// the ink inside a sprite. Label connected silhouettes before assigning cells.
function silhouettes(rgb,width,height){
  const n=width*height,labels=new Int32Array(n),queue=new Int32Array(n)
  for(let i=0;i<n;i++){
    const j=3*i
    if(Math.max(rgb[j],rgb[j+1],rgb[j+2])>20)labels[i]=-1
  }
  const parts=[]
  for(let start=0;start<n;start++){
    if(labels[start]!==-1)continue
    const id=parts.length+1
    let left=width,top=height,right=0,bottom=0,end=1
    queue[0]=start
    labels[start]=id
    for(let k=0;k<end;k++){
      const index=queue[k],x=index%width,y=(index/width)|0
      left=Math.min(x,left);right=Math.max(x,right)
      top=Math.min(y,top);bottom=Math.max(y,bottom)
      for(const next of [index-width,index+width,index-1,index+1]){
        if(labels[next]===-1){
          queue[end++]=next
          labels[next]=id
        }
      }
    }
    parts.push({id,left,top,right,bottom,size:end})
  }
  return {labels,parts}
}

// Assign whole components by their center. The actual bounds can
// cross the grid (e.g. Rovan's sword), so never cut at a fixed column edge.
function assignFrames(rgb,width,height,columns,rows){
  const {labels,parts}=silhouettes(rgb,width,height)
  const frames=Array.from({length:columns*rows},()=>({left:width,top:height,right:0,bottom:0}))
  const owners=new Uint8Array(parts.length+1)
  for(const part of parts){
    if(part.size<25)continue
    const col=Math.floor((part.left+part.right)*.5*columns/width)
    const row=Math.floor((part.top+part.bottom)*.5*rows/height)
    const index=row*columns+col
    owners[part.id]=index+1
    const frame=frames[index]
    frame.left=Math.min(frame.left,part.left)
    frame.top=Math.min(frame.top,part.top)
    frame.right=Math.max(frame.right,part.right)
    frame.bottom=Math.max(frame.bottom,part.bottom)
  }
  return frames.map(({left,top,right,bottom},index)=>{
    const w=right-left+1,h=bottom-top+1
    if(w<200||h<200)throw Error('Empty or incomplete frame '+index)
    const pixels=Buffer.alloc(w*h*4)
    const weights=new Uint32Array(w)
    let total=0
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const pos=(y+top)*width+x+left,offset=(y*w+x)*4
      if(owners[labels[pos]]!==index+1)continue
      for(let c=0;c<3;c++)pixels[offset+c]=rgb[pos*3+c]
      pixels[offset+3]=255
      if(y>h*.57&&y<h*.80){weights[x]++;total++}
    }
    // Restore very dark interior linework surrounded by color. Keep the
    // exterior transparent even on heavily compressed source sheets.
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const offset=(y*w+x)*4
      if(pixels[offset+3])continue
      const row=4*w
      if((pixels[offset-1]&&pixels[offset+7])||
         (pixels[offset+3-row]&&pixels[offset+3+row])){
        pixels[offset+3]=255
      }
    }
    let hip=0
    for(let count=0;hip<w-1&&count<total/2;hip++)count+=weights[hip]
    return {pixels,w,h,hip}
  })
}
async function packSheet(source,target,actions){
  const {data,info:{width,height}}=await sharp(source).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
  if(width!==2720||height!==1530)throw Error('Check sheet dimensions: '+source)
  const frames=assignFrames(data,width,height,actions?4:6,actions?1:2)
  const stride=actions?288:256
  const reference=actions?frames[1].h:frames[6].h
  const layers=[]
  for(const [index,{pixels,w,h,hip}] of frames.entries()){
    const scale=Math.min((actions?218:208)/reference,(stride-17)/h,328/w)
    const dw=Math.round(w*scale),dh=Math.round(h*scale)
    const pivot=actions&&index===3?w/2:hip
    const dx=Math.max(6,Math.min(334-dw,Math.round(170-pivot*scale)))
    const left=(actions?0:index%6)*340+dx
    const top=(actions?index+1:1+Math.floor(index/6))*stride-10-dh
    const input=await sharp(pixels,{raw:{width:w,height:h,channels:4}})
      .resize(dw,dh,{fit:'fill'}).png().toBuffer()
    layers.push({input,left,top})
  }
  await sharp({create:{width:actions?340:2040,height:actions?1152:512,channels:4,background:'#0000'}})
    .composite(layers).webp({quality:94,alphaQuality:100}).toFile(target)
}

async function build(){
  for(const tier of [1,2]){
    const dir=path.join(root,tier+'star')
    for(const file of fs.readdirSync(path.join(dir,'card'))){
      if(!file.endsWith('.png'))continue
      const name=file.match(/^[a-z]+/i)[0].toLowerCase()
      const id=name==='dunfell'?'brann':name
      const dest=path.join(root,'heroes',id)
      fs.mkdirSync(dest,{recursive:true})
      const card=sharp(path.join(dir,'card',file))
      await card.clone().resize(432,576,{fit:'cover'}).webp({quality:93}).toFile(path.join(dest,'card.webp'))
      await card.webp({quality:95}).toFile(path.join(dest,'preview.webp'))
      for(const kind of ['motion','actions']){
        const files=fs.readdirSync(path.join(dir,kind))
        const source=files.find(f=>f.toLowerCase()===name+'_'+kind[0]+'.jpg')
        if(!source)throw Error('Missing '+kind+' for '+id)
        await packSheet(path.join(dir,kind,source),path.join(dest,kind+'.webp'),kind==='actions')
      }
      console.log('Packed '+id)
    }
  }
}
build().catch(error=>{console.error(error);process.exitCode=1})
