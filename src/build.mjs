// Medivoy static site generator. No dependencies: `node src/build.mjs` → dist/
// `node src/build.mjs --preview` writes explicit index.html links (for file previews).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(ROOT, process.env.OUT_DIR || 'dist');
const PREVIEW = process.argv.includes('--preview');

const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/site.json'), 'utf8'));
const prices = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/prices.json'), 'utf8'));
const content = {};
for (const lang of site.languages) {
  content[lang] = (await import(path.join(ROOT, 'src/content', `${lang}.mjs`))).default;
}
const SITE_URL = site.siteUrl.replace(/\/$/, '');
const PROCS = ['hair-transplant', 'rhinoplasty', 'breast-aesthetics', 'liposuction-bbl', 'eyelid-surgery', 'tummy-tuck', 'facelift', 'hollywood-smile'];
const SECTION = {
  prices: { en: 'prices', de: 'preise', ar: 'prices' },
  privacy: { en: 'privacy', de: 'datenschutz', ar: 'privacy' },
  guides: { en: 'guides', de: 'ratgeber', ar: 'guides' }
};
const LOCALE_NUM = { en: 'en-GB', de: 'de-DE', ar: 'en-GB' };

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fill = (s, vars = {}) => String(s ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
const baseVars = { brand: site.brand, clinic: site.clinicName };

function priceText(lang, key) {
  const p = prices[key];
  if (!p || !p.show || !p.from) return null;
  const n = new Intl.NumberFormat(LOCALE_NUM[lang]).format(p.from);
  const ui = content[lang].ui;
  if (lang === 'de') return `${ui.from} ${n} ${site.currency}`;
  if (lang === 'ar') return `${ui.from} ${n} ${site.currency}`;
  return `${ui.from} ${site.currency}${n}`;
}
function procVars(lang, key) {
  return { ...baseVars, price: priceText(lang, key) || content[lang].ui.onRequest, n: prices[key]?.hotelNights ?? '' };
}
function wa(lang, procKey) {
  const ui = content[lang].ui;
  const text = procKey
    ? fill(ui.waProcedure, { ...baseVars, p: content[lang].procedures[procKey].name })
    : fill(ui.waGeneral, baseVars);
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

// route helpers (paths are relative to site root and end with "/")
const R = {
  home: (l) => `${l}/`,
  proc: (l, k) => `${l}/${content[l].procedures[k].slug}/`,
  prices: (l) => `${l}/${SECTION.prices[l]}/`,
  privacy: (l) => `${l}/${SECTION.privacy[l]}/`,
  guides: (l) => `${l}/${SECTION.guides[l]}/`,
  guide: (l, i) => `${l}/${SECTION.guides[l]}/${content[l].guides[i].slug}/`
};
function rel(from, to) {
  const depth = from.split('/').filter(Boolean).length;
  let p = '../'.repeat(depth) + to;
  if (PREVIEW && (p === '' || p.endsWith('/'))) p += 'index.html';
  return p || './';
}
const abs = (p) => `${SITE_URL}/${p}`;

// ---------- icons ----------
const ICON_WA = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.21 8.21 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>';
const ICON_CHECK = '<svg class="ico-check" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M8.2 14.3 3.9 10l1.4-1.4 2.9 2.9 6.5-6.5 1.4 1.4z"/></svg>';
const ICON_PLANE = '<svg class="ico-check" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
const LOGO = `<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14b8a6"/><stop offset="1" stop-color="#0f4c5c"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#lg)"/><path d="M8 22V10l8 8 8-8v12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function waBtn(lang, procKey, label, cls = 'btn btn-wa') {
  return `<a class="${cls}" href="${esc(wa(lang, procKey))}" target="_blank" rel="noopener" data-wa="${esc(procKey || 'general')}">${ICON_WA}<span>${esc(label)}</span></a>`;
}

// ---------- layout ----------
function layout({ lang, path: p, title, desc, body, alternates, jsonld = [], procKey = null }) {
  const c = content[lang];
  const ui = c.ui;
  const fonts = lang === 'ar'
    ? 'family=IBM+Plex+Sans+Arabic:wght@400;500;600;700'
    : 'family=Plus+Jakarta+Sans:wght@400;500;600;700;800';
  const altLinks = Object.entries(alternates).map(([l, ap]) => `<link rel="alternate" hreflang="${l}" href="${abs(ap)}">`).join('\n')
    + `\n<link rel="alternate" hreflang="x-default" href="${abs(alternates.en || 'en/')}">`;
  const langSwitch = site.languages.map((l) =>
    `<a href="${rel(p, alternates[l] || R.home(l))}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${esc(content[l].label)}</a>`
  ).join('');
  const nav = `
    <a href="${rel(p, R.home(lang))}#treatments">${esc(ui.navTreatments)}</a>
    <a href="${rel(p, R.prices(lang))}">${esc(ui.navPrices)}</a>
    <a href="${rel(p, R.home(lang))}#how">${esc(ui.navHow)}</a>
    <a href="${rel(p, R.guides(lang))}">${esc(ui.navGuides)}</a>
    <a href="${rel(p, R.home(lang))}#faq">${esc(ui.navFaq)}</a>`;
  const footerProcs = PROCS.map((k) => `<li><a href="${rel(p, R.proc(lang, k))}">${esc(c.procedures[k].name)}</a></li>`).join('');
  const cfg = { ga4: site.ga4Id, pixel: site.metaPixelId, lang, consent: { text: ui.consentText, accept: ui.consentAccept, decline: ui.consentDecline } };

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${c.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${abs(p)}">
${altLinks}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.brand)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(p)}">
<meta property="og:locale" content="${c.locale}">
<meta property="og:image" content="${SITE_URL}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0f4c5c">
${site.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(site.googleSiteVerification)}">` : ''}
<link rel="icon" href="${rel(p, 'assets/favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap">
<link rel="stylesheet" href="${rel(p, 'assets/styles.css')}">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
</head>
<body class="lang-${lang}">
<a class="skip" href="#main">Skip</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="logo" href="${rel(p, R.home(lang))}">${LOGO}<span>${esc(site.brand)}</span></a>
    <nav class="main-nav" id="main-nav" aria-label="Main">${nav}</nav>
    <div class="header-actions">
      <details class="lang-menu"><summary aria-label="${esc(ui.language)}">${esc(lang.toUpperCase())}</summary><div class="lang-list">${langSwitch}</div></details>
      ${waBtn(lang, procKey, ui.ctaShort, 'btn btn-wa btn-sm header-cta')}
      <button class="nav-toggle" aria-controls="main-nav" aria-expanded="false" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <a class="logo logo-light" href="${rel(p, R.home(lang))}">${LOGO}<span>${esc(site.brand)}</span></a>
      <p>${esc(fill(ui.footerAbout, baseVars))}</p>
      ${waBtn(lang, procKey, ui.cta)}
      <p class="footer-phone"><a href="tel:+${esc(site.whatsapp)}" dir="ltr">${esc(site.phoneDisplay)}</a></p>
    </div>
    <div>
      <h3>${esc(ui.navTreatments)}</h3>
      <ul class="footer-links">${footerProcs}</ul>
    </div>
    <div>
      <h3>${esc(site.brand)}</h3>
      <ul class="footer-links">
        <li><a href="${rel(p, R.prices(lang))}">${esc(ui.navPrices)}</a></li>
        <li><a href="${rel(p, R.guides(lang))}">${esc(ui.navGuides)}</a></li>
        <li><a href="${rel(p, R.privacy(lang))}">${esc(ui.privacy)}</a></li>
      </ul>
      <h3>${esc(ui.language)}</h3>
      <div class="footer-langs">${langSwitch}</div>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <p>${esc(fill(ui.footerDisclaimer, baseVars))}</p>
    <p>© ${new Date().getFullYear()} ${esc(site.brand)}</p>
  </div>
