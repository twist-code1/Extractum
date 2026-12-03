import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Extractum',
    description: 'DOM article parser, YouTube transcript extractor & OCR clipper',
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