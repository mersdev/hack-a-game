import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const mime={'.png':'image/png','.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.wasm':'application/wasm','.glb':'model/gltf-binary','.jpg':'image/jpeg','.ttf':'font/ttf'}
createServer(async(req,res)=>{
  let file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  if(!/^(assets\/|node_modules\/(three|@mediapipe)\/|[\w-]+\.(html|css|js)$)/.test(file)||file.includes('..')){
    res.writeHead(404).end();return
  }
  try{
    let data=await readFile(file)
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(data)
  }catch{res.writeHead(404).end()}
}).listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('Dusk Seal ready'))
