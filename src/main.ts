import { createSSRApp } from 'vue'
import store from './store'
import AppReframeOnly from './App-reframe-only.vue'
import App from './App.vue'



export async function createApp(){
    const app = createSSRApp(import.meta.env.VITE_REFRAME_ONLY ? AppReframeOnly : App)
        .use(store)

    if (!import.meta.env.VITE_REFRAME_ONLY) {
        const Router = (await import('./router')).default
        app.use(Router)
    } else {
        document.title = "EESSI Reframe dashboard"
    }
    
    return { app }
}