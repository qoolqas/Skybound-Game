// Offline importer for the individual hero sheets. Source images stay untouched.
const fs=require('node:fs')
const path=require('node:path')
const sharp=require('sharp')
const root=path.resolve(__dirname,'../assets')

// JPEG ringing around a black matte must not join adjacent weapons or erase
// the ink inside a sprite. Label connected silhouettes before assigning cells.
function silhouettes(rgb,width,height,threshold=20){
  const n=width*height,labels=new Int32Array(n),queue=new Int32Array(n)
  const rgba=rgb.length===n*4
  for(let i=0;i<n;i++){
    const j=3*i
    if((rgba?rgb[4*i+3]:Math.max(rgb[j],rgb[j+1],rgb[j+2]))>threshold)labels[i]=-1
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
function assignFrames(rgb,width,height,columns,rows,blackPng=false){
  const {labels,parts}=silhouettes(rgb,width,height,blackPng?11:20)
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
    const min=blackPng?Math.min(width/columns,height/rows)*.38:200
    if(w<min||h<min)throw Error('Empty or incomplete frame '+index)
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
    if(blackPng){
      // Only remove matte connected to the edge. Black ink inside the
      // silhouette (especially hats and hair) belongs to the character.
      const queue=[]
      function visit(i){
        if(pixels[i*4+3])return
        pixels[i*4+3]=1
        queue.push(i)
      }
      for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x)}
      for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1)}
      for(let k=0;k<queue.length;k++){
        const i=queue[k]
        if(i%w)visit(i-1)
        if(i%w<w-1)visit(i+1)
        if(i>=w)visit(i-w)
        if(i<w*(h-1))visit(i+w)
      }
      for(let i=3;i<pixels.length;i+=4)pixels[i]=pixels[i]===1?0:255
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
  return packFrames(frames,target,actions)
}
async function packFrames(frames,target,actions,columns=actions?1:6){
  const stride=actions?288:256
  const reference=actions?frames[1].h:(frames[6]??frames[0]).h
  const layers=[]
  for(const [index,{pixels,w,h,hip,sourceScale}] of frames.entries()){
    const scale=Math.min(sourceScale??(actions?218:208)/reference,(stride-17)/h,328/w)
    const dw=Math.round(w*scale),dh=Math.round(h*scale)
    const pivot=actions&&index===3?w/2:hip
    const dx=Math.max(6,Math.min(334-dw,Math.round(170-pivot*scale)))
    const left=index%columns*340+dx
    const top=(1+Math.floor(index/columns))*stride-10-dh
    const input=await sharp(pixels,{raw:{width:w,height:h,channels:4}})
      .resize(dw,dh,{fit:'fill'}).png().toBuffer()
    layers.push({input,left,top})
  }
  await sharp({create:{width:columns*340,height:stride*frames.length/columns,channels:4,background:'#0000'}})
    .composite(layers).webp({quality:94,alphaQuality:100}).toFile(target)
}

// Elite masters use one RGBA sheet: six run, six attack, then four actions.
// Keep the pivots at the waist even when a cape or sword swings past center.
async function packElite(id,hips,source={}){
  const dir=path.join(root,'../example/assets/4star',id),dest=path.join(root,'heroes',id)
  fs.mkdirSync(dest,{recursive:true})
  const card=sharp(source.card||path.join(dir,'card.png'))
  await card.clone().resize(432,576).webp({quality:93}).toFile(path.join(dest,'card.webp'))
  await card.webp({quality:95}).toFile(path.join(dest,'preview.webp'))
  await packEliteMotion(dest,source.sheet||path.join(dir,'sheet.png'),hips,source.cols)
}
async function packEliteMotion(dest,file,hips,cols,rows){
  const frames=await eliteFrames(file,hips,cols,rows)
  await packFrames(frames.slice(0,12),path.join(dest,'motion.webp'),false)
  await packFrames(frames.slice(12),path.join(dest,'actions.webp'),true)
}
async function eliteFrames(file,hips,cols=[0,306,619,939,1254],rows=[0,310,625,936,1254]){
  const sheet=sharp(file)
  const {width,height,hasAlpha}=await sheet.metadata()
  if(width!==1254||height!==1254||!hasAlpha)throw Error('Check Elite sheet: '+file)
  const frames=[]
  for(let i=0;i<16;i++){
    const x=i%4,y=Math.floor(i/4)
    const cell=await sheet.clone().extract({left:cols[x],top:rows[y],width:cols[x+1]-cols[x],height:rows[y+1]-rows[y]}).png().toBuffer()
    const {data:pixels,info}=await sharp(cell).trim({threshold:25}).raw().toBuffer({resolveWithObject:true})
    frames.push({pixels,w:info.width,h:info.height,hip:hips[i]-cols[x]+info.trimOffsetLeft})
  }
  return frames
}

