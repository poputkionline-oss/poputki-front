const BASE = process.env.BACKEND_API_URL || 'https://poputki-backend-9dv6.onrender.com/api';

export async function fetchRoutes() {
    const res = await fetch(`${BASE}/public/seo/bus-routes`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`backend ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
}
