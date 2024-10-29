// vue.config.js
module.exports = {
    configureWebpack: {
        devtool: "cheap-module-source-map",
      },
    devServer: {
         proxy: {
            '^/reframe-api':{
                target:'http://127.0.0.1:5000'
            },
        },
    },
}
