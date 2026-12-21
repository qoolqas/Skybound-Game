const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat','defeat']
  .map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')
const {seed,Battle,stageFor,defeatAdvice,grantHero,equipItem,party}=new Function(code+
  '\nreturn {seed,Battle,stageFor,defeatAdvice,grantHero,equipItem,party}')()
function setup(floor,full=true){
  const p=seed(full)
  p.clear=floor-1
  p.autoBattle=true
  const b=new Battle(p,stageFor(p,floor))
  return {p,b}
}
function timeout(b){
  b.time=b.stage.duration;b.check()
  assert.equal(b.result,'Defeat')
}
function wipe(b){
  for(const h of b.allies)b.damage(b.foes[0],h,1e7,{})
  b.check()
}
const tip=(report,label)=>report.tips.find(t=>t.label===label)

test('Timeout still recommends a weapon when two pieces of armor cap the boss bonus',()=>{
  const {p,b}=setup(50)
  p.city[2]=3
  for(const id of party(p).filter(id=>id!==null))for(const slot of [2,5]){
    p.gear.push({role:'Tank',slot,owner:null,rarity:2,setId:'moonfrost'})
    equipItem(p,p.gear.length-1,id)
  }
  const battle=new Battle(p,b.stage)
  timeout(battle)
  const item=tip(defeatAdvice(p,battle),'Forge').recipe
  assert.equal(item.slot,0)
  assert.equal(item.setId,'moonfrost')
})

