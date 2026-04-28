/* =========================================================
   CanariaDrive — JS de interacciones
   - Loader
   - Cursor custom con efecto magnético en botones
   - Reveal on scroll (palabras + bloques)
   - Counters animados
   - Marquee duplicado para loop infinito
   - Nav sticky con cambio al scrollear
   - Parallax suave
   - Tilt 3D en tarjetas
   - Menú móvil
   ========================================================= */

(() => {
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------- LOADER -------------------- */
  const loader = $('#loader');
  const loaderFill = $('#loaderFill');
  let progress = 0;

  const onReady = () => {
    const tick = () => {
      progress += Math.random() * 14 + 6;
      if (progress >= 100) progress = 100;
      loaderFill.style.width = progress + '%';
      if (progress < 100) {
        setTimeout(tick, 90);
      } else {
        setTimeout(() => {
          loader.classList.add('is-done');
          document.body.classList.add('is-loaded');
          revealInitial();
        }, 350);
      }
    };
    tick();
  };

  if (document.readyState === 'complete') onReady();
  else window.addEventListener('load', onReady);

  /* -------------------- CUSTOM CURSOR + MAGNETIC -------------------- */
  const cursor = $('#cursor');
  const dot = $('#cursorDot');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let cx = mx, cy = my;

  if (cursor && !reduced) {
    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    const animate = () => {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(animate);
    };
    animate();

    // hover affordance
    const hoverTargets = 'a, button, [data-magnetic], .car-card, .price-card, .t-card, .faq-item, .process-card';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(hoverTargets)) cursor.classList.add('is-hover');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(hoverTargets)) cursor.classList.remove('is-hover');
    });

    // Magnetic effect on buttons
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* -------------------- NAV STICKY -------------------- */
  const nav = $('#nav');
  const onScroll = () => {
    if (window.scrollY > 30) nav.classList.add('is-stuck');
    else nav.classList.remove('is-stuck');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* -------------------- MOBILE MENU -------------------- */
  const burger = $('#burger');
  const mobileMenu = $('#mobileMenu');
  burger?.addEventListener('click', () => {
    burger.classList.toggle('is-open');
    mobileMenu.classList.toggle('is-open');
  });
  $$('.mobile-menu a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('is-open');
    mobileMenu.classList.remove('is-open');
  }));

  /* -------------------- REVEAL ON SCROLL -------------------- */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el = entry.target;

      // stagger words inside
      const words = $$('[data-word]', el);
      if (words.length) {
        words.forEach((w, i) => {
          w.style.transitionDelay = (i * 70) + 'ms';
        });
      }

      el.classList.add('is-revealed');
      observer.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -80px 0px' });

  // Apply to elements with data-reveal AND to title lines that contain [data-word]
  const revealAll = () => {
    $$('[data-reveal]').forEach(el => observer.observe(el));
    $$('.hero-title, .section-title, .cta-title').forEach(el => observer.observe(el));
  };
  revealAll();

  // Reveal initial above-the-fold elements right after loader finishes
  function revealInitial() {
    const above = $$('.hero [data-reveal], .hero-title');
    above.forEach((el, i) => {
      setTimeout(() => {
        const words = $$('[data-word]', el);
        words.forEach((w, j) => w.style.transitionDelay = (j * 70) + 'ms');
        el.classList.add('is-revealed');
      }, 120 * i);
    });
  }

  /* -------------------- COUNTERS -------------------- */
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10) || 0;
      const duration = 1600;
      const start = performance.now();
      const ease = t => 1 - Math.pow(1 - t, 3);
      const tick = now => {
        const t = Math.min(1, (now - start) / duration);
        el.textContent = Math.floor(ease(t) * target).toLocaleString('es-ES');
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('es-ES');
      };
      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  $$('.counter').forEach(c => counterObserver.observe(c));

  /* -------------------- MARQUEE INFINITO -------------------- */
  // duplicate content so animation is seamless (CSS already moves -50%)
  const track = $('#marqueeTrack');
  if (track) {
    track.innerHTML += track.innerHTML;
  }

  /* -------------------- PARALLAX -------------------- */
  const parallaxEls = $$('[data-parallax]');
  if (parallaxEls.length && !reduced) {
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      parallaxEls.forEach(el => {
        const speed = parseFloat(el.dataset.parallax) || 0.2;
        el.style.transform = `translateY(${y * speed * -1}px)`;
      });
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
  }

  /* -------------------- TILT 3D EN TARJETAS -------------------- */
  if (!reduced) {
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${y * -6}deg) rotateY(${x * 8}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* -------------------- SMOOTH ANCHOR SCROLL CON OFFSET -------------------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* -------------------- HERO BLOBS — sutil paralaje del cursor -------------------- */
  if (!reduced) {
    const blobs = $$('.hero-blob');
    window.addEventListener('mousemove', e => {
      const x = (e.clientX / window.innerWidth - 0.5) * 30;
      const y = (e.clientY / window.innerHeight - 0.5) * 30;
      blobs.forEach((b, i) => {
        const k = i === 0 ? 1 : -1;
        b.style.translate = `${x * k}px ${y * k}px`;
      });
    });
  }
})();
