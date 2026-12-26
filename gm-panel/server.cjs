'use strict'
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {randomBytes}=require('node:crypto')
const files={'/':['index.html','text/html'],'/ui.js':['ui.js','text/javascript'],'/ui.css':['ui.css','text/css']}
function createConsole({url,key,actor,token,request=fetch}){
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!/^sb_secret_[\w-]{12,}$/.test(key)||!token)
    throw Error('Periksa SUPABASE_URL dan SUPABASE_SECRET_KEY di gm-panel/.env')
  return http.createServer(async(req,res)=>{
    const origin='http://127.0.0.1:'+req.socket.localPort
    const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    if('http://'+req.headers.host!==origin)return send(403,'Host ditolak')
    const hero=/^\/portrait\/([a-z0-9-]{1,40})$/.exec(req.url)?.[1]
    if(req.method==='GET'&&hero){
      const index=['alden','lyra','kael','selene','aria','ren'].findIndex(name=>hero==='original-'+name)
      const file=path.join(__dirname,'../assets',index<0?'heroes/'+hero+'/card.webp':'hero'+index+'.webp')
      if(!fs.existsSync(file))return send(404,'Portrait tidak tersedia')
      res.writeHead(200,{'Content-Type':'image/webp'})
      return fs.createReadStream(file).pipe(res)
    }
    if(req.method==='GET'&&Object.hasOwn(files,req.url)){
      const [file,type]=files[req.url]
      res.writeHead(200,{'Content-Type':type+'; charset=utf-8'})
      return res.end(fs.readFileSync(path.join(__dirname,'public',file)))
    }
    if(req.method!=='POST'||req.url!=='/api')return send(404,'Tidak tersedia')
    if(req.headers.origin!==origin||req.headers.authorization!=='Bearer '+token)
      return send(403,'Periksa kode akses di terminal GM.')
    try{
      let body=''
      req.setEncoding('utf8')
      for await(const chunk of req){
        body+=chunk
        if(body.length>24000)return send(413,'Data terlalu besar')
      }
      const {op,args}=JSON.parse(body)
      const hall=['hall','refreshHall','showRank','hideRank','removePhoto','blockPhoto','allowPhoto'].includes(op)
      const donations=['donations','reviewDonation','manualDonation'].includes(op)
      if(!hall&&!donations&&!['dashboard','players','player','send','cancel','history','claims','logs'].includes(op))return send(400,'Aksi tidak dikenal')
      const response=await request(url+'/rest/v1/rpc/'+(donations?'gm_donations':hall?'gm_hall':'gm_console'),{
        method:'POST',headers:{apikey:key,'Content-Type':'application/json'},
        body:JSON.stringify({op,args,actor}),redirect:'error',signal:AbortSignal.timeout(18000)
      })
      if(!response.ok){
        const error=await response.json().catch(()=>({}))
        if(op==='manualDonation'&&error.code==='23505')return send(409,'Nomor transaksi sudah tercatat. Periksa riwayat donasi.')
        return send(502,response.status===404?'Jalankan '+(donations?'donations':hall?'leaderboard':'gm_panel')+'.sql di proyek yang dipilih.':
          [401,403].includes(response.status)?'Periksa secret key dan izin fungsi GM.':
          'Supabase menolak permintaan ('+(error.code||response.status)+'). Periksa input dan riwayat.')
      }
      send(200,{project:new URL(url).hostname,actor,data:await response.json()})
    }catch{send(502,'Koneksi gagal. Periksa riwayat sebelum mengirim ulang.')}
  })
}
module.exports={createConsole}
if(require.main===module){
  try{
    const file=path.join(__dirname,'.env')
    if(!fs.existsSync(file))throw Error('Salin .env.example menjadi .env lalu isi sesuai docs/gm-console.md.')
    const config=require('node:util').parseEnv(fs.readFileSync(file,'utf8'))
    const token=randomBytes(12).toString('hex')
    const server=createConsole({url:config.SUPABASE_URL?.replace(/\/$/,''),key:config.SUPABASE_SECRET_KEY,actor:config.GM_NAME||'GM',token})
    server.on('error',err=>{console.error('Server gagal:',err.code);process.exitCode=1})
    server.listen(3000,'127.0.0.1',()=>{
      console.log('Skybound Spire GM  |  '+config.SUPABASE_URL+'\nBuka http://127.0.0.1:3000\nKode akses lokal: '+token+'\nCtrl+C untuk berhenti.')
    })
  }catch(e){console.error(e.message);process.exitCode=1}
}
