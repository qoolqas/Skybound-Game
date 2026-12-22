// Public browser configuration only. The Pages build replaces this file.
window.spireConfig={url:'',key:''}

// Only the unconfigured local source uses demo rankings. Pages replaces this file.
if(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
  const preview=location.search==='?guest'&&location.hash==='#leaderboard'
  if(preview)saveStore={read:()=>({...seed(),name:'Raveen',tutorial:{off:true}}),write:()=>true}
  const demo=document.createElement('script')
  demo.src='tools/leaderboard-preview.js'
  document.getElementById('gameScripts').content.append(demo)
}
