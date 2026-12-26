'use strict'
const summonColors=['','#91dcff','#cb95ff','#ffcc61','#ff977d','#72ffcf']
let pendingPull=null
function summonPanel(){
  const left=p.pityRemaining,odds=summonOdds(p),eliteLeft=summonRules.eliteLimit-p.eliteMisses
  const divinePull=p.divineMisses+1
  const elites=elitePool(p)
  const boost=(star,pull)=>odds[star-1]>summonRules.chance[star-1]
    ?`<div class="softPity" style="color:${summonColors[star]}"><b>Soft pity active</b> · ${star}★ #${pull} · ${summonRules.chance[star-1]}% → ${odds[star-1]}%</div>`:''

  panel('Star Summon',`<section class="starGate">
    ${p.events?.tickets?action('Use ×10 ticket','ticketPull'):''}
    <div><div><small>SKYBOUND SPIRE</small><h3>Call beyond the Spire</h3>
    <small>Next pull</small><div class="rates">${odds.map((n,i)=>`<span style="color:${summonColors[i+1]}">${'★'.repeat(i+1)}　${n}%</span>`).join('')}</div>
    ${eliteLeft>1?boost(4,p.eliteMisses+1):''}${boost(5,divinePull)}</div>
    <div class="summonActions">${rich({gems:p.gems})}<div class="cluster">${[1,10].map(n=>action('Summon ×'+n+' · '+fmt(n*summonRules.price),'pull '+n,p.gems<n*summonRules.price)).join('')}</div></div>
    </div></section>
    <div class="divineGate"><img src="${definitions.guanyu.assetReferences.card}" alt="">
      <div><small>★★★★★　DIVINE</small><h3>Guan Yu</h3><span>The God of War</span></div>
      <strong>${odds[4]}%<small>Next pull</small></strong></div>
    <div class="welcomePull">${heading('Guaranteed 3★ or higher',left===1?'Next pull!':left+' pulls left')}
      ${bar(100*(1-left/summonRules.interval))}
      <p>Every 10th pull guarantees a random 3★ or better. Singles and ×10 share progress. Early drops never reset it.</p></div>
    <div class="welcomePull">${heading('Guaranteed 4★ or higher',eliteLeft===1?'Next pull!':eliteLeft+' pulls left')}
      ${bar(100*p.eliteMisses/summonRules.eliteLimit)}
      <p>4★ soft pity starts on pull 71. A 4★ or pull 90 resets this counter. An earlier 5★ keeps your progress.</p></div>
    <div class="welcomePull">${heading('5★ soft pity','#'+divinePull+' · '+odds[4]+'%')}
      ${bar(Math.min(100,100*divinePull/summonRules.divineCapPull))}
      <p>5★ starts at 0.2% and rises from pull 351. From pull 450 onward, each pull has a 15% chance until you get a 5★. No guaranteed 5★.</p></div>
    <details><summary>Pool & rules</summary>
    <p><b>4★ soft pity by pull</b> · 1–70 (1%), 71–75 (3%), 76–80 (5%), 81–85 (10%), 86–89 (20%)</p>
    <p>On pull 90, any chance left after 5★ goes to 4★.</p>
    <p><b>5★ soft pity by pull</b> · 1–350 (0.2%), 351–375 (0.5%), 376–400 (1%), 401–425 (2%), 426–449 (5%), 450+ (15%)</p>
    <p>Singles, ×10 and tickets share all counters.</p>
    <p>The last 4★ hero summoned has a weight of 85 instead of 100 until you summon a different 4★. This reduction never stacks or changes the overall 4★ chance.</p>
    <p class="eliteOdds"><b>4★ chances on the next pull</b> · ${elites.entries.map(({hero,weight})=>hero.name+' '+(odds[3]*weight/elites.total).toFixed(3)+'%').join(' · ')}</p>
    <p>Duplicates give one hero fragment for Resonance or Hero Fusion. Dismantle in Inventory for 3 shards per star.</p>
    <table class="tierStats"><caption>Hero progression</caption>
      <thead><tr><th>Stars</th><th>Base</th><th>Growth / Lv.</th><th>A5 cap</th><th>A6 · F65</th></tr></thead>
      <tbody>${[1,2,3,4,5].map(star=>{
        const {basePercent,growthPercent}=rarityRule(star)
        return `<tr><th scope="row">${star}★</th><td>${basePercent}%</td><td>${growthPercent}%</td><td>${progression.caps[star][5]}</td><td>${progression.caps[star][6]}</td></tr>`
      }).join('')}</tbody></table>
    <small>Base applies to HP, ATK, DEF and healing. Growth adds a share of starting stats each level before Ascension. Stars are permanent.</small>
    ${[5,3,2,1].map(star=>'<p>'+star+'★ · '+poolFor(p,star).map(h=>h.name).join(', ')+'</p>').join('')}</details>`,'',true)
  modal.classList.add('summonPanel')
}
function pullHeroes(count,ticket=false){
  if(page!=='summon')return
  const results=summon(p,count,Math.random,ticket)
  if(!results.length)return toast('Not enough Diamonds')
  if(p.tutorial?.seen)p.tutorial.seen.summon=true
  for(const roll of results)if(roll.label==='New hero')p.heroes[roll.id].arrivedAt=Date.now()
  // Commit the roll before the cinematic. Skip and replay of the UI never reroll.
  save()
  pendingPull=results
  page='summoning';back=''
  if(reducedMotion.matches)return revealPull()
  const featured=results.reduce((best,item)=>item.star>best.star?item:best)
  const hero=heroFor(featured.id),elite=featured.star>=4
  modal.className='summonFilm'+(featured.star===5?' jadeFlight':elite?' radiant':'')
  modal.innerHTML=`<canvas aria-hidden="true"></canvas>
    ${featured.star===5?'<img class="summonDragon" alt="" src="'+hero.assetReferences.summonDragon+'">':''}
    <div class="starArrival" style="--aura:${summonColors[featured.star]}">
      <figure><img src="${art(featured.id)}" alt=""></figure>
      <div><span>${Array.from({length:featured.star},(_,i)=>`<i style="--i:${i}">★</i>`).join('')}</span><h2>${hero.name}</h2><p>${hero.title}</p>
      <small>${hero.class}　·　${featured.label}</small></div>
    </div>${btn('Skip  ›','skipSummon','sub')}`
  modal.querySelector('button').focus()
  soundscape.cue('summon')
  summonFlight(modal.querySelector('canvas'),results,featured.star)
}
function revealPull(){
  if(!pendingPull)return
  const items=pendingPull
  pendingPull=null;page='pull'
  const highest=Math.max(...items.map(item=>item.star))
  if(highest!==3)soundscape.cue(highest>=4?'eliteReward':'upgrade')
  panel('Summoned',`<div class="pullGrid ${items.length===1?'single':''}">${items.map(({id,label,star},i)=>
    `<div style="--order:${i};--aura:${summonColors[star]}">${card(id,'hero '+id)}<strong>${label}</strong></div>`).join('')}</div>
    <div class="between">${rich({gems:p.gems})}${p.lumi?.hidden?'':lumi.portrait(highest>=4?'excited':highest===3?'happy':'smile')}${action('Continue','summon')}</div>`,'summon',true)
  modal.classList.add('summonResults')
}
function summonFlight(surface,results,star){
  const c=surface.getContext('2d'),color=summonColors[star],tau=Math.PI*2
  const rand=()=>Math.random()
  const dust=Array.from({length:290},()=>[rand()*tau,rand()*.82+.05,rand(),.5+rand()*2])
  const start=performance.now()
  const elite=star>=4
  let launched=false,arrived=false,charged=false,lit=0
  const ease=x=>clamp(x,0,1)**2*(3-2*clamp(x,0,1))
  function flare(x,y,r,hue,opacity=1){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,'#ffffff');g.addColorStop(.14,hue);g.addColorStop(1,hue+'00')
    c.save();c.globalAlpha*=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
  }
  function starburst(x,y,r,hue){
    c.save();c.translate(x,y);c.fillStyle=hue
    c.beginPath()
    for(let k=0;k<8;k++){
      const angle=k*tau/8,l=k%2?r*.115:r
      c.lineTo(Math.cos(angle)*l,Math.sin(angle)*l)
    }
    c.closePath();c.fill();c.restore()
  }
  function orbit(r,angle,tilt,hue){
    c.save();c.rotate(angle);c.scale(1,tilt)
    c.strokeStyle=hue;c.lineWidth=1.4
    c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    for(let i=0;i<36;i++){
      c.rotate(tau/36)
      if(i%6===0)starburst(r,0,10,hue)
      else c.fillRect(r,0,2,2)
    }
    c.restore()
  }
  function draw(now){
    if(!surface.isConnected||!modal.open||pendingPull!==results)return
    const t=(now-start)/1000
    if(t>=(star===5?7:elite?6:5.4))return revealPull()
    const w=surface.clientWidth,h=surface.clientHeight,dpr=Math.min(devicePixelRatio,1.5)
    if(!w||!h)return requestAnimationFrame(draw)
    if(surface.width!==Math.round(w*dpr)||surface.height!==Math.round(h*dpr)){
      surface.width=Math.round(w*dpr);surface.height=Math.round(h*dpr)
    }
    const scale=h/720,width=w/scale
    c.setTransform(dpr*scale,0,0,dpr*scale,surface.width/2,0)
    c.clearRect(-width/2,0,width,720)
    const launch=ease((t-1.03)/1.57),open=ease((t-2.55)/.6),reveal=ease((t-3.08)/.5)
    const tip=360-180*Math.max(1,width/1280)
    const y=tip+(340-tip)*launch,span=Math.min(1,width/720)
    c.globalCompositeOperation='source-over'
    c.fillStyle='rgba(5,10,44,'+(.15+.44*launch)+')'
    c.fillRect(-width/2,0,width,720)
    c.globalCompositeOperation='lighter'
    c.save();c.translate(0,y)
    for(const [a,r,z,b] of dust){
      const depth=(z+t*.06+launch*.85)%1
      const d=r*510/(1.08-depth),cs=Math.cos(a),sn=Math.sin(a)
      c.globalAlpha=(1-depth**8)*.68;c.strokeStyle=b>1.5?color:'#92e6ff'
      c.lineWidth=b
      const len=2+Math.sin(launch*Math.PI)*.19*d
      c.beginPath();c.moveTo(cs*d,sn*d);c.lineTo(cs*(d+len),sn*(d+len));c.stroke()
    }
    c.globalAlpha=ease(t/.6)*(1-reveal*.76)
    const size=(40+80*ease(t/.9)+115*launch+175*open)*span
    orbit(size,t*.62,.98,color);orbit(size*.9,-t,.54,'#8fcfff')
    orbit(size*1.12,1.8-t*.44,.47,color)
    if(elite){
      const charge=ease((t-1.68)/.85)
      if(charge&&!charged){charged=true;soundscape.cue('ascendStar')}
      c.save()
      c.globalAlpha*=charge
      c.rotate(-t*.47)
      const radius=size*(1.32-.64*charge+open)
      orbit(radius,0,1,'#ffe097')
      for(let i=0;i<12;i++){
        c.rotate(tau/12)
        c.beginPath();c.moveTo(radius*.85,0);c.lineTo(radius*1.2,radius*.13)
        c.lineTo(radius*(i%3?1.45:1.85),0);c.lineTo(radius*1.2,-radius*.13);c.closePath()
        c.strokeStyle='#ffde96';c.stroke()
        starburst(radius*1.2,0,13,'#fff4cb')
      }
      c.restore()
    }
    flare(0,0,size*.92,color,.68)
    starburst(0,0,(27+35*launch)*(1-reveal),'#fff9dc')
    c.restore()
    if(t>1&&!launched){launched=true;soundscape.cue('launch')}
    if(t>1&&t<3.15){
      for(const [i,item] of results.entries()){
        const hue=summonColors[item.star],phase=i*tau/results.length
        const f=clamp((t-1-i*.022)/1.6,0,1)
        const position=k=>{
          const a=phase+4.8*k,r=Math.sin(Math.PI*k)*(126+48*(i%3))*span
          return [Math.cos(a)*r*1.58,tip+(340-tip)*ease(k)+Math.sin(a)*r]
        }
        let [x,y]=position(f)
        c.save();c.globalAlpha=1-open
        flare(x,y,36,hue);starburst(x,y,18,'#fff8db')
        for(let j=1;j<=26;j++){
          const [nx,ny]=position(Math.max(0,f-j*.009))
          c.strokeStyle=hue;c.globalAlpha=(1-j/27)*(1-open)*.85;c.lineWidth=1+6*(1-j/27)
          c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke()
          x=nx;y=ny
        }
        c.restore()
      }
    }
    if(t>2.6&&!arrived){
      arrived=true;soundscape.cue('arrival',{star,x:600})
      modal.classList.add('arrived')
    }
    if(arrived){
      if(star!==3&&lit<star&&t>=3.45+lit*.14){
        soundscape.cue('starLit',{index:lit++,x:600})
      }
      if(elite){
        c.save();c.translate(0,340)
        c.globalAlpha=(1-reveal)*.8
        c.scale(1,.065);flare(0,0,width*.7,'#ffe684');c.restore()
        for(const [a,r,z] of dust.slice(0,80)){
          const k=(z+(t-2.6)*.17)%1
          c.globalAlpha=reveal*Math.sin(k*Math.PI)
          starburst(Math.cos(a)*width*.52+18*Math.sin(t+r*8),720*(1-k),3+r*9,'#ffe69e')
        }
        c.globalAlpha=1
      }
      c.save();c.translate(0,340);c.globalAlpha=1-reveal
      flare(0,0,55+open*630,color,.86)
      for(let i=0;i<32;i++){
        c.rotate(tau/32)
        starburst(0,open*(i%3?413:540),15,color)
      }
      c.restore()
    }
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}
