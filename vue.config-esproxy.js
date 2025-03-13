// vue.config.js
module.exports = {
    devServer: {
         proxy: {
            '^/reframe-api':{
                //target:'https://monitor.hpcv-performanc.src.surf-hosted.nl'
                target:'http://localhost:5000'
            },
        },
    },
}