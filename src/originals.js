'use strict'
const originalRoster = [
  ['Alden','Warrior','Crimson Swordmaster',3,490,32,13,1.45,'Sword Slash','Crimson Storm','Strike twice and counter hits for 4s.','Slash all enemies with a storm of fire.','#ff7557'],
  ['Lyra','Archer','Whisper of the Grove',3,325,30,8,1.25,'Twin Shot','Arrow Rain','Fire two piercing shots at the weakest foe.','Rain arrows across the field.','#6affae'],
  ['Kael','Tank','Sapphire Vanguard',3,680,21,21,1.8,'Shield Bash','Aegis Wall','Hold 2 enemies passively. Taunt up to 3 and halve incoming damage for 5s.','Shield all allies from 65% damage for 7s.','#79d7ff'],
  ['Selene','Mage','Astral Enchantress',3,298,41,6,2,'Starfall','Eclipse','Hit every foe and stun for 1.4s.','Freeze the field for 3s and deal heavy damage.','#cd8aff'],
  ['Aria','Support','Dawn Priestess',3,365,21,10,1.7,'Holy Light','Daybreak','Restore health to the most wounded ally.','Heal all allies and boost their damage by 5% for 7s.','#ffea93'],
  ['Ren','Assassin','Veil of Dusk',3,365,35,9,1.35,'Ambush','Nightfall','Ambush a priority target, favoring healers, mages and archers.','Deliver a devastating blow to the weakest enemy.','#c3a5ff']
]

const foundingProfiles={
  'original-alden':{
    originWorld:'Dunfell',personality:'Headstrong',
    appearanceDescription:'A red-haired swordsman in black plate with a crimson cloak.',
    lore:'Alden taught the smith’s apprentices to parry by striking sparks from the anvil. One winter evening, a second shower of sparks answered from high on the Spire. He has carried his old practice blade ever since.',
    gameplay:'Counterattacks and sweeping strikes'
  },
  'original-lyra':{
    originWorld:'Nehra',personality:'Observant',
    appearanceDescription:'A green-haired archer wrapped in a leaf-green hood and gold trim.',
    lore:'Two arrows hang above the orchard gate in Nehra. Lyra shot both through the same falling leaf to win a place on the watch. She left when the trees began dropping leaves dusted with frost in midsummer.',
    gameplay:'Focused shots and volleys'
  },
  'original-kael':{
    originWorld:'Skyward Citadel',personality:'Steadfast',
    appearanceDescription:'A dark-haired knight in silver plate behind a blue shield edged in gold.',
    lore:'When the Gale Bridge buckled, Kael braced his shield across the gap. The last child to cross scratched a tiny boat into its paint. He polishes around it.',
    gameplay:'Taunts and party protection'
  },
  'original-selene':{
    originWorld:'Moonfrost Sanctum',personality:'Inquisitive',
    appearanceDescription:'A violet-haired mage in a wide hat carrying a staff crowned with a purple orb.',
    lore:'Selene spent twelve winters charting the stars through a hole in the observatory roof. Last night one of them vanished. This morning she found it glowing inside her staff.',
    gameplay:'Area damage and crowd control'
  },
  'original-aria':{
    originWorld:'Vesna Reach',personality:'Warmhearted',
    appearanceDescription:'A blonde priestess in white and gold carrying a sunlit staff.',
    lore:'Aria sang the morning ferry across the river long before she took her vows. Wounded travelers still wake to that tune, and those strong enough to sing take the next verse.',
    gameplay:'Healing and party attack support'
  },
  'original-ren':{
    originWorld:'Ilyros',personality:'Guarded',
    appearanceDescription:'A silver-haired assassin with a black face covering and a violet blade.',
    lore:'Ren once stole a ledger from the harbor watch and spent a year returning the coins listed beside each name. The last entry bears his own name and a floor number.',
    gameplay:'Priority strikes and finishing blows'
  }
}
