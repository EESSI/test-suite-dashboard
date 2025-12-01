import fs from 'node:fs/promises'
import express from 'express'
import { createProxyMiddleware } from 'http-proxy-middleware';
// Constants
const isProduction = process.env.NODE_ENV === 'production'
const reframeAPI = process.env.REFRAME_API // Only for development proxy
const port = process.env.PORT || 5173
const base = process.env.BASE || '/'

console.log(isProduction ? `Running in production`:`Running in developer mode`)

// Cached production assets
const templateHtml = isProduction
  ? await fs.readFile('./dist/client/index.html', 'utf-8')
  : ''

// Create http server
const app = express()

// Configure proxy if api url is given
if(reframeAPI){
  console.log(`setting up proxy: ${reframeAPI}`)

  const proxyMiddleware = createProxyMiddleware({
    target: reframeAPI,
    changeOrigin: true,
    logger: console,
  })
  
  app.use('/reframe-api', proxyMiddleware);
}
else{
  console.log('No reframe proxy set.')
}

// Add Vite or respective production middlewares
/** @type {import('vite').ViteDevServer | undefined} */
let vite
if (!isProduction) {
  const { createServer } = await import('vite')
  vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    base,
  })
  app.use(vite.middlewares)
} else {
  const compression = (await import('compression')).default
  const sirv = (await import('sirv')).default
  app.use(compression())
  app.use(base, sirv('./dist/client', { extensions: [] }))
}
// Serve HTML
app.use('/', async (req, res) => {
  console.log(`receiving request: ${req.url}`)
  try {
    const url = req.originalUrl.replace(base, '')

    /** @type {string} */
    let template
    /** @type {import('./src/entry-server.ts').render} */
    let render
    if (!isProduction) {
      // Always read fresh template in development
      template = await fs.readFile('./index.html', 'utf-8')
      template = await vite.transformIndexHtml(url, template)
      render = (await vite.ssrLoadModule('/src/entry-server.ts')).render
    } else {
      template = templateHtml
      // @ts-ignore: This file only exists after SSR build
      render = (await import('./dist/server/entry-server.js')).render
    }

    const runtimeconfig = Object.keys(process.env).reduce((acc, key)=>{
      if(key.includes('VITE_')){
        acc[key] = process.env[key];
      }
      return acc;
    },{})

    const rendered = await render(url)

    const html = template
      .replace(`<!--app-head-->`, rendered.head ?? '')
      .replace(`<!--app-html-->`, rendered.html ?? '')
      .replace(`__RUNTIME_CONFIG__`, JSON.stringify(runtimeconfig))

    res.status(200).set({ 'Content-Type': 'text/html' }).send(html)
  } catch (e) {
    vite?.ssrFixStacktrace(e)
    console.log(e.stack)
    res.status(500).end(e.stack)
  }
})

// Start http server
app.listen(port, () => {
  console.log(`Server started at http://localhost:${port}`)
})