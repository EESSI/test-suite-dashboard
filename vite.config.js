import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import Checker from 'vite-plugin-checker';

export default defineConfig(({ mode }) => {
    const env = {...process.env, ...loadEnv(mode, process.cwd(),'')};
  
    return {
        ssr: {
            external: ['@dsb-norge/vue-keycloak-js']
        },
        optimizeDeps:{
            exclude: ['@dsb-norge/vue-keycloak-js']
        },
        plugins: [
            vue(),
            Checker({ vueTsc: true })
        ],
        resolve: {
            alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
            '@dsb-norge/vue-keycloak-js': '@dsb-norge/vue-keycloak-js/dist/dsb-vue-keycloak.es.js',
            }
        },
        build:{
            target: 'esnext',
            minify: false,
        }
    }
})