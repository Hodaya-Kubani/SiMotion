// הגדרות הכלי שמריץ ובונה את צד הלקוח
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});