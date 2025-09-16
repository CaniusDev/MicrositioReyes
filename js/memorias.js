/* =========== Hojas cayendo (igual) =========== */
(function () {
    const leavesContainer =
      document.querySelector(".mem-leaves") || document.querySelector(".leaves");
    if (!leavesContainer) return;
  
    function createLeaf() {
      const leaf = document.createElement("img");
      leaf.src = "/img/Hoja.svg"; // usa "/img/Hoja.svg" si trabajas rutas absolutas
      leaf.classList.add("leaf");
      const w = document.documentElement.clientWidth || document.body.clientWidth;
      leaf.style.left = Math.random() * w + "px";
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
  
  /* =========== Carga IMG/SVG en tarjetas (igual) =========== */
  function loadMemoriaImages() {
    document.querySelectorAll("#memCarousel .mem-card").forEach(card => {
      const src = card.getAttribute("data-src");
      const art = card.querySelector(".mem-art");
      if (!src || !art || art.querySelector("img")) return;
      const img = new Image();
      img.src = src; img.alt = ""; img.draggable = false;
      img.style.width = "100%"; img.style.height = "100%"; img.style.display = "block";
      art.appendChild(img);
    });
  }
  
  /* =========== Carrusel NO infinito + auto-scroll por borde (lento) =========== */
  function setupBoundedCarousel() {
    const carousel = document.getElementById("memCarousel");
    if (!carousel) return;
  
    const track   = carousel.querySelector(".mem-track");
    const prevBtn = carousel.querySelector(".mem-nav--prev");
    const nextBtn = carousel.querySelector(".mem-nav--next");
  
    // hijos (tarjetas reales)
    const cards = Array.from(track.children);
    if (!cards.length) return;
  
    // tamaño del paso (tarjeta + gap)
    const step = () => {
      const gap = parseFloat(getComputedStyle(track).gap || 0);
      const card = cards[0];
      return (card?.getBoundingClientRect().width || 0) + gap;
    };
  
    // límites
    const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  
    // moverse una tarjeta
    function goBy(delta, smooth = true) {
      const left = clamp(track.scrollLeft + delta, 0, maxScroll());
      track.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
    }
  
    // actualizar estado de flechas (opcional aria)
    function updateArrows() {
      const atStart = track.scrollLeft <= 1;
      const atEnd   = track.scrollLeft >= maxScroll() - 1;
      if (prevBtn) {
        prevBtn.classList.toggle("is-disabled", atStart);
        prevBtn.setAttribute("aria-disabled", atStart ? "true" : "false");
      }
      if (nextBtn) {
        nextBtn.classList.toggle("is-disabled", atEnd);
        nextBtn.setAttribute("aria-disabled", atEnd ? "true" : "false");
      }
    }
  
    // eventos botones
    prevBtn?.addEventListener("click", () => goBy(-step(), true));
    nextBtn?.addEventListener("click", () => goBy(+step(), true));
  
    // sincroniza estado al hacer scroll / resize
    track.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", () => {
      // re-alinea al “snap” más cercano para evitar desfases después de resize
      const s = step();
      const nearest = Math.round(track.scrollLeft / s) * s;
      track.scrollLeft = clamp(nearest, 0, maxScroll());
      updateArrows();
    });
    // estado inicial
    updateArrows();
  
    /* ---- Auto-scroll por borde (desktop) ----
       LENTO y con límites (no infinito) */
    const EDGE = 140;        // ancho zona sensible (px)
    const MIN_SPEED = 0.06;  // px/frame (~3.6 px/seg)
    const MAX_SPEED = 0.35;  // px/frame (~21 px/seg)
  
    let vel = 0, raf = null, lastT = 0;
  
    function loop(ts) {
      if (!lastT) lastT = ts;
      const dt = Math.min(32, ts - lastT);    // limita delta
      if (Math.abs(vel) > 0.01) {
        const target = clamp(track.scrollLeft + vel * (dt / 16), 0, maxScroll());
        track.scrollLeft = target;
        updateArrows();
        raf = requestAnimationFrame(loop);
      } else {
        if (raf) cancelAnimationFrame(raf);
        raf = null; lastT = 0;
      }
    }
  
    function handleMove(e) {
      const rect = carousel.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const nearLeft  = x < EDGE;
      const nearRight = x > rect.width - EDGE;
  
      if (nearLeft) {
        const t = (EDGE - x) / EDGE;              // 0..1
        vel = - (MIN_SPEED + (MAX_SPEED - MIN_SPEED) * t);
        if (track.scrollLeft <= 0) vel = 0;
      } else if (nearRight) {
        const t = (x - (rect.width - EDGE)) / EDGE;
        vel =   (MIN_SPEED + (MAX_SPEED - MIN_SPEED) * t);
        if (track.scrollLeft >= maxScroll()) vel = 0;
      } else {
        vel = 0;
      }
      if (!raf && vel !== 0) raf = requestAnimationFrame(loop);
    }
  
    // activar en pointer fino (mouse)
    const mq = window.matchMedia("(pointer: fine)");
    if (mq.matches) {
      carousel.addEventListener("mousemove", handleMove);
      carousel.addEventListener("mouseleave", () => {
        vel = 0; if (raf) { cancelAnimationFrame(raf); raf = null; lastT = 0; }
      });
    }
  }
  
  /* =========== INIT =========== */
  document.addEventListener("DOMContentLoaded", () => {
    loadMemoriaImages();
    setupBoundedCarousel();
  });
  