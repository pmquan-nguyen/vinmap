// The small server beside the static site. Everything outside /api/ comes from dist/, which Cloudflare serves by itself.
import { reply } from './guard.js';
import * as ask from './ask.js';
import * as report from './report.js';
import * as status from './status.js';

const ROUTES = { '/api/ask': ask, '/api/report': report, '/api/status': status };

export default {
  async fetch(request, env) {
    const route = ROUTES[new URL(request.url).pathname]; if (!route) return reply({ error: 'path' }, 404);
    const run = { GET: route.get, POST: route.post }[request.method]; return run ? run({ request, env }) : reply({ error: 'method' }, 405);
  },
};
