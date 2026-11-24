import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
const base = process.env.HERO_LAB_URL || 'http://127.0.0.1:4321';
let server;
try { await fetch(base); } catch {
 server=spawn('npm',['run','preview','--','--host','127.0.0.1','--port','4321'],{stdio:'ignore'});
 for(let i=0;i<50;i++){try{await fetch(base);break;}catch{await new Promise(r=>setTimeout(r,200));}}
}
let browser;
try {
 await mkdir('artifacts/hero-lab',{recursive:true});
 browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 const manifest=[];
 for(const [i,slug] of ['workspace','connected','journey','intelligent','platform','globe'].entries()){
  for(const [device,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await page.goto(`${base}/hero-lab/${slug}/`);await page.evaluate(()=>document.fonts.ready);
   const path=`artifacts/hero-lab/0${i+1}-${slug}-${device}.png`;
   await page.screenshot({path,fullPage:true});manifest.push({slug,device,width,height,path,provenance:'browser-rendered concept with fictional data'});await page.close();
  }
 }
 await writeFile('artifacts/hero-lab/manifest.json',JSON.stringify(manifest,null,2)+'\n');
} finally {await browser?.close();server?.kill();}
