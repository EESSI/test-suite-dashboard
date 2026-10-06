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
        build:{
            target: 'esnext',
            minify: false,
        }
    }
})