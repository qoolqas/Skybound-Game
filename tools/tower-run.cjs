'use strict'
// Run with node tools/tower-run.cjs [number of paired seeds] [mail|adapt|prepared|cheap] [double-gems] > runs.json
const fs=require('node:fs')
const source=name=>fs.readFileSync(__dirname+'/../src/'+name+'.js','utf8')
const code=['originals','roster','characters','tower','economy','model','quests','combat'].map(source).join('\n')
// Use the same quest predicates and rewards as the live menu.
const menu=source('app')
const gift=menu.match(/case 'gift'.*?reward\(p,({gold:\d+,gems:\d+})/)[1]
const run=new Function(code+'\nreturn function campaign(seedId,style,craft,mail,prepared,doubleGems){\nconst gift='+gift+'\n'+String.raw`
  const p=seed(),rows=[]
  const saveForWeapons=prepared&&style!=='cheap'
  p.autoBattle=true
  if(mail){reward(p,gift);p.mail=true}
  // Independent streams keep summon rolls paired when farming routes diverge.
  function rng(x){return ()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296)}
  const pull=rng(seedId*7919),daily=rng(seedId*3571),lootRoll=rng(seedId*6311)
  const plans={
    mixed:['Tank','Warrior','Archer','Mage','Support'],
    burst:['Warrior','Assassin','Archer','Mage','Mage'],
    guard:['Tank','Warrior','Archer','Support','Support']
  }
  let now=new Date(2026,0,5,8).getTime(),pulls=0,rests=0
  p.regen=now;p.date=day(now)
  const def=id=>definitionOf(p,id)
  const ids=()=>party(p).filter(id=>id!==null)
  const value=g=>!g?0:g.rarity===2?2+epicSet(g).tier:1+g.rarity
  // Optional stress test only. Duplicate earned gems once, excluding unspent change.
  let change=0
  function prepare(){
    claimQuests(p)
    if(doubleGems)p.gems+=p.gems-change
    while(p.gems>=100){summon(p,1,pull);pulls++}
    change=p.gems
    const available=Object.values(p.heroes).map(h=>h.instanceId)
    const score=id=>def(id).originStar*8+p.heroes[id].level
    available.sort((a,b)=>score(b)-score(a))
    const take=i=>available.splice(i,1)[0]
    const plan=style==='cheap'?'mixed':style==='adapt'?(p.clear>=45?'mixed':'burst'):style
    const lineup=plans[plan].map(role=>{
      const i=available.findIndex(id=>def(id).class===role)
      return i<0?null:take(i)
    })
    p.parties[0]=lineup.map((id,i)=>{
      if(id!==null||!available.length)return id
      const front=available.findIndex(k=>['Tank','Warrior','Assassin'].includes(def(k).class))
      return take(i<2&&front>=0?front:0)
    })
    const team=ids()
    for(const id of team){
      const h=p.heroes[id]
      while(resonate(p,id)){}
      if(h.level>=capFor(h))ascend(p,id)
    }
    for(const key of ['active','ultimate','passive'])for(const id of team)trainSkill(p,id,key)
    if(prepared&&p.city[2]<(p.clear<30?2:3)){
      // Prioritize the smith at the F10 and F30 milestones.
      if(p.city[1]<1)buildSite(p,1)
      if(p.city[3]<1)buildSite(p,3)
      if(p.city[0]<3)buildSite(p,0)
      buildSite(p,2)
    }else for(const i of [1,5,6,2,0,3,8]){
      if(prepared&&p.clear>=10&&p.gold<2500)break
      if(i===6)expandCity(p,1)
      buildSite(p,i)
    }
    p.gear.forEach((g,i)=>{
      if(g.owner!==null&&!team.includes(g.owner))equipItem(p,i,null)
      if(g.owner!==null)return
      const wearer=team.find(id=>canEquip(p,g,id)&&value(p.gear[p.heroes[id].equipmentIds[g.slot]])<value(g))
      if(wearer!==undefined)equipItem(p,i,wearer)
    })
    if(!craft)return
    for(const set of [...epicSets].reverse()){
      if(prepared&&set.tier!==Math.floor(p.clear/10))continue
      if(!p[set.theme.material])continue
      // Save for the planned recipe instead of spending each small ore gain on boots.
      // Give damage dealers first choice when pushing a new region.
      const priority=saveForWeapons?[...team].sort((a,b)=>Number(['Tank','Support'].includes(def(a).class))-Number(['Tank','Support'].includes(def(b).class))):team
      for(const slot of [0,1,3,4,2,5])for(const id of priority){
        if(!p[set.theme.material])break
        if(value(p.gear[p.heroes[id].equipmentIds[slot]])>=2+set.tier)continue
        if(smith(p,def(id).class,slot,2,set.id))equipItem(p,p.gear.length-1,id)
        else if(saveForWeapons)return
      }
    }
    if(prepared&&(p.clear<20||p.ore<45))return
    if(p.gold>=1600)for(const slot of [0,1,3,4,2,5])for(const id of team){
      if(p.gold<1600||p.heroes[id].equipmentIds[slot]!==null)continue
      if(smith(p,def(id).class,slot,p.city[2]>=2?1:0))equipItem(p,p.gear.length-1,id)
    }
  }
  // Repeat the winning loadout with a single change. Never spend on the live account.
  function compare(entry,s){
    function won(change){
      const copy=structuredClone(entry)
      change(copy)
      const replay=new Battle(copy,s)
      replay.step(s.duration+1)
      return replay.result==='Victory'
    }
    return {
      noGear:won(q=>q.gear.forEach((g,i)=>equipItem(q,i,null))),
      rare:won(q=>q.gear.forEach((g,i)=>{if(g.slot>=6)equipItem(q,i,null);else if(g.rarity===2){g.rarity=1;delete g.setId}})),
      untrained:won(q=>ids().forEach(id=>q.heroes[id].skillLevels={active:1,ultimate:1,passive:1})),
      lower:won(q=>ids().forEach(id=>q.heroes[id].level=Math.max(1,Math.floor(q.heroes[id].level*.8)))),
      noPotion:won(q=>{if(s.potion)q[s.potion]=0})
    }
  }
  function fight(s){
    refresh(p,now)
    if(s.dungeon<0&&exhausted(p,now)){now+=towerRestMs;rests++;refresh(p,now)}
    if(s.dungeon>=0){
      if(p.energy===120)p.regen=now
      if(!pay(p,{energy:s.cost}))throw Error('stamina')
      countActivity(p,{stamina:s.cost})
      p.lastDailyEncounter=s.encounter
    }
    if(prepared&&s.boss){
      const key=p.city[3]>=3?'full':p.city[3]===2?'half':'less'
      while(p[key]<5&&brew(p,key)){}
      if(p[key]){s.potion=key;s.threshold=20}
    }
    const entry=prepared&&s.boss&&s.first?structuredClone(p):null
    const b=new Battle(p,s)
    recordFatigue(p,b,false,now)
    b.step(122)
    now+=Math.ceil(b.time*1000)
    recordFatigue(p,b,true,now)
    recordQuestBattle(p,b)
    if(b.result==='Victory'){
      if(entry)b.comparison=compare(entry,s)
      complete(p,s,s.dungeon<0?lootRoll:daily)
    }
    return b
  }
  function snapshot(){
    const team=ids(),gear=p.gear.filter(g=>team.includes(g.owner))
    return {heroes:team.map(id=>def(id).name),levels:team.map(id=>p.heroes[id].level),
      smith:p.city[2],skills:team.map(id=>p.heroes[id].skillLevels.active),
      epic:gear.filter(g=>g.rarity===2&&g.slot<6).map(g=>epicSet(g).floor),
      gear:[0,1,2].map(r=>gear.filter(g=>g.rarity===r).length),power:power(p),pulls}
  }
  prepare()
  for(let floor=1;floor<=lastFloor;floor++){
    const row={floor,first:snapshot(),loss:0,farm:0,prepWins:0}
    rows.push(row)
    if(prepared&&floor>=20&&floor%10===0){
      // Try to supply three current pieces from legitimate replays before pushing.
      row.prep=0
      while(row.prep<5&&snapshot().epic.filter(n=>n===floor-10).length<3){
        const previous=stageFor(p,floor-10)
        const cost=recipe(0,2,epicSets[previous.chapter].id,p.city[2])
        const farm=p[previous.theme.material]>=cost[previous.theme.material]?stageFor(p,floor-1):previous
        row.prep++
        const result=fight(farm)
        if(result.result==='Victory')row.prepWins++
        prepare()
        if(result.result!=='Victory')break
      }
    }
    for(;;){
      const entry=snapshot(),b=fight(stageFor(p,floor))
      const info={seconds:+b.time.toFixed(1),alive:living(b.allies).length,
        enemy:Math.round(100*living(b.foes).reduce((n,u)=>n+u.hp,0)/b.foes.reduce((n,u)=>n+u.max,0))}
      if(b.result==='Victory'){row.win={...entry,...info,comparison:b.comparison};prepare();break}
      if(!row.fail){
        row.fail=info
        info.ko=b.allies.filter(h=>!h.hp).map(h=>h.name)
        if(b.time>=b.stage.duration){
          // Same entry and combat seed. Discard all rewards and mutations.
          const probe=new Battle(structuredClone(p),{...b.stage,duration:b.stage.duration+60})
          probe.step(b.stage.duration+61)
          if(probe.result==='Victory')info.extended=+probe.time.toFixed(1)
        }
      }
      if(++row.loss>=120||!p.clear)return {seedId,style,craft,mail,rests,rows}
      prepare()
      // One farm attempt per failed push. Prefer boss replays for materials.
      const milestone=Math.floor(p.clear/10)*10
      const replay=milestone&&row.loss%3===1?milestone:p.clear
      const s=row.loss%3===2&&p.energy>=dailyCost?
        stageFor(p,1,Math.floor(row.loss/3)%2,dailyTier(p),daily):stageFor(p,replay)
      const farm=fight(s)
      if(farm.result==='Victory')row.farm++
      prepare()
    }
  }
  return {seedId,style,craft,mail,rests,rows}
}`)()
const results=[]
const adaptive=process.argv[3]==='adapt'
const firstSeed=Number(process.env.TOWER_FIRST_SEED||(adaptive?4:1))
for(let i=firstSeed;i<=Number(process.argv[2]||1);i++)
  for(const style of adaptive?['adapt']:process.argv[3]==='cheap'?['cheap']:process.argv[3]==='prepared'?['mixed']:['mixed','burst','guard'])
    for(const craft of ['prepared','cheap'].includes(process.argv[3])?[true]:[false,true])
      results.push(run(i,style,craft,process.argv[3]==='mail',['prepared','cheap'].includes(process.argv[3]),process.argv[4]==='double-gems'))
console.log(JSON.stringify(results))
