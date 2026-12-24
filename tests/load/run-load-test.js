const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const REPORTS_DIR = path.resolve(__dirname, '../reports');
const CONNECTIONS = Number(process.env.LOAD_CONNECTIONS || 20);
const DURATION_MS = Number(process.env.LOAD_DURATION || 2) * 1000;
const USE_MOCK = process.env.LOAD_USE_MOCK !== 'false';
const WEB_BASE_URL = process.env.WEB_LOAD_URL || 'http://127.0.0.1:4173';

const BACKEND_ENDPOINTS = [
  {
    category: 'Backend API',
    name: 'POST login.php',
    path: '/login.php',
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'email=kaviya@gmail.com&password=12345678',
  },
  {
    category: 'Backend API',
    name: 'POST signup.php',
    path: '/signup.php',
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'full_name=LoadTest&email=load@gmail.com&password=Dogzy123!&mobile=9999999999&pet_name=Buddy&pet_age=2&pet_breed=Beagle&pet_weight=12',
  },
  {
    category: 'Backend API',
    name: 'POST get_Profile.php',
    path: '/get_Profile.php',
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'email=kaviya@gmail.com',
  },
  {
    category: 'Backend API',
    name: 'GET get_diet_plan.php',
    path: '/get_diet_plan.php?breed=Golden%20Retriever',
    method: 'GET',
  },
  {
    category: 'Backend API',
    name: 'GET get_health_records.php',
    path: '/get_health_records.php?email=kaviya@gmail.com',
    method: 'GET',
  },
  {
    category: 'Backend API',
    name: 'POST save_health_record.php',
    path: '/save_health_record.php',
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'email=kaviya@gmail.com&disease_name=Healthy&likelihood=98&symptoms=[]&precautions=[]',
  },
  {
    category: 'Backend API',
    name: 'POST update_profile.php',
    path: '/update_profile.php',
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'email=kaviya@gmail.com&full_name=Kaviya&mobile=9876543210&pet_name=Buddy&pet_age=3&pet_weight=18&pet_breed=Golden%20Retriever',
  },
  {
    category: 'Backend API',
    name: 'POST forgot_password.php',
    path: '/forgot_password.php',
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'email=kaviya@gmail.com&new_password=Dogzy2026!',
  },
];

const WEBSITE_TARGETS = [
  { category: 'Website', name: 'GET /Dogzy_app/ (Web Index)', path: '/Dogzy_app/', method: 'GET' },
  { category: 'Website', name: 'GET /Dogzy_app/assets/Logo.png', path: '/Dogzy_app/assets/Logo.png', method: 'GET' },
  { category: 'Website', name: 'GET /Dogzy_app/assets/Background.png', path: '/Dogzy_app/assets/Background.png', method: 'GET' },
  { category: 'Website', name: 'GET /Dogzy_app/assets/Golden Retriever.jpeg', path: '/Dogzy_app/assets/Golden%20Retriever.jpeg', method: 'GET' },
  { category: 'Website', name: 'GET /Dogzy_app/assets/Labrador retriever.jpeg', path: '/Dogzy_app/assets/Labrador%20retriever.jpeg', method: 'GET' },
  { category: 'Website', name: 'GET /Dogzy_app/assets/Pug.jpeg', path: '/Dogzy_app/assets/Pug.jpeg', method: 'GET' },
];

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Number(sorted[idx].toFixed(2));
}

function sendRequest(targetUrl, ep, agent) {
  return new Promise((resolve) => {
    const start = process.hrtime.bigint();
    const req = http.request(
      targetUrl,
      {
        method: ep.method,
        headers: ep.headers || {},
        agent,
      },
      (res) => {
        res.resume();
        res.on('end', () => {
          const ms = Number(process.hrtime.bigint() - start) / 1e6;
          resolve({ ok: res.statusCode >= 200 && res.statusCode < 400, ms });
        });
      }
    );
    req.on('error', () => {
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      resolve({ ok: false, ms });
    });
    if (ep.body) req.write(ep.body);
    req.end();
  });
}

async function runSingle(baseUrl, ep) {
  const agent = new http.Agent({ keepAlive: true, maxSockets: CONNECTIONS });
  const targetUrl = `${baseUrl}${ep.path}`;
  const latencies = [];
  let errors = 0;
  let total = 0;
  const endAt = Date.now() + DURATION_MS;

  const workers = Array.from({ length: CONNECTIONS }, async () => {
    while (Date.now() < endAt) {
      const { ok, ms } = await sendRequest(targetUrl, ep, agent);
      total += 1;
      if (!ok) errors += 1;
      latencies.push(ms);
    }
  });

  await Promise.all(workers);
  agent.destroy();
  latencies.sort((a, b) => a - b);

  return {
    category: ep.category,
    name: ep.name,
    requestsTotal: total,
    rpsAvg: total / (DURATION_MS / 1000),
    latencyP50: percentile(latencies, 50),
    latencyP95: percentile(latencies, 95),
    latencyP99: percentile(latencies, 99),
    errors,
  };
}

