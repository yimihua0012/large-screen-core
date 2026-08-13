import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    dts({
      include: ['src'],
      insertTypesEntry: true,
      tsconfigPath: './tsconfig.json'
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    lib: {
      entry: 'src/index.ts',
      name: 'LargeScreenCore',
      formats: ['es'],
      cssFileName: 'style',
      fileName: (format) => (format === 'es' ? 'large-screen-core.js' : 'large-screen-core.cjs')
    },
    rollupOptions: {
      external: ['vue', 'echarts', /^echarts\//],
      output: {
        exports: 'named',
        globals: {
          vue: 'Vue',
          echarts: 'echarts'
        }
      }
    },
    cssCodeSplit: false
  }
})
