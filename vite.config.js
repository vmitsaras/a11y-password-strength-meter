import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        german: resolve(root, 'index-de.html'),
        main: resolve(root, 'index.html'),
        statusIcons: resolve(root, 'status-icons.html')
      }
    }
  },
  server: {
    open: false
  }
});
