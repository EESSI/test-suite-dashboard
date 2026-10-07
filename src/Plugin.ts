import { Store } from 'vuex/types/index.js'
import ReframeDashboard from './views/ReframeDashboard.vue'
import createStoreModule from './store/ReframeModule'
import 'bootstrap'
import './css/main.scss'
import 'bootstrap/dist/css/bootstrap.min.css'
export { ReframeDashboard }

interface PluginOptions {
  store?: Store<any>
  namespace?: string
  componentName?: string
  apiBase?: string
}

export default {
  install(app, options : PluginOptions = {}) {
    // Register the store module on the host's store
    if (options.store) {
      options.store.registerModule(
        options.namespace || 'reframe',
        createStoreModule({'apiBase':options.apiBase})
      )
    }

    // Optionally register the component globally
    app.component(options.componentName || 'ReframeDashboard', ReframeDashboard)
  },
}