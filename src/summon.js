'use strict'
const summonColors=['','#91dcff','#cb95ff','#ffcc61']
let pendingPull=null
function summonPanel(){
  const available=p.introRemaining>0
  panel('Star Summon',`<section class="starGate">
    <div><small>SKYBOUND SPIRE</small><h3>Call beyond the Spire</h3>
    <div class="rates">${summonRules.chance.map((n,i)=>`<span style="color:${summonColors[i+1]}">${'★'.repeat(i+1)}　${n}%</span>`).join('')}</div></div>
    </section>
    ${available?`<div class="welcomePull">${heading('First 3★ guaranteed',p.introRemaining+' pulls left')}
      ${bar(100*(1-p.introRemaining/summonRules.intro))}
      <p>Get a 3★ within your first 10 pulls, including singles. This one-time guarantee ends as soon as you summon a 3★.</p></div>`:
      '<p>Starter guarantee complete. Every pull now uses the base rates above.</p>'}
    <details><summary>Pool & rules</summary><p>No recurring guarantees. Heroes of the same rarity have equal odds. Ren joins after floor 2. Duplicates can be fused. After R5, new duplicates convert to shards.</p>
    ${[3,2,1].map(star=>'<p>'+star+'★ · '+poolFor(p,star).map(h=>h.name).join(', ')+'</p>').join('')}</details>
    <div class="between summonActions">${rich({gems:p.gems})}<div class="cluster">${[1,10].map(n=>action('Summon ×'+n+' · '+fmt(n*summonRules.price),'pull '+n,p.gems<n*summonRules.price)).join('')}</div></div>`,'',true)
  modal.classList.add('summonPanel')
}
function pullHeroes(count){
  if(page!=='summon')return
  const results=summon(p,count)
  if(!results.length)return toast('Not enough gems')
  // Commit the roll before the cinematic. Skip and replay of the UI never reroll.
  save()
  pendingPull=results
  page='summoning';back=''
  if(reducedMotion.matches)return revealPull()
  const featured=results.reduce((best,item)=>item.star>best.star?item:best)
  const hero=heroFor(featured.id)
  modal.className='summonFilm'
  modal.innerHTML=`<canvas aria-hidden="true"></canvas>
    <div class="starArrival" style="--aura:${summonColors[featured.star]}">
      <img src="${art(featured.id)}" alt="">
      <div><span>${'★'.repeat(featured.star)}</span><h2>${hero.name}</h2><p>${hero.title}</p>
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
  soundscape.cue('upgrade')
  panel('Summoned',`<div class="pullGrid ${items.length===1?'single':''}">${items.map(({id,label,star},i)=>
    `<div style="--order:${i};--aura:${summonColors[star]}">${card(id,'hero '+id)}<strong>${label}</strong></div>`).join('')}</div>
    <div class="between">${rich({gems:p.gems})}${action('Continue','summon')}</div>`,'summon',true)
  modal.classList.add('summonResults')
}
function summonFlight(surface,results,star){
  const c=surface.getContext('2d'),color=summonColors[star],tau=Math.PI*2
  const rand=()=>Math.random()
  const dust=Array.from({length:290},()=>[rand()*tau,rand()*.82+.05,rand(),.5+rand()*2])
  const start=performance.now()
  let launched=false,arrived=false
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
    if(t>=5.4)return revealPull()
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
