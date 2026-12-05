import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  dev: {
    server: {
      port: 3001,
      strictPort: true,
    },
  },
  manifest: {
    name: 'Extractum',
    description: 'DOM article parser, YouTube transcript extractor & OCR clipper',
    externally_connectable: {
      matches: ['http://localhost:5173/*'],
    },
    icons: {
      16: 'favicon.png',
      32: 'favicon.png',
      48: 'favicon.png',
      128: 'favicon.png',
    },
    action: {
      default_icon: {
        16: 'favicon.png',
        32: 'favicon.png',
        48: 'favicon.png',
        128: 'favicon.png',
      },
    },
    permissions: ['activeTab', 'scripting', 'storage'],
    host_permissions: ['<all_urls>'],
  },
});
