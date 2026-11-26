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
   await page.goto(`${base}/hero-lab/${slug}/`);
   await page.evaluate(async()=>{
    await document.fonts.ready;
    const images=[...document.images];images.forEach(image=>image.loading='eager');
    await Promise.all(images.map(image=>image.decode()));
   });
   const path=`artifacts/hero-lab/0${i+1}-${slug}-${device}.png`;
   await page.screenshot({path,fullPage:true});manifest.push({slug,device,width,height,path,provenance:'browser-rendered hero using screenshot-derived generated product concepts and fictional data'});await page.close();
  }
 }
 // Also capture the WebGL atmosphere separately from reduced-motion screenshots.
 const globe=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});
 await globe.goto(`${base}/hero-lab/globe/`);
 await globe.locator('[data-lab-globe]').scrollIntoViewIfNeeded();
 await globe.waitForFunction(()=>['webgl','fallback'].includes(document.querySelector('[data-lab-globe]')?.getAttribute('data-globe-state') || ''));
 const globeState=await globe.locator('[data-lab-globe]').getAttribute('data-globe-state');
 if(globeState==='webgl')await globe.getByRole('button',{name:'Pause globe rotation'}).click();
 await globe.screenshot({path:'artifacts/hero-lab/06-globe-desktop-motion.png',fullPage:true});
 manifest.push({slug:'globe',device:'desktop-motion',width:1440,height:1000,path:'artifacts/hero-lab/06-globe-desktop-motion.png',globeState,provenance:'browser capture; inspect globeState before claiming WebGL review'});
 await globe.close();
 await writeFile('artifacts/hero-lab/manifest.json',JSON.stringify(manifest,null,2)+'\n');
} finally {await browser?.close();server?.kill();}