async function packOnslaught(file){
  const {data,info}=await sharp(file).raw().toBuffer({resolveWithObject:true})
  if(info.width!==1254||info.height!==1254||info.channels!==4)throw Error('Expected 1254px RGBA sheet')
  const hips=[169,473,801,1090,161,466,779,1105,156,449,786,1097,175,462,765,1114]
  const frames=[]
  for(let i=0;i<16;i++){
    const row=Math.floor(i/4),col=i%4
    const top=[0,315,628,936][row],bottom=[315,628,936,1254][row]
    const pixels=Buffer.alloc(370*(bottom-top)*4)
    const left=[0,305,616,936][col]
    for(let y=top;y<bottom;y++){
      // The final lunge passes just below the next pose's hair.
      const cuts=[0,305,[628,624,628,616][row],[937,953,940,y>=1094&&y<=1131?975:950][row],1254]
      const x=cuts[col]
      data.copy(pixels,4*((y-top)*370+x-left),4*(y*1254+x),4*(y*1254+cuts[col+1]))
    }
    const raw={width:370,height:bottom-top,channels:4}
    const trimmed=await sharp(pixels,{raw}).trim({threshold:25}).raw().toBuffer({resolveWithObject:true})
    const {width:w,height:h,trimOffsetLeft}=trimmed.info
    frames.push({pixels:trimmed.data,w,h,hip:hips[i]-left+trimOffsetLeft})
  }
  await packFrames(frames,path.join(root,'heroes/savyra/ultimate.webp'),false,4)
}

async function packAlsarHybrid(idleFile,motionFile,slamFile){
  const dest=path.join(root,'heroes/alsar')
  const motion=await eliteFrames(motionFile,
    [162,475,786,1101,171,480,783,1091,150,453,751,1092,150,468,782,1099],
    [0,304,623,933,1254],[0,305,619,936,1254])
  const slam=await eliteFrames(slamFile,
    [151,465,778,1097,158,477,787,1111,184,495,757,1059,126,454,774,1093],
    [0,313,629,939,1254],[0,301,627,938,1254])
  // Match the head size across sheets. drawGravitySlam applies another 1.24x.
  motion.forEach((frame,i)=>{frame.sourceScale=i<6?.745:i<12?.735:.75})
  for(const frame of slam)frame.sourceScale=.65
  // The first attack cell is also the idle pose. Use the approved standalone master.
  const idle=sharp(idleFile)
  const {width,height,hasAlpha}=await idle.metadata()
  if(width!==1445||height!==1088||!hasAlpha)throw Error('Check Alsar V2.5 idle: '+idleFile)
  const {data:pixels,info}=await idle.trim({threshold:25}).raw().toBuffer({resolveWithObject:true})
  motion[6]={pixels,w:info.width,h:info.height,hip:703+info.trimOffsetLeft}
  // Use the open-eyed crouch from the slam for the follow-through.
  motion[10]={...slam[12],sourceScale:.80}
  fs.mkdirSync(dest,{recursive:true})
  await packFrames(motion.slice(0,12),path.join(dest,'motion.webp'),false)
  await packFrames(motion.slice(12),path.join(dest,'actions.webp'),true)
  await packFrames(slam,path.join(dest,'ultimate.webp'),false,4)
}

