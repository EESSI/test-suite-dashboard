import { createApp } from './main'

import 'bootstrap'
import './css/main.scss'
import 'bootstrap/dist/css/bootstrap.min.css'
import VueKeyCloak from '@dsb-norge/vue-keycloak-js'
import router from './router'
import store from './store'

createApp().then(({app})=>{
    // Mount only when keycloak authentication is ready
    if(!import.meta.env.VITE_DISABLEAUTH){
        app.use(VueKeyCloak, {
            config: {
                url: 'https://sso-dev.cua.surf.nl',
                realm: 'cua',
                clientId: 'dashboard-test',
            },
            // init:{
            //     onLoad: 'check-sso',
            //     silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html'
            // },
            onReady (keycloak) {
                let userId = keycloak?.tokenParsed?.preferred_username
                let roles = keycloak?.tokenParsed?.resource_access['dashboard-test'].roles

                store.dispatch('setUserInfo', {'userId':userId,'roles':roles})

                store.dispatch('setKeyCloakError', undefined)
                app.mount('#app')
            },
            onInitError(error){
                store.dispatch('setKeyCloakError', `Could not authenticate, please contact the helpdesk.`)
                app.mount('#app')
            },
            onAuthRefreshError(keycloak){
                store.dispatch('setKeyCloakError', `Could not refresh authentication, please contact the helpdesk.`)
                app.mount('#app')
            }
        })
    }
    else{
        app.mount('#app')
    }
})

