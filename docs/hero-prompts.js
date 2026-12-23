'use strict'
// Art direction specific to the one-star wave. Core identity comes from roster.js.
const direction={
  brann:{
    prop:'A round shield of three uneven oak planks with two dark wooden crossbars, no metal rim. Brown trousers and soft work shoes.',
    card:'At the gate of Dunfell in honey-colored morning light. He leans into the shield, peering over its chipped edge with raised brows and a determined mouth. A timber hinge and distant rooftops suggest the scale of his village.',
    run:'Short weighty steps. Keep the shield forward on his left forearm, right hand balancing him. The rope ends lag behind his hips.',
    strike:'Draw his left shoulder back. Sink behind the shield. Drive its flat face forward in a short shoulder-led bash. Let the elbow soften on recoil.',
    brace:'Crouch, both feet planted behind the upright wooden shield.'
  },
  mara:{
    prop:'A short, broad ashwood paddle held in both hands, faded blue sash, rolled trousers and worn shoes.',
    card:'On a stone landing in Vesna Reach under cool reflected light. She steps across the path of an unseen danger, paddle held diagonally across her chest. A wet braid rests against her shoulder and reeds bend behind her.',
    run:'Solid quick steps with the paddle across the body. Her auburn braid swings a beat behind her shoulders.',
    strike:'Shift the paddle head across her chest. Push off the rear foot and step sideways to intercept. Shove the broad blade rightward with both hands, then settle back.',
    brace:'Plant the paddle crosswise and lean into it with both elbows bent.'
  },
  oren:{
    prop:'A compact rectangular wooden cargo frame strapped to his back, one ochre bundle tied down with pale rope, brown cloth trousers and sandals.',
    card:'Beside a canvas caravan in Qasrin at sunset. He hooks one hand under his strap and turns a broad shoulder to shelter someone out of frame. Warm light picks out worn stitches and his reassuring smile.',
    run:'Heavy measured footfalls. The cargo follows his torso with a small delayed bounce and stays strapped down.',
    strike:'Grip both cargo straps. Lower his center of gravity. Turn the leading shoulder and drive it into a short powerful bump. Rock back under the weight.',
    brace:'Tuck the chin, grip the straps and present the leading shoulder.'
  },
  tilda:{
    prop:'A short hazel shepherd’s crook with a distinctive curled tip, cream wool shawl pinned with a plain wooden toggle and brown work shoes.',
    card:'On a breezy hillside in Skeld. She hesitates for a breath, then lifts her crook across the path. Backlit wool fibers and windblown grass frame her gentle, watchful expression.',
    run:'Springy sidesteps with the crook tucked close. Keep the shawl fastened as its hem lifts.',
    strike:'Slip her head back, gather the crook at her near hip, and pivot into a quick outward sweep with the curved end. Regain her stance with a light hop.',
    brace:'Turn the crook across her torso, knees bent to sidestep.'
  },
  dain:{
    prop:'A short-handled woodcutting axe with a dull single iron bit and pale wooden haft, rust-colored shirt, charcoal trousers and worn boots.',
    card:'In a Dunfell woodlot after rain. He pauses with the axe near one shoulder, both hands rough from work. His brow tightens as he looks toward the viewer. A sunlit split log sits behind him.',
    run:'Firm deliberate strides, both hands stabilizing the axe near his hip. Keep the axe head clear of his legs.',
    strike:'Slide the upper hand up the haft. Raise the axe beside his head and rotate the shoulders. Chop down and forward with a strong diagonal arc, ending low before recovery.',
    brace:'Catch the force against the haft held diagonally in both hands.'
  },
  kessa:{
    prop:'A square wooden mill mallet with a short dark handle, ochre work apron dusted with flour, indigo sleeves rolled above the elbow and simple boots.',
    card:'In the open door of an Oru Vale mill. She tests the mallet’s weight with a practical, skeptical expression. Warm light catches flour in the air, with a softly blurred mill wheel behind.',
    run:'Compact athletic pace. Keep the mallet head low and the apron tied. Braids trail the head turn.',
    strike:'Set the feet wide. Coil at the waist with the mallet by the rear hip. Unwind into a weighty horizontal hammer strike, briefly overbalance and pull it back.',
    brace:'Hold the mallet head near her shoulder and the handle across her chest.'
  },
  pell:{
    prop:'One blunt wooden dock hook on a stubby shaft, rust-red rope loop fixed to his belt, cropped trousers and canvas shoes.',
    card:'On an Ilyros pier with cobalt water behind him. He raises the dock hook in a loose grip, half grinning as if about to pull a trick. Sunlight catches the patches on his shirt.',
    run:'Long loose steps, curved hook carried tip forward, small rope loop swinging at his hip.',
    strike:'Pull the elbow back and extend the hook toward the right. Catch with the curved tip, snap the elbow inward to reel the target in, then recover. Show one readable hook-and-pull gesture.',
    brace:'Turn the shaft outward at chest height with the point well clear of his face.'
  },
  yara:{
    prop:'A slim flexible orchard pruning rod made of dark fruitwood, narrow amber sash, cream sleeves, wrapped hands, dark trousers and cloth shoes.',
    card:'Between rows of pear trees in Nehra. Her wrapped front hand tests the balance of a pruning rod while the other is open for balance. The stance is self-taught, the gaze patient and precise.',
    run:'Light controlled steps with the rod nearly horizontal and the free hand balancing her. Keep her hair tied.',
    strike:'Redirect an imagined blow with a short wrist turn. Load the rear leg, extend into a straight fencing thrust, withdraw the rod and regain balance.',
    brace:'Turn the wrist so the rod deflects a strike up and away from her face.'
  },
  nera:{
    prop:'Exactly one small plain iron dagger in her right hand, worn charcoal street tunic with a plum cloth belt, narrow trousers and soft shoes. Keep the face uncovered.',
    card:'At twilight in a narrow Ilyros lane. A strip of amber window light catches her eyes as she looks back over one shoulder. The little dagger is visible low beside her ribs. Her alert posture suggests raw talent.',
    run:'Quick low sprint with short ground contact. Keep the dagger close in the right hand and the empty left arm counterbalancing.',
    strike:'Dip low, load the back leg, then make one explosive short forward stab. Continue through the hips, draw the dagger back and rise to ready. Keep exactly one blade.',
    brace:'Duck sideways with the dagger tucked close, empty hand out for balance.'
  },
  lio:{
    prop:'A small handmade bent-wood bow with pale cord, a single ochre ribbon on the upper limb, plain cloth quiver, brown trousers and scuffed shoes.',
    card:'In a dew-bright orchard in Nehra. He squints down a hand-cut arrow with a curious tilt of the head, freckles visible. A golden ribbon on the bow catches the light against the leaves.',
    run:'Long slightly awkward strides. Carry the bow in the left hand, lowered and angled forward. Let the small ribbon trail.',
    strike:'Raise the handmade bow in the left hand, nock a single arrow with the right, draw to the cheek and take quick aim. Keep the little ribbon fixed to the upper limb.',
    brace:'Step back, bow lowered out of harm’s way and free forearm raised.'
  },
  finn:{
    prop:'Red bandana, patched shirt and two short knives, one in each hand. Wide frightened eyes and raised brows.',
    card:'On the deck of the Blackwake, glancing anxiously toward danger. Keep both short knives visible.',
    run:'Hurried steps with the bandana tails trailing behind. Keep the knives low and apart.',
    strike:'Flinch, then dart forward with one knife while keeping the other near his side. Pull both hands back into guard.',
    brace:'Hunch his shoulders and raise both knives defensively below his face.'
  },
  fenna:{
    prop:'An old dark hunting bow with faded linen grip, narrow cloth quiver, gray wool coat with a faded blue collar and simple boots.',
    card:'On a misty Skeld ridge. She holds her breath at full draw as a loose braid crosses her shoulder. Her gray-blue eyes stay clear against the pale sky. The line of the bow leads toward her gaze.',
    run:'Long quiet steps. Carry the bow low in the left hand. The loose braid and wool hem trail in the wind.',
    strike:'Lift the hunting bow in the left hand and nock a single arrow with the right. Draw deliberately until the string reaches the cheek. Hold a distinct, steady full-draw silhouette.',
    brace:'Lower the bow and lean back behind the raised free forearm.'
  }
}

