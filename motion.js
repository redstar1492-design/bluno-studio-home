import * as THREE from './vendor/three.module.js';
const host=document.querySelector('#motion-stage');
const still=document.querySelector('.motion-still');
let renderer,scene,camera,groups=[],bars=[],frames=[],fins=[],pieces=[],raf,elapsed=1.3,last=0,inView=true;
const DURATION=36,SPAN=9,OVERLAP=1.8;
let targetA,targetB,mixScene,mixCamera,mixMaterial,hasLooped=false,manualTransition=null,visualTime=1.3;
const storyPanels=[...document.querySelectorAll('[data-story]')];
let activeStory=-1;
function showStory(index){if(index===activeStory)return;activeStory=index;storyPanels.forEach((panel,i)=>{panel.hidden=i!==index})}
function environment(){const c=document.createElement('canvas');c.width=2048;c.height=1024;const ctx=c.getContext('2d');let g=ctx.createLinearGradient(0,0,0,1024);g.addColorStop(0,'#c2dcff');g.addColorStop(.22,'#779bc6');g.addColorStop(.48,'#111d31');g.addColorStop(.53,'#01040b');g.addColorStop(1,'#172743');ctx.fillStyle=g;ctx.fillRect(0,0,2048,1024);[[70,100,140,600,'#ffffff'],[650,50,320,330,'#d9efff'],[1320,120,95,650,'#35ccff'],[1700,30,160,500,'#baffec']].forEach(([x,y,w,h,color])=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)});const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.PMREMGenerator(renderer);const env=pm.fromEquirectangular(t).texture;t.dispose();pm.dispose();return env}
function rim(mesh,color=0x4cdfff,opacity=.25){const edge=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry,30),new THREE.LineBasicMaterial({color,transparent:true,opacity}));mesh.add(edge)}
function frameGeometry(w,h,thickness,depth){const s=new THREE.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();const p=new THREE.Path();p.moveTo(-w/2+thickness,-h/2+thickness);p.lineTo(-w/2+thickness,h/2-thickness);p.lineTo(w/2-thickness,h/2-thickness);p.lineTo(w/2-thickness,-h/2+thickness);p.closePath();s.holes.push(p);return new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.035})}
function init(){renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<600?1.2:1.5));renderer.setClearColor(0x081521);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;host.append(renderer.domElement);renderer.domElement.setAttribute('aria-hidden','true');scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x081521,.035);scene.environment=environment();camera=new THREE.PerspectiveCamera(42,1,.1,100);scene.add(new THREE.HemisphereLight(0xc1eaff,0x07101c,2));const key=new THREE.DirectionalLight(0xffffff,5);key.position.set(-3,7,4);scene.add(key);const blue=new THREE.PointLight(0x007dff,80,25);blue.position.set(-4,2,5);scene.add(blue);const mint=new THREE.PointLight(0x5affe1,70,22);mint.position.set(4,-2,1);scene.add(mint);const silver=new THREE.MeshStandardMaterial({color:0xb2d4e9,metalness:.97,roughness:.18,envMapIntensity:2});const blueMetal=new THREE.MeshPhysicalMaterial({color:0x0878be,metalness:.8,roughness:.12,clearcoat:1,clearcoatRoughness:.1,envMapIntensity:2.4});const bright=new THREE.MeshStandardMaterial({color:0xb1fff2,metalness:.6,roughness:.16,emissive:0x12758a,emissiveIntensity:.1,envMapIntensity:1.5});const dark=new THREE.MeshStandardMaterial({color:0x155986,metalness:.85,roughness:.18,envMapIntensity:2});
for(let i=0;i<4;i++){const g=new THREE.Group();groups.push(g);scene.add(g)}
// 01. A moving field of machined fins: actual geometry, light and camera motion.
const barGeo=new THREE.BoxGeometry(.065,4.6,.36);for(let i=0;i<110;i++){const m=new THREE.Mesh(barGeo,i%11===0?bright:silver);m.position.x=(i-55)*.105;groups[0].add(m);bars.push(m)}groups[0].rotation.z=-.21;
// 02. A camera passes through a sequence of beveled architectural frames.
const fg=frameGeometry(4.6,3.2,.18,.2);for(let i=0;i<20;i++){const m=new THREE.Mesh(fg,i%3===0?bright:blueMetal);m.position.z=-i*.8;rim(m,0x9be7ff,.22);groups[1].add(m);frames.push(m)}
// 03. Staggered metal shutters opening around a luminous seam.
const finGeo=new THREE.BoxGeometry(.14,5.8,2);for(let i=0;i<44;i++){const m=new THREE.Mesh(finGeo,i%9===0?bright:silver);m.position.x=(i-21.5)*.19;groups[2].add(m);fins.push(m)}groups[2].rotation.set(.12,-.3,.18);
// 04. Separate pieces assemble into an open geometric mark.
const small=frameGeometry(3.3,3.3,.19,.32);for(let i=0;i<7;i++){const m=new THREE.Mesh(small,i===0?bright:i%2===0?silver:dark);rim(m,0x56fff1,.24);groups[3].add(m);pieces.push(m)}groups[3].rotation.z=Math.PI/4;
const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x050c17,metalness:.6,roughness:.35}));floor.rotation.x=-Math.PI/2;floor.position.y=-3.6;scene.add(floor);
targetA=new THREE.WebGLRenderTarget(1,1,{samples:4});targetB=new THREE.WebGLRenderTarget(1,1,{samples:4});
mixScene=new THREE.Scene();mixCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
mixMaterial=new THREE.ShaderMaterial({uniforms:{from:{value:targetA.texture},to:{value:targetB.texture},amount:{value:1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:'uniform sampler2D from;uniform sampler2D to;uniform float amount;varying vec2 vUv;void main(){gl_FragColor=mix(texture2D(from,vUv),texture2D(to,vUv),amount);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',depthTest:false,depthWrite:false});
mixScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),mixMaterial));
resize();still.hidden=true;host.dataset.ready='true';draw(elapsed);raf=requestAnimationFrame(loop)}
function resize(){if(!renderer)return;const r=host.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();const size=renderer.getDrawingBufferSize(new THREE.Vector2());targetA?.setSize(size.x,size.y);targetB?.setSize(size.x,size.y);draw(elapsed)}
function smooth(t){return t*t*(3-2*t)}
function renderShot(index,local,time,target){const t=Math.min(1,local/(SPAN+OVERLAP)),e=smooth(t),mobile=camera.aspect<.8;groups.forEach((g,i)=>g.visible=i===index);const distance=mobile?1.55:1;
if(index===0){bars.forEach((m,i)=>{m.position.z=Math.sin(i*.105+time*.62)*1.2;m.position.y=Math.sin(i*.055-time*.22)*.5;m.rotation.y=Math.sin(i*.06+time*.25)*.3;m.scale.y=.65+.4*(.5+.5*Math.sin(i*.09+time*.36))});camera.position.set((2.2-e*3)*distance,(1.2-e*.8)*distance,(7.4-e*.9)*distance);camera.lookAt(0,0,0)}
if(index===1){frames.forEach((m,i)=>{m.rotation.z=Math.sin(i*.22+time*.22)*.25+i*.025;m.position.x=Math.sin(i*.25+time*.15)*.18});camera.position.set(Math.sin(t*Math.PI)*.6,(.2-e*.4), (5.2-e*3)*distance);camera.lookAt(0,0,-7)}
if(index===2){fins.forEach((m,i)=>{m.rotation.y=Math.sin(i*.12-time*.7)*.55;m.position.z=Math.sin(i*.19+time*.35)*.6;m.position.y=Math.cos(i*.16-time*.15)*.3});camera.position.set((3.5-e*6)*distance,(1.5-e)*distance,(7.5-e*.8)*distance);camera.lookAt(0,0,0)}
if(index===3){pieces.forEach((m,i)=>{const a=(1-e)*1.6;m.position.set(Math.sin(i)*a,Math.cos(i)*a,-i*.29);m.rotation.z=i*.11*(1-e)+Math.sin(time*.15)*.04});camera.position.set(Math.sin(t*.7)*2*distance,.6*distance,(8.2-e*.9)*distance);camera.lookAt(0,0,-.5)}

renderer.setRenderTarget(target);renderer.render(scene,camera);}
function draw(time){if(!renderer||!targetA)return;const index=Math.floor((time%DURATION)/SPAN),local=time%SPAN,previous=(index+3)%4;const transition=Boolean(manualTransition)||(local<OVERLAP&&(index>0||hasLooped));const p=manualTransition?Math.min(1,manualTransition.age/OVERLAP):transition?local/OVERLAP:1;
if(transition)renderShot(manualTransition?manualTransition.from:previous,manualTransition?manualTransition.local+manualTransition.age:SPAN+local,visualTime,targetA);
renderShot(index,local,visualTime,targetB);mixMaterial.uniforms.amount.value=smooth(p);renderer.setRenderTarget(null);renderer.render(mixScene,mixCamera);
host.dataset.chapter=String(index);host.dataset.time=time.toFixed(2);host.dataset.blend=smooth(p).toFixed(3);
const textIndex=transition&&p<.5?(manualTransition?manualTransition.from:previous):index;showStory(textIndex);const textOpacity=transition?(p<.5?1-smooth(p*2):smooth((p-.5)*2)):1;const panel=storyPanels[textIndex];panel.style.opacity=String(textOpacity);panel.style.transform='translateY('+((1-textOpacity)*10)+'px)';document.querySelector('.hero').dataset.scene=String(index);
}
function loop(now){const dt=Math.min(.06,(now-(last||now))/1000);last=now;if(inView&&!document.hidden){if(elapsed+dt>=DURATION)hasLooped=true;elapsed=(elapsed+dt)%DURATION;visualTime+=dt;if(manualTransition)manualTransition.age+=dt;draw(elapsed);if(manualTransition?.age>=OVERLAP)manualTransition=null}raf=requestAnimationFrame(loop)}
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting},{threshold:.05}).observe(host);addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{last=0});
showStory(0);try{init()}catch(error){console.error('Opening graphics unavailable:',error);host.dataset.ready='false';still.hidden=false;document.querySelector('.motion-status').textContent='이 환경에서는 정지 화면으로 표시됩니다.'}

