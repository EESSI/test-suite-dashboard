// vue.config.js
module.exports = {
    devServer: {
         proxy: {
            '^/reframe-api':{
                target:'http://127.0.0.1:5000'
            },
        },
    },
}
