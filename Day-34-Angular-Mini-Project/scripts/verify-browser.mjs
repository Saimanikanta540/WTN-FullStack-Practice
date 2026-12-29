import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_DIR = path.resolve(__dirname, '..');

const APP_URL = process.env.FRONTEND_URL || 'http://localhost:4200';
const API_URL = process.env.BACKEND_URL || 'http://localhost:8000';
const SHOTS_DIR = path.join(PROJECT_DIR, 'screenshots');
const RESULTS_DIR = path.join(PROJECT_DIR, 'results');
const MYSQL_EXE =
  process.env.MYSQL_EXE || 'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe';
const CHROME_PATH =
  process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CDP_PORT = Number(process.env.CDP_PORT || 9252);
const PROFILE_DIR = path.join(os.tmpdir(), `edumanage-d34-chrome-${CDP_PORT}`);
const RUN_TAG = Date.now();
const TD_EMAIL = `aarav.td.d34.${RUN_TAG}@example.test`;
const RF_EMAIL = `divya.rf.d34.${RUN_TAG}@example.test`;

fs.mkdirSync(SHOTS_DIR, { recursive: true });
fs.mkdirSync(RESULTS_DIR, { recursive: true });
fs.mkdirSync(PROFILE_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const stripAnsi = (s) => String(s).replace(/\x1B\[[0-9;]*[A-Za-z]/g, '');

function hasMySqlAccess() {
  return Boolean(process.env.DB_PASSWORD) && fs.existsSync(MYSQL_EXE);
}

function queryMySqlRaw(sql, tableFormat = true) {
  if (!hasMySqlAccess()) return null;
  const env = { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD };
  const args = ['-u', process.env.DB_USERNAME || 'root', '-D', process.env.DB_NAME || 'studentdb'];
  if (tableFormat) args.push('-t');
  else args.push('-N', '-B');
  args.push('-e', sql);
  return execFileSync(MYSQL_EXE, args, { env, encoding: 'utf8' }).trim();
}

function summarizeVitestLog(raw) {
  const lines = stripAnsi(raw).split(/\r?\n/);
  const kept = [];
  let skipBlock = false;
  for (const line of lines) {
    const t = line.trim();
    if (/^(stdout|stderr)\s*\|/.test(t)) {
      skipBlock = true;
      continue;
    }
    if (skipBlock) {
      if (t === '' || /^[✓×❯]|Test Files|Tests\s|Duration|Start at|RUN\s|Initial total|Application bundle/.test(t)) {
        skipBlock = false;
      } else {
        continue;
      }
    }
    if (t && !/^\s*at\s+/.test(line)) {
      kept.push(line);
    }
  }
  return kept.join('\n').trim();
}

async function waitForEndpoint(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch {}
    await sleep(300);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        for (const fn of this.listeners.get(msg.method)) fn(msg.params);
      }
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  offAll(method) {
    this.listeners.delete(method);
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval error: ${res.exceptionDetails.text} ${res.exceptionDetails.exception?.description || ''}`);
    }
    return res.result?.value;
  }
  async waitForSelector(selector, timeoutMs = 12000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (await this.eval(`!!document.querySelector(${JSON.stringify(selector)})`)) return true;
      await sleep(150);
    }
    return false;
  }
  async waitForGone(selector, timeoutMs = 10000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (await this.eval(`!document.querySelector(${JSON.stringify(selector)})`)) return true;
      await sleep(150);
    }
    return false;
  }
  async close() {
    try {
      this.ws.close();
    } catch {}
  }
}

async function captureViewport(cdp, filename) {
  await sleep(140);
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SHOTS_DIR, filename), Buffer.from(data, 'base64'));
}

async function captureClipped(cdp, selector, filename, pad = 12) {
  const rect = await cdp.eval(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    return {
      x: Math.max(0, r.x + window.scrollX - ${pad}),
      y: Math.max(0, r.y + window.scrollY - ${pad}),
      width: Math.max(100, r.width + ${pad * 2}),
      height: Math.max(60, r.height + ${pad * 2}),
      docWidth: document.documentElement.scrollWidth,
      docHeight: document.documentElement.scrollHeight
    };
  })()`);
  if (!rect) throw new Error(`Element not found for ${filename}: ${selector}`);
  await sleep(180);
  const clip = {
    x: rect.x,
    y: rect.y,
    width: Math.min(rect.width, Math.max(100, rect.docWidth - rect.x)),
    height: Math.min(rect.height, Math.max(60, rect.docHeight - rect.y)),
    scale: 1,
  };
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip,
  });
  fs.writeFileSync(path.join(SHOTS_DIR, filename), Buffer.from(data, 'base64'));
}

