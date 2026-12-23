import { defineConfig } from 'vite';

export default defineConfig({
  // Салыстырмалы жолдар: сайт кез келген домен мен ішкі папкада жұмыс істейді
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets',
  },
});
