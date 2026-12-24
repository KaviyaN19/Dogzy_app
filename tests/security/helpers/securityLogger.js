const fs = require('fs');
const path = require('path');

const REPORTS_DIR = path.resolve(__dirname, '..', '..', 'reports');
const FINDINGS_FILE = path.join(REPORTS_DIR, 'security-findings.json');
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');

function resetFindings() {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  fs.writeFileSync(FINDINGS_FILE, JSON.stringify({ generatedAt: new Date().toISOString(), findings: [] }, null, 2));
}

function recordSecurityCheck({
  id,
  title,
  owaspCategory,
  tool,
  target,
  severity = 'Info',
  result = 'PASS',
  evidence,
  remediation = 'None required',
}) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  let data = { generatedAt: new Date().toISOString(), findings: [] };
  if (fs.existsSync(FINDINGS_FILE)) {
    try {
      data = JSON.parse(fs.readFileSync(FINDINGS_FILE, 'utf8'));
    } catch {
      data = { generatedAt: new Date().toISOString(), findings: [] };
    }
  }
  data.findings.push({
    id,
    title,
    owaspCategory,
    tool,
    target,
    severity,
    result,
    evidence,
    remediation,
  });
  fs.writeFileSync(FINDINGS_FILE, JSON.stringify(data, null, 2));
}

function readRepoFile(relPath) {
  const fullPath = path.join(REPO_ROOT, relPath);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath, 'utf8');
}

function listFiles(relDir, exts) {
  const root = path.join(REPO_ROOT, relDir);
  if (!fs.existsSync(root)) return [];
  const results = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
        walk(full);
      } else if (!exts || exts.some((e) => entry.name.endsWith(e))) {
        results.push(path.relative(REPO_ROOT, full));
      }
    }
  }
  walk(root);
  return results.sort();
}

function findLineMatches(content, regex) {
  if (!content) return [];
  const lines = content.split('\n');
  const matches = [];
  lines.forEach((line, idx) => {
    if (regex.test(line)) {
      matches.push(`L${idx + 1}: ${line.trim().slice(0, 100)}`);
    }
  });
  return matches;
}

module.exports = {
  REPO_ROOT,
  REPORTS_DIR,
  FINDINGS_FILE,
  resetFindings,
  recordSecurityCheck,
  readRepoFile,
  listFiles,
  findLineMatches,
};
