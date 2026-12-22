'use strict'
// Pointer capture keeps the gesture alive if the modal scrolls under a finger.
let gesture=null
const draggable='.equipmentView [data-gear], [data-do^="assign "], .deploy[data-do^="slot "]:not(.vacant)'
modal.addEventListener('dragstart',e=>{if(e.target.closest(draggable))e.preventDefault()})
modal.addEventListener('pointerdown',e=>{
  const source=e.target.closest(draggable)
  if(!source||!e.isPrimary||e.button!==0)return
  const [kind,arg]=source.dataset.do.split(' ')
  gesture={source,kind,id:kind==='slot'?party(p)[+arg]:+arg,x:e.clientX,y:e.clientY,pointer:e.pointerId}
  source.setPointerCapture(e.pointerId)
})
function dropTarget(e,g){
  return document.elementFromPoint(e.clientX,e.clientY)?.closest(g.kind==='item'?'[data-owner]':'[data-do^="slot "]')
}
function endGesture(){
  gesture?.ghost?.remove()
  modal.querySelectorAll('.incompatible').forEach(el=>el.classList.remove('incompatible'))
  gesture?.target?.classList.remove('dropHere')
  gesture=null
}
modal.addEventListener('pointermove',e=>{
  const g=gesture
  if(!g||e.pointerId!==g.pointer)return
  if(!g.ghost){
    if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<7)return
    g.ghost=document.createElement('div')
    g.ghost.className='dragGhost'
    g.ghost.innerHTML=g.kind==='item'?gearImage(p.gear[g.id]):face(g.id)
    if(g.kind==='item'){
      const item=p.gear[g.id]
      for(const el of modal.querySelectorAll('[data-owner]')){
        const {owner,slot}=el.dataset
        if(!canEquip(p,item,+owner)||slot!==undefined&&+slot!==item.slot)el.classList.add('incompatible')
      }
    }
    modal.append(g.ghost)
  }
  const area=$('.body'),r=area.getBoundingClientRect()
  if(e.clientY<r.top+36)area.scrollTop-=16
  if(e.clientY>r.bottom-36)area.scrollTop+=16
  g.ghost.style.left=e.clientX+'px'
  g.ghost.style.top=e.clientY+'px'
  g.target?.classList.remove('dropHere')
  g.target=dropTarget(e,g)
  if(!g.target?.classList.contains('incompatible'))g.target?.classList.add('dropHere')
})
modal.addEventListener('pointercancel',endGesture)
modal.addEventListener('close',endGesture)
modal.addEventListener('lostpointercapture',endGesture)
modal.addEventListener('pointerup',e=>{
  const g=gesture
  if(!g||e.pointerId!==g.pointer)return
  const target=dropTarget(e,g)
  endGesture()
  if(!g.ghost)return
  const suppress=click=>click.stopImmediatePropagation()
  document.addEventListener('click',suppress,{once:true,capture:true})
  setTimeout(()=>document.removeEventListener('click',suppress,true),0)
  if(!target)return
  if(g.kind==='item'){
    const {slot,owner}=target.dataset
    if(slot!==undefined&&+slot!==p.gear[g.id].slot)return toast('Drop on '+slots[p.gear[g.id].slot])
    return go('wear '+g.id+' '+owner)
  }
  placeHero(+target.dataset.do.split(' ')[1],g.id)
})
