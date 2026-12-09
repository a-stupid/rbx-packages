import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Using relative base './' with hash routing so GitHub Pages works under any repository name
export default defineConfig({
  plugins: [react()],
  base: './',
});
