// Generates every HTML page of the site from src/content.mjs. Run via `npm run pages` (also runs before dev/build).
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { site, nav, values, courts, stats, appointments, institutions, roles, practices, principles, process, faqs, bio, disclaimer, credit } from '../src/content.mjs';
import { TEMPLE } from '../src/marks.js';
import { loadInstagram } from './instagram.mjs';

const root = resolve(import.meta.dirname, '..');
// Public address of the site (site.url in src/content.mjs). Change it there when a custom domain is connected.
const SITE_URL = site.url.replace(/\/$/, '');
// Instagram posts for the Blogs page, from BLOG/instagram-embeds.txt, in file order.
const instaPosts = loadInstagram(resolve(root, 'BLOG/instagram-embeds.txt'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------------- Fragments ---------------- */
const mark = (cls = '') => `<svg class="mark ${cls}" viewBox="-1 -1 54 50" aria-hidden="true"><path class="mark-path" d="${TEMPLE}"/></svg>`;
const arrow = `<svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
const arrowUp = `<svg class="ico-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>`;
const icons = {
  integrity: '<svg viewBox="0 0 48 48"><path d="M24 4l17 6v12c0 11-7 18-17 22C14 40 7 33 7 22V10z"/><path d="M16 24l6 6 11-12"/></svg>',
  judgment: '<svg viewBox="0 0 48 48"><path d="M24 6v34M10 12h28M14 12l-7 14h14zM34 12l-7 14h14zM16 42h16"/><path d="M7 26a7 4 0 0 0 14 0M27 26a7 4 0 0 0 14 0"/></svg>',
  diligence: '<svg viewBox="0 0 48 48"><path d="M12 4h18l8 8v32H12z"/><path d="M30 4v8h8M18 22h14M18 29h14M18 36h9"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/></svg>',
  chat: '<svg viewBox="0 0 24 24"><path d="M4 20l1.5-4A8 8 0 1 1 9 19.3z"/><path d="M9 10h6M9 13h4"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  instagram: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/></svg>',
};

const img = (name, alt, { cls = '', sizes = '100vw', eager = false } = {}) =>
  `<img class="${cls}" src="/images/${name}-lg.webp" srcset="/images/${name}-sm.webp 800w, /images/${name}-lg.webp 1600w" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

const btn = (href, label, cls = 'btn-solid') =>
  `<a class="btn ${cls} magnetic" href="${href}"><span class="btn-fill"></span><span class="btn-label">${label}</span>${arrow}</a>`;

const eyebrow = (t) => `<p class="eyebrow" data-reveal><span class="eyebrow-rule"></span>${t}</p>`;

const logo = () => `
  <a class="logo" href="/" data-logo aria-label="${esc(site.firm)}, home">
    ${mark()}
    <span class="logo-text"><span class="logo-top">Chambers of</span><span class="logo-name" data-wordmark>${site.name}</span></span>
  </a>`;

const header = (path) => `
<div class="progress" data-progress></div>
<header class="site-header" data-header>
  <div class="header-inner">
    ${logo()}
    <nav class="main-nav" aria-label="Primary">
      <ul>${nav.map((n) => `<li><a href="${n.href}" class="nav-link${path === n.href ? ' is-current' : ''}"><span data-text="${n.label}">${n.label}</span></a></li>`).join('')}</ul>
    </nav>
    <a class="btn btn-outline btn-sm magnetic header-cta" href="/contact/"><span class="btn-fill"></span><span class="btn-label">Let’s talk</span></a>
    <button class="menu-toggle" data-menu-toggle aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span></span><span></span></button>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" data-mobile-menu aria-hidden="true">
  <ul>${nav.map((n, i) => `<li><a href="${n.href}"><small>0${i + 1}</small>${n.label}</a></li>`).join('')}<li><a href="/contact/"><small>0${nav.length + 1}</small>Contact</a></li></ul>
  <div class="mobile-meta"><a href="${site.phoneHref}">${site.phone}</a><a href="mailto:${site.email}">${site.email}</a></div>
</div>`;

const loader = () => `
<div class="loader" data-loader aria-hidden="true">
  <div class="loader-cols">${'<span></span>'.repeat(5)}</div>
  <div class="loader-inner">
    <svg class="loader-mark" viewBox="-14 -18 80 80">
      <path class="loader-arch" d="M-6 58 V14 A32 32 0 0 1 58 14 V58" />
      <g class="loader-parts">${TEMPLE.split(/(?=M)/).map((d, i) => `<path class="lp lp-${i}" d="${d.trim()}"/>`).join('')}</g>
      <path class="mark-path loader-morph" d="${TEMPLE}"/>
    </svg>
    <p class="loader-top">Chambers of</p>
    <p class="loader-name">${site.name}</p>
  </div>
  <p class="loader-count"><span data-loader-count>0</span>%</p>
  <p class="loader-tag">Advocate-on-Record · Supreme Court of India</p>
</div>`;

const curtain = () => `
<div class="curtain" data-curtain aria-hidden="true">
  <div class="curtain-cols">${'<span></span>'.repeat(5)}</div>
  <div class="curtain-mark">${mark()}</div>
</div>`;

const cta = () => `
<section class="cta" data-cta>
  <div class="cta-mark" aria-hidden="true">${mark('cta-morph')}</div>
  <div class="container cta-inner">
    ${eyebrow('Consultations by appointment')}
    <h2 class="cta-title" data-split>Every matter begins with<br><em>a conversation.</em></h2>
    <p class="cta-sub" data-reveal>Share the nature of the dispute and the stage of any pending proceedings. The chambers will respond personally.</p>
    <div class="cta-actions" data-reveal>
      ${btn('/contact/', 'Request a consultation', 'btn-gold')}
      <a class="cta-line" href="${site.phoneHref}">${icons.phone}<span>${site.phone}</span></a>
      <a class="cta-line" href="mailto:${site.email}">${icons.mail}<span>${site.email}</span></a>
    </div>
  </div>
</section>`;

const footer = () => `
<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">
        ${logo()}
        <p>An independent litigation practice in ${site.city}, before the Supreme Court of India, the High Court of Delhi and Delhi’s district courts, since ${site.since}.</p>
      </div>
      <div class="footer-col">
        <h3>Chambers</h3>
        <ul>${nav.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}<li><a href="/contact/">Contact</a></li></ul>
      </div>
      <div class="footer-col">
        <h3>Practice</h3>
        <ul>${practices.map((p) => `<li><a href="/practice-areas/${p.slug}/">${p.title}</a></li>`).join('')}</ul>
      </div>
      <div class="footer-col">
        <h3>Contact</h3>
        <ul>
          <li><a href="${site.phoneHref}">${site.phone}</a></li>
          <li><a href="mailto:${site.email}">${site.email}</a></li>
          <li><a href="${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>
          <li><a href="${site.instagram}" target="_blank" rel="noopener">Instagram profile</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-word" aria-hidden="true">${values.map((v) => `<span>${v}</span>`).join('<i>·</i>')}</div>
    <div class="footer-bottom">
      <p>© ${new Date().getFullYear()} ${site.firm}. All rights reserved.</p>
      <p>As per the rules of the Bar Council of India, this website is for information only and is not a solicitation or advertisement. Nothing here is legal advice or creates an advocate–client relationship.</p>
      <p class="credit">${credit}</p>
      <a href="#top" class="to-top magnetic" aria-label="Back to top">${arrowUp}</a>
    </div>
  </div>
</footer>`;

const disclaimerModal = () => `
<div class="disclaimer" data-disclaimer hidden role="dialog" aria-modal="true" aria-labelledby="disclaimer-title">
  <div class="disclaimer-card">
    ${mark('disclaimer-mark')}
    <h2 id="disclaimer-title">Disclaimer</h2>
    <p>${disclaimer}</p>
    <button class="btn btn-solid" data-disclaimer-agree><span class="btn-fill"></span><span class="btn-label">I agree</span></button>
  </div>
</div>`;

const page = ({ path, title, description, body, home = false }) => `<!doctype html>
<html lang="en-IN" class="${home ? 'first-visit ' : ''}js-pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#f6f4ef">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${SITE_URL}/images/portrait-railing-lg.webp">
<!--seo-url-->
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>
  // Decide before first paint whether the loader / page curtain should cover the page.
  (function(d){var h=d.documentElement;h.classList.remove('js-pending');h.classList.add('js');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){h.classList.remove('first-visit');return}
  try{if(sessionStorage.getItem('as-loaded'))h.classList.remove('first-visit');
  if(sessionStorage.getItem('as-transition'))h.classList.add('transitioning')}catch(e){}})(document);
</script>
<script type="module" src="/src/main.js"></script>
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>
${home ? loader() : ''}
${curtain()}
<div class="cursor" data-cursor aria-hidden="true"><span class="cursor-label">View</span></div>
${header(path)}
<main id="main">
${body}
</main>
${footer()}
${disclaimerModal()}
</body>
</html>
`;

const pageHero = ({ kicker, title, lead, image, alt, crumbs = [] }) => `
<section class="page-hero">
  <canvas class="hero-dust" data-dust aria-hidden="true"></canvas>
  <div class="container page-hero-grid">
    <div class="page-hero-copy">
      <nav class="crumbs" aria-label="Breadcrumb" data-hero-item><a href="/">Home</a>${crumbs.map((c) => `<span>/</span>${c.href ? `<a href="${c.href}">${c.label}</a>` : `<span aria-current="page">${c.label}</span>`}`).join('')}</nav>
      <p class="eyebrow" data-hero-item><span class="eyebrow-rule"></span>${kicker}</p>
      <h1 class="page-title" data-hero-title>${title}</h1>
      ${lead ? `<p class="page-lead" data-hero-item>${lead}</p>` : ''}
    </div>
    ${image ? `<figure class="page-hero-media" data-hero-media>${img(image, alt, { sizes: '(min-width: 900px) 40vw, 100vw', eager: true })}<span class="frame-line"></span></figure>` : ''}
  </div>
  <svg class="page-hero-watermark" viewBox="-1 -1 54 50" aria-hidden="true"><path d="${TEMPLE}"/></svg>
</section>`;

/* ---------------- Home ---------------- */
const statementWords = 'For over fifteen years, the Chambers has represented individuals, businesses and public institutions before the Supreme Court of India, the High Court of Delhi and Delhi’s district courts. We begin by understanding what is at stake, then bring independent judgment to the questions that matter.';

const home = page({
  path: '/',
  home: true,
  title: `${site.firm} | Advocate-on-Record, Supreme Court of India`,
  description: 'Chambers of Abhinav Singh, Advocate-on-Record of the Supreme Court of India. Constitutional, civil, criminal, commercial and arbitration litigation in New Delhi since 2009.',
  body: `
<section class="hero" data-hero>
  <canvas class="hero-dust" data-dust aria-hidden="true"></canvas>
  <div class="hero-glow" aria-hidden="true"></div>
  <svg class="hero-watermark" viewBox="-1 -1 54 50" aria-hidden="true"><path data-draw d="${TEMPLE}"/></svg>
  <div class="container hero-grid">
    <div class="hero-copy">
      <p class="eyebrow eyebrow-light" data-hero-item><span class="eyebrow-rule"></span>Chambers of Abhinav Singh</p>
      <h1 class="hero-title" data-hero-title>Over fifteen years in <em>law, litigation</em> &amp; institutional representation.</h1>
      <p class="hero-lead" data-hero-item>Led by an Advocate-on-Record of the Supreme Court of India, the practice encompasses constitutional, civil, criminal and commercial litigation, representing governments, statutory authorities, public institutions, businesses and individuals.</p>
      <div class="hero-actions" data-hero-item>
        ${btn('/contact/', 'Schedule an appointment', 'btn-gold')}
        <a class="link-line light" href="/practice-areas/"><span>Explore the practice</span>${arrow}</a>
      </div>
    </div>
    <div class="hero-art" data-hero-art>
      <div class="hero-ring" aria-hidden="true">
        <svg viewBox="0 0 400 400"><defs><path id="ring-path" d="M200 200 m-178 0 a178 178 0 1 1 356 0 a178 178 0 1 1 -356 0"/></defs>
          <circle cx="200" cy="200" r="196" class="ring-line"/><circle cx="200" cy="200" r="160" class="ring-line ring-dash"/>
          <text><textPath href="#ring-path">Integrity · Independence · Diligence · Since ${site.since} · New Delhi · </textPath></text></svg>
      </div>
      <img class="hero-statue" data-statue src="/images/lady-justice-lg.webp" srcset="/images/lady-justice-sm.webp 480w, /images/lady-justice-lg.webp 736w" sizes="(min-width: 900px) 34vw, 80vw" alt="" fetchpriority="high">
      <ul class="hero-pills" aria-label="Values">${values.map((v, i) => `<li class="pill-${i}">${v}</li>`).join('')}</ul>
    </div>
  </div>
  <div class="hero-facts container" data-hero-item>
    <div><strong>Advocate-on-Record</strong><span>Supreme Court of India</span></div>
    <div><strong>Panel Counsel</strong><span>Government of India</span></div>
    <div><strong>Since ${site.since}</strong><span>New Delhi</span></div>
  </div>
  <a class="scroll-cue" href="#intro" aria-label="Scroll to content"><span></span></a>
</section>

<section class="marquee" aria-label="Practice and forums">
  <div class="marquee-row"><div class="marquee-track" data-marquee>${[...practices, ...practices].map((p) => `<span>${p.title}</span>${mark('marquee-mark')}`).join('')}</div></div>
  <div class="marquee-row marquee-outline"><div class="marquee-track" data-marquee data-reverse>${[...courts, ...courts].map((c) => `<span>${c}</span><i>✦</i>`).join('')}</div></div>
</section>

<section class="intro" id="intro">
  <div class="container intro-grid">
    <div class="intro-copy">
      ${eyebrow('The Chambers')}
      <h2 class="intro-title" data-split>Legal acumen.<br><em>Institutional experience.</em><br>Distinguished advocacy.</h2>
      <p data-reveal>For over fifteen years, the Chambers has represented individuals, businesses and public institutions before the Supreme Court of India, the High Court of Delhi and Delhi’s district courts.</p>
      <p data-reveal>Our work spans constitutional, civil, criminal and commercial disputes. We begin by understanding what is at stake, then bring independent judgment and clear advice to the questions that matter.</p>
    </div>
    <div class="intro-media">
      <figure data-img-reveal class="intro-photo">${img('at-work', 'Abhinav Singh at work in chambers', { sizes: '(min-width: 900px) 45vw, 100vw' })}</figure>
      <div class="intro-badge" data-badge>${mark()}<p><strong>Advocate-on-Record</strong>Supreme Court of India</p></div>
    </div>
  </div>
  <div class="container">
    <div class="stats">${stats.map((s) => `<div class="stat" data-reveal><p class="stat-n"><span data-count="${s.n}"${s.plain ? ' data-plain' : ''}>${s.n}</span>${s.suffix || ''}</p><p class="stat-l">${s.label}</p></div>`).join('')}</div>
  </div>
</section>

<section class="practice-grid-section">
  <svg class="section-watermark" viewBox="-1 -1 54 50" aria-hidden="true"><path d="${TEMPLE}"/></svg>
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow eyebrow-light" data-reveal><span class="eyebrow-rule"></span>Practice areas</p><h2 class="section-title light" data-split>The power of<br><em>integrated advocacy</em></h2></div>
      <p class="section-intro light" data-reveal>A multidisciplinary litigation practice across commercial, civil, criminal, constitutional, arbitral and appellate work.</p>
    </div>
    <div class="pgrid" data-pgrid>
      ${practices.map((p) => `
      <a class="pg-card" href="/practice-areas/${p.slug}/" data-tilt>
        <span class="pg-line"></span>
        <span class="pg-no">${p.no}</span>
        <h3>${p.title}</h3>
        <p>${p.short}</p>
        <ul>${p.points.slice(0, 3).map((pt) => `<li>${pt}</li>`).join('')}</ul>
        <span class="link-line light"><span>Explore</span>${arrow}</span>
        ${mark('pg-mark')}
      </a>`).join('')}
    </div>
    <div class="statement"><p class="statement-text" data-words>${statementWords}</p></div>
  </div>
</section>

<section class="counsel" data-counsel>
  <div class="container counsel-grid">
    <div class="counsel-head">
      <p class="eyebrow eyebrow-light" data-reveal><span class="eyebrow-rule"></span>Institutional experience</p>
      <h2 class="section-title light" data-split>Counsel to<br><em>the State.</em></h2>
      <p class="counsel-intro" data-reveal>Appointments to represent Central and State Governments are a defining part of the practice, alongside empanelments with public, regulatory and academic institutions.</p>
      <ul class="pill-list" data-reveal>${institutions.map((i) => `<li>${i}</li>`).join('')}</ul>
    </div>
    <div class="counsel-cards">
      ${appointments.map((a, i) => `
      <article class="counsel-card" data-stack>
        <span class="cc-no">0${i + 1}</span>
        <p class="cc-forum">${a.forum}</p>
        <h3 class="cc-role">${a.role}</h3>
        <p class="cc-body">${a.body}</p>
        ${mark('cc-mark')}
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="profile">
  <div class="container profile-grid">
    <figure class="profile-media" data-img-reveal>${img('barrister-library', 'Abhinav Singh in a law library', { sizes: '(min-width: 900px) 42vw, 100vw' })}</figure>
    <div class="profile-copy">
      ${eyebrow('The mind behind the strategy')}
      <h2 class="section-title" data-split>Abhinav Singh</h2>
      <p class="profile-role" data-reveal>Advocate-on-Record, Supreme Court of India</p>
      <p class="profile-lead" data-reveal>${bio.lead}</p>
      ${bio.paras.map((p) => `<p data-reveal>${p}</p>`).join('')}
      <ul class="roles" data-reveal>${roles.map((r) => `<li><strong>${r.role}</strong>${r.body}</li>`).join('')}</ul>
      <div data-reveal>${btn('/about/', 'Read the full profile', 'btn-outline')}</div>
    </div>
  </div>
</section>

<section class="gallery" data-gallery>
  <div class="gallery-pin">
    <div class="gallery-head container">
      ${eyebrow('In practice')}
      <h2 class="section-title" data-split>At the Bar, in chambers,<br><em>at the lectern.</em></h2>
    </div>
    <div class="gallery-track" data-gallery-track>
      ${[
        ['chambers-desk', 'In chambers'],
        ['podium-mono', 'At the lectern'],
        ['library-wide', 'In the library'],
        ['bar-council-address', 'Addressing the Bar'],
        ['conference-address', 'Speaking at a conference'],
      ].map(([im, cap], i) => `<figure class="gallery-item gi-${i}">${img(im, `Abhinav Singh: ${cap.toLowerCase()}`, { sizes: '(min-width: 900px) 34vw, 80vw' })}<figcaption><span>0${i + 1}</span>${cap}</figcaption></figure>`).join('')}
    </div>
    <div class="gallery-bar"><span data-gallery-bar></span></div>
  </div>
</section>

<section class="approach approach-dark">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow eyebrow-light" data-reveal><span class="eyebrow-rule"></span>How we work</p><h2 class="section-title light" data-split>A disciplined approach<br><em>to every brief.</em></h2></div>
    </div>
    <ol class="process" data-process>
      <span class="process-line" data-process-line></span>
      ${process.map((s, i) => `<li class="process-step" data-reveal><span class="ps-dot"></span><span class="ps-no">0${i + 1}</span><h3>${s.title}</h3><p>${s.body}</p></li>`).join('')}
    </ol>
    <div class="principles">
      ${principles.map((p) => `<article class="principle" data-reveal data-tilt><span class="principle-icon" data-icon-draw>${icons[p.icon]}</span><h3>${p.title}</h3><p>${p.body}</p></article>`).join('')}
    </div>
  </div>
</section>

<section class="quote-band" data-quote>
  ${img('supreme-court', 'The Supreme Court of India, New Delhi', { cls: 'quote-bg', sizes: '100vw' })}
  <div class="container">
    <blockquote><p data-words>${bio.quote}</p><cite>— The Chambers’ philosophy</cite></blockquote>
  </div>
</section>

<section class="home-insight">
  <div class="container insight-grid">
    <div>
      ${eyebrow('Legal insights')}
      <h2 class="section-title" data-split>Notes from<br><em>the practice.</em></h2>
      <p data-reveal>Plain-language analysis of the questions clients bring to the chambers most often.</p>
    </div>
    <a class="feature-insight" href="/insights/the-security-cheque-trap/" data-reveal data-tilt>
      <span class="fi-tag">Negotiable Instruments Act</span>
      <h3>The “security cheque” trap: why a blank, signed cheque can lead to criminal liability</h3>
      <p>Security cheques mature upon default, and a signed blank cheque carries implied authority to complete it. What the Supreme Court has held, and what it means for creditors and borrowers.</p>
      <span class="link-line"><span>Read the article</span>${arrow}</span>
    </a>
  </div>
</section>

<section class="faq-section">
  <div class="container faq-grid">
    <div>
      ${eyebrow('Questions')}
      <h2 class="section-title" data-split>Frequently<br><em>asked.</em></h2>
      <div data-reveal>${btn('/faqs/', 'All questions', 'btn-outline')}</div>
    </div>
    ${accordion(faqs.slice(0, 4))}
  </div>
</section>

${cta()}`,
});

function accordion(items) {
  return `<div class="accordion" data-accordion>${items
    .map(
      (f, i) => `
    <div class="acc-item" data-reveal>
      <h3><button class="acc-head" aria-expanded="false" aria-controls="acc-${i}-${f.q.length}"><span>${f.q}</span><span class="acc-icon">${icons.plus}</span></button></h3>
      <div class="acc-body" id="acc-${i}-${f.q.length}"><div class="acc-inner"><p>${f.a}</p>${f.link ? `<a class="link-line" href="/practice-areas/${f.link}/"><span>${practices.find((p) => p.slug === f.link).title}</span>${arrow}</a>` : `<a class="link-line" href="/contact/"><span>Contact the chambers</span>${arrow}</a>`}</div></div>
    </div>`
    )
    .join('')}</div>`;
}

/* ---------------- About ---------------- */
const about = page({
  path: '/about/',
  title: `About Abhinav Singh | ${site.firm}`,
  description: 'Abhinav Singh, Advocate-on-Record of the Supreme Court of India: over fifteen years of practice and appointments as counsel for the Government of India and State Governments.',
  body: `
${pageHero({ kicker: 'About the Chambers', title: 'A practice across <em>judicial forums.</em>', lead: bio.about[0], image: 'portrait-railing', alt: 'Abhinav Singh', crumbs: [{ label: 'About' }] })}

<section class="about-intro">
  <div class="container about-intro-grid">
    <p class="since" data-reveal><span data-count="${site.since}" data-plain>${site.since}</span><small>Entered the profession</small></p>
    <div>
      <p class="profile-lead" data-reveal>${bio.about[1]}</p>
      <div class="stats stats-compact">${stats.filter((s) => !s.plain).map((s) => `<div class="stat" data-reveal><p class="stat-n"><span data-count="${s.n}">${s.n}</span>${s.suffix || ''}</p><p class="stat-l">${s.label}</p></div>`).join('')}</div>
    </div>
  </div>
</section>

<section class="counsel counsel-about" data-counsel>
  <div class="container counsel-grid">
    <div class="counsel-head">
      <p class="eyebrow eyebrow-light" data-reveal><span class="eyebrow-rule"></span>Institutional representation</p>
      <h2 class="section-title light" data-split>Trusted by<br><em>governments.</em></h2>
      ${bio.institutional.map((p) => `<p class="counsel-intro" data-reveal>${p}</p>`).join('')}
      <ul class="pill-list" data-reveal>${institutions.map((i) => `<li>${i}</li>`).join('')}</ul>
    </div>
    <div class="counsel-cards">
      ${appointments.map((a, i) => `
      <article class="counsel-card" data-stack>
        <span class="cc-no">0${i + 1}</span>
        <p class="cc-forum">${a.forum}</p>
        <h3 class="cc-role">${a.role}</h3>
        <p class="cc-body">${a.body}</p>
        ${mark('cc-mark')}
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="split-feature">
  <div class="container split-grid">
    <div class="split-copy">
      ${eyebrow('Practice and philosophy')}
      <h2 class="section-title" data-split>Beyond the<br><em>courtroom.</em></h2>
      ${bio.philosophy.map((p) => `<p data-reveal>${p}</p>`).join('')}
      <ul class="roles" data-reveal>${roles.map((r) => `<li><strong>${r.role}</strong>${r.body}</li>`).join('')}</ul>
    </div>
    <div class="split-media">
      <figure data-img-reveal class="sm-a">${img('podium-mono', 'Abhinav Singh speaking at a podium', { sizes: '(min-width: 900px) 30vw, 100vw' })}</figure>
      <figure data-img-reveal class="sm-b">${img('chambers-desk', 'Abhinav Singh in chambers', { sizes: '(min-width: 900px) 22vw, 60vw' })}</figure>
    </div>
  </div>
</section>

<section class="quote-band" data-quote>
  ${img('library-wide', 'A law library', { cls: 'quote-bg', sizes: '100vw' })}
  <div class="container"><blockquote><p data-words>${bio.quote}</p><cite>— Abhinav Singh</cite></blockquote></div>
</section>

<section class="approach">
  <div class="container">
    <div class="section-head"><div>${eyebrow('Principles')}<h2 class="section-title" data-split>What clients can<br><em>expect.</em></h2></div></div>
    <div class="principles">${principles.map((p) => `<article class="principle" data-reveal data-tilt><span class="principle-icon" data-icon-draw>${icons[p.icon]}</span><h3>${p.title}</h3><p>${p.body}</p></article>`).join('')}</div>
  </div>
</section>
${cta()}`,
});

/* ---------------- Practice index ---------------- */
const practiceIndex = page({
  path: '/practice-areas/',
  title: `Practice Areas | ${site.firm}`,
  description: 'Commercial litigation and recovery, civil, criminal, constitutional and writ, arbitration, and Supreme Court appellate practice.',
  body: `
${pageHero({ kicker: 'Services & practice areas', title: 'Six disciplines,<br><em>one standard.</em>', lead: 'A multidisciplinary litigation practice before the Supreme Court of India, the High Court of Delhi, district courts and specialised adjudicatory forums.', crumbs: [{ label: 'Practice areas' }] })}
<section class="practice-cards">
  <div class="container">
    ${practices
      .map(
        (p, i) => `
    <article class="pcard${i % 2 ? ' pcard-flip' : ''}">
      <figure class="pcard-media" data-img-reveal>${img(p.image, p.title, { sizes: '(min-width: 900px) 45vw, 100vw' })}</figure>
      <div class="pcard-copy">
        <span class="pcard-no" data-reveal>${p.no}</span>
        <h2 class="pcard-title" data-split>${p.title}</h2>
        <p data-reveal>${p.intro}</p>
        <ul class="ticks" data-reveal>${p.points.slice(0, 4).map((pt) => `<li>${icons.check}${pt}</li>`).join('')}</ul>
        <div data-reveal>${btn(`/practice-areas/${p.slug}/`, 'Explore this practice', 'btn-outline')}</div>
      </div>
    </article>`
      )
      .join('')}
  </div>
</section>
${cta()}`,
});

/* ---------------- Practice detail pages ---------------- */
const practicePages = practices.map((p, i) => {
  const related = practices.filter((o) => o.slug !== p.slug).slice(0, 3);
  const next = practices[(i + 1) % practices.length];
  return {
    file: `practice-areas/${p.slug}/index.html`,
    html: page({
      path: '/practice-areas/',
      title: `${p.title} | ${site.firm}`,
      description: p.short,
      body: `
${pageHero({ kicker: `Practice area ${p.no}`, title: p.title.includes(' & ') ? p.title.replace(' & ', ' <em>&amp;</em><br>') : p.title.replace(/ (\S+)$/, ' <em>$1</em>'), lead: p.intro, image: p.image, alt: p.title, crumbs: [{ label: 'Practice areas', href: '/practice-areas/' }, { label: p.title }] })}
<section class="detail">
  <div class="container detail-grid">
    <aside class="detail-aside">
      <div class="detail-card" data-reveal>
        <p class="eyebrow"><span class="eyebrow-rule"></span>Discuss a matter</p>
        <p>Share the nature of the dispute and the stage of any pending proceedings.</p>
        ${btn('/contact/', 'Request a consultation')}
        <a class="cta-line dark" href="${site.phoneHref}">${icons.phone}<span>${site.phone}</span></a>
      </div>
    </aside>
    <div class="detail-copy">
      ${eyebrow('Scope of practice')}
      <p class="profile-lead" data-reveal>${p.body}</p>
      <ul class="scope-grid">${p.points.map((pt, k) => `<li data-reveal><span>${String(k + 1).padStart(2, '0')}</span>${pt}</li>`).join('')}</ul>
      <h2 class="detail-sub" data-split>Related practice</h2>
      <ul class="related">${related.map((r) => `<li data-reveal><a href="/practice-areas/${r.slug}/"><span>${r.no}</span>${r.title}${arrow}</a></li>`).join('')}</ul>
    </div>
  </div>
</section>
<a class="next-practice" href="/practice-areas/${next.slug}/">
  <span class="np-label">Next practice area</span>
  <span class="np-title">${next.title}</span>
  ${arrow}
</a>
${cta()}`,
    }),
  };
});

/* ---------------- Insights ---------------- */
const article = readFileSync(resolve(root, 'src/articles/security-cheque-trap.html'), 'utf-8');
const tocItems = [...article.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)].map((m) => ({ id: m[1], label: m[2] }));

const insightsIndex = page({
  path: '/insights/',
  title: `Legal Insights | ${site.firm}`,
  description: 'Plain-language legal analysis from the Chambers of Abhinav Singh.',
  body: `
${pageHero({ kicker: 'Legal insights', title: 'Notes from<br><em>the practice.</em>', lead: 'Plain-language analysis of the questions clients bring to the chambers most often. For general information only; not legal advice.', crumbs: [{ label: 'Insights' }] })}
<section class="insights-list">
  <div class="container">
    <a class="feature-insight feature-wide" href="/insights/the-security-cheque-trap/" data-reveal data-tilt>
      <figure>${img('at-work', 'At work in chambers', { sizes: '(min-width: 900px) 45vw, 100vw' })}</figure>
      <div>
        <span class="fi-tag">Negotiable Instruments Act · Featured</span>
        <h2>The “security cheque” trap: why a blank, signed cheque can lead to criminal liability</h2>
        <p>Security cheques mature upon default, and a signed blank cheque carries implied authority to complete it. The Supreme Court’s position, and what it means for creditors and borrowers.</p>
        <span class="link-line"><span>Read the article</span>${arrow}</span>
      </div>
    </a>
    <p class="insights-more" data-reveal>More articles are in preparation.</p>
  </div>
</section>
${cta()}`,
});

const articlePage = page({
  path: '/insights/',
  title: `The “Security Cheque” Trap | ${site.firm}`,
  description: 'Why a blank, signed security cheque can lead to liability under Section 138 of the Negotiable Instruments Act.',
  body: `
<section class="article-hero page-hero">
  <div class="container narrow">
    <nav class="crumbs" aria-label="Breadcrumb" data-hero-item><a href="/">Home</a><span>/</span><a href="/insights/">Insights</a><span>/</span><span aria-current="page">Article</span></nav>
    <p class="eyebrow" data-hero-item><span class="eyebrow-rule"></span>Negotiable Instruments Act</p>
    <h1 class="page-title article-title" data-hero-title>The “security cheque” trap: why a blank, signed paper could land you in court</h1>
    <p class="article-meta" data-hero-item>${site.firm} · ${Math.max(1, Math.round(article.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220))} min read</p>
  </div>
</section>
<section class="article-wrap">
  <div class="container article-grid">
    <aside class="toc" data-toc>
      <p class="toc-title">In this article</p>
      <ol>${tocItems.map((t) => `<li><a href="#${t.id}">${t.label}</a></li>`).join('')}</ol>
    </aside>
    <article class="prose" data-article>${article}
      <p class="article-note">This article is for general information only and is not legal advice. It is not advertising or solicitation of work, and reading it does not create an advocate–client relationship.</p>
      <a class="link-line" href="/insights/"><span>Back to insights</span>${arrow}</a>
    </article>
  </div>
</section>
${cta()}`,
});

/* ---------------- Blogs (Instagram rail) ---------------- */
const blogsPage = (() => {
  const reels = instaPosts.filter((p) => p.kind === 'reel').length;
  const pad = (n) => String(n).padStart(2, '0');
  const chip = (k, label, count, on = false) =>
    `<button class="blog-chip${on ? ' is-on' : ''}" type="button" data-blog-filter="${k}" aria-pressed="${on}">${label}<sup>${count}</sup></button>`;
  const card = (p) => `
      <article class="blog-card" data-blog-card data-kind="${p.kind}" data-url="${p.url}" data-embed="${p.embed}" tabindex="0" role="button" aria-label="${p.kind === 'reel' ? 'Reel' : 'Post'} No. ${p.n}: bring to front">
        <div class="blog-card-top"><span class="blog-n">No. ${p.n}</span><span class="blog-kind">${p.kind === 'reel' ? 'Reel' : 'Post'}</span></div>
        <div class="blog-embed"><iframe src="${p.embed}" title="Instagram ${p.kind} No. ${p.n}" loading="lazy" scrolling="no" tabindex="-1"></iframe></div>
      </article>`;
  return page({
    path: '/blogs/',
    title: `Blogs | ${site.firm}`,
    description: `Blogs and legal explainers by the ${site.firm}, Advocate-on-Record, Supreme Court of India: short notes on courts, cheques, writs and disputes, as shared on Instagram.`,
    body: `
${pageHero({ kicker: 'Blogs', title: 'Notes from<br><em>the bar.</em>', lead: `Short explainers, updates from court and practical legal pointers from the ${site.firm}, as shared on our social handle.`, crumbs: [{ label: 'Blogs' }] })}
<section class="blogs" data-blogs>
  <div class="container">
    <div class="section-head">
      <div>${eyebrow('On Instagram')}<h2 class="section-title" data-split>From our <em>feed.</em></h2></div>
      <div class="blog-controls" data-reveal>
        <div class="blog-chips" role="group" aria-label="Filter posts">${chip('all', 'All', instaPosts.length, true)}${chip('post', 'Posts', instaPosts.length - reels)}${reels ? chip('reel', 'Reels', reels) : ''}</div>
        <div class="blog-nav">
          <span class="blog-count" aria-live="polite"><b data-blog-current>01</b> / <span data-blog-total>${pad(instaPosts.length)}</span></span>
          <button class="blog-arrow" type="button" data-blog-prev aria-label="Previous post">${arrow}</button>
          <button class="blog-arrow" type="button" data-blog-next aria-label="Next post">${arrow}</button>
        </div>
      </div>
    </div>
  </div>
  <div class="blog-rail" data-blog-rail aria-label="Instagram posts. The row moves on its own; hover or focus to pause, drag or use the arrows to move it.">
    <div class="blog-track" data-blog-track>${instaPosts.map(card).join('')}
    </div>
  </div>
  <div class="container">
    <div class="blog-bar" aria-hidden="true"><span data-blog-bar></span></div>
    <div class="blog-more" data-reveal>
      <p>The ${site.firm} blog: notes on the questions clients bring most often, from security cheques under Section 138 of the Negotiable Instruments Act to writ petitions and appeals before the Supreme Court of India. For longer reading, see the chambers’ articles.</p>
      <a class="link-line" href="/insights/"><span>Read our articles</span>${arrow}</a>
    </div>
  </div>
</section>
<div class="blog-pop" data-blog-pop hidden>
  <div class="blog-pop-shade" data-blog-close></div>
  <div class="blog-pop-card" data-blog-pop-card role="dialog" aria-modal="true" aria-label="Instagram post">
    <div class="blog-card-top"><span class="blog-n" data-blog-pop-n></span><span class="blog-kind" data-blog-pop-kind></span></div>
    <a class="blog-pop-link" data-blog-pop-link href="#" target="_blank" rel="noopener" aria-label="Open this post on Instagram">
      <div class="blog-embed"><iframe data-blog-pop-frame title="Instagram post" scrolling="no" tabindex="-1"></iframe></div>
      <span class="blog-pop-cta">Click again to open on Instagram ${arrowUp}</span>
    </a>
  </div>
  <button class="blog-pop-close" type="button" data-blog-close aria-label="Close"><span></span><span></span></button>
</div>
${cta()}`,
  }).replace('<body id="top">', '<body id="top" class="page-blogs">');
})();

/* ---------------- FAQs ---------------- */
const faqPage = page({
  path: '/faqs/',
  title: `Frequently Asked Questions | ${site.firm}`,
  description: 'Answers to common questions about contractual disputes, criminal proceedings, writ petitions, cheque dishonour and arbitration.',
  body: `
${pageHero({ kicker: 'Frequently asked questions', title: 'Clear answers to<br><em>common questions.</em>', lead: 'General information only. Every matter turns on its own facts, so please speak with the chambers before acting on any of it.', crumbs: [{ label: 'FAQs' }] })}
<section class="faq-section faq-page">
  <div class="container narrow">${accordion(faqs)}</div>
</section>
${cta()}`,
});

/* ---------------- Contact ---------------- */
const contact = page({
  path: '/contact/',
  title: `Contact | ${site.firm}`,
  description: 'Request a consultation with the Chambers of Abhinav Singh, New Delhi.',
  body: `
${pageHero({ kicker: 'Contact', title: 'Request a<br><em>consultation.</em>', lead: 'Consultations are by appointment. Tell us briefly what the matter concerns and how you would prefer to speak.', crumbs: [{ label: 'Contact' }] })}
<section class="contact">
  <div class="container contact-grid">
    <div class="contact-cards">
      <a class="contact-card" href="${site.phoneHref}" data-reveal data-tilt><span class="cc-icon">${icons.phone}</span><small>Call</small><strong>${site.phone}</strong></a>
      <a class="contact-card" href="mailto:${site.email}" data-reveal data-tilt><span class="cc-icon">${icons.mail}</span><small>Email</small><strong>${site.email}</strong></a>
      <a class="contact-card" href="${site.whatsapp}" target="_blank" rel="noopener" data-reveal data-tilt><span class="cc-icon">${icons.chat}</span><small>WhatsApp</small><strong>Message the chambers</strong></a>
      <a class="contact-card" href="${site.instagram}" target="_blank" rel="noopener" data-reveal data-tilt><span class="cc-icon">${icons.instagram}</span><small>Instagram profile</small><strong>@${site.instagramHandle}</strong></a>
      <figure class="contact-photo" data-img-reveal>${img('conference-address', 'Abhinav Singh', { sizes: '(min-width: 900px) 30vw, 100vw' })}</figure>
    </div>
    <form class="enquiry" data-enquiry novalidate>
      <p class="form-step">Consultation request</p>
      <div class="field-row">
        <label class="field"><span>Full name *</span><input name="name" required autocomplete="name"></label>
        <label class="field"><span>Phone *</span><input name="phone" type="tel" required autocomplete="tel"></label>
      </div>
      <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email"></label>
      <div class="field-row">
        <label class="field"><span>Practice area</span><select name="area"><option value="">Choose one</option>${practices.map((p) => `<option>${p.title}</option>`).join('')}<option>Other</option></select></label>
        <label class="field"><span>Preferred mode</span><select name="mode"><option>In person</option><option>Phone</option><option>Video call</option></select></label>
      </div>
      <label class="field"><span>Briefly, what is the matter about?</span><textarea name="message" rows="4" placeholder="Nature of the dispute and the stage of any pending proceedings"></textarea></label>
      <p class="form-note">Please keep confidential details and documents out of this request. A request does not create an advocate–client relationship.</p>
      <div class="form-actions">
        <button class="btn btn-solid magnetic" type="submit" data-send="email"><span class="btn-fill"></span><span class="btn-label">Send by email</span>${arrow}</button>
        <button class="btn btn-outline magnetic" type="submit" data-send="whatsapp"><span class="btn-fill"></span><span class="btn-label">Send on WhatsApp</span></button>
      </div>
      <p class="form-status" data-form-status role="status" aria-live="polite"></p>
    </form>
  </div>
</section>`,
});

const notFound = page({
  path: '/404',
  title: `Page not found | ${site.firm}`,
  description: 'Page not found.',
  body: `
<section class="not-found page-hero">
  <div class="container">
    ${mark('nf-mark')}
    <h1 class="page-title" data-hero-title>This page could not be <em>found.</em></h1>
    <p data-hero-item>It may have moved during the recent redesign.</p>
    <div data-hero-item>${btn('/', 'Return home')}</div>
  </div>
</section>`,
});

/* ---------------- Write ---------------- */
const out = [
  { file: 'index.html', html: home },
  { file: 'about/index.html', html: about },
  { file: 'practice-areas/index.html', html: practiceIndex },
  ...practicePages,
  { file: 'insights/index.html', html: insightsIndex },
  { file: 'insights/the-security-cheque-trap/index.html', html: articlePage },
  { file: 'blogs/index.html', html: blogsPage },
  { file: 'faqs/index.html', html: faqPage },
  { file: 'contact/index.html', html: contact },
  { file: '404.html', html: notFound },
];

for (const dir of ['about', 'practice-areas', 'insights', 'blogs', 'faqs', 'contact']) {
  const p = resolve(root, dir);
  if (existsSync(p)) rmSync(p, { recursive: true });
}
// Public URL for a generated file: about/index.html -> /about/
const urlFor = (file) => `${SITE_URL}/${file.replace(/index\.html$/, '')}`;
for (const { file, html } of out) {
  const p = resolve(root, file);
  mkdirSync(dirname(p), { recursive: true });
  // 404 gets noindex; every other page gets its canonical address.
  const seo = file === '404.html'
    ? '<meta name="robots" content="noindex">'
    : `<link rel="canonical" href="${urlFor(file)}">\n<meta property="og:url" content="${urlFor(file)}">`;
  writeFileSync(p, html.replace('<!--seo-url-->', seo));
}

// Sitemap and robots.txt go in public/ so Vite copies them to the site root.
const today = new Date().toISOString().slice(0, 10);
const indexed = out.map((o) => o.file).filter((f) => f !== '404.html');
writeFileSync(resolve(root, 'public/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexed.map((f) => `  <url><loc>${urlFor(f)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(resolve(root, 'public/robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
writeFileSync(resolve(root, 'pages.json'), JSON.stringify(out.map((o) => o.file), null, 2));
console.log(`Generated ${out.length} pages.`);
