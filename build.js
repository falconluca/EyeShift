import { build } from 'vite';
import { resolve } from 'path';
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'fs';

const __dirname = resolve();

// Content script 配置：IIFE 格式
const contentScriptConfig = {
  configFile: false,
  root: __dirname,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(__dirname, 'src/content/overlay.ts'),
      output: {
        entryFileNames: 'content.js',
        format: 'iife',
      },
    },
    sourcemap: false,
    minify: 'esbuild',
  },
};

// Background worker 配置
const backgroundConfig = {
  configFile: false,
  root: __dirname,
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(__dirname, 'src/background/service-worker.ts'),
      output: {
        entryFileNames: 'background.js',
        format: 'es',
      },
    },
    sourcemap: false,
    minify: 'esbuild',
  },
};

// Popup 配置
const popupConfig = {
  configFile: false,
  root: __dirname,
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(__dirname, 'src/popup/index.html'),
      output: {
        entryFileNames: 'popup/[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) {
            return 'popup/[name][extname]';
          }
          if (assetInfo.name?.endsWith('.html')) {
            return 'popup/[name][extname]';
          }
          return '[name].[ext]';
        },
      },
    },
    sourcemap: false,
    minify: 'esbuild',
  },
  publicDir: 'public',
  plugins: [
    {
      name: 'copy-manifest',
      writeBundle() {
        // 复制 manifest.json
        const manifestPath = 'dist/manifest.json';
        let manifest = {};

        try {
          manifest = JSON.parse(readFileSync('public/manifest.json', 'utf-8'));
        } catch {
          // 使用默认值
        }

        writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

        // 移动 HTML 文件
        const srcHtmlPath = 'dist/src/popup/index.html';
        const destHtmlPath = 'dist/popup/popup.html';

        if (existsSync(srcHtmlPath)) {
          let html = readFileSync(srcHtmlPath, 'utf-8');
          html = html
            .replace(/\.\.\/\.\.\/popup\//g, './')
            .replace(/href="\/popup\//g, 'href="./')
            .replace(/src="\/popup\//g, 'src="./')
            .replace(/href="\/chunks\//g, 'href="./chunks/');

          if (!existsSync('dist/popup')) {
            mkdirSync('dist/popup', { recursive: true });
          }

          writeFileSync(destHtmlPath, html);
          rmSync('dist/src', { recursive: true, force: true });
        }
      },
    },
  ],
};

// 按顺序构建
console.log('Building popup...');
await build(popupConfig);

console.log('Building content script (IIFE)...');
await build(contentScriptConfig);

console.log('Building background worker...');
await build(backgroundConfig);

console.log('Build complete!');
