const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const REPORTS_DIR = path.resolve(__dirname, 'reports');
const FINDINGS_FILE = path.join(REPORTS_DIR, 'security-findings.json');
const MOCHA_FILE = path.join(REPORTS_DIR, 'security-report.json');

function main() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const findingsData = fs.existsSync(FINDINGS_FILE)
    ? JSON.parse(fs.readFileSync(FINDINGS_FILE, 'utf8'))
    : { findings: [] };
  const mochaData = fs.existsSync(MOCHA_FILE)
    ? JSON.parse(fs.readFileSync(MOCHA_FILE, 'utf8'))
    : { stats: {} };

  const findings = findingsData.findings || [];
  const passedCount = findings.filter((f) => f.result === 'PASS').length;
  const findingCount = findings.filter((f) => f.result === 'FINDING').length;
  const documentedCount = findings.filter((f) => f.result === 'DOCUMENTED').length;

  const highCount = findings.filter((f) => f.severity === 'High').length;
  const medCount = findings.filter((f) => f.severity === 'Medium').length;
  const lowCount = findings.filter((f) => f.severity === 'Low').length;
  const infoCount = findings.filter((f) => f.severity === 'Info').length;

  const summaryRows = [
    {
      Metric: 'Total Unique Security Test Cases Executed',
      Count: findings.length,
      Notes: `Mocha stats: ${mochaData.stats?.tests ?? findings.length} executed, ${mochaData.stats?.failures ?? 0} failed`,
    },
    { Metric: 'Passed Controls (PASS)', Count: passedCount, Notes: 'Verified secure or compliant' },
    { Metric: 'Security Findings With Evidence (FINDING)', Count: findingCount, Notes: 'Evidence & remediation documented' },
    { Metric: 'Manual Verification Controls (DOCUMENTED)', Count: documentedCount, Notes: 'Non-automatable / staging-only checks' },
    { Metric: 'Severity: High', Count: highCount, Notes: 'Prioritize remediation' },
    { Metric: 'Severity: Medium', Count: medCount, Notes: 'Remediate in hardening sprint' },
    { Metric: 'Severity: Low', Count: lowCount, Notes: 'Defense-in-depth improvements' },
    { Metric: 'Severity: Info', Count: infoCount, Notes: 'Informational / passing controls' },
  ];

  const detailRows = findings.map((f, i) => ({
    '#': i + 1,
    'Test ID': f.id,
    'Test Case Name': f.title,
    'OWASP Category': f.owaspCategory,
    'Security Tool': f.tool,
    Target: f.target,
    Severity: f.severity,
    Result: f.result,
    Evidence: f.evidence,
    Remediation: f.remediation,
  }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Summary');
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(detailRows.length ? detailRows : [{ Note: 'No security findings found' }]),
    'Security Test Cases'
  );

  const outPath = path.join(REPORTS_DIR, 'Dogzy-Security-Report.xlsx');
  XLSX.writeFile(wb, outPath);
  console.log(`Security Excel report generated: ${outPath} (${detailRows.length} unique test cases)`);
}

main();
