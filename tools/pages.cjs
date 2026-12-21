const fs=require('node:fs')
const path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)||!/^sb_publishable_[\w-]+$/.test(key))
  throw Error('Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY for Pages')
const out='dist'
fs.mkdirSync(out,{recursive:true})
for(const file of ['index.html','assets','src',...fs.readdirSync('.').filter(name=>name.endsWith('.css'))]){
  fs.cpSync(file,path.join(out,file),{recursive:true})
}
fs.writeFileSync('dist/src/config.js','window.spireConfig='+JSON.stringify({url,key})+'\n')
