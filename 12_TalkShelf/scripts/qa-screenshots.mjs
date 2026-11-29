#!/usr/bin/env node
/**
 * Capture desktop 1440x900 and mobile 375x812 screenshots of every public page.
 * Viewport shots are exactly those sizes. If a page is taller than the viewport,
 * also save a full-page shot at the same width (*-full.png) for overflow review.
 *
 * Full-page captures use deviceScaleFactor 1 and are tiled+stitched when taller
 * than ~8000 CSS pixels, because Chrome hangs if width*dpr or height*dpr exceeds
 * the ~16384 texture limit (mobile dpr=2 * 16000px was hanging).
 *
 * Usage:
 *   node scripts/qa-screenshots.mjs [baseUrl] [outDir] [chromePath]
 */
import {writeFile,mkdir,readdir,rm,rename} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import net from 'node:net';
import http from 'node:http';

const root=path.resolve(fileURLToPath(new URL('..',import.meta.url)));
const base=(process.argv[2]||'http://127.0.0.1:4312').replace(/\/$/,'');
const outDir=path.resolve(process.argv[3]||path.join(root,'artifacts/qa'));
const chromeArg=process.argv[4];
const MAX_CSS_HEIGHT=8000;
const VIEWPORTS=[
  {name:'desktop-1440x900',width:1440,height:900,deviceScaleFactor:1,mobile:false},
  {name:'mobile-375x812',width:375,height:812,deviceScaleFactor:2,mobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'}
];

function log(msg){
  process.stdout.write(msg+'\n');
}

function chromeCandidates(){
  const envPath=process.env.CHROME_PATH||chromeArg;
  const list=[
    envPath,
    process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES,'Google/Chrome/Application/chrome.exe'),
    process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'],'Google/Chrome/Application/chrome.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA,'Google/Chrome/Application/chrome.exe'),
    process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES,'Microsoft/Edge/Application/msedge.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA,'Microsoft/Edge/Application/msedge.exe'),
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium'
  ].filter(Boolean);
  return list.find(p=>existsSync(p));
}

function ffmpegCandidates(){
  const list=[
    process.env.FFMPEG_PATH,
    path.join(root,'tools/ffmpeg/ffmpeg.exe'),
    path.join(root,'tools/ffmpeg/bin/ffmpeg.exe'),
    path.join(root,'tools/ffmpeg.exe'),
    'ffmpeg'
  ].filter(Boolean);
  for(const p of list){
    if(p==='ffmpeg'||existsSync(p)) return p;
  }
  return null;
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
      res.on('end',()=>{
        try{resolve(JSON.parse(d));}catch(e){reject(new Error('bad json from '+url+': '+d.slice(0,200)));}
      });
    }).on('error',reject);
  });
}

function run(cmd,args){
  return new Promise((resolve,reject)=>{
    const p=spawn(cmd,args,{stdio:['ignore','ignore','pipe']});
    let err='';
    p.stderr.on('data',c=>err+=c);
    p.on('error',reject);
    p.on('exit',c=>c===0?resolve():reject(new Error((cmd+' '+args.join(' ')+' -> '+c+' '+err).slice(0,500))));
  });
}

class Cdp{
  constructor(url){
    this.url=url;
    this.id=0;
    this.pending=new Map();
  }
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
  send(method,params={},sessionId,timeoutMs=45000){
    const id=++this.id;
    const payload={id,method,params};
    if(sessionId) payload.sessionId=sessionId;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{
        this.pending.delete(id);
        reject(new Error('CDP timeout '+method+' after '+timeoutMs+'ms'));
      },timeoutMs);
      this.pending.set(id,{
        resolve:v=>{clearTimeout(timer);resolve(v);},
        reject:e=>{clearTimeout(timer);reject(e);}
      });
      this.ws.send(JSON.stringify(payload));
    });
  }
  close(){try{this.ws.close();}catch{}}
}

