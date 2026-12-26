const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const digest=data=>createHash('sha256').update(data).digest('hex').slice(0,20)

function buildWorker(dir){
  const versions={}
  const assets=path.join(dir,'assets')
  for(const name of fs.readdirSync(assets,{recursive:true}).sort()){
    if(!/\.(webp|png|svg|jpg|jpeg|gif)$/i.test(name))continue
    versions['assets/'+name.split(path.sep).join('/')]=digest(fs.readFileSync(path.join(assets,name)))
  }
  const worker='const versions='+JSON.stringify(versions)+'\n'+fs.readFileSync(path.join(__dirname,'asset-worker.js'),'utf8')
  fs.writeFileSync(path.join(dir,'asset-worker.js'),worker)
  return 'asset-worker.js?v='+digest(worker)
}
process.chdir(path.resolve(__dirname,'..'))
const release=process.argv.includes('--release')
const lock='.pages-build-lock'
fs.mkdirSync(lock)
try{
  build()
}finally{
  fs.rmdirSync(lock)
}

function config(){
  let {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env
  if(release&&!url&&!key&&fs.existsSync('dist/src/config.js')){
    const old=fs.readFileSync('dist/src/config.js','utf8')
    const match=old.match(/^window\.spireConfig=(\{.*\});?\s*$/)
    if(match)({url,key}=JSON.parse(match[1]))
  }
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)||!/^sb_publishable_[\w-]+$/.test(key))
    throw Error('Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY for Pages')
  return {url,key}
}

function build(){
  const publicConfig=config()
  const source=fs.readFileSync('index.html','utf8')
  const versionTag=/<meta name="game-version" content="(\d+\.\d+)\.(\d+)">/
  const match=source.match(versionTag)
  if(!match)throw Error('Missing game-version in index.html')
  const version=match[1]+'.'+(Number(match[2])+Number(release))
  const html=source.replace(versionTag,'<meta name="game-version" content="'+version+'">')
  const temp=fs.mkdtempSync('.pages-build-')
  const next=path.join(temp,'next'),previous=path.join(temp,'previous')
  try{
    fs.mkdirSync(next)
    for(const dir of ['assets','src'])fs.cpSync(dir,path.join(next,dir),{recursive:true})
    fs.writeFileSync(path.join(next,'src/config.js'),'window.spireConfig='+JSON.stringify(publicConfig)+'\n')
    const output=html.replace(/(href|src)="([\w/-]+\.(?:css|js))"/g,(_,attr,file)=>{
      const target=path.join(next,file)
      if(file.endsWith('.css'))fs.copyFileSync(file,target)
      if(!fs.statSync(target).isFile())throw Error('Missing '+file)
      return attr+'="'+file+'?v='+version+'&h='+digest(fs.readFileSync(target))+'"'
    })
    const worker=buildWorker(next)
    fs.writeFileSync(path.join(next,'index.html'),output.replace('</head>','<meta name="asset-worker" content="'+worker+'">\n</head>'))
    if(release)fs.writeFileSync(path.join(temp,'index.html'),html)
    if(fs.existsSync('dist'))fs.renameSync('dist',previous)
    try{
      fs.renameSync(next,'dist')
      if(release)fs.renameSync(path.join(temp,'index.html'),'index.html')
    }catch(error){
      if(!fs.existsSync(next))fs.renameSync('dist',next)
      if(fs.existsSync(previous))fs.renameSync(previous,'dist')
      throw error
    }
  }catch(error){
    if(fs.existsSync(previous))console.error('Backup dist:',previous)
    else fs.rmSync(temp,{recursive:true,force:true})
    throw error
  }
  console.log('Skybound Spire v'+version+' siap. Upload isi folder dist ke Cloudflare Pages.')
  try{fs.rmSync(temp,{recursive:true,force:true})}
  catch{console.warn('Backup lama masih ada di',temp)}
}
