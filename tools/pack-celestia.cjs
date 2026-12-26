// Build Celestia's standard 4x3 motion sheets and separate skill rows.
'use strict'
const sharp=require('sharp')
const fs=require('node:fs')
const path=require('node:path')
const source=path.resolve(__dirname,'../docs/fallen-celestia')
const target=path.resolve(__dirname,'../assets/monsters/celestia')
function cuts(counts,n){
  const xs=[0]
  for(let k=1;k<n;k++){
    const mid=counts.length*k/n
    let score=Infinity,cut
    for(let i=Math.round(mid)-65;i<=mid+65;i++){
      const cost=counts[i]*5000+(counts[i-1]+counts[i+1])*20+Math.abs(mid-i)
      if(cost<score){cut=i;score=cost}
    }
    xs.push(cut)

  }
  return [...xs,counts.length]
}
async function split(name,cols,rows){
  const raw=await sharp(path.join(source,name+'.png')).raw().toBuffer({resolveWithObject:true})
  const {width,height,channels}=raw.info
  if(channels!==4)throw Error(name+' lacks alpha')
  const alpha=(x,y)=>raw.data[(y*width+x)*4+3]
  const counts=new Uint32Array(height)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(alpha(x,y)>75)counts[y]++
  const ys=cuts(counts,rows),frames=[]
  for(let row=0;row<rows;row++){
    const columns=new Uint32Array(width)
    for(let y=ys[row];y<ys[row+1];y++)for(let x=0;x<width;x++)if(alpha(x,y)>75)columns[x]++
    const xs=cuts(columns,cols)
    // The hit hand passes above the fallen Guardian's shield. The Paladin
    // thrust passes directly beneath a wing. Follow the transparent gaps.
    const edge=(col,y)=>{
      if(name==='bosses/azrael-last-judgment'&&row===1&&col===1)return 782
      if(name==='guardian-motion'&&row===2&&col===3)return y<949?1080:1053
      if(name==='paladin-motion'&&row===1&&col===2)return y<552?697:683
      return xs[col]
    }
    for(let col=0;col<cols;col++){
      let l=width,r=0,t=height,b=0
      for(let y=ys[row];y<ys[row+1];y++)for(let x=edge(col,y);x<edge(col+1,y);x++){
        if(alpha(x,y)<64)continue
        l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
      }
      if(r-l<90||b-t<100)throw Error(name+' empty cell '+frames.length)
      for(let y=t;y<=b;y++){
        const boundary=edge(col,y)
        if(col&&alpha(boundary,y)>100&&alpha(boundary-1,y)>100)throw Error(name+' check gutter '+col+' y '+y)
      }
      frames.push({raw,mask:(x,y)=>x>=edge(col,y)&&x<edge(col+1,y),box:{left:l,top:t,width:r-l+1,height:b-t+1},origin:col*width/cols})
    }
  }
  return frames
}
// Heights are relative to the approved standing pose. Pivots track the
// hips in local source coordinates, so wings and weapon reach don't shift feet.
const specs={
  guardian:[211,605,[173,173,174,174,177,190,204,180,174,177,182,168],[330,326,350,345]],
  paladin:[203,650,[160,160,160,160,181,180,184,177,176,177,185,180],[323,288,382,360]],
  executioner:[192,580,[175,175,175,175,166,168,180,166,168,164,176,163],[327,305,359,289]],
  valkyrie:[203,632,[183,179,176,173,183,185,183,175,182,177,178,171],[328,291,326,322]],
  seraph:[203,648,[208,198,193,186,196,195,198,192,193,182,196,180],[314,309,361,341]],
  priestess:[199,641,[183,175,166,159,185,179,197,174,190,183,182,170],[351,324,366,315]]
}
async function pack(name,[size,idleHip,hips,specialHips]){
  const motion=await split(name+'-motion',4,3)
  const [idle]=await split(name+'-idle',1,1)
  const special=await split(name+'-special',2,2)
  const normalScale=size/motion[4].box.height
  const castScale=size/special[0].box.height
  motion[4]=idle
  for(const [tag,frames] of [['',motion],['-special',special]]){
    await atlas(name+tag,frames,340,288,276,(i,{box,origin})=>{
      const original=!tag&&i===4
      const hip=(tag?specialHips[i]:original?idleHip:hips[i])+origin-box.left
      const scale=tag?castScale:original?size/box.height:normalScale
      return {hip,scale}
    })
  }
}
async function atlas(name,frames,cellW,cellH,base,placement){
    const layers=[]
    for(const [i,frame] of frames.entries()){
      const {box,raw,mask}=frame
      const {hip,scale}=placement(i,frame)
      const width=Math.round(box.width*scale),height=Math.round(box.height*scale)
      if(width>cellW-8||height>base-6)throw Error('Oversize '+name+' '+i)
      const data=Buffer.alloc(box.width*box.height*4)
      for(let y=0;y<box.height;y++)for(let x=0;x<box.width;x++){
        const xx=x+box.left,yy=y+box.top,j=(yy*raw.info.width+xx)*4
        if(raw.data[j+3]>18&&mask(xx,yy))data.writeUInt32LE(raw.data.readUInt32LE(j),(y*box.width+x)*4)
      }
      const input=await sharp(data,{raw:{width:box.width,height:box.height,channels:4}})
        .resize(width,height,{fit:'fill'}).png().toBuffer()
      const left=Math.min(cellW-4-width,Math.max(4,Math.round(cellW/2-hip*scale)))
      layers.push({input,left:cellW*(i%4)+left,top:cellH*Math.floor(i/4)+base-height})
    }
    const out=path.join(target,name+'.webp')
    await sharp({create:{width:4*cellW,height:frames.length/4*cellH,channels:4,background:'#0000'}})
      .composite(layers).webp({quality:94,alphaQuality:100}).toFile(out)
    console.log(name,fs.statSync(out).size)
}
async function main(){
  fs.mkdirSync(target,{recursive:true})
  for(const [name,spec] of Object.entries(specs))await pack(name,spec)
}
module.exports={split,atlas,target}
if(require.main===module)main().catch(err=>{console.error(err);process.exitCode=1})
