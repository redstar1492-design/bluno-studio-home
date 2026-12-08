(() => {
  'use strict';
  const header=document.querySelector('.header'),menu=document.querySelector('.menu-toggle');
  function closeMenu(){header.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','메뉴 열기')}
  menu.addEventListener('click',()=>{const open=header.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기')});
  header.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){closeMenu();menu.focus()}});
  const mq=matchMedia('(max-width:760px)');mq.addEventListener('change',()=>closeMenu());
  let scrollQueued=false;const updateHeader=()=>{header.classList.toggle('scrolled',scrollY>150);scrollQueued=false};
  addEventListener('scroll',()=>{if(!scrollQueued){scrollQueued=true;requestAnimationFrame(updateHeader)}},{passive:true});updateHeader();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!reduced.matches){
    const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');reveal.unobserve(e.target)}}),{threshold:.09});
    document.querySelectorAll('.section-heading,.intro-layout,.two-paths,.standards-grid article,.principle-rows article,.insight-card,.process-list li').forEach(el=>{el.classList.add('reveal');reveal.observe(el)});
    if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.querySelectorAll('[data-tilt]').forEach(el=>{
      el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*5+'deg');el.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*4+'deg')});
      el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')});
    });
  }
  let toastTimer;function toast(message){const el=document.querySelector('#toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),4200)}
  function download(text,type,name){const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  const release=Date.parse('2026-12-16T20:00:00+09:00'),digits=[...document.querySelectorAll('[data-time]')];
  function updateCountdown(){const total=Math.max(0,Math.floor((release-Date.now())/1000));const values=[Math.floor(total/86400),Math.floor(total/3600)%24,Math.floor(total/60)%60,total%60];digits.forEach((el,i)=>el.textContent=String(values[i]).padStart(2,'0'));if(!total){const note=document.querySelector('.schedule-note');if(note)note.textContent='예정된 공개 시각이 지났습니다. 실제 공개 여부는 프로젝트 안내에서 확인해 주세요.'}}
  if(digits.length){updateCountdown();setInterval(updateCountdown,1000)}
  document.querySelector('#calendar-save')?.addEventListener('click',()=>{const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BLUNO//Project Release//KO','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:bluno-project01-20261216@release','DTSTAMP:'+stamp,'DTSTART:20261216T110000Z','DTEND:20261216T113000Z','SUMMARY:블루노 첫 프로젝트 공개 예정','DESCRIPTION:한국시간 2026년 12월 16일 오후 8시. 공개 목표 일정이며 변경 시 홈페이지에서 안내합니다.','STATUS:TENTATIVE','END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar;charset=utf-8','bluno-first-release.ics');toast('12월 16일 오후 8시 일정을 저장했습니다.')});
  const form=document.querySelector('#proposal-form');
  if(form){
    const brief=form.elements.message,count=document.querySelector('#char-count'),result=document.querySelector('#brief-result'),output=document.querySelector('#brief-output');
    let summary='';
    const selected=new URLSearchParams(location.search).get('service');
    for(const radio of form.querySelectorAll('input[data-service]'))if(radio.dataset.service===selected)radio.checked=true;
    brief.addEventListener('input',()=>{brief.setCustomValidity('');count.textContent=brief.value.length.toLocaleString('ko-KR')+' / 3,000'});
    form.addEventListener('submit',e=>{e.preventDefault();if(!brief.value.trim()){brief.setCustomValidity('만들거나 바꾸고 싶은 일을 적어 주세요.');brief.reportValidity();return}if(!form.reportValidity())return;const data=new FormData(form);summary=`BLUNO 프로젝트 문의 요약\n\n희망 서비스: ${data.get('type')}\n희망 시점: ${data.get('schedule')}\n예산 범위: ${data.get('budget')}\n\n프로젝트 내용\n${brief.value.trim()}\n\n※ 아직 접수되지 않은 문의 초안입니다.`;output.textContent=summary;result.hidden=false;document.querySelector('#brief-heading').focus({preventScroll:true});result.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'})});
    document.querySelector('#copy-brief').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(summary);toast('프로젝트 내용을 복사했습니다.')}catch{toast('이 브라우저에서는 복사가 제한됩니다. 파일로 저장해 주세요.')}});
    document.querySelector('#download-brief').addEventListener('click',()=>{download(summary,'text/plain;charset=utf-8','bluno-project-brief.txt');toast('프로젝트 요약을 저장했습니다.')});
  }
})();
