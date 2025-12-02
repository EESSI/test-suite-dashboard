import { createApp } from './main'

import 'bootstrap'
import './css/main.scss'
import 'bootstrap/dist/css/bootstrap.min.css'
import VueKeyCloak from '@dsb-norge/vue-keycloak-js'
import router from './router'
import store from './store'
import config from './config'

createApp().then(({app})=>{
    // Mount only when keycloak authentication is ready
    if(!config.env.VITE_DISABLEAUTH){

        var authStr = `Using keycloak auth with the following params:
            url: ${config.env.VITE_KEYCLOAK_URL},
            realm: ${config.env.VITE_KEYCLOAK_REALM},
            clientid: ${config.env.VITE_KEYCLOAK_CLIENT_ID},
            `

        console.log()

        app.use(VueKeyCloak, {
            config: {
                url: config.env.VITE_KEYCLOAK_URL,
                realm: config.env.VITE_KEYCLOAK_REALM,
                clientId: config.env.VITE_KEYCLOAK_CLIENT_ID,
            },
            onReady (keycloak) {
                let userId = keycloak?.tokenParsed?.preferred_username
                let roles = keycloak?.tokenParsed?.resource_access[config.env.VITE_KEYCLOAK_CLIENT_ID].roles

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

