/* Interaksi saja. Isi konten ada di index.html. */

/* Pembantu */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.16, 1, .3, 1)';
const appear = (el, y = 16) => {
  if (!reduced()) el.animate([{ opacity: 0, translate: `0 ${y}px` }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: EASE });
};

/* Gambar gagal dimuat diganti kotak pengganti */
function initImages() {
  $$('.ph img').forEach(img => {
    const fail = () => { img.parentElement.textContent = 'Gambar mockup'; };
    if (img.complete && !img.naturalWidth) fail();
    else img.addEventListener('error', fail);
  });
}

/* Navbar, penanda aktif, menu HP */
function initNav() {
  const links = $$('.nav-menu a'), menu = $('#menu'), burger = $('.burger'), pill = $('.nav-pill');
  let active;
  const current = () => links.find(a => a.hash === active);
  const move = a => {
    pill.style.width = `${a.offsetWidth}px`;
    pill.style.transform = `translateX(${a.parentNode.offsetLeft}px)`;
  };
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  };
  const spy = () => {
    const line = $('.navbar').offsetHeight + innerHeight * 0.3;
    let hash = '#hero';
    links.forEach(a => { if ($(a.hash).getBoundingClientRect().top <= line) hash = a.hash; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) hash = '#projects';
    $('.navbar').classList.toggle('scrolled', scrollY > 24);
    if (hash === active) return;
    active = hash;
    links.forEach(a => a.classList.toggle('active', a === current()));
    move(current());
  };
  links.forEach(a => a.addEventListener('mouseenter', () => move(a)));
  menu.addEventListener('mouseleave', () => move(current()));
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', e => {
    if (!e.target.closest('.navbar') || e.target.closest('.nav-menu a')) setMenu(false);
  });
  const refresh = () => { spy(); move(current()); };
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', refresh);
  addEventListener('load', refresh);
  document.fonts.ready.then(refresh);
  refresh();
}

/* Tab Experiences */
function initTabs() {
  const box = $('.tabs'), tabs = $$('.tabs button');
  box.insertAdjacentHTML('afterbegin', '<span class="tab-ink" aria-hidden="true"></span>');
  const ink = () => {
    const on = $('.tabs [aria-selected="true"]');
    Object.assign($('.tab-ink').style, {
      width: `${on.offsetWidth}px`,
      height: `${on.offsetHeight}px`,
      transform: `translate(${on.offsetLeft}px, ${on.offsetTop}px)`
    });
  };
  const show = tab => {
    tabs.forEach(t => t.setAttribute('aria-selected', t === tab));
    $$('.panel').forEach(p => { p.hidden = p.id !== `panel-${tab.dataset.tab}`; });
    ink();
  };
  tabs.forEach(t => t.addEventListener('click', () => show(t)));
  box.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(tabs.indexOf(e.target) + step + tabs.length) % tabs.length];
    next.focus();
    show(next);
  });
  new ResizeObserver(ink).observe(box);
  document.fonts.ready.then(ink);
}

/* Dialog sertifikat */
function initCerts() {
  const dialog = $('#certDialog');
  $$('.cert').forEach(card => card.addEventListener('click', () => {
    const text = s => card.querySelector(s).textContent;
    $('#certName').textContent = text('strong');
    $('#certIssuer').textContent = text('.cert-issuer');
    $('#certDesc').textContent = text('.cert-desc');
    $('#certLink').href = card.dataset.url;
    dialog.showModal();
  }));
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
}

/* Featured Article dibuat dari daftar artikel */
function initNews() {
  const DELAY = 5000;
  const preview = $('#preview');
  preview.innerHTML = $$('#articles a').map((a, i) => `
    <div class="slide${i ? '' : ' current'}">
      <div class="hero-shot">${a.querySelector('.ph').outerHTML}<div class="caption">
        <span class="chip">${a.querySelector('.chip').innerHTML}</span><h4>${a.querySelector('strong').innerHTML}</h4></div></div>
      <p>${a.querySelector('.summary').innerHTML}</p>
      <a href="${a.getAttribute('href')}" target="_blank" rel="noopener noreferrer">Read article →</a>
    </div>`).join('');
  const slides = $$('.slide');
  let index = 0, timer, touchX = 0;

  const go = dir => {
    const from = slides[index];
    index = (index + dir + slides.length) % slides.length;
    const to = slides[index];
    slides.forEach(s => {
      s.getAnimations().forEach(a => a.cancel());
      s.classList.toggle('current', s === to);
    });
    if (reduced()) return;
    const timing = { duration: 700, easing: 'cubic-bezier(.65, 0, .35, 1)' };
    to.animate([{ transform: `translateX(${dir * 108}%)` }, { transform: 'none' }], timing);
    from.animate([{ transform: 'none', visibility: 'visible' }, { transform: `translateX(${dir * -108}%)`, visibility: 'visible' }], timing);
  };
  const play = () => {
    clearInterval(timer);
    timer = setInterval(() => go(1), DELAY);
  };
  const manual = dir => { go(dir); play(); };

  $('#prevNews').addEventListener('click', () => manual(-1));
  $('#nextNews').addEventListener('click', () => manual(1));
  preview.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  preview.addEventListener('touchend', e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) manual(diff > 0 ? 1 : -1);
  });
  play();
}

