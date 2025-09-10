import { renderToString } from 'vue/server-renderer'
import { createApp } from './main'
import router from './router'

/**
 * @param {string} _url
 */
export async function render(_url) {
  const { app } = await createApp()

  await router.push(_url)
  await router.isReady()

  // Handle authentication of routes here

  // passing SSR context object which will be available via useSSRContext()
  // @vitejs/plugin-vue injects code into a component's setup() that registers
  // itself on ctx.modules. After the render, ctx.modules would contain all the
  // components that have been instantiated during this render call.
  const ctx = {}
  const html = await renderToString(app, ctx)

  return { html }
}