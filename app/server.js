// TaskFlow: a tiny project-management demo app for Playwright exercises (no dependencies).
// Env vars:
//   PORT        (default 3000)
//   LATENCY_MS  simulated server response time per page (default 300) - makes runtimes realistic
//   UI_CHANGE=1 simulates a small CSS regression: `button { margin-top: 50px }`
const http = require('http');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const LATENCY_MS = Number(process.env.LATENCY_MS ?? 300);
const UI_CHANGE = process.env.UI_CHANGE === '1';
const sessions = new Set();

const CSS = `
* { box-sizing: border-box; }
body { margin: 0; font-family: Arial, Helvetica, sans-serif; background: #f4f6f9; color: #1f2933; }
header { background: #1d4ed8; color: #fff; padding: 14px 28px; display: flex; justify-content: space-between; align-items: center; }
header a { color: #fff; margin-left: 18px; text-decoration: none; font-size: 14px; }
main { padding: 28px; max-width: 960px; margin: 0 auto; }
.card { background: #fff; border: 1px solid #d9e2ec; border-radius: 8px; padding: 20px; }
.login { max-width: 360px; margin: 60px auto; }
label { display: block; font-size: 14px; margin: 14px 0 6px; }
input { width: 100%; padding: 10px; border: 1px solid #bcccdc; border-radius: 6px; font-size: 14px; }
button { background: #1d4ed8; color: #fff; border: 0; border-radius: 6px; padding: 10px 18px; font-size: 14px; cursor: pointer; }
.login button { width: 100%; margin-top: 20px; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 18px 0; }
.stat strong { display: block; font-size: 28px; margin-top: 6px; }
table { width: 100%; border-collapse: collapse; background: #fff; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e4e7eb; font-size: 14px; }
.toolbar { display: flex; justify-content: space-between; align-items: center; }
[role=alert] { color: #b91c1c; font-size: 14px; margin-top: 12px; }
${UI_CHANGE ? 'button { margin-top: 50px; }' : ''}
`;

const TASKS = [
  ['Design onboarding flow', 'Ana', 'In progress'],
  ['Fix login timeout', 'Luis', 'Open'],
  ['Write release notes', 'Marta', 'Done'],
  ['Migrate CI to new runners', 'Pedro', 'Open'],
  ['Review dashboard copy', 'Sara', 'In progress'],
];

const html = (title, body) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>${title} - TaskFlow</title><style>${CSS}</style></head><body>${body}</body></html>`;

const shell = (title, content) => html(title, `<header><strong>TaskFlow</strong>
<nav aria-label="Main"><a href="/dashboard">Dashboard</a><a href="/projects">Projects</a><a href="/team">Team</a><a href="/reports">Reports</a></nav></header>
<main>${content}</main>`);

const pages = {
  '/dashboard': () => shell('Dashboard', `<div class="toolbar"><h1>Dashboard</h1><button type="button">New task</button></div>
    <section class="stats" aria-label="Task summary">
      <div class="card stat">Open tasks<strong>12</strong></div>
      <div class="card stat">In progress<strong>5</strong></div>
      <div class="card stat">Done this week<strong>23</strong></div>
    </section>
    <table aria-label="Recent tasks"><thead><tr><th>Task</th><th>Owner</th><th>Status</th></tr></thead><tbody>
    ${TASKS.map(t => `<tr><td>${t[0]}</td><td>${t[1]}</td><td>${t[2]}</td></tr>`).join('')}</tbody></table>`),
  '/projects': () => shell('Projects', '<h1>Projects</h1><p>Website redesign &middot; Mobile app &middot; Internal tools</p>'),
  '/team': () => shell('Team', '<h1>Team</h1><p>5 members</p>'),
  '/reports': () => shell('Reports', '<h1>Reports</h1><p>Weekly velocity: 23 tasks</p>'),
};

const loginPage = (error = '') => html('Sign in', `<main><form class="card login" method="post" action="/login">
<h1>Sign in to TaskFlow</h1>
<label for="username">Username</label><input id="username" name="username" autocomplete="username">
<label for="password">Password</label><input id="password" name="password" type="password">
<button type="submit">Sign in</button>${error ? `<p role="alert">${error}</p>` : ''}</form></main>`);

function respond(res, status, body, headers = {}) {
  setTimeout(() => {
    res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', ...headers });
    res.end(body);
  }, LATENCY_MS);
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const token = /(?:^|;\s*)session=([a-f0-9]+)/.exec(req.headers.cookie || '')?.[1];
  const loggedIn = token && sessions.has(token);

  if (url.pathname === '/health') { res.writeHead(200); return res.end('ok'); }
  if (url.pathname === '/login' && req.method === 'GET') return respond(res, 200, loginPage());
  if (url.pathname === '/login' && req.method === 'POST') {
    let body = '';
    req.on('data', c => (body += c));
    return req.on('end', () => {
      const p = new URLSearchParams(body);
      if (p.get('username') !== 'demo' || p.get('password') !== 'demo123') {
        return respond(res, 401, loginPage('Invalid username or password'));
      }
      const t = crypto.randomBytes(16).toString('hex');
      sessions.add(t);
      respond(res, 302, '', { 'Set-Cookie': `session=${t}; HttpOnly; Path=/`, Location: '/dashboard' });
    });
  }
  if (!loggedIn) return respond(res, 302, '', { Location: '/login' });
  const page = pages[url.pathname === '/' ? '/dashboard' : url.pathname];
  if (page) return respond(res, 200, page());
  respond(res, 404, shell('Not found', '<h1>Not found</h1>'));
}).listen(PORT, () => console.log(`TaskFlow on http://localhost:${PORT} (latency ${LATENCY_MS}ms${UI_CHANGE ? ', UI_CHANGE on' : ''})`));
