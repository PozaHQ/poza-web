/** Package the actual built lab as offline HTML, without deploying it. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';
const dist=path.resolve('dist');
const out=path.resolve('artifacts/hero-fidelity-review');
await fs.mkdir(path.join(out,'site'),{recursive:true});
const slugs=['workspace','connected','journey','intelligent','platform','globe'];
const mime={'.png':'image/png','.webp':'image/webp','.avif':'image/avif','.svg':'image/svg+xml'};
for(const slug of ['index',...slugs]) {
 const input=slug==='index'?'hero-lab/index.html':`hero-lab/${slug}/index.html`;
 let html=await fs.readFile(path.join(dist,input),'utf8');
 // Bundle the same source scripts without Vite's HTTP-only chunk preloader.
 html=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
 const entries=[{entryPoints:[path.resolve('src/scripts/hero-lab.ts')]}];
 if(slug==='globe') {
  const component=await fs.readFile('src/components/hero-lab/Globe.astro','utf8');
  entries.push({stdin:{contents:component.match(/<script>([\s\S]*?)<\/script>/)[1],loader:'ts',resolveDir:path.resolve('src/components/hero-lab')}});
 }
 for(const entry of entries){
  const result=await build({...entry,bundle:true,write:false,format:'iife',minify:true});
  const code=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
  html=html.replace('</body>',()=>'<script>'+code+'</script></body>');
 }
 for(const m of [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)]) {
  const css=await fs.readFile(path.join(dist,m[1]),'utf8');
  html=html.replace(m[0],()=>'<style>'+css+'</style>');
 }
 for(const m of [...html.matchAll(/(src|srcset)="(\/assets\/[^" ]+)"/g)]) {
  // Modern offline review uses the same WebP selected by the live picture element.
  // Full PNG masters remain separately available in product-assets/.
  let url=m[2];
  if(url.startsWith('/assets/hero-lab/product/') && url.endsWith('.png'))url=url.replace(/\.png$/,'.webp');
  const bytes=await fs.readFile(path.join(dist,url));
  html=html.replace(m[0],()=>`${m[1]}="data:${mime[path.extname(url)]};base64,${bytes.toString('base64')}"`);
 }
 html=html.replaceAll('href="/hero-lab/"','href="index.html"');
 for(const name of slugs)html=html.replaceAll(`href="/hero-lab/${name}/"`,`href="${name}.html"`);
 // Keep production destinations explicit. No automatic navigation or requests.
 html=html.replace(/href="\/(?!\/)([^"]*)"/g,'href="https://www.poza.co/$1"');
 html=html.replace(/<link[^>]*rel="icon"[^>]*>/g,'');
 await fs.writeFile(path.join(out,'site',slug+'.html'),html);
}
await fs.cp('docs/hero-exploration',path.join(out,'documentation'),{recursive:true});
await fs.cp('public/assets/hero-lab/product',path.join(out,'product-assets'),{recursive:true});
for(const name of ['fidelity-final-build.log','fidelity-browser-tests.log','fidelity-capture.log','fidelity-historical-capture.log','browser-install.log']) {
 try{await fs.copyFile(path.join('artifacts',name),path.join(out,name));}catch{}
}
await fs.writeFile(path.join(out,'README.txt'),`POZA HERO LAB: PRODUCT VISUAL FIDELITY REVIEW

Open site/index.html in a local browser to compare the six built pages offline.
The product concepts are embedded in the HTML. No hosting/deployment is required.
The approval simulation is local and cannot send money.
Primary CTAs still link to the existing production early-access page.

Original screenshots: documentation/comparisons/original-product-contact-sheet.jpg
Original versus derivative: documentation/comparisons/*-comparison.jpg
Asset inventory: documentation/product-assets.json
Generation prompts: documentation/generation-prompts.json
Design review and blockers: documentation/fidelity-review.md
Historical source comparison: documentation/globe-comparison.md

NOT VISUALLY ACCEPTED FOR DEPLOYMENT.
The offline pages are actual bundled build output, not browser screenshots.
Twelve new hero screenshots and historical globe renders remain blocked by the
browser environment. Previous iteration screenshots are not included or reused.
`);
console.log(out);
