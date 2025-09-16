/* ============================
   LLUVIA GLOBAL (hero)
============================ */
(function(){
  const rainContainer = document.querySelector(".rain");
  if (!rainContainer) return;

  function createRain() {
    const drop = document.createElement("span");
    drop.classList.add("drop");
    drop.style.left = Math.random() * window.innerWidth + "px";
    const size = Math.random() * 2 + 2;
    drop.style.width = size + "px";
    drop.style.height = (size * 12) + "px";
    rainContainer.appendChild(drop);
    setTimeout(() => drop.remove(), 3000);
  }
  setInterval(createRain, 80);
})();

/* ============================
   HOJAS GLOBALES (hero)
============================ */
(function(){
  const leavesContainer = document.querySelector(".leaves");
  if (!leavesContainer) return;

  function createLeaf() {
    const leaf = document.createElement("img");
    leaf.src = "img/Hoja.svg";
    leaf.classList.add("leaf");
    const screenWidth = document.body.clientWidth;
    leaf.style.left = Math.random() * screenWidth + "px";
    const size = Math.random() * 40 + 40;
    leaf.style.width = size + "px";
    const duration = Math.random() * 3 + 5;
    leaf.style.animationDuration = duration + "s";
    const rotation = Math.random() * 360;
    leaf.style.transform = `rotate(${rotation}deg)`;
    leavesContainer.appendChild(leaf);
    setTimeout(() => leaf.remove(), duration * 1000);
  }
  setInterval(createLeaf, 800);
})();

/* ==========================================================
   REVEAL: libro -> pintado -> pájaro -> texto
========================================================== */
(function(){
  const section   = document.querySelector('.reveal');
  if (!section) return;

  const trigger   = document.getElementById('bookTrigger');
  const paint     = section.querySelector('.reveal__paint');
  const leavesFx  = section.querySelector('.fx-leaves');
  const starsFx   = section.querySelector('.fx-stars');
  const birdEl    = section.querySelector('.feature-illust');
  const sndEl     = document.getElementById('bookSfx');

  let leavesTimer = null, starsTimer = null;

  function spawnLeaf(){
    const img = document.createElement('img');
    img.src = 'img/Hoja.svg';
    img.className = 'leaf';
    const size = 40 + Math.random() * 30;
    const dur  = 5 + Math.random() * 4;
    img.style.width = size + 'px';
    img.style.left  = (Math.random()*100) + 'vw';
    img.style.animationDuration = dur + 's';
    leavesFx.appendChild(img);
    setTimeout(()=> img.remove(), dur*1000 + 200);
  }
  function spawnStar(){
    const star = document.createElement('img');
    star.src = Math.random() > 0.5 ? 'img/estrella1.svg' : 'img/estrella2.svg';
    star.className = 'star';
    const w = 18 + Math.random()*42;
    star.style.width = w + 'px';
    star.style.left  = (Math.random()*100) + '%';
    star.style.top   = (Math.random()*100) + '%';
    starsFx.appendChild(star);
    requestAnimationFrame(()=> star.classList.add('twinkle'));
    setTimeout(()=> star.remove(), 2000);
  }
  function startEffects(){
    for(let i=0;i<3;i++){ spawnLeaf(); spawnStar(); }
    leavesTimer = setInterval(spawnLeaf, 900);
    starsTimer  = setInterval(spawnStar, 800);
  }
  function stopEffects(){
    if (leavesTimer) clearInterval(leavesTimer);
    if (starsTimer)  clearInterval(starsTimer);
  }

  function finishPaint(){
    section.style.backgroundColor = '#C2C057';
    section.classList.add('painted');
    setTimeout(() => {
      section.classList.add('show-bird');

      let textShown = false;
      const showText = () => {
        if (textShown) return;
        textShown = true;
        setTimeout(() => section.classList.add('show-text'), 90);
      };

      if (birdEl){
        birdEl.addEventListener('animationend', showText, { once:true });
        setTimeout(showText, 100);
      } else {
        showText();
      }
    }, 40);

    startEffects();
  }

  function open(){
    if (!trigger || section.classList.contains('opening') || section.classList.contains('opened')) return;

    if (sndEl && typeof sndEl.play === 'function') {
      sndEl.currentTime = 0;
      sndEl.play().catch(()=>{});
    }

    const openImg  = trigger.querySelector('.book__open');
    const coverImg = trigger.querySelector('.book__cover');

    const ZOOM_MS = 1150;
    const SWAP_AT = 520;
    const PAINT_AT= 980;

    trigger.classList.add('book--zooming');

    setTimeout(() => {
      void paint.offsetWidth;
      section.classList.add('opening');
      section.classList.add('opened');

      const onEnd = e => { if (e.target === paint){ cleanup(); finishPaint(); } };
      const onCancel = () => { cleanup(); finishPaint(); };
      const cleanup = () => {
        paint.removeEventListener('animationend', onEnd);
        paint.removeEventListener('animationcancel', onCancel);
      };
      paint.addEventListener('animationend', onEnd);
      paint.addEventListener('animationcancel', onCancel);

      setTimeout(() => { if (!section.classList.contains('show-bird')) finishPaint(); }, 700);
    }, PAINT_AT);
  }

  document.getElementById('bookTrigger')?.addEventListener('click', open);
  document.getElementById('bookTrigger')?.addEventListener('keydown', (e)=>{
    if (e.key === 'Enter' || e.key === ' '){
      e.preventDefault();
      open();
    }
  });

  window.addEventListener('beforeunload', stopEffects);
})();