// The wing tips and spear cross cell boundaries in the last row. Keep each
// connected RGBA silhouette intact, including the dark ink inside the armor.
async function eliteSilhouettes(file,hips,scale,minSize=30000,{sheetWidth=1254,sheetHeight=1254,ignoreBelow=25,columns=4}={}){
  const {data,info:{width,height,channels}}=await sharp(file).raw().toBuffer({resolveWithObject:true})
  if(width!==sheetWidth||height!==sheetHeight||channels!==4)throw Error('Check elite sheet: '+file)
  const {labels,parts}=silhouettes(data,width,height,12)
  const frames=Array(hips.length).fill(null),rows=hips.length/columns
  for(const {id,left,top,right,bottom,size} of parts){
    if(size<ignoreBelow)continue
    const i=columns*Math.floor(rows*(top+bottom)/(2*height))+Math.floor(columns*(left+right)/(2*width))
    if(frames[i]||size<minSize)throw Error('Check silhouette '+i+' in '+file)
    const w=right-left+1,h=bottom-top+1,pixels=Buffer.alloc(w*h*4)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const pos=(top+y)*width+left+x
      if(labels[pos]===id)pixels.writeUInt32LE(data.readUInt32LE(pos*4),(y*w+x)*4)
    }
    frames[i]={pixels,w,h,hip:hips[i]-left,sourceScale:scale}
  }
  if(frames.includes(null))throw Error('Missing pose: '+file)
  return frames
}

async function packSavyn(idleFile,motionFile,ultimateFile){
  const dest=path.join(root,'heroes/savyra')
  const motion=await eliteSilhouettes(motionFile,
    [173,481,788,1101,168,480,808,1122,166,468,782,1119,176,480,797,1096],.74)
  const ult=await eliteSilhouettes(ultimateFile,
    [183,486,803,1097,162,471,775,1117,177,455,781,1114,171,446,754,1109],.79)
  const idle=sharp(idleFile)
  const {width,height,hasAlpha}=await idle.metadata()
  if(width!==1445||height!==1088||!hasAlpha)throw Error('Check Savyn V2.2 idle: '+idleFile)
  const {data:pixels,info}=await idle.trim({threshold:25}).raw().toBuffer({resolveWithObject:true})
  motion[6]={pixels,w:info.width,h:info.height,hip:815+info.trimOffsetLeft}
  await packFrames(motion.slice(0,12),path.join(dest,'motion.webp'),false)
  await packFrames(motion.slice(12),path.join(dest,'actions.webp'),true)
  await packFrames(ult,path.join(dest,'ultimate.webp'),false,4)
}

async function packGideon(idleFile,motionFile,avatarFile){
  const dest=path.join(root,'heroes/gideon')
  const motion=await eliteSilhouettes(motionFile,
    [158,478,787,1101,158,472,801,1127,174,457,778,1106,158,472,791,1090],.75)
  const avatar=await eliteSilhouettes(avatarFile,
    [175,493,792,1116,174,478,801,1117,173,465,777,1097,166,475,782,1090],.75)
  const {data:pixels,info}=await sharp(idleFile).trim({threshold:25}).raw().toBuffer({resolveWithObject:true})
  motion[6]={pixels,w:info.width,h:info.height,hip:811+info.trimOffsetLeft,sourceScale:208/info.height}
  // The original casting cell has an extra mace. Use the raised windup instead.
  motion[12]=motion[8]
  fs.mkdirSync(dest,{recursive:true})
  const card=sharp(path.join(root,'../docs/character-style/gideon-card-v2.png'))
  await card.clone().resize(432,576).webp({quality:93}).toFile(path.join(dest,'card.webp'))
  await card.webp({quality:95}).toFile(path.join(dest,'preview.webp'))
  await packFrames(motion.slice(0,12),path.join(dest,'motion.webp'),false)
  await packFrames(motion.slice(12),path.join(dest,'actions.webp'),true)
  await packFrames(avatar,path.join(dest,'ultimate.webp'),false,4)
}

async function packCassian(cardFile,idleFile,motionFile,judgementFile){
  const dest=path.join(root,'heroes/cassian')
  const motion=await eliteSilhouettes(motionFile,
    [167,475,778,1098,161,470,804,1119,166,462,776,1111,177,478,785,1090],.745,28000)
  const judgement=await eliteSilhouettes(judgementFile,
    [179,498,801,1119,173,485,796,1109,171,484,794,1107,170,480,793,1117],.735)
  const {data:pixels,info}=await sharp(idleFile).trim({threshold:25}).raw().toBuffer({resolveWithObject:true})
  motion[6]={pixels,w:info.width,h:info.height,hip:816+info.trimOffsetLeft,sourceScale:208/info.height}
  fs.mkdirSync(dest,{recursive:true})
  const card=sharp(cardFile)
  await card.clone().resize(432,576).webp({quality:93}).toFile(path.join(dest,'card.webp'))
  await card.webp({quality:95}).toFile(path.join(dest,'preview.webp'))
  await packFrames(motion.slice(0,12),path.join(dest,'motion.webp'),false)
  await packFrames(motion.slice(12),path.join(dest,'actions.webp'),true)
  await packFrames(judgement,path.join(dest,'ultimate.webp'),false,4)
}

