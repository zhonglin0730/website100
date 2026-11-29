import http from 'node:http';
import {access} from 'node:fs/promises';
import path from 'node:path';
import {sites,root} from './sites.mjs';
import {handler} from '../02_DeskNest/scripts/serve.mjs';

const servers=[];
const colours=['#dce7ed','#dfeafa','#e6ddf0','#eee3df','#223c59','#f0dfe5','#d9ece6','#f1d59b','#e1e8d5','#f3e6d2'];
const cards=sites.map(([folder,kind,feature],i)=>{
  const number=Number(folder.slice(0,2)),name=folder.slice(3);
  return '<a class="site" href="http://localhost:'+(5400+number)+'/"><span class="number">'+folder.slice(0,2)+'</span><div class="tile tile-'+i+'">'+name[0]+'</div><p>'+kind+'</p><h2>'+name+'</h2><span>'+feature+'</span><b>打开网站 ↗</b></a>';
}).join('');
const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>website100 · 第 02–10 站</title><link rel="stylesheet" href="/catalog.css"></head><body><main><p class="eyebrow">WEBSITE100 / 第二批产品</p><h1>九个不同的入口，<br>九种具体的用处。</h1><p class="intro">免费使用 · 独立静态网站 · Docker 配置就绪。选择一个网站查看实际页面与功能。</p><div class="grid">'+cards+'</div><footer>本地预览 · 域名、联盟账号与广告尚未配置 · 预览内容禁止搜索索引</footer></main></body></html>';
const css='*{box-sizing:border-box}body{margin:0;background:#f4f5f7;color:#24344a;font:16px/1.6 "Segoe UI",sans-serif}main{max-width:1160px;width:calc(100% - 40px);margin:60px auto}.eyebrow{font-size:11px;letter-spacing:3px;color:#66758a}h1{font-size:clamp(32px,4vw,52px);line-height:1.3;letter-spacing:-2px;margin:20px 0}.intro{color:#657388;max-width:650px;margin-bottom:40px}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}.site{position:relative;display:block;border:1px solid #dce1e8;padding:24px;background:white;border-radius:12px;text-decoration:none;color:inherit}.site:focus-visible{outline:3px solid #355e99;outline-offset:4px}.tile{height:115px;border-radius:6px;display:grid;place-items:center;font:italic 64px Georgia,serif;margin-bottom:20px}.number{position:absolute;top:35px;right:38px;font-size:12px;color:#506176}.site p{font-size:12px;color:#68778b;margin:0}.site h2{margin:5px 0;font-size:24px;letter-spacing:-.7px}.site>span:not(.number){font-size:12px;color:#68778b}.site b{display:block;font-size:12px;margin-top:24px}.site:hover b{text-decoration:underline}footer{border-top:1px solid #dce1e8;padding-top:25px;margin-top:45px;font-size:12px;color:#68778b}@media(max-width:800px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:500px){.grid{grid-template-columns:1fr}main{margin:30px auto}}'+colours.map((c,i)=>'.tile-'+i+'{background:'+c+';'+(i===4?'color:#f5b363;':'')+'}').join('');
async function listen(port,callback){await new Promise((resolve,reject)=>{const server=http.createServer(callback);servers.push(server);server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});console.log('Local: http://localhost:'+port+'/');}
try{
  for(const [folder] of sites)await access(path.join(root,folder,'dist/index.html'));
  for(const [folder] of sites)await listen(5400+Number(folder.slice(0,2)),handler(path.join(root,folder,'dist')));
  await listen(5400,(req,res)=>{const cssRequest=req.url==='/catalog.css';res.writeHead(200,{'Content-Type':cssRequest?'text/css; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-cache','Content-Security-Policy':"default-src 'self'; style-src 'self'; object-src 'none'; frame-ancestors 'none'"});res.end(cssRequest?css:html);});
}catch(error){for(const server of servers)server.close();throw error;}
process.on('SIGINT',()=>{for(const server of servers)server.close();});
process.on('SIGTERM',()=>{for(const server of servers)server.close();});
