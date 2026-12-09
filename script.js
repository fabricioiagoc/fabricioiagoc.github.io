(() => {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

  // 1. Relógio ao vivo de São Paulo
  const clockEl = document.getElementById('sp-clock');
  const updateClock = () => {
    if (!clockEl) return;
    const now = new Date();
    const formatted = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now);
    clockEl.textContent = `SP · ${formatted}`;
  };
  updateClock();
  setInterval(updateClock, 1000);

  // 2. Botão copiar e-mail
  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email');
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyBtn.textContent;
        copyBtn.textContent = 'E-mail copiado';
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // 3. Reveals progressivos (IntersectionObserver)
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  }

  // 4. Wordmark medido edge-to-edge (patterns/type.md)
  const wordmark = document.getElementById('wordmark');
  const fitWordmark = () => {
    if (!wordmark || !wordmark.parentElement) return;
    const containerWidth = wordmark.parentElement.clientWidth;
    wordmark.style.fontSize = '100px';
    const measured = wordmark.scrollWidth;
    if (measured > 0) {
      const fitted = (containerWidth / measured) * 100;
      wordmark.style.fontSize = `${Math.floor(fitted)}px`;
    }
  };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitWordmark);
  }
  fitWordmark();
  window.addEventListener('resize', fitWordmark);

  // 5. Loop único de rolagem para os 2 palcos (Trail + Reel)
  const trailStage = document.querySelector('[data-stage="trail"]');
  const trailPath = document.getElementById('trail-path');
  const trailRider = document.getElementById('trail-rider');
  const trailPct = document.getElementById('trail-pct');
  const milestones = Array.from(document.querySelectorAll('.milestone'));

  const reelStage = document.querySelector('[data-stage="reel"]');
  const reelTrack = document.getElementById('reel-track');
  const reelCounter = document.getElementById('reel-counter');
  const reelBarFill = document.getElementById('reel-bar-fill');
  const readProgress = document.getElementById('read-progress');
  const navLinks = Array.from(document.querySelectorAll('.nav__links a'));
  const navSections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  let pathLength = 0;
  if (trailPath) {
    pathLength = trailPath.getTotalLength();
    trailPath.style.strokeDasharray = `${pathLength}`;
    trailPath.style.strokeDashoffset = prefersReduced ? '0' : `${pathLength}`;
  }

  const stageProgress = (el) => {
    const rect = el.getBoundingClientRect();
    const total = el.offsetHeight - window.innerHeight;
    if (total <= 0) return 1;
    return clamp(-rect.top / total, 0, 1);
  };

  let ticking = false;
  const renderScroll = () => {
    ticking = false;
    const isDesktop = window.innerWidth > 900;

    // Barra global de leitura
    if (readProgress) {
      const docMax = document.documentElement.scrollHeight - window.innerHeight;
      const docPct = docMax > 0 ? clamp(window.scrollY / docMax, 0, 1) * 100 : 0;
      readProgress.style.width = `${docPct.toFixed(1)}%`;
    }

    // Link ativo na navbar
    let currentId = '';
    navSections.forEach((sec) => {
      if (sec.getBoundingClientRect().top <= window.innerHeight * 0.35) {
        currentId = `#${sec.id}`;
      }
    });
    navLinks.forEach((a) => {
      if (a.getAttribute('href') === currentId) {
        a.setAttribute('aria-current', 'location');
      } else {
        a.removeAttribute('aria-current');
      }
    });

    // Palco 1: Trilha desenhada
    if (trailStage && trailPath && trailRider) {
      const p = !isDesktop || prefersReduced ? 1 : stageProgress(trailStage);
      trailPath.style.strokeDashoffset = `${pathLength * (1 - p)}`;
      const pt = trailPath.getPointAtLength(pathLength * p);
      trailRider.setAttribute('cx', pt.x.toFixed(1));
      trailRider.setAttribute('cy', pt.y.toFixed(1));
      if (trailPct) {
        trailPct.textContent = `${String(Math.round(p * 100)).padStart(2, '0')}%`;
      }
      if (isDesktop && !prefersReduced) {
        const activeIdx = Math.min(milestones.length - 1, Math.floor(p * milestones.length));
        milestones.forEach((m, i) => m.classList.toggle('is-active', i <= activeIdx));
      } else {
        milestones.forEach((m) => m.classList.add('is-active'));
      }
    }

    // Palco 2: Reel horizontal
    if (reelStage && reelTrack) {
      if (isDesktop && !prefersReduced) {
        const p = stageProgress(reelStage);
        const maxShift = Math.max(0, reelTrack.scrollWidth - reelTrack.parentElement.clientWidth + 40);
        reelTrack.style.transform = `translate3d(${-p * maxShift}px, 0, 0)`;
        const idx = Math.min(5, Math.max(1, Math.round(p * 4) + 1));
        if (reelCounter) reelCounter.textContent = `0${idx} / 05`;
        if (reelBarFill) reelBarFill.style.width = `${20 + p * 80}%`;
      } else {
        reelTrack.style.transform = 'none';
        if (reelCounter) reelCounter.textContent = '01 / 05';
        if (reelBarFill) reelBarFill.style.width = '100%';
      }
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(renderScroll);
    }
  };

  renderScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', renderScroll);
})();
