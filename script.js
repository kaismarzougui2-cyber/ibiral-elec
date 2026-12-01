// ====================================================
// IBIRAL ELEC – Main JavaScript
// ====================================================

// ── Pages CMS content loader ──
(async function loadContent() {
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, ch => ESC[ch]);
  const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  const isText = v => typeof v === 'string' && v.trim() !== '';
  const badges = arr => arr.map(b =>
    '<span class="qualif-badge' + (b.couleur ? ' qualif-badge-' + esc(b.couleur) : '') + '">' + esc(b.texte) + '</span>'
  ).join('');
  const bullets = arr => arr.map(p => '<li>' + esc(p) + '</li>').join('');

  const grab = async url => { try { const r = await fetch(url); return r.ok ? await r.json() : null; } catch (_) { return null; } };

  try {
    const [s, clients, textes, services, galerie] = await Promise.all([
      grab('/content/settings.json'),
      grab('/content/clients.json'),
      grab('/content/textes.json'),
      grab('/content/services.json'),
      grab('/content/galerie.json')
    ]);

    // ---- Tous les textes du site (clés pointées) ----
    if (textes) {
      document.querySelectorAll('[data-cms-text]').forEach(el => {
        const v = get(textes, el.dataset.cmsText);
        if (isText(v)) el.textContent = v;
      });
      document.querySelectorAll('[data-cms-placeholder]').forEach(el => {
        const v = get(textes, el.dataset.cmsPlaceholder);
        if (isText(v)) el.setAttribute('placeholder', v);
      });

      // ---- Cartes qualifications ----
      const cartes = (textes.qualifications && textes.qualifications.cartes) || [];
      document.querySelectorAll('[data-qualif-index]').forEach(card => {
        const c = cartes[Number(card.dataset.qualifIndex)];
        if (!c) return;
        const h3 = card.querySelector('h3');
        const sub = card.querySelector('.qualif-card-sub');
        const cert = card.querySelector('.qualif-card-cert-label');
        if (h3 && isText(c.titre)) h3.textContent = c.titre;
        if (sub && isText(c.sous_titre)) sub.textContent = c.sous_titre;
        if (cert && isText(c.cert_label)) cert.textContent = c.cert_label;

        card.querySelectorAll('.qualif-spec').forEach((spec, i) => {
          const sp = (c.specs || [])[i];
          if (!sp) return;
          const lbl = spec.querySelector('.qualif-spec-label');
          const p = spec.querySelector('p');
          const bx = spec.querySelector('.qualif-badges');
          if (lbl && isText(sp.label)) lbl.textContent = sp.label;
          if (p && isText(sp.texte)) p.textContent = sp.texte;
          if (bx && Array.isArray(sp.badges) && sp.badges.length) bx.innerHTML = badges(sp.badges);
        });

        const blocTitre = card.querySelector('.qualif-sub-title');
        const blocBadges = card.querySelector('.qualif-sub .qualif-badges');
        if (blocTitre && isText(c.bloc_titre)) blocTitre.textContent = c.bloc_titre;
        if (blocBadges && Array.isArray(c.bloc_badges) && c.bloc_badges.length) blocBadges.innerHTML = badges(c.bloc_badges);
      });
    }

    // ---- Cartes services ----
    if (services) {
      (services.services || []).forEach(sv => {
        const card = document.querySelector('[data-service-id="' + sv.id + '"]');
        if (!card) return;
        const h3 = card.querySelector('h3');
        const accroche = card.querySelector('.card-accroche');
        const img = card.querySelector('.card-img-wrap img, .card-h-image img');
        if (h3 && isText(sv.titre)) h3.textContent = sv.titre;
        if (accroche && isText(sv.accroche)) accroche.textContent = sv.accroche;
        if (img && isText(sv.image)) { img.src = sv.image; img.alt = sv.titre || ''; }

        if (Array.isArray(sv.points) && sv.points.length) {
          const ul = card.querySelector('.card-list');
          if (ul) ul.innerHTML = bullets(sv.points);
        }
        if (Array.isArray(sv.sous_sections)) {
          card.querySelectorAll('.card-sub-section').forEach((sec, i) => {
            const ss = sv.sous_sections[i];
            if (!ss) return;
            const t = sec.querySelector('.card-sub-title');
            const ul = sec.querySelector('.card-list');
            if (t && isText(ss.titre)) t.textContent = ss.titre;
            if (ul && Array.isArray(ss.points) && ss.points.length) ul.innerHTML = bullets(ss.points);
          });
        }
      });
    }

    // ---- Galerie ----
    if (galerie) {
      const grid = document.querySelector('.gallery-grid');
      if (grid && Array.isArray(galerie.photos) && galerie.photos.length) {
        const zoomIcon = '<span class="gallery-zoom-icon"><svg width="13" height="13" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="#fff" stroke-width="2"/><path d="M16.5 16.5L21 21" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M11 8v6M8 11h6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg> Agrandir</span>';
        grid.innerHTML = galerie.photos.map(p =>
          '<div class="gallery-card">' +
            '<div class="gallery-img-wrap" data-src="' + esc(p.image) + '" data-caption="' + esc(p.titre) + '">' +
              '<img src="' + esc(p.image) + '" alt="' + esc(p.titre) + '" class="gallery-img" loading="lazy" />' +
              zoomIcon +
            '</div>' +
            '<div class="gallery-body"><h3>' + esc(p.titre) + '</h3><p>' + esc(p.description) + '</p></div>' +
          '</div>'
        ).join('');
      }
    }

    // ---- Clients ----
    if (clients && Array.isArray(clients.clients) && clients.clients.length) {
      const container = document.querySelector('.clients-logos');
      if (container) {
        container.innerHTML = clients.clients.map((c, i) =>
          (i > 0 ? '<span class="client-sep">·</span>' : '') +
          '<div class="client-item"><img src="' + esc(c.logo) + '" alt="' + esc(c.nom) + '" class="client-logo" />' +
          '<span class="client-name">' + esc(c.nom) + '</span></div>'
        ).join('');
      }
    }

    // ---- Coordonnées ----
    if (s) {
      if (isText(s.telephone_1)) {
        const href = 'tel:' + s.telephone_1.replace(/\s/g, '');
        document.querySelectorAll('[data-cms="tel1"]').forEach(el => { el.textContent = s.telephone_1; });
        document.querySelectorAll('[data-cms-href="tel1"]').forEach(el => { el.setAttribute('href', href); });
      }
      if (isText(s.telephone_2)) {
        const href = 'tel:' + s.telephone_2.replace(/\s/g, '');
        document.querySelectorAll('[data-cms="tel2"]').forEach(el => { el.textContent = s.telephone_2 + ' (Astreinte)'; });
        document.querySelectorAll('[data-cms-href="tel2"]').forEach(el => { el.setAttribute('href', href); });
      }
      if (isText(s.email)) {
        document.querySelectorAll('[data-cms="email"]').forEach(el => { el.textContent = s.email; });
        document.querySelectorAll('[data-cms-href="email"]').forEach(el => { el.setAttribute('href', 'mailto:' + s.email); });
      }
      if (isText(s.adresse_ligne1) && isText(s.adresse_ligne2)) {
        document.querySelectorAll('[data-cms="adresse"]').forEach(el => { el.innerHTML = esc(s.adresse_ligne1) + '<br />' + esc(s.adresse_ligne2); });
        document.querySelectorAll('[data-cms="adresse-inline"]').forEach(el => { el.textContent = s.adresse_ligne1 + ', ' + s.adresse_ligne2; });
      }
      if (isText(s.hero_sub)) {
        document.querySelectorAll('[data-cms="hero_sub"]').forEach(el => { el.innerHTML = esc(s.hero_sub).replace(/\n/g, '<br />'); });
      }
    }
  } catch (_) { /* fallback to static HTML */ }
})();

