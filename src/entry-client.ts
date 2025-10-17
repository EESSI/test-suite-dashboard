import { createApp } from './main'

import 'bootstrap'
import './css/main.scss'
import 'bootstrap/dist/css/bootstrap.min.css'
import VueKeyCloak from '@dsb-norge/vue-keycloak-js'
import router from './router'

createApp().then(({app})=>{
    if(!import.meta.env.VITE_DISABLEAUTH){
        app.use(VueKeyCloak, {
            config: {
                url: 'https://sso-dev.cua.surf.nl',
                realm: 'cua',
                clientId: 'dashboard-test',
            },
            init:{
                onLoad: 'check-sso',
                silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html'
            },
            onReady (keycloak) {
                console.log('Keycloak ready', keycloak)
            },
            onInitError(error){
                console.error(error)
            },
            onAuthRefreshError(keycloak){
                console.log("Key cloak auth error", keycloak)
            }
        })
    }
    router.isReady().then(()=>{
        app.mount('#app')
    })
})

