'use strict';

/* ---- EDIT THESE VALUES ONLY — used everywhere on the site ---- */
const PHONE_DISPLAY = '+91 96523 58480';   // shown to visitors — REPLACE with real number
const PHONE_DIGITS  = '919652358480';      // digits only, country code first, no + or spaces
const ADDRESS = 'S K Sewing Machines Services & Sales, 29-619, Street No 3, Vinayak Nagar, Neredmet, Hyderabad, Telangana 500056';
/* --------------------------------------------------------------- */

const WA_BASE = 'https://wa.me/' + PHONE_DIGITS + '?text=';

/* Strip control characters, collapse whitespace, cap length */
const clean = (v, max) =>
  String(v || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

const openWhatsApp = (msg) => {
  const w = window.open(WA_BASE + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  if (w) w.opener = null;
};

document.addEventListener('DOMContentLoaded', () => {
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* Footer year */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* Phone, WhatsApp and directions links (single source of truth) */
  $$('[data-phone-display]').forEach(el => { el.textContent = PHONE_DISPLAY; });
  $$('a[data-tel]').forEach(el => { el.href = 'tel:+' + PHONE_DIGITS; });
  $$('a[data-whatsapp]').forEach(el => {
    el.href = WA_BASE + encodeURIComponent(el.getAttribute('data-whatsapp') || '');
  });
  $$('a[data-directions]').forEach(el => {
    el.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(ADDRESS);
  });

  /* Sticky nav shadow */
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  const toggle = $('.nav-toggle');
  const menu = $('.mobile-menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* Active nav link on scroll */
  const sections = $$('main section[id]');
  const links = $$('.nav-links a, .mobile-menu > a');
  const highlight = () => {
    let id = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 140) id = s.id; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
  };
  window.addEventListener('scroll', highlight, { passive: true });
  highlight();

  /* Scroll reveal */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  /* FAQ accordion */
  $$('.faq-item').forEach(item => {
    const q = $('.faq-q', item), a = $('.faq-a', item);
    q.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach(o => {
        if (o !== item) {
          o.classList.remove('open');
          $('.faq-a', o).style.maxHeight = null;
          $('.faq-q', o).setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', !wasOpen);
      q.setAttribute('aria-expanded', String(!wasOpen));
      a.style.maxHeight = wasOpen ? null : a.scrollHeight + 'px';
    });
  });

  /* Product filter */
  const filterBtns = $$('.filter-btn');
  const cards = $$('.product-card');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.filter;
    cards.forEach(c => { c.style.display = (cat === 'all' || c.dataset.category === cat) ? '' : 'none'; });
  }));

  /* Product enquiry */
  $$('.enquire-btn').forEach(btn => btn.addEventListener('click', () => {
    const product = clean(btn.dataset.product, 80) || 'your products';
    openWhatsApp("Hi, I'm interested in " + product + '. Could you share more details and pricing?');
  }));
  
  /* Contact form -> WhatsApp (validated, sanitised, fully URL-encoded) */
  const form = $('#contact-form');
  const err = $('#form-error');
  const showErr = (m) => { err.textContent = m; err.hidden = !m; };
  const SERVICES = $$('#cf-service option').map(o => o.value);   // FIX: validate against option value, not text

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name    = clean($('#cf-name').value, 60);
    const phone   = $('#cf-phone').value.replace(/[^\d+]/g, '').slice(0, 15);
    const service = $('#cf-service').value;
    const message = clean($('#cf-message').value, 300);

    if (name.length < 2) return showErr('Please enter your name.');
    if (!/^(\+91)?[6-9]\d{9}$/.test(phone)) return showErr('Please enter a valid 10-digit Indian mobile number.'); // FIX: + required with 91
    if (!SERVICES.includes(service)) return showErr('Please choose a valid service.');
    showErr('');

    const phone10 = phone.replace(/^\+?91/, '');   // FIX: always send the 10-digit number, with or without +91

    openWhatsApp(
      'Hello S K Sewing Machines, I\'d like to get in touch.\n' +
      'Name: ' + name + '\n' +
      'Phone: ' + phone10 + '\n' +
      'Service needed: ' + service + '\n' +
      'Message: ' + (message || '-')
    );
    form.reset();
  });
});
