const LIMIT = 10 * 1024 * 1024;
const PUBLIC_ORIGIN = 'https://images.savermarketshop.com';
const reply = (status, data) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

function extension(bytes) {
  const starts = (...values) => values.every((v, i) => bytes[i] === v);
  if (starts(0xff, 0xd8, 0xff)) return 'jpg';
  if (starts(137, 80, 78, 71, 13, 10, 26, 10)) return 'png';
  const ascii = (a, b) => String.fromCharCode(...bytes.subarray(a, b));
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  return null;
}

export async function onRequestPost({ request, env }) {
  if (!env.PRODUCT_IMAGES || !env.AUTH_ORIGIN || !env.AUTH_PUBLISHABLE_KEY) return reply(503, {error: 'Uploads unavailable'});
  const authorization = request.headers.get('Authorization') || '';
  if (!/^Bearer [^\s]+$/.test(authorization)) return reply(401, {error: 'Sign in required'});
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return reply(403, {error: 'Origin rejected'});
  const headers = {Authorization: authorization, apikey: env.AUTH_PUBLISHABLE_KEY};
  const user = await fetch(new URL('/auth/v1/user', env.AUTH_ORIGIN), {headers, redirect:'error'});
  if (!user.ok) return reply(user.status >= 500 ? 503 : 401, {error:'Authentication failed'});
  const {id} = await user.json();
  if (!id) return reply(401, {error:'Missing identity'});
  const adminUrl = new URL('/rest/v1/admin_users', env.AUTH_ORIGIN);
  adminUrl.search = new URLSearchParams({select:'user_id', user_id:'eq.' + id}).toString();
  const admin = await fetch(adminUrl, {headers, redirect:'error'});
  if (!admin.ok) return reply(503, {error:'Administrator lookup failed'});
  if (!(await admin.json()).some(row => row.user_id === id)) return reply(403, {error:'Administrator required'});
  const size = Number(request.headers.get('Content-Length'));
  if (size > LIMIT) return reply(413, {error:'Maximum image size is 10 MiB'});
  if (!request.body) return reply(400, {error:'Missing file'});
  const reader = request.body.getReader(), chunks = [];
  let total = 0;
  while (true) {
    const {done,value} = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > LIMIT) { await reader.cancel(); return reply(413, {error:'Maximum image size is 10 MiB'}); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
  const ext = extension(bytes);
  if (!ext) return reply(415, {error:'Use JPEG, PNG or WebP'});
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const digest = Array.from(hash, b => b.toString(16).padStart(2,'0')).join('');
  const key = 'uploads/' + digest + '.' + ext;
  await env.PRODUCT_IMAGES.put(key, bytes, {
    onlyIf: {etagDoesNotMatch:'*'},
    httpMetadata: {contentType: 'image/' + (ext === 'jpg' ? 'jpeg' : ext), cacheControl: 'public, max-age=31536000, immutable'}
  });
  return reply(200, {url: PUBLIC_ORIGIN + '/' + key});
}
