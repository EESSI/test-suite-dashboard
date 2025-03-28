import { createApp } from 'vue'
import store from './store'
import 'bootstrap'
import './css/main.scss'

import 'bootstrap/dist/css/bootstrap.min.css'

if(import.meta.env.VITE_REFRAME_ONLY){
    import('./App-reframe-only.vue').then((App)=>{
        loadApp(App.default)
    })    
}
else{
    import('./App.vue').then((App)=>{
        loadApp(App.default)
    })    
}


async function loadApp(App){
    const app = createApp(App)
        .use(store)

    if (!import.meta.env.VITE_REFRAME_ONLY) {
        const router = await import('./router')
        app.use(router.default)
    } else {
        document.title = "EESSI Reframe dashboard"
    }
        
    app.mount('#app')
}