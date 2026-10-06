import { Store } from 'vuex/types/index.js'
import ReframeDashboard from './components/ReframeDashboard.vue'
import createStoreModule from './store/ReframeModule'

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
        options.namespace || 'openDashboard',
        createStoreModule({'apiBase':options.apiBase})
      )
    }

    // Optionally register the component globally
    app.component(options.componentName || 'ReframeDashboard', ReframeDashboard)
  },
}