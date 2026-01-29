import { defineConfig } from 'vite';
import { resolve } from 'path';
import { mkdirSync, existsSync, readFileSync, writeFileSync, rmSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Content script 配置：IIFE 格式，内联所有依赖
const contentScriptConfig = {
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

// Background worker 配置：ES 格式
const backgroundConfig = {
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

// Popup 配置：ES 格式
const popupConfig = defineConfig({
  // 使用相对路径（Chrome 扩展需要）
  base: './',

  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(__dirname, 'src/popup/index.html'),
      output: {
        entryFileNames: 'popup/[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (assetInfo: any) => {
          // CSS 文件放在 popup 目录
          if (assetInfo.name?.endsWith('.css')) {
            return 'popup/[name][extname]';
          }
          // HTML 文件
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
        if (!existsSync('dist')) {
          mkdirSync('dist', { recursive: true });
        }

        // 复制 manifest.json
        const manifestPath = 'dist/manifest.json';
        let manifest: any = {};

        // 读取原始 manifest
        try {
          manifest = JSON.parse(readFileSync('public/manifest.json', 'utf-8'));
        } catch {
          // 如果读取失败，使用默认值
        }

        // 写入 manifest（IIFE 格式不需要 chunk 文件）
        writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

        // 移动 HTML 文件到正确位置
        const srcHtmlPath = 'dist/src/popup/index.html';
        const destHtmlPath = 'dist/popup/popup.html';

        if (existsSync(srcHtmlPath)) {
          // 读取并处理 HTML 内容
          let html = readFileSync(srcHtmlPath, 'utf-8');

          // 修复路径引用（从绝对路径改为相对路径）
          html = html
            .replace(/\.\.\/\.\.\/popup\//g, './')
            .replace(/href="\/popup\//g, 'href="./')
            .replace(/src="\/popup\//g, 'src="./')
            .replace(/href="\/chunks\//g, 'href="./chunks/');

          // 确保 popup 目录存在
          if (!existsSync('dist/popup')) {
            mkdirSync('dist/popup', { recursive: true });
          }

          // 写入处理后的 HTML
          writeFileSync(destHtmlPath, html);

          // 删除 src 目录
          rmSync('dist/src', { recursive: true, force: true });
        }
      },
    },
  ],
});

// 导出配置数组
export default [popupConfig, contentScriptConfig, backgroundConfig];
