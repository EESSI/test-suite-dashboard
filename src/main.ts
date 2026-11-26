import { createApp } from 'vue'
import { createStore } from 'vuex'
import createStoreModule from './store/ReframeModule'
import 'bootstrap'
import './css/main.scss'
import 'bootstrap/dist/css/bootstrap.min.css'
import App from './App.vue'

const store = createStore({
  modules: { reframe: createStoreModule({'apiBase': import.meta.env.VITE_REFRAME_API_ENDPOINT ?? '/reframe-api'}) },
})

const app = createApp(App)
    .use(store)
    .mount("#app")