</footer>
<div class="mobile-bar">${waBtn(lang, procKey, ui.cta, 'btn btn-wa btn-block')}</div>
<a class="wa-float" href="${esc(wa(lang, procKey))}" target="_blank" rel="noopener" data-wa="${esc(procKey || 'general')}" aria-label="WhatsApp">${ICON_WA}</a>
<script>window.MV=${JSON.stringify(cfg)};</script>
<script src="${rel(p, 'assets/app.js')}" defer></script>
</body>
</html>`;
}

// ---------- sections ----------
function faqHtml(lang, faq, vars) {
  return `<div class="faq">${faq.map((f) => `<details><summary>${esc(fill(f.q, vars))}</summary><div class="faq-a"><p>${esc(fill(f.a, vars))}</p></div></details>`).join('')}</div>`;
}
function faqLd(faq, vars) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: fill(f.q, vars), acceptedAnswer: { '@type': 'Answer', text: fill(f.a, vars) } }))
  };
}
function breadcrumbLd(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })) };
}
function procCards(lang, p, exclude) {
  const c = content[lang];
  return `<div class="cards">${PROCS.filter((k) => k !== exclude).map((k, i) => {
    const pr = c.procedures[k];
    const price = priceText(lang, k);
    return `<a class="card proc-card" href="${rel(p, R.proc(lang, k))}" style="--i:${i}">
      <span class="proc-dot" aria-hidden="true"></span>
      <h3>${esc(pr.name)}</h3>
      <p>${esc(pr.short)}</p>
      <div class="card-foot"><span class="price">${price ? esc(price) : esc(c.ui.onRequest)}</span><span class="more">${esc(c.ui.learnMore)} <span class="arrow">→</span></span></div>
    </a>`;
  }).join('')}</div>`;
}
function includedList(lang, procKey) {
  const ui = content[lang].ui;
  const n = procKey ? prices[procKey]?.hotelNights : null;
  return `<ul class="checks">${ui.included.map((t) => {
    const txt = t.includes('{n}') ? (n ? fill(t, { n }) : ui.includedGeneric) : t;
    return `<li>${ICON_CHECK}<span>${esc(txt)}</span></li>`;
  }).join('')}<li class="optional">${ICON_PLANE}<span>${esc(ui.flightOptional)}</span></li></ul>`;
}
function ctaBand(lang, procKey) {
  const h = content[lang].home;
  return `<section class="cta-band"><div class="wrap cta-inner"><div><h2>${esc(h.ctaTitle)}</h2><p>${esc(h.ctaText)}</p></div>${waBtn(lang, procKey, content[lang].ui.cta, 'btn btn-wa btn-lg')}</div></section>`;
}
function orgLd() {
  return {
    '@context': 'https://schema.org', '@type': 'Organization', name: site.brand, url: SITE_URL + '/',
    logo: SITE_URL + '/assets/favicon.svg',
    contactPoint: [{ '@type': 'ContactPoint', telephone: '+' + site.whatsapp, contactType: 'customer service', availableLanguage: ['English', 'German', 'Arabic'] }]
  };
}

// ---------- pages ----------
const pages = [];
function addPage(lang, p, alternates, args) {
  pages.push({ path: p, lang, alternates, html: layout({ lang, path: p, alternates, ...args }) });
}
const altsFor = (fn) => Object.fromEntries(site.languages.map((l) => [l, fn(l)]));

for (const lang of site.languages) {
  const c = content[lang];
  const ui = c.ui;
  const h = c.home;

  // HOME
  {
    const p = R.home(lang);
    const hk = 'hair-transplant';
    const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow">${esc(h.eyebrow)}</p>
      <h1>${esc(h.h1)}</h1>
      <p class="lead">${esc(h.lead)}</p>
      <div class="hero-actions">
        ${waBtn(lang, null, ui.cta, 'btn btn-wa btn-lg')}
        <a class="btn btn-ghost btn-lg" href="${rel(p, R.prices(lang))}">${esc(ui.navPrices)}</a>
      </div>
      <ul class="trust">${h.trust.map((t) => `<li>${ICON_CHECK}<span>${esc(t)}</span></li>`).join('')}</ul>
    </div>
    <div class="hero-card" aria-hidden="true">
      <div class="pkg">
        <div class="pkg-head"><span class="pkg-tag">${esc(ui.allInclusive)}</span><h3>${esc(c.procedures[hk].name)}</h3>
        <div class="pkg-price">${esc(priceText(lang, hk) || ui.onRequest)}</div></div>
        ${includedList(lang, hk)}
      </div>
      <div class="pkg-float pkg-float-1">${ICON_WA}<span>${esc(ui.ctaShort)}</span></div>
    </div>
  </div>
</section>
<section class="section" id="treatments">
  <div class="wrap">
    <div class="section-head"><h2>${esc(h.treatmentsTitle)}</h2><p>${esc(h.treatmentsLead)}</p></div>
    ${procCards(lang, p)}
  </div>
</section>
<section class="section section-alt" id="how">
  <div class="wrap">
    <div class="section-head"><h2>${esc(h.stepsTitle)}</h2></div>
    <ol class="steps">${h.steps.map((s, i) => `<li><span class="step-n">${i + 1}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('')}</ol>
    <div class="center">${waBtn(lang, null, ui.cta, 'btn btn-wa btn-lg')}</div>
  </div>
