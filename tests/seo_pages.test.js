import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderRoutePage, renderHubPage, renderNotFound, esc, formatDuration } from '../api/_lib/seoPages.js';

const route = {
    slug: 'dushanbe-khujand', from: 'Душанбе', to: 'Худжанд', trips_count: 9, upcoming_count: 3, min_price: 120,
    currency: 'TJS', typical_duration_minutes: 320, departure_times: ['08:00', '20:00'], carriers: ['Alfa <b>'],
    next_departure: { date: '2026-12-14', time: '08:00' }
};

describe('seo pages', () => {
    it('route page has canonical, single H1, indexable robots, JSON-LD, escaped data', () => {
        const html = renderRoutePage(route, [route, { ...route, slug: 'dushanbe-bishkek', to: 'Бишкек' }]);
        assert.match(html, /<link rel="canonical" href="https:\/\/www\.poputki\.online\/bus\/dushanbe-khujand">/);
        assert.equal((html.match(/<h1>/g) || []).length, 1);
        assert.match(html, /name="robots" content="index,follow"/);
        assert.match(html, /FAQPage/);
        assert.match(html, /от 120 сомони/);
        assert.match(html, /5 ч 20 мин/);
        assert.ok(!html.includes('<b>'));
        assert.match(html, /href="\/bus\/dushanbe-bishkek"/);
        assert.match(html, /\/search\?tab=buses&amp;from=/);
    });
    it('hub lists routes; not-found is noindex', () => {
        assert.match(renderHubPage([route]), /href="\/bus\/dushanbe-khujand"/);
        assert.match(renderNotFound(), /noindex,nofollow/);
    });
    it('helpers', () => {
        assert.equal(esc('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
        assert.equal(formatDuration(60), '1 ч');
        assert.equal(formatDuration(0), null);
    });
});
