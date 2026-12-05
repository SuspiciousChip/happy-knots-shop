(()=>{
  const snow=document.querySelector('.christmas-snow');
  const toggle=document.querySelector('.snow-toggle');
  if(!snow||!toggle)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function updateSnow(){
    snow.replaceChildren();
    toggle.hidden=motion.matches;
    if(motion.matches)return;
    const count=matchMedia('(max-width: 760px)').matches?18:34;
    for(let i=0;i<count;i++){
      const flake=document.createElement('span');
      flake.textContent=i%3===0?'❄':'•';
      flake.style.setProperty('--left',`${Math.random()*100}%`);
      flake.style.setProperty('--size',`${8+Math.random()*13}px`);
      flake.style.setProperty('--opacity',`${.35+Math.random()*.45}`);
      flake.style.setProperty('--duration',`${14+Math.random()*15}s`);
      flake.style.setProperty('--delay',`${-Math.random()*30}s`);
      flake.style.setProperty('--drift',`${Math.random()*100-50}px`);
      snow.append(flake);
    }
  }
  toggle.addEventListener('click',()=>{
    const paused=snow.classList.toggle('paused');
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.textContent=paused?'Resume snow':'Pause snow';
  });
  motion.addEventListener('change',updateSnow);
  updateSnow();
})();
