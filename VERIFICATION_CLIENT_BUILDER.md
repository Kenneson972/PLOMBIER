# Vérification Client Builder — Site PLOMBIER

Rapport de vérification complète du site avant publication (GitHub / Vercel), selon les règles **Client Builder Karibloom** (`client-builder-rules`).

---

## 1. SEO (kb-seo)

| Critère | Statut | Détail |
|--------|--------|--------|
| Title unique | ✅ | Présent et descriptif |
| Meta description (≤155 car.) | ✅ | Présente |
| Schema.org JSON-LD | ✅ | LocalBusiness ajouté dans `<head>` |
| Open Graph (og:title, og:description, og:image, og:url) | ✅ | Ajoutés |
| Canonical URL | ✅ | Ajouté (à remplacer par l’URL réelle) |
| Sitemap XML | ✅ | `sitemap.xml` créé |
| robots.txt | ✅ | `robots.txt` créé |
| **À faire par vous** | ⚠️ | Remplacer `https://votre-domaine.fr` partout (canonical, OG, Schema, sitemap, robots) par votre URL réelle. Créer une image OG 1200×630 px si possible. |

---

## 2. Performance & Core Web Vitals (karibloom-client-builder + kb-performance)

| Critère | Statut | Détail |
|--------|--------|--------|
| Script JS en `defer` | ✅ | `main.js` chargé en `defer` |
| Preconnect Google Fonts | ✅ | Présent |
| Polices non bloquantes | ✅ | Chargement via `media="print"` + `onload="this.media='all'"` |
| Polices ≤ 2 familles, poids limités | ✅ | Inter (400,600,700) + Poppins (600,700,800) |
| Image LCP (hero) | ✅ | `loading="eager"`, `decoding="async"`, `fetchpriority="high"`, `width`/`height` |
| Preload image LCP | ✅ | `<link rel="preload" as="image">` sur le hero |
| Images below the fold | ✅ | `loading="lazy"`, `decoding="async"`, dimensions |
| Animations scroll | ✅ | IntersectionObserver + `data-animate="fade"` |
| prefers-reduced-motion | ✅ | Animations désactivées en CSS et JS si réduites |
| **Image hero** | ⚠️ | `hero.png` ~27 Mo : à compresser et/ou convertir en WebP pour LCP &lt; 2,5 s. |

---

## 3. Mobile & Responsive (kb-mobile-responsive)

| Critère | Statut | Détail |
|--------|--------|--------|
| Viewport | ✅ | `width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes` |
| overflow-x: hidden | ✅ | Sur `html` et `body` |
| text-size-adjust: 100% | ✅ | Présent |
| Cibles tactiles ≥ 44×44 px | ✅ | Boutons `min-height: 48px`, hamburger 44×44 |
| type="tel" / type="email" / autocomplete | ✅ | Formulaires conformes |
| backdrop-filter sur mobile | ✅ | Désactivé en `@media (max-width: 768px)` |
| background-attachment | ✅ | Pas de `fixed` sur body ; hero en `<img>` |
| Safe area (iPhone) | ✅ | `env(safe-area-inset-*)` sur header et footer |
| Focus visible | ✅ | `:focus-visible` avec outline |

---

## 4. Formulaires (kb-forms)

| Critère | Statut | Détail |
|--------|--------|--------|
| Validation côté client | ✅ | Nom, tél, email, message, select |
| Case RGPD obligatoire | ✅ | Ajoutée sur formulaire contact et formulaire urgence |
| CSRF / Backend | ⚠️ | Site statique : pas d’API. Dès qu’un backend (PHP/Node) sera en place, ajouter CSRF et envoi des leads. |

---

## 5. Déploiement (kb-deployment)

| Critère | Statut | Détail |
|--------|--------|--------|
| Build / fichiers statiques | ✅ | HTML + CSS + JS + assets : prêts pour déploiement statique |
| Headers sécurité (Vercel) | ✅ | `vercel.json` avec X-Content-Type-Options, X-Frame-Options, Referrer-Policy |
| SPA / .htaccess | ➖ | Site une page avec ancres ; pas de SPA. Pour hébergement Apache (ex. o2switch), un `.htaccess` peut être ajouté pour redirections HTTPS et cache. |

---

## 6. Sécurité (kb-security)

| Critère | Statut | Détail |
|--------|--------|--------|
| Headers basiques | ✅ | Via `vercel.json` (nosniff, frame-options, referrer) |
| Pas de données sensibles en dur | ✅ | Téléphone / email à personnaliser côté client |
| Backend / .env | ➖ | Aucun backend pour l’instant ; à sécuriser dès mise en place d’une API. |

---

## 7. Contenu à personnaliser avant mise en ligne

- **Nom d’entreprise** : remplacer « Votre Entreprise », « Votre Logo », « [Nom de votre entreprise] ».
- **Coordonnées** : `06 00 00 00 00`, `+33600000000`, `contact@proplomb.fr`, adresse, lien WhatsApp.
- **Domaine** : `https://votre-domaine.fr` dans canonical, OG, Schema, sitemap, robots.
- **Mentions légales** : créer une page (ou un fichier) et lier le lien « Mentions légales » du footer et des cases RGPD.
- **Image hero** : optimiser (taille, WebP) pour de meilleurs Core Web Vitals.

---

## 8. Checklist rapide avant push GitHub / Vercel

- [ ] Remplacer toutes les occurrences de `votre-domaine.fr` par l’URL réelle.
- [ ] Remplacer les placeholders (nom entreprise, téléphone, email, adresse).
- [ ] Vérifier le lien « Mentions légales » (page ou fichier existant).
- [ ] Optimiser `assets/images/hero.png` (poids, format WebP si possible).
- [ ] Tester formulaires (validation, case RGPD, message de succès).
- [ ] Tester sur mobile (menu, scroll, CTA).
- [ ] Après déploiement : PageSpeed Insights (mobile + desktop) et, si besoin, securityheaders.com.

---

*Rapport généré selon les règles Client Builder Karibloom. Site prêt pour publication après personnalisation des contenus et optimisation de l’image hero.*