async function packKimYuShin(){
  const dir=path.join(root,'../example/assets/4star/kimyushin')
  const dest=path.join(root,'heroes/kimyushin')
  fs.mkdirSync(dest,{recursive:true})
  const card=sharp(path.join(root,'../docs/character-style/kim-yu-shin-card-v2.png'))
  await card.clone().resize(432,576).webp({quality:92}).toFile(path.join(dest,'card.webp'))
  await card.webp({quality:94}).toFile(path.join(dest,'preview.webp'))
  // Belt positions in the source sheets. The ponytail and bow are asymmetric.
  const frames=await eliteSilhouettes(path.join(dir,'sheet.png'),
    [160,502,815,1118,185,491,814,1118,176,485,802,1118,188,487,794,1124],.77,35000,{ignoreBelow:300})
  const leap=await eliteSilhouettes(path.join(dir,'ultimate.png'),
    [268,715,1122,1565,219,662,1120,1552],.555,70000,{sheetWidth:1774,sheetHeight:887,ignoreBelow:300})
  const {data:pixels,info}=await sharp(path.join(dir,'idle.png')).trim({threshold:18}).raw().toBuffer({resolveWithObject:true})
  frames[6]={pixels,w:info.width,h:info.height,hip:750+info.trimOffsetLeft,sourceScale:226/info.height}
  await packFrames(frames.slice(0,12),path.join(dest,'motion.webp'),false)
  await packFrames(frames.slice(12),path.join(dest,'actions.webp'),true)
  await packFrames(leap,path.join(dest,'ultimate.webp'),false,4)

  // Register the four wing poses on the beak, independently of wing height.
  const birds=await eliteSilhouettes(path.join(dir,'phoenix.png'),[611,1281,614,1281],1,70000,
    {columns:2,sheetWidth:1313,sheetHeight:1198,ignoreBelow:300})
  const layers=[]
  for(const [i,{pixels,w,h}] of birds.entries()){
    const input=await sharp(pixels,{raw:{width:w,height:h,channels:4}}).resize(300).png().toBuffer()
    layers.push({input,left:i*320+10,top:160-Math.round([310,196,81,107][i]*300/w)})
  }
  await sharp({create:{width:1280,height:320,channels:4,background:'#0000'}})
    .composite(layers).webp({quality:94,alphaQuality:100}).toFile(path.join(dest,'phoenix.webp'))
}

