const assert=require('node:assert/strict')
const {PGlite}=require(process.env.PGLITE||'@electric-sql/pglite')
const fs=require('node:fs')
const db=new PGlite()
async function test(){
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key,email text,created_at timestamptz default now());
    create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;`)
  for(const file of ['player_saves','gm_panel'])await db.exec(fs.readFileSync('supabase/'+file+'.sql','utf8'))
  const a=crypto.randomUUID(),b=crypto.randomUUID(),late=crypto.randomUUID()
  await db.exec(`insert into auth.users(id,email) values ('${a}','alpha@skybound.invalid'),('${b}','beta@skybound.invalid');
    insert into public.player_saves(user_id,revision,snapshot) select id,1,'{"gems":10}' from auth.users;
    set role service_role;`)
  const query=async(sql,...params)=>(await db.query('select '+sql+' as value',params)).rows[0].value
  const gm=(op,args={})=>query("public.gm_console($1,$2,'test')",op,args)
  const draft={sender:'Team',subject:'Hello',body:'Message',rewards:{gems:30},id:crypto.randomUUID(),audience:'selected',ids:[a],days:1}
  assert.equal((await gm('dashboard')).accounts,2)
  assert.equal((await gm('players',{q:'ALP'}))[0].id,a)
  assert.equal((await gm('player',{id:a})).save.gems,10)
  await db.exec("reset role;update public.player_saves set snapshot=snapshot||'{\"clear\":22,\"journal\":{\"total\":{\"summons\":71}}}',revision=2 where user_id='"+a+"'")
  await db.exec(fs.readFileSync('supabase/leaderboard.sql','utf8'))
  const hall=(op,args={})=>query("public.gm_hall($1,$2,'test')",op,args)
  const rank=(category,profile=null)=>query("public.spire_ranking($1,0,$2)",category,profile)
  await db.exec(`set role authenticated;set test.uid='${a}'`)
  assert.equal((await rank('pulls')).rows[0].score,71)
  await assert.rejects(hall('hall',{category:'power'}))
  await db.exec('set role service_role')
  await assert.rejects(gm('send',{...draft,rewards:{clear:1}}))
  await assert.rejects(gm('send',{...draft,audience:'all'}))
  const single=(await gm('send',draft)).id
  assert.ok((await gm('send',draft)).duplicate)
  const broadcast=(await gm('send',{...draft,id:crypto.randomUUID(),audience:'all',confirm:'BROADCAST'})).id
  await gm('send',{...draft,id:crypto.randomUUID(),start:'2099-01-01'})
  await db.exec(`reset role;insert into auth.users(id,email) values ('${late}','late@test');
    set role anon;`)
  const inbox=()=>query('public.spire_inbox()')
  await assert.rejects(inbox())
  await db.exec(`set role authenticated;set test.uid='${late}'`)
  assert.equal((await inbox()).length,0)
  await db.exec(`set test.uid='${b}'`)
  await assert.rejects(gm('dashboard'))
  await assert.rejects(db.query('select * from public.gm_mail'))
  assert.equal((await inbox()).length,1)
  const claim=(ids,revision,player)=>query('public.spire_claim($1,$2,$3)',ids,revision,player)
  await assert.rejects(claim([single],1,a))
  assert.equal((await claim([single],1,b)).taken.length,0)
  await db.exec(`set test.uid='${a}'`)
  assert.equal((await inbox()).length,2)
  await assert.rejects(claim([single],0,a))
  assert.equal((await claim([single,broadcast,single],2,a)).rewards.gems,60)
  assert.equal((await claim([single],3,a)).taken.length,0)
  await db.exec('set role service_role')
  assert.equal((await gm('player',{id:a})).save.gems,70)
  assert.equal((await gm('claims',{id:single}))[0].player_id,a)
  assert.equal((await gm('history',{id:a})).length,3)
  await gm('cancel',{id:broadcast})
  assert.equal((await gm('logs'))[0].action,'cancel')
  await db.exec(`set role authenticated;set test.uid='${b}'`)
  assert.equal((await claim([broadcast],1,b)).taken.length,0)
  const state={heroes:{6:{heroDefinitionId:'dain',level:1}},parties:[[6]],avatar:6,
    hall:[{id:'dain',slot:0,level:1,power:1234,gear:[]}]}
  await db.exec('reset role')
  for(const n of [1234,12]){
    state.hall[0].power=n
    await db.query('update public.player_saves set snapshot=$1,revision=revision+1 where user_id=$2',[state,b])
  }
  assert.equal((await rank('power')).rows.length,0)
  await hall('refreshHall')
  assert.equal((await hall('hall',{category:'power'}))[0].power,1234)
  assert.deepEqual((await rank('power')).rows[0].party,[{id:'dain',level:1}])
  assert.equal((await rank('power','beta')).party[0].power,1234)
  assert.equal((await rank('power','beta')).owned,1)
  await hall('hideRank',{id:b})
  assert.equal((await rank('power')).rows.length,0)
  await hall('showRank',{id:b})
  assert.equal((await rank('power')).rows.length,1)
  const image=edge=>{
    const bytes=Buffer.alloc(40)
    bytes.write('RIFF');bytes.write('WEBPVP8 ',8)
    bytes.write('9d012a',23,'hex')
    bytes.writeUInt16LE(edge,26);bytes.writeUInt16LE(edge,28)
    return bytes.toString('base64')
  }
  const upload=()=>query("public.spire_photo('upload',$1,$2)",image(256),image(64))
  await db.exec('set role anon')
  await assert.rejects(upload())
  await db.exec('set role authenticated')
  await assert.rejects(query("public.spire_photo('upload',$1,$2)",image(64),image(64)))
  assert.equal((await upload()).photo,image(256))
  assert.equal((await rank('power')).rows[0].photo,image(64))
  await assert.rejects(upload())
  await db.exec(`set test.uid='${a}'`)
  assert.equal((await query("public.spire_photo('read')")).photo,null)
  await db.exec('set role service_role')
  assert.equal((await hall('hall',{category:'photos'}))[0].id,b)
  await hall('blockPhoto',{id:b})
  await db.exec(`set role authenticated;set test.uid='${b}'`)
  assert.equal((await query("public.spire_photo('read')")).blocked,true)
  assert.equal((await rank('power')).rows[0].photo,null)
  await assert.rejects(upload())
  await db.exec(`reset role;
    insert into auth.users(id,email) select gen_random_uuid(),'player_'||i||'@skybound.invalid' from generate_series(1,105) i;
    insert into public.player_saves(user_id,revision,snapshot)
      select id,1,'{"clear":60}' from auth.users where email like 'player_%';
    select spire_hall.refresh();
    set role authenticated;set test.uid='${a}'`)
  const floor=await rank('floor')
  assert.equal(floor.rows.length,21)
  assert.equal(floor.more,true)
  assert.equal(floor.rows.at(-1).place,106)
  assert.equal(floor.rows.at(-1).mine,true)
  assert.equal((await query("public.spire_ranking('floor',4)")).more,false)
  assert.equal((await rank('power')).more,false)
  assert.ok(!JSON.stringify(floor).includes(a))
  console.log('GM mail permissions and claims, Party 1 records, lifetime pulls, photo limits and moderation passed')
}
test().catch(e=>{console.error(e.message,e.where,e.position);process.exitCode=1}).finally(()=>db.close())
