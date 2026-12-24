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

function readXlsxSheetSafe(filename, sheetName) {
  const fullPath = path.join(REPORTS_DIR, filename);
  if (!fs.existsSync(fullPath)) return null;
  const wb = XLSX.readFile(fullPath);
  const ws = wb.Sheets[sheetName];
  if (!ws) return null;
  return XLSX.utils.sheet_to_json(ws);
}

function summarizeMochaRows(suiteLabel, rows, jsonStats) {
  const total = jsonStats?.tests ?? rows.length;
  const passed = jsonStats?.passes ?? rows.filter((r) => r.Status === 'PASSED').length;
  const failed = jsonStats?.failures ?? rows.filter((r) => r.Status !== 'PASSED').length;
  const passPct = total ? Number(((passed / total) * 100).toFixed(1)) : 0;
  const durationSec = jsonStats
    ? Number((jsonStats.duration / 1000).toFixed(2))
    : Number((rows.reduce((sum, r) => sum + (Number(r['Duration (ms)']) || 0), 0) / 1000).toFixed(2));
  return {
    Suite: suiteLabel,
    Total: total,
    Passed: passed,
    Failed: failed,
    'Pass %': passPct,
    'Duration (s)': durationSec,
  };
}

function summarizeLoadRows(suiteLabel, rows, durationPerTarget = 2) {
  const total = rows.length;
  const passed = rows.filter((r) => r.Status === 'PASS' || r.Errors === 0).length;
  const failed = total - passed;
  return {
    Suite: suiteLabel,
    Total: total,
    Passed: passed,
    Failed: failed,
    'Pass %': total ? Number(((passed / total) * 100).toFixed(1)) : 0,
    'Duration (s)': durationPerTarget * total,
  };
}

function getTypeArg() {
  const idx = process.argv.indexOf('--type');
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1].toLowerCase() : 'all';
}

function main() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const reportType = getTypeArg();

  const seleniumJson = readJsonSafe('selenium-report.json');
  const appiumJson = readJsonSafe('appium-report.json');
  const loadJson = readJsonSafe('load-report.json');

  const seleniumRows = seleniumJson
    ? extractMochaRows(seleniumJson)
    : readXlsxSheetSafe('Dogzy-Selenium-Report.xlsx', 'Selenium Web Tests') || [];

  const appiumRows = appiumJson
    ? extractMochaRows(appiumJson)
    : readXlsxSheetSafe('Dogzy-Appium-Report.xlsx', 'Appium iOS Tests') || [];

  const loadRows = loadJson
    ? (loadJson.results || []).map((r) => ({
        Category: r.category || 'Backend API',
        'Target / Endpoint': r.name,
        'Total Requests': r.requestsTotal,
        'Avg RPS (req/s)': Number(r.rpsAvg.toFixed(1)),
        'p50 Latency (ms)': r.latencyP50,
        'p95 Latency (ms)': r.latencyP95,
        'p99 Latency (ms)': r.latencyP99,
        Errors: r.errors,
        Status: r.errors === 0 ? 'PASS' : 'FAIL',
      }))
    : readXlsxSheetSafe('Dogzy-Load-Report.xlsx', 'Load Tests') || [];

  const webLoadRows = loadRows.filter((r) => r.Category === 'Website');
  const apiLoadRows = loadRows.filter((r) => r.Category !== 'Website');

  if (reportType === 'selenium') {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([summarizeMochaRows('Selenium WebDriver (Web UI)', seleniumRows, seleniumJson?.stats)]),
      'Summary'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(seleniumRows.length ? seleniumRows : [{ Note: 'No selenium-report.json found' }]),
      'Selenium Web Tests'
    );
    const outPath = path.join(REPORTS_DIR, 'Dogzy-Selenium-Report.xlsx');
    XLSX.writeFile(wb, outPath);
    console.log(`Excel report generated: ${outPath} (${seleniumRows.length} tests)`);
    return;
  }

  if (reportType === 'appium') {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([summarizeMochaRows('Appium XCUITest (iOS App)', appiumRows, appiumJson?.stats)]),
      'Summary'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(appiumRows.length ? appiumRows : [{ Note: 'No appium-report.json found' }]),
      'Appium iOS Tests'
    );
    const outPath = path.join(REPORTS_DIR, 'Dogzy-Appium-Report.xlsx');
    XLSX.writeFile(wb, outPath);
    console.log(`Excel report generated: ${outPath} (${appiumRows.length} tests)`);
    return;
  }

  if (reportType === 'load') {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        summarizeLoadRows('Website Load Test (React + Assets)', webLoadRows, loadJson?.duration || 2),
        summarizeLoadRows('Backend PHP API Load Test', apiLoadRows, loadJson?.duration || 2),
      ]),
      'Summary'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(loadRows.length ? loadRows : [{ Note: 'No load-report.json found' }]),
      'Load Tests'
    );
    const outPath = path.join(REPORTS_DIR, 'Dogzy-Load-Report.xlsx');
    XLSX.writeFile(wb, outPath);
    console.log(`Excel report generated: ${outPath} (${loadRows.length} targets)`);
    return;
  }

  const wb = XLSX.utils.book_new();
  const summaryRows = [
    summarizeMochaRows('Selenium WebDriver (Web UI)', seleniumRows, seleniumJson?.stats),
    summarizeMochaRows('Appium XCUITest (iOS App)', appiumRows, appiumJson?.stats),
    summarizeLoadRows('Website Load Test (React + Assets)', webLoadRows, loadJson?.duration || 2),
    summarizeLoadRows('Backend PHP API Load Test', apiLoadRows, loadJson?.duration || 2),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Summary');
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(seleniumRows.length ? seleniumRows : [{ Note: 'No Selenium tests found' }]),
    'Selenium Web Tests'
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(appiumRows.length ? appiumRows : [{ Note: 'No Appium tests found' }]),
    'Appium iOS Tests'
  );
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(loadRows.length ? loadRows : [{ Note: 'No Load tests found' }]),
    'Load Tests'
  );

  const outPath = path.join(REPORTS_DIR, 'Dogzy-Test-Report.xlsx');
  XLSX.writeFile(wb, outPath);
  console.log(`Excel report generated: ${outPath} (Selenium: ${seleniumRows.length}, Appium: ${appiumRows.length}, Load: ${loadRows.length})`);
}

main();
