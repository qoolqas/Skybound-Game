const {test}=require('node:test')
const assert=require('node:assert/strict')
const {seed,stageFor,complete,gearIcon,decodeSave,stats,smith,recipe,dismantle,equipItem,Battle,questLog}=require('../tools/equipment.cjs')
function win(p,floor,...values){
  const stage=stageFor(p,floor)
  complete(p,stage,()=>values.shift()??0)
  return stage
}
test('Late bosses reward current sets even when high rarity heroes are available',()=>{
  const {teams,run}=require('../tools/equipment.cjs')
  for(const [floor,level,skill,current] of [[50,35,8,4],[60,42,11,5]]){
    for(const team of teams){
      for(const tier of [-1,0,1])assert.equal(run(team,floor,tier,null,false,level,skill),null)
    }
    for(const team of [teams[0],teams[5],teams[6]]){
      assert.ok(run(team,floor,current,null,false,level,skill)>0)
    }
  }
})

test('Overleveling alone cannot carry the elite lineup past F50 with starter equipment',()=>{
  const {teams,run}=require('../tools/equipment.cjs')
  for(const tier of [-1,0,1])assert.equal(run(teams[6],50,tier,null,false,45,11),null)
  assert.ok(run(teams[6],50,4,null,false,45,11)>0)
})
test('Boss resistance only affects the wearer hitting the boss and uses the best core tier',()=>{
  const p=seed(),id=p.avatar
  function hit(floor){
    const b=new Battle(p,stageFor(p,floor)),h=b.allies[0],[boss,guard]=b.foes
    h.crit=0;h.instinct=null
    const lost=[boss,guard].map(target=>{
      target.def=0;target.armored=false
      const hp=target.hp
      b.damage(h,target,100,{})
      return hp-target.hp
    })
    return [h.bossResistance,...lost]
  }
  assert.deepEqual(hit(30),[0,100,100])
  assert.deepEqual(hit(50),[40,60,100])
  p.gear.push({owner:id,slot:7,rarity:2,setId:'skyward'})
  assert.deepEqual(hit(50),[40,60,100])
  p.gear.push({owner:id,slot:2,rarity:2,setId:'redrock'})
  assert.deepEqual(hit(50),[20,80,100])
  p.gear.push({owner:id,slot:3,rarity:2,setId:'fanghollow'})
  assert.deepEqual(hit(50),[0,100,100])
  assert.deepEqual(hit(60),[20,80,100])
})
test('v7 preserves owners, bag, old art, stable rolls and universal targets',()=>{
  const p=seed(true)
  p.version=7
  p.targets=['forge:1:6:0:2:3','forge:3:3:0:2:4','item:ore:10']
  for(const h of Object.values(p.heroes))h.equipmentIds.length=7
  p.gear=['Warrior','Archer','Tank','Mage','Support','Assassin'].map((role,i)=>
    ({slot:6,owner:i===5?null:i,role,rarity:i%3,setId:'ashen'}))
  const raw=JSON.stringify(p),q=decodeSave(raw)
  assert.deepEqual(q.targets,['forge:0:3:0:2:4','item:ore:10'])
  assert.deepEqual(q.gear.map(gearIcon),[17,17,16,16,16,16])
  q.gear.forEach((g,i)=>{
    assert.equal(g.owner,p.gear[i].owner)
    if(g.owner!==null)assert.equal(q.heroes[g.owner].equipmentIds[g.slot],i)
    assert.equal(Object.keys(g.substat).length,1)
  })
  assert.deepEqual(decodeSave(raw).gear,q.gear)
  assert.deepEqual(decodeSave(JSON.stringify(q)),q)
})
test('Tower chance boundaries, first clear plus independent replay rolls, Daily exclusion',()=>{
  for(const [floor,chance] of [[3,.02],[15,.03],[60,.05]]){
    const p=seed()
    const s=win(p,floor,chance-.00001,.499)
    assert.equal(s.accessory.slot,6)
    assert.equal(p.gear.length,2)
    assert.ok(s.drop.slot<6)
    assert.equal(win(p,floor,chance).accessory,null)
    const replay=win(p,floor,0,.5)
    assert.equal(replay.drop,null)
    assert.equal(replay.accessory.slot,7)
    assert.equal(replay.accessory.setId,s.accessory.setId)
    complete(p,stageFor(p,1,0,1,()=>0),()=>0)
    assert.equal(p.gear.length,3)
  }
})
test('Pair and rolled stats reach battle separately from boss gear, core quests and set bonuses',()=>{
  const p=seed(),id=p.avatar
  win(p,50,0,0,.99)
  win(p,50,0,.5,.99)
  const before=stats(p,id)
  for(const i of [1,2])assert.ok(equipItem(p,i,id))
  const s=stats(p,id)
  assert.equal(s.pair,'ashen')
  assert.equal(s.sets.ashen,0)
  assert.equal(s.cooldownReduction,7.5)
  assert.equal(s.hp-before.hp,380)
  assert.equal(s.atk-before.atk,18)
  assert.equal(s.magicDef-before.magicDef,11)
  assert.equal(questLog(p).total.equipped,0)
  const b=new Battle(p,stageFor(p,60)).allies[0]
  assert.equal(b.bossGear,0)
  assert.equal(b.cooldown,5*.925)
  assert.deepEqual(stats(decodeSave(JSON.stringify(p)),id),s)
  equipItem(p,2,null)
  assert.equal(stats(p,id).pair,null)
})
test('Only spare unlocked core copies yield ore and reindex all remaining gear',()=>{
  const p=seed()
  Object.assign(p,{clear:10,gold:50000,ore:500,acorns:4})
  p.city[2]=4
  for(const slot of [6,7]){
    assert.equal(recipe(slot,2),null)
    assert.equal(smith(p,'Tank',slot,2),false)
  }
  for(const role of ['Mage','Tank'])assert.ok(smith(p,role,2,2,'greenveil'))
  equipItem(p,1,p.avatar)
  const {ore,gold,acorns}=p
  p.gear[0].locked=true
  assert.equal(dismantle(p,0),false)
  assert.equal(dismantle(p,1),false)
  p.gear[0].locked=false
  assert.equal(dismantle(p,0),true)
  assert.deepEqual([p.ore,p.gold,p.acorns],[ore+4,gold,acorns])
  assert.equal(p.heroes[p.avatar].equipmentIds[2],0)
  equipItem(p,0,null)
  assert.equal(dismantle(p,0),false)
})
test('Bulk dismantle respects filters, reserves copies and remaps equipped items atomically',()=>{
  const {salvageChoices,dismantleBatch}=require('../tools/equipment.cjs')
  const p=seed(),base={role:'Tank',slot:2,owner:null,rarity:0}
  p.gear=[{...base},{...base},{...base,locked:true},{...base,slot:3},{...base,slot:3},
    {...base,slot:4},{...base,slot:4},{...base,slot:6},{...base,slot:6},
    {...base,rarity:3,setId:'ice-dragon'},{...base,rarity:3,setId:'ice-dragon'}]
  equipItem(p,6,p.avatar)
  const visible=new Set(p.gear.keys())
  visible.delete(4)
  const choices=()=>salvageChoices(p,visible).map(item=>item.index)
  assert.deepEqual(choices(),[0,1,3,5])
  visible.add(4)
  assert.deepEqual(choices(),[0,1,4,5])
  const before=JSON.stringify(p)
  for(const indices of [[0,0],[0,2],[0,6],[3,4],[0,7],[0,9],[0,55]]){
    assert.equal(dismantleBatch(p,indices),false)
    assert.equal(JSON.stringify(p),before)
  }
  const worn=p.gear[6],ore=p.ore
  assert.ok(dismantleBatch(p,choices()))
  assert.equal(p.ore,ore+6)
  assert.equal(p.heroes[p.avatar].equipmentIds[4],2)
  assert.equal(p.gear[2],worn)
  assert.deepEqual(choices(),[])
})
test('Flat stats precede additive city and full set percentages',()=>{
  const p=seed(),id=p.avatar
  const base=stats(p,id)
  p.city.fill(4)
  for(let slot=0;slot<6;slot++)p.gear.push({owner:id,slot,role:'Warrior',setId:'skyward',rarity:2})
  const s=stats(p,id)
  assert.ok(Math.abs(s.atk-(base.atk+144+16+28)*1.44)<=1)
  assert.ok(Math.abs(s.hp-(base.hp+96*18+40+280)*1.2)<=1)
  assert.equal(s.attackSpeed,base.attackSpeed*1.06)
})

