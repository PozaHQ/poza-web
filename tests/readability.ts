import { expect, type Page } from '@playwright/test';

/** Inspect real rendered text, including decorative diagrams with HTML labels.
 * Scrollable screenshots and screen-reader-only text have explicit exceptions.
 * This cannot judge composition or read the pixels inside a screenshot.
 */
export async function expectReadableLayout(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const issues = await page.evaluate(() => {
    // Reset and measure in one browser task. WebKit may scroll a focused invalid
    // input between separate evaluate calls, moving the heading under the header.
    // Scrolling visibility is tested independently below.
    window.scrollTo({top:0,behavior:'instant'});
    type Box = { left: number; top: number; right: number; bottom: number; text: string; owner: Element };
    const found = new Set<string>();
    const boxes: Box[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const describe = (el: Element) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '.' + [...el.classList].join('.'));
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.textContent?.trim();
      const owner = node.parentElement;
      if (!text || !owner || owner.closest('script,style,svg,.visually-hidden,.sr-only,.skip-link')) continue;
      let visible = true;
      for (let el: Element | null = owner; el; el = el.parentElement) {
        if (el instanceof HTMLDetailsElement && !el.open && !el.querySelector('summary')?.contains(owner)) { visible = false; break; }
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) < .05) { visible = false; break; }
      }
      if (!visible) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter(r => r.width > 1 && r.height > 1);
      if (!rects.length) continue;
      const label = `${describe(owner)}: ${text.slice(0, 65)}`;
      if (parseFloat(getComputedStyle(owner).fontSize) < 11.9) found.add('Small text ' + label);
      for (const rect of rects) {
        let scrollableX = false;
        for (let el: Element | null = owner; el; el = el.parentElement) {
          const style = getComputedStyle(el);
          const bound = el.getBoundingClientRect();
          if (/auto|scroll/.test(style.overflowX) && el.scrollWidth > el.clientWidth) scrollableX = true;
          if (/hidden|clip/.test(style.overflowX) && !scrollableX && (rect.left < bound.left - 2 || rect.right > bound.right + 2)) found.add('Clipped horizontally ' + label);
          if (/hidden|clip/.test(style.overflowY) && (rect.top < bound.top - 3 || rect.bottom > bound.bottom + 3)) found.add('Clipped vertically ' + label);
        }
        if (!scrollableX && (rect.left < -2 || rect.right > innerWidth + 2)) found.add('Outside viewport ' + label);
        boxes.push({left:rect.left,top:rect.top,right:rect.right,bottom:rect.bottom,text:text.slice(0,45),owner});
      }
    }
    boxes.sort((a,b) => a.top-b.top);
    for (let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length && boxes[j].top < boxes[i].bottom-3;j++) {
      const a=boxes[i], b=boxes[j];
      if(a.owner === b.owner || a.owner.contains(b.owner) || b.owner.contains(a.owner)) continue;
      const x=Math.min(a.right,b.right)-Math.max(a.left,b.left);
      const y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
      if(x>3 && y>3) found.add(`Overlapping text: "${a.text}" / "${b.text}"`);
    }
    return [...found];
  });
  expect(issues, 'Rendered text must fit and remain separate').toEqual([]);
}

export async function expectUnobscuredWhileScrolling(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const viewport = page.viewportSize()!;
  const issues = new Set<string>();
  for (let y=0; y<height; y+=Math.round(viewport.height*.7)) {
    await page.evaluate(top => window.scrollTo({top, behavior:'instant'}), y);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const current = await page.evaluate(() => {
      const errors: string[]=[];
      const headerBottom=document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
      const walker=document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
      let node:Node|null;
      while((node=walker.nextNode())) {
        const owner=node.parentElement, text=node.textContent?.trim();
        if(!owner || !text || owner.closest('script,style,svg,.visually-hidden,.sr-only,.article-story-cue')) continue;
        let visible=true;
        for(let el:Element|null=owner;el;el=el.parentElement) {
          if(el instanceof HTMLDetailsElement && !el.open && !el.querySelector('summary')?.contains(owner)) {visible=false;break;}
          const s=getComputedStyle(el);
          if(s.display==='none'||s.visibility==='hidden'||Number(s.opacity)<.05) {visible=false;break;}
        }
        if(!visible) continue;
        const range=document.createRange();range.selectNodeContents(node);
        for(const r of range.getClientRects()) {
          if(r.width<2 || r.top<headerBottom+8 || r.bottom>innerHeight-8 || r.left<0 || r.right>innerWidth) continue;
          const hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
          if(hit && !owner.contains(hit) && !hit.contains(owner)) errors.push(`Covered text "${text.slice(0,60)}" by ${hit.tagName}.${[...hit.classList].join('.')}`);
        }
      }
      return errors;
    });
    current.forEach(issue=>issues.add(issue));
  }
  expect([...issues], 'Text must not hide behind unrelated surfaces while scrolling').toEqual([]);
  await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
}
