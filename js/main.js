/**
 * ProPlomb — main.js
 * Vanilla JS · Aucune dépendance externe
 *
 * Fonctionnalités :
 *  1. Menu hamburger mobile (toggle + fermeture au clic extérieur)
 *  2. Header sticky (classe .scrolled au scroll)
 *  3. Smooth scroll sur ancres
 *  4. Animations au scroll (IntersectionObserver + stagger)
 *  5. Compteurs animés (réassurance & badge flottant)
 *  6. Formulaire de contact avec validation côté client
 *  7. Bouton scroll-to-top
 *  8. Année courante dans le footer
 */

'use strict';

/* ============================================================
   0. UTILITAIRES
   ============================================================ */

/**
 * Détecte si l'utilisateur est sur mobile (performance)
 */
const isMobile = () =>
  window.innerWidth <= 768 ||
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

/**
 * Détecte si l'utilisateur préfère moins d'animations
 */
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
   1. MENU HAMBURGER MOBILE
   ============================================================ */
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('nav-menu');
  const header    = document.getElementById('header');

  if (!hamburger || !navMenu) return;

  /**
   * Ouvre / ferme le menu
   */
  function toggleMenu(forceClose = false) {
    const isOpen = navMenu.classList.contains('is-open') && !forceClose;

    if (isOpen || forceClose) {
      // Fermer
      navMenu.classList.remove('is-open');
      hamburger.classList.remove('is-active');
      hamburger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    } else {
      // Ouvrir
      navMenu.classList.add('is-open');
      hamburger.classList.add('is-active');
      hamburger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('nav-open');
    }
  }

  // Toggle au clic hamburger
  hamburger.addEventListener('click', () => toggleMenu());

  // Fermer au clic sur un lien nav
  navMenu.querySelectorAll('.nav__link, .nav__cta').forEach(link => {
    link.addEventListener('click', () => toggleMenu(true));
  });

  // Fermer au clic en dehors du menu (overlay)
  document.addEventListener('click', (e) => {
    if (
      navMenu.classList.contains('is-open') &&
      !navMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      toggleMenu(true);
    }
  });

  // Fermer avec Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
      toggleMenu(true);
      hamburger.focus();
    }
  });
}

/* ============================================================
   2. HEADER STICKY
   ============================================================ */
function initStickyHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  let ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 60) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Vérifier l'état initial
}

/* ============================================================
   3. SMOOTH SCROLL
   ============================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const headerH = document.getElementById('header')?.offsetHeight || 70;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerH - 8;

      window.scrollTo({
        top: targetTop,
        behavior: prefersReducedMotion() ? 'instant' : 'smooth',
      });
    });
  });
}

/* ============================================================
   4. ANIMATIONS AU SCROLL (IntersectionObserver)
   ============================================================ */
function initScrollAnimations() {
  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    // Fallback : tout afficher immédiatement
    document.querySelectorAll('[data-animate="fade"]').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.intersectionRatio > 0.1) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -8% 0px',
    }
  );

  // Observer tous les éléments animables
  document.querySelectorAll('[data-animate="fade"]').forEach((el, index) => {
    // Stagger automatique pour les éléments frères dans le même parent
    const parent = el.parentElement;
    const siblings = parent
      ? Array.from(parent.children).filter(c => c.hasAttribute('data-animate'))
      : [];

    const siblingIndex = siblings.indexOf(el);
    if (siblingIndex > -1 && !isMobile()) {
      const delay = Math.min(siblingIndex * 0.1, 0.5);
      el.style.setProperty('--fade-delay', `${delay.toFixed(2)}s`);
    }

    observer.observe(el);
  });
}

/* ============================================================
   5. COMPTEURS ANIMÉS
   ============================================================ */
