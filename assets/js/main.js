// ===== Pengaturan: ganti nomor WhatsApp di sini (format 62…, tanpa + dan spasi) =====
// Catatan: ganti juga link wa.me di index.html (dipakai jika JavaScript mati).
const WA_NUMBER = '628113371815';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;

const waLink = text => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;

/* ---------- Bahasa ID / EN ---------- */
function setLang(lang) {
  root.lang = lang;
  $$('[data-set-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.setLang === lang));
  const hello = lang === 'en'
    ? 'Hello Ocso Creative, I would like to discuss a project.'
    : 'Halo Ocso Creative, saya ingin berdiskusi tentang proyek.';
  $$('[data-wa]').forEach(a => (a.href = waLink(hello)));
  try { localStorage.setItem('lang', lang); } catch (e) { /* penyimpanan diblokir */ }
}
$$('[data-set-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang)));
let saved;
try { saved = localStorage.getItem('lang'); } catch (e) { /* abaikan */ }
const fromUrl = new URLSearchParams(location.search).get('lang');
setLang([fromUrl, saved].find(l => l === 'id' || l === 'en') || 'id');

/* ---------- Navigasi & menu handphone ---------- */
const nav = $('#nav');
const burger = $('#burger');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
$$('#menu a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
document.addEventListener('keydown', e => e.key === 'Escape' && toggleMenu(false));
document.addEventListener('click', e => !nav.contains(e.target) && toggleMenu(false));
matchMedia('(min-width: 961px)').addEventListener('change', () => toggleMenu(false));

// tombol WA mengambang: sembunyi di layar pertama dan saat formulir terlihat
const fab = $('.fab');
let formVisible = false;
const updateFab = () => fab.classList.toggle('hide', formVisible || scrollY < 500);

const onScroll = () => { nav.classList.toggle('solid', scrollY > 24); updateFab(); };
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Tab layanan ---------- */
const tabs = $$('[role="tab"]');
function selectTab(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).hidden = !on;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});
selectTab(tabs[0]);

/* ---------- "Tanya layanan ini" mengisi formulir ---------- */
$$('[data-service]').forEach(a => a.addEventListener('click', () => ($('#service').value = a.dataset.service)));

/* ---------- Formulir -> WhatsApp ---------- */
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(e.target);
  const en = root.lang === 'en';
  const lines = [
    en ? 'Hello Ocso Creative, I would like to discuss a project.' : 'Halo Ocso Creative, saya ingin berdiskusi tentang proyek.',
    '',
    `${en ? 'Name' : 'Nama'}: ${d.get('name')}`,
    d.get('company') ? `${en ? 'Company' : 'Perusahaan'}: ${d.get('company')}` : null,
    `${en ? 'Service' : 'Layanan'}: ${d.get('service')}`,
    '',
    d.get('message'),
  ].filter(l => l !== null);
  const url = waLink(lines.join('\n'));
  if (!window.open(url, '_blank')) location.href = url;
});

/* ---------- Perbesar screenshot portofolio ---------- */
const zoom = $('#zoom');
$$('[data-zoom]').forEach(btn => btn.addEventListener('click', () => {
  const img = $('img', btn);
  $('img', zoom).src = img.src;
  $('img', zoom).alt = img.alt;
  zoom.showModal();
}));
zoom.addEventListener('click', e => e.target === zoom && zoom.close());

/* ---------- Logo tech stack berjalan tanpa putus ---------- */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $$('.track').forEach(track => {
    [...track.children].forEach(li => {
      const copy = li.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.append(copy);
    });
  });
}

/* ---------- Animasi muncul & tombol WA ---------- */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: 0.08 });
  $$('.reveal').forEach(el => io.observe(el));

  new IntersectionObserver(([en]) => { formVisible = en.isIntersecting; updateFab(); }, { threshold: 0.2 })
    .observe($('#form'));
} else {
  $$('.reveal').forEach(el => el.classList.add('in'));
}

$('#year').textContent = new Date().getFullYear();
