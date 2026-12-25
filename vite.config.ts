import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base,
  publicDir: 'static',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@site': __dirname,
      '@docusaurus/Link': path.resolve(__dirname, 'src/shims/Link.tsx'),
      '@docusaurus/router': path.resolve(__dirname, 'src/shims/router.ts'),
      '@docusaurus/Head': path.resolve(__dirname, 'src/shims/Head.tsx'),
      '@docusaurus/BrowserOnly': path.resolve(__dirname, 'src/shims/BrowserOnly.tsx'),
      '@docusaurus/ExecutionEnvironment': path.resolve(__dirname, 'src/shims/ExecutionEnvironment.ts'),
      '@docusaurus/useDocusaurusContext': path.resolve(__dirname, 'src/shims/useDocusaurusContext.ts'),
      '@docusaurus/theme-common': path.resolve(__dirname, 'src/shims/themeCommon.tsx'),
      '@theme/Layout': path.resolve(__dirname, 'src/shims/Layout.tsx'),
      '@theme/ThemedImage': path.resolve(__dirname, 'src/shims/ThemedImage.tsx'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom)[\\/]/,
            },
            {
              name: 'charts',
              test: /node_modules[\\/](recharts|d3|d3-.*)[\\/]/,
            },
            {
              name: 'icons',
              test: /node_modules[\\/]lucide-react[\\/]/,
            },
            {
              name: 'blog-data',
              test: /src[\\/]generated[\\/]blog-data\.json$/,
            },
            {
              name: 'games',
              test: /src[\\/]components[\\/](PokemonGame|BlogPokemonGame)[\\/]/,
            },
            {
              name: 'markdown',
              test: /node_modules[\\/](react-markdown|remark-.*|rehype-.*|mdast-.*|hast-.*|micromark.*|unist-.*|vfile.*|react-select|@emotion|marked)[\\/]/,
            },
          ],
        },
      },
    },
  },
});
