// Preview-only. Also applies noindex and connection isolation to function-rendered HTML.
export async function onRequest(context) {
  const upstream = await context.next();
  const response = new Response(upstream.body, upstream);
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Content-Security-Policy', "connect-src 'self' https://cdn.jsdelivr.net; form-action 'self'");
  return response;
}