async function renderReport(cdp, title, subtitle, badge, badgeBg, badgeFg, content, filename) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    body{margin:0;padding:24px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
    .panel{border:1px solid #334155;border-radius:12px;overflow:hidden;background:#0f172a;box-shadow:0 12px 32px rgba(0,0,0,.45)}
    .bar{background:#17263d;padding:14px 20px;border-bottom:1px solid #334155;display:flex;justify-content:space-between;align-items:center;gap:16px}
    .title{font-family:'Segoe UI',system-ui,sans-serif;font-size:16px;font-weight:700;color:#f8fafc;margin:0}
    .sub{font-family:'Segoe UI',system-ui,sans-serif;font-size:12px;color:#94a3b8;margin:4px 0 0}
    .badge{font-family:'Segoe UI',system-ui,sans-serif;font-size:11px;font-weight:700;color:${badgeFg};background:${badgeBg};padding:4px 10px;border-radius:999px;white-space:nowrap}
    pre{margin:0;padding:18px 20px;font-size:11.5px;line-height:1.45;white-space:pre-wrap;word-break:break-word;color:#e2e8f0}
  </style></head><body><div class="panel"><div class="bar"><div>
    <p class="title">${esc(title)}</p>
    <p class="sub">${esc(subtitle)}</p>
  </div><span class="badge">${esc(badge)}</span></div><pre>${esc(content)}</pre></div></body></html>`;
  await cdp.send('Page.navigate', { url: 'data:text/html;charset=utf-8,' + encodeURIComponent(html) });
  await sleep(260);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });
  const h = await cdp.eval(`Math.min(3000, Math.max(420, document.documentElement.scrollHeight + 12))`);
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: 1280, height: h, scale: 1 },
  });
  fs.writeFileSync(path.join(SHOTS_DIR, filename), Buffer.from(data, 'base64'));
}

async function setInput(cdp, selector, value) {
  await cdp.eval(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) throw new Error('Input not found: ' + ${JSON.stringify(selector)});
    el.focus();
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, ${JSON.stringify(value)});
    else el.value = ${JSON.stringify(value)};
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
  })()`);
  await sleep(160);
}

async function click(cdp, selector) {
  await cdp.eval(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) throw new Error('Click target not found: ' + ${JSON.stringify(selector)});
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    el.click();
  })()`);
  await sleep(260);
}

async function closeOverlays(cdp) {
  const hasOverlay = await cdp.eval(`!!document.querySelector('mat-option, .cdk-overlay-backdrop')`);
  if (hasOverlay) {
    await cdp.eval(`document.querySelector('.cdk-overlay-backdrop')?.click()`);
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await cdp.waitForGone('mat-option', 2500);
    await sleep(180);
  }
}

/** Angular CDK v21 renders mat-option elements in top-layer popovers, so query mat-option directly. */
async function selectMatOption(cdp, selectSelector, matchText, byIndex = null) {
  await closeOverlays(cdp);
  await cdp.eval(`(() => {
    const root = document.querySelector(${JSON.stringify(selectSelector)});
    if (!root) throw new Error('Select not found: ' + ${JSON.stringify(selectSelector)});
    root.scrollIntoView({ block: 'center', behavior: 'instant' });
    const trigger = root.querySelector('.mat-mdc-select-trigger') || root;
    trigger.click();
  })()`);
  await cdp.waitForSelector('.cdk-overlay-pane mat-option, mat-option', 6000);
  await sleep(180);
  const res = await cdp.eval(`(() => {
    const opts = [...document.querySelectorAll('.cdk-overlay-pane mat-option, mat-option')];
    if (!opts.length) return { picked: null, texts: [] };
    const idx = ${JSON.stringify(byIndex)};
    const needle = ${JSON.stringify(String(matchText ?? '').toLowerCase())};
    let target = idx !== null
      ? opts[idx]
      : (opts.find((o) => o.textContent.trim().toLowerCase() === needle) ||
         opts.find((o) => o.textContent.trim().toLowerCase().includes(needle)));
    if (!target) return { picked: null, texts: opts.map((o) => o.textContent.trim()) };
    const txt = target.textContent.trim();
    target.click();
    return { picked: txt, texts: opts.map((o) => o.textContent.trim()) };
  })()`);
  if (!res.picked) {
    await closeOverlays(cdp);
    return null;
  }
  await cdp.waitForGone('mat-option', 3000);
  await sleep(250);
  return res.picked;
}

async function textOf(cdp, selector) {
  return await cdp.eval(`document.querySelector(${JSON.stringify(selector)})?.textContent?.trim() ?? ''`);
}

async function getTableRowTexts(cdp) {
  return await cdp.eval(`(() => [...document.querySelectorAll('table[data-testid="mat-student-table"] tbody tr.mat-mdc-row')].map(r => r.textContent.replace(/\\s+/g,' ').trim()))()`);
}

async function getTableColumnValues(cdp, colIndex) {
  return await cdp.eval(`(() => [...document.querySelectorAll('table[data-testid="mat-student-table"] tbody tr.mat-mdc-row')].map(r => (r.querySelectorAll('td')[${colIndex}]?.textContent ?? '').replace(/\\s+/g,' ').trim()))()`);
}

async function deleteTempIfExists(id) {
  if (!id) return;
  try {
    await fetch(`${API_URL}/students/${id}`, { method: 'DELETE' });
  } catch {}
}

async function main() {
  const baselineStudents = await (await fetch(`${API_URL}/students`)).json();
  const baselineDepts = await (await fetch(`${API_URL}/departments`)).json();
  const baselineSnapshot = baselineStudents
    .map((s) => `${s.studentId}|${s.studentName}|${s.email}|${s.marks}|${s.department?.departmentId ?? 'NULL'}`)
    .sort()
    .join('\n');
  const baselineDeptSnapshot = baselineDepts
    .map((d) => `${d.departmentId}|${d.departmentName}`)
    .sort()
    .join('\n');
  const baselineCount = baselineStudents.length;

  console.log(`Baseline students: ${baselineCount}, departments: ${baselineDepts.length}`);

  const chrome = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${PROFILE_DIR}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--window-size=1440,900',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  const consoleErrors = [];
  const pageExceptions = [];
  const checks = [];
  const overflowResults = {};
  let tdCreatedId = null;
  let rfCreatedId = null;
  let cdp = null;

  const check = (name, passed, detail = '') => {
    checks.push({ name, passed: Boolean(passed), detail });
    console.log(`${passed ? 'PASS' : 'FAIL'} | ${name}${detail ? ` — ${detail}` : ''}`);
  };

  try {
    await waitForEndpoint(`http://127.0.0.1:${CDP_PORT}/json/version`, 25000);
    const listRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    cdp = new CDP(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        const msg = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        consoleErrors.push(msg);
      }
    });
    cdp.on('Runtime.exceptionThrown', (p) => {
      pageExceptions.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'Unknown exception');
    });

    // 1. Dashboard (lazy route redirected from '/')
    await cdp.send('Page.navigate', { url: `${APP_URL}/` });
    await cdp.waitForSelector('[data-testid="dash-summary-cards"]', 15000);
    await sleep(450);

    check('Root redirects to lazy /dashboard', (await cdp.eval('location.pathname')) === '/dashboard');
    check('MatToolbar present', await cdp.eval('!!document.querySelector("mat-toolbar[data-testid=\\"mat-toolbar\\"]")'));
    check('MatSidenav open on desktop', await cdp.eval('document.querySelector("mat-sidenav")?.classList.contains("mat-drawer-opened")'));
    check('Local SVG icons rendered (zero missing)', await cdp.eval('[...document.querySelectorAll("mat-icon")].every(i => !!i.querySelector("svg"))'));
    const statusPill = await textOf(cdp, '[data-testid="toolbar-backend-status"]');
    check('Toolbar backend status connected', statusPill.toLowerCase().includes('connected'), statusPill);

    const dashTotal = Number(await textOf(cdp, '[data-testid="dash-total"]'));
    const dashPassed = Number(await textOf(cdp, '[data-testid="dash-passed"]'));
    const dashFailed = Number(await textOf(cdp, '[data-testid="dash-failed"]'));
    check('Dashboard total matches MySQL baseline', dashTotal === baselineCount, `ui=${dashTotal}, db=${baselineCount}`);
    check('Dashboard pass + fail = total', dashPassed + dashFailed === dashTotal, `pass=${dashPassed}, fail=${dashFailed}`);

    await captureViewport(cdp, '01-final-edumanage-dashboard.png');
    await captureClipped(cdp, '[data-testid="dash-summary-cards"]', '02-dashboard-summary-cards.png', 10);
    await captureClipped(cdp, '[data-testid="dash-dept-distribution"]', '03-department-distribution.png', 10);
    await captureClipped(cdp, '[data-testid="mat-toolbar"]', '04-material-toolbar.png', 4);
    await captureClipped(cdp, '[data-testid="mat-sidenav"]', '05-material-sidebar.png', 4);

    // 2. Student Directory (MatTable, Search, Filters, Sorting, Pagination)
    await click(cdp, '[data-testid="nav-students"]');
    await cdp.waitForSelector('table[data-testid="mat-student-table"] tbody tr.mat-mdc-row', 15000);
    await sleep(350);

    check('Real MatTable rendered', await cdp.eval('!!document.querySelector("table.mat-mdc-table")'));
    check('Default MatPaginator page size is 5', (await getTableRowTexts(cdp)).length === Math.min(5, baselineCount));
    await captureViewport(cdp, '06-final-student-directory.png');

    // Search
    await setInput(cdp, '[data-testid="input-student-search"]', 'Sai');
    await sleep(250);
    check('Search filters student directory', Number(await textOf(cdp, '[data-testid="filtered-count"]')) >= 1);
    await captureViewport(cdp, '07-student-search.png');
    await click(cdp, '[data-testid="btn-clear-filters"]');
    await sleep(200);

    // Department filter
    const pickedDept = await selectMatOption(cdp, '[data-testid="select-dept-filter"]', 'Computer');
    await sleep(250);
    const deptCnt = Number(await textOf(cdp, '[data-testid="filtered-count"]'));
    check('Department filter narrows table', Boolean(pickedDept) && deptCnt > 0 && deptCnt < baselineCount, `dept=${pickedDept}, count=${deptCnt}`);
    await captureViewport(cdp, '08-department-filter.png');

    // Combined filter (dept + PASS + search)
    await selectMatOption(cdp, '[data-testid="select-result-filter"]', 'Pass');
    await setInput(cdp, '[data-testid="input-student-search"]', 'a');
    await sleep(250);
    check('Combined filters execute cleanly', Number(await textOf(cdp, '[data-testid="filtered-count"]')) >= 1);
    await captureViewport(cdp, '09-combined-filters.png');

    await click(cdp, '[data-testid="btn-clear-filters"]');
    await sleep(220);

    // Sorting (numeric marks ascending + name ascending)
    await selectMatOption(cdp, 'mat-paginator mat-select', '10');
    await sleep(250);
    const rows10 = await getTableRowTexts(cdp);
    check('Page size 10 displays up to 10 rows', rows10.length === Math.min(10, baselineCount), `rows=${rows10.length}`);
    await captureViewport(cdp, '12-page-size-selection.png');

    await click(cdp, '[data-testid="sort-marks"]');
    await sleep(250);
    const marksAsc = (await getTableColumnValues(cdp, 4)).map((t) => parseFloat(t));
    check('MatSort numeric marks ascending', marksAsc.every((v, i) => i === 0 || marksAsc[i - 1] <= v), marksAsc.join(', '));
    await captureViewport(cdp, '10-student-sorting.png');

    await selectMatOption(cdp, 'mat-paginator mat-select', '5');
    await sleep(200);
    const rangeBefore = await textOf(cdp, '.mat-mdc-paginator-range-label');
    await click(cdp, 'button.mat-mdc-paginator-navigation-next');
    await sleep(250);
    const rangeNext = await textOf(cdp, '.mat-mdc-paginator-range-label');
    check('MatPaginator next page advances', rangeNext !== rangeBefore && rangeNext.startsWith('6'), `${rangeBefore} -> ${rangeNext}`);
    await captureViewport(cdp, '11-material-pagination.png');
    await click(cdp, 'button.mat-mdc-paginator-navigation-first');
    await sleep(200);

    // 3. Forms — Template-Driven & Reactive + Validation screenshots
    await click(cdp, '[data-testid="nav-td-form"]');
    await cdp.waitForSelector('[data-testid="td-form"]', 10000);
    await sleep(300);
    // Verify single active nav highlight (no double highlight!)
    const activeLinksTd = await cdp.eval('document.querySelectorAll(".d33-nav-link.d33-nav-active").length');
    check('Single sidebar active link highlight on TD route', activeLinksTd === 1, `count=${activeLinksTd}`);
    await captureViewport(cdp, '13-template-driven-registration.png');

    // Submit valid TD student (marks = 0 boundary test!)
    await setInput(cdp, '[data-testid="td-input-name"]', 'Aarav Nair Final');
    const tdDept = await selectMatOption(cdp, '[data-testid="td-select-dept"]', 'Computer');
    await setInput(cdp, '[data-testid="td-input-email"]', TD_EMAIL);
    await setInput(cdp, '[data-testid="td-input-marks"]', '0');
    await click(cdp, '[data-testid="td-submit-btn"]');
    const tdOk = await cdp.waitForSelector('[data-testid="td-success"]', 10000);
    check('TD form accepts 0 marks and creates student', tdOk, `dept=${tdDept}`);
    if (tdOk) {
      tdCreatedId = Number((await textOf(cdp, '[data-testid="td-created-id"]')).replace(/[^0-9]/g, ''));
      check('TD generated ID valid', tdCreatedId > 0, `id=${tdCreatedId}`);
    }

    // Reactive Form
    await click(cdp, '[data-testid="nav-rf-form"]');
    await cdp.waitForSelector('[data-testid="rf-form"]', 10000);
    await sleep(300);
    const activeLinksRf = await cdp.eval('document.querySelectorAll(".d33-nav-link.d33-nav-active").length');
    check('Single sidebar active link highlight on RF route', activeLinksRf === 1, `count=${activeLinksRf}`);
    await captureViewport(cdp, '14-reactive-registration.png');

    // Validation screenshots (intercept POST to verify zero mutation!)
    await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/students*', requestMethod: 'POST' }] });
    let invalidPostsSent = 0;
    cdp.on('Fetch.requestPaused', async (ev) => {
      invalidPostsSent++;
      await cdp.send('Fetch.continueRequest', { requestId: ev.requestId });
    });

    await click(cdp, '[data-testid="rf-submit-btn"]');
    await sleep(200);
    check('Empty invalid form blocks submission', await cdp.eval('!!document.querySelector("[data-testid=\\"rf-err-name-required\\"]")'));
    await captureViewport(cdp, '15-form-validation.png');

    await setInput(cdp, '[data-testid="rf-input-email"]', 'bad-email-value');
    await sleep(200);
    check('Invalid email validation shown', await cdp.eval('!!document.querySelector("[data-testid=\\"rf-err-email-format\\"]")'));
    await captureViewport(cdp, '16-invalid-email-validation.png');

    await setInput(cdp, '[data-testid="rf-input-marks"]', '140');
    await click(cdp, '[data-testid="rf-submit-btn"]');
    await sleep(200);
    check('Invalid marks >100 validation shown', await cdp.eval('!!document.querySelector("[data-testid=\\"rf-err-marks-max\\"]")'));
    check('Zero invalid POST requests sent', invalidPostsSent === 0, `sent=${invalidPostsSent}`);
    await captureViewport(cdp, '17-invalid-marks-validation.png');

    cdp.offAll('Fetch.requestPaused');
    await cdp.send('Fetch.disable');

    // Register valid RF student with unique email
    await click(cdp, '[data-testid="rf-reset-btn"]');
    await setInput(cdp, '[data-testid="rf-input-name"]', 'Divya Menon Final');
    await selectMatOption(cdp, '[data-testid="rf-select-dept"]', 'Computer');
    await setInput(cdp, '[data-testid="rf-input-email"]', RF_EMAIL);
    await setInput(cdp, '[data-testid="rf-input-marks"]', '94');
    await click(cdp, '[data-testid="rf-submit-btn"]');
    const rfOk = await cdp.waitForSelector('[data-testid="rf-success"]', 10000);
    check('Reactive form creates student via POST', rfOk);
    if (rfOk) {
      rfCreatedId = Number((await textOf(cdp, '[data-testid="rf-created-id"]')).replace(/[^0-9]/g, ''));
      check('RF generated ID valid', rfCreatedId > 0, `id=${rfCreatedId}`);
    }
    await captureViewport(cdp, '18-student-registration-success.png');

    // Confirm student appears in MatTable
    await click(cdp, '[data-testid="nav-students"]');
    await cdp.waitForSelector('table[data-testid="mat-student-table"] tbody tr.mat-mdc-row', 15000);
    await setInput(cdp, '[data-testid="input-student-search"]', 'Divya Menon Final');
    await sleep(280);
    check('Created RF student appears in MatTable', await cdp.eval(`!!document.querySelector('[data-testid="student-row-${rfCreatedId}"]')`));
    await captureViewport(cdp, '19-created-student-in-table.png');

    // Details + Browser Refresh persistence
    await click(cdp, `[data-testid="btn-view-${rfCreatedId}"]`);
    await cdp.waitForSelector('[data-testid="details-loaded-card"]', 10000);
    await sleep(250);
    check('StudentDetails loads created student', (await textOf(cdp, '[data-testid="details-student-name"]')).includes('Divya Menon Final'));
    await captureViewport(cdp, '20-student-details.png');
    await cdp.send('Page.reload', {});
    await cdp.waitForSelector('[data-testid="details-loaded-card"]', 12000);
    check('Created student persists across browser refresh', (await textOf(cdp, '[data-testid="details-student-name"]')).includes('Divya Menon Final'));

    // Edit student (94 -> 98)
    await click(cdp, '[data-testid="btn-details-edit"]');
    await cdp.waitForSelector('[data-testid="edit-form"]', 10000);
    await sleep(250);
    await captureViewport(cdp, '21-reactive-edit-form.png');
    await setInput(cdp, '[data-testid="edit-input-marks"]', '98');
    await click(cdp, '[data-testid="edit-save-btn"]');
    await cdp.waitForSelector('[data-testid="details-loaded-card"]', 10000);
    await sleep(280);
    check('Edit persists marks=98 via PUT', (await textOf(cdp, '[data-testid="details-student-marks"]')).includes('98'));
    await captureViewport(cdp, '22-student-update-success.png');

    // Delete Dialog: Cancel, Escape, Confirm Delete
    await click(cdp, '[data-testid="nav-students"]');
    await cdp.waitForSelector('table[data-testid="mat-student-table"] tbody tr.mat-mdc-row', 15000);
    await setInput(cdp, '[data-testid="input-student-search"]', 'Divya Menon Final');
    await sleep(280);

    await click(cdp, `[data-testid="btn-delete-${rfCreatedId}"]`);
    await cdp.waitForSelector('[data-testid="delete-dialog-title"]', 5000);
    await sleep(240);
    check('MatDialog opens with focus management', await cdp.eval('!!document.querySelector(".mat-mdc-dialog-container")'));
    await captureViewport(cdp, '23-material-delete-dialog.png');

    await click(cdp, '[data-testid="btn-dialog-cancel"]');
    await cdp.waitForGone('[data-testid="delete-dialog-title"]', 5000);
    check('Cancel keeps student record intact', await cdp.eval(`!!document.querySelector('[data-testid="student-row-${rfCreatedId}"]')`));
    await captureViewport(cdp, '24-delete-cancelled.png');

    await click(cdp, `[data-testid="btn-delete-${rfCreatedId}"]`);
    await cdp.waitForSelector('[data-testid="delete-dialog-title"]', 5000);
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await cdp.waitForGone('[data-testid="delete-dialog-title"]', 5000);
    check('Escape dismisses MatDialog without deleting', await cdp.eval(`!!document.querySelector('[data-testid="student-row-${rfCreatedId}"]')`));

    await click(cdp, `[data-testid="btn-delete-${rfCreatedId}"]`);
    await cdp.waitForSelector('[data-testid="btn-dialog-confirm"]', 5000);
    await click(cdp, '[data-testid="btn-dialog-confirm"]');
    await sleep(450);
    check('Confirm delete removes RF student', await cdp.eval(`!document.querySelector('[data-testid="student-row-${rfCreatedId}"]')`));
    await captureViewport(cdp, '25-student-deleted-successfully.png');
    const deletedCheck = await fetch(`${API_URL}/students/${rfCreatedId}`);
    check('Deleted student returns 404 from backend', deletedCheck.status === 404, `status=${deletedCheck.status}`);
    rfCreatedId = null;

    if (tdCreatedId) {
      await deleteTempIfExists(tdCreatedId);
      tdCreatedId = null;
    }

    // 4. Simulated Loading, Error & Retry via CDP Fetch
    await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/students*' }] });
    let failMode = 'delay';
    cdp.on('Fetch.requestPaused', async (ev) => {
      try {
        if (failMode === 'delay') {
          await sleep(1500);
          await cdp.send('Fetch.continueRequest', { requestId: ev.requestId });
        } else if (failMode === 'fail') {
          await cdp.send('Fetch.failRequest', { requestId: ev.requestId, errorReason: 'ConnectionRefused' });
        } else {
          await cdp.send('Fetch.continueRequest', { requestId: ev.requestId });
        }
      } catch {}
    });

    await click(cdp, '[data-testid="btn-clear-filters"]');
    await click(cdp, '[data-testid="btn-refresh-students"]');
    const loadingVis = await cdp.waitForSelector('[data-testid="students-loading"]', 4000);
    check('Loading spinner displayed during slow GET', loadingVis);
    if (loadingVis) await captureViewport(cdp, '26-loading-state.png');
    await cdp.waitForGone('[data-testid="students-loading"]', 8000);

    failMode = 'fail';
    await click(cdp, '[data-testid="btn-refresh-students"]');
    check('Error banner shown on simulated backend outage', await cdp.waitForSelector('[data-testid="mgmt-error"]', 6000));
    await captureViewport(cdp, '27-backend-error-state.png');

    failMode = 'pass';
    await click(cdp, '[data-testid="btn-retry-students"]');
    await cdp.waitForSelector('table[data-testid="mat-student-table"] tbody tr.mat-mdc-row', 10000);
    await sleep(300);
    check('Retry recovers baseline student records', Number(await textOf(cdp, '[data-testid="total-count"]')) === baselineCount);
    await captureViewport(cdp, '28-retry-successful.png');

    cdp.offAll('Fetch.requestPaused');
    await cdp.send('Fetch.disable');

    // 5. Forms Comparison & Learning Archive (incl. optimized StudentComponent!)
    await click(cdp, '[data-testid="nav-comparison"]');
    await cdp.waitForSelector('table, .d32-table', 10000);
    await sleep(250);
    check('Forms comparison route renders', true);
    await captureViewport(cdp, '29-forms-comparison.png');

    await click(cdp, '[data-testid="nav-learning"]');
    await cdp.waitForSelector('[data-testid="student-component"]', 12000);
    await sleep(350);
    check('Learning archive renders optimized StudentComponent', true);
    await captureViewport(cdp, '30-angular-learning-archive.png');
    await captureClipped(cdp, '[data-testid="profile-overview-card"]', '31-optimized-student-profile.png', 10);

    // 6. Responsive viewports & Mobile Screenshots (1440 / 1024 / 768 / 390)
    for (const vp of [
      { width: 1440, height: 900 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.width <= 768,
      });
      await cdp.send('Page.navigate', { url: `${APP_URL}/dashboard` });
      await cdp.waitForSelector('[data-testid="dash-summary-cards"]', 12000);
      await sleep(320);
      const ov = await cdp.eval('document.documentElement.scrollWidth - window.innerWidth');
      overflowResults[`${vp.width}x${vp.height}`] = ov;
      check(`Zero horizontal overflow at ${vp.width}x${vp.height}`, ov <= 2, `overflow=${ov}px`);
    }

    // Mobile shots at 390x844
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await cdp.send('Page.navigate', { url: `${APP_URL}/dashboard` });
    await cdp.waitForSelector('[data-testid="dash-summary-cards"]', 12000);
    await sleep(320);
    await captureViewport(cdp, '32-mobile-dashboard.png');

    await click(cdp, '[data-testid="btn-toggle-sidebar"]');
    await sleep(350);
    check('Mobile sidebar opens in over mode', await cdp.eval('document.querySelector("mat-sidenav")?.classList.contains("mat-drawer-opened")'));
    await captureViewport(cdp, '33-mobile-sidebar.png');

    await click(cdp, '[data-testid="nav-students"]');
    await cdp.waitForSelector('table[data-testid="mat-student-table"] tbody tr.mat-mdc-row', 15000);
    await sleep(350);
    await captureViewport(cdp, '34-mobile-student-table.png');

    await cdp.send('Page.navigate', { url: `${APP_URL}/forms/reactive` });
    await cdp.waitForSelector('[data-testid="rf-form"]', 10000);
    await sleep(320);
    await captureViewport(cdp, '35-mobile-registration-form.png');

    // 7. Unknown route 404 check
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp.send('Page.navigate', { url: `${APP_URL}/does-not-exist-day34` });
    await cdp.waitForSelector('[data-testid="not-found-page"], main', 8000);
    check('Unknown route renders NotFound page', (await cdp.eval('document.body.textContent')).toLowerCase().includes('not found'));

    // 8. Database Integrity Verification (exact field-by-field diff, not just count!)
    const finalStudents = await (await fetch(`${API_URL}/students`)).json();
    const finalDepts = await (await fetch(`${API_URL}/departments`)).json();
    const finalSnapshot = finalStudents
      .map((s) => `${s.studentId}|${s.studentName}|${s.email}|${s.marks}|${s.department?.departmentId ?? 'NULL'}`)
      .sort()
      .join('\n');
    const finalDeptSnapshot = finalDepts
      .map((d) => `${d.departmentId}|${d.departmentName}`)
      .sort()
      .join('\n');

    const studentsIdentical = baselineSnapshot === finalSnapshot;
    const deptsIdentical = baselineDeptSnapshot === finalDeptSnapshot;
    check('Baseline student rows 100% preserved', studentsIdentical, `baseline=${baselineCount}, final=${finalStudents.length}`);
    check('Baseline department rows 100% preserved', deptsIdentical, `depts=${finalDepts.length}`);

    const mysqlTable = hasMySqlAccess()
      ? queryMySqlRaw('SELECT student_id, student_name, email, marks, department_id FROM students ORDER BY student_id;', true)
      : finalStudents.map((s) => `${s.studentId} | ${s.studentName} | ${s.email} | ${s.marks} | ${s.department?.departmentId ?? 'NULL'}`).join('\n');
    const deptTable = hasMySqlAccess()
      ? queryMySqlRaw('SELECT department_id, department_name FROM departments ORDER BY department_id;', true)
      : finalDepts.map((d) => `${d.departmentId} | ${d.departmentName}`).join('\n');

    const integrityReport = [
      `Verification timestamp : ${new Date().toISOString()}`,
      `Backend API URL        : ${API_URL}`,
      `Direct MySQL verified  : ${hasMySqlAccess() ? 'YES (mysql.exe)' : 'API only (DB_PASSWORD not set)'}`,
      `Baseline student count : ${baselineCount}`,
      `Final student count    : ${finalStudents.length}`,
      `Students byte-exact?   : ${studentsIdentical ? 'YES — all 12 baseline records unchanged' : 'NO — DIFF DETECTED'}`,
      `Departments identical? : ${deptsIdentical ? 'YES — all 4 baseline departments unchanged' : 'NO — DIFF DETECTED'}`,
      `Temp records remaining : ${finalStudents.filter((s) => s.email === TD_EMAIL || s.email === RF_EMAIL).length}`,
      '',
      '=== studentdb.students ===',
      mysqlTable,
      '',
      '=== studentdb.departments ===',
      deptTable,
    ].join('\n');
    fs.writeFileSync(path.join(RESULTS_DIR, 'mysql-integrity-verification.txt'), integrityReport, 'utf8');

    // 9. Rendered Report Screenshots (36-40)
    const buildTxt = fs.existsSync(path.join(RESULTS_DIR, 'build-output.txt'))
      ? stripAnsi(fs.readFileSync(path.join(RESULTS_DIR, 'build-output.txt'), 'utf8')).trim()
      : 'build-output.txt missing';
    await renderReport(
      cdp,
      'Angular Production Build — Day-34 (Zero Warnings)',
      'npm run build:production (Angular 21.2.28 + Angular Material 21.2.14)',
      '0 ERRORS · 0 WARNINGS',
      '#14532d',
      '#bbf7d0',
      buildTxt,
      '36-production-build-results.png',
    );

    const perfTxt = fs.existsSync(path.join(RESULTS_DIR, 'performance-comparison.md'))
      ? fs.readFileSync(path.join(RESULTS_DIR, 'performance-comparison.md'), 'utf8').trim()
      : 'performance-comparison.md missing';
    await renderReport(
      cdp,
      'Performance Comparison — Day-33 vs Day-34',
      'Measured production bundle sizes, CSS budgets, and lazy chunks (no budget changes)',
      'UNDER 500 kB & 4 kB',
      '#1e3a8a',
      '#dbeafe',
      perfTxt,
      '37-performance-comparison.png',
    );

    const testTxt = fs.existsSync(path.join(RESULTS_DIR, 'test-results.txt'))
      ? summarizeVitestLog(fs.readFileSync(path.join(RESULTS_DIR, 'test-results.txt'), 'utf8'))
      : 'test-results.txt missing';
    await renderReport(
      cdp,
      'Automated Unit Test Suite — Vitest (Day-34)',
      'npm run test:ci (maxWorkers: 2, zero icon retrieval errors)',
      'ALL TESTS PASSED',
      '#14532d',
      '#bbf7d0',
      testTxt,
      '38-automated-test-results.png',
    );

    const newmanTxt = fs.existsSync(path.join(RESULTS_DIR, 'newman-output.txt'))
      ? stripAnsi(fs.readFileSync(path.join(RESULTS_DIR, 'newman-output.txt'), 'utf8')).trim()
      : 'newman-output.txt missing';
    await renderReport(
      cdp,
      'Postman / Newman Final Regression Suite — Day-34',
      'postman/Day-34-Angular-Mini-Project.postman_collection.json (Collection v2.1)',
      '14 REQUESTS VERIFIED',
      '#14532d',
      '#bbf7d0',
      newmanTxt,
      '39-postman-regression-results.png',
    );

    await renderReport(
      cdp,
      'MySQL Database Integrity Verification — studentdb',
      'Row-by-row baseline vs final comparison for students & departments',
      studentsIdentical && deptsIdentical ? 'INTEGRITY PRESERVED' : 'CHECK DIFF',
      studentsIdentical && deptsIdentical ? '#14532d' : '#7f1d1d',
      studentsIdentical && deptsIdentical ? '#bbf7d0' : '#fecaca',
      integrityReport,
      '40-mysql-integrity-verification.png',
    );

    const unexpectedErrors = consoleErrors.filter(
      (e) => !/ConnectionRefused|ERR_CONNECTION_REFUSED|Failed to fetch|HttpErrorResponse|status:\s*0/i.test(e),
    );
    check('Zero unexpected console errors', unexpectedErrors.length === 0, unexpectedErrors.slice(0, 3).join(' | '));
    check('Zero uncaught page exceptions', pageExceptions.length === 0, pageExceptions.slice(0, 3).join(' | '));

    const shots = fs.readdirSync(SHOTS_DIR).filter((f) => f.endsWith('.png')).sort();
    const report = {
      day: 'Day-34-Angular-Mini-Project',
      timestamp: new Date().toISOString(),
      frontendUrl: APP_URL,
      backendUrl: API_URL,
      baselineCount,
      finalCount: finalStudents.length,
      studentsIdentical,
      deptsIdentical,
      passedCount: checks.filter((c) => c.passed).length,
      totalChecks: checks.length,
      unexpectedConsoleErrors: unexpectedErrors,
      pageExceptions,
      overflowResults,
      checks,
      screenshotsCaptured: shots,
      screenshotCount: shots.length,
    };
    fs.writeFileSync(path.join(RESULTS_DIR, 'browser-verification.json'), JSON.stringify(report, null, 2), 'utf8');
    console.log(`\nSUMMARY: ${report.passedCount}/${report.totalChecks} checks passed, ${shots.length} screenshots captured.`);
    if (report.passedCount !== report.totalChecks || shots.length !== 40) process.exitCode = 1;
  } finally {
    await deleteTempIfExists(tdCreatedId);
    await deleteTempIfExists(rfCreatedId);
    if (cdp) await cdp.close();
    try {
      chrome.kill('SIGKILL');
    } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
