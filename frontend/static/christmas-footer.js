document.querySelectorAll('.christmas-offer-board').forEach(board=>{
  const toggle=board.querySelector('.winter-motion-toggle');
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{
    const paused=board.classList.toggle('paused');
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.textContent=paused?'Play Christmas scene':'Pause Christmas scene';
  });
});
