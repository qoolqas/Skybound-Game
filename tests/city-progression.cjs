const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model']
  .map(name=>readFileSync(__dirname+'/../src/'+name+'.js','utf8')).join('\n')
const {seed,buildingCost,buildSite,expandCity,epicSets,epicSmithLevel,smith}=new Function(code+
  '\nreturn {seed,buildingCost,buildSite,expandCity,epicSets,epicSmithLevel,smith}')()
const funded=()=>Object.assign(seed(),{gold:1000000,stone:10000,ore:10000})
function blocked(p,attempt){
  const before=structuredClone(p)
  assert.equal(attempt(),false)
  assert.deepEqual(p,before)
}
test('Each upgrade checks clear progress even with sufficient resources and a maxed Hall',()=>{
  for(const [level,floor] of [[1,10],[2,30],[3,60]]){
    for(let i=0;i<9;i++){
      const p=funded()
      p.city[0]=4
      p.city[i]=level
      const unlock=Math.max(floor,i>=7?30:i===6?20:0)
      p.clear=unlock-1
      blocked(p,()=>buildSite(p,i))
      p.clear++
      const cost=buildingCost(p,i)
      p.clear=60
      assert.deepEqual(buildingCost(p,i),cost)
      p.clear=unlock
      assert.ok(buildSite(p,i))
      assert.equal(p.city[i],level+1)
    }
  }
})
test('Districts use floor and Hall gates without boss loot',()=>{
  for(const [index,floor] of [[0,10],[1,20]]){
    const p=funded()
    p.clear=floor
    blocked(p,()=>expandCity(p,index))
    p.city[0]=2
    p.clear--
    blocked(p,()=>expandCity(p,index))
    p.clear++
    assert.ok(expandCity(p,index))
    assert.deepEqual([1000000-p.gold,10000-p.stone],index?[1260,15]:[900,12])
  }
})
test('Each Epic recipe requires both its own clear and the correct smith before payment',()=>{
  assert.equal(epicSmithLevel(61),4)
  for(const set of epicSets){
    const p=funded(),craft=()=>smith(p,'Tank',0,2,set.id)
    p[set.theme.material]=1
    p.clear=set.floor-1
    p.city[2]=4
    blocked(p,craft)
    p.clear++
    p.city[2]=set.floor<=30?1:2
    blocked(p,craft)
    p.city[2]++
    assert.ok(craft())
    assert.equal(p[set.theme.material],0)
  }
})
