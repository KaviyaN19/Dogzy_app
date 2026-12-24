const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const REPORTS_DIR = path.resolve(__dirname, 'reports');

function readJsonSafe(filename) {
  const fullPath = path.join(REPORTS_DIR, filename);
  if (!fs.existsSync(fullPath)) return null;
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

function flattenMochaTests(suite, parentTitle = '', rows = []) {
  if (!suite) return rows;
  const currentSuite = parentTitle && suite.title ? `${parentTitle} > ${suite.title}` : suite.title || parentTitle;

  for (const t of suite.tests || []) {
    rows.push({
      Suite: currentSuite || 'Root',
      'Test Case Name': t.title,
      Status: t.state ? t.state.toUpperCase() : t.pass ? 'PASSED' : 'FAILED',
      'Duration (ms)': t.duration ?? 0,
      Error: t.err && t.err.message ? t.err.message : '',
    });
  }

  for (const child of suite.suites || []) {
    flattenMochaTests(child, currentSuite, rows);
  }
  return rows;
}

function extractMochaRows(report) {
  if (!report || !Array.isArray(report.results)) return [];
  const rows = [];
  for (const r of report.results) {
    flattenMochaTests(r, '', rows);
  }
  return rows;
}

function main() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });

  const selenium = readJsonSafe('selenium-report.json');
  const appium = readJsonSafe('appium-report.json');
  const load = readJsonSafe('load-report.json');

  const webLoadResults = (load?.results || []).filter((r) => r.category === 'Website');
  const apiLoadResults = (load?.results || []).filter((r) => r.category !== 'Website');

  const wb = XLSX.utils.book_new();

  // 1. Summary Sheet
  const summaryRows = [
    {
      Suite: 'Selenium WebDriver (Web UI)',
      Total: selenium?.stats?.tests ?? 0,
      Passed: selenium?.stats?.passes ?? 0,
      Failed: selenium?.stats?.failures ?? 0,
      'Pass %': selenium?.stats?.passPercent ?? 0,
      'Duration (s)': selenium?.stats ? Number((selenium.stats.duration / 1000).toFixed(2)) : 0,
    },
    {
      Suite: 'Appium XCUITest (iOS App)',
      Total: appium?.stats?.tests ?? 0,
      Passed: appium?.stats?.passes ?? 0,
      Failed: appium?.stats?.failures ?? 0,
      'Pass %': appium?.stats?.passPercent ?? 0,
      'Duration (s)': appium?.stats ? Number((appium.stats.duration / 1000).toFixed(2)) : 0,
    },
    {
      Suite: 'Website Load Test (React + Assets)',
      Total: webLoadResults.length,
      Passed: webLoadResults.filter((r) => r.errors === 0).length,
      Failed: webLoadResults.filter((r) => r.errors > 0).length,
      'Pass %': webLoadResults.length
        ? Number(((webLoadResults.filter((r) => r.errors === 0).length / webLoadResults.length) * 100).toFixed(1))
        : 0,
      'Duration (s)': load ? load.duration * webLoadResults.length : 0,
    },
    {
      Suite: 'Backend PHP API Load Test',
      Total: apiLoadResults.length,
      Passed: apiLoadResults.filter((r) => r.errors === 0).length,
      Failed: apiLoadResults.filter((r) => r.errors > 0).length,
      'Pass %': apiLoadResults.length
        ? Number(((apiLoadResults.filter((r) => r.errors === 0).length / apiLoadResults.length) * 100).toFixed(1))
        : 0,
      'Duration (s)': load ? load.duration * apiLoadResults.length : 0,
    },
  ];
  const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

  // 2. Selenium Sheet (All 311 Test Case Names)
  const seleniumRows = extractMochaRows(selenium);
  const wsSelenium = XLSX.utils.json_to_sheet(
    seleniumRows.length ? seleniumRows : [{ Note: 'No selenium-report.json found' }]
  );
  XLSX.utils.book_append_sheet(wb, wsSelenium, 'Selenium Web Tests');

  // 3. Appium Sheet (All 329 Test Case Names)
  const appiumRows = extractMochaRows(appium);
  const wsAppium = XLSX.utils.json_to_sheet(
    appiumRows.length ? appiumRows : [{ Note: 'No appium-report.json found' }]
  );
  XLSX.utils.book_append_sheet(wb, wsAppium, 'Appium iOS Tests');

  // 4. Website & Backend Load Test Sheet
  const loadRows = (load?.results || []).map((r) => ({
    Category: r.category || 'Backend API',
    'Target / Endpoint': r.name,
    'Total Requests': r.requestsTotal,
    'Avg RPS (req/s)': Number(r.rpsAvg.toFixed(1)),
    'p50 Latency (ms)': r.latencyP50,
    'p95 Latency (ms)': r.latencyP95,
    'p99 Latency (ms)': r.latencyP99,
    Errors: r.errors,
    Status: r.errors === 0 ? 'PASS' : 'FAIL',
  }));
  const wsLoad = XLSX.utils.json_to_sheet(
    loadRows.length ? loadRows : [{ Note: 'No load-report.json found' }]
  );
  XLSX.utils.book_append_sheet(wb, wsLoad, 'Load Tests');

  const outPath = path.join(REPORTS_DIR, 'Dogzy-Test-Report.xlsx');
  XLSX.writeFile(wb, outPath);
  console.log(`Excel report generated: ${outPath} (Selenium: ${seleniumRows.length}, Appium: ${appiumRows.length}, Load: ${loadRows.length})`);
}

main();
