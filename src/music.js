'use strict'
// Original score. Each bar holds a root, then a major (+) or minor (-)
// triad. Melody tuples are [eighth-note offset, MIDI pitch, length].
const themes={
  home:{
    name:'Above the Clouds',bpm:78,voice:'flute',pulse:'harp',
    chords:[38,33,-35,30,31,38,-28,33],
    tune:[
      [[0,69,3],[3,71,1],[4,74,3],[7,76,1]],
      [[0,73,3],[4,69,2],[6,64,2]],
      [[0,66,3],[3,69,1],[4,71,4]],
      [[0,70,5],[6,66,1],[7,69,1]],
      [[0,71,2],[2,74,2],[4,79,3],[7,78,1]],
      [[0,76,1],[1,74,4],[6,69,2]],
      [[0,67,2],[2,66,1],[3,64,3],[6,71,2]],
      [[0,69,4],[5,64,1],[6,66,1],[7,68,1]]
    ]
  },
  sky:{
    name:'Banners in the Wind',bpm:114,voice:'horn',pulse:'harp',
    chords:[-38,34,29,36,-38,-33,34,33],
    tune:[
      [[0,62,2],[2,69,1],[3,69,2],[5,65,1],[6,69,2]],
      [[0,70,3],[3,69,1],[4,65,2],[6,62,2]],
      [[0,60,1],[1,65,2],[3,69,1],[4,72,3],[7,74,1]],
      [[0,76,3],[4,72,2],[6,67,1],[7,64,1]],
      [[0,65,2],[2,69,1],[3,74,3],[6,76,2]],
      [[0,72,3],[3,69,2],[5,67,1],[6,64,2]],
      [[0,65,2],[2,70,2],[4,74,3],[7,72,1]],
      [[0,73,4],[4,69,2],[7,61,1]]
    ]
  },
  frost:{
    name:'The Glass Cathedral',bpm:94,voice:'bell',pulse:'harp',
    chords:[-40,36,31,38,-33,-40,36,35],
    tune:[
      [[0,83,3],[3,79,1],[4,78,2],[6,76,2]],
      [[1,79,2],[3,76,2],[6,72,2]],
      [[0,74,3],[3,79,1],[4,83,3],[7,86,1]],
      [[0,81,5],[6,78,2]],
      [[0,76,2],[2,81,1],[3,84,3],[6,83,1],[7,81,1]],
      [[0,79,3],[4,71,1],[5,76,2]],
      [[0,72,3],[3,76,1],[4,79,2],[6,84,2]],
      [[0,83,3],[4,78,2],[6,75,2]]
    ]
  },
  ember:{
    name:'March of Embers',bpm:128,voice:'horn',pulse:'strings',
    chords:[-33,29,-38,40,-33,36,34,40],
    tune:[
      [[0,57,2],[3,64,1],[4,69,2],[6,68,1],[7,69,1]],
      [[0,72,3],[3,69,1],[4,65,3]],
      [[0,62,2],[3,65,1],[4,69,2],[6,74,2]],
      [[0,71,2],[2,68,2],[4,64,2],[7,59,1]],
      [[0,60,2],[2,64,1],[3,69,1],[4,72,3],[7,74,1]],
      [[0,76,3],[3,72,2],[6,67,2]],
      [[0,70,2],[3,65,1],[4,62,1],[5,65,1],[6,70,2]],
      [[0,68,4],[4,64,1],[5,59,1],[6,56,2]]
    ]
  },
  boss:{
    name:'Crownfall',bpm:140,voice:'horn',pulse:'strings',
    chords:[-38,39,-38,33,34,-31,39,33],
    tune:[
      [[0,62,3],[3,69,1],[4,74,3],[7,72,1]],
      [[0,70,2],[2,67,2],[4,63,2],[6,70,1],[7,67,1]],
      [[0,65,1],[1,62,2],[3,69,1],[4,74,2],[6,77,2]],
      [[0,76,3],[3,73,2],[6,69,2]],
      [[0,70,3],[3,74,1],[4,77,3],[7,79,1]],
      [[0,82,2],[2,79,1],[3,74,3],[6,70,2]],
      [[0,75,2],[2,70,2],[4,67,2],[6,63,2]],
      [[0,64,2],[2,69,1],[3,73,2],[5,76,1],[6,81,2]]
    ]
  }
}
function musicScene(stage){
  if(!stage)return 'home'
  if(stage.celestia)return stage.boss?'boss5':stage.floor<65?'sky':'frost'
  return stage.boss?'boss'+stage.chapter:['sky','ember','frost','frost','ember','sky'][stage.chapter]
}
function scoreFor(scene){
  if(!scene.startsWith('boss'))return themes[scene]
  const chapter=Number(scene.at(-1))
  return {...themes.boss,bpm:128+chapter*5,shift:[-2,3,-4,2,-5,0][chapter],
    accent:['harp','horn','bell','bell','horn','harp'][chapter],name:['Goblin Court','War Throne','Sanctum of Fangs','Frozen Throne','Crown of Cinders','Black Crown'][chapter]}
}
function scoreStep(score,step,time,band){
  const bar=Math.floor(step/8)%8,i=step%8,second=step%128>=64
  const home=score===themes.home,ice=score===themes.frost,boss=!!score.accent
  const hard=boss||score===themes.ember
  const chord=score.chords[bar],root=Math.abs(chord)+(score.shift||0)
  const triad=[root,root+7,root+12,root+(chord<0?15:16),root+19,root+24]
  const beat=30/score.bpm
  function note(voice,key,length,volume,pan=0,delay=0){
    band.note(voice,key,time+delay,length*beat,volume,pan)
  }
  if(i===0){
    for(const j of [1,2,3,4])note('pad',triad[j],8,.043,(j-2.5)*.38)
    if(bar%4===0&&!home)band.cymbal(time,ice?.028:.064)
  }
  if(!i||i===4||hard&&[3,6].includes(i)){
    note('bass',root+(i===4&&!hard?7:0),hard?1.7:3.7,home?.11:.15)
  }
  const pattern=hard?[0,2,1,3,2,1,4,3]:ice?[2,4,5,3,1,4,3,4]:[1,2,3,4,5,4,3,2]
  const arpeggio=triad[pattern[i]]
  note(score.pulse,arpeggio+(ice?12:0),hard?.76:2.3,i%2?.046:.07,-.34,i%2?.012:0)
  if(boss&&[0,3,6].includes(i))note(score.accent,arpeggio+12,1.5,.08,.42)
  for(const [at,pitch,length] of score.tune[bar]){
    if(i!==at)continue
    const key=pitch+(score.shift||0)
    note(score.voice,key,length*.94,.12,.13)
    if(second||boss)note(second?'strings':'pad',key-12,length*.92,.071,-.18,.018)
    if(second&&length>=3)note('bell',key+(ice?0:12),2,.039,.48,.04)
  }
  if(home)return
  if(!i||i===4||hard&&(i===3||i===7))band.drum(time,i%4?95:68,ice?.08:i%4?.11:.23)
  if(!ice&&(i===2||i===6||boss&&bar%4===3&&i===7))band.snare(time,boss?.12:.075)
  if(i%2&&(!ice||second))band.tick(time,.026)
}