document.addEventListener('DOMContentLoaded', () => {

  // ── Header scroll effect ──
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // ── Mobile burger menu ──
  const burger = document.querySelector('.burger');
  const nav    = document.querySelector('.main-nav');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      burger.classList.toggle('open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on nav link click
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // ── Active nav link on scroll ──
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.main-nav a[href^="#"]');
  const observerNav = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.remove('active'));
        const active = document.querySelector(`.main-nav a[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: .4 });
  sections.forEach(s => observerNav.observe(s));

  // ── Scroll-triggered fade-in animations ──
  const animElements = document.querySelectorAll(
    '.service-card, .contact-item, .stat-item, .check-list li'
  );
  const observerAnim = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.animationDelay = `${i * 0.07}s`;
        entry.target.classList.add('animate-in');
        observerAnim.unobserve(entry.target);
      }
    });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });

  animElements.forEach(el => {
    el.style.opacity = '0';
    observerAnim.observe(el);
  });

  // ── Contact form – client-side validation before FormSubmit POST ──
  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      const required = form.querySelectorAll('[required]');
      let valid = true;

      required.forEach(field => {
        field.classList.remove('error');
        if (!field.value.trim()) {
          field.classList.add('error');
          valid = false;
        }
      });

      if (!valid) {
        e.preventDefault();
        showNotification('Veuillez remplir tous les champs obligatoires.', 'error');
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Envoi en cours…';
    });
  }

  // ── Notification helper ──
  function showNotification(message, type = 'success') {
    const existing = document.querySelector('.notif-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `notif-toast notif-${type}`;
    toast.textContent = message;
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '32px',
      left: '50%',
      transform: 'translateX(-50%) translateY(20px)',
      background: type === 'success' ? '#0E2D64' : '#c0392b',
      color: '#fff',
      padding: '14px 28px',
      borderRadius: '8px',
      boxShadow: '0 8px 32px rgba(0,0,0,.25)',
      fontFamily: "'Open Sans', sans-serif",
      fontSize: '.95rem',
      zIndex: '9999',
      opacity: '0',
      transition: 'opacity .3s ease, transform .3s ease',
      borderLeft: `4px solid ${type === 'success' ? '#FFD100' : '#e74c3c'}`,
      maxWidth: '90vw',
      textAlign: 'center'
    });
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(20px)';
      setTimeout(() => toast.remove(), 350);
    }, 4000);
  }

  // ── Add error style to CSS dynamically ──
  const style = document.createElement('style');
  style.textContent = `
    .form-group input.error,
    .form-group textarea.error {
      border-color: #e74c3c !important;
      box-shadow: 0 0 0 3px rgba(231,76,60,.15) !important;
    }
    .main-nav a.active {
      color: #FFD100 !important;
      background: rgba(255,209,0,.1);
    }
  `;
  document.head.appendChild(style);

  // ── Lightbox (event delegation – works after CMS gallery rebuild) ──
  const lightbox     = document.getElementById('lightbox');
  const lightboxImg  = document.getElementById('lightboxImg');
  const lightboxCap  = document.getElementById('lightboxCaption');
  const lightboxClose= document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let current = 0;
  const getItems = () => Array.from(document.querySelectorAll('.gallery-img-wrap[data-src]'));

  function openLightbox(index) {
    const items = getItems();
    current = index;
    const item = items[index];
    if (!item) return;
    lightboxImg.src = item.dataset.src;
    lightboxImg.alt = item.dataset.caption || '';
    lightboxCap.textContent = item.dataset.caption || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    lightboxImg.src = '';
  }

  function navigate(dir) {
    const items = getItems();
    current = (current + dir + items.length) % items.length;
    const item = items[current];
    if (!item) return;
    lightboxImg.src = item.dataset.src;
    lightboxImg.alt = item.dataset.caption || '';
    lightboxCap.textContent = item.dataset.caption || '';
  }

  document.addEventListener('click', e => {
    const wrap = e.target.closest('.gallery-img-wrap[data-src]');
    if (wrap) { openLightbox(getItems().indexOf(wrap)); return; }
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => navigate(-1));
  lightboxNext.addEventListener('click', () => navigate(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   navigate(-1);
    if (e.key === 'ArrowRight')  navigate(1);
  });

});