function initCounters() {
  if (prefersReducedMotion()) return;

  const counterEls = document.querySelectorAll('[data-counter]');
  if (!counterEls.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counterEls.forEach(el => observer.observe(el));
}

/**
 * Anime le compteur d'un élément
 * @param {HTMLElement} el
 */
function animateCounter(el) {
  const target      = parseInt(el.getAttribute('data-counter'), 10);
  const prefix      = el.getAttribute('data-prefix') || '';
  const suffix      = el.getAttribute('data-suffix') || '';
  const displayVal  = el.getAttribute('data-display'); // valeur d'affichage override (ex: "4.9")
  const duration    = 1200; // ms
  const startTime   = performance.now();

  function update(currentTime) {
    const elapsed  = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Easing out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);

    if (displayVal && progress >= 1) {
      el.textContent = `${prefix}${displayVal}${suffix}`;
    } else {
      el.textContent = `${prefix}${current}${suffix}`;
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

/* ============================================================
   6. FORMULAIRE DE CONTACT — VALIDATION
   ============================================================ */
function initContactForm() {
  const form    = document.getElementById('contact-form');
  const success = document.getElementById('form-success');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const isValid = validateForm(form);
    if (!isValid) return;

    // Simuler l'envoi (pas de backend)
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours...';

    // Simuler un délai réseau
    setTimeout(() => {
      // Cacher le formulaire
      Array.from(form.elements).forEach(el => {
        if (el.type !== 'submit' && el.tagName !== 'BUTTON') {
          el.closest('.form-group')?.style && (el.closest('.form-group').style.display = 'none');
        }
      });

      submitBtn.closest('.form-group').style.display = 'none';

      // Afficher le message de succès
      if (success) {
        success.setAttribute('aria-hidden', 'false');
        success.style.display = 'flex';
        success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, 900);
  });

  // Validation en temps réel au blur
  form.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) {
        validateField(field);
      }
    });
  });
}

/**
 * Valide tous les champs requis du formulaire
 * @param {HTMLFormElement} form
 * @returns {boolean}
 */
function validateForm(form) {
  let isValid = true;

  form.querySelectorAll('[required]:not([type="radio"])').forEach(field => {
    if (!validateField(field)) {
      isValid = false;
    }
  });

  // Valider l'email si renseigné (optionnel)
  const emailField = form.querySelector('#email');
  if (emailField && emailField.value.trim()) {
    if (!validateField(emailField)) isValid = false;
  }

  return isValid;
}

/**
 * Valide un champ individuel
 * @param {HTMLElement} field
 * @returns {boolean}
 */
function validateField(field) {
  const errorEl = document.getElementById(`${field.id}-error`);
  let message = '';

  clearError(field, errorEl);

  const value = field.value.trim();
  const isCheckbox = field.type === 'checkbox';

  if (field.required && (isCheckbox ? !field.checked : !value)) {
    message = isCheckbox ? 'Vous devez accepter l\'utilisation de vos données pour être recontacté.' : 'Ce champ est requis.';
  } else if (field.type === 'tel' && value && !isValidPhone(value)) {
    message = 'Numéro invalide (ex: 0696 00 00 00 ou +596 696 00 00 00).';
  } else if (field.type === 'email' && value && !isValidEmail(value)) {
    message = 'Adresse email invalide.';
  }

  if (message) {
    setError(field, errorEl, message);
    return false;
  }

  return true;
}

/**
 * Définit l'état d'erreur d'un champ
 */
function setError(field, errorEl, message) {
  field.classList.add('error');
  field.setAttribute('aria-invalid', 'true');
  if (errorEl) {
    errorEl.textContent = message;
  }
}

/**
 * Efface l'état d'erreur d'un champ
 */
function clearError(field, errorEl) {
  field.classList.remove('error');
  field.removeAttribute('aria-invalid');
  if (errorEl) {
    errorEl.textContent = '';
  }
}

/**
 * Valide un numéro de téléphone français
 */
function isValidPhone(value) {
  const cleaned = value.replace(/[\s\-\.]/g, '');
  // Martinique : +596 696 xx xx xx ou 0696 xx xx xx
  const c = value.replace(/[\s\-\.\+]/g, '');
  return /^596696\d{6}$/.test(c) || /^0596696\d{6}$/.test(c) || /^0696\d{6}$/.test(c);
}

/**
 * Valide une adresse email
 */
function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/* ============================================================
   7. BOUTON SCROLL TO TOP
   ============================================================ */
function initScrollTop() {
  const btn = document.getElementById('scroll-top');
  if (!btn) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        if (window.scrollY > 400) {
          btn.classList.add('is-visible');
        } else {
          btn.classList.remove('is-visible');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  });
}

/* ============================================================
   8. ANNÉE COURANTE DANS LE FOOTER
   ============================================================ */
function initYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

/* ============================================================
   9. MODALE — FORMULAIRE D'URGENCE
   ============================================================ */
