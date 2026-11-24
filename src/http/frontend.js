import { readFile } from 'node:fs/promises';

// Explicit routes keep the frontend available in Node, Docker and Vercel without
// exposing arbitrary files from the application directory.
export function registerFrontend(app) {
  for (const [path, file, type] of [
    ['/', 'index.html', 'text/html; charset=utf-8'],
    ['/assets/app.css', 'app.css', 'text/css; charset=utf-8'],
    ['/assets/app.js', 'app.js', 'text/javascript; charset=utf-8'],
    ['/assets/favicon.svg', 'favicon.svg', 'image/svg+xml'],
  ]) {
    app.get(path, { schema: { hide: true } }, async (_request, reply) => {
      reply.header('Cache-Control', 'no-cache');
      reply.header('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
      return reply.type(type).send(await readFile(new URL('../public/' + file, import.meta.url)));
    });
  }
}
