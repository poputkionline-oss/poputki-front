import { fetchRoutes } from './_lib/backend.js';
import { renderSitemap } from './_lib/seoPages.js';

export default async function handler(req, res) {
    let routes = [];
    try {
        routes = await fetchRoutes();
    } catch (e) {
        // Degrade to the static pages; short cache so it recovers quickly.
        res.setHeader('Cache-Control', 'public, s-maxage=300');
    }
    if (!res.getHeader('Cache-Control')) res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(renderSitemap(routes));
}
