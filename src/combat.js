'use strict'
const living=side=>side.filter(u=>u.hp>0)
const best=(side,score)=>side.reduce((a,b)=>!a||score(b)>score(a)?b:a,null)
const weakest=side=>best(living(side),u=>1-u.hp/u.max)
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const TICK=1/60

// Same order as the monster catalog in tower.js.
const tactics=[
  {reach:330,speed:136,def:4},
  {reach:125,speed:197,def:7},
  {reach:665,speed:143,def:4,role:'Archer',sniper:true},
  {reach:129,speed:290,def:6,flanker:true},
  {reach:150,speed:118,def:23,elite:true},
  {reach:163,speed:186,def:16,boss:true,armored:true},
  {reach:610,speed:140,def:6,role:'Mage',chill:true},
  {reach:150,speed:126,def:24,elite:true},
  {reach:126,speed:313,def:7,flanker:true},
  {reach:595,speed:145,def:6,role:'Support',mend:true},
  {reach:165,speed:171,def:17,boss:true,nova:9},
  {reach:126,speed:240,def:8,frenzy:true},
  {reach:635,speed:156,def:7,role:'Mage',burn:true},
  {reach:155,speed:144,def:25,elite:true,crush:true},
  {reach:128,speed:332,def:9,flanker:true},
  {reach:178,speed:187,def:22,boss:true,nova:8,frenzy:true}
]
const anchors=[[335,357],[373,470],[117,330],[197,413],[105,504]]
const spawns=[[869,339],[960,453],[1100,369],[811,498]]
function unitAt(x,y,fields){
  return {
    x,y,homeX:x,homeY:y,vx:0,vy:0,walk:0,face:fields.enemy?-1:1,
    stun:0,broken:0,hit:0,taunt:0,buff:0,shield:0,counter:0,
    energy:0,cd:0,parryReady:0,parried:0,turn:0,cast:null,focus:null,
    nextThink:0,until:0,crit:0,total:0,healed:0,blocked:0,
    ...fields,max:fields.hp,ranged:fields.reach>200
  }
}
class Battle {
  constructor(p,stage){
    this.stage=stage
    this.time=this.elapsed=this.kills=this.parries=0
    this.result=null
    this.events=[]
    this.shots=[]
    this.seed=stage.floor*937+17
    this.auto=!!p.autoBattle
    this.nextAuto=.85
    this.nextPlan=0
    this.allies=party(p).flatMap((id,slot)=>{
      if(id===null)return []
      const h=definitionOf(p,id),role=h.class,s=stats(p,id)
      const {active,ultimate}=h.skillReferences
      const kit=kits[role]
      if(stage.potion==='vitality')s.hp=Math.round(s.hp*1.2)
      if(stage.potion==='focus')s.mpRegen+=2
      return [unitAt(...anchors[slot],{
        ...h,...kit,...s,id,role,slot,enemy:false,ai:classAI[role],
        spriteIndex:h.assetReferences.battle.column,skill:active.name,ult:ultimate.name,
        effect:active.description,bonus:ultimate.description,rate:1/s.attackSpeed,
        crit:s.criticalRate,regen:s.mpRegen,cooldown:kit.cooldown*(1-s.cooldownReduction/100),
        mp:stage.potion==='focus'?s.maxMp:Math.min(s.maxMp,60+10*p.city[3]),skillLevels:p.heroes[id].skillLevels,next:.26+slot*.115
      })]
    })
    this.foes=stage.ids.map((id,i)=>this.spawn(id,i))
  }
  spawn(id,slot){
    const m=monsters[id],level=this.stage.floor
    const depth=Math.max(0,level-10)
    const growth=1+(level-1)*.14+depth*.32
    const point=this.stage.boss?[[845,409],[1088,350],[1053,495],[988,312]][slot]:spawns[slot]
    return unitAt(...point,{
      ...m,...tactics[id],slot,enemy:true,nextPulse:tactics[id].nova,hp:Math.round(m.hp*growth),
      atk:Math.round(m.atk*(growth-depth*.084)),next:this.time+.58+slot*.18,
      threat:new Map(),color:'#ff7858'
    })
  }
  event(kind,unit,extra={}){
    this.events.push({kind,unit,x:unit.x,y:unit.y,at:this.time,color:unit.color,...extra})
  }
  animate(unit,action,duration,target){
    if(target&&target!==unit)unit.face=Math.sign(target.x-unit.x)||unit.face
    Object.assign(unit,{action,since:this.time,until:this.time+duration,target})
  }
  // Each monster remembers who hurt it. Frontline and proximity weigh more
  // for brawlers. Wolves and archers can ignore that bias to pick off a healer.
  target(u,available=living(u.enemy?this.allies:this.foes)){
    const candidates=available
    if(u.ai?.priority){
      const forced=candidates.find(v=>v.taunt>this.time||v.bossLock)
      if(forced)return forced
      const open=candidates.filter(v=>!(v.protectedUntil>this.time))
      const pool=open.length?open:candidates
      const preferred=u.ai.priority.map(role=>pool.filter(v=>(v.role==='Healer'?'Support':v.role??v.class)===role)).find(group=>group.length)
      const goal=best(preferred||pool,v=>v.homeX+(u.ai.preferRanged&&v.ranged?300:0))
      return [goal?.bodyguard,goal?.intercept].find(v=>candidates.includes(v)&&v.hp>0&&v.stun<=this.time)||goal
    }
    if(!u.enemy)return best(candidates,v=>{
      if(u.role==='Tank'){
        // Hold the front if another melee enemy is still pushing. Let the
        // Warrior peel for the backline unless the Tank has issued a taunt.
        const bypass=v.flanker&&v.focus?.slot>=2&&u.taunt<=this.time
        return -distance(u,v)-(bypass?575:0)+(u.focus===v?55:0)
      }
      const protect=u.role==='Warrior'&&v.flanker&&v.x<480
      return -distance(u,v)+(protect?360:0)+(u.focus===v?65:0)
    })
    if(u.heldBy?.hp&&candidates.includes(u.heldBy)&&u.heldBy.taunt>this.time)return u.heldBy
    const hunt=u.flanker||u.sniper||(u.boss&&u.turn%2===1)
    return best(candidates,h=>{
      const back=h.slot>=2
      let score=(u.threat.get(h)||0)+(u.focus===h?38:0)
      score-=distance(u,h)*(hunt?.12:.42)
      if(hunt){
        score+=(back?215:0)+(1-h.hp/h.max)*110
        if(h.role===(u.flanker?'Support':'Mage'))score+=47
      }else{
        score+=back?0:88
        if(h.role==='Tank')score+=42
      }
      return score
    })
  }
  aggro(foe,hero,n){
    foe.threat.set(hero,Math.min(420,(foe.threat.get(hero)||0)+n))
  }
  // A monster's destination (intent) can be behind a defender. Its actual
  // attack target is the closest obstruction on that route, not the destination.
  blocker(m,goal,candidates){
    if(m.ranged||!goal)return null
    const dx=goal.x-m.x,dy=goal.y-m.y,len=Math.max(1,Math.hypot(dx,dy))
    return best(candidates.filter(h=>{
      if(h===goal||h.stun>this.time)return false
      if(!m.boss&&(h.slot>=2||!h.parryCD||m.flanker))return false
      const x=h.x-m.x,y=h.y-m.y
      const along=(x*dx+y*dy)/len
      const across=Math.abs(x*dy-y*dx)/len
      const width=m.boss?108:h.capacity?83:57
      return along>0&&along<len&&across<width&&distance(m,h)<m.reach+55
    }),h=>-distance(m,h))
  }
  planDefense(){
    const allies=living(this.allies),enemies=living(this.foes)
    const tank=allies.find(h=>h.capacity)
    const forced=tank?.taunt>this.time
    let room=tank?tank.capacity+Number(forced):0
    const priority=m=>(m.boss?2000:0)+(forced&&m.flanker?1000:0)+
      (m.focus===tank?45:0)-(tank?distance(m,tank):0)
    enemies.sort((a,b)=>priority(b)-priority(a))
    for(const m of enemies){
      const choices=!room&&allies.length>1?allies.filter(h=>h!==tank):allies
      m.heldBy=null
      const goal=this.target(m,choices)
      if(!goal)continue
      const passive=room&&!m.ranged&&!m.flanker&&!(m.boss&&m.turn%2)
        &&distance(m,tank)<282&&Math.abs(m.y-tank.y)<122
      const intercept=this.blocker(m,goal,choices)
      let focus=forced&&room?tank:intercept||(passive?tank:goal)
      // Preserve a committed swing unless taunted, over capacity or a
      // defender has just stepped into a boss's path.
      if(m.cast&&choices.includes(m.cast.v)&&!(forced&&room)&&!(m.boss&&intercept&&m.cast.v===m.cast.goal)){
        focus=m.cast.v
      }
      if(m.cast&&m.cast.v!==focus){
        m.cast=null;m.next=this.time+.1;m.until=this.time
      }
      m.intent=forced&&room?tank:goal
      m.focus=focus
      if(focus===tank){
        m.heldBy=tank
        room=Math.max(0,room-1)
      }
    }
    this.nextPlan=this.time+.12
  }
  // Formation determines approach lanes and the safe distance of ranged units.
  destination(u,v){
    const sign=u.enemy?-1:1
    const side=Math.sign(v.x-u.x)||sign
    const d=distance(u,v)
    if(u.ranged){
      // Hold a firing position. Reposition once with a buffer instead of
      // chasing the moving edge of the attack radius on every frame.
      if(!u.enemy&&this.time<.65)return u
      if(!u.placement||distance(u.placement,v)>u.reach||d>u.reach+28){
        const y=u.homeY
        const span=Math.sqrt((u.reach-48)**2-(v.y-y)**2)
        const x=d<=u.reach?u.x:clamp(u.x,v.x-span,v.x+span)
        u.placement={x,y}
      }
      if(!u.enemy&&!v.ranged&&v.focus===u&&d<192&&this.time>=(u.evadeAt||0)){
        u.placement={x:clamp(u.x-side*48,75,1125),y:u.homeY}
        u.evadeAt=this.time+4
      }
      if(distance(u,u.placement)<14&&d<=u.reach)return u
      if(d>u.reach&&distance(u,u.placement)<14)return v
      return u.placement
    }
    if(d<=u.reach-4)return u
    // Pick a path above/below the scrum to reach an unguarded backline.
    const flank=(u.flanker&&v.slot>=2&&v.taunt<=this.time)||u.ai?.flank
    if(flank&&side===sign&&Math.abs(v.x-u.x)>185){
      const edge=v.homeY>400?515:302
      return {x:v.x-sign*108,y:edge}
    }
    const lane=clamp((u.homeY-v.homeY)*.53,-69,69)
    const approach=Math.sqrt((u.reach-22)**2-lane**2)
    return {x:v.x-side*approach,y:v.y+lane}
  }
  move(u){
    const t=this.time
    if(!u.enemy&&(!u.focus?.hp||t>=u.nextThink)){
      u.focus=this.target(u)
      u.nextThink=t+.18
    }
    const v=u.focus
    if(!v)return
    const locked=u.stun>t||u.cast||u.parried>t||u.busy>t||u.recover>t
    if(!locked&&Math.abs(v.x-u.x)>10)u.face=Math.sign(v.x-u.x)
    const point=this.destination(u,v)
    const dx=clamp(point.x,75,1125)-u.x,dy=clamp(point.y,303,517)-u.y
    const speed=locked?0:Math.min(u.speed,Math.hypot(dx,dy)*4)
    const factor=speed/Math.max(1,Math.hypot(dx,dy))
    u.vx+=(dx*factor-u.vx)*(locked?.52:.19)
    u.vy+=(dy*factor-u.vy)*(locked?.52:.19)
    u.x+=u.vx*TICK
    u.y+=u.vy*TICK
    u.walk+=Math.hypot(u.vx,u.vy)*TICK
  }
  separate(units){
    // Elliptical footprints leave room for a second row in the side view.
    for(let i=0;i<units.length;i++){
      const a=units[i]
      for(const b of units.slice(i+1)){
        const dx=a.x-b.x,dy=(a.y-b.y)*1.55
        const dist=Math.hypot(dx,dy)||.01
        const width=(a.enemy===b.enemy?124:90)+(a.boss||b.boss?23:0)
        if(dist>=width)continue
        const push=(width-dist)*.28/dist
        const massA=a.capacity?4:a.ranged?2:1,massB=b.capacity?4:b.ranged?2:1
        const share=massB/(massA+massB)
        a.x+=dx*push*share;b.x-=dx*push*(1-share)
        a.y+=dy*push*share/1.55;b.y-=dy*push*(1-share)/1.55
      }
      a.x=clamp(a.x,70,1130);a.y=clamp(a.y,300,520)
    }
  }
  basic(u){
    const v=u.focus
    if(!v?.hp||distance(u,v)>u.reach||u.next>this.time||u.stun>this.time||u.parried>this.time)return
    const heavy=u.armored&&u.turn%2===1
    const wind=heavy?.95:u.enemy?.39:u.ranged?.23:.19
    u.cast={v,heavy,goal:u.intent,release:this.time+wind}
    this.animate(u,'wind',wind,v)
    u.next=this.time+u.rate*(u.frenzy&&u.hp<u.max*.5?.62:1)
  }
  release(u){
    const {v,heavy,goal}=u.cast
    u.cast=null
    if(!v.hp||distance(u,v)>u.reach+48){
      u.next=this.time+.12
      return
    }
    this.animate(u,'attack',.32,v)
    u.recover=this.time+.17
    u.turn++
    if(!u.enemy)u.energy=Math.min(100,u.energy+17)
    if(u.mend){
      const ally=weakest(this.foes)
      const n=Math.min(ally.max-ally.hp,Math.round(u.atk*1.65))
      ally.hp+=n
      this.event('heal',ally,{n,color:'#88ffe3'})
      return
    }
    const screened=heavy&&goal?.hp&&goal!==v
    this.strike(u,v,screened?1.6:heavy?2:1,{heavy,travel:u.ranged})
    if(screened){
      this.event('intercept',v,{text:'Intercept',color:'#ffd776'})
      if(!(v.parryCD&&v.parryReady<=this.time))this.strike(u,goal,.65,{travel:true})
    }
    if(u.armored&&u.hp&&u.turn%3===0){
      let i=this.foes.findIndex((m,i)=>i>=2&&!m.hp)
      if(i<0)i=this.foes.length
      if(i<4)this.foes[i]=this.spawn(3,i)
    }
  }
  strike(u,v,mult,{travel=false,delay=0,heavy=false,skill=false,ult=false,stun=0}={}){
    const at=this.time+delay
    const flight=travel?clamp(distance(u,v)/1120,.14,.62):0
    const key=ult?'ultimate':'active'
    const attack=skill?u[u.skillReferences[key].scaling]:u.atk
    const raw=attack*mult*(u.buff>this.time?1.4:1)*(skill?1+.15*(u.skillLevels[key]-1):1)
    this.shots.push({u,v,x:u.x,y:u.y-68,at,impact:at+flight,raw,travel,heavy,skill,ult,stun})
  }
  impact(s){
    const {u,raw,heavy,skill,ult,stun}=s,t=this.time
    let v=s.v
    if(!v.hp)return
    if(v.guardedUntil>t&&v.guard?.hp>0&&v.guard.stun<=t){
      v=v.guard
      this.event('intercept',v,{text:'Intercept',color:'#ffd776'})
    }
    // A parry protects only its owner. A second attacker can exploit the cooldown.
    if(v.parryCD&&v.parryReady<=t){
      v.parryReady=t+v.parryCD
      v.parried=t+.28
      v.blocked++
      v.energy=Math.min(100,v.energy+28)
      this.parries++
      this.event('parry',v,{color:'#83edff'})
      if(u.hp){
        u.broken=t+6
        this.damage(v,u,v.atk*1.45,{counter:true})
      }
      return
    }
    const miss=(v.evasion??0)+100-(u.accuracy??100)
    if(miss>0&&this.roll()<miss){
      this.event('evade',v,{text:'Evade'})
      return
    }
    const ability=skill?u.skillReferences[ult?'ultimate':'active']:null
    if(ability?.armorBreak)v.exposedUntil=t+ability.armorBreak
    if(ability?.poison)v.poison={source:u,next:t+1,ticks:ability.poison,damage:raw*.1}
    const execute=ability?.execute&&v.hp/v.max<.35?1.4:1
    const elite=ability?.eliteBonus&&(v.boss||v.elite)?1+ability.eliteBonus:1
    this.damage(u,v,raw*execute*elite,{heavy,skill,ult,pierce:ability?.pierce})
    if(!v.hp)return
    if(u.chill)v.next=Math.max(t,v.next)+.65
    if(u.burn)v.poison={source:u,next:t+1,ticks:3,damage:raw*.12}
    if(stun||u.crush){
      v.stun=t+(stun||.65)
      v.cast=null
      v.until=t
    }
    if(v.counter>t&&u.hp)this.damage(v,u,v.atk*1.5,{counter:true})
  }
  roll(){
    this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0
    return this.seed/4294967296*100
  }
  damage(u,v,raw,flags){
    const t=this.time
    const critical=this.roll()<u.crit
    const magic=u.role==='Mage'||u.role==='Support'||u.damageType==='magic'
    const defense=magic?(v.magicDef??v.def):(v.physicalDef??v.def)*(v.exposedUntil>t?.7:1)*(1-(flags.pierce||0))
    const armor=100/(100+defense*2)
    let n=raw*armor*(critical?(u.criticalDamage??160)/100:1)
    if(v.markedUntil>t)n*=1.1
    if(v.shield>t)n*=1-(v.shieldReduction??.65)
    if(v.taunt>t)n*=.5
    if(!u.enemy&&this.stage.potion==='fury')n*=1.15
    if(v.armored&&v.broken<=t)n*=.48
    if(v.id===10&&v.enemy&&this.foes.some(m=>m.mend&&m.hp))n*=.3
    n=Math.min(v.hp,Math.max(1,Math.round(n)))
    if(v.barrier>0){
      const absorbed=Math.min(n,v.barrier)
      n-=absorbed;v.barrier-=absorbed
    }
    v.hp-=n
    u.total+=n
    if(v.enemy)this.aggro(v,u,n*u.threat/100)
    else v.energy=Math.min(100,v.energy+10)
    v.hit=t+.13
    const dir=Math.sign(v.x-u.x)||u.face
    const resistance=v.boss?.18:v.capacity?.5:1
    v.vx+=dir*resistance*(flags.heavy||flags.ult?260:80)
    this.event('hit',v,{n,critical,dir,source:u,color:u.color,...flags})
    if(!v.hp){
      v.cast=null
      this.animate(v,'defeat',.85)
      if(v.enemy)this.kills++
    }
  }


