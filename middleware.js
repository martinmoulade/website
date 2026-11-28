// Password gate for the whole site, run by Vercel Routing Middleware before any file is served.
// The password lives in the SITE_PASSWORD environment variable on Vercel (never in this repo).

export const config = {
  matcher: '/:path*',
};

const COOKIE = 'site_auth';
const LOGIN_PATH = '/__login';
const MAX_AGE = 60 * 60 * 24 * 30; // stay signed in for 30 days

async function sha256(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function readCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  const match = header.split(/;\s*/).find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : '';
}

// Only allow redirects back to a path on this site
function safeNext(value) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function loginPage({ next, error }) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Martin Legrand — Password</title>
<style>
  :root { --bg:#f2f2f2; --ink:#1d1610; --surface:rgba(0,0,0,.06); --chip:rgba(0,0,0,.1); --field:#fff; color-scheme:light; }
  @media (prefers-color-scheme: dark) { :root { --bg:#121110; --ink:#f2f2f2; --surface:rgba(255,255,255,.07); --chip:rgba(255,255,255,.12); --field:#1f1d1b; color-scheme:dark; } }
  * { box-sizing:border-box; }
  html, body { margin:0; height:100%; }
  body { display:flex; flex-direction:column; gap:10px; padding:10px; background:var(--bg); color:var(--ink);
         font:400 12px/1.2 "Plain","Helvetica Neue",Helvetica,Arial,sans-serif; -webkit-font-smoothing:antialiased; }
  .pill { display:flex; align-items:center; height:25px; padding:0 10px; border-radius:100px; background:var(--surface); }
  .pill span { flex:1 1 0; }
  .card { flex:1; display:grid; place-items:center; border-radius:100px; background:var(--surface); padding:40px 20px; }
  form { display:flex; flex-direction:column; align-items:flex-start; gap:20px; width:100%; max-width:248px; }
  .row { display:flex; gap:10px; width:100%; }
  input { flex:1; min-width:0; height:25px; padding:0 14px; border:0; border-radius:20px; background:var(--field); color:inherit; font:inherit; }
  input:focus-visible, button:focus-visible { outline:2px solid #ffa601; outline-offset:2px; }
  button { height:25px; padding:0 16px; border:0; border-radius:20px; background:var(--chip); color:inherit; font:inherit; cursor:pointer; }
  button:hover { background:rgba(0,0,0,.18); }
  .error { color:#e63700; }
  @media (max-width:699px) { .card { border-radius:70px; } }
</style>
</head>
<body>
  <div class="pill"><span>Martin Legrand</span><span>Digital design</span></div>
  <main class="card">
    <form method="post" action="${LOGIN_PATH}">
      <label for="password">This site is password protected.</label>
      <input type="hidden" name="next" value="${escapeHtml(next)}">
      <div class="row">
        <input id="password" name="password" type="password" inputmode="numeric" autocomplete="current-password" placeholder="Password" required autofocus>
        <button type="submit">Enter</button>
      </div>
      ${error ? '<p class="error" role="alert">Wrong password, try again.</p>' : ''}
    </form>
  </main>
</body>
</html>`;
  return new Response(html, {
    status: 401,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
    },
  });
}

export default async function middleware(request) {
  const password = process.env.SITE_PASSWORD;
  if (!password) {
    // Fail closed: never serve the site if the password isn't configured
    return new Response('Site password is not configured.', { status: 503, headers: { 'cache-control': 'no-store' } });
  }

  const token = await sha256(`martin-legrand-site:${password}`);
  const url = new URL(request.url);

  // Handle the password form
  if (url.pathname === LOGIN_PATH && request.method === 'POST') {
    const form = await request.formData();
    const next = safeNext(form.get('next'));
    const attempt = String(form.get('password') || '');
    if (safeEqual(await sha256(`martin-legrand-site:${attempt}`), token)) {
      return new Response(null, {
        status: 303,
        headers: {
          location: next,
          'set-cookie': `${COOKIE}=${token}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
          'cache-control': 'no-store',
        },
      });
    }
    return loginPage({ next, error: true });
  }

  // Already signed in: continue to the requested file
  if (safeEqual(readCookie(request, COOKIE), token)) {
    if (url.pathname === LOGIN_PATH) return Response.redirect(new URL('/', request.url), 303);
    return; // returning nothing lets the request through
  }

  return loginPage({ next: url.pathname === LOGIN_PATH ? '/' : url.pathname + url.search, error: false });
}
