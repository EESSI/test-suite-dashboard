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

  // Handle authentication of routes here

  const isAuthenticated = true; /// Boolean(context.user);

  // Authentication check
  // const route = router.currentRoute.value
  // if (route.meta.requiresAuth && !isAuthenticated) { // not authenticated
  //   await router.push('/login')
  //   await router.isReady()
  //}

  // Role permission check
  // const allowedRoles : Array<string> = route.meta.roles as Array<string>;
  // const accessDenied = false; //!allowedRoles?.includes(context.role)
  // if (accessDenied){
  //   await router.push('/')
  //   await router.isReady()
  // }

  // passing SSR context object which will be available via useSSRContext()
  // @vitejs/plugin-vue injects code into a component's setup() that registers
  // itself on ctx.modules. After the render, ctx.modules would contain all the
  // components that have been instantiated during this render call.
  const ctx = {
    'accessDenied': false,//accessDenied,
    'isAdmin': true,//context.role === 'admin',
  }
  const html = await renderToString(app, ctx)

  return { html }
}