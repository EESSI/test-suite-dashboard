import { renderToString } from 'vue/server-renderer'
import { createApp } from './main'
import router from './router'

/**
 * @param {string} _url
 */
export async function render(_url, context) {
  const { app } = await createApp()

  await router.push(_url)
  await router.isReady()

  // Initial idea was to do authorization server side here with SSR but the current method uses keycloak-js client side.

  // passing SSR context object which will be available via useSSRContext()
  // @vitejs/plugin-vue injects code into a component's setup() that registers
  // itself on ctx.modules. After the render, ctx.modules would contain all the
  // components that have been instantiated during this render call.
  const html = await renderToString(app, {})

  return { html }
}