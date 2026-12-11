import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { adminPlugin } from './admin-plugin';

export default defineConfig({
  base: './',
  plugins: [react(), adminPlugin()],
});
