import { createStore } from 'vuex'
import EarModule from './modules/EarModule'
import ReframeModule from './modules/ReframeModule'
import {EarState} from './modules/EarModule'
import {ReframeState} from './modules/ReframeModule'

export interface State {
  authMessage: string;
  keyCloakError: string;
  accessDenied: boolean | undefined;
  roles: Array<string> | undefined;
  userId: string | undefined;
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
    roles: undefined,
    userId: undefined
  } as State,
  mutations: {
    SET_AUTH_MESSAGE(state, authMessage){
      state.authMessage = authMessage;
    },
    SET_KEYCLOAK_ERROR(state, keyCloakError){
      state.keyCloakError = keyCloakError;
    },
    SET_USER_ID(state, userId){
      state.userId = userId;
    },
    SET_ROLES(state, roles){
      state.roles = roles;
    },
  },
  actions: {
    setAuthMessage({commit}, authMessage){
      commit('SET_AUTH_MESSAGE', authMessage)
    },
    setKeyCloakError({commit}, keyCloakError){
      commit('SET_KEYCLOAK_ERROR', keyCloakError)
    },
    setUserInfo({commit}, {userId, roles}){
      commit('SET_USER_ID', userId)
      commit('SET_ROLES', roles)
    }
  },
})