function routeName(route){
  if(route==='/') return 'home';
  if(route==='/404.html'||route==='/404/') return '404';
  const clean=route.replace(/^\//,'').replace(/\/$/,'');
  if(clean==='en'||clean==='ja') return 'lang-'+clean;
  if(['travel','workplace','interview','daily'].includes(clean)) return 'cat-'+clean;
  if(clean.startsWith('listen/')) return 'listen-'+clean.slice('listen/'.length);
  if(clean.startsWith('guides/')) return 'guide-'+clean.slice('guides/'.length).replaceAll('/','-');
  return clean.replaceAll('/','-')||'page';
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
  const list=[...routes].sort((a,b)=>{
    const rank=r=>{
      if(r==='/') return '0';
      if(r==='/en/'||r==='/ja/') return '1'+r;
      if(['/travel/','/workplace/','/interview/','/daily/'].includes(r)) return '2'+r;
      if(r.startsWith('/guides/')) return '3'+r;
      if(['/about/','/credits/','/privacy/','/disclosure/'].includes(r)) return '4'+r;
      if(r==='/404.html') return '5';
      if(r.startsWith('/listen/')) return '6'+r;
      return '9'+r;
    };
    return rank(a).localeCompare(rank(b));
  });
  return list;
}

async function attachPage(browser,targetId){
  const {sessionId}=await browser.send('Target.attachToTarget',{targetId,flatten:true});
  const send=(method,params,timeoutMs)=>browser.send(method,params,sessionId,timeoutMs);
  await send('Page.enable');
  await send('Runtime.enable');
  return send;
}

async function stitchVertical(ffmpeg,tiles,outFile){
  if(tiles.length===1){
    await rename(tiles[0],outFile);
    return;
  }
  if(!ffmpeg) throw new Error('ffmpeg required to stitch '+tiles.length+' tiles');
  const args=['-y'];
  for(const t of tiles) args.push('-i',t);
  args.push('-filter_complex','vstack=inputs='+tiles.length,outFile);
  await run(ffmpeg,args);
}

async function captureFullPage(send,vp,metrics,contentHeight,fullFile,ffmpeg){
  // Always capture full pages at dpr=1 so height stays under Chrome's texture limit.
  const baseMetrics={
    width:vp.width,
    height:vp.height,
    deviceScaleFactor:1,
    mobile:!!vp.mobile,
    screenWidth:vp.width,
    screenHeight:vp.height
  };
  if(contentHeight<=MAX_CSS_HEIGHT){
    await send('Emulation.setDeviceMetricsOverride',{...baseMetrics,height:Math.ceil(contentHeight)});
    const fullPng=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true},60000);
    await writeFile(fullFile,Buffer.from(fullPng.data,'base64'));
    return {tiled:false,tiles:1,capped:false};
  }
  const tileH=MAX_CSS_HEIGHT;
  const tiles=[];
  let y=0;
  let i=0;
  await send('Emulation.setDeviceMetricsOverride',{...baseMetrics,height:Math.min(tileH,Math.ceil(contentHeight))});
  try{
    while(y<contentHeight){
      const h=Math.min(tileH,contentHeight-y);
      const shot=await send('Page.captureScreenshot',{
        format:'png',
        fromSurface:true,
        captureBeyondViewport:true,
        clip:{x:0,y,width:vp.width,height:h,scale:1}
      },60000);
      const tilePath=fullFile.replace(/\.png$/,`-tile-${String(i).padStart(2,'0')}.png`);
      await writeFile(tilePath,Buffer.from(shot.data,'base64'));
      tiles.push(tilePath);
      y+=h;
      i+=1;
    }
    await stitchVertical(ffmpeg,tiles,fullFile);
    return {tiled:true,tiles:tiles.length,capped:false};
  }finally{
    for(const t of tiles){
      if(existsSync(t)&&t!==fullFile) await rm(t).catch(()=>{});
    }
  }
}

async function screenshotPage(send,vp,file,ffmpeg){
  const metrics={
    width:vp.width,
    height:vp.height,
    deviceScaleFactor:vp.deviceScaleFactor||1,
    mobile:!!vp.mobile,
    screenWidth:vp.width,
    screenHeight:vp.height
  };
  await send('Emulation.setDeviceMetricsOverride',metrics);
  if(vp.userAgent){
    await send('Emulation.setUserAgentOverride',{userAgent:vp.userAgent});
  }
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const height=await send('Runtime.evaluate',{expression:'Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0,document.documentElement.clientHeight)',returnByValue:true});
  const contentHeight=Number(height.result?.value)||vp.height;
  const viewportPng=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
  await writeFile(file,Buffer.from(viewportPng.data,'base64'));
  let fullFile=null;
  let fullMeta=null;
  if(contentHeight>vp.height+8){
    fullFile=file.replace(/\.png$/,'-full.png');
    fullMeta=await captureFullPage(send,vp,metrics,contentHeight,fullFile,ffmpeg);
    await send('Emulation.setDeviceMetricsOverride',metrics);
  }
  return {contentHeight,fullFile,fullMeta};
}

