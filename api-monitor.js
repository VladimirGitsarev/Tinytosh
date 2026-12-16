const MONITOR_LAT = 51.5074;
const MONITOR_LON = -0.1278;
const MONITOR_COUNTRY = 'GB';
const MONITOR_TIMEZONE = 'Europe/London';
const MONITOR_TIMEOUT_MS = 15000;
const MONITOR_REFRESH_MS = 5 * 60 * 1000;

const HTTP_STATUS_NAMES = {
    400: 'Bad Request', 401: 'Unauthorized', 402: 'Payment Required', 403: 'Forbidden', 404: 'Not Found',
    408: 'Request Timeout', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway',
    503: 'Service Unavailable', 504: 'Gateway Timeout'
};

const monitorYear = new Date().getFullYear();
const monitorToday = new Date().toISOString().slice(0, 10);

// mode 'full': a real request with London as the location, the response is read and validated.
// mode 'reach': the API doesn't allow browser requests (no CORS / HTTP only), so only "did the server answer" is checked.
const API_ENDPOINTS = [
    { screen: '📍 Location', host: 'ip-api.com', mode: 'reach',
      url: 'https://ip-api.com/json/' },
    { screen: '📅 Calendar', host: 'date.nager.at', mode: 'full',
      url: `https://date.nager.at/api/v3/PublicHolidays/${monitorYear}/${MONITOR_COUNTRY}`,
      isValid: d => Array.isArray(d) && d.length > 0 },
    { screen: '🌤️ Weather', host: 'api.open-meteo.com', mode: 'full',
      url: `https://api.open-meteo.com/v1/forecast?latitude=${MONITOR_LAT}&longitude=${MONITOR_LON}&current=temperature_2m,weather_code`,
      isValid: d => d.current && d.current.temperature_2m !== undefined },
    { screen: '🍃 Air Quality', host: 'air-quality-api.open-meteo.com', mode: 'full',
      url: `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${MONITOR_LAT}&longitude=${MONITOR_LON}&current=pm2_5,pm10`,
      isValid: d => d.current && d.current.pm10 !== undefined },
    { screen: '☀️ Daylight', host: 'api.sunrise-sunset.org', mode: 'full',
      url: `https://api.sunrise-sunset.org/json?lat=${MONITOR_LAT}&lng=${MONITOR_LON}&tzid=${MONITOR_TIMEZONE}`,
      isValid: d => d.status === 'OK' && d.results },
    { screen: '🌑 Moon', host: 'aa.usno.navy.mil', mode: 'full',
      url: `https://aa.usno.navy.mil/api/rstt/oneday?date=${monitorToday}&coords=${MONITOR_LAT},${MONITOR_LON}&tz=0`,
      isValid: d => d.properties && d.properties.data && d.properties.data.curphase },
    { screen: '🛰️ ISS Tracker', host: 'api.wheretheiss.at', mode: 'full',
      url: 'https://api.wheretheiss.at/v1/satellites/25544',
      isValid: d => d.latitude !== undefined },
    { screen: '🛰️ ISS Tracker', host: 'api.wheretheiss.at (country)', mode: 'full',
      url: `https://api.wheretheiss.at/v1/coordinates/${MONITOR_LAT},${MONITOR_LON}`,
      isValid: d => d.country_code !== undefined },
    { screen: '🛩️ Flight Radar', host: 'opendata.adsb.fi', mode: 'reach',
      url: `https://opendata.adsb.fi/api/v3/lat/${MONITOR_LAT}/lon/${MONITOR_LON}/dist/25` },
    { screen: '🛩️ Flight Radar', host: 'api.adsb.lol (routes)', mode: 'reach',
      url: 'https://api.adsb.lol/api/0/routeset' },
    { screen: '🛩️ Flight Radar', host: 'api.adsbdb.com', mode: 'full',
      url: 'https://api.adsbdb.com/v0/aircraft/4CA87C',
      isValid: d => d.response && d.response.aircraft },
    { screen: '🌍 Population', host: 'api.worldbank.org', mode: 'full',
      url: 'https://api.worldbank.org/v2/country/WLD/indicator/SP.POP.TOTL?format=json&mrnev=1',
      isValid: d => Array.isArray(d) && Array.isArray(d[1]) && d[1].length > 0 },
    { screen: '📊 Stock', host: 'query1.finance.yahoo.com', mode: 'reach',
      url: 'https://query1.finance.yahoo.com/v8/finance/chart/AAPL' },
    { screen: '📊 Stock', host: 'query2.finance.yahoo.com', mode: 'reach',
      url: 'https://query2.finance.yahoo.com/v8/finance/chart/AAPL' },
    { screen: '📈 Crypto', host: 'api.coinlore.net', mode: 'full',
      url: 'https://api.coinlore.net/api/ticker/?id=90',
      isValid: d => Array.isArray(d) && d[0] && d[0].price_usd !== undefined },
    { screen: '💱 Currency', host: 'cdn.jsdelivr.net (currency-api)', mode: 'full',
      url: 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json',
      isValid: d => d.usd && d.usd.eur !== undefined },
    { screen: '💱 Currency', host: 'latest.currency-api.pages.dev', mode: 'full',
      url: 'https://latest.currency-api.pages.dev/v1/currencies/usd.min.json',
      isValid: d => d.usd && d.usd.eur !== undefined },
];