function initUrgencyModal() {
  const overlay   = document.getElementById('urgency-modal');
  const sosBtn    = document.getElementById('open-urgency-modal');
  const closeBtn  = document.getElementById('modal-close');
  const form      = document.getElementById('urgency-form');
  const successEl = document.getElementById('urgency-success');
  const refEl     = document.getElementById('urgency-ref');

  if (!overlay || !sosBtn) return;

  /** Ouvre la modale */
  function openModal() {
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    document.body.classList.add('nav-open'); // empêche le scroll body
    // Focus sur le premier champ
    setTimeout(() => {
      const firstInput = overlay.querySelector('input, select, textarea');
      firstInput?.focus();
    }, 350);
  }

  /** Ferme la modale */
  function closeModal() {
    overlay.classList.remove('is-open');
    document.body.classList.remove('nav-open');
    setTimeout(() => {
      overlay.setAttribute('aria-hidden', 'true');
    }, 300);
    sosBtn.focus();
  }

  // Ouvrir via bouton SOS
  sosBtn.addEventListener('click', openModal);

  // Fermer via bouton ×
  closeBtn?.addEventListener('click', closeModal);

  // Fermer via clic sur l'overlay (hors modale)
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // Fermer via Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Trap focus à l'intérieur de la modale
  overlay.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusable = Array.from(
      overlay.querySelectorAll(
        'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])'
      )
    ).filter(el => !el.disabled && el.offsetParent !== null);

    if (!focusable.length) return;
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
    }
  });

  // Soumission du formulaire d'urgence
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateUrgencyForm(form)) return;

      // Simuler l'envoi
      const submitBtn = document.getElementById('urg-submit');
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" style="animation:spin 0.8s linear infinite">
          <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
          <path d="M12 2a10 10 0 0 1 10 10" stroke="white" stroke-width="2" stroke-linecap="round"/>
        </svg>
        Envoi en cours...
      `;

      setTimeout(() => {
        // Générer un numéro de référence fictif
        const ref = 'URG-' + Date.now().toString(36).toUpperCase().slice(-6);
        if (refEl) refEl.textContent = ref;

        // Masquer les champs
        form.querySelectorAll('.form-group').forEach(g => g.style.display = 'none');
        submitBtn.closest('.form-group') && (submitBtn.style.display = 'none');
        submitBtn.style.display = 'none';
        form.querySelector('.urgency-form__disclaimer').style.display = 'none';

        // Afficher succès
        if (successEl) {
          successEl.setAttribute('aria-hidden', 'false');
          successEl.style.display = 'flex';
          successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 1200);
    });

    // Validation live sur les champs du formulaire urgence
    form.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(field => {
      field.addEventListener('blur', () => validateUrgencyField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('error')) validateUrgencyField(field);
      });
    });
  }
}

/**
 * Valide le formulaire d'urgence
 */
function validateUrgencyForm(form) {
  let ok = true;

  // Champs texte/select/textarea requis
  form.querySelectorAll('[required]:not([type="radio"])').forEach(field => {
    if (!validateUrgencyField(field)) ok = false;
  });

  // Radio niveau d'urgence
  const radios = form.querySelectorAll('input[name="urg-niveau"]');
  const checked = Array.from(radios).some(r => r.checked);
  const niveauError = document.getElementById('urg-niveau-error');
  if (!checked) {
    if (niveauError) niveauError.textContent = 'Veuillez sélectionner un niveau d\'urgence.';
    ok = false;
  } else {
    if (niveauError) niveauError.textContent = '';
  }

  return ok;
}

/**
 * Valide un champ du formulaire d'urgence
 */
function validateUrgencyField(field) {
  const errorId = field.getAttribute('aria-describedby');
  const errorEl = errorId ? document.getElementById(errorId) : null;
  let message = '';

  clearError(field, errorEl);

  const value = field.value.trim();
  const isCheckbox = field.type === 'checkbox';

  if (field.required && (isCheckbox ? !field.checked : !value)) {
    message = isCheckbox ? 'Vous devez accepter l\'utilisation de vos données.' : 'Ce champ est requis.';
  } else if (field.type === 'tel' && value && !isValidPhone(value)) {
    message = 'Numéro invalide (ex: 0696 00 00 00).';
  }

  if (message) {
    setError(field, errorEl, message);
    return false;
  }
  return true;
}

/* ============================================================
   INIT GLOBALE
   ============================================================ */
function init() {
  initYear();
  initStickyHeader();
  initHamburger();
  initSmoothScroll();
  initScrollAnimations();
  initCounters();
  initContactForm();
  initScrollTop();
  initUrgencyModal();
}

// Lancer après le chargement du DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init(); // DOM déjà disponible
}
