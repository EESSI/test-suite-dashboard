import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import Checker from 'vite-plugin-checker';

export default defineConfig(({ mode }) => {
    const env = {...process.env, ...loadEnv(mode, process.cwd(),'')};
  
    return {
        plugins: [
            vue(),
            Checker({ vueTsc: true })
        ],
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url)),
            }
        },
        // `vite build` builds the plugin library into dist/ (see package.json exports),
        // `vite build --mode app` builds the standalone application (index.html) into dist-app/
        build: mode === 'app' ? {
            target: 'esnext',
            minify: true,
            outDir: 'dist-app',
        } : {
            target: 'esnext',
            minify: true,
            lib: {
                entry: 'src/Plugin.ts',
                name: 'ReframeDashboard',
                fileName: (format) => `reframe-dashboard.${format}.js`,
            },
            cssCodeSplit: false,  // bundle all CSS into one file
            rollupOptions: {
                external: ['vue', 'vuex'],
                output: {
                    exports: 'named',
                },
            },
        },
        server:{
            proxy: {
                '/reframe-api': {
                    target: env.REFRAME_API ?? 'http://localhost:5050',
                    changeOrigin: false,
                    rewrite: path => path.replace(/^\/reframe-api/, ''),
                },
            },
        }
    }
})