const steps=[
  ['Kartu HD','card','3:4 · 1152 × 1536','Opsional, lampirkan kartu Alden sebagai acuan gaya saja.'],
  ['Model chibi','idle','1:1 · 1024 × 1024','Lampirkan kartu hero untuk identitas dan docs/character-style/nerissa-v2.png untuk gaya chibi.'],
  ['Lari','run','3 × 2 sel · 1536 × 1024','Lampirkan idle.png hero ini sebagai acuan utama.'],
  ['Serang','attack','3 × 2 sel · 1536 × 1024','Lampirkan idle.png yang sama. Cek frame kontak sebelum lanjut.'],
  ['Pose reaksi','actions','2 × 2 sel · 1024 × 1024','Lampirkan idle.png yang sama. Periksa urutan pose dan posisi kaki.']
]
function promptsFor(row){
  const [id,name,title,role,star,world,personality,appearance]=row
  const d=direction[id]
  const hero=`Original Skybound Spire character — ${name}, ${title}. ${star}-star ${role}, Common Folk of ${world}. ${personality} adult civilian. ${appearance} ${d.prop}
Keep a self-taught civilian silhouette. Everyday fabrics and practical repairs only. No armor, uniform, ornate equipment, enchanted weapons, magical aura or luxury accessories.`
  const chibi=`Skybound Spire chibi anime sprite in the Nerissa V2 style. Large rounded head, compact torso, short limbs, clean dark outlines, grouped hair locks, clear cel shading and restrained highlights, legible at 110 pixels. Body facing RIGHT, face turned three-quarters toward the viewer. Keep both eyes and pupils clearly visible in idle, running and normal attacks. Eye-level orthographic camera. Preserve the hero's skin tone, features, hair silhouette, clothes, palette, prop count, grip and handedness. Include feet, hair and entire prop with clear padding.
Real transparent PNG with alpha. No background, checkerboard, ground, cast shadow, lettering, interface, borders, VFX, motion trails, detached projectiles or other characters.`
  const sheet=`Use the attached idle sprite as the exact model. Create ONE still sprite sheet, 1536 × 1024, three equal columns and two equal rows, six 512 × 512 cells. Read left to right, then top to bottom. One full drawing per cell, six distinct keyframes. No grid lines, captions or numbers. Keep a fixed camera, body scale and hip anchor near the horizontal center of each cell. Keep grounded feet on a shared baseline near 90% cell height. Leave at least 8% clear margin. Keep every prop inside its cell. Animate in place without drifting across the sheet.`
  const attack=role==='Archer'?
    '1 ready, 2 lift and nock, 3 draw, 4 hold at full draw, 5 RELEASE with string snapped forward and arrow gone, 6 lower the bow toward ready. Show the arrow only while nocked.':
    role==='Assassin'?
    '1 ready, 2 crouched anticipation, 3 CONTACT at full extension, 4 follow through, 5 retract knife, 6 return toward ready.':
    '1 ready, 2 prepare, 3 maximum anticipation, 4 CONTACT at full reach, 5 follow through, 6 recover toward ready.'
  return [
    `Create ONE full-bleed vertical 3:4 HD character illustration, target 1152 × 1536, for a fantasy RPG card and profile. If a style reference is attached, borrow only its rendering quality, never its character or costume.

${hero}

${d.card}

Regular adult anime proportions. Eye-level camera, lens parallel to the ground. Center the character horizontally in a natural waist-up composition. Keep both eyes near the upper third, leave space above the hair, and show the defining prop clearly. Reserve the upper-right corner and lower quarter for UI added later. No low angle, overhead angle, Dutch tilt or foreshortened hero shot.
Expressive hand-painted anime face, fine fabric texture, controlled rim light, atmospheric depth, readable at thumbnail size. No chibi proportions, text, stars, labels, border, watermark, interface or other people. Output a single standalone illustration.`,
    `Create ONE 1024 × 1024 transparent PNG of the character in the attached card. Use that card for identity. Match the attached Nerissa V2 sprite's proportions, face angle, line weight and shading only. Keep the character's own design.

${hero}

${chibi}
Neutral ready pose, knees relaxed, hands visible, hips centered horizontally. Both feet near a shared baseline at 90% canvas height. Leave space for the prop and head. This is the master model for all later animation frames. No turnaround or multiple poses.`,
    `${sheet}

${hero}

${chibi}

RUN CYCLE. ${d.run}
1 left foot forward contact, 2 left leg takes weight and right foot passes, 3 left toe pushes off into a brief flight, 4 right foot forward contact, 5 right leg takes weight and left foot passes, 6 right toe pushes off into a brief flight. Use opposite arm swing where the prop permits. Frame 6 flows into 1. Do not repeat frame 1 at the end.`,
    `${sheet}

${hero}

${chibi}

BASIC ATTACK. ${d.strike}
${attack}
Pose 1 doubles as the standing idle in the game. Match the attached idle exactly there. The target is off canvas to the right. Use readable silhouettes, believable weight transfer and natural joint bends.`,
    `Use the attached idle sprite as the exact model. Create ONE 1024 × 1024 still sprite sheet, two equal columns and two equal rows, four 512 × 512 cells. No grid lines, labels or numbers. One distinct full-body pose per cell. Same camera and scale in all four. Keep the hip anchor horizontally centered and grounded poses near a common 90% baseline. Leave at least 8% clear margin.

${hero}

${chibi}

Top left — skill preparation. Raise the usual prop with focused intent, no added effects.
Top right — defensive reaction. ${d.brace}
Bottom left — recoil from a hit coming from the right, eyes shut, shoulders pulled back, feet grounded.
Bottom right — defeated, lying horizontally on the ground, head left and feet right. Whole body visible, prop resting alongside, calm and unharmed. This is the only horizontal pose.`
  ]
}
function heroMarkdown(row){
  const prompts=promptsFor(row)
  return '# '+row[1]+' · '+row[2]+' · 1★ '+row[3]+'\n\n'+steps.map(([label,file,size,reference],i)=>
    '## '+(i+1)+'. '+label+' · '+row[0]+'/'+file+'.png\n\n'+size+'  \n'+reference+'\n\n```text\n'+prompts[i]+'\n```').join('\n\n')+'\n'
}
