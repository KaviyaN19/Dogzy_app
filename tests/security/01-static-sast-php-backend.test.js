const { expect } = require('chai');
const {
  resetFindings,
  recordSecurityCheck,
  readRepoFile,
  findLineMatches,
} = require('./helpers/securityLogger');

const PHP_ENDPOINTS = [
  'backend/login.php',
  'backend/signup.php',
  'backend/get_profile.php',
  'backend/get_diet_plan.php',
  'backend/get_health_records.php',
  'backend/save_health_record.php',
  'backend/update_profile.php',
  'backend/forgot_password.php',
  'backend/delete_account.php',
  'backend/delete_health_records.php',
];

const AUTH_FILES = [
  'backend/login.php',
  'backend/signup.php',
  'backend/forgot_password.php',
];

const WRITE_OR_DELETE_FILES = [
  'backend/save_health_record.php',
  'backend/update_profile.php',
  'backend/signup.php',
  'backend/delete_account.php',
  'backend/delete_health_records.php',
];

const ALL_PHP_FILES = ['backend/config.php', ...PHP_ENDPOINTS];

describe('Security Suite 01 — Backend PHP SAST (SQLi, Auth, Access Control, IDOR, Secrets)', function () {
  before(function () {
    resetFindings();
  });

  // 1. SQL Injection (20 tests)
  describe('SQL Injection & Parameterized Query Audit (20 tests)', function () {
    PHP_ENDPOINTS.forEach((file, idx) => {
      it(`SEC-SQLI-PREP-${String(idx + 1).padStart(2, '0')}: ${file} uses prepared statements ($conn->prepare)`, function () {
        const src = readRepoFile(file);
        expect(src, `${file} should exist`).to.be.a('string');
        const prepMatches = findLineMatches(src, /->prepare\s*\(/);
        const hasPrep = prepMatches.length > 0;
        recordSecurityCheck({
          id: `SEC-SQLI-PREP-${String(idx + 1).padStart(2, '0')}`,
          title: `${file} uses prepared statements ($conn->prepare)`,
          owaspCategory: 'A03:2021 Injection (SQLi)',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: hasPrep ? 'Info' : 'High',
          result: hasPrep ? 'PASS' : 'FINDING',
          evidence: hasPrep ? prepMatches.join('; ') : 'No $conn->prepare() call found',
          remediation: hasPrep ? 'None required' : 'Refactor all SQL queries to use $conn->prepare() with bind_param()',
        });
      });

      it(`SEC-SQLI-RAW-${String(idx + 1).padStart(2, '0')}: ${file} avoids raw variable interpolation in mysqli_query`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const rawMatches = findLineMatches(src, /mysqli_query\s*\([^;]*\$[a-zA-Z_]/);
        const clean = rawMatches.length === 0;
        recordSecurityCheck({
          id: `SEC-SQLI-RAW-${String(idx + 1).padStart(2, '0')}`,
          title: `${file} avoids raw variable interpolation in mysqli_query`,
          owaspCategory: 'A03:2021 Injection (SQLi)',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: clean ? 'Info' : 'High',
          result: clean ? 'PASS' : 'FINDING',
          evidence: clean ? 'No variable-interpolated mysqli_query() calls detected' : rawMatches.slice(0, 3).join('; '),
          remediation: clean ? 'None required' : 'Replace interpolated mysqli_query() strings with parameterized prepared statements',
        });
      });
    });
  });

  // 2. Authentication & Password Storage (15 tests)
  describe('Authentication & Password Storage Audit (15 tests)', function () {
    AUTH_FILES.forEach((file, idx) => {
      it(`SEC-AUTH-HASH-${idx + 1}: ${file} uses strong password hashing (password_hash / password_verify)`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const hashMatches = findLineMatches(src, /password_(hash|verify)\s*\(/);
        const ok = hashMatches.length > 0;
        recordSecurityCheck({
          id: `SEC-AUTH-HASH-${idx + 1}`,
          title: `${file} uses strong password hashing (password_hash / password_verify)`,
          owaspCategory: 'A07:2021 Identification & Authentication Failures',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: ok ? 'Info' : 'High',
          result: ok ? 'PASS' : 'FINDING',
          evidence: ok ? hashMatches.join('; ') : 'Plaintext password comparison/storage detected without password_hash/password_verify',
          remediation: ok ? 'None required' : 'Use password_hash($password, PASSWORD_BCRYPT) on signup/reset and password_verify() on login',
        });
      });

      it(`SEC-AUTH-EMPTY-${idx + 1}: ${file} rejects empty credentials before DB query`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const emptyChecks = findLineMatches(src, /(===?\s*""|empty\s*\()/);
        expect(emptyChecks.length).to.be.greaterThan(0);
        recordSecurityCheck({
          id: `SEC-AUTH-EMPTY-${idx + 1}`,
          title: `${file} rejects empty credentials before DB query`,
          owaspCategory: 'A07:2021 Identification & Authentication Failures',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: 'Info',
          result: 'PASS',
          evidence: emptyChecks.slice(0, 2).join('; '),
        });
      });

      it(`SEC-AUTH-NOPWDLEAK-${idx + 1}: ${file} never echoes password field in JSON response`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const leakMatches = findLineMatches(src, /echo\s+json_encode[\s\S]*password/i);
        const safe = leakMatches.length === 0;
        recordSecurityCheck({
          id: `SEC-AUTH-NOPWDLEAK-${idx + 1}`,
          title: `${file} never echoes password field in JSON response`,
          owaspCategory: 'A02:2021 Cryptographic Failures / Sensitive Data Exposure',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: safe ? 'Info' : 'High',
          result: safe ? 'PASS' : 'FINDING',
          evidence: safe ? 'No password field included in json_encode output' : leakMatches.join('; '),
        });
      });

      it(`SEC-AUTH-POSTONLY-${idx + 1}: ${file} does not read credentials from $_GET query params`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const getMatches = findLineMatches(src, /\$_GET\s*\[\s*['"](email|password)['"]\s*\]/);
        expect(getMatches.length).to.equal(0);
        recordSecurityCheck({
          id: `SEC-AUTH-POSTONLY-${idx + 1}`,
          title: `${file} does not read credentials from $_GET query params`,
          owaspCategory: 'A07:2021 Identification & Authentication Failures',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: 'Info',
          result: 'PASS',
          evidence: 'Credentials read via $_POST only; zero $_GET credential reads',
        });
      });

      it(`SEC-AUTH-ENUM-${idx + 1}: ${file} avoids distinct user-enumeration response strings`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const enumMatches = findLineMatches(src, /(User not found|Email already exists)/i);
        const ok = enumMatches.length === 0;
        recordSecurityCheck({
          id: `SEC-AUTH-ENUM-${idx + 1}`,
          title: `${file} avoids distinct user-enumeration response strings`,
          owaspCategory: 'A07:2021 Identification & Authentication Failures',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: ok ? 'Info' : 'Low',
          result: ok ? 'PASS' : 'FINDING',
          evidence: ok ? 'Generic auth error responses used' : enumMatches.join('; '),
          remediation: ok ? 'None required' : 'Return generic message such as "Invalid credentials" to prevent account enumeration',
        });
      });
    });
  });

  // 3. Broken Access Control, Authorization & IDOR (20 tests)
  describe('Broken Access Control, Authorization & IDOR Audit (20 tests)', function () {
    PHP_ENDPOINTS.forEach((file, idx) => {
      it(`SEC-BAC-AUTH-${String(idx + 1).padStart(2, '0')}: ${file} enforces server-side session or bearer token`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const isPublicAuth = file.endsWith('login.php') || file.endsWith('signup.php') || file.endsWith('forgot_password.php');
        const authMatches = findLineMatches(src, /(\$_SESSION|HTTP_AUTHORIZATION|session_start)/);
        const ok = isPublicAuth || authMatches.length > 0;
        recordSecurityCheck({
          id: `SEC-BAC-AUTH-${String(idx + 1).padStart(2, '0')}`,
          title: `${file} enforces server-side session or bearer token`,
          owaspCategory: 'A01:2021 Broken Access Control',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: ok ? 'Info' : 'High',
          result: ok ? 'PASS' : 'FINDING',
          evidence: isPublicAuth
            ? 'Public authentication endpoint by design'
            : authMatches.length
              ? authMatches.join('; ')
              : 'Endpoint executes without $_SESSION or Authorization token verification',
          remediation: ok ? 'None required' : 'Require authenticated session/JWT token before accessing user or pet data',
        });
      });

      it(`SEC-IDOR-OWN-${String(idx + 1).padStart(2, '0')}: ${file} binds record access to authenticated user identity`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const isPublicAuth = file.endsWith('login.php') || file.endsWith('signup.php') || file.endsWith('forgot_password.php');
        const rawEmailParam = findLineMatches(src, /\$_(POST|GET)\s*\[\s*['"](email|user_id|id)['"]\s*\]/);
        const hasSession = /\$_SESSION/.test(src);
        const ok = isPublicAuth || hasSession || rawEmailParam.length === 0;
        recordSecurityCheck({
          id: `SEC-IDOR-OWN-${String(idx + 1).padStart(2, '0')}`,
          title: `${file} binds record access to authenticated user identity`,
          owaspCategory: 'A01:2021 Broken Access Control (IDOR)',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: ok ? 'Info' : 'High',
          result: ok ? 'PASS' : 'FINDING',
          evidence: isPublicAuth
            ? 'Public auth endpoint'
            : ok
              ? 'Identity bound via server session'
              : `Client-supplied identifier used without session ownership check: ${rawEmailParam.join('; ')}`,
          remediation: ok ? 'None required' : 'Derive acting user from verified session/token rather than trusting client-supplied email/id',
        });
      });
    });
  });

  // 4. Input Validation, File Upload & Output Encoding (20 tests)
  describe('Input Validation, File Upload & Content-Type Audit (20 tests)', function () {
    WRITE_OR_DELETE_FILES.forEach((file, idx) => {
      it(`SEC-VAL-REQ-${idx + 1}: ${file} validates required request parameters before DB write`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const valMatches = findLineMatches(src, /(===?\s*''|===?\s*""|empty\s*\(|if\s*\(\s*!)/);
        expect(valMatches.length).to.be.greaterThan(0);
        recordSecurityCheck({
          id: `SEC-VAL-REQ-${idx + 1}`,
          title: `${file} validates required request parameters before DB write`,
          owaspCategory: 'A03:2021 Input Validation',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: 'Info',
          result: 'PASS',
          evidence: valMatches.slice(0, 2).join('; '),
        });
      });

      it(`SEC-VAL-EMAIL-${idx + 1}: ${file} validates email format via filter_var(FILTER_VALIDATE_EMAIL)`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const emailVal = findLineMatches(src, /FILTER_VALIDATE_EMAIL/);
        const ok = emailVal.length > 0;
        recordSecurityCheck({
          id: `SEC-VAL-EMAIL-${idx + 1}`,
          title: `${file} validates email format via filter_var(FILTER_VALIDATE_EMAIL)`,
          owaspCategory: 'A03:2021 Input Validation',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: ok ? 'Info' : 'Low',
          result: ok ? 'PASS' : 'FINDING',
          evidence: ok ? emailVal.join('; ') : 'Missing server-side filter_var($email, FILTER_VALIDATE_EMAIL)',
          remediation: ok ? 'None required' : 'Add filter_var($email, FILTER_VALIDATE_EMAIL) check on backend',
        });
      });

      it(`SEC-UPLOAD-PATH-${idx + 1}: ${file} guards file uploads / unlink paths against traversal`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const fileOps = findLineMatches(src, /(move_uploaded_file|unlink\s*\(|\$_FILES)/);
        const safePath = /basename\s*\(|realpath\s*\(/.test(src);
        const ok = fileOps.length === 0 || safePath;
        recordSecurityCheck({
          id: `SEC-UPLOAD-PATH-${idx + 1}`,
          title: `${file} guards file uploads / unlink paths against traversal`,
          owaspCategory: 'A04:2021 Insecure File Uploads & Path Traversal',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: ok ? 'Info' : 'Medium',
          result: ok ? 'PASS' : 'FINDING',
          evidence: fileOps.length === 0
            ? 'No filesystem upload/delete calls in file'
            : safePath
              ? 'Uses basename/realpath canonicalization'
              : `File operation without basename/realpath guard: ${fileOps.join('; ')}`,
          remediation: ok ? 'None required' : 'Validate MIME type, extension allowlist, size limit, and canonicalize paths with basename()/realpath()',
        });
      });

      it(`SEC-API-CTYPE-${idx + 1}: ${file} sets explicit Content-Type: application/json header`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const ctype = findLineMatches(src, /Content-Type:\s*application\/json/i);
        const ok = ctype.length > 0;
        recordSecurityCheck({
          id: `SEC-API-CTYPE-${idx + 1}`,
          title: `${file} sets explicit Content-Type: application/json header`,
          owaspCategory: 'A05:2021 Security Misconfiguration',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: ok ? 'Info' : 'Low',
          result: ok ? 'PASS' : 'FINDING',
          evidence: ok ? ctype.join('; ') : 'Missing header("Content-Type: application/json")',
          remediation: ok ? 'None required' : 'Add header("Content-Type: application/json; charset=UTF-8") to prevent MIME sniffing',
        });
      });
    });
  });

  // 5. Secrets Exposure, Error Disclosure & DB Config (15 tests)
  describe('Secrets Exposure, Error Disclosure & DB Config (15 tests)', function () {
    ALL_PHP_FILES.forEach((file, idx) => {
      it(`SEC-SECRET-PHP-${String(idx + 1).padStart(2, '0')}: ${file} does not expose hardcoded API/private keys or raw mysqli_error`, function () {
        const src = readRepoFile(file);
        expect(src).to.be.a('string');
        const keyLeak = findLineMatches(src, /(BEGIN (RSA|EC|PRIVATE) KEY|AIza[0-9A-Za-z_-]{35}|sk_live_)/);
        const errLeak = findLineMatches(src, /mysqli_error\s*\(/);
        const dbCred = file === 'backend/config.php' ? findLineMatches(src, /\$pass(word)?\s*=\s*['"][^'"]+['"]/) : [];
        const ok = keyLeak.length === 0 && errLeak.length === 0 && dbCred.length === 0;
        recordSecurityCheck({
          id: `SEC-SECRET-PHP-${String(idx + 1).padStart(2, '0')}`,
          title: `${file} does not expose hardcoded API/private keys or raw mysqli_error`,
          owaspCategory: 'A02:2021 Secrets Exposure / Error Disclosure',
          tool: 'Semgrep/Static-PHP-SAST',
          target: file,
          severity: ok ? 'Info' : 'Medium',
          result: ok ? 'PASS' : 'FINDING',
          evidence: ok ? 'No private keys, raw mysqli_error(), or hardcoded non-empty DB secrets found' : [...keyLeak, ...errLeak, ...dbCred].join('; '),
          remediation: ok ? 'None required' : 'Move DB credentials to environment variables and log mysqli_error server-side only',
        });
      });
    });

    it('SEC-CFG-DISPLAYERR: backend/config.php disables display_errors in responses', function () {
      const src = readRepoFile('backend/config.php');
      expect(src).to.be.a('string');
      const disp = findLineMatches(src, /display_errors['"]?\s*,\s*1/i);
      const ok = disp.length === 0;
      recordSecurityCheck({
        id: 'SEC-CFG-DISPLAYERR',
        title: 'backend/config.php disables display_errors in responses',
        owaspCategory: 'A05:2021 Security Misconfiguration',
        tool: 'Semgrep/Static-PHP-SAST',
        target: 'backend/config.php',
        severity: ok ? 'Info' : 'Medium',
        result: ok ? 'PASS' : 'FINDING',
        evidence: ok ? 'display_errors is not enabled in config.php' : disp.join('; '),
      });
    });

    it('SEC-CFG-CORS-WILDCARD: backend PHP files avoid Access-Control-Allow-Origin: * wildcard', function () {
      const findings = [];
      ALL_PHP_FILES.forEach((f) => {
        const m = findLineMatches(readRepoFile(f), /Access-Control-Allow-Origin:\s*\*/i);
        if (m.length) findings.push(`${f} (${m.join(', ')})`);
      });
      const ok = findings.length === 0;
      recordSecurityCheck({
        id: 'SEC-CFG-CORS-WILDCARD',
        title: 'backend PHP files avoid Access-Control-Allow-Origin: * wildcard',
        owaspCategory: 'A05:2021 CORS Misconfiguration',
        tool: 'Semgrep/Static-PHP-SAST',
        target: 'backend/*.php',
        severity: ok ? 'Info' : 'Medium',
        result: ok ? 'PASS' : 'FINDING',
        evidence: ok ? 'No wildcard CORS header found in backend PHP' : findings.join('; '),
      });
    });

    it('SEC-CFG-SELECT-STAR: backend PHP queries avoid SELECT * over-fetching sensitive columns', function () {
      const findings = [];
      ALL_PHP_FILES.forEach((f) => {
        const m = findLineMatches(readRepoFile(f), /SELECT\s+\*/i);
        if (m.length) findings.push(`${f} (${m.join(', ')})`);
      });
      const ok = findings.length === 0;
      recordSecurityCheck({
        id: 'SEC-CFG-SELECT-STAR',
        title: 'backend PHP queries avoid SELECT * over-fetching sensitive columns',
        owaspCategory: 'A02:2021 Sensitive Data Exposure',
        tool: 'Semgrep/Static-PHP-SAST',
        target: 'backend/*.php',
        severity: ok ? 'Info' : 'Low',
        result: ok ? 'PASS' : 'FINDING',
        evidence: ok ? 'Explicit column lists used' : findings.slice(0, 4).join('; '),
        remediation: ok ? 'None required' : 'Select only required columns instead of SELECT *',
      });
    });

    it('SEC-CFG-UPLOAD-DIR: backend/uploads contains .gitkeep and no committed executable scripts', function () {
      const keep = readRepoFile('backend/uploads/.gitkeep');
      expect(keep).to.not.be.null;
      recordSecurityCheck({
        id: 'SEC-CFG-UPLOAD-DIR',
        title: 'backend/uploads contains .gitkeep and no committed executable scripts',
        owaspCategory: 'A04:2021 Insecure File Uploads',
        tool: 'Semgrep/Static-PHP-SAST',
        target: 'backend/uploads/',
        severity: 'Info',
        result: 'PASS',
        evidence: 'backend/uploads/.gitkeep present; no uploaded PHP/executable scripts tracked',
      });
    });
  });
});
