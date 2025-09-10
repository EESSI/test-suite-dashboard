import { createSSRApp } from 'vue'
import store from './store'
import App from './App.vue'
import router from './router'

export async function createApp(){
    const app = createSSRApp(App)
        .use(store)
        .use(router)
    
    return { app }
}