</section>
<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>${esc(ui.includedTitle)}</h2>
      ${includedList(lang, null)}
    </div>
    <div>
      <h2>${esc(h.whyTitle)}</h2>
      <div class="why">${h.why.map((w) => `<div class="why-item"><h3>${esc(w.t)}</h3><p>${esc(w.d)}</p></div>`).join('')}</div>
    </div>
  </div>
</section>
<section class="section section-alt">
  <div class="wrap surgeon">
    <div><h2>${esc(ui.surgeonTitle)}</h2><p>${esc(ui.surgeonText)}</p><p class="muted">${esc(fill(ui.partnerText, baseVars))}</p></div>
    ${waBtn(lang, null, ui.cta, 'btn btn-wa')}
  </div>
</section>
<section class="section" id="faq">
  <div class="wrap narrow">
    <h2>${esc(ui.faqTitle)}</h2>
    ${faqHtml(lang, h.faq, baseVars)}
  </div>
</section>
${ctaBand(lang, null)}`;
    addPage(lang, p, altsFor(R.home), {
      title: fill(h.metaTitle, baseVars), desc: fill(h.metaDesc, baseVars), body,
      jsonld: [orgLd(), faqLd(h.faq, baseVars)]
    });
  }

  // PROCEDURES
  for (const k of PROCS) {
    const pr = c.procedures[k];
    const p = R.proc(lang, k);
    const vars = procVars(lang, k);
    const price = priceText(lang, k);
    const pz = prices[k] || {};
    const factKeys = ['duration', 'anesthesia', 'hospital', 'stay', 'work', 'result'];
    const body = `
