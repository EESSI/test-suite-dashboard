import { createStore } from 'vuex'
import EarModule from './modules/EarModule'
import ReframeModule from './modules/ReframeModule'
import {EarState} from './modules/EarModule'
import {ReframeState} from './modules/ReframeModule'

export interface State {
  ear: EarState;
  reframe: ReframeState;
}

export default createStore<State>({
  modules: {
    ear: EarModule,
    reframe: ReframeModule,
  },
  state: {
  } as State,
  mutations: {
  },
  actions: {
  },
})