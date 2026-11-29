#!/usr/bin/env node
/**
 * Audit every public page at desktop 1440x900 and mobile 375x812 for
 * horizontal overflow, ruby tags, and mobile speed-button wrapping.
 *
 * Usage: node scripts/qa-layout-audit.mjs [baseUrl] [outJson] [chromePath]
 */
import {writeFile,mkdir,readdir,rm} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import net from 'node:net';
import http from 'node:http';

const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const base=(process.argv[2]||'http://127.0.0.1:4312').replace(/\/$/,'');
const outFile=path.resolve(process.argv[3]||path.join(root,'artifacts/qa/_layout-audit.json'));
const chromeArg=process.argv[4];
const VIEWPORTS=[
  {name:'desktop-1440x900',width:1440,height:900,deviceScaleFactor:1,mobile:false},
  {name:'mobile-375x812',width:375,height:812,deviceScaleFactor:2,mobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}
];

function log(msg){process.stdout.write(msg+'\n');}

function chromeCandidates(){
  const envPath=process.env.CHROME_PATH||chromeArg;
  const list=[
    envPath,
    process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES,'Google/Chrome/Application/chrome.exe'),
    process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'],'Google/Chrome/Application/chrome.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA,'Google/Chrome/Application/chrome.exe'),
    '/usr/bin/google-chrome','/usr/bin/chromium-browser','/usr/bin/chromium'
  ].filter(Boolean);
  return list.find(p=>existsSync(p));
}

function freePort(){
  return new Promise((resolve,reject)=>{
    const s=net.createServer();
    s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});
    s.on('error',reject);
  });
}

function waitPort(port,ms=20000){
  const start=Date.now();
  return new Promise((resolve,reject)=>{
    const tryOnce=()=>{
      const s=net.connect({port,host:'127.0.0.1'},()=>{s.end();resolve();});
      s.on('error',()=>{
        if(Date.now()-start>ms) reject(new Error('timeout waiting for debugging port '+port));
        else setTimeout(tryOnce,150);
      });
    };
    tryOnce();
  });
}

function getJson(url){
  return new Promise((resolve,reject)=>{
    http.get(url,res=>{
      let d='';
      res.on('data',c=>d+=c);
      res.on('end',()=>{try{resolve(JSON.parse(d));}catch(e){reject(e);}});
    }).on('error',reject);
  });
}

class Cdp{
  constructor(url){this.url=url;this.id=0;this.pending=new Map();}
  connect(){
    return new Promise((resolve,reject)=>{
      this.ws=new WebSocket(this.url);
      this.ws.addEventListener('open',()=>resolve());
      this.ws.addEventListener('error',ev=>reject(ev.error||new Error('websocket error')));
      this.ws.addEventListener('message',ev=>{
        const msg=JSON.parse(ev.data);
        if(msg.id && this.pending.has(msg.id)){
          const {resolve,reject}=this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if(msg.error) reject(new Error(JSON.stringify(msg.error)));
          else resolve(msg.result||{});
        }
      });
    });
  }
  send(method,params={},sessionId,timeoutMs=20000){
    const id=++this.id;
    const payload={id,method,params};
    if(sessionId) payload.sessionId=sessionId;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{this.pending.delete(id);reject(new Error('CDP timeout '+method));},timeoutMs);
      this.pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});
      this.ws.send(JSON.stringify(payload));
    });
  }
  close(){try{this.ws.close();}catch{}}
}

async function collectRoutes(){
  const dist=path.join(root,'dist');
  const routes=new Set();
  async function walk(dir){
    for(const e of await readdir(dir,{withFileTypes:true})){
      const p=path.join(dir,e.name);
      if(e.isDirectory()) await walk(p);
      else if(e.name==='index.html'){
        const rel=path.relative(dist,path.dirname(p)).split(path.sep).join('/');
        routes.add(rel===''?'/':'/'+rel+'/');
      }else if(e.name==='404.html'){
        routes.add('/404.html');
      }
    }
  }
  await walk(dist);
  return [...routes].sort();
}

