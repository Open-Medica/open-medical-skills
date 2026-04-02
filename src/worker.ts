/**
 * OpenMedica Combined Worker
 *
 * Serves static Astro site + API routes from a single Cloudflare Worker.
 * Static files are served via the ASSETS binding (Cloudflare Pages-style).
 * API and auth routes are handled by the Hono app in api/src/index.ts.
 */
import app from '../api/src/index';

export interface WorkerEnv {
  ASSETS: Fetcher;
  DB: D1Database;
  // Auth (set via wrangler secret)
  GITHUB_CLIENT_ID: string;
  GITHUB_CLIENT_SECRET: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  RESEND_API_KEY: string;
  SITE_URL: string;
  API_KEY?: string;
  // Search
  QDRANT_URL: string;
  QDRANT_COLLECTION: string;
  SURREALDB_URL: string;
  SURREALDB_NS: string;
  SURREALDB_DB: string;
  SURREALDB_USER: string;
  SURREALDB_PASS: string;
  ALLOWED_ORIGIN: string;
  // Cloudflare Access service token (optional — for tunnel auth)
  CF_ACCESS_CLIENT_ID?: string;
  CF_ACCESS_CLIENT_SECRET?: string;
}

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // API and auth routes -> Hono app
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) {
      return app.fetch(request, env, ctx);
    }

    // Everything else -> static assets (Astro site)
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<WorkerEnv>;