/* ==========================================================
   PAGINADO SUAVE entre secciones (scroll oculto)
   — DESACTIVADO en móvil (≤ 768px): scroll normal
========================================================== */
(function(){
  const slides = Array.from(document.querySelectorAll('.hero, .reveal'));
  if (!slides.length) return;

  let animating = false;
  const DURATION = 1100; // ms

  const easeInOutCubic = t =>
    t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3)/2;

  function animateScrollTo(targetTop){
    const startY = window.scrollY;
    const delta  = targetTop - startY;
    const t0     = performance.now();
    animating = true;
    function frame(now){
      const elapsed = Math.min(1, (now - t0) / DURATION);
      const eased   = easeInOutCubic(elapsed);
      window.scrollTo(0, startY + delta * eased);
      if (elapsed < 1){
        requestAnimationFrame(frame);
      }else{
        setTimeout(() => animating = false, 80);
      }
    }
    requestAnimationFrame(frame);
  }

  function indexFromScroll(){
    const y = window.scrollY + window.innerHeight/2;
    let idx = 0;
    for (let i=0;i<slides.length;i++){
      const s = slides[i];
      if (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight){ idx = i; break; }
    }
    return idx;
  }

  function nearestTarget(dir){
    const current = indexFromScroll();
    const next = Math.max(0, Math.min(slides.length-1, current + (dir>0 ? 1 : -1)));
    return slides[next].offsetTop;
  }

  // ---- Handlers nombrados (podemos adjuntar/quitar) ----
  function onWheel(e){
    if (animating) { e.preventDefault(); return; }
    const dir = Math.sign(e.deltaY);
    if (!dir) return;
    e.preventDefault();
    animateScrollTo(nearestTarget(dir));
  }
  function onKey(e){
    if (animating) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown'){
      e.preventDefault(); animateScrollTo(nearestTarget(1));
    }else if (e.key === 'ArrowUp' || e.key === 'PageUp'){
      e.preventDefault(); animateScrollTo(nearestTarget(-1));
    }
  }
  let startY = 0, startX = 0;
  function onTouchStart(e){ startY = e.touches[0].clientY; startX = e.touches[0].clientX; }
  function onTouchEnd(e){
    if (animating) return;
    const dy = startY - e.changedTouches[0].clientY;
    const dx = startX - e.changedTouches[0].clientX;
    if (Math.abs(dy) < 40 || Math.abs(dx) > Math.abs(dy)) return;
    animateScrollTo(nearestTarget(dy > 0 ? 1 : -1));
  }

  // ---- Activar sólo en escritorio (>768px) ----
  const MQ = window.matchMedia('(max-width: 768px)');

  function attachDesktop(){
    // wheel/keyboard + (opcional) touch swipe en tablet >768
    window.addEventListener('wheel', onWheel, { passive:false });
    window.addEventListener('keydown', onKey, { passive:false });
    window.addEventListener('touchstart', onTouchStart, { passive:true });
    window.addEventListener('touchend', onTouchEnd, { passive:true });
    // evita que el CSS "smooth" interfiera
    document.documentElement.style.scrollBehavior = 'auto';
  }
  function detachAll(){
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchend', onTouchEnd);
  }

  function applyMode(){
    if (MQ.matches){
      // MÓVIL: scroll normal
      detachAll();
      animating = false;
      document.documentElement.style.scrollBehavior = 'smooth'; // si quieres animación CSS
    }else{
      attachDesktop();
    }
  }

  // inicial + cambios de tamaño
  if (MQ.addEventListener) MQ.addEventListener('change', applyMode);
  else MQ.addListener(applyMode); // fallback Safari viejo
  applyMode();
})();

/* ==========================================================
   Pintado vertical SOLO con .reveal__paint
========================================================== */
(() => {
  const wrap    = document.getElementById('anuario-reveal');
  const paint   = wrap?.querySelector('.reveal__paint');
  const bookBtn = document.getElementById('bookTrigger');
  const content = document.getElementById('reveal-content');

  if (!wrap || !paint || !bookBtn || !content) return;

  const BOOK_MS  = 100;
  const WIPE_MS  = 80;
  const LAG_MS   = 1;

  const START_AFTER_CLICK = Math.max(0, BOOK_MS - (WIPE_MS - LAG_MS));

  let fired = false;

  bookBtn.addEventListener('click', () => {
    if (fired) return;
    fired = true;

    bookBtn.classList.add('open');

    setTimeout(() => {
      paint.style.transform = 'scaleY(0)';
      void paint.offsetHeight;
      paint.style.transform = 'scaleY(1)';

      const onEnd = (e) => {
        if (e.propertyName !== 'transform') return;
        paint.removeEventListener('transitionend', onEnd);
        content.style.opacity = '1';
        content.style.pointerEvents = 'auto';
      };
      paint.addEventListener('transitionend', onEnd);
    }, START_AFTER_CLICK);
  });
})();
