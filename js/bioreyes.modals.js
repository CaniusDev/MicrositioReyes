/* ==========================================================
   BIOREYES — Modals + Rail + Hojas (patch centrado X/scroll)
========================================================== */
(function () {
    /* Helpers */
    const $  = (s, r=document) => r.querySelector(s);
    const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
    const body = document.body;
    const isMobile = () => window.matchMedia('(max-width: 900px)').matches;
  
    let activeModal = null;
    let drag = null;
  
    const lockScroll   = () => { body.style.overflow = 'hidden'; };
    const unlockScroll = () => { body.style.overflow = ''; };
  
    /* ---------- Abrir / cerrar ---------- */
    function openModalById(id){
      const modal = document.getElementById(id);
      if(!modal) return;
      activeModal = modal;
      modal.classList.add('is-open');
      lockScroll();
  
      ensurePanelLayout(modal, () => {
        teardownRail(modal);
        if(!isMobile()) setupRail(modal);   // rail solo en desktop
        pauseLeaves();
      });
    }
  
    function closeModal(modal = activeModal){
      if(!modal) return;
      modal.classList.remove('is-open');
      unlockScroll();
      teardownRail(modal);
      resumeLeaves();
      activeModal = null;
    }
  
    // Abre desde cualquier .card[data-modal] o su botón interno
    document.addEventListener('click', (e) => {
      const card = e.target.closest('.card[data-modal]');
      if (card){
        e.preventDefault();
        openModalById(`modal-${card.dataset.modal}`);
      }
    });
  
    // Cerrar con X u overlay
    $$('.modal').forEach(modal => {
      $('.modal__close', modal)?.addEventListener('click', () => closeModal(modal));
      modal.addEventListener('mousedown', (ev) => {
        const dialog = $('.modal__dialog', modal);
        if (dialog && !dialog.contains(ev.target)) closeModal(modal);
      }, { passive:true });
    });
  
    // ESC
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeModal) closeModal();
    });
  
    /* ---------- Layout (alto texto = alto imagen) ---------- */
    function ensurePanelLayout(modal, cb){
      const dialog = $('.modal__dialog', modal);
      const panel  = $('.modal__panel',  modal);
      const fig    = $('.modal__figure', modal);
      const img    = fig ? $('img', fig) : null;
      const cont   = panel ? $('.modal__content', panel) : null;
      const text   = cont ? $('.modal__text', cont) : null;
      if(!(dialog && panel && fig && cont && text)){ cb&&cb(); return; }
  
      const apply = () => {
        // En móvil: sin rail y sin alturas forzadas (scroll nativo)
        if (isMobile()){
          panel.style.height   = '';
          cont.style.height    = '';
          text.style.height    = '';
          text.style.maxHeight = '';
          cb && cb();
          return;
        }
  
        const pad   = parseFloat(getComputedStyle(dialog).getPropertyValue('--modal-pad')) || 28;
        const dRect = dialog.getBoundingClientRect();
        const maxH  = dRect.height - pad * 2;               // alto útil
  
        const imgH  = fig.getBoundingClientRect().height || fig.clientHeight;
        const targetH = Math.min(imgH || maxH, maxH);
  
        panel.style.height   = `${targetH}px`;
        cont.style.height    = `${targetH}px`;
  
        // área scrolleable real = alto content - padding vertical del texto
        const cs = getComputedStyle(text);
        const vPad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
        text.style.height = `${Math.max(0, targetH - vPad)}px`;
  
        cb && cb();
      };
  
      if(img && !img.complete){
        img.addEventListener('load', apply, { once:true });
        setTimeout(apply, 120);
      } else {
        apply();
      }
  
      const ro = new ResizeObserver(apply);
      ro.observe(dialog); ro.observe(panel); if(img) ro.observe(img);
      modal._panelRO = ro;
    }
  
    /* ---------- Rail personalizado (desktop) ---------- */
    function setupRail(modal){
      const text  = $('.modal__text',  modal);
      const rail  = $('.modal__rail',  modal);
      const track = $('.modal__track', rail);
      const thumb = $('.modal__thumb', rail);
      const upBtn = $('.modal__btn--up',   rail);
      const dnBtn = $('.modal__btn--down', rail);
      if(!(text && rail && track && thumb)) return;
  
      const STEP = 120;
  
      function refresh(){
        const scrollH = text.scrollHeight;
        const clientH = text.clientHeight;
        const trackH  = track.clientHeight;
  
        const th = Math.max(38, Math.round((clientH / scrollH) * trackH));
        thumb.style.height = `${th}px`;
  
        const maxTop = trackH - th;
        const ratio  = (scrollH - clientH) > 0 ? text.scrollTop / (scrollH - clientH) : 0;
        const top    = Math.round(ratio * maxTop);
        thumb.style.transform = `translate(-50%, ${top}px)`;
      }
  
      function scrollFromClientY(clientY){
        const rect   = track.getBoundingClientRect();
        const trackTop = rect.top;
        const trackH = rect.height;
        const th = thumb.offsetHeight;
        const maxTop = trackH - th;
  
        let y = clientY - trackTop - th/2;
        y = Math.max(0, Math.min(maxTop, y));
  
        const scrollH = text.scrollHeight;
        const clientH = text.clientHeight;
        text.scrollTop = (y / maxTop) * (scrollH - clientH);
      }
  
      const onScroll = () => refresh();
      text.addEventListener('scroll', onScroll);
  
      upBtn?.addEventListener('click', (e)=>{ e.preventDefault(); text.scrollBy({top:-STEP, behavior:'smooth'}); });
      dnBtn?.addEventListener('click', (e)=>{ e.preventDefault(); text.scrollBy({top: STEP, behavior:'smooth'}); });
  
      const onDown = (ev) => {
        ev.preventDefault();
        drag = { modal };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp, { once:true });
        scrollFromClientY(ev.clientY);
      };
      const onMove = (ev) => { if (drag) scrollFromClientY(ev.clientY); };
      const onUp   = () => { drag = null; document.removeEventListener('mousemove', onMove); };
      thumb.addEventListener('mousedown', onDown);
  
      track.addEventListener('mousedown', (ev) => {
        if (ev.target === thumb) return;
        scrollFromClientY(ev.clientY);
      });
  
      modal._railCleanup = () => {
        text.removeEventListener('scroll', onScroll);
        thumb.removeEventListener('mousedown', onDown);
        document.removeEventListener('mousemove', onMove);
      };
  
      const ro = new ResizeObserver(refresh);
      ro.observe(text); ro.observe(track);
      modal._railRO = ro;
  
      refresh();
    }
  
    function teardownRail(modal){
      modal?._railCleanup?.();
      modal?._railRO?.disconnect?.();
      modal?._panelRO?.disconnect?.();
      delete modal._railCleanup;
      delete modal._railRO;
      delete modal._panelRO;
    }
  
    // Recalcular al redimensionar (y activar/desactivar rail)
    window.addEventListener('resize', () => {
      if(!activeModal) return;
      ensurePanelLayout(activeModal, () => {
        teardownRail(activeModal);
        if(!isMobile()) setupRail(activeModal);
      });
    });
  
    /* ---------- Hojas cayendo (en la página) ---------- */
    const leavesState = { timer:null, paused:false };
    const LEAF_SRC = document.documentElement.dataset.leafSrc || '../img/Hoja.svg';
  
    function spawnLeaf(){
      if(leavesState.paused) return;
      const leaf = document.createElement('img');
      leaf.src = LEAF_SRC;
      leaf.alt = '';
      Object.assign(leaf.style, {
        position:'fixed', top:'-60px', left:(Math.random()*window.innerWidth)+'px',
        width:(34 + Math.random()*26)+'px',
        zIndex:'10', pointerEvents:'none', transition:'transform linear'
      });
      document.body.appendChild(leaf);
  
      const dur = 6000 + Math.random()*4000;
      const drift = (Math.random()*160 - 80);
      requestAnimationFrame(()=>{
        leaf.style.transform = `translate(${drift}px, ${window.innerHeight + 120}px) rotate(${Math.random()*360}deg)`;
        leaf.style.transitionDuration = `${dur}ms`;
      });
      setTimeout(()=> leaf.remove(), dur + 300);
    }
    function startLeaves(){ if(!leavesState.timer) leavesState.timer = setInterval(spawnLeaf, 900); }
    function stopLeaves(){ clearInterval(leavesState.timer); leavesState.timer = null; }
    function pauseLeaves(){ leavesState.paused = true; }
    function resumeLeaves(){ leavesState.paused = false; }
  
    // Inicia hojas al cargar (en la página, no dentro del modal)
    startLeaves();
  
  })();

