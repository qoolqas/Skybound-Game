const fs=require('node:fs')
// Weapon layer in the original 340px cell coordinates. The gap leaves the gauntlet visible.
const sword=`<g id="blade" stroke="#100f24" stroke-width="2.7" stroke-linejoin="round">
<path fill="#293466" d="M-23 -4H-7V4H-23zM7 -4H19V4H7z"/>
<path fill="#efad44" d="M-29 0L-22 -7L-16 0L-22 7Z"/>
<path fill="#fff" d="M-24 0l2 -3 2 3-2 3z" stroke="none"/>
<path fill="#c6eeff" d="M18 -10L102 -6L130 0L102 6L18 10Z"/>
<path fill="#5066ac" stroke="none" d="M21 0H124L100 5L21 8Z"/>
<path fill="white" stroke="none" d="M24 -8L101 -5L124 0L95 -3L24 -4Z"/>
<path fill="#304880" stroke="none" d="M20 -3L106 0L20 3Z"/>
<path fill="#f5b64c" d="M12 -10L24 -23L23 -12L36 -8L26 0L36 8L23 12L24 23L12 10Z"/>
<path stroke="#fff1aa" stroke-width="2" fill="none" d="M15 -9L21 -16L20 -10L30 -8M15 9L21 16"/>
<path fill="#2984ee" d="M9 0L19 -8L29 0L19 8Z"/>
<path fill="#9ffaff" stroke="none" d="M13 0L19 -5L24 0Z"/>
</g>`
function sheet(name,height,poses){
  const uses=poses.map(([x,y,angle,scale=1],i)=>{
    const col=name==='motion'?i%6:2,row=name==='motion'?4+Math.floor(i/6):i
    return `<use xlink:href="#blade" transform="translate(${340*col+x} ${height*row+y}) rotate(${angle}) scale(${scale} 1)"/>`
  })
  fs.writeFileSync(__dirname+'/../assets/kael-'+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2040" height="${height*(name==='motion'?12:4)}"><defs>${sword}</defs>\n${uses.join('\n')}\n</svg>\n`)
}
sheet('motion',256,[
  [158,171,15],[165,172,10],[210,178,4,.94],[163,170,13],[197,175,9],[205,168,5,.96],
  [144,195,12],[149,188,4],[193,190,-12],[228,174,-24,.86],[230,177,23,.8],[177,192,18]
])
sheet('actions',288,[[136,185,9],[175,197,14],[110,205,21],[156,262,6]])