test('Auto Equip maximizes full loadout Power, preserves other owners and is stable on repeat',()=>{
  const {autoEquip}=require('../tools/equipment.cjs')
  const p=seed()
  const options=[]
  for(let slot=0;slot<8;slot++){
    const pair=['greenveil','redrock'].map(setId=>({slot,setId,role:'Warrior',rarity:2,owner:null}))
    if(slot===6)pair[0].substat={atk:2}
    if(slot===7)pair[1].substat={magicDef:3}
    p.gear.push(...pair)
    options.push(pair)
  }
  p.gear.push({slot:0,role:'Mage',rarity:2,setId:'skyward',owner:null},
              {slot:2,role:'Archer',rarity:2,setId:'skyward',owner:null})
  equipItem(p,17,7)
  equipItem(p,0,6)
  const initial=stats(p,6).power
  const expected=Math.max(...Array.from({length:256},(_,bits)=>
    stats(p,6,options.map((pair,i)=>pair[(bits>>i)&1])).power))
  const result=autoEquip(p,6)
  assert.equal(stats(p,6).power,expected)
  assert.equal(result.gain,expected-initial)
  assert.equal(p.gear[16].owner,null)
  assert.equal(p.gear[17].owner,7)
  assert.equal(p.heroes[7].equipmentIds[2],17)
  assert.equal(p.heroes[6].equipmentIds.filter(i=>i!==null).length,8)
  const saved=JSON.stringify(p)
  assert.deepEqual(autoEquip(p,6),{changed:0,gain:0})
  assert.equal(JSON.stringify(p),saved)
  assert.deepEqual(decodeSave(saved).heroes[6].equipmentIds,p.heroes[6].equipmentIds)
})

test('Auto Equip keeps a lower tier piece when breaking the set loses Power',()=>{
  const {autoEquip}=require('../tools/equipment.cjs')
  const p=seed()
  for(const [slot,setId] of [[2,'greenveil'],[3,'greenveil'],[2,'redrock']])
    p.gear.push({slot,setId,role:'Warrior',owner:null,rarity:2})
  equipItem(p,2,6)
  autoEquip(p,6)
  assert.deepEqual(p.heroes[6].equipmentIds.slice(2,4),[0,1])
  assert.equal(p.gear[2].owner,null)
})
