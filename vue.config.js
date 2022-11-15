// vue.config.js
module.exports = {
    devServer: {
         proxy: 'https://monitor.hpcv-performanc.src.surf-hosted.nl',//{
    //         '^/reframe-api': {
    //             target: 'https://monitor.hpcv-performanc.src.surf-hosted.nl/reframe-api',
    //             changeOrigin: true,
    //             logLevel: 'debug',
    //         },
    //         '^/ear-backend': {
    //             target: 'http://0.0.0.0:7777',
    //             changeOrigin: true,
    //             pathRewrite: {'^/ear-backend' : ''}
    //         },
    //     },
    },
}