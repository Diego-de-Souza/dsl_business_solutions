import { defineConfig } from 'astro/config';
import config from './src/config.json' with { type: 'json' };

export default defineConfig({
  site: config.dominio || undefined,
  trailingSlash: 'always',
  // Tudo em arquivo externo: assim a CSP em public/_headers dispensa 'unsafe-inline'.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
