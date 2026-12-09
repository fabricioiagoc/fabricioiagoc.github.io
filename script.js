(() => {
  // Relógio simples de São Paulo
  const clockEl = document.getElementById('sp-clock');
  const updateClock = () => {
    if (!clockEl) return;
    const t = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
    clockEl.textContent = `São Paulo · ${t}`;
  };
  updateClock();
  setInterval(updateClock, 30000);

  // Copiar e-mail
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

  // Link ativo na navegação
  const navLinks = Array.from(document.querySelectorAll('.nav a'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    let current = '';
    sections.forEach((sec) => {
      if (sec.getBoundingClientRect().top <= 140) {
        current = `#${sec.id}`;
      }
    });
    navLinks.forEach((a) => {
      if (a.getAttribute('href') === current) {
        a.setAttribute('aria-current', 'location');
      } else {
        a.removeAttribute('aria-current');
      }
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
