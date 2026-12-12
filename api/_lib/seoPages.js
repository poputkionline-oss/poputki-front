// Pure HTML/XML renderers for prerendered SEO pages (no I/O). Used by Vercel
// functions in /api. All dynamic values are escaped; data comes from the
// aggregate-only backend endpoint /api/public/seo/bus-routes.

export const SITE_ORIGIN = 'https://www.poputki.online';
const OG_IMAGE = `${SITE_ORIGIN}/og-default.png`;

export function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function jsonLd(obj) {
    return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export function formatDuration(min) {
    const m = Number(min);
    if (!m || m < 1) return null;
    const h = Math.floor(m / 60), r = m % 60;
    return [h ? `${h} ч` : '', r ? `${r} мин` : ''].filter(Boolean).join(' ');
}

export function searchUrl(route) {
    const q = new URLSearchParams({ tab: 'buses', from: route.from, to: route.to });
    return `/search?${q.toString()}`;
}

function shell({ title, description, canonicalPath, robots = 'index,follow', body, ld = [] }) {
    const url = `${SITE_ORIGIN}${canonicalPath}`;
    return `<!doctype html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${esc(url)}">
<link rel="icon" type="image/png" href="/logo-itself.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="ru_RU">
<meta property="og:site_name" content="POPUTKI.ONLINE">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${OG_IMAGE}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${OG_IMAGE}">
${ld.map(o => `<script type="application/ld+json">${jsonLd(o)}</script>`).join('\n')}
<style>
body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;background:#fff;line-height:1.6}
main{max-width:760px;margin:0 auto;padding:24px 16px 56px}
nav.crumbs{font-size:14px;color:#64748b;margin-bottom:16px}nav.crumbs a{color:#64748b}
h1{font-size:30px;line-height:1.2;margin:0 0 12px}h2{font-size:21px;margin:32px 0 8px}
.cta{display:inline-block;margin:16px 0;padding:14px 28px;background:linear-gradient(90deg,#f59e0b,#f97316);color:#fff;font-weight:700;border-radius:14px;text-decoration:none}
ul.times{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0}ul.times li{background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;padding:4px 12px;font-weight:600}
a{color:#c2410c}footer{border-top:1px solid #e2e8f0;margin-top:40px;padding-top:16px;font-size:14px;color:#64748b}
ul.links{columns:2;padding-left:18px}
</style>
</head>
<body>
<main>
${body}
<footer><a href="/">POPUTKI.ONLINE</a> · <a href="/bus">Все автобусные маршруты</a> · <a href="/terms">Условия использования</a></footer>
</main>
</body>
</html>`;
}

function crumbsLd(items) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_ORIGIN}${it.path}` }))
    };
}

export function renderRoutePage(route, allRoutes = []) {
    const { from, to } = route;
    const dur = formatDuration(route.typical_duration_minutes);
    const price = route.min_price ? `от ${Math.round(route.min_price)} сомони` : null;
    const title = `Автобус ${from} — ${to}: расписание и билеты онлайн`;
    const facts = [price && `Билеты ${price}`, dur && `в пути около ${dur}`].filter(Boolean).join(', ');
    const description = `Автобусы ${from} — ${to}: ${facts ? facts + '. ' : ''}Выберите рейс и место онлайн на POPUTKI.ONLINE.`.slice(0, 200);
    const path = `/bus/${route.slug}`;

    const faq = [];
    if (price) faq.push([`Сколько стоит билет на автобус ${from} — ${to}?`, `Билеты на автобус ${from} — ${to} стоят ${price}. Точная цена зависит от рейса, перевозчика и выбранного места.`]);
    if (dur) faq.push([`Сколько ехать по маршруту ${from} — ${to}?`, `В среднем в пути около ${dur}.`]);
    if (route.departure_times.length) faq.push([`Во сколько отправляются автобусы ${from} — ${to}?`, `Рейсы отправляются, например, в ${route.departure_times.join(', ')}. Актуальное расписание смотрите в поиске.`]);

    const related = allRoutes.filter(r => r.slug !== route.slug && (r.from === from || r.to === to || r.from === to || r.to === from)).slice(0, 8);

    const body = `<nav class="crumbs"><a href="/">Главная</a> › <a href="/bus">Автобусные маршруты</a> › ${esc(from)} — ${esc(to)}</nav>
<h1>Автобус ${esc(from)} — ${esc(to)}</h1>
<p>Билеты на автобус ${esc(from)} — ${esc(to)} онлайн. ${facts ? esc(facts.charAt(0).toUpperCase() + facts.slice(1)) + '. ' : ''}Выбирайте рейс, место и бронируйте на POPUTKI.ONLINE.</p>
<a class="cta" href="${esc(searchUrl(route))}">Найти рейсы ${esc(from)} — ${esc(to)}</a>
${route.next_departure ? `<p>Ближайший рейс: <strong>${esc(route.next_departure.date)}${route.next_departure.time ? ' в ' + esc(route.next_departure.time) : ''}</strong>.</p>` : ''}
${route.departure_times.length ? `<h2>Время отправления</h2><ul class="times">${route.departure_times.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p>Расписание может меняться — актуальные рейсы показаны в поиске.</p>` : ''}
${route.carriers.length ? `<h2>Перевозчики</h2><p>На направлении работают: ${route.carriers.map(esc).join(', ')}.</p>` : ''}
${faq.length ? `<h2>Частые вопросы</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}` : ''}
${related.length ? `<h2>Другие направления</h2><ul class="links">${related.map(r => `<li><a href="/bus/${esc(r.slug)}">${esc(r.from)} — ${esc(r.to)}</a></li>`).join('')}</ul>` : ''}`;

    const ld = [crumbsLd([{ name: 'Главная', path: '/' }, { name: 'Автобусные маршруты', path: '/bus' }, { name: `${from} — ${to}`, path }])];
    if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
    return shell({ title, description, canonicalPath: path, body, ld });
}

export function renderHubPage(routes) {
    const title = 'Автобусные маршруты Таджикистан — Россия: расписание и билеты';
    const description = 'Автобусные маршруты из Таджикистана в Россию и обратно: цены, время в пути и расписание. Выберите направление и купите билет онлайн.';
    const body = `<nav class="crumbs"><a href="/">Главная</a> › Автобусные маршруты</nav>
<h1>Автобусные маршруты</h1>
<p>Выберите направление, чтобы посмотреть расписание, цены и купить билет онлайн.</p>
<ul class="links">${routes.map(r => `<li><a href="/bus/${esc(r.slug)}">${esc(r.from)} — ${esc(r.to)}</a>${r.min_price ? ` <small>от ${Math.round(r.min_price)} сомони</small>` : ''}</li>`).join('')}</ul>
<a class="cta" href="/search?tab=buses">Поиск автобусов</a>`;
    return shell({ title, description, canonicalPath: '/bus', body, ld: [crumbsLd([{ name: 'Главная', path: '/' }, { name: 'Автобусные маршруты', path: '/bus' }])] });
}

export function renderNotFound() {
    return shell({
        title: 'Маршрут не найден — POPUTKI.ONLINE', description: 'Такого маршрута нет.', canonicalPath: '/bus', robots: 'noindex,nofollow',
        body: '<h1>Маршрут не найден</h1><p>Такого направления пока нет. <a href="/bus">Посмотреть все маршруты</a></p>'
    });
}

export function renderSitemap(routes) {
    const urls = ['/', '/terms', '/bus', ...routes.map(r => `/bus/${r.slug}`)];
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE_ORIGIN}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
}
