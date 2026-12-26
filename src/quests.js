'use strict'
// Permanent IDs 0..9 are the original save indices. New IDs never depend on display order.
function recordQuestBattle(p,b){
  const {stage:s,allies:team}=b,won=b.result==='Victory',tower=s.dungeon<0
  const intact=won&&team.every(h=>h.hp>0),drinks=team.reduce((n,h)=>n+h.drinks,0)
  p.parries+=b.parries
  countActivity(p,{kills:b.kills,parries:b.parries,ultimates:b.ultimates,breaks:b.breaks,
    wins:+won,dungeons:+(won&&!tower),bosses:+(won&&tower&&s.boss),flawless:+intact,drinks})
  if(!tower||!won)return
  const r=questLog(p).regions[s.chapter]??={}
  const roles=new Set(team.map(h=>h.role))
  const flags={victories:1,foes:b.kills,casts:b.ultimates,blocks:b.parries,
    clean:+intact,dry:+!drinks,bonded:+!!b.bonds.length,full:+(team.length===5),
    diverse:+(roles.size>=3),rainbow:+(roles.size===5),rookie:+team.some(h=>h.originStar===1),
    swift:+(b.time<=45),duo:+(team.length<=2),noUlt:+!b.ultimates,
    ranged:+(roles.has('Archer')&&roles.has('Mage')),guard:+(roles.has('Tank')&&roles.has('Support')),
    elite:+(s.floor%10===5&&intact),boss:+s.boss,broken:+(s.boss&&b.breaks>0),
    bossDry:+(s.boss&&!drinks),perfect:+(s.boss&&intact),bossBond:+(s.boss&&!!b.bonds.length)}
  for(const [key,n] of Object.entries(flags))if(n)r[key]=(r[key]||0)+n
}
const routineWeekly=[
  ['dungeons','Dungeon Expedition','Win Daily dungeons',15,{tomes:12},'dailies'],
  ['bosses','Big Game','Win Tower boss battles',10,{shards:6},'boss'],
  ['tasks','Consistency','Complete Daily quests',25,{weeklyDiamonds:true},'qtab Daily'],
  ['stamina','Endurance','Spend stamina',300,{ore:20},'dailies'],
  ['shifts','Deep Veins','Collect finished mining shifts',5,{stone:30},'mine'],
  ['wins','Veteran','Win battles',30,{tomes:10}]
]
function dailyValue(p,key){
  const n=questLog(p).today[key]||0
  return key==='dungeons'?Math.max(n,p.daily.length):n
}
function completedDailies(p){
  return routineDaily.filter(([key,,,target])=>dailyValue(p,key)>=target).length
}
// Values are counts from victories in this region only.
const regionalGoals={
  victories:'Win battles',foes:'Defeat enemies in victories',casts:'Cast ultimates in victories',
  blocks:'Auto-parry hits in victories',clean:'Win with everyone alive',dry:'Win without drinking a potion',
  bonded:'Win with an active bond',full:'Win with five heroes',diverse:'Win with at least three classes',
  rainbow:'Win with five different classes',rookie:'Win with a 1★ hero',swift:'Win within 45 seconds',
  duo:'Win with at most two heroes',noUlt:'Win without casting an ultimate',
  ranged:'Win with an Archer and a Mage',guard:'Win with a Tank and a Support',
  elite:'Clear the fifth floor of this chapter with everyone alive',boss:'Defeat the chapter boss',
  broken:'Break the chapter boss and win',bossDry:'Defeat the chapter boss without drinking a potion',
  perfect:'Defeat the chapter boss with everyone alive',bossBond:'Defeat the chapter boss with an active bond'
}
const chapterMissions=[
  {
    lore:'A trail of broken branches leads away from the city landing.',
    side:[['foes',10],['casts',5],['victories',5],['clean',1],['dry',2],['summons',1],['parries',3,2],['gear',1,1]],
    develop:[['level',5],['crafted',1],['hall',2],['skill',2]],
    challenge:[['duo',1],['elite',1],['noUlt',1]]
  },{
    lore:'The watch bells of Redrock have fallen silent. Fresh tracks cross the pass.',
    side:[['foes',20],['casts',8],['blocks',6],['full',1],['diverse',2],['clean',2],['dry',3],['boss',2]],
    develop:[['mineBuilt',1],['equipped',3],['brewed',1],['smith',2]],
    challenge:[['swift',2],['rookie',3],['bossDry',1]]
  },{
    lore:'A thread of silver silk runs deep into the cave, humming like a bowstring.',
    side:[['bonded',2],['guard',1],['diverse',3],['foes',25],['casts',10],['clean',3],['full',3],['boss',2]],
    develop:[['setPieces',2],['level',15],['shifts',2],['skill',4]],
    challenge:[['rainbow',1],['broken',1],['elite',1]]
  },{
    lore:'Frost seals the sanctuary doors from the inside. A faint light moves behind the ice.',
    side:[['ranged',2],['bonded',3],['dry',4],['casts',15],['blocks',10],['foes',30],['guard',2],['boss',2]],
    develop:[['hall',3],['skill',6],['equipped',5],['ascension',1]],
    challenge:[['bossBond',1],['clean',5],['swift',3]]
  },{
    lore:'Beneath the ash, old forge marks point toward the crater.',
    side:[['foes',35],['diverse',5],['blocks',12],['casts',18],['bonded',4],['clean',4],['dry',4],['boss',3]],
    develop:[['smith',3],['setPieces',3],['crafted',5],['skill',8]],
    challenge:[['elite',1],['bossDry',1],['rainbow',2]]
  },{
    lore:'The last stair ends at a gate bearing the same crest as the Floating City.',
    side:[['full',5],['casts',20],['blocks',15],['diverse',6],['bonded',5],['clean',5],['guard',3],['boss',3]],
    develop:[['hall',4],['equipped',6],['setPieces',5],['skill',10]],
    challenge:[['broken',1],['perfect',1],['swift',4]]
  },{
    lore:'A black-tipped feather lands on the map. A golden line leads to Fallen Celestia.',
    side:[['full',5],['casts',25],['blocks',20],['diverse',6],['bonded',5],['clean',5],['guard',4],['boss',3]],
    develop:[['smith',4],['skill',15],['ascension',6],['setPieces',6]],
    challenge:[['elite',1],['broken',1],['perfect',1]]
  }
]
const accountGoals={
  level:['Growing Stronger','Reach hero level','heroes'],skill:['Ancient Knowledge','Reach skill level','heroes'],
  ascension:['Beyond Limits','Reach Ascension rank','heroes'],equipped:['Battle Ready','Equip core slots on one hero','gear'],
  setPieces:['Matching Steel','Equip pieces of one Epic set on a hero','gear'],
  hall:['A Growing City','Reach Town Hall level','site 0'],smith:['Forge Master','Reach Blacksmith level','site 2'],
  mineBuilt:['Into the Depths','Build the Arcane Mine','site 4'],
  crafted:['At the Anvil','Craft equipment','forge'],brewed:['Herbal Remedy','Brew a potion','alchemy'],
  shifts:['Hardworking Hands','Collect finished mining shifts','mine'],summons:['A New Companion','Summon a hero','summon'],
  parries:['Blade Master','Auto-parry hits','challenge'],gear:['Armed for Battle','Own equipment','gear']
}
function accountValues(p){
  const heroes=Object.values(p.heroes),t=questLog(p).total
  const best=read=>Math.max(0,...heroes.map(read))
  return {...t,parries:p.parries,wins:p.wins,heroes:heroes.length,gear:p.gear.length,
    level:best(h=>h.level),skill:best(h=>Math.max(...Object.values(h.skillLevels))),
    ascension:best(h=>h.ascensionRank),hall:p.city[0],smith:p.city[2],mineBuilt:p.city[4],
    maxed:p.city.filter(n=>n>=4).length,
    equipped:Math.max(t.equipped||0,best(h=>h.equipmentIds.slice(0,6).filter(id=>id!==null).length)),
    setPieces:Math.max(t.setPieces||0,best(h=>Math.max(...Object.values(setProgress(p.gear.filter(g=>g.owner===h.instanceId)).counts))))}
}
const achievements=[
  ['kills','Monster Slayer','Defeat enemies',[100,500,1000,5000]],
  ['parries','Iron Defense','Auto-parry hits',[50,250,1000]],
  ['heroes','Star Collector','Own different heroes',[5,10,20,Object.keys(definitions).length],'summon'],
  ['battleGold','Millionaire','Earn gold from battle victories',[100000,500000,1000000],'dailies'],
  ['crafted','Master Blacksmith','Craft equipment',[10,50,100],'forge'],
  ['wins','Seasoned Explorer','Win battles',[25,100,500,1000]],
  ['maxed','City Architect','Max out buildings',[3,6,9],'city'],
  ['bosses','Boss Hunter','Win Tower boss battles',[10,50,250],'boss'],
  ['flawless','Unbreakable','Win with everyone alive',[10,50,100]],
  ['breaks','Crushing Blow','Trigger Break',[5,25,100],'boss']
]
function questBook(p){
  const log=questLog(p),values=accountValues(p),book=[]
  function add(tab,id,name,desc,value,target,loot,go='challenge',extra={}){
    const claims=tab==='Daily'?log.today.claimed:tab==='Weekly'?log.week.claimed:p.quests
    const claimed=claims.includes(id)||(id==='daily-dungeons'&&p.tonicClaimDate===p.date)
    const done=claimed||(!extra.locked&&value>=target)
    book.push({tab,id,name,desc,value:done?target:Math.min(value,target),target,loot,go,claims,claimed,done,...extra})
  }
  for(const [i,set] of epicSets.entries()){
    const start=i*10,config=chapterMissions[i],r=log.regions[i]||{},prefix=set.id+'-'
    const locked=p.clear<start
    const rows=book.length
    for(const offset of [1,3,5,8,10]){
      const floor=start+offset,boss=offset===10
      const id=boss?(i===6?'eclipse-floor70':4+i):floor===1?0:floor===5?3:prefix+'floor'+floor
      const loot=boss?{[set.theme.material]:i===0?3:2,...(i===0?{shards:8}:{gems:diamondRewards.bossQuest[i]})}:
        floor===1?{gold:600,gems:50,tonic:1}:floor===5?{stone:30,gems:200}:{gold:200*(i+1)}
      const previous={1:0,3:1,5:3,8:5,10:8}[offset]
      add('Journey',id,floor===1?'First Steps':floor===5?'Forest Watch':floors[floor-1][0],
        'Clear floor '+floor,p.clear,floor,loot,'challenge',{chapter:i,type:'Main',locked:p.clear<start+previous,requires:start+previous})
    }
    for(const [type,missions] of [['Side',config.side],['Development',config.develop],['Challenge',config.challenge]]){
      for(const [key,target,legacy] of missions){
        const account=accountGoals[key],id=legacy??prefix+key
        const floor=start+(key==='elite'?5:['boss','broken','bossDry','perfect','bossBond'].includes(key)?10:1)
        const loot=id===1?{ore:10,shards:4}:id===2?{tomes:6}:type==='Challenge'?{shards:2+i}:type==='Development'?{tomes:3+i}:{ore:2+i,stone:2+i}
        add('Journey',id,account?.[0]||regionalGoals[key],account?.[1]||set.theme.name,
          account?values[key]||0:r[key]||0,target,loot,account?.[2]||'browse '+Math.min(floor,nextFloor(p)),{chapter:i,type,locked})
      }
    }
    const done=book.slice(rows).filter(q=>q.done&&!q.locked).length
    for(const [n,loot] of [[5,{gold:500*(i+1),stone:10}],[10,{tomes:10+i,shards:3}],[15,{gems:diamondRewards.chest[i]}],[20,{[set.theme.material]:2,gems:2*diamondRewards.chest[i]}]]){
      add('Journey',prefix+'chest'+n,'Chapter chest','Complete Journey quests',done,n,loot,'quests',{chapter:i,type:'Chest',locked})
    }
  }
  const dailyDiamonds=diamondRewards.daily[clearedChapters(p)]
  for(const [tab,entries] of [['Daily',routineDaily],['Weekly',routineWeekly]]){
    for(const [key,name,desc,target,loot,go] of entries){
      const value=tab==='Daily'?dailyValue(p,key):key==='tasks'?(log.week.tasks||0)+completedDailies(p):log.week[key]||0
      add(tab,tab.toLowerCase()+'-'+key,name,desc,value,target,loot.weeklyDiamonds?{gems:5*dailyDiamonds}:loot,go)
    }
  }
  add('Daily','daily-bonus','Daily chest','Complete any 5 Daily quests',completedDailies(p),5,{gems:dailyDiamonds,tomes:3},'qtab Daily')
  for(const [key,name,desc,tiers,go] of achievements){
    tiers.forEach((n,i)=>{
      // The roster can grow, but a claimed Star Collector IV must keep its original save ID.
      const id=key==='heroes'&&i===3?'award-heroes-27':'award-'+key+'-'+n
      add('Achievements',id,name+' · '+(i+1),desc,values[key]||0,n,{gems:diamondRewards.achievement[i]},go)
    })
  }
  return book
}
const canClaimQuest=q=>q.done&&!q.claimed&&!q.locked
function claimQuests(p,id='all'){
  const loot={}
  for(const q of questBook(p)){
    if(!canClaimQuest(q)||(id!=='all'&&String(q.id)!==String(id)))continue
    q.claims.push(q.id)
    if(q.id==='daily-dungeons')p.tonicClaimDate=p.date
    for(const [key,n] of Object.entries(q.loot))loot[key]=(loot[key]||0)+n
  }
  reward(p,loot)
  return loot
}