<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="${rel(p, R.home(lang))}">${esc(ui.home)}</a><span>/</span><span>${esc(pr.name)}</span></nav>
<section class="proc-hero">
  <div class="wrap proc-hero-grid">
    <div>
      <h1>${esc(pr.h1)}</h1>
      ${pr.intro.map((t) => `<p class="lead">${esc(t)}</p>`).join('')}
      <div class="hero-actions">${waBtn(lang, k, ui.cta, 'btn btn-wa btn-lg')}</div>
    </div>
    <aside class="price-box">
      <span class="pkg-tag">${esc(ui.allInclusive)}</span>
      <div class="pkg-price">${esc(price || ui.onRequest)}</div>
      <p class="muted small">${esc(ui.priceNote)}</p>
      ${includedList(lang, k)}
      ${waBtn(lang, k, ui.cta, 'btn btn-wa btn-block')}
    </aside>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <h2>${esc(ui.factsTitle)}</h2>
    <dl class="facts">${factKeys.map((f) => `<div><dt>${esc(ui.facts[f])}</dt><dd>${esc(pr.facts[f])}</dd></div>`).join('')}</dl>
    <p class="muted small">${esc(ui.factsNote)}</p>
  </div>
</section>
<section class="section section-alt">
  <div class="wrap">
    <h2>${esc(ui.techniquesTitle)}</h2>
    <div class="tech">${pr.techniques.map((t) => `<div class="card"><h3>${esc(t.t)}</h3><p>${esc(t.d)}</p></div>`).join('')}</div>
  </div>
</section>
<section class="section">
  <div class="wrap two-col">
    <div>
      <h2>${esc(ui.idealTitle)}</h2>
      <ul class="checks">${pr.ideal.map((t) => `<li>${ICON_CHECK}<span>${esc(t)}</span></li>`).join('')}</ul>
    </div>
    <div>
      <h2>${esc(ui.timelineTitle)}</h2>
      <ol class="timeline">${pr.timeline.map((t) => `<li><strong>${esc(t.d)}</strong><span>${esc(t.t)}</span></li>`).join('')}</ol>
    </div>
  </div>
</section>
<section class="section section-alt">
  <div class="wrap surgeon">
    <div><h2>${esc(ui.surgeonTitle)}</h2><p>${esc(ui.surgeonText)}</p><p class="muted">${esc(fill(ui.partnerText, baseVars))}</p></div>
    ${waBtn(lang, k, ui.cta, 'btn btn-wa')}
  </div>
</section>
<section class="section">
  <div class="wrap narrow">
    <h2>${esc(ui.faqTitle)}</h2>
    ${faqHtml(lang, pr.faq, vars)}
  </div>
</section>
<section class="section section-alt">
  <div class="wrap">
    <h2>${esc(ui.otherTreatments)}</h2>
    ${procCards(lang, p, k)}
  </div>
