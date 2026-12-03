import { applySecurityHeaders, handleCspReport, type CspMode } from './security';

interface Env {
  CSP_MODE: CspMode;
}

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/csp-report') {
      return handleCspReport(request);
    }

    // Situs ini statis: selain GET dan HEAD, tidak ada yang sah.
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }

    // Diteruskan ke origin (GitHub Pages) lewat proxy Cloudflare.
    const response = await fetch(request);

    return applySecurityHeaders(response, env.CSP_MODE);
  },
} satisfies ExportedHandler<Env>;