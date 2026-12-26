'use strict'
const $=s=>document.querySelector(s)
const main=$('main'),dialog=$('dialog'),selected=new Map()
const resources={gold:'Gold',gems:'Diamond',tonic:'Stamina Tonic',ore:'Arcane Ore',stone:'Sky Stone',tomes:'Tomes',shards:'Star Shards',cores:'Crown Cores',acorns:'Verdant Acorns',tusks:'War Tusks',fangs:'Venom Fangs',frost:'Frost Hearts',ember:'Ember Shards',herbs:'Herbs',less:'Less HP Potion',half:'Half HP Potion',full:'Full HP Potion'}
const esc=v=>String(v??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=n=>typeof n==='number'?n.toLocaleString('id-ID'):'—'
const date=d=>d?new Date(d).toLocaleString('id-ID'):'—'
const button=(label,action,id='',cls='')=>`<button type="button" class="${cls}" data-do="${action}" data-id="${esc(id)}">${esc(label)}</button>`
const chips=rewards=>Object.entries(resources).filter(([k])=>rewards[k]).map(([k,name])=>`<span class="chip">${name} × ${num(rewards[k])}</span>`).join('')
const table=(headers,rows)=>`<div class="card"><table><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table>${rows.length?'':'Belum ada data.'}</div>`
let token='',busy=false,view='',page=0,filter='',target='',draft,rows=[]
async function api(op,args={}){
  const response=await fetch('/api',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({op,args})})
  const result=await response.json()
  if(!response.ok)throw Error(result)
  $('#project').textContent=result.actor+' · '+result.project
  return result.data
}
function audience(){
  return [...selected].map(([id,name])=>button(name+' ×','remove',id)).join(' ')||'Pilih penerima di menu Player.'
}
function compose(){
  main.innerHTML=`<h1>Tulis mail</h1><form class="card" id="compose">
  <div class="row"><label>Penerima<select name="audience"><option value="selected">Player terpilih</option><option value="all">Semua akun saat ini</option></select></label>
  <label>Pengirim<input name="sender" maxlength="48" required value="Skybound Spire Team"></label></div>
  <div id="recipients">${audience()}</div>
  <label>Judul<input name="subject" maxlength="100" required></label>
  <label>Pesan<textarea name="body" rows="5" maxlength="2000" required></textarea></label>
  <div class="row"><label>Jadwal lokal · kosong untuk langsung<input name="start" type="datetime-local"></label>
  <label>Masa berlaku (hari)<input name="days" type="number" min="1" max="90" required value="7"></label></div>
  <h2>Hadiah opsional</h2><div class="grid" id="rewards">${Object.entries(resources).map(([key,label])=>`<label>${label}<input type="number" name="${key}" min="0" max="9999999" placeholder="0"></label>`).join('')}</div>
  <footer><button class="gold">Pratinjau</button></footer></form>`
  $('[name=audience]').onchange=e=>$('#recipients').hidden=e.target.value==='all'
}
function preview(form){
  const values=Object.fromEntries(new FormData(form))
  const {sender,subject,body,audience,start,days}=values
  if(!sender.trim()||!subject.trim()||!body.trim())throw Error('Lengkapi pengirim, judul, dan pesan.')
  if(audience==='selected'&&!selected.size)throw Error('Pilih minimal satu player dahulu.')
  if(start&&Date.parse(start)<=Date.now())throw Error('Pilih waktu mendatang atau kosongkan jadwal.')
  const rewards={}
  for(const key of Object.keys(resources))if(+values[key])rewards[key]=+values[key]
  const data={sender,subject,body,audience,start:start?new Date(start).toISOString():null,days:+days,rewards,ids:[...selected.keys()]}
  if(JSON.stringify(data)!==draft?.signature)draft={signature:JSON.stringify(data),payload:{...data,id:crypto.randomUUID()}}
  $('#preview').innerHTML=`<small>${esc($('#project').textContent)}</small><h2>${esc(subject)}</h2>
  <p>${esc(sender)} → ${audience==='all'?'SEMUA AKUN SAAT INI':[...selected].map(([id,name])=>esc(name)+' · '+esc(id)).join('<br>')}</p>
  <div class="message">${esc(body)}</div>${chips(rewards)}
  <p>${start?date(start):'Sekarang'} · ${days} hari</p>
  ${audience==='all'?'<label>Ketik BROADCAST untuk mengonfirmasi<input id="broadcast" autocomplete="off"></label>':''}`
  dialog.showModal()
}
const dragonTime=cs=>cs?new Date(cs*10).toISOString().slice(14,22):'—'
const rankTabs={power:'Party 1',floor:'Top Floor',pulls:'Most Pulls',dragon:'Ice Dragon',photos:'Foto player'}
const hallOps={refreshHall:'Hitung ulang ranking',hideRank:'Sembunyikan ranking',showRank:'Tampilkan ranking',removePhoto:'Hapus foto',blockPhoto:'Hapus dan blokir upload',allowPhoto:'Izinkan upload'}
let photoQuery='',category='power',hallQuery=''
function portrait(r,size=42){
  const source=r.photo?'data:image/webp;base64,'+r.photo.replace(/\s/g,''):'/portrait/'+(r.portrait||'dain')
  return `<img class="portrait" width="${size}" height="${size}" alt="" src="${esc(source)}">`
}
const photoDialog=$('#photoDialog')
async function reviewPhoto(id){
  const [r]=await api('hall',{id,category:'power',page:0,q:''})
  if(!r||r.id!==id)throw Error('Data profil belum tersedia di leaderboard.')
  photoDialog.innerHTML=`<h2>Foto profil · ${esc(r.username)}</h2><code>${esc(id)}</code>
    ${r.photo?portrait(r,256):'<p>Tidak ada foto unggahan.</p>'}
    <p>Upload ${r.blocked?'diblokir':'diizinkan'}</p>
    <footer>${button('Tutup','closePhoto')}${r.photo?button('Hapus foto','deleteUpload',id,'danger'):''}</footer>`
  photoDialog.dataset.username=r.username
  photoDialog.showModal()
}
function hallPanel(){
  const r=rows[0]
  if(target){
    if(!r)return 'Belum ada data leaderboard.'
    const heroes=(r.party||[]).map(h=>`<article class="card"><h2>${esc(h.id)} · Lv. ${num(h.level)} · ${num(h.power)} power</h2>
      <p>Slot ${num(h.slot+1)} · A${num(h.ascension)} · R${num(h.resonance)} · Skill ${esc(JSON.stringify(h.skills))}</p>
      ${h.gear.map(g=>esc(g?.name)+' · '+esc(g?.rarity)+' · '+esc(g?.stats)).join('<br>')||'Tanpa equipment'}</article>`).join('')
    const actions=[r.hidden?'showRank':'hideRank',...(r.photo?['removePhoto']:[]),r.blocked?'allowPhoto':'blockPhoto']
    return `<div class="row">${portrait(r,130)}<h1>${esc(r.username)}</h1>${button('Detail save','player',r.id)}${button('Daftar','hall')}</div>
      <p>Party 1 · ${num(r.power)} power · F${num(r.floor)} · ${num(r.pulls)} pulls · Ice Dragon ${dragonTime(r.dragon)}</p>
      <div class="row">${actions.map(op=>button(hallOps[op],op,r.id)).join('')}</div>${heroes}`
  }
  return `<div class="row"><h1>Leaderboard</h1>${button(hallOps.refreshHall,'refreshHall','','end')}</div>
    <div class="row">${Object.entries(rankTabs).map(([k,label])=>button(label,'rankTab',k,k===category?'active':'')).join('')}</div>
    <form class="row card" id="findRank"><input name="q" placeholder="Username" value="${esc(hallQuery)}"><button>Cari</button></form>`+
    table(['Rank','Foto','Player','Party 1','Floor','Pulls','Ice Dragon','Status'],rows.map(r=>[
      num(r[category+'_rank']),portrait(r),button(r.username,'hall',r.id),num(r.power),num(r.floor),num(r.pulls),dragonTime(r.dragon),
      [r.hidden?'Ranking disembunyikan':'',r.blocked?'Upload diblokir':''].filter(Boolean).join(' · ')||'Aktif']))
}
const donationStates={pending:'Menunggu',confirmed:'Terkonfirmasi',rejected:'Ditolak',all:'Semua'}
let range={start:'',end:'',status:'pending'}
async function show(next,id='',index=0){
  const args={page:index,q:filter,id:id||null}
  if(next==='donations')Object.assign(args,{status:range.status,
    start:range.start?new Date(range.start).toISOString():null,
    end:range.end?new Date(Date.parse(range.end)+60000).toISOString():null})
  if(next==='photos')Object.assign(args,{category:'photos',q:photoQuery})
  if(next==='hall')Object.assign(args,{category:id?'power':category,q:id?'':hallQuery})
  const data=next==='compose'?null:await api(next==='photos'?'hall':next,args)
  view=next;page=index;target=id
  $('#shell').hidden=false
  $('#login').hidden=true
  for(const b of document.querySelectorAll('nav button'))b.classList.toggle('active',b.dataset.do===view)
  if(next==='compose')return compose()
  if(next==='dashboard'){
    const labels={accounts:'Akun terdaftar',newPlayers:'Akun baru · 24 jam',saves:'Cloud save',recent:'Save diperbarui · 24 jam',highest:'Floor tertinggi selesai',sent:'Mail dibuat',claims:'Klaim mail'}
    main.innerHTML=`<div class="row"><h1>Ringkasan</h1>${button('Perbarui','dashboard','','end')}</div>
      <div class="grid">${Object.entries(labels).map(([k,v])=>`<div class="card">${v}<strong class="stat">${num(data[k])}</strong></div>`).join('')}</div>
      <p>Hanya akun Supabase. Waktu save terakhir tidak menunjukkan status online. Statistik diambil ${date(Date.now())}.</p>`
    return
  }
  if(next==='player'){
    const s=data.save
    main.innerHTML=`<div class="row"><h1>${esc(data.username)}</h1>${button('Foto profil','reviewPhoto',id)}${button('Kirim mail','direct',id,'gold')}${button('Riwayat player','history',id)}</div>
    <code>${esc(id)}</code><p>Terdaftar ${date(data.created)} · Save ${date(data.updated)} · Revisi ${num(data.revision)}</p>`+
    (s?`<div class="card"><h2>Floor ${num(s.clear)} selesai · ${Object.keys(s.heroes||{}).length} hero · ${num(s.gear?.length)} gear</h2>${chips(s)}</div>`+
    table(['Hero','Level','Ascension','Skill'],Object.values(s.heroes||{}).map(h=>[esc(h?.heroDefinitionId),num(h?.level),num(h?.ascensionRank),esc(JSON.stringify(h?.skillLevels))]))+
    [['Formation',s.parties],['City',s.city],['Equipment',s.gear],['Snapshot lengkap',s]].map(([k,v])=>`<details class="card"><summary>${k}</summary><pre>${esc(JSON.stringify(v,null,2))}</pre></details>`).join(''):'Belum ada cloud save.')
    return
  }
  rows=data.slice(0,25)
  const titles={players:'Player',history:'Riwayat mail',logs:'Log GM',claims:'Daftar klaim'}
  let html=`<h1>${titles[next]}</h1>`+(id?`<code>${esc(id)}</code>`:'')
  if(next==='donations'){
    html=`<h1>Donasi</h1><p>Waktu lokal (${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}) menunjukkan saat pemain meminta QRIS atau waktu pembayaran untuk donasi manual.</p>
    <details class="card"><summary>＋ Tambah donasi anonim</summary>
    <p>Gunakan untuk pembayaran yang belum tercatat. Hanya Anonymous dan nominal yang tampil di Recent Supporters. Nomor transaksi hanya untuk GM.</p>
    <form class="row" id="manualDonation">
    <label>Waktu pembayaran lokal<input type="datetime-local" name="paid" required></label>
    <label>Nominal (Rp)<input type="number" name="amount" min="1" max="2147483647" placeholder="10000" required></label>
    <label>No. transaksi GoPay<input name="reference" maxlength="128" required autocomplete="off"></label>
    <button class="gold">Simpan dan terbitkan</button></form></details>
    <p>Cocokkan dengan GoPay sebelum menerbitkan nama dan pesan.</p>
    <form class="card row" id="donationFilter">
    <label>Dari<input type="datetime-local" name="start" value="${esc(range.start)}"></label>
    <label>Sampai (termasuk menit ini)<input type="datetime-local" name="end" value="${esc(range.end)}"></label>
    <label>Status<select name="status">${Object.entries(donationStates).map(([k,v])=>`<option value="${k}" ${range.status===k?'selected':''}>${v}</option>`).join('')}</select></label>
    <button>Terapkan</button></form>`+table(['Waktu lokal','Nama','Pesan','Nominal (Rp)','Status','Tindakan'],rows.map(r=>[
      date(r.submitted),esc(r.nickname??'Anonymous')+(r.manual_ref?`<br><small>Manual · ${esc(r.manual_ref)}</small>`:''),`<div class="message">${esc(r.message)}</div>`,
      r.status==='pending'?`<input aria-label="Nominal rupiah" type="number" min="1" max="2147483647" required placeholder="10000" style="width:145px">`:r.amount?'Rp'+num(r.amount):'—',
      donationStates[r.status],
      r.status==='pending'?button('Konfirmasi','confirmed',r.id,'gold')+button('Tolak','rejected',r.id):button('Tinjau ulang','pending',r.id)
    ]))
  }
  if(next==='hall'){
    html=hallPanel()
    if(id){main.innerHTML=html;return}
  }
  if(next==='photos')html=`<h1>Foto profil</h1>
    <form class="row card" id="findPhoto"><input name="q" placeholder="Username" value="${esc(photoQuery)}"><button>Cari</button></form>
    <div class="grid photos">${rows.map(r=>`<button data-do="reviewPhoto" data-id="${esc(r.id)}">
      ${r.photo?portrait(r,64):'Tanpa foto'}<strong>${esc(r.username)}</strong>
      <small>${r.blocked?'Upload diblokir':'Lihat foto'}</small></button>`).join('')||'Tidak ada foto atau akun yang diblokir.'}</div>`
  if(next==='players')html+=`<form class="row" id="search"><input name="q" value="${esc(filter)}" placeholder="Username atau UID"><button>Cari</button>${button('Tulis mail ('+selected.size+')','compose','','gold')}</form>`+
    table(['Username / UID','Floor','Diamond','Gold','Save terakhir',''],rows.map(r=>[button(r.username,'player',r.id)+'<br><code>'+esc(r.id)+'</code>',num(r.floor),num(r.gems),num(r.gold),date(r.updated_at),button(selected.has(r.id)?'✓ Dipilih':'Pilih','select',r.id)]))
  if(next==='logs')html+=table(['Waktu','Operator','Aksi','Target UID / Mail ID'],rows.map(r=>[date(r.at),esc(r.operator),esc(r.action),esc(r.target)]))
  if(next==='claims')html+=table(['Player','UID','Waktu klaim'],rows.map(r=>[button(r.username,'player',r.player_id),esc(r.player_id),date(r.claimed_at)]))
  if(next==='history')html+=rows.map(r=>{
    const status=r.cancelled_at?'Dibatalkan':Date.parse(r.expires_at)<=Date.now()?'Kedaluwarsa':Date.parse(r.starts_at)>Date.now()?'Terjadwal':'Aktif'
    return `<article class="card"><small>${status} · ${r.recipients?r.recipients.length+' player':'Broadcast'} ${id?(r.claimed?' · Diklaim '+date(r.claimed):' · Belum diklaim'):''}</small>
    <h2>${esc(r.subject)}</h2><p>${esc(r.sender)} · ${date(r.starts_at)} — ${date(r.expires_at)}</p>
    <div class="message">${esc(r.body)}</div>${chips(r.rewards)}
    <details><summary>Detail pengiriman</summary><code>${r.id} · Dibuat ${date(r.sent_at)}<br>${esc(r.recipients?.join(', ')||'Semua akun saat dibuat')}</code></details>
    <footer>${button(num(r.claims)+' klaim','claims',r.id)}${!id&&['Aktif','Terjadwal'].includes(status)?button('Batalkan sisa','cancel',r.id):''}</footer></article>`
  }).join('')||'<p>Belum ada mail.</p>'
  main.innerHTML=html+`<footer>${page?button('Sebelumnya','prev'):''} Halaman ${page+1} ${data.length>25?button('Berikutnya','next'):''}</footer>`
}
async function run(fn){
  if(busy)return
  busy=true
  $('#error').hidden=true
  try{await fn()}catch(e){
    if(photoDialog.open)photoDialog.close()
    if(dialog.open)dialog.close()
    $('#error').textContent=e.message
    $('#error').hidden=false
  }finally{busy=false}
}
document.onsubmit=e=>{
  e.preventDefault()
  run(async()=>{
    if(e.target.id==='login'){token=$('#code').value;await show('dashboard');$('#code').value=''}
    if(e.target.id==='search'){filter=e.target.elements.q.value.trim();await show('players')}
    if(e.target.id==='findPhoto'){photoQuery=e.target.elements.q.value.trim();await show('photos')}
    if(e.target.id==='findRank'){hallQuery=e.target.elements.q.value.trim();await show('hall')}
    if(e.target.id==='compose')preview(e.target)
    if(e.target.id==='manualDonation'){
      const values=Object.fromEntries(new FormData(e.target))
      const paid=new Date(values.paid),amount=Number(values.amount),reference=values.reference.replace(/\s/g,'')
      if(!reference||paid.getTime()>Date.now())throw Error('Periksa nomor transaksi dan waktu pembayaran.')
      if(!confirm('Terbitkan Anonymous · Rp'+num(amount)+' · '+date(paid)+'?'))return
      await api('manualDonation',{paid:paid.toISOString(),amount,reference})
      range={start:values.paid,end:values.paid,status:'confirmed'}
      await show('donations')
    }
    if(e.target.id==='donationFilter'){
      const values=Object.fromEntries(new FormData(e.target))
      if(values.end&&values.start>values.end)throw Error('Periksa urutan waktu.')
      range=values
      await show('donations')
    }
  })
}
document.onclick=e=>{
  const b=e.target.closest('[data-do]')
  if(!b)return
  const {do:op,id}=b.dataset
  if(op==='lock')return location.reload()
  run(async()=>{
    if(op==='reviewPhoto')return reviewPhoto(id)
    if(['confirmed','rejected','pending'].includes(op)){
      const row=rows.find(r=>r.id===id)
      let amount
      if(op==='confirmed'){
        const input=b.closest('tr').querySelector('input')
        if(!input.reportValidity())return
        amount=input.valueAsNumber
      }
      if(!confirm(donationStates[op]+(amount?' · Rp'+num(amount):'')+' · '+(row.nickname??'Anonymous')+' · '+date(row.submitted)+'?'))return
      await api('reviewDonation',{id,status:op,previous:row.status,amount})
      await show('donations','',page)
      if(page&&!rows.length)await show('donations','',page-1)
      return
    }
    if(op==='closePhoto')return photoDialog.close()
    if(op==='deleteUpload'){
      if(!confirm('Hapus permanen foto profil '+photoDialog.dataset.username+'? Izin upload tetap sama.'))return
      await api('removePhoto',{id})
      photoDialog.close()
      if(view==='photos'){
        await show(view,'',page)
        if(page&&!rows.length)await show(view,'',page-1)
      }
      main.querySelector('[role=status]')?.remove()
      main.insertAdjacentHTML('afterbegin',`<p role="status">Foto profil ${esc(photoDialog.dataset.username)} berhasil dihapus.</p>`)
      return
    }
    if(op==='close')return dialog.close()
    if(op==='rankTab'){category=id;return show('hall')}
    if(Object.hasOwn(hallOps,op)){
      if(!confirm(hallOps[op]+' '+(id?rows[0].username:'sekarang')+'?'))return
      await api(op,{id:id||null})
      return show('hall',id)
    }
    if(op==='confirm'){
      const confirm=$('#broadcast')?.value
      if($('#broadcast')&&confirm!=='BROADCAST')throw Error('Konfirmasi broadcast belum sesuai.')
      const result=await api('send',{...draft.payload,confirm})
      dialog.close()
      selected.clear();draft=null
      main.textContent='Mail tersimpan.'
      await show('history')
      alert(result.duplicate?'Mail sudah tercatat. Tidak dikirim dua kali.':'Mail tersimpan.')
      return
    }
    if(op==='select'){
      if(selected.has(id))selected.delete(id)
      else if(selected.size<100)selected.set(id,rows.find(r=>r.id===id).username)
      else throw Error('Maksimal 100 player.')
      b.textContent=selected.has(id)?'✓ Dipilih':'Pilih'
      $('#search [data-do=compose]').textContent='Tulis mail ('+selected.size+')'
      return
    }
    if(op==='remove'){selected.delete(id);$('#recipients').innerHTML=audience();return}
    if(op==='direct'){selected.clear();selected.set(id,$('main h1').textContent);return show('compose')}
    if(op==='cancel'){
      if(!confirm('Batalkan semua klaim tersisa untuk mail ini? Hadiah yang sudah diklaim tetap tersimpan.'))return
      await api('cancel',{id})
      return show('history','',page)
    }
    if(op==='next'||op==='prev')return show(view,target,page+(op==='next'?1:-1))
    return show(op,id)
  })
}
