/** Run in a complete Git clone with installed Playwright browsers. Never deploys. */
import { execFileSync, spawn } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from '@playwright/test';
const out = path.resolve('artifacts/hero-fidelity-history');
await mkdir(out, { recursive: true });
const revisions = [
 ['august-01','fe24212992a345404c98acc5a1da3ce7eff01066','/'],
 ['august-13','8dd559fa8a4ab31a66db587b766b46f45f14d076','/'],
 ['september-v2','a6798fd062551a2d5f5b9da368059858527cf14c','/v2/globe/'],
];
const manifest=[];
let browser;
try {
 browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 for (const [label,sha,route] of revisions) {
  const dir=await mkdtemp(path.join(tmpdir(),'poza-history-'));let server;
  try {
   // Fail explicitly if the exact source revision is absent. Do not substitute main.
   execFileSync('git',['cat-file','-e',`${sha}^{commit}`]);
   const archive=path.join(dir,'source.tar');
   execFileSync('git',['archive',sha,'-o',archive]);
   execFileSync('tar',['-xf',archive,'-C',dir]);
   execFileSync('npm',['ci'],{cwd:dir,stdio:'inherit'});
   execFileSync('npm',['run','build'],{cwd:dir,stdio:'inherit'});
   server=spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4323'],{cwd:dir,stdio:'inherit'});
   let ready=false;
   for(let i=0;i<100;i++){try{await fetch('http://127.0.0.1:4323');ready=true;break;}catch{await new Promise(r=>setTimeout(r,200));}}
   if(!ready)throw new Error('Historical preview server did not start');
   for(const [device,width,height] of [['desktop',1440,1000],['mobile',390,844]]) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    await page.goto('http://127.0.0.1:4323'+route,{waitUntil:'networkidle'});
    if(label.startsWith('august'))await page.waitForFunction(()=>window.__pozaGlobeReady===true);
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});
    const file=path.join(out,`${label}-${device}.png`);
    await page.screenshot({path:file,fullPage:true});
    manifest.push({label,sha,route,device,width,height,path:file,kind:'exact historical website browser capture'});
    await page.close();
   }
  } finally {if(server){server.kill();await new Promise(resolve=>server.once('exit',resolve));}await rm(dir,{recursive:true,force:true});}
 }
} finally {await browser?.close();await writeFile(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');}