test('Defense records the first casualty, not a wipe, without changing the player',()=>{
  const {p,b}=setup(4,false)
  b.step(121)
  const before=structuredClone(p)
  b.events=[]
  const report=defeatAdvice(p,b)
  assert.equal(report.cause,'Defense failed')
  assert.match(report.detail,/Dain fell .*Goblin/)
  assert.match(tip(report,'Summon').text,/2\/5/)
  assert.equal(tip(report,'Alchemy').command,'prepare')
  assert.equal(report.tips.length,3)
  assert.deepEqual(p,before)
})
test('Blitz timeout uses remaining enemies, offensive gear and an affordable skill',()=>{
  const {p,b}=setup(48)
  b.allies[1].total=1500
  timeout(b)
  const report=defeatAdvice(p,b)
  assert.match(report.detail,/4 enemies remained/)
  assert.equal(report.cause,'Time ran out')
  assert.equal(tip(report,'Forge').recipe.slot,0)
  assert.equal(tip(report,'Skills').command,'hero '+b.allies[1].id)
  assert.doesNotMatch(report.detail,/fell/)
})
test('Failed ward and actual KO sources outlive transient effects, taunt cannot stop a pulse',()=>{
  const {p,b}=setup(60)
  p.city[2]=3
  const boss=b.foes[0]
  boss.wardActive=true;boss.nextPulse=0
  for(const h of b.allies)h.hp=1
  b.tick()
  b.events=[]
  const report=defeatAdvice(p,b)
  assert.match(report.detail,/2× Crown Pulse/)
  assert.match(report.detail,/ward doubled/)
  assert.match(report.detail,/Final blow/)
  assert.equal(tip(report,'Forge').recipe.setId,'ashen')
  assert.match(tip(report,'Forge').text,/Replay Floor 50/)
  assert.equal(tip(report,'Formation'),undefined)
})
test('A compatible unused Epic beats crafting, wrong roles and worn pieces are ignored',()=>{
  const {p,b}=setup(20)
  p.gear.push({slot:1,role:'Assassin',owner:null,rarity:2,setId:'greenveil'},
    {slot:0,role:'Tank',owner:null,rarity:2,setId:'greenveil'})
  wipe(b)
  assert.equal(tip(defeatAdvice(p,b),'Equip').command,'equip 2')
  equipItem(p,1,2)
  const replay=new Battle(p,b.stage)
  wipe(replay)
  const report=defeatAdvice(p,replay)
  assert.equal(tip(report,'Equip'),undefined)
  assert.equal(tip(report,'Blacksmith').command,'site 2')
})
test('Missing Support uses a free reserve or a stocked potion, never a busy hero',()=>{
  const {p,b}=setup(30,false)
  const aria=grantHero(p,'original-aria')
  p.half=3
  wipe(b)
  assert.match(tip(defeatAdvice(p,b),'Formation').text,/Aria/)
  aria.mine={index:0}
  const report=defeatAdvice(p,b)
  assert.doesNotMatch(tip(report,'Formation').text,/Aria/)
  assert.equal(tip(report,'Potions').command,'brief')
  delete aria.mine
  aria.fatigue=100;aria.restUntil=5000
  assert.doesNotMatch(tip(defeatAdvice(p,b,3000),'Formation').text,/Aria/)
})
test('Level gaps, caps and locked skills produce different advice',()=>{
  const {p,b}=setup(34)
  timeout(b)
  const team=party(p).filter(id=>id!==null).map(id=>p.heroes[id])
  for(const h of team)h.level=12
  team[2].level=3
  assert.match(tip(defeatAdvice(p,b),'Hero').text,/9 levels/)
  for(const h of team)h.level=30
  assert.match(tip(defeatAdvice(p,b),'Ascend').text,/cap/)
  for(const h of team){
    h.level=10
    h.skillLevels={active:15,ultimate:15,passive:15}
  }
  assert.equal(tip(defeatAdvice(p,b),'Skills'),undefined)
})
test('Sealed excludes ultimate upgrades and can suggest farming missing tomes',()=>{
  const {p,b}=setup(18)
  p.tomes=0
  timeout(b)
  for(const h of b.allies)h.skillLevels.active=h.skillLevels.passive=15
  assert.equal(tip(defeatAdvice(p,b),'Skills'),undefined)
  b.allies[1].skillLevels.active=1
  assert.match(tip(defeatAdvice(p,b),'Skills').text,/Material/)
})
test('Level-locked skill upgrades show the unlock level instead of spending tomes',()=>{
  const {p,b}=setup(34)
  for(const h of b.allies)Object.assign(h.skillLevels,{active:3,ultimate:3,passive:3})
  timeout(b)
  const report=defeatAdvice(p,b)
  assert.match(tip(report,'Hero').text,/Lv. 1 to Lv. 5 to unlock/)
  assert.equal(tip(report,'Skills'),undefined)
})
test('A KO from a pulse is not blamed on the frontline or a missing taunt',()=>{
  const {p,b}=setup(60)
  b.damage(b.foes[0],b.allies[2],1e6,{pulse:true})
  b.events=[]
  b.time+=15
  for(const h of b.allies.filter(h=>h.hp))b.damage(b.foes[0],h,1e6,{attackName:'Iron Slash'})
  b.check()
  const report=defeatAdvice(p,b)
  assert.match(report.detail,/Crown Pulse.*Iron Slash/)
  assert.match(report.detail,/party heal/)
  assert.doesNotMatch(JSON.stringify(report),/taunt/)
})
test('Survival reports missing seconds, and a flanker KO suggests taunt',()=>{
  const {p,b}=setup(5)
  b.time=20
  b.damage(b.foes.find(m=>m.flanker),b.allies[2],1e6,{})
  for(const h of b.allies.filter(h=>h.hp))b.damage(b.foes[0],h,1e6,{})
  b.check()
  const report=defeatAdvice(p,b)
  assert.match(report.detail,/10.0s short/)
  assert.match(tip(report,'Formation').text,/taunt/)
})
test('Daily uses its own objective and never asks for boss gear, victories stay untouched',()=>{
  const p=seed(true)
  const b=new Battle(p,stageFor(p,1,0,1,()=>.26))
  assert.equal(defeatAdvice(p,b),null)
  timeout(b)
  const report=defeatAdvice(p,b)
  assert.match(report.detail,/0\/2 collected/)
  assert.doesNotMatch(JSON.stringify(report),/Epic|ward/)
  b.result='Victory'
  assert.equal(defeatAdvice(p,b),null)
})
