import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { site } from './src/config.ts';
import { operatingMode } from './site-state.mjs';

if (operatingMode !== 'NORMAL' && operatingMode !== 'CODE_RED') {
  throw new Error('Operating mode must be NORMAL or CODE_RED');
}

const [owner, repository] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const githubBase = owner && repository && repository.toLowerCase() !== `${owner.toLowerCase()}.github.io`
  ? `/${repository}/`
  : '/';
const base = process.env.PAGES_BASE || githubBase;
if (!/^\/(?:[\w.-]+\/)*$/.test(base)) throw new Error('PAGES_BASE must start and end with a slash');
const origin = owner && repository ? `https://${owner.toLowerCase()}.github.io` : '';

export default defineConfig({
  base,
  plugins: [
    operatingMode === 'CODE_RED' && {
      name: 'albatros-code-red',
      transformIndexHtml: {
        order: 'pre',
        handler() {
          return readFileSync(new URL('./emergency.html', import.meta.url), 'utf8')
            .replace('{{DISCORD_URL}}', site.discord);
        },
      },
    },
    {
      name: 'albatros-social-image',
      transformIndexHtml() {
        return [{
          tag: 'meta',
          attrs: { property: 'og:image', content: `${origin}${base}${operatingMode === 'CODE_RED' ? 'albatross.webp' : 'banner.webp'}` },
          injectTo: 'head',
        }];
      },
    },
  ],
});
