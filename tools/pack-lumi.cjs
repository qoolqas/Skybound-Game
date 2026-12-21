// Package the approved 3 × 3 sheets. Gutters differ slightly between sheets.
const sharp=require('sharp')
const sheets={
  expressions:'smile laugh excited think confused surprised worried angry sleep',
  reactions:'proud curious sad yawn blush wink happy lifted blink',
  poses:'map left right up down book hammer potion gem'
}
async function pack(){
  for(const [sheet,poses] of Object.entries(sheets)){
    const file='docs/lumi/'+sheet+'.png'
    const {width,height,hasAlpha}=await sharp(file).metadata()
    if(!hasAlpha||width!==1254||height!==1254)throw Error('Check atlas layout: '+file)
    const rows=[0,401,821,height]
    for(const [i,name] of poses.split(' ').entries()){
      const row=Math.floor(i/3)
      await sharp(file).extract({left:i%3*418,top:rows[row],width:418,height:rows[row+1]-rows[row]})
        .resize(288,288,{fit:'contain',background:'#00000000'})
        .webp({quality:92,alphaQuality:100}).toFile('assets/lumi/'+name+'.webp')
    }
  }
}
pack().catch(e=>{console.error(e);process.exitCode=1})
