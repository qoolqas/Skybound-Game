'use strict'
window.SpireLocale=(()=>{
  const key='skybound-spire.language'
  let language='id'
  try{if(localStorage.getItem(key)==='en')language='en'}catch{}
  const hit=(enemy,attack)=>attack.replace('basic attack','serangan biasa')+' dari '+enemy
  const patterns=[
    [/^(\d+) breaks$/,'$1 Break'],
    [/^([\d/]+) pts$/,'$1 poin'],
    [/^Wave (\d+\/3)$/,'Gelombang $1'],
    [/^Crystal (\d+%)$/,'Kristal $1'],
    [/^([\d.]+%) pool$/,'Peluang $1'],
    [/^(.+) fell at ([\d.]+)s to (.+)’s (.+)\.$/,(_,name,time,enemy,attack)=>name+' gugur pada detik ke-'+time.replace('.',',')+' akibat '+hit(enemy,attack)+'.'],
    [/^Final blow · (.+)’s (.+)\.$/,(_,enemy,attack)=>'Pukulan terakhir dari '+enemy+' dengan '+attack.replace('basic attack','serangan biasa')+'.'],
    [/^([\d.]+)s short of survival\.$/,'Kurang $1 detik lagi untuk bertahan.'],
    [/^(\d+)\/10 points\. Target thieves before they escape\.$/,'$1/10 poin. Incar pencuri sebelum mereka kabur.'],
    [/^(.+) had (\d+%) HP left\.$/,'Sisa HP $1 sebesar $2.'],
    [/^(\d+\/\d+) collected\. Focus the weakest enemies first\.$/,'$1 terkumpul. Incar musuh terlemah dahulu.'],
    [/^Focus (.+) to finish the hunt\.$/,'Incar $1 untuk menyelesaikan perburuan.'],
    [/^(\d+) enemies remained\.$/,'Masih ada $1 musuh.'],
    [/^Reduced boss damage for (.+)\. Equip one (.+) or higher core piece each\.$/,'Serangan ke bos melemah untuk $1. Pasang satu perlengkapan inti $2 atau lebih tinggi pada setiap hero tersebut.'],
    [/^Watch the countdown\. Save (.+)’s party heal for the boss ultimate\.$/,'Perhatikan hitung mundur. Simpan pemulihan tim dari $1 untuk menghadapi ultimate bos.'],
    [/^Try (.+) \(Lv\. (\d+) (.+?)\)( up front| in the backline)?\.( You have an open slot\.)?$/,(_,name,lv,role,pos,open)=>
      'Coba tempatkan '+name+' (Lv. '+lv+' '+role+')'+(pos===' up front'?' di baris depan':pos?' di baris belakang':' dalam tim')+'.'+(open?' Masih ada slot kosong.':'')],
    [/^Move (.+) to the (frontline|backline)\.$/,(_,hero,row)=>'Pindahkan '+hero+' ke baris '+(row==='frontline'?'depan.':'belakang.')],
    [/^Only (\d+\/5) slots filled\. Check resting or mining heroes\.$/,'Baru $1 slot terisi. Periksa hero yang beristirahat atau menambang.'],
    [/^Only (\d+\/5) slots filled\. Collect (\d+) more Diamonds for a summon\.$/,'Baru $1 slot terisi. Kumpulkan $2 Diamond lagi untuk Summon.'],
    [/^Only (\d+\/5) slots filled\. Try a summon to expand your roster\.$/,'Baru $1 slot terisi. Coba Summon untuk menambah hero.'],
    [/^Move a Warrior up front and keep (.+) in the backline\.$/,'Tempatkan Warrior di depan dan $1 di belakang.'],
    [/^Use (.+)’s taunt early to draw attackers away from (.+)\.$/,'Gunakan pancingan $1 sejak awal agar musuh menjauh dari $2.'],
    [/^Give (.+) the unused (.+) in your bag\.$/,'Pakaikan $2 yang belum digunakan di tas pada $1.'],
    [/^Upgrade Blacksmith Lv\. (\d+) to Lv\. (\d+) to craft (.+) Epic gear for (.+)\.$/,'Tingkatkan Blacksmith dari Lv. $1 ke Lv. $2 untuk menempa perlengkapan Epic $3 bagi $4.'],
    [/^Build the Blacksmith to fill (.+)’s empty (.+) slot\.$/,(_,hero,slot)=>'Bangun Blacksmith untuk mengisi slot '+part(slot)+' milik '+hero+'.'],
    [/^(.+?) (Main Hand|Off Hand|Helmet|Chest Armor|Leg Armor|Boots)\. (?:Need (.+?)\.|Ready to craft\.)(?: Replay Floor (\d+) for the material\.)?$/,(_,gear,slot,need,floor)=>
      part(slot)+' '+gear+'. '+(need?'Masih perlu '+need+'.':'Siap ditempa.')+(floor?' Ulangi lantai '+floor+' untuk mendapatkan bahan.':'')],
    [/^(.+) is Lv\. (\d+), (\d+) levels behind the team lead\. Earn EXP in easier fights\.$/,'$1 masih Lv. $2, tertinggal $3 level dari hero tertinggi. Cari EXP di pertempuran yang lebih mudah.'],
    [/^(.+) reached Lv\. (\d+) cap\. Ascension is available\.$/,'$1 mencapai batas Lv. $2. Ascension sudah tersedia.'],
    [/^(.+) reached Lv\. (\d+) cap\. Ascension costs (\d+) gold and (\d+) shards\.$/,'$1 mencapai batas Lv. $2. Ascension memerlukan $3 Gold dan $4 Shard.'],
    [/^Raise (.+) from Lv\. (\d+) to Lv\. (\d+) to unlock (.+) Lv\. (\d+)\.$/,'Naikkan $1 dari Lv. $2 ke Lv. $3 untuk membuka $4 Lv. $5.'],
    [/^(.+ Lv\. \d+ → \d+)\. Costs (\d+) tomes\.$/,'$1. Biaya $2 Tome.'],
    [/^(.+ Lv\. \d+ → \d+)\. Farm tomes in Material \((\d+\/\d+)\)\.$/,'$1. Cari Tome di dungeon Material ($2).'],
    [/^No healer deployed\. Select (.+) at 20% HP before retrying\.$/,'Tim belum punya penyembuh. Pilih $1 dengan ambang 20% HP sebelum mencoba lagi.'],
    [/^Morning, day, dusk and night repeat every (\d+) minutes\. Select a hero in town to follow them\.$/,'Siklus pagi, siang, senja, dan malam berulang tiap $1 menit. Pilih hero di kota untuk mengikutinya.'],
    [/^Forge (.+) Epic gear\. Defeat (.+) on floor (\d+)\.$/,'Untuk menempa perlengkapan Epic $1. Kalahkan $2 di lantai $3.'],
    [/^Continue at (\d+)$/,'Lanjut di $1'],
    [/^Goals (\d+\/3)$/,'Target $1'],
    [/^Lesson (\d+)$/,'Pelajaran $1'],
    [/^Hi, (.+)! I’m Lumi\. Let’s climb the Spire together\.$/,'Hai, $1! Aku Lumi. Ayo kita daki Spire bersama!'],
    [/^(\d+) rewards? ready! Check the journal before we climb\.$/,'$1 hadiah siap diambil! Periksa jurnal sebelum kita mendaki.'],
    [/^Tower F(\d+) cleared$/,'Menara F$1 selesai'],
    [/^City cap (\d+)/,'Batas kota $1'],
    [/^Not built → (.+)$/,'Belum dibangun → $1'],
    [/^Recover 1 stamina every 5 minutes, up to (\d+)\. Each Daily attempt costs 20 stamina\.$/,'Pulih 1 stamina tiap 5 menit hingga $1. Tiap percobaan dungeon harian memakai 20 stamina.'],
    [/^Summoning (.+) again gives a fragment\. Spend ([\d /]+) fragments for R1–R5 respectively to gain \+1\.5% core stats per rank, up to \+7\.5%\. Rarity stays the same\.$/,'Summon $1 lagi memberi satu fragmen. Gunakan $2 fragmen berturut-turut untuk R1–R5. Statistik dasar naik 1,5% tiap peringkat, maksimal 7,5%. Kelangkaan tetap sama.'],
    [/^Use (\d+) fragments?$/,'Gunakan $1 fragmen'],
    [/^Shield all allies from 65% damage for ([\d.]+)s\.$/,'Lindungi semua sekutu dari 65% kerusakan selama $1 detik.'],
    [/^Boost the highest-DPS teammate for 6s \(\+([\d.]+)% damage, \+10% basic attack speed\)\. Use estimated DPS before the first hit\.$/,'Perkuat rekan dengan DPS tertinggi selama 6 detik (+$1% kerusakan, +10% kecepatan serangan dasar). Sebelum serangan pertama, gunakan perkiraan DPS.'],
    [/^4★ odds by pull: (.+)\. Singles and ×10 share both counters\. Heroes of the same rarity have equal odds\. Each 4★ hero has about a ([\d.]+)% chance on the next pull\. Duplicates give one hero fragment for Resonance or Hero Fusion\. Dismantle in Inventory for 3 shards per star\.$/,'Peluang 4★ berdasarkan urutan Summon: $1. Kedua hitungan berlaku bersama untuk Summon tunggal dan ×10. Peluang tiap hero dengan kelangkaan sama setara. Tiap hero 4★ berpeluang sekitar $2% pada Summon berikutnya. Duplikat memberi satu fragmen untuk Resonansi atau Fusi Hero. Urai di Tas untuk mendapat 3 Shard per bintang.'],
    [/^Floor (\d+)$/,'Lantai $1'],
    [/^Floors$/,'Lantai'],
    [/^Preview floor (\d+)$/,'Lihat lantai $1'],
    [/^Repeat Floor (\d+)$/,'Ulangi Lantai $1'],
    [/^Clear floor (\d+)$/,'Tuntaskan lantai $1'],
    [/^Clear floor (\d+) to unlock this chapter\.$/,'Tuntaskan lantai $1 untuk membuka bab ini.'],
    [/^After floor (\d+)$/,'Setelah lantai $1'],
    [/^Clear F(\d+) for Tier (\d+)$/,'Tuntaskan F$1 untuk tingkat $2'],
    [/^Clear F(\d+)(.*)$/,'Tuntaskan F$1$2'],
    [/^Tier (\d+)$/,'Tingkat $1'],
    [/^Party (\d+)$/,'Tim $1'],
    [/^Move (.+) from Party (\d+) to Party (\d+)\?$/,'Pindahkan $1 dari Tim $2 ke Tim $3?'],
    [/^([\d,]+) power$/,'Kekuatan $1'],
    [/^([\d/]*\s*)Power ([\d,]+)$/,'$1Kekuatan $2'],
    [/^Fatigue (\d+\/100)$/,'Kelelahan $1'],
    [/^(.+) hero EXP$/,'$1 EXP hero'],
    [/^(.+) EXP per hero$/,'$1 EXP per hero'],
    [/^(.+) Necklace or Ring$/,'Kalung atau Cincin $1'],
    [/^(\d+%) per win$/,'$1 tiap kemenangan'],
    [/^(\d+) victories$/,'$1 kemenangan'],
    [/^(\d+) floors cleared$/,'$1 lantai dituntaskan'],
    [/^(\d+) parries$/,'$1 tangkisan'],
    [/^(\d+) XP per victory$/,'$1 XP per kemenangan'],
    [/^(\d+) enemies defeated$/,'$1 musuh dikalahkan'],
    [/^(\d+) auto-parries$/,'$1 tangkisan otomatis'],
    [/^(\d+) ready across all tabs$/,'$1 siap diklaim di semua tab'],
    [/^(\d+) unclaimed$/,'$1 belum diklaim'],
    [/^Expires (.+)$/,'Kedaluwarsa $1'],
    [/^(\d+ \/ \d+) heroes$/,'$1 hero'],
    [/^Consume (\d+) fragments?$/,'Gunakan $1 fragmen'],
    [/^([\d/]+) fragments?$/,'$1 fragmen'],
    [/^(\w+) fragment$/,'Fragmen $1'],
    [/^(.+) EXP at Lv\. (\d+)$/,'$1 EXP di Lv. $2'],
    [/^(\d+) owned$/,'$1 dimiliki'],
    [/^(\d+) available$/,'$1 tersedia'],
    [/^(\d+ \/ \d+) enemies$/,'$1 musuh'],
    [/^(\d+ \/ \d+) relics$/,'$1 relik'],
    [/^Hunt the (.+)$/,'Buru $1'],
    [/^Potions ×(\d+)$/,'Ramuan ×$1'],
    [/^Tower fatigue \+(\d+)$/,'Kelelahan Menara +$1'],
    [/^\+(\d+) Adventurer XP$/,'+$1 XP Petualang'],
    [/^\+(\d+) EXP per party hero below cap$/,'+$1 EXP per hero tim yang belum mencapai batas level'],
    [/^Used (\d+)$/,'Terpakai $1'],
    [/^Left (\d+)$/,'Sisa $1'],
    [/^(\d+) compatible items available$/,'$1 barang yang cocok'],
    [/^R(\d+) grants (.+) core stats$/,'R$1 memberi $2 statistik dasar'],
    [/^(.+) growth \/ level$/,'$1 pertumbuhan / level'],
    [/^(.+) base$/,'$1 dasar'],
    [/^Find (\d+)$/,'Cari $1'],
    [/^Summon ×(\d+)$/,'Summon ×$1'],
    [/^(\d+) pulls? left$/,'$1 Summon lagi'],
    [/^4★ chance next pull: (.+)\. Odds rise from pull 71\. Any 4★ resets this counter\.$/,'Peluang 4★ berikutnya $1. Peluang naik mulai Summon ke-71. Setiap 4★ mengulang hitungan ini.'],
    [/^Choose target for (.+)$/,'Pilih target untuk $1']
  ]
  function part(value){
    const label=value.trim()
    if(!/[A-Za-z]/.test(label))return value
    if(label.endsWith(' ›'))return part(value.slice(0,value.lastIndexOf(' ›')))+' ›'
    if(Object.hasOwn(spireIndonesian,label))return value.replace(label,()=>spireIndonesian[label])
    for(const [pattern,result] of patterns){
      if(pattern.test(label))return value.replace(label,()=>label.replace(pattern,result))
    }
    return value
  }
  function text(value){
    if(language==='en'||!value)return value
    if(Object.hasOwn(spireIndonesian,value.trim()))return part(value)
    const boss=' Defeat the boss to win. At half HP, break the ward in 4s or take double area damage.'
    if(value.endsWith(boss))return part(value.slice(0,-boss.length))+
      ' Kalahkan bos untuk menang. Saat HP tinggal separuh, hancurkan pelindung dalam 4 detik atau terima dua kali kerusakan area.'
    const wave=value.match(/^(.+) Survive (\d+)s\. Reinforcements every ([\d.]+)s, up to (\d+) enemies\.$/)
    if(wave)return part(wave[1])+' Bertahan '+wave[2]+' detik. Bala bantuan tiap '+wave[3]+' detik, maksimal '+wave[4]+' musuh.'
    if(value.startsWith('Final blow · '))return part(value)
    if(value.startsWith('✦ '))return '✦ '+text(value.slice(2))
    if(value.includes('　✦　'))return value.split('　✦　').map(part).join('　✦　')
    return value.split('·').map(part).join('·')
  }

  // Keep the source on each live node so switching languages preserves UI state.
  const sources=new WeakMap()
  const skip='script,style,svg,template,[translate="no"],.who strong,#profileUsername,.hallIdentity h3,.words'
  const attrs=['aria-label','title','placeholder']
  function render(node,attr){
    const value=attr?node.getAttribute(attr):node.data
    if(!value||!/[A-Za-z]/.test(value))return
    const entries=sources.get(node)??{}
    const old=entries[attr]
    if(old?.output===value&&old.language===language)return
    const source=old?.output===value?old.source:value
    const output=text(source)
    if(value===output)return
    entries[attr]={source,output,language}
    sources.set(node,entries)
    if(attr)node.setAttribute(attr,output)
    else node.data=output
  }
  function visit(node){
    if(node.nodeType===3)return render(node)
    if(node.nodeType!==1||node.matches(skip))return
    for(const attr of attrs)if(node.hasAttribute(attr))render(node,attr)
    for(const child of node.childNodes)visit(child)
  }
  const observer=new MutationObserver(records=>{
    for(const record of records){
      const el=record.target
      if(!el.isConnected||el.closest(skip))continue
      if(record.type==='attributes')render(el,record.attributeName)
      else for(const node of record.addedNodes)if(node.isConnected)visit(node)
    }
  })
  function apply(){
    observer.disconnect()
    document.documentElement.lang=language
    visit(document.body)
    if(language==='id')observer.observe(document.body,{childList:true,subtree:true,attributeFilter:attrs})
  }
  function set(code){
    if(!['id','en'].includes(code)||code===language)return
    language=code
    try{localStorage.setItem(key,code)}catch{}
    apply()
  }
  apply()
  return {get language(){return language},set,text}
})()
