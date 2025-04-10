import { createApp } from './main'

import 'bootstrap'
import './css/main.scss'
import 'bootstrap/dist/css/bootstrap.min.css'


createApp().then(({app})=>{
    app.mount('#app')
})

