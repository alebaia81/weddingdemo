// =============================================
//  Wedding Landing Page — main.js
// =============================================

// --- Navbar scroll effect ---
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// --- Inject reveal classes dynamically to major elements ---
document.querySelectorAll(
  '.section-tag, .section-title, .storia-text, .storia-timeline, ' +
  '.programma-card, .programma-nota, .rsvp-subtitle, .rsvp-form'
).forEach((el, i) => {
  el.classList.add('reveal');
  const delay = Math.min(i * 0.08, 0.4);
  el.style.transitionDelay = delay + 's';
});

// --- Scroll reveal (fire as soon as any part enters viewport) ---
const reveals = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
reveals.forEach(el => revealObserver.observe(el));

// --- RSVP Form handling ---
// ⬇️  Sostituisci con il tuo endpoint Formspree (es. https://formspree.io/f/xyzabcde)
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mjgeqnqa';

const form = document.getElementById('rsvpForm');
const btn = document.getElementById('rsvpBtn');
const success = document.getElementById('formSuccess');
const successName = document.getElementById('successName');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Validazione campi obbligatori
  if (!form.checkValidity()) {
    form.querySelectorAll(':invalid').forEach(el => {
      el.style.borderColor = '#e05555';
    });
    return;
  }

  const nome = document.getElementById('nome').value.trim();

  // Stato caricamento
  btn.querySelector('.btn-text').hidden = true;
  btn.querySelector('.btn-loader').hidden = false;
  btn.disabled = true;

  try {
    const data = new FormData(form);
    const response = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      // ✅ Successo
      successName.textContent = nome.split(' ')[0];
      form.querySelectorAll('input, select, textarea').forEach(el => el.disabled = true);
      btn.hidden = true;
      success.hidden = false;
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      // ❌ Errore dal server
      const json = await response.json();
      const msg = json?.errors?.map(err => err.message).join(', ') || 'Errore durante l\'invio.';
      showFormError(msg);
    }
  } catch (err) {
    // ❌ Errore di rete
    showFormError('Connessione non riuscita. Riprova più tardi.');
  } finally {
    btn.querySelector('.btn-loader').hidden = true;
    btn.querySelector('.btn-text').hidden = false;
    btn.disabled = false;
  }
});

function showFormError(message) {
  let errEl = document.getElementById('formError');
  if (!errEl) {
    errEl = document.createElement('p');
    errEl.id = 'formError';
    errEl.style.cssText = 'color:#ffaaaa;font-size:.9rem;margin-top:1rem;text-align:center;';
    btn.parentElement.appendChild(errEl);
  }
  errEl.textContent = '⚠️ ' + message;
}

// Reset field border color on input
form.querySelectorAll('input, select, textarea').forEach(el => {
  el.addEventListener('input', () => el.style.borderColor = '');
});

// --- Smooth scroll for leaf parallax ---
window.addEventListener('scroll', () => {
  const leaves = document.querySelectorAll('.hero-leaves .leaf');
  const sy = window.scrollY * 0.3;
  leaves.forEach((l, i) => {
    l.style.transform = `translateY(${sy * (0.5 + i * 0.1)}px) rotate(${sy * 0.6}deg)`;
  });
}, { passive: true });

// =============================================
//  GALLERY & LIGHTBOX
// =============================================

const galleryItems = document.querySelectorAll('.gallery-item:not(.gallery-placeholder)');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const btnClose = document.getElementById('lightboxClose');
const btnPrev = document.getElementById('lightboxPrev');
const btnNext = document.getElementById('lightboxNext');

let currentImgIndex = 0;

function openLightbox(index) {
  currentImgIndex = index;
  updateLightboxContent();
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden'; // block scroll
}

function chiudiLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = '';
}

function updateLightboxContent() {
  const item = galleryItems[currentImgIndex];
  const img = item.querySelector('img');
  const caption = item.querySelector('.gallery-caption').textContent;

  // Reset animation
  lightboxImg.style.animation = 'none';
  void lightboxImg.offsetWidth; // trigger reflow
  lightboxImg.style.animation = null;

  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightboxCaption.textContent = caption;
}

function nextImg(e) {
  if (e) e.stopPropagation();
  currentImgIndex = (currentImgIndex + 1) % galleryItems.length;
  updateLightboxContent();
}

function prevImg(e) {
  if (e) e.stopPropagation();
  currentImgIndex = (currentImgIndex - 1 + galleryItems.length) % galleryItems.length;
  updateLightboxContent();
}

// Event Listeners
galleryItems.forEach((item, index) => {
  // Update data-index dynamically based on valid items
  item.dataset.lightboxIndex = index;
  item.addEventListener('click', () => openLightbox(index));
});

btnClose.addEventListener('click', chiudiLightbox);
btnNext.addEventListener('click', nextImg);
btnPrev.addEventListener('click', prevImg);

// Close on background click
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox || e.target.classList.contains('lightbox-img-wrap')) {
    chiudiLightbox();
  }
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') chiudiLightbox();
  if (e.key === 'ArrowRight') nextImg();
  if (e.key === 'ArrowLeft') prevImg();
});

// Aggiungi reveal trigger per gli elementi della gallery
document.querySelectorAll('.gallery-item, .album-card').forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = (i * 0.1) + 's';
  revealObserver.observe(el);
});
