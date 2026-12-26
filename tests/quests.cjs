const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','quests','combat']
  .map(name=>readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n')
const {seed,decodeSave,questBook,claimQuests,refresh,countActivity,recordQuestBattle,stageFor,Battle,complete,
  summon,smith,brew,startMining,recallMiner,equipItem,definitions}=new Function(code+
  '\nreturn {seed,decodeSave,questBook,claimQuests,refresh,countActivity,recordQuestBattle,stageFor,Battle,complete,summon,smith,brew,startMining,recallMiner,equipItem,definitions}')()
const get=(p,id)=>questBook(p).find(q=>q.id===id)
test('Batch brewing charges the whole recipe and counts each potion atomically',()=>{
  const p=seed()
  Object.assign(p,{gold:3510,herbs:75,full:0})
  p.city[3]=2
  assert.equal(brew(p,'full',3),false)
  p.city[3]=3
  for(const n of [0,-1,1.5,NaN,Infinity,4])assert.equal(brew(p,'full',n),false)
  assert.deepEqual([p.gold,p.herbs,p.full],[3510,75,0])
  assert.ok(brew(p,'full',3))
  assert.deepEqual([p.gold,p.herbs,p.full,p.journal.total.brewed],[0,0,3,3])
})
const at=date=>new Date(date+'T12:00:00').getTime()
test('seven chapters of 5/8/4/3, unique IDs and locked chapter claims',()=>{
  const p=seed(),rows=questBook(p)
  assert.equal(new Set(rows.map(q=>String(q.id))).size,rows.length)
  for(let i=0;i<7;i++){
    assert.deepEqual(['Main','Side','Development','Challenge','Chest'].map(t=>rows.filter(q=>q.chapter===i&&q.type===t).length),[5,8,4,3,4])
    assert.equal(rows.filter(q=>q.chapter===i&&q.type==='Main'&&!q.locked).length,i?0:1)
  }
  assert.equal(get(p,'award-heroes-27').target,Object.keys(definitions).length)
  p.city[4]=1
  assert.deepEqual(claimQuests(p,'redrock-mineBuilt'),{})
  p.clear=10
  assert.ok(claimQuests(p,'redrock-mineBuilt').tomes)
})
test('Achievements pay only Diamonds, preserve old claims and never pay twice',()=>{
  const p=seed()
  p.gems=1234
  p.quests.push('award-kills-100')
  p.quests.push('award-heroes-27')
  countActivity(p,{kills:5000})
  const q=decodeSave(JSON.stringify(p))
  const awards=questBook(q).filter(row=>row.tab==='Achievements')
  assert.equal(awards.length,33)
  for(const row of awards)assert.deepEqual(Object.keys(row.loot),['gems'])
  assert.equal(awards.reduce((sum,row)=>sum+row.loot.gems,0),9400)
  assert.deepEqual(claimQuests(q,'award-kills-100'),{})
  assert.ok(get(q,'award-heroes-27').claimed)
  assert.deepEqual(claimQuests(q,'award-heroes-27'),{})
  assert.deepEqual(claimQuests(q,'award-kills-5000'),{gems:800})
  assert.equal(q.gems,2034)
  assert.deepEqual(claimQuests(decodeSave(JSON.stringify(q)),'award-kills-5000'),{})
})
test('Routine Diamond rewards scale by cleared bosses, replay by floor and Treasury by selected tier',()=>{
  const p=seed()
  for(const [i,daily] of [30,45,65,95,140,210,300].entries()){
    p.clear=i*10
    assert.equal(get(p,'daily-bonus').loot.gems,daily)
    assert.equal(get(p,'weekly-tasks').loot.gems,5*daily)
    assert.deepEqual(stageFor(p,1,1).ranges.gems,[[25,40],[38,60],[50,80],[63,100],[88,140],[125,200],[175,280]][i])
    assert.deepEqual(stageFor(p,1,1,1).ranges.gems,[25,40])
    if(i)assert.equal(stageFor(p,5).loot.gems,10)
  }
  p.treasuryWins=3;p.replayGems=5
  assert.deepEqual(stageFor(p,1,1).ranges.gems,[175,280])
  assert.equal(stageFor(p,60).loot.gems,undefined)
})
test('legacy milestone IDs, tonic, chest and claim all persist through reload',()=>{
  const old=seed()
  Object.assign(old,{clear:60,quests:[0,1,2,3,4,5,6,7,8,9],daily:[1],tonicClaimDate:old.date})
  const p=decodeSave(JSON.stringify(old))
  assert.ok(get(p,'greenveil-chest5').done)
  for(const id of [...old.quests,'daily-dungeons'])assert.deepEqual(claimQuests(p,id),{})
  assert.ok(claimQuests(p).gold)
  assert.equal(p.tonic,0)
  assert.deepEqual(claimQuests(decodeSave(JSON.stringify(p))),{})
})
test('five of seven daily goals count without claiming, Monday resets across year boundary',()=>{
  const p=seed()
  for(const date of ['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01']){
    refresh(p,at(date))
    assert.equal(get(p,'daily-bonus').done,false)
    countActivity(p,{wins:3,kills:30,parries:5,ultimates:5,stamina:40})
    assert.equal(claimQuests(p,'daily-bonus').gems,30)
    assert.deepEqual(claimQuests(p,'daily-bonus'),{})
  }
  assert.equal(claimQuests(p,'weekly-tasks').gems,150)
  refresh(p,at('2027-01-03'))
  assert.ok(get(p,'weekly-tasks').claimed)
  refresh(p,at('2027-01-04'))
  assert.equal(get(p,'weekly-tasks').value,0)
  assert.equal(get(p,'weekly-tasks').claimed,false)
  assert.equal(p.journal.total.kills,150)
})
test('real Tower victory credits the region, Daily and losses only advance applicable counters',()=>{
  const p=seed(true),s=stageFor(p,1),b=new Battle(p,s)
  b.step(122)
  assert.equal(b.result,'Victory')
  recordQuestBattle(p,b)
  complete(p,s)
  assert.equal(get(p,'greenveil-victories').value,1)
  assert.equal(p.journal.total.battleGold,s.loot.gold)
  const daily=new Battle(p,stageFor(p,1,0))
  daily.result='Victory'
  recordQuestBattle(p,daily)
  b.result='Defeat'
  recordQuestBattle(p,b)
  assert.equal(get(p,'greenveil-victories').value,1)
  assert.equal(get(p,'daily-wins').value,2)
  assert.equal(claimQuests(p,'daily-dungeons').tonic,1)
})
test('only paid crafts, summons and completed mining shifts count',()=>{
  const p=seed(),id=p.avatar
  assert.equal(summon(p,1).length,0)
  assert.equal(brew(p,'less'),false)
  Object.assign(p,{gems:100,ore:100,herbs:100,gold:10000})
  p.city[3]=p.city[4]=1
  assert.equal(summon(p,1).length,1)
  assert.ok(smith(p,'Warrior',0,0))
  assert.ok(equipItem(p,0,id))
  equipItem(p,0,null)
  assert.ok(brew(p,'less'))
  for(const n of [1,900000]){
    assert.ok(startMining(p,id,0,100))
    recallMiner(p,id,100+n)
  }
  for(const key of ['summons','crafted','equipped','brewed','shifts'])assert.equal(p.journal.total[key],1,key)
})
test('all 140 objectives and 28 chests can be completed and settled together',()=>{
  const p=seed(true)
  p.clear=70
  p.city.fill(4)
  const h=p.heroes[p.avatar]
  h.level=20;h.skillLevels.active=15;h.ascensionRank=6
  countActivity(p,{crafted:5,shifts:2,brewed:1,summons:1,equipped:6,setPieces:6})
  p.gear.push({owner:null,rarity:0})
  const allies=['Tank','Warrior','Mage','Archer','Support'].map(role=>({hp:1,role,originStar:1,drinks:0}))
  for(let chapter=0;chapter<7;chapter++){
    for(let n=0;n<10;n++){
      const stage=stageFor(p,chapter*10+(n<5?5:10))
      recordQuestBattle(p,{stage,allies:n===0?allies.slice(0,2):allies,result:'Victory',bonds:[{}],
        kills:4,parries:2,ultimates:n?3:0,breaks:+stage.boss,time:40})
    }
  }
  const journey=questBook(p).filter(q=>q.tab==='Journey')
  assert.equal(journey.length,168)
  assert.deepEqual(journey.filter(q=>!q.done).map(q=>q.id),[])
  assert.equal(journey.reduce((n,q)=>n+(q.loot.gems||0),0),15800)
  claimQuests(p)
  assert.ok(questBook(p).filter(q=>q.tab==='Journey').every(q=>q.claimed))
})
