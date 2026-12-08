(() => {
'use strict';
const fine=matchMedia('(hover:hover) and (pointer:fine)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(!fine.matches)return;
const canvas=document.createElement('canvas');canvas.className='ambient-reveal';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();return;}
let w=0,h=0,x=0,y=0,tx=0,ty=0,energy=0,inside=false,last=0,raf=0;
const strength=.45,response=180;
function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);}resize();addEventListener('resize',resize,{passive:true});
addEventListener('pointermove',e=>{inside=e.pointerType!=='touch';tx=e.clientX;ty=e.clientY;if(energy<.01){x=tx;y=ty;}},{passive:true});document.documentElement.addEventListener('pointerleave',()=>inside=false);addEventListener('blur',()=>inside=false);
const rand=n=>{const v=Math.sin(n*127.1+19.7)*43758.5453;return v-Math.floor(v);};
function draw(now){const dt=Math.min(40,now-(last||now));last=now;const ease=reduced.matches?1:1-Math.exp(-dt/response);x+=(tx-x)*ease;y+=(ty-y)*ease;energy+=((inside&&fine.matches?1:0)-energy)*(1-Math.exp(-dt/200));ctx.clearRect(0,0,w,h);
if(energy>.002){
 const cx=x,cy=y,radius=260,sy=scrollY,a=energy*strength,points=[],cell=90;
 // One viewport canvas; document-anchored points remain continuous across sections.
 for(let row=Math.floor((cy+sy-radius)/cell)-1;row<=Math.ceil((cy+sy+radius)/cell);row++)for(let col=Math.floor((cx-radius)/cell)-1;col<=Math.ceil((cx+radius)/cell);col++){const seed=row*77+col*13,px=col*cell+rand(seed)*68,py=row*cell+rand(seed+41)*68-sy;if(Math.hypot(px-cx,py-cy)<radius){points.push([px,py]);ctx.beginPath();ctx.arc(px,py,1.2,0,Math.PI*2);ctx.fillStyle=`rgba(153,213,240,${a*.5})`;ctx.fill();}}
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){const p=points[i],q=points[j],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<120){ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.lineWidth=.65;ctx.strokeStyle=`rgba(133,202,236,${a*.5*(1-d/145)})`;ctx.stroke();}}
 const mask=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);mask.addColorStop(0,'#000');mask.addColorStop(.35,'rgba(0,0,0,.8)');mask.addColorStop(1,'transparent');ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);glow.addColorStop(0,`rgba(91,164,207,${a*.09})`);glow.addColorStop(1,'rgba(91,164,207,0)');ctx.fillStyle=glow;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
}raf=requestAnimationFrame(draw);}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0;}else if(!raf)raf=requestAnimationFrame(draw);});raf=requestAnimationFrame(draw);
})();
