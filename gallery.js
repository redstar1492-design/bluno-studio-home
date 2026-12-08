document.querySelectorAll('.reference-gallery').forEach(gallery=>{
  const track=gallery.querySelector('.reference-track');
  const slides=[...track.children],dots=[...gallery.querySelectorAll('.gallery-dots button')];
  let current=0,frame=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function update(){
    current=Math.max(0,Math.min(slides.length-1,Math.round(track.scrollLeft/track.clientWidth)));
    dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===current)));
    gallery.querySelector('.gallery-counter').textContent=String(current+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  }
  function go(index){const target=(index+slides.length)%slides.length;track.scrollTo({left:target*track.clientWidth,behavior:reduced.matches?'instant':'smooth'});}
  gallery.querySelector('.gallery-prev').addEventListener('click',()=>go(current-1));
  gallery.querySelector('.gallery-next').addEventListener('click',()=>go(current+1));
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>go(i)));
  track.addEventListener('scroll',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update)},{passive:true});
  track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1));}});
  new ResizeObserver(()=>{track.scrollTo({left:current*track.clientWidth,behavior:'instant'});update()}).observe(track);
  update();
});
