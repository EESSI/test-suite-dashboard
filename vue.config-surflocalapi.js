// vue.config.js
module.exports = {
    configureWebpack: {
        devtool: "cheap-module-source-map",
      },
    devServer: {
         proxy: {
            '^/reframe-api':{
                //target:'https://monitor.hpcv-performanc.src.surf-hosted.nl'
                target:'http://localhost:5151'
            },
        },
    },
}
