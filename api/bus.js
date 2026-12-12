import { fetchRoutes } from './_lib/backend.js';
import { renderHubPage, renderRoutePage, renderNotFound } from './_lib/seoPages.js';

const CACHE = 'public, s-maxage=3600, stale-while-revalidate=86400';

export default async function handler(req, res) {
    let routes;
    try {
        routes = await fetchRoutes();
    } catch (e) {
        // Never cache or 404 on a backend failure (Render cold start / outage).
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Retry-After', '120');
        res.status(503).setHeader('Content-Type', 'text/plain; charset=utf-8').send('Temporarily unavailable');
        return;
    }
    const slug = String(req.query?.slug || '').toLowerCase();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (!slug) {
        res.setHeader('Cache-Control', CACHE);
        res.status(200).send(renderHubPage(routes));
        return;
    }
    const route = routes.find(r => r.slug === slug);
    if (!route) {
        res.setHeader('Cache-Control', 'public, s-maxage=300');
        res.setHeader('X-Robots-Tag', 'noindex');
        res.status(404).send(renderNotFound());
        return;
    }
    res.setHeader('Cache-Control', CACHE);
    res.status(200).send(renderRoutePage(route, routes));
}
