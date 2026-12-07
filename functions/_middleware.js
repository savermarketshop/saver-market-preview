// Preview-only. Also applies noindex and connection isolation to function-rendered HTML.
export async function onRequest(context) {
  const response = new Response(await context.next());
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  response.headers.set('Content-Security-Policy', "connect-src 'self' https://cdn.jsdelivr.net; form-action 'self'");
  return response;
}
