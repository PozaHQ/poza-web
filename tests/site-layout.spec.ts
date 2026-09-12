import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { expectReadableLayout, expectUnobscuredWhileScrolling } from './readability';

const routes = ['/', '/cards/', '/money/', '/investing/', '/ask-poza/', '/how-it-works/', '/trust/', '/company/', '/early-access/', '/insights/', '/insights/agentic-payments-proving-permission/', '/privacy/', '/terms/', '/404.html', '/v2/', '/v2/savannah/', '/v2/globe/', '/v2/signals/', '/v2/rhythm/'];

for (const route of routes) {
  test(`readable page ${route}`, async ({page}, testInfo) => {
    const errors:string[]=[];
    page.on('pageerror', error=>errors.push(error.message));
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('.site-logo img')).toHaveAttribute('src','/assets/brand/app-icon-foreground.png');
    await expectReadableLayout(page);
    await expectUnobscuredWhileScrolling(page);
    // Scrolling also loads lower-page images before checking their intrinsic size.
    const broken=await page.locator('img:visible').evaluateAll(images=>images.filter(img=>!(img as HTMLImageElement).complete || !(img as HTMLImageElement).naturalWidth).map(img=>img.getAttribute('src')));
    expect(broken, 'All visible imagery must load').toEqual([]);
    expect(errors, 'No browser runtime errors').toEqual([]);
    if(['desktop','phone'].includes(testInfo.project.name)) {
      const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
      expect(results.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})), 'Accessibility and text contrast').toEqual([]);
    }
    await page.screenshot({path:testInfo.outputPath('full-page.jpg'),fullPage:true,type:'jpeg',quality:75,animations:'disabled'});
  });
}

test('card controls preserve readable feedback', async ({page})=>{
  await page.goto('/cards/');
  await page.getByRole('button',{name:'Freeze example card'}).click();
  await expect(page.getByText('Card frozen',{exact:true})).toBeVisible();
  await expect(page.getByRole('status').filter({hasText:'Example card frozen'})).toBeVisible();
  await expectReadableLayout(page);
  await page.getByRole('button',{name:'Unfreeze example card'}).click();
  const limit=page.getByRole('slider');
  await limit.focus();await limit.press('ArrowRight');
  await expect(page.locator('[data-limit-output]')).toHaveText('$125');
  await expectReadableLayout(page);
});

test('currency tabs handle the widest balance', async ({page})=>{
  await page.goto('/money/');
  await page.getByRole('tab',{name:'ZAR',exact:true}).click();
  await expect(page.locator('[data-balance]')).toHaveText('R1,250.00');
  await expectReadableLayout(page);
  await page.getByRole('tab',{name:'ZAR',exact:true}).press('ArrowRight');
  await expect(page.getByRole('tab',{name:'GBP',exact:true})).toHaveAttribute('aria-selected','true');
});

test('tour supports keyboard, reduced motion and reachable screenshots', async ({page})=>{
  await page.goto('/');
  await expect(page.getByRole('button',{name:'Play product tour'})).toBeVisible();
  const first=page.getByRole('tab',{name:/Your balances/});
  await first.focus();await first.press('ArrowRight');
  await expect(page.getByRole('tab',{name:/Your card rules/})).toHaveAttribute('aria-selected','true');
  await expect(page.locator('[data-tour-panel]:visible')).toHaveCount(1);
  await expectReadableLayout(page);
  if(page.viewportSize()!.width<=700) {
    const shot=page.locator('[data-tour-panel]:visible .product-shot');
    expect(await shot.evaluate(el=>el.scrollWidth>el.clientWidth)).toBe(true);
    await shot.focus();await shot.press('End');
    await shot.evaluate(el=>el.scrollLeft=el.scrollWidth);
    expect(await shot.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0);
  }
});

test('mobile menu and FAQ stay readable when expanded', async ({page})=>{
  await page.goto('/');
  const toggle=page.getByRole('button',{name:'Open menu'});
  if(await toggle.isVisible()) {
    await toggle.click();
    await expect(page.getByRole('navigation',{name:'Mobile navigation'})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
  }
  await page.locator('.faq-list summary').first().click();
  await expect(page.locator('.faq-list details').first()).toHaveAttribute('open','');
  await expectReadableLayout(page);
});

test('form errors remain legible without sending data', async ({page})=>{
  await page.route('**/v1/waitlist', route=>route.abort());
  await page.goto('/early-access/');
  await page.getByRole('textbox',{name:'Email address',exact:true}).fill('invalid');
  await page.locator('form').getByRole('button').click();
  await expect(page.getByRole('textbox',{name:'Email address',exact:true})).toHaveAttribute('aria-invalid','true');
  await expectReadableLayout(page);
});

test('large text keeps the main reading flow intact', async ({page})=>{
  await page.goto('/early-access/');
  await page.addStyleTag({content:'html { font-size: 200% !important; }'});
  await expectReadableLayout(page);
});

test('readability guard detects a clipped sentence', async ({page})=>{
  await page.goto('/404.html');
  await page.evaluate(()=>{
    const box=document.createElement('div');
    box.style.cssText='width:60px;height:12px;overflow:hidden;white-space:nowrap;font-size:16px;';
    box.textContent='This deliberately clipped sentence must fail the layout guard.';
    document.querySelector('main')!.append(box);
  });
  await expect(expectReadableLayout(page)).rejects.toThrow('Rendered text must fit and remain separate');
});

test('cookie preferences remain usable on small screens', async ({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:'Cookie settings',exact:true}).click();
  const panel=page.getByRole('complementary',{name:'Cookie preferences'});
  await expect(panel).toBeVisible();
  const fits=await panel.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight;
  });
  expect(fits).toBe(true);
  const result=await new AxeBuilder({page}).include('.analytics-consent').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(result.violations).toEqual([]);
  await page.getByRole('button',{name:'Essential only',exact:true}).click();
  await expect(panel).toBeHidden();
});
