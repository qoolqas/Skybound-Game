'use strict'
// Loaded last by the local source only. Never write fixture heroes into the guest roster.
;(()=>{
  const prefixes=['Luna','Cinder','Astra','Nova','Ash','Cloud','Frost','Mira','Ember','Sol']
  const suffixes=['Vale','Sky','Bloom','Blade','Song','Wing','Dawn','Rain','Rose','Moon']
  const players=Array.from({length:100},(_,i)=>{
    const username=i===27?'Raveen':prefixes[i%10]+suffixes[Math.floor(i/10)]
    const portrait=catalog[(i*7+3)%catalog.length].id
    const floor=60-Math.floor(((i*17+5)%100)*.58)
    const pulls=2450-23*((i*31+12)%100)
    const group=[0,1,2,3,4].map((slot)=>{
      const def=catalog[(i*7+slot*5+3)%catalog.length]
      const level=Math.max(5,progression.caps[def.originStar][5]-Math.floor(i*.4)-slot)
      const power=29000-i*245-slot*570+(i*slot*91)%450
      const rank=Math.max(1,Math.floor(level/4))
      const items=slots.map((_,k)=>{
        const g={slot:k,role:def.class,rarity:i<70?2:1,setId:epicSets[5-Math.floor(i/17)].id}
        return g
      })
      const ascension=progression.caps[def.originStar].findIndex(n=>n>=level)
      const resonance=5-Math.floor(i/17)
      const state={heroes:[{heroDefinitionId:def.id,level,ascensionRank:ascension,resonanceRank:resonance}],city:[4,4,0,0,0,4]}
      const battle=hallBattleStats(gearStatsFor(state,0,items.map(modifiers),setProgress(items)))
      return {slot,id:def.id,level,power,gear:items.map(hallGear),ascension,resonance,battle,
        skills:{active:rank,ultimate:Math.max(1,rank-1),passive:Math.max(1,rank-2)}}
    })
    return {username,portrait,owned:Math.max(5,catalog.length-Math.floor((2450-pulls)/120)),level:60-Math.floor(i/2),floor,pulls,dragon:7235+i*47,party:group,
      power:group.reduce((sum,h)=>sum+h.power,0),mine:i===27}
  })
  players.forEach((player,i)=>{
    player.dragonBuilds=[player.party,players[(i+1)%players.length].party]
    player.dragonTeams=player.dragonBuilds.map(team=>team.map(({id,level})=>({id,level})))
  })
  const updated=new Date().toISOString()
  SpireAccount.ranking=async(category,_batch,profile)=>{
    if(profile)return players.find(r=>r.username===profile)
    const rows=[...players].sort((a,b)=>category==='dragon'?a.dragon-b.dragon:b[category]-a[category])
      .map((r,i)=>({...r,place:i+1,score:r[category]}))
      .filter(r=>r.mine||r.place<=20)
    return {preview:true,updated,rows}
  }
  if(location.hash==='#leaderboard'&&location.search==='?guest'){
    dismiss()
    go('hall power')
  }
})()
