'use strict'
const SpireAccount=(()=>{
  const byId=id=>document.getElementById(id)
  const form=byId('credentials'),choices=byId('choices'),notice=byId('accountNotice')
  const [username,password,show]=form.querySelectorAll('input')
  show.onchange=()=>{password.type=show.checked?'text':'password'}
  const {url,key}=window.spireConfig
  const configured=url&&key&&location.protocol!=='file:'
  const storageKey='skybound-spire:auth:'+url
  const unavailable='Online accounts need a configured Supabase project and a web server. Guest play is available.'
  let client,cloud,busy=false,register=false
  function screen(mode){
    register=mode==='register'
    form.hidden=!mode
    choices.hidden=!!mode
    form.reset()
    byId('signupHint').hidden=!register
    password.type='password'
    password.autocomplete=register?'new-password':'current-password'
    form.querySelector('button').textContent=register?'Create account':'Log in'
    notice.textContent=mode&&!configured?unavailable:''
    if(mode)username.focus()
    else byId('login').focus()
  }
  function start(){
    byId('welcome').remove()
    document.body.classList.remove('landing')
    for(const source of byId('gameScripts').content.querySelectorAll('script')){
      const script=document.createElement('script')
      script.async=false
      script.src=source.src
      script.onerror=()=>alert(SpireLocale.text('Game loading failed. Please reload.'))
      document.body.append(script)
    }
  }
  async function connect(){
    if(client)return client
    if(!window.supabase)await new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js'
      script.crossOrigin='anonymous'
      script.integrity='sha256-/anWf4DM5AdPeNY3O7E26Ew0yyNbipHF5ChAaNpt3EI='
      script.onload=resolve
      script.onerror=reject
      document.head.append(script)
    })
    client=window.supabase.createClient(url,key,{auth:{
      storageKey,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false
    }})
    return client
  }
  async function openCloud({id:user,email}){
    const handle=/^([a-z0-9_]{3,20})@skybound\.invalid$/i.exec(email)?.[1].toLowerCase()
    const table=()=>client.from('player_saves')
    const {data,error}=await table().select('revision,snapshot').eq('user_id',user).maybeSingle()
    if(error)throw error
    let revision=data?.revision??0
    const slot='skybound-spire:pending:'+user
    let pending=localStorage.getItem(slot)
    let retry=JSON.parse(pending)
    if(retry&&retry.revision!==revision){
      if(!confirm(SpireLocale.text('This browser has an unsynced save. Keep a local backup and load the current cloud save? Cancel to stop.')))throw Error('conflict')
      localStorage.setItem(slot+':backup:'+Date.now(),pending)
      localStorage.removeItem(slot)
      pending=retry=null
    }
    let raw=retry?.raw??(data?JSON.stringify(data.snapshot):null)
    if(data&&!raw)throw Error('Invalid snapshot')
    const initial=decodeSave(raw)
    let running,failed=false,conflict=false,timer
    function status(){
      if(conflict)return 'Save conflict. Cloud writes stopped. Reload to load the cloud save.'
      if(failed)return 'Cloud save failed. Retrying…'
      return pending?'Saving to cloud…':'Cloud save up to date'
    }
    function display(){
      const label=byId('saveStatus')
      if(label)label.textContent=status()
    }
    function sync(){
      if(running||!pending||conflict)return running
      const sent=raw
      running=Promise.resolve().then(async()=>{
        const row={snapshot:JSON.parse(sent),revision:revision+1}
        const query=revision?table().update(row).eq('user_id',user).eq('revision',revision)
          :table().insert({...row,user_id:user})
        const result=await query.select('revision').maybeSingle()
        if(result.error?.code==='23505'||(!result.error&&!result.data))conflict=true
        else if(result.error)throw result.error
        else{
          revision=result.data.revision
          failed=false
          if(localStorage.getItem(slot)!==pending)conflict=true
          else if(sent===raw){
            localStorage.removeItem(slot)
            pending=null
          }else cache()
        }
        if(conflict)toast(status())
      }).catch(()=>{
        if(!failed)toast('Cloud save failed · Retrying')
        failed=true
      }).finally(()=>{
        running=null
        display()
        if(pending&&!conflict)timer=setTimeout(sync,failed?10000:300)
      })
      return running
    }
    function cache(){
      const next=JSON.stringify({revision,raw})
      localStorage.setItem(slot,next)
      pending=next
    }
    saveStore={read:()=>initial,write(snapshot){
      if(conflict||localStorage.getItem(slot)!==pending){
        conflict=true
        display()
        return false
      }
      const next=JSON.stringify({...snapshot,hall:hallParty(snapshot)})
      if(next!==raw){
        const previous=raw
        raw=next
        try{cache()}catch(e){raw=previous;throw e}
      }
      sync()
      return true
    }}
    window.addEventListener('beforeunload',event=>{
      if(pending){event.preventDefault();event.returnValue=true}
    })
    cloud={handle,status,async claim(ids,state){
      if(!saveStore.write(state)||!await this.flush()||conflict)throw Error(status())
      const expected=revision
      try{
        const {data,error}=await client.rpc('spire_claim',{ids,expected,player:user})
          .abortSignal(AbortSignal.timeout(20000))
        if(error||pending||running||revision!==expected||localStorage.getItem(slot)!==null||
          data.revision!==expected+Number(data.taken.length>0))throw Error()
        const committed=JSON.parse(raw)
        for(const [k,n] of Object.entries(data.rewards)){
          committed[k]=(committed[k]??0)+n
          state[k]=(state[k]??0)+n
        }
        revision=data.revision
        raw=JSON.stringify(committed)
        return data
      }catch{
        // A lost response can mean a committed claim. Never upload the stale snapshot.
        conflict=true
        display()
        throw Error('Claim uncertain. Reload to check your cloud save.')
      }
    },async flush(){
      clearTimeout(timer)
      while(pending&&!conflict){
        await sync()
        if(failed)break
      }
      return !pending
    }}
  }
  byId('login').onclick=()=>screen('login')
  byId('register').onclick=()=>screen('register')
  byId('back').onclick=()=>screen('')
  byId('guest').onclick=start
  function addTestGuest(label,read){
    const test=document.createElement('button')
    test.className='plain'
    test.textContent=label+' (reset tiap masuk)'
    test.onclick=()=>{
      saveStore={read,write:()=>true}
      start()
    }
    byId('guest').after(test)
  }
  if(location.protocol==='file:'){
    addTestGuest('Guest Invasion · Skyward + Ashen',invasionGuest)
    addTestGuest('Guest Guan Yu Lv. 55 · Skyward · F60',guanYuGuest)
  }
  form.onsubmit=async event=>{
    event.preventDefault()
    if(busy)return
    if(!configured)return notice.textContent=unavailable
    busy=true
    const disable=value=>form.querySelectorAll('button,input').forEach(el=>el.disabled=value)
    disable(true)
    notice.textContent='Connecting…'
    try{
      const api=await connect()
      // Supabase password auth needs an email-shaped ID. Never collect a player's email.
      const credentials={email:username.value.toLowerCase()+'@skybound.invalid',password:password.value}
      const {data,error}=register?await api.auth.signUp(credentials)
        :await api.auth.signInWithPassword(credentials)
      if(error){
        if(error.status===429)return notice.textContent='Too many attempts. Try again later.'
        if(error.code==='user_already_exists'||error.code==='email_exists')return notice.textContent='Username unavailable. Choose another.'
        if(error.code==='weak_password')return notice.textContent='Please use a stronger password.'
        return notice.textContent=register?'Could not create account. Try again later.':'Login failed. Check your username and password.'
      }
      if(!data.session){
        notice.textContent='Registration is unavailable. Please play as guest for now.'
        return
      }
      await openCloud(data.session.user)
      start()
    }catch(e){
      notice.textContent=e.message==='conflict'?'An unsynced save differs from the cloud. No progress was overwritten.':'Could not open your account. Check the connection and try again.'
    }finally{
      disable(false)
      password.value=''
      show.checked=false
      password.type='password'
      busy=false
    }
  }
  async function resume(){
    try{
      // Keep guest startup independent of the SDK and network.
      if(!localStorage.getItem(storageKey))return
      choices.hidden=true
      notice.textContent='Restoring your adventure…'
      const api=await connect()
      const {data,error}=await api.auth.getUser()
      if(error||!data.user){
        if(error?.status>=400&&error.status<500&&error.status!==429){
          notice.textContent='Session expired. Please log in again.'
          return
        }
        throw error
      }
      await openCloud(data.user)
      start()
    }catch(error){
      notice.textContent=error?.message==='conflict'
        ?'An unsynced save differs from the cloud. No progress was overwritten.'
        :'Could not restore your account. Check your connection and reload to retry.'
    }finally{
      choices.hidden=false
    }
  }
  function ready(){
    document.body.classList.remove('preparing')
    if(/(?:access_token|error_description)=/.test(location.hash)){
      history.replaceState(null,'',location.pathname)
      screen('login')
    }else if(location.search==='?guest')return start()
    else if(configured)resume()
    window.spireAssets?.welcome()
  }
  if(!window.spireAssets||location.protocol==='file:'&&location.search==='?guest')ready()
  else window.spireAssets.prepare().then(ready,ready)
  return {
    get online(){return !!cloud},
    get username(){return cloud?.handle},
    get supportEnabled(){return !!configured},
    async support(note,batch=0){
      const fn=note?'spire_donate':'spire_supporters'
      const res=await fetch(url+'/rest/v1/rpc/'+fn,{method:'POST',signal:AbortSignal.timeout(12000),
        headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(note||{batch})})
      if(!res.ok)throw Error('Unavailable')
      if(!note)return res.json()
    },
    async ranking(category,batch,profile=null){
      const signal=AbortSignal.timeout(15000)
      const args={category,batch,profile}
      if(!cloud){
        if(!configured)throw Error('Online only')
        const res=await fetch(url+'/rest/v1/rpc/spire_ranking',{method:'POST',signal,
          headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(args)})
        if(!res.ok)throw Error('Unavailable')
        return res.json()
      }
      const {data,error}=await client.rpc('spire_ranking',args).abortSignal(signal)
      if(error)throw error
      return data
    },
    async photo(mode,avatar_data=null,thumb_data=null){
      const {data,error}=await client.rpc('spire_photo',{mode,avatar_data,thumb_data}).abortSignal(AbortSignal.timeout(20000))
      if(error)throw error
      return data
    },
    async inbox(){
      const {data,error}=await client.rpc('spire_inbox').abortSignal(AbortSignal.timeout(12000))
      if(error)throw error
      return data
    },
    claim:(ids,state)=>cloud.claim(ids,state),
    status:()=>cloud?cloud.status():saveStore.read===guanYuGuest?'Guest Guan Yu · Progres tidak disimpan.':saveStore.read===invasionGuest?'Guest Invasion · Progres tidak disimpan.':'Guest progress saves locally in this browser.',
    async leave(){
      if(cloud){
        if(!await cloud.flush())return toast(cloud.status())
        try{
          const {error}=await client.auth.signOut({scope:'local'})
          if(error)throw error
        }catch{return toast('Could not log out. Check your connection and try again.')}
      }
      location.replace(location.href.split(/[?#]/)[0])
    }
  }
})()
