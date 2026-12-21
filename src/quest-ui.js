'use strict'
let questTab='Journey',questChapter=null,questFilter='All'
function accountRecords(){
  const totals=questLog(p).total
  const labels={kills:'Enemies defeated',bosses:'Tower boss victories',flawless:'Victories without losses',
    breaks:'Boss Breaks',ultimates:'Ultimates cast',drinks:'Potions used',dungeons:'Daily victories',
    stamina:'Stamina spent',battleGold:'Battle gold',crafted:'Gear crafted',brewed:'Potions brewed',
    shifts:'Completed shifts collected',summons:'Summons'}
  return '<details><summary>Account statistics</summary><small>Recorded since the Quest Journal update</small>'+
    Object.entries(labels).map(([key,label])=>'<div class="between"><p>'+label+'</p><b>'+fmt(totals[key]||0)+'</b></div>').join('')+'</details>'
}
function questAction(cmd,arg){
  if(cmd==='qtab')questTab=arg
  else if(cmd==='qchapter'){questTab='Journey';questChapter=Number(arg);questFilter='All'}
  else if(cmd==='qfilter')questFilter=arg
  else if(cmd==='qgo'){
    const q=questBook(p).find(q=>String(q.id)===arg)
    if(!q||q.locked||q.done)return questPanel()
    if(q.go==='mine'&&!p.city[4])return go('site 4')
    if(q.go==='alchemy'&&!p.city[3])return go('site 3')
    if(q.go==='boss')return go(p.clear<10?'challenge':'browse '+Math.floor(p.clear/10)*10)
    return go(q.go)
  }else{
    const scroll=modal.querySelector('.questList')?.scrollTop||0
    const loot=claimQuests(p,arg)
    if(Object.keys(loot).length)save()
    questPanel()
    $('.questList').scrollTop=scroll
    if(Object.keys(loot).length)toast(Object.entries(loot).map(([key,n])=>'+'+fmt(n)+' '+keys[key]).join(' · '))
    return
  }
  questPanel()
}
function questPanel(){
  page='quests'
  questChapter??=Math.min(chapters.length-1,Math.floor(p.clear/10))
  const book=questBook(p),ready=book.filter(canClaimQuest),i=questChapter
  const tab=(name,command,selected,flag)=>btn(name+(flag?' <b>◆</b>':''),command,selected?'on':'')
  const tabs=['Journey','Daily','Weekly','Achievements'].map(t=>tab(t,'qtab '+t,t===questTab,ready.some(q=>q.tab===t))).join('')
  let rows=book.filter(q=>q.tab===questTab),intro=''
  if(questTab==='Journey'){
    const region=chapters[i],locked=p.clear<i*10
    const floors=chapters.map((c,k)=>tab((10*k+1)+'–'+(10*k+10),'qchapter '+k,k===i,ready.some(q=>q.chapter===k))).join('')
    const chests=rows.filter(q=>q.chapter===i&&q.type==='Chest')
    rows=rows.filter(q=>q.chapter===i&&q.type!=='Chest')
    const done=chests.at(-1).value
    const filters=['All','Main','Side','Development','Challenge'].map(t=>tab(t,'qfilter '+t,t===questFilter,false)).join('')
    intro='<nav class="qFloors">'+floors+'</nav>'+
      '<section class="qRegion" style="background-image:linear-gradient(90deg,#07182cf5,#0a1b2e85),url('+region.art+')">'+
      (p.lumi?.hidden?'':lumi.portrait(locked?'curious':done===20?'excited':'map'))+
      heading(region.name,done+' / 20')+'<p>'+(locked?'Clear floor '+i*10+' to unlock this chapter.':chapterMissions[i].lore)+'</p>'+bar(done*5)+'</section>'+
      '<div class="qChests">'+chests.map(q=>btn('<strong>'+(q.claimed?'✓ ':canClaimQuest(q)?'Claim · ':'')+q.target+' / 20</strong>'+rich(q.loot),'claim '+q.id,canClaimQuest(q)?'ready':'',!canClaimQuest(q))).join('')+'</div>'+
      '<nav class="qFilters">'+filters+'</nav>'
    if(questFilter!=='All')rows=rows.filter(q=>q.type===questFilter)
  }else{
    const info={Daily:'Complete any 5 for the chest · Resets at local midnight',
      Weekly:'Resets on Monday at local midnight',Achievements:'Diamonds only · Each milestone pays once'}
    if(questTab==='Daily')rows.unshift(rows.pop())
    intro='<small>'+info[questTab]+'</small>'
  }
  const cards=rows.map(q=>{
    const waiting=q.id==='daily-bonus'&&!q.done
    const state=q.claimed?'Claimed':q.locked?'Locked':q.done?'Claim':waiting?'Pending':'Go'
    const command=q.done?'claim '+q.id:'qgo '+q.id
    const progress=q.type==='Main'?(q.locked?'After floor '+q.requires:q.done?'Complete':'In progress'):fmt(q.value)+' / '+fmt(q.target)
    return '<article class="qCard '+(q.type||'')+(q.claimed?' taken':'')+'"><div>'+
      '<small>'+(q.type||questTab)+' · '+progress+'</small><h3>'+q.name+'</h3><p>'+q.desc+'</p>'+
      rich(q.loot)+'</div><div class="qControls">'+btn(state,command,canClaimQuest(q)?'gold':'sub',waiting||q.locked||q.claimed)+
      (!q.done&&!q.locked?trackButton('quest:'+q.id):'')+'</div></article>'
  }).join('')
  panel('Quest Journal','<nav class="qTabs">'+tabs+'</nav><div class="questList">'+intro+'<div class="qCards">'+cards+'</div></div>'+
    '<div class="between qFooter"><small>'+ready.length+' ready across all tabs</small>'+action('Claim All','claim all',!ready.length)+'</div>','',true)
  modal.classList.add('journal')
}
