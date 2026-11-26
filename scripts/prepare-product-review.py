"""Encode concept assets and compare with unchanged reference screenshots."""
from pathlib import Path
import json, hashlib
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
out = root / 'docs/hero-exploration/comparisons'
out.mkdir(exist_ok=True)
product = root / 'public/assets/hero-lab/product'
jobs = json.loads((root / 'docs/hero-exploration/generation-prompts.json').read_text())
usage = {
 'overview': ['workspace', 'intelligent'],
 'payments': ['connected', 'journey', 'platform', 'globe'],
 'cards': ['connected', 'platform'],
 'inventory': ['connected', 'journey', 'platform'],
 'automation': ['connected', 'journey', 'intelligent', 'platform'],
}
inventory = []
for job in jobs:
 key = job['key']; state, device = key.rsplit('-', 1)
 path = product / (key + '.png'); im = Image.open(path).convert('RGB')
 im.save(product / (key + '.webp'), 'WEBP', quality=92, method=6)
 inventory.append(dict(key=key, state=state, device=device, width=im.width, height=im.height,
   png='/assets/hero-lab/product/'+key+'.png', webp='/assets/hero-lab/product/'+key+'.webp',
   references=[dict(path='public/assets/webapp/'+ref, sha256=hashlib.sha256((root/'public/assets/webapp'/ref).read_bytes()).hexdigest()) for ref in job['refs']],
   method='Built-in image generation with original PNGs as direct reference images; WebP encoding without crop or redesign',
   promptFile='docs/hero-exploration/generation-prompts.json', promptKey=key,
   status='Generated product concept; fictional demo data; not an implemented application screenshot',
   concepts=(['workspace'] if key == 'overview-mobile' else usage[state]), sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
for state in usage:
 sheet = Image.new('RGB', (1800, 2100), '#fff9f3'); draw = ImageDraw.Draw(sheet)
 draw.text((35,20), state.title()+' | Original Poza and generated business concept', fill='#14212b', font=font)
 for row, device in enumerate(['desktop','mobile']):
  job = next(x for x in jobs if x['key']==state+'-'+device)
  y = 80 if row==0 else 750
  for col, path in enumerate([root/'public/assets/webapp'/job['refs'][0], product/(job['key']+'.png')]):
   im = Image.open(path).convert('RGB'); im.thumbnail((850, 560 if row==0 else 1240))
   x = col*900+(900-im.width)//2
   draw.text((col*900+35,y), ('Original: '+job['refs'][0]) if col==0 else ('Derivative: '+job['key']), font=small, fill='#0e5a6e')
   sheet.paste(im, (x,y+40))
 sheet.save(out/(state+'-comparison.jpg'), quality=92)
(root/'docs/hero-exploration/product-assets.json').write_text(json.dumps(inventory,indent=2)+'\n')
print('Prepared',len(inventory),'product assets and five comparison sheets')
