import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { execSync } from 'node:child_process';

const TARGET = 'https://beta-auth.taostats.io';

// Pull a Cloudflare Access JWT from the local cloudflared cache.
// Run `cloudflared access login <TARGET>` once to populate it.
function getCfAccessToken() {
  try {
    const token = execSync(`cloudflared access token -app=${TARGET}`, {
      stdio: ['ignore', 'pipe', 'pipe'],
    })
      .toString()
      .trim();
    if (!token || token.toLowerCase().includes('unable')) {
      throw new Error(token);
    }
    console.log('[cf-access] token loaded from cloudflared');
    return token;
  } catch (err) {
    console.warn(
      '\n[cf-access] WARNING: could not get token from cloudflared.\n' +
        '  Run:  cloudflared access login ' +
        TARGET +
        '\n  Error: ' +
        (err.message || err) +
        '\n'
    );
    return null;
  }
}

const cfToken = getCfAccessToken();

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: TARGET,
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        headers: {
          ...(cfToken ? { 'cf-access-token': cfToken } : {}),
          ...(cfToken ? { cookie: `CF_Authorization=${cfToken}` } : {}),
          'User-Agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        },
      },
    },
  },
});