const AUDIT_JS = `(() => {
  const vw = document.documentElement.clientWidth;
  const issues = [];
  const seen = new Set();
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (r.right > vw + 2) {
      const cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\\s+/).slice(0,3).join('.');
      const key = el.tagName + '.' + cls;
      if (seen.has(key)) continue;
      seen.add(key);
      issues.push({
        type: 'overflow-right',
        tag: el.tagName.toLowerCase(),
        className: cls,
        text: (el.innerText || '').replace(/\\s+/g,' ').slice(0,60),
        right: Math.round(r.right),
        vw
      });
    }
  }
  const sw = document.documentElement.scrollWidth;
  if (sw > vw + 2) issues.push({type:'html-scrollWidth', scrollWidth:sw, clientWidth:vw});
  const ruby = document.querySelectorAll('ruby, rt, rb').length;
  if (ruby) issues.push({type:'ruby', count:ruby});
  const btns = [...document.querySelectorAll('button, [role="button"]')].filter(b => {
    const t = (b.textContent || '').trim();
    return /^\\d+(\\.\\d+)?[x×]$/.test(t);
  });
  if (btns.length) {
    const rows = [...new Set(btns.map(b => Math.round(b.getBoundingClientRect().top / 4) * 4))];
    const texts = btns.map(b => (b.textContent || '').trim());
    const overflow = btns.some(b => b.getBoundingClientRect().right > vw + 2);
    if (rows.length > 1) issues.push({type:'speed-buttons-wrap', rows, texts, vw});
    if (overflow) issues.push({type:'speed-buttons-overflow', texts, vw});
  }
  return {issues, speedBtnCount: btns.length, vw, title: document.title};
})()`;

async function main(){
  const chrome=chromeCandidates();
  if(!chrome) throw new Error('Chrome not found');
  const routes=await collectRoutes();
  const port=await freePort();
  const profile=path.join(path.dirname(outFile),'.chrome-profile-audit');
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
  await mkdir(profile,{recursive:true});
  const child=spawn(chrome,[
    '--headless=new','--disable-gpu','--hide-scrollbars','--no-first-run',
    '--no-default-browser-check','--disable-extensions',
    `--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'about:blank'
  ],{stdio:'ignore'});
  let browser;
  const findings=[];
  try{
    await waitPort(port);
    const version=await getJson('http://127.0.0.1:'+port+'/json/version');
    browser=new Cdp(version.webSocketDebuggerUrl);
    await browser.connect();
    const {targetId}=await browser.send('Target.createTarget',{url:'about:blank'});
    const {sessionId}=await browser.send('Target.attachToTarget',{targetId,flatten:true});
    const send=(method,params)=>browser.send(method,params,sessionId);
    await send('Page.enable');
    await send('Runtime.enable');
    for(const route of routes){
      const url=base+(route==='/404.html'?'/this-page-does-not-exist-talkshelf':route);
      await send('Page.navigate',{url});
      const deadline=Date.now()+8000;
      while(Date.now()<deadline){
        const state=await send('Runtime.evaluate',{expression:'document.readyState',returnByValue:true}).catch(()=>({result:{}}));
        if(state.result?.value==='complete') break;
        await new Promise(r=>setTimeout(r,100));
      }
      await new Promise(r=>setTimeout(r,120));
      for(const vp of VIEWPORTS){
        await send('Emulation.setDeviceMetricsOverride',{
          width:vp.width,height:vp.height,deviceScaleFactor:vp.deviceScaleFactor||1,
          mobile:!!vp.mobile,screenWidth:vp.width,screenHeight:vp.height
        });
        if(vp.userAgent) await send('Emulation.setUserAgentOverride',{userAgent:vp.userAgent});
        await new Promise(r=>setTimeout(r,40));
        const ev=await send('Runtime.evaluate',{expression:AUDIT_JS,returnByValue:true});
        const result=ev.result?.value||{issues:[{type:'audit-failed'}]};
        if(result.issues && result.issues.length){
          findings.push({route,viewport:vp.name,...result});
          log('ISSUE '+route+' '+vp.name+' '+JSON.stringify(result.issues));
        }
      }
    }
    await mkdir(path.dirname(outFile),{recursive:true});
    await writeFile(outFile,JSON.stringify({base,pages:routes.length,issuePages:findings.length,findings},null,2));
    log('done pages='+routes.length+' issuePages='+findings.length);
  }finally{
    if(browser) browser.close();
    child.kill('SIGTERM');
    setTimeout(()=>{try{child.kill('SIGKILL');}catch{}},2000);
    await new Promise(r=>setTimeout(r,300));
    await rm(profile,{recursive:true,force:true}).catch(()=>{});
  }
}

await main();