async function alreadyDone(file,needFull){
  if(!existsSync(file)) return false;
  if(needFull && !existsSync(file.replace(/\.png$/,'-full.png'))) return false;
  return true;
}

async function main(){
  if(typeof WebSocket!=='function') throw new Error('This script needs Node 22+ for the built-in WebSocket client');
  const chrome=chromeCandidates();
  if(!chrome) throw new Error('Chrome or Edge not found. Pass the path as the third argument.');
  const ffmpeg=ffmpegCandidates();
  const routes=await collectRoutes();
  if(routes.length<10) throw new Error('dist looks incomplete: '+routes.length+' routes');
  await mkdir(outDir,{recursive:true});
  await writeFile(path.join(outDir,'_routes.json'),JSON.stringify(routes,null,2));
  const port=await freePort();
  const profile=path.join(outDir,'.chrome-profile');
  await rm(profile,{recursive:true,force:true}).catch(()=>{});
  await mkdir(profile,{recursive:true});
  const child=spawn(chrome,[
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-extensions',
    '--disable-sync',
    '--disable-features=Translate,MediaRouter',
    '--force-device-scale-factor=1',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'about:blank'
  ],{stdio:'ignore'});
  let browser;
  const manifest=[];
  try{
    await waitPort(port);
    const version=await getJson('http://127.0.0.1:'+port+'/json/version');
    browser=new Cdp(version.webSocketDebuggerUrl);
    await browser.connect();
    await browser.send('Target.setDiscoverTargets',{discover:true});
    const {targetId}=await browser.send('Target.createTarget',{url:'about:blank'});
    const send=await attachPage(browser,targetId);
    let index=0;
    for(const route of routes){
      index++;
      const url=base+(route==='/404.html'?'/this-page-does-not-exist-talkshelf':route);
      const name=routeName(route);
      const prefix=String(index).padStart(3,'0')+'-'+name;
      await send('Page.navigate',{url});
      const deadline=Date.now()+10000;
      while(Date.now()<deadline){
        const state=await send('Runtime.evaluate',{expression:'document.readyState',returnByValue:true}).catch(()=>({result:{}}));
        if(state.result?.value==='complete') break;
        await new Promise(r=>setTimeout(r,150));
      }
      await send('Runtime.evaluate',{expression:'document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()',awaitPromise:true}).catch(()=>{});
      await new Promise(r=>setTimeout(r,200));
      for(const vp of VIEWPORTS){
        const file=path.join(outDir,prefix+'-'+vp.name+'.png');
        const metrics={
          width:vp.width,
          height:vp.height,
          deviceScaleFactor:vp.deviceScaleFactor||1,
          mobile:!!vp.mobile,
          screenWidth:vp.width,
          screenHeight:vp.height
        };
        await send('Emulation.setDeviceMetricsOverride',metrics);
        if(vp.userAgent){
          await send('Emulation.setUserAgentOverride',{userAgent:vp.userAgent});
        }
        const height=await send('Runtime.evaluate',{expression:'Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0,document.documentElement.clientHeight)',returnByValue:true});
        const contentHeight=Number(height.result?.value)||vp.height;
        const needFull=contentHeight>vp.height+8;
        if(await alreadyDone(file,needFull)){
          manifest.push({route,url,viewport:vp.name,file:path.basename(file),full:needFull?path.basename(file).replace(/\.png$/,'-full.png'):null,contentHeight,resumed:true});
          log(prefix+' '+vp.name+' h='+contentHeight+(needFull?' +full':'')+' skip');
          continue;
        }
        const result=await screenshotPage(send,vp,file,ffmpeg);
        manifest.push({route,url,viewport:vp.name,file:path.basename(file),full:result.fullFile&&path.basename(result.fullFile),contentHeight:result.contentHeight,fullMeta:result.fullMeta||null});
        log(prefix+' '+vp.name+' h='+result.contentHeight+(result.fullFile?' +full':'')+(result.fullMeta?.tiled?' tiled='+result.fullMeta.tiles:''));
      }
    }
    await writeFile(path.join(outDir,'_manifest.json'),JSON.stringify({base,count:routes.length,shots:manifest,chrome,ffmpeg},null,2));
    log('done '+routes.length+' pages '+manifest.length+' viewport shots');
  }finally{
    if(browser) browser.close();
    child.kill('SIGTERM');
    setTimeout(()=>{try{child.kill('SIGKILL');}catch{}},2000);
    await new Promise(r=>setTimeout(r,300));
    await rm(profile,{recursive:true,force:true}).catch(()=>{});
  }
}

await main();
