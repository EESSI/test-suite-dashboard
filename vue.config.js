// vue.config.js
module.exports = {
    devServer: {
         proxy: {
            '^/reframe-api':{
                //target:'https://monitor.hpcv-performanc.src.surf-hosted.nl'
                target:'https://eessidashboard.eessidashboard.src.surf-hosted.nl'
            },
        },
    },
}