</section>
${ctaBand(lang, k)}`;
    const ld = [faqLd(pr.faq, vars), breadcrumbLd([{ name: ui.home, path: R.home(lang) }, { name: pr.name, path: p }])];
    if (price) {
      ld.push({
        '@context': 'https://schema.org', '@type': 'Product', name: `${pr.h1} – ${ui.allInclusive}`, description: fill(pr.metaDesc, vars),
        brand: { '@type': 'Brand', name: site.brand },
        offers: { '@type': 'Offer', priceCurrency: 'EUR', price: String(pz.from), availability: 'https://schema.org/InStock', url: abs(p) }
      });
    }
    addPage(lang, p, altsFor((l) => R.proc(l, k)), {
      title: fill(pr.metaTitle, vars), desc: fill(pr.metaDesc, vars), body, jsonld: ld, procKey: k
    });
  }

  // PRICES
  {
    const p = R.prices(lang);
    const pp = c.pricesPage;
    const rows = PROCS.map((k) => {
      const pz = prices[k] || {};
      return `<tr><th scope="row"><a href="${rel(p, R.proc(lang, k))}">${esc(c.procedures[k].name)}</a></th><td class="num">${esc(priceText(lang, k) || ui.onRequest)}</td><td class="num">${esc(pz.hotelNights ?? '–')}</td><td class="num">${esc(pz.stayDays ?? '–')} ${esc(ui.days)}</td></tr>`;
    }).join('');
    const body = `
