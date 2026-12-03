export type CspMode = 'report-only' | 'enforce';

const CSP = [
  "default-src 'self'",
  // Tanpa 'unsafe-inline': skrip tema sudah dipindah ke file eksternal.
  "script-src 'self' 'inline-speculation-rules'",
  // Masih ada <style> inline (warna latar html dan <noscript>).
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
  'report-uri /csp-report',
].join('; ');

export function applySecurityHeaders(response: Response, mode: CspMode): Response {
  const headers = new Headers(response.headers);

  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');

  // CSP hanya relevan untuk dokumen HTML.
  const isHtml = headers.get('Content-Type')?.includes('text/html') ?? false;

  if (isHtml) {
    const name = mode === 'enforce' ? 'Content-Security-Policy' : 'Content-Security-Policy-Report-Only';
    headers.set(name, CSP);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

/** Terima laporan pelanggaran CSP. Kecil, tanpa penyimpanan, hanya dicatat. */
export async function handleCspReport(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  }

  const length = Number(request.headers.get('Content-Length') ?? '0');

  if (!Number.isFinite(length) || length > 8192) {
    return new Response(null, { status: 413 });
  }

  const body = (await request.text()).slice(0, 8192);
  console.log('[csp-report]', body);

  return new Response(null, { status: 204 });
}