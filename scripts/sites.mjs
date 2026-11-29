import {spawnSync} from 'node:child_process';
import {readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

export const sites=[
  ['02_DeskNest','小空间桌面布置','方案筛选 · 清单下载'],
  ['03_CarryLight','轻装旅行','按行程生成清单 · 本地保存'],
  ['04_TypeShelf','字体搭配资源','实时样张 · 复制 CSS'],
  ['05_PaperDay','免费打印模板','6 种模板 · A4 / Letter · SVG'],
  ['06_FrameSchool','摄影入门','构图示意 · 曝光实验'],
  ['07_StitchShelf','原创刺绣图案','6 幅图案 · 配色 · 符号图下载'],
  ['08_PuzzleCove','休闲数织','每日轮换 · 唯一解 · 提示与撤销'],
  ['09_TableTonight','桌游选购','发行商资料 · 筛选 · 收藏'],
  ['10_WindowHerbs','窗台香草指南','光照筛选 · 观察清单'],
  ['12_TalkShelf','英日情景口语','跟读样例 · 可商用音频']
];
export const root=fileURLToPath(new URL('..',import.meta.url));
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const mode=process.argv[2]||'verify';
  if(!['build','verify'].includes(mode))throw Error('Use: node scripts/sites.mjs build|verify');
  for(const [folder] of sites){
    const cwd=path.join(root,folder);
    const tests=mode==='verify'?(await readdir(path.join(cwd,'tests'))).filter(f=>f.endsWith('.test.mjs')).map(f=>'tests/'+f):[];
    const steps=[['scripts/build.mjs'],...(mode==='verify'?[['--test',...tests],['scripts/check.mjs']]:[])];
    console.log('\n'+folder);
    for(const args of steps){const result=spawnSync(process.execPath,args,{cwd,stdio:'inherit'});if(result.error)throw result.error;if(result.status!==0)process.exit(result.status||1);}
  }
}