  use(id,ult=false){
    const h=living(this.allies).find(a=>a.id===id),t=this.time
    const foes=living(this.foes)
    if(this.result||!h||!foes.length||h.stun>t||h.busy>t)return false
    if(ult&&this.stage.type==='Sealed')return false
    if(ult?h.energy<100:h.mp<h.cost||t<h.cd)return false
    if(ult)h.energy=0
    else {h.mp-=h.cost;h.cd=t+h.cooldown}
    const key=ult?'ultimate':'active',ability=h.skillReferences[key]
    const target=h.role==='Archer'||ability.target==='weakest'?weakest(foes):this.target(h)
    const duration=ult?.74:.42
    h.busy=t+duration
    if(h.cast){h.cast=null;h.next=h.busy}
    this.animate(h,ult?'ultimate':'skill',duration,target)
    this.event(ult?'ultimate':'skill',h,{text:ult?h.ult:h.skill,dir:h.face,target})
    if(h.role==='Support'){
      for(const a of ult?living(this.allies):[weakest(this.allies)]){
        const raw=h[ability.scaling]*(1+h.healingBonus/100)*(1+.15*(h.skillLevels[key]-1))*ability.factor
        const n=Math.min(a.max-a.hp,Math.round(raw))
        a.hp+=n;h.healed+=n
        if(ult)a.buff=t+7
        for(const v of foes)this.aggro(v,h,n*.28)
        this.event('heal',a,{n,source:h,ult,color:'#74ffc5'})
      }
    }else if(h.role==='Tank'){
      if(ult){
        for(const a of living(this.allies)){
          a.shield=t+7+.3*(h.skillLevels.ultimate-1)
          a.shieldReduction=Math.min(.9,ability.factor*(1+h[ability.scaling]/100))
        }
      }else{
        if(ability.barrier)h.barrier=Math.round(h.max*ability.barrier*(1+h.shieldStrength/100))
        if(ability.recover){
          const n=Math.min(h.max-h.hp,Math.round(h.max*ability.recover))
          h.hp+=n;h.healed+=n
          this.event('heal',h,{n,source:h,color:'#74ffc5'})
        }
        if(ability.intercept||ability.protectWeakest){
          const ally=weakest(this.allies.filter(a=>a!==h))
          if(ally&&ability.intercept){
            ally.guard=h
            ally.guardedUntil=t+ability.intercept
          }else if(ally)ally.shield=Math.max(ally.shield,t+3)
        }
        h.taunt=t+5
        this.planDefense()
        for(const v of foes)if(v.focus===h)this.aggro(v,h,65)
        this.strike(h,target,ability.factor,{skill:true,delay:.2,travel:true})
      }
    }else{
      if(ability.counter)h.counter=t+ability.counter
      if(ability.parryBoost)h.parryReady=Math.max(t,h.parryReady-ability.parryBoost)
      if(ability.pull&&!target.boss)target.x+=Math.sign(h.x-target.x)*Math.min(ability.pull,Math.abs(h.x-target.x))
      if(ability.mark)target.markedUntil=t+ability.mark
      const group=h.role==='Mage'||(ult&&h.role!=='Assassin'&&!ability.single)
      const {hits,factor,stun}=ability
      for(const [index,v] of (group?foes:[target]).entries()){
        for(let k=0;k<hits;k++){
          this.strike(h,v,factor/hits,{
            skill:true,ult,stun,travel:h.role==='Archer'||(!group&&distance(h,v)>h.reach+20),
            delay:(ability.delay??(ult?.4:.14))+k*.16+index*.06
          })
        }
      }
    }
    return true
  }
  damageRanking(){
    return this.allies.map(({name,color,total,slot})=>({
      name,color,total,slot,dps:this.time?Math.round(total/this.time):0
    })).sort((a,b)=>b.total-a.total||a.slot-b.slot)
  }
  autoCast(){
    const heroes=living(this.allies)
    const wounded=weakest(heroes)
    const ready=heroes.filter(h=>h.stun<=this.time&&!h.cast&&!(h.busy>this.time)&&!(h.recover>this.time))
    const ultimate=this.stage.type!=='Sealed'&&ready.find(h=>h.energy>=100)
    const skill=ready.find(h=>{
      if(h.mp<h.cost||h.cd>this.time)return false
      if(h.role==='Support')return wounded.hp<wounded.max*.79
      if(h.role==='Tank')return this.time>1.1&&h.taunt<=this.time
      if(!h.ranged&&h.focus&&distance(h,h.focus)>h.reach+48)return false
      return true
    })
    const hero=ultimate||skill
    if(hero)this.use(hero.id,!!ultimate)
    this.nextAuto=this.time+(ultimate?1.18:skill?.39:.12)
  }
  check(){
    const type=this.stage.type,alive=living(this.foes)
    if(!living(this.allies).length||type==='Defense'&&this.allies.some(h=>!h.hp))this.result='Defeat'
    else if(type==='Survival'){
      if(this.time>=this.stage.duration)this.result='Victory'
      else if(!alive.length)this.foes=this.stage.ids.map((id,i)=>this.spawn(id,i))
    }else if(!alive.length||type==='Hunt'&&!alive.some(m=>m.id===3)
      ||type==='Elite Hunt'&&!alive.some(m=>m.elite)||type==='Retrieval'&&this.kills>=this.stage.quota
      ||type==='Silence'&&!alive.some(m=>m.mend)
      ||this.stage.boss&&!alive.some(m=>m.boss))this.result='Victory'
    if(!this.result&&this.time>=this.stage.duration)this.result='Defeat'
  }
  tick(){
    this.time+=TICK
    const t=this.time
    this.events=this.events.filter(e=>t-e.at<1.15)
    const boss=this.foes[0]
    if(boss.hp&&boss.nova&&t>=boss.nextPulse){
      boss.nextPulse+=boss.nova
      this.event('intercept',boss,{text:boss.id===10?'Frost nova':'Firestorm',color:'#ffce87'})
      for(const ally of living(this.allies)){
        this.damage(boss,ally,boss.atk*(boss.id===10?.58:.95),{})
        if(ally.hp&&boss.id===10){ally.stun=t+1;ally.cast=null}
      }
    }
    for(const v of [...this.foes,...this.allies]){
      const dot=v.poison
      if(v.hp&&dot?.ticks&&t>=dot.next){
        this.damage(dot.source,v,dot.damage,{})
        dot.next++;dot.ticks--
      }
    }
    const units=living([...this.allies,...this.foes])
    if(t>=this.nextPlan||this.foes.some(m=>m.hp&&!m.focus?.hp))this.planDefense()
    if(this.auto&&t>=this.nextAuto)this.autoCast()
    for(const u of units){
      u.prevX=u.x;u.prevY=u.y
      if(u.enemy){
        for(const [h,n] of u.threat)u.threat.set(h,n*(1-.17*TICK))
      }else u.mp=Math.min(u.maxMp,u.mp+u.regen*TICK)
      this.move(u)
    }
    this.separate(units)
    for(const u of units){
      if(u.busy>t)continue
      if(!u.cast)this.basic(u)
      else if(u.cast.release<=t)this.release(u)
    }
    this.shots=this.shots.filter(s=>{
      if(!s.u.hp&&t<s.at)return false
      if(t<s.impact)return true
      this.impact(s)
      return false
    })
    this.check()
  }
  step(dt){
    this.elapsed+=dt
    while(this.elapsed>=TICK&&!this.result){
      this.elapsed-=TICK
      this.tick()
    }
  }
}

