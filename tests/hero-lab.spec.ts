import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { concepts, heroCopy, merchant, money } from '../src/data/hero-lab';
for (const concept of concepts) {
 test(`hero lab ${concept.slug}: copy, layout, accessibility and local assets`, async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto(`/hero-lab/${concept.slug}/`);
  await expect(page.locator('h1')).toHaveText(heroCopy.title);
  await expect(page.locator('.hero-description')).toHaveText(heroCopy.description);
  await expect(page.getByRole('link',{name:'Get early access'})).toHaveAttribute('href','/early-access');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content','noindex, follow');
  await expect(page.locator('.lab-nav [aria-current="page"]')).toHaveAttribute('href',`/hero-lab/${concept.slug}/`);
  const productImages=page.locator('[data-product-view]:visible img');
  expect(await productImages.count()).toBeGreaterThan(0);
  for(const image of await productImages.all()) {
   await image.scrollIntoViewIfNeeded();
   await expect(image).toHaveJSProperty('complete',true);
   expect(await image.evaluate((img:HTMLImageElement)=>img.naturalWidth)).toBeGreaterThan(0);
   const current=await image.evaluate((img:HTMLImageElement)=>img.currentSrc);
   expect(current).toContain('/assets/hero-lab/product/');
   expect(current).toContain((page.viewportSize()!.width<=700)?'-mobile.':'-desktop.');
  }
  await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:testInfo.outputPath(`${concept.slug}-${testInfo.project.name}.png`),fullPage:true});
  await page.getByRole('link',{name:'See how it works'}).click();
  await expect(page).toHaveURL(/#demo$/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const clipped = await page.locator('.demo-stage *').evaluateAll(elements=>elements.filter(el=>{
   const e=el as HTMLElement; const s=getComputedStyle(e);
   return e.children.length===0 && e.textContent?.trim() && e.getClientRects().length && s.display!=='inline' && e.clientWidth>0 && e.scrollWidth>e.clientWidth+2 && !['auto','scroll'].includes(s.overflowX);
  }).map(e=>e.className));
  expect(clipped).toEqual([]);
  const accessibility = await new AxeBuilder({page}).include('main').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(accessibility.violations).toEqual([]);
  expect(errors).toEqual([]);
 });
}
test('hero index links six isolated pages; sitemap excludes lab', async ({page,request})=>{
 await page.goto('/hero-lab/');
 await expect(page.locator('.index-card')).toHaveCount(6);
 expect(await (await request.get('/sitemap-0.xml')).text()).not.toContain('/hero-lab');
 await page.goto('/');
 await expect(page.locator('.opening')).toBeVisible();
 await expect(page.locator('.lab-nav')).toHaveCount(0);
});
test('platform tabs support arrows, Home and End without autoplay',async({page})=>{
 await page.goto('/hero-lab/platform/');
 await page.getByRole('tab',{name:'Payments',exact:false}).focus();
 await page.keyboard.press('ArrowRight');
 await expect(page.getByRole('tab',{name:'Business cards',exact:false})).toBeFocused();
 await expect(page.getByRole('tabpanel')).toHaveAttribute('id','panel-cards');
 await page.keyboard.press('End');
 await expect(page.getByRole('tabpanel')).toHaveAttribute('id','panel-automation');
 await page.keyboard.press('Home');
 await expect(page.getByRole('tabpanel')).toHaveAttribute('id','panel-payments');
 await page.keyboard.press('ArrowLeft');
 await expect(page.getByRole('tabpanel')).toHaveAttribute('id','panel-automation');
});
test('approval and decline simulate once, reset, and never send a payment',async({page})=>{
 const writes:string[]=[]; page.on('request',r=>{if(r.method()!=='GET')writes.push(r.url());});
 await page.goto('/hero-lab/intelligent/');
 await expect(page.locator('[data-demo-balance]')).toHaveText(money(merchant.balance));
 await page.getByRole('button',{name:'Simulate approval'}).click();
 await expect(page.locator('[data-demo-balance]')).toHaveText('$2,396.00');
 await expect(page.locator('[data-approval-status]')).toContainText('No real payment');
 await expect(page.getByRole('button',{name:'Simulate approval'})).toBeDisabled();
 await page.getByRole('button',{name:'Reset demo'}).click();
 await page.getByRole('button',{name:'Decline',exact:true}).click();
 await expect(page.locator('[data-demo-balance]')).toHaveText('$2,480.00');
 await expect(page.locator('[data-order-status]')).toHaveText('Declined in demo');
 await page.getByRole('button',{name:'Reset demo'}).click();
 await expect(page.locator('[data-order-status]')).toHaveText('Awaiting approval');
 expect(writes).toEqual([]);
});
test('reduced-motion globe uses geographic static fallback without Three.js',async({page})=>{
 const scripts:string[]=[];page.on('request',r=>{if(r.resourceType()==='script')scripts.push(r.url());});
 await page.goto('/hero-lab/globe/');
 await page.locator('[data-lab-globe]').scrollIntoViewIfNeeded();
 await expect(page.locator('[data-lab-globe]')).toHaveAttribute('data-globe-state','static');
 await expect(page.locator('[data-lab-globe]')).toHaveAttribute('data-motion','paused');
 expect(scripts.some(s=>s.includes('hero-lab-globe.'))).toBe(false);
});
test('globe survives WebGL failure',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...args:any[]){if(type.includes('webgl'))return null;return get.call(this,type as any,...args);} as typeof get;
 });
 await page.goto('/hero-lab/globe/');
 await page.locator('[data-lab-globe]').scrollIntoViewIfNeeded();
 await expect(page.locator('[data-lab-globe]')).toHaveAttribute('data-globe-state','fallback');
 await expect(page.getByRole('link',{name:'Get early access'})).toBeVisible();
});
