import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// GitHub Pages 项目站点用相对路径，保证 /repo-name/ 下也能正确加载资源
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: {
    port: 5178,
    // 本地开发用 Vite 代理绕开浏览器 CORS（部分国内厂商不返回 CORS 头）
    proxy: {
      '/llm/zhipu': {
        target: 'https://open.bigmodel.cn',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/llm\/zhipu/, ''),
      },
      '/llm/siliconflow': {
        target: 'https://api.siliconflow.cn',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/llm\/siliconflow/, ''),
      },
      '/llm/deepseek': {
        target: 'https://api.deepseek.com',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/llm\/deepseek/, ''),
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // 把变更频率低的大依赖拆出来，首屏只加载交互需要的部分
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('react-markdown') || id.includes('remark') || id.includes('micromark') || id.includes('mdast')) return 'markdown'
            if (id.includes('radix-ui') || id.includes('@radix-ui')) return 'radix'
            if (id.includes('/motion/') || id.includes('framer-motion') || id.includes('motion-dom')) return 'motion'
            if (id.includes('dexie')) return 'dexie'
            return 'vendor'
          }
        },
      },
    },
  },
})
