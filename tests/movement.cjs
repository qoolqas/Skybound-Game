const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const code=['originals','roster','characters','tower','economy','model','combat']
  .map(n=>readFileSync(__dirname+'/../src/'+n+'.js','utf8')).join('\n')
const {seed,stageFor,Battle,unitAt,distance,spacing}=new Function(code+
  '\nreturn {seed,stageFor,Battle,unitAt,distance,spacing}')()
function arena(){
  const p=seed(true)
  return new Battle(p,stageFor(p,1))
}
function fighter(x,y,enemy,slot=0){
  return unitAt(x,y,{hp:100,enemy,slot,reach:125,speed:240,nextThink:100,threat:new Map()})
}

// Isolate movement from damage, knockback and target changes.
for(const enemy of [false,true])for(const y of [303,410,517]){
  test((enemy?'Monsters':'Heroes')+' can all reach a boss from a single lane at '+y,()=>{
    const b=arena(),mirror=x=>enemy?1200-x:x
    const target=fighter(mirror(800),y,!enemy)
    target.boss=true
    const team=Array.from({length:5},(_,i)=>fighter(mirror(615-i*110),y,enemy,i))
    for(const a of team)a.focus=target
    const units=[...team,target],arrived=new Set()
    let spread=0
    for(let i=0;i<480;i++){
      b.time+=1/60
      for(const a of team){
        a.prevX=a.x;a.prevY=a.y
        b.move(a,units)
      }
      b.separate(units)
      for(const a of team){
        b.finishMove(a)
        if(distance(a,target)<=a.reach)arrived.add(a)
        spread=Math.max(spread,Math.abs(a.y-y))
        assert.ok(a.y>=300&&a.y<=520&&a.x>=70&&a.x<=1130)
      }
    }
    assert.ok(spread>60)
    assert.equal(arrived.size,team.length)
  })
}

for(const enemy of [false,true])test((enemy?'Monster':'Hero')+' steers around a planted teammate before contact',()=>{
  const b=arena(),mirror=x=>enemy?1200-x:x
  const a=fighter(mirror(240),407,enemy),guard=fighter(mirror(450),407,enemy,1)
  const target=fighter(mirror(840),407,!enemy)
  guard.role='Tank'
  a.focus=target
  const units=[a,guard,target]
  let sidestepped=false
  for(let i=0;i<240&&distance(a,target)>a.reach;i++){
    b.time+=1/60
    a.prevX=a.x;a.prevY=a.y
    b.move(a,units)
    if(a.detouring&&distance(a,guard)>124)sidestepped=true
    b.separate(units)
    b.finishMove(a)
  }
  assert.ok(sidestepped)
  assert.ok(distance(a,target)<=a.reach)
  assert.ok(Math.abs(guard.x-guard.homeX)<20)
})

test('Blocked movement stops the walk cycle, softens ally spacing and respects manual focus',()=>{
  const b=arena(),[a,friend]=b.allies
  const v=fighter(800,400,true),other=fighter(900,400,true,1)
  b.foes=[v,other];b.auto=true
  b.focusOn(a,v)
  Object.assign(a,{focus:v,advancing:true,prevX:a.x,prevY:a.y,vx:200,blocked:0})
  const initial=spacing(a,friend),hostile=spacing(a,v)
  for(let i=0;i<100;i++)b.finishMove(a)
  assert.equal(a.walkSpeed,0)
  assert.equal(a.walk,0)
  assert.ok(spacing(a,friend)<initial)
  assert.equal(spacing(a,v),hostile)
  assert.equal(b.target(a),v)
  assert.ok(!a.avoid)
  b.focusOn(a,v)
  b.finishMove(a)
  assert.equal(b.target(a),other)
  a.stun=5
  b.move(a,[a,v,other])
  b.finishMove(a)
  assert.equal(a.blocked,0)
})

test('A stalled monster can switch frontline targets but cannot ignore a taunt',()=>{
  const b=arena(),m=fighter(900,400,true)
  const a=fighter(500,400,false),other=fighter(300,400,false,1)
  Object.assign(m,{focus:a,advancing:true,prevX:m.x,prevY:m.y,blocked:0})
  for(let i=0;i<100;i++)b.finishMove(m)
  assert.equal(b.target(m,[a,other]),other)
  m.heldBy=a;a.taunt=3
  assert.equal(b.target(m,[a,other]),a)
})