async function packKhunPhaen(){
  const [cardFile,idleFile,motionFile,executionFile]=['card.png','idle.png','sheet.png','execution.png']
    .map(file=>path.join(root,'../example/assets/4star/khunphaen',file))
  const dest=path.join(root,'heroes/khunphaen')
  const frames=await eliteSilhouettes(motionFile,
    [183,500,811,1130,182,510,799,1116,151,468,790,1125,180,487,806,1097],.775,23000,{ignoreBelow:300})
  const execution=await eliteSilhouettes(executionFile,[366,977,272,937],.42,80000,{columns:2,ignoreBelow:300})
  const {data:pixels,info}=await sharp(idleFile).trim({threshold:18}).raw().toBuffer({resolveWithObject:true})
  frames[6]={pixels,w:info.width,h:info.height,hip:799+info.trimOffsetLeft,sourceScale:218/info.height}
  fs.mkdirSync(dest,{recursive:true})
  const card=sharp(cardFile)
  await card.clone().resize(432,576).webp({quality:92}).toFile(path.join(dest,'card.webp'))
  await card.webp({quality:94}).toFile(path.join(dest,'preview.webp'))
  await packFrames(frames.slice(0,12),path.join(dest,'motion.webp'),false)
  await packFrames(frames.slice(12),path.join(dest,'actions.webp'),true)
  await packFrames(execution,path.join(dest,'ultimate.webp'),false,4)
}
async function packGuanYu(){
  const [cardFile,idleFile,motionFile,wrathFile,dragonFile]=['card.jpg','idle.png','sheet.png','wrath.png','qinglong.png']
    .map(file=>path.join(root,'../example/assets/5star/guanyu',file))
  const dest=path.join(root,'heroes/guanyu')
  fs.mkdirSync(dest,{recursive:true})
  const frames=await eliteSilhouettes(motionFile,
    [183,562,952,1337,184,566,967,1344,193,530,949,1345,201,564,961,1345],.875,30000,
    {sheetWidth:1536,sheetHeight:1024,ignoreBelow:500})
  const wrath=await eliteSilhouettes(wrathFile,[249,686,1115,1553,252,665,1060,1574],.565,60000,
    {sheetWidth:1774,sheetHeight:887,ignoreBelow:500})
  const {data:pixels,info}=await sharp(idleFile).trim({threshold:25}).raw().toBuffer({resolveWithObject:true})
  frames[6]={pixels,w:info.width,h:info.height,hip:674+info.trimOffsetLeft,sourceScale:208/info.height}
  const card=sharp(cardFile)
  await card.clone().resize(432,576).webp({quality:92}).toFile(path.join(dest,'card.webp'))
  await card.webp({quality:96}).toFile(path.join(dest,'preview.webp'))
  await sharp(dragonFile).resize(1152).webp({quality:90}).toFile(path.join(dest,'qinglong.webp'))
  await packFrames(frames.slice(0,12),path.join(dest,'motion.webp'),false)
  await packFrames(frames.slice(12),path.join(dest,'actions.webp'),true)
  await packFrames(wrath,path.join(dest,'ultimate.webp'),false,4)
}
async function build(){
  if(process.argv[2]==='--kimyushin')return packKimYuShin()
  if(process.argv[2]==='--khunphaen')return packKhunPhaen()
  if(process.argv[2]==='--guanyu')return packGuanYu()
  if(process.argv[2]==='--cassian')return packCassian(...process.argv.slice(3))
  if(process.argv[2]==='--gideon')return packGideon(...process.argv.slice(3))
  if(process.argv[2]==='--savyn-v22')return packSavyn(...process.argv.slice(3))
  if(process.argv[2]==='--alsar-v25')return packAlsarHybrid(...process.argv.slice(3))
  if(['--blackwake','--black-grid'].includes(process.argv[2])){
    const [id,source]=process.argv.slice(3)
    if(!['drazek','scarlett','boran','finn','renji'].includes(id))throw Error('Unknown hero')
    const dest=path.join(root,'heroes',id)
    const {data,info}=await sharp(source).removeAlpha().raw().toBuffer({resolveWithObject:true})
    const frames=assignFrames(data,info.width,info.height,4,4,true)
    await packFrames(frames.slice(0,12),path.join(dest,'motion.webp'),false)
    return packFrames(frames.slice(12),path.join(dest,'actions.webp'),true)
  }
  if(process.argv[2]==='--alsar'){
    const dest=path.join(root,'heroes/alsar')
    fs.mkdirSync(dest,{recursive:true})
    await packEliteMotion(dest,process.argv[3],
      [174,486,796,1108,175,490,770,1088,154,442,736,1081,167,466,781,1104],
      [0,302,626,944,1254],[0,302,611,928,1254])
    const slam=await eliteFrames(process.argv[4],
      [151,454,768,1083,161,475,783,1104,184,483,748,1044,111,422,742,1073],
      [0,313,622,931,1254],[0,297,633,948,1254])
    return packFrames(slam,path.join(dest,'ultimate.webp'),false,4)
  }
  if(process.argv[2]==='--onslaught')return packOnslaught(process.argv[3])
  if(process.argv[2]==='--savyra'){
    const [card,sheet]=process.argv.slice(3)
    return packElite('savyra',[155,459,787,1091,151,463,781,1102,147,462,748,1096,171,461,808,1090],
      {card,sheet,cols:[0,312,623,938,1254]})
  }
  if(process.argv.includes('--elite')){
    await packElite('elian',[177,490,794,1104,170,489,782,1091,165,459,758,1080,151,468,766,1090])
    await packElite('arthur',[165,470,792,1090,163,481,769,1075,158,460,773,1074,149,460,763,1090])
    return
  }
  for(const tier of [1,2]){
    const dir=path.join(root,'../example/assets',tier+'star')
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
