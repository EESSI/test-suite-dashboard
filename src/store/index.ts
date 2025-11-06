import { createStore } from 'vuex'
import EarModule from './modules/EarModule'
import ReframeModule from './modules/ReframeModule'
import {EarState} from './modules/EarModule'
import {ReframeState} from './modules/ReframeModule'

export interface State {
  authMessage: string;
  keyCloakError: string;
  accessDenied: boolean | undefined;
  ear: EarState;
  reframe: ReframeState;
}

export default createStore<State>({
  modules: {
    ear: EarModule,
    reframe: ReframeModule,
  },
  state: {
    authMessage: undefined,
    keyCloakError: undefined,
    accessDenied: false,
  } as State,
  mutations: {
    SET_AUTH_MESSAGE(state, authMessage){
      state.authMessage = authMessage;
    },
    SET_KEYCLOAK_ERROR(state, keyCloakError){
      state.keyCloakError = keyCloakError;
    },
  },
  actions: {
    setAuthMessage({commit}, authMessage){
      commit('SET_AUTH_MESSAGE', authMessage)
    },
    setKeyCloakError({commit}, keyCloakError){
      commit('SET_KEYCLOAK_ERROR', keyCloakError)
    },
  },
})