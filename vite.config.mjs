import { defineConfig } from 'vite';

const [owner, repository] = (process.env.GITHUB_REPOSITORY ?? '').split('/');
const githubBase = owner && repository && repository.toLowerCase() !== `${owner.toLowerCase()}.github.io`
  ? `/${repository}/`
  : '/';
const base = process.env.PAGES_BASE || githubBase;
if (!/^\/(?:[\w.-]+\/)*$/.test(base)) throw new Error('PAGES_BASE must start and end with a slash');
const origin = owner && repository ? `https://${owner.toLowerCase()}.github.io` : '';

export default defineConfig({
  base,
  plugins: [{
    name: 'albatros-social-image',
    transformIndexHtml() {
      return [{
        tag: 'meta',
        attrs: { property: 'og:image', content: `${origin}${base}banner.webp` },
        injectTo: 'head',
      }];
    },
  }],
});
