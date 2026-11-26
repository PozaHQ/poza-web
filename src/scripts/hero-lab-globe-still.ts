import land from '../data/concept-land.json';
import boundaries from '../data/hero-lab-boundaries.json';

/** Reduced-motion approximation of the historical atmosphere, not a historic capture. */
export function drawHistoricalStill(canvas: HTMLCanvasElement, size: number) {
 const ctx=canvas.getContext('2d'); if(!ctx)return;
 const ratio=Math.min(devicePixelRatio || 1,2);
 canvas.width=size*ratio;canvas.height=size*ratio;ctx.scale(ratio,ratio);
 const r=size*.36,c=size/2;
 const project=(lon:number,lat:number)=>{
  const a=(lon-18)*Math.PI/180,b=lat*Math.PI/180;
  return {x:c+Math.cos(b)*Math.sin(a)*r,y:c-Math.sin(b)*r,z:Math.cos(b)*Math.cos(a)};
 };
 const halo=ctx.createRadialGradient(c,c,r*.8,c,c,r*1.3);halo.addColorStop(0,'#dcd6c800');halo.addColorStop(.65,'#dcd6c815');halo.addColorStop(1,'#dcd6c800');
 ctx.fillStyle=halo;ctx.fillRect(0,0,size,size);
 const body=ctx.createRadialGradient(c-r*.4,c-r*.4,0,c,c,r);body.addColorStop(0,'#43555780');body.addColorStop(1,'#1b292f20');
 ctx.fillStyle=body;ctx.strokeStyle='#dcd6c860';ctx.lineWidth=1;ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.strokeStyle='#e8e2d475';ctx.lineWidth=.65;
 for(const ring of boundaries){ctx.beginPath();let connected=false;for(const [lon,lat] of ring){const p=project(lon,lat);if(p.z<0){connected=false;continue;}if(connected)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);connected=true;}ctx.stroke();}
 land.forEach(([lon,lat],i)=>{const p=project(lon,lat);if(p.z<0)return;ctx.globalAlpha=.25+p.z*.65;ctx.fillStyle=i%9===0?'#d6bd8c':'#d3e1dc';ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.55,size*.0018),0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
 // An unlabelled atmospheric ribbon carries no destinations or service claims.
 ctx.save();ctx.translate(c,c);ctx.rotate(-.16);
 for(let i=0;i<9;i++){ctx.strokeStyle=`rgba(220,214,200,${.025+i*.004})`;ctx.lineWidth=size*.009;ctx.beginPath();ctx.ellipse(0,(i-4)*size*.006,r*1.17,r*.23,0,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}