function buildHtmlReport(results, apiBaseUrl, webBaseUrl) {
  const rows = results
    .map(
      (r) => `
      <tr>
        <td><span class="cat">${r.category}</span></td>
        <td><strong>${r.name}</strong></td>
        <td>${r.requestsTotal.toLocaleString()}</td>
        <td>${r.rpsAvg.toFixed(1)} req/s</td>
        <td>${r.latencyP50} ms</td>
        <td>${r.latencyP95} ms</td>
        <td>${r.latencyP99} ms</td>
        <td>${r.errors}</td>
        <td><span class="badge ${r.errors === 0 ? 'ok' : 'fail'}">${r.errors === 0 ? 'PASS' : 'FAIL'}</span></td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Dogzy Website &amp; Backend Load Test Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: linear-gradient(135deg,#d6f2ff,#e0e8fc,#ebdbfc); margin: 0; padding: 32px; color: #111827; }
    .card { max-width: 1120px; margin: 0 auto; background: rgba(255,255,255,0.72); backdrop-filter: blur(18px); border: 1px solid #fff; border-radius: 24px; padding: 28px; box-shadow: 0 12px 32px rgba(0,0,0,0.06); }
    h1 { margin: 0 0 6px; font-size: 26px; }
    .meta { color: #5b6475; font-size: 13px; margin-bottom: 22px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid rgba(0,0,0,0.08); }
    th { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #5b6475; }
    .cat { padding: 3px 9px; border-radius: 9999px; font-size: 11px; font-weight: 600; background: rgba(107,66,235,0.12); color: #6b42eb; }
    .badge { padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; }
    .ok { background: rgba(20,184,153,0.16); color: #0f766e; }
    .fail { background: rgba(239,68,68,0.16); color: #b91c1c; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Dogzy Website &amp; Backend Load Test Report</h1>
    <div class="meta">Web: ${webBaseUrl} &bull; API: ${apiBaseUrl} &bull; Concurrency: ${CONNECTIONS} connections &bull; Duration: ${DURATION_MS / 1000}s/target &bull; Generated: ${new Date().toISOString()}</div>
    <table>
      <thead>
        <tr>
          <th>Category</th>
          <th>Target</th>
          <th>Total Requests</th>
          <th>Avg RPS</th>
          <th>p50</th>
          <th>p95</th>
          <th>p99</th>
          <th>Errors</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
</body>
</html>`;
}

async function startChildMock(port) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(__dirname, 'mock-php-router.js')], {
      env: { ...process.env, MOCK_PORT: String(port) },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    child.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('listening')) resolve(child);
    });
    child.stderr.on('data', (err) => console.error(err.toString()));
    child.on('error', reject);
  });
}

async function main() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  let mockProc = null;
  let apiBaseUrl = process.env.LOAD_BASE_URL || 'http://127.0.0.1:8089';

  if (USE_MOCK && !process.env.LOAD_BASE_URL) {
    mockProc = await startChildMock(8089);
    apiBaseUrl = 'http://127.0.0.1:8089';
  }

  const summary = [];
  let hasErrors = false;

  try {
    if (process.env.SKIP_WEB_LOAD !== 'true') {
      for (const target of WEBSITE_TARGETS) {
        const item = await runSingle(WEB_BASE_URL, target);
        if (item.errors > 0) hasErrors = true;
        summary.push(item);
        console.log(
          `[Website] ${item.name}: ${item.requestsTotal} reqs | ${item.rpsAvg.toFixed(1)} req/s | p50=${item.latencyP50}ms | p95=${item.latencyP95}ms | p99=${item.latencyP99}ms | errors=${item.errors}`
        );
      }
    }

    for (const ep of BACKEND_ENDPOINTS) {
      const item = await runSingle(apiBaseUrl, ep);
      if (item.errors > 0) hasErrors = true;
      summary.push(item);
      console.log(
        `[Backend] ${item.name}: ${item.requestsTotal} reqs | ${item.rpsAvg.toFixed(1)} req/s | p50=${item.latencyP50}ms | p95=${item.latencyP95}ms | p99=${item.latencyP99}ms | errors=${item.errors}`
      );
    }
  } finally {
    if (mockProc) mockProc.kill();
  }

  fs.writeFileSync(
    path.join(REPORTS_DIR, 'load-report.json'),
    JSON.stringify(
      {
        webBaseUrl: WEB_BASE_URL,
        apiBaseUrl,
        connections: CONNECTIONS,
        duration: DURATION_MS / 1000,
        results: summary,
      },
      null,
      2
    )
  );
  fs.writeFileSync(path.join(REPORTS_DIR, 'load-report.html'), buildHtmlReport(summary, apiBaseUrl, WEB_BASE_URL));

  if (hasErrors) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
