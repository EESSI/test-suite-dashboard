export interface Config {
    VITE_REFRAME_API_ENDPOINT?: string,
    VITE_EAR_BACKEND_ENDPOINT?: string,
    VITE_REFRAME_ONLY?: string,
    VITE_DISABLEAUTH?: string,
    VITE_KEYCLOAK_URL?: string,
    VITE_KEYCLOAK_REALM?: string,
    VITE_KEYCLOAK_CLIENT_ID?: string
}

let envs : Config = {} 
if(import.meta.env.DEV){
    console.log('Meta envs exists, using that')
    envs = import.meta.env as Config
}
else{
    if(typeof window !== "undefined"){
        console.log('Using production config')
        envs = window.RUNTIME_CONFIG
    }
}

// A config variable that is global for passing on environment variables or other settings
// This structure is chosen because the environment variables are stored in different variables
// depending on if the app is run in development or production.
const config = {'env': envs}

export default config