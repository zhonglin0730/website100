import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const POLICY="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self'; connect-src 'none'; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'";
const mime={
  '.html':'text/html; charset=utf-8',
  '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8',
  '.svg':'image/svg+xml',
  '.json':'application/json',
  '.txt':'text/plain; charset=utf-8',
  '.xml':'application/xml',
  '.mp3':'audio/mpeg',
  '.wav':'audio/wav',
  '.ogg':'audio/ogg'
};
export function handler(root){
  root=path.resolve(root);
  return async(req,res)=>{
    const headers={'Content-Security-Policy':POLICY,'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cache-Control':'no-cache'};
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{...headers,Allow:'GET, HEAD'});res.end();return;}
    try{
      const url=new URL(req.url,'http://localhost');const decoded=decodeURIComponent(url.pathname);
      let target=path.resolve(root,'.'+decoded);
      if(!(target===root||target.startsWith(root+path.sep))){res.writeHead(403,headers);res.end();return;}
      try{if((await stat(target)).isDirectory())target=path.join(target,'index.html');}
      catch{target=path.join(root,'404.html');res.statusCode=404;}
      let data;
      try{data=await readFile(target);}
      catch{data=await readFile(path.join(root,'404.html'));target=path.join(root,'404.html');res.statusCode=404;}
      res.writeHead(res.statusCode,{...headers,'Content-Type':mime[path.extname(target)]||'application/octet-stream'});
      res.end(req.method==='HEAD'?undefined:data);
    }catch{res.writeHead(400,headers);res.end('Bad request');}
  };
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const root=fileURLToPath(new URL('../dist/',import.meta.url)),port=Number(process.env.PORT||4312);
  http.createServer(handler(root)).listen(port,'127.0.0.1',()=>console.log('Local: http://localhost:'+port+'/'));
}
