import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const isGitHubPages = process.env.GITHUB_PAGES === 'true';

export default defineConfig({
  base: isGitHubPages ? '/a11y-password-strength-meter/' : '/',
  build: {
    rollupOptions: {
      input: {
        localized: resolve(root, 'localized.html'),
        main: resolve(root, 'index.html'),
        registerForm: resolve(root, 'register-form.html'),
        statusIcons: resolve(root, 'status-icons.html')
      }
    }
  },
  server: {
    open: false
  }
});