<section class="page-head"><div class="wrap narrow"><h1>${esc(pp.h1)}</h1><p class="lead">${esc(pp.lead)}</p></div></section>
<section class="section"><div class="wrap narrow">
  <div class="table-wrap"><table class="price-table"><thead><tr>${ui.pricesHeaders.map((x) => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
  <p class="muted small">${esc(ui.priceNote)}</p>
  <h2>${esc(ui.includedTitle)}</h2>
  ${includedList(lang, null)}
  <div class="center">${waBtn(lang, null, ui.cta, 'btn btn-wa btn-lg')}</div>
</div></section>
${ctaBand(lang, null)}`;
    addPage(lang, p, altsFor(R.prices), {
      title: fill(pp.metaTitle, baseVars), desc: fill(pp.metaDesc, baseVars), body,
      jsonld: [breadcrumbLd([{ name: ui.home, path: R.home(lang) }, { name: pp.h1, path: p }])]
    });
  }

  // PRIVACY
  {
    const p = R.privacy(lang);
    const pv = c.privacyPage;
    const body = `<section class="page-head"><div class="wrap narrow"><h1>${esc(pv.h1)}</h1></div></section>
<section class="section"><div class="wrap narrow prose">${fill(pv.html, baseVars)}
<p>${waBtn(lang, null, ui.cta, 'btn btn-wa')}</p></div></section>`;
    addPage(lang, p, altsFor(R.privacy), { title: fill(pv.metaTitle, baseVars), desc: fill(pv.metaTitle, baseVars), body });
  }

  // GUIDES index + articles
  {
    const p = R.guides(lang);
    const gp = c.guidesPage;
    const list = c.guides.map((g, i) => `<a class="card guide-card" href="${rel(p, R.guide(lang, i))}"><h3>${esc(g.title)}</h3><p>${esc(g.metaDesc)}</p><span class="more">${esc(ui.readMore)} <span class="arrow">→</span></span></a>`).join('');
    const body = `<section class="page-head"><div class="wrap narrow"><h1>${esc(gp.h1)}</h1><p class="lead">${esc(fill(gp.metaDesc, baseVars))}</p></div></section>
<section class="section"><div class="wrap narrow"><div class="guides">${list}</div></div></section>
<section class="section section-alt"><div class="wrap"><h2>${esc(c.home.treatmentsTitle)}</h2>${procCards(lang, p)}</div></section>
${ctaBand(lang, null)}`;
    addPage(lang, p, altsFor(R.guides), { title: fill(gp.metaTitle, baseVars), desc: fill(gp.metaDesc, baseVars), body });

    c.guides.forEach((g, i) => {
      const gpth = R.guide(lang, i);
      const vars = procVars(lang, g.procedure);
      const body = `
<nav class="crumbs wrap" aria-label="Breadcrumb"><a href="${rel(gpth, R.home(lang))}">${esc(ui.home)}</a><span>/</span><a href="${rel(gpth, p)}">${esc(gp.h1)}</a></nav>
<article class="section"><div class="wrap narrow prose">
<h1>${esc(g.title)}</h1>
${fill(g.html, vars)}
<div class="inline-cta"><div><strong>${esc(c.procedures[g.procedure].name)}</strong> · ${esc(priceText(lang, g.procedure) || ui.onRequest)}</div>${waBtn(lang, g.procedure, ui.cta, 'btn btn-wa')}</div>
<p><a href="${rel(gpth, R.proc(lang, g.procedure))}">${esc(c.procedures[g.procedure].h1)} →</a></p>
</div></article>
${ctaBand(lang, g.procedure)}`;
      const alts = Object.fromEntries(site.languages.filter((l) => content[l].guides[i]).map((l) => [l, R.guide(l, i)]));
      addPage(lang, gpth, alts, {
        title: `${g.title} | ${site.brand}`, desc: g.metaDesc, body, procKey: g.procedure,
        jsonld: [
          { '@context': 'https://schema.org', '@type': 'Article', headline: g.title, description: g.metaDesc, inLanguage: lang, author: { '@type': 'Organization', name: site.brand }, publisher: { '@type': 'Organization', name: site.brand }, mainEntityOfPage: abs(gpth) },
          breadcrumbLd([{ name: ui.home, path: R.home(lang) }, { name: gp.h1, path: p }, { name: g.title, path: gpth }])
        ]
      });
    });
  }
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const pg of pages) {
  const dir = path.join(OUT, pg.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), pg.html);
}
// assets
fs.cpSync(path.join(ROOT, 'src/assets'), path.join(OUT, 'assets'), { recursive: true });

// root: language redirect
const rootLinks = site.languages.map((l) => `<a href="${PREVIEW ? `${l}/index.html` : `${l}/`}" hreflang="${l}">${esc(content[l].label)}</a>`).join(' · ');
fs.writeFileSync(path.join(OUT, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(site.brand)} – Hair transplant & cosmetic surgery in Turkey</title>
<link rel="canonical" href="${abs('en/')}">
${site.languages.map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(R.home(l))}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE_URL}/">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<script>(function(){var L=${JSON.stringify(site.languages)},s=(navigator.languages||[navigator.language||'en']),t='${site.defaultLanguage}';for(var i=0;i<s.length;i++){var c=String(s[i]).slice(0,2).toLowerCase();if(L.indexOf(c)>-1){t=c;break;}}location.replace(t+'/${PREVIEW ? 'index.html' : ''}'+location.search);})();</script>
<style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#0f4c5c}a{color:#0f766e;font-weight:600}</style>
</head><body><p><strong>${esc(site.brand)}</strong> – ${rootLinks}</p></body></html>`);

// 404
fs.writeFileSync(path.join(OUT, '404.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>404 – ${esc(site.brand)}</title>
<style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#0f4c5c;text-align:center;padding:24px}a{display:inline-block;margin:6px;color:#fff;background:#15803d;padding:12px 18px;border-radius:999px;text-decoration:none;font-weight:600}</style>
</head><body><div><h1>404</h1>
${site.languages.map((l) => `<p>${esc(content[l].ui.notFoundText)}</p>`).join('')}
<p>${site.languages.map((l) => `<a class="home" data-l="${l}" href="${SITE_URL}/${l}/">${esc(content[l].ui.backHome)}</a>`).join('')}</p>
<p><a href="https://wa.me/${site.whatsapp}">WhatsApp ${esc(site.phoneDisplay)}</a></p></div>
<script>(function(){var h=location.hostname;if(/github\\.io$/.test(h)){var b='/'+(location.pathname.split('/')[1]||'')+'/';document.querySelectorAll('a.home').forEach(function(a){a.href=b+a.dataset.l+'/';});}else if(h!==${JSON.stringify(new URL(SITE_URL).hostname)}){document.querySelectorAll('a.home').forEach(function(a){a.href='/'+a.dataset.l+'/';});}})();</script>
</body></html>`);

// sitemap + robots
const today = new Date().toISOString().slice(0, 10);
const sm = pages.map((pg) => `<url><loc>${abs(pg.path)}</loc><lastmod>${today}</lastmod>${Object.entries(pg.alternates).map(([l, ap]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(ap)}"/>`).join('')}</url>`).join('\n');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sm}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
if (process.env.CNAME) fs.writeFileSync(path.join(OUT, 'CNAME'), process.env.CNAME + '\n');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

console.log(`Built ${pages.length} pages → ${path.relative(ROOT, OUT)}${PREVIEW ? ' (preview links)' : ''}`);
