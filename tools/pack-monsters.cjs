// node tools/pack-monsters.cjs  •  Requires Sharp. Runtime needs only the WebP files.
const sharp=require('sharp')
const path=require('node:path')
const root=path.resolve(__dirname,'../assets/monsters')
// Source file order, top then bottom, using the monster IDs from tower.js.
const pairs=[[null,6],[15,11],[5,1],[2,4],[0,3],[7,9],[12,13],[8,14],[16,17],[18,19],[10,20],[21,22],
  [23,24],[25,26],[27,28],[29,30],[31,32],[33,34],[35,36],[37,38]]
// Per-species idle height in atlas pixels. Scale is shared across poses:
// a raised sword should never shrink the knight.
const heights=[150,185,187,146,198,214,197,201,157,185,209,191,194,206,156,206,202,212,176,198,207,213,210,
  207,183,192,207,213,198,190,191,174,157,219,144,189,152,201,170]
// Hip anchors in source X, measured independently of capes and weapons.
const anchors={
  23:[145,388,652,900,137,385,663,899,132,395,655,896],
  24:[126,383,640,892,125,384,650,907,126,377,637,891],
  25:[124,380,639,900,132,381,648,893,129,390,648,888],
  0:[117,382,626,890,129,380,651,885,121,380,628,895],
  1:[133,395,659,919,135,383,672,924,135,392,672,895],
  4:[131,392,653,914,130,380,674,913,137,386,663,890],
  5:[145,402,659,922,139,381,657,910,136,391,679,900],
  10:[126,379,637,902,120,374,643,893,120,380,629,889],
  16:[131,384,640,895,126,374,630,895,124,386,649,892],
  17:[125,384,631,890,126,370,651,902,123,380,642,894],
  18:[134,384,644,901,131,378,650,897,119,386,654,889],
  19:[138,388,643,897,133,378,646,895,125,380,645,891],
  20:[120,376,638,895,123,383,643,901,123,375,643,889],
  21:[122,375,631,886,120,372,642,889,117,369,639,891],
  22:[140,390,643,899,134,378,656,898,126,380,642,889],
  15:[123,382,646,908,120,378,654,902,119,379,641,900]
}
// Follow the nearest transparent gutter, even where weapons cross a cell edge.
function cuts(counts,n){
  const result=[0]
  for(let i=1;i<n;i++){
    const mid=counts.length*i/n
    let cost=Infinity,cut
    for(let x=Math.round(mid)-54;x<mid+54;x++){
      const score=(counts[x-1]+counts[x]+counts[x+1])*100+Math.abs(x-mid)
      if(score<cost){cost=score;cut=x}
    }
    result.push(cut)
  }
  return [...result,counts.length]
}
async function pack(index){
  const {data,info:{width,height,channels}}=await sharp(path.join(root,'../../example/assets/monsters/source',index+'.png')).raw().toBuffer({resolveWithObject:true})
  if(channels!==4)throw Error('Missing alpha: '+index)
  // The archer / golem source has a translucent matte beneath its ink.
  if(index===3)for(let i=3;i<data.length;i+=4){
    data[i]=Math.max(0,Math.min(255,(data[i]-185)*5))
  }
  const alpha=(x,y)=>data[(y*width+x)*4+3]
  const rows=new Uint32Array(height)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(alpha(x,y)>75)rows[y]++
  const ys=cuts(rows,6)
  for(const [half,id] of pairs[index].entries()){
    if(id===null)continue // The original lance-wielding Regent is retired.
    const frames=[]
    for(let row=half*3;row<half*3+3;row++){
      const cols=new Uint32Array(width)
      for(let y=ys[row];y<ys[row+1];y++)for(let x=0;x<width;x++)if(alpha(x,y)>75)cols[x]++
      const xs=cuts(cols,4)
      for(let col=0;col<4;col++){
        let left=width,top=height,right=0,bottom=0
        for(let y=ys[row];y<ys[row+1];y++)for(let x=xs[col];x<xs[col+1];x++){
          if(alpha(x,y)<70)continue
          left=Math.min(left,x);right=Math.max(right,x)
          top=Math.min(top,y);bottom=Math.max(bottom,y)
        }
        const w=right-left+1,h=bottom-top+1
        if(w<55||h<40)throw Error('Check frame '+id+' / '+frames.length)
        const hip=anchors[id]?.[frames.length]??(left+w/2)
        frames.push({left,top,width:w,height:h,hip:hip-left})
      }
    }
    const scale=Math.min(heights[id]/frames[4].height,...frames.map(f=>Math.min(332/f.width,270/f.height)))
    const layers=[]
    for(const [i,{hip,...box}] of frames.entries()){
      const w=Math.round(box.width*scale),h=Math.round(box.height*scale)
      const input=await sharp(data,{raw:{width,height,channels}}).extract(box).resize(w,h,{fit:'fill'}).png().toBuffer()
      const offset=Math.min(336-w,Math.max(4,Math.round(170-hip*scale)))
      layers.push({input,left:i%4*340+offset,top:Math.floor(i/4)*288+276-h})
    }
    console.log(id,frames.map(f=>Math.round(f.height*scale)).join(' '))
    await sharp({create:{width:1360,height:864,channels:4,background:'#0000'}})
      .composite(layers).webp({quality:94,alphaQuality:100}).toFile(path.join(root,id+'.webp'))
  }
}
async function main(){
  const selected=process.argv.slice(2).map(Number)
  for(const i of selected.length?selected:pairs.keys())await pack(i)
}
main().catch(err=>{console.error(err);process.exitCode=1})