/* Kategori, panah, dan tag Projects */
function initProjects() {
  const track = $('#track'), cats = $$('#cats button'), cards = $$('.project');
  const arrows = () => {
    $('.arrows').hidden = track.scrollWidth <= track.clientWidth + 5;
    $('#prev').disabled = track.scrollLeft < 5;
    $('#next').disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 5;
  };
  cats.forEach(button => button.addEventListener('click', () => {
    cats.forEach(b => b.setAttribute('aria-pressed', b === button));
    cards.forEach(card => {
      card.hidden = card.dataset.category !== button.dataset.category;
      if (!card.hidden) appear(card);
    });
    track.scrollLeft = 0;
    arrows();
  }));
  $('#prev').addEventListener('click', () => track.scrollBy({ left: -track.clientWidth }));
  $('#next').addEventListener('click', () => track.scrollBy({ left: track.clientWidth }));
  track.addEventListener('click', e => {
    const pill = e.target.closest('.pills button');
    if (pill) [...pill.parentNode.children].forEach(b => b.setAttribute('aria-pressed', b === pill));
  });
  track.addEventListener('scroll', arrows, { passive: true });
  addEventListener('resize', arrows);
  arrows();
}

/* Progres baca dan tombol ke atas */
function initScroll() {
  const toTop = $('#toTop');
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const ratio = max > 0 ? scrollY / max : 0;
    $('#progress').style.transform = `scaleX(${ratio})`;
    toTop.style.setProperty('--p', `${ratio * 100}%`);
    toTop.classList.toggle('show', scrollY > 600);
  };
  toTop.addEventListener('click', () => scrollTo({ top: 0 }));
  addEventListener('scroll', update, { passive: true });
  update();
}

/* Animasi muncul dan angka statistik */
function initReveal() {
  if (reduced() || !('IntersectionObserver' in window)) return;
  const countUp = el => {
    const { value, suffix = '' } = el.dataset;
    const decimals = (value.split('.')[1] || '').length;
    let start;
    requestAnimationFrame(function frame(time) {
      start ??= time;
      const t = Math.min((time - start) / 1200, 1);
      el.textContent = (value * (1 - (1 - t) ** 3)).toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    });
  };
  const observer = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    observer.unobserve(target);
    if (target.matches('.stats')) return target.querySelectorAll('.stat-num').forEach(countUp);
    target.style.opacity = '';
    appear(target, 24);
  }), { threshold: 0.1 });
  $$('.section .title, .cert-grid, .blog-grid, .track').forEach(el => {
    el.style.opacity = 0;
    observer.observe(el);
  });
  observer.observe($('.stats'));
}

/* Efek kursor: sorot, magnetik, dan tilt */
function initPointer() {
  if (reduced() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const follow = (selector, move, reset) => $$(selector).forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      move(el, (e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, e.clientX - r.left, e.clientY - r.top);
    });
    el.addEventListener('pointerleave', () => reset(el));
  });
  const glow = (el, px, py) => {
    el.style.setProperty('--mx', `${px}px`);
    el.style.setProperty('--my', `${py}px`);
  };
  follow('.btn', (el, x, y) => { el.style.translate = `${x * 8}px ${y * 6}px`; }, el => { el.style.translate = ''; });
  follow('.card', (el, x, y, px, py) => glow(el, px, py), el => glow(el, -999, -999));
  follow('.project', (el, x, y, px, py) => {
    glow(el, px, py);
    el.style.transform = `perspective(900px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg)`;
  }, el => { el.style.transform = ''; glow(el, -999, -999); });
}

/* Salin email dan info link kosong */
function initUtilities() {
  const copy = $('.copy-mail'), toast = $('#toast');
  let timer;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.mail);
      copy.textContent = 'Email copied ✓';
    } catch {
      copy.textContent = copy.dataset.mail;
    }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2200);
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('a[href="#"]')) return;
    e.preventDefault();
    toast.textContent = 'Link ini belum diisi.';
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2200);
  });
}

/* Seluruh area kartu membuka link */
function initCardLinks() {
  const open = (area, getLink) => area.addEventListener('click', e => {
    if (e.target.closest('a, button') || String(getSelection())) return;
    getLink()?.click();
  });
  open($('#preview'), () => $('#preview .slide.current > a'));
  $$('.project').forEach(card => open(card, () => card.querySelector('.more')));
}

/* Jalankan semua modul */
[initImages, initNav, initTabs, initCerts, initNews, initProjects, initCardLinks, initScroll, initReveal, initPointer, initUtilities]
  .forEach(init => init());