const monitorRows = document.getElementById('api-monitor-rows');
const monitorSummary = document.getElementById('api-monitor-summary');
const monitorCheckAll = document.getElementById('api-check-all');
const monitorResults = new Array(API_ENDPOINTS.length).fill(null);
let monitorLastRun = 0;

async function checkEndpoint(endpoint) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), MONITOR_TIMEOUT_MS);
    const startedAt = performance.now();
    const elapsed = () => Math.round(performance.now() - startedAt) + ' ms';

    const checkReachable = async (suffix) => {
        await fetch(endpoint.url, { mode: 'no-cors', cache: 'no-store', signal: controller.signal });
        return { ok: true, text: 'Server reachable · ' + elapsed() + suffix };
    };

    try {
        if (endpoint.mode === 'reach') return await checkReachable('');

        let response;
        try {
            response = await fetch(endpoint.url, { cache: 'no-store', signal: controller.signal });
        } catch (e) {
            // A browser-blocked (CORS) response and a dead server both surface as TypeError: retry opaquely to tell them apart
            if (e.name !== 'TypeError') throw e;
            return await checkReachable(' (full check blocked by browser)');
        }
        if (!response.ok) {
            const name = HTTP_STATUS_NAMES[response.status];
            return { ok: false, text: `HTTP ${response.status}` + (name ? ` (${name})` : '') + ' · ' + elapsed() };
        }

        let data;
        try {
            data = await response.json();
        } catch (e) {
            return { ok: false, text: 'Invalid JSON · ' + elapsed() };
        }
        if (!endpoint.isValid(data)) return { ok: false, text: 'Unexpected response · ' + elapsed() };
        return { ok: true, text: 'HTTP 200 · ' + elapsed() };
    } catch (e) {
        if (e.name === 'AbortError') return { ok: false, text: `Timed out after ${MONITOR_TIMEOUT_MS / 1000} s` };
        return { ok: false, text: 'Unreachable' };
    } finally {
        clearTimeout(timer);
    }
}

function renderMonitorRows() {
    let html = '';
    API_ENDPOINTS.forEach((endpoint, i) => {
        const firstOfScreen = i === 0 || API_ENDPOINTS[i - 1].screen !== endpoint.screen;
        const modeLabel = endpoint.mode === 'full' ? 'Full request' : 'Reachability only';
        html += `<tr>
            <td class="api-screen">${firstOfScreen ? endpoint.screen : ''}</td>
            <td><span class="api-endpoint">${endpoint.host}</span><span class="api-mode">${modeLabel}</span></td>
            <td><span class="api-status" id="api-status-${i}"><span class="api-dot"></span><span class="api-status-text">Not checked</span></span></td>
            <td class="api-action"><button type="button" class="btn btn-small" data-endpoint="${i}">Check</button></td>
        </tr>`;
    });
    monitorRows.innerHTML = html;
}

function setRowStatus(i, state, text) {
    const status = document.getElementById(`api-status-${i}`);
    status.className = 'api-status ' + state;
    status.querySelector('.api-status-text').textContent = text;
}

function renderMonitorSummary() {
    const checked = monitorResults.filter(r => r !== null);
    if (checked.length === 0) {
        monitorSummary.textContent = 'Checking…';
        return;
    }
    const up = checked.filter(r => r.ok).length;
    const time = new Date(monitorLastRun).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    monitorSummary.textContent = `${up}/${API_ENDPOINTS.length} up · checked ${time}`;
    monitorSummary.classList.toggle('has-errors', up < checked.length);
}

async function runCheck(i) {
    const button = monitorRows.querySelector(`button[data-endpoint="${i}"]`);
    button.disabled = true;
    setRowStatus(i, 'checking', 'Checking…');

    const result = await checkEndpoint(API_ENDPOINTS[i]);
    monitorResults[i] = result;
    monitorLastRun = Date.now();
    setRowStatus(i, result.ok ? 'ok' : 'error', result.text);
    button.disabled = false;
    renderMonitorSummary();
}

async function runAllChecks() {
    monitorCheckAll.disabled = true;
    await Promise.all(API_ENDPOINTS.map((_, i) => runCheck(i)));
    monitorCheckAll.disabled = false;
}

renderMonitorRows();
monitorRows.addEventListener('click', e => {
    const button = e.target.closest('button[data-endpoint]');
    if (button) runCheck(Number(button.dataset.endpoint));
});
monitorCheckAll.addEventListener('click', runAllChecks);

setInterval(() => { if (!document.hidden) runAllChecks(); }, MONITOR_REFRESH_MS);
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - monitorLastRun > MONITOR_REFRESH_MS) runAllChecks();
});
runAllChecks();
