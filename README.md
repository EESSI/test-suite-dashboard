# HPC dashboards front-end

The contains the front-end code for the internal Reframe/EAR dashboards, plus the EESSI dashboards.

## Local development deployment

Requirements:

- npm: ^8.19.2

In the root directory install all required packages with: `npm install`.

Then in this same root directory start the front-end development server with: `VUE_APP_REFRAME_API_URL=/reframe-api VUE_APP_EAR_BACKEND_URL={EAR_BACKEND_URL} NODE_OPTIONS=--openssl-legacy-provider npm run serve`

This will be able to access the reframe-api by default. The reframe api proxy is configured in vue.config.js, if the url should change in the future, the url can be changed there. 

For the EAR dashboard to run you need to run the [EAR back-end](https://git.ia.surfsara.nl/visalisation/hpc-dashboards/ear-backend) locally and use the EAR backend url created there. This can be found when running the web-server, it will print something like this `* Running on http://0.0.0.0:7777/ (Press CTRL+C to quit)`, use this url in the above `npm run` command.

## Local Docker deployment

Requirements:

- Docker: ^20.+

First you need to build the instance by running the following command in the repo root directory:

``` docker build -f ./ops/Dockerfile.dev.nginx --build-arg EAR_BACKEND_HOST={EAR_BACK_URL} --build-arg EAR_BACKEND_PORT=7777 --build-arg REFRAME_API=host.docker.internal -t dashboards .```

where `EAR_BACKEND_URL` needs to be the URL that you get when deploying the EAR backend (see the end of previous section for more information).

Then you can run it with:

```docker run --add-host host.docker.internal:host-gateway -p 8080:80 --rm --name dashboards dashboards```

## Build and deploy containers on the ResearchCloud instance

**From previous versions, needs to be checked if still applicable.**

Build locally and push the containers to the registry:
 ```
 docker build -t  registry.gitlab.com/stefan.wolfsheimer/ear-visualization-registry/ear-server ops/ -f ./ops/Dockerfile.nginx
 cd back-end/
 docker build -t registry.gitlab.com/stefan.wolfsheimer/ear-visualization-registry/back-end .
 docker push registry.gitlab.com/stefan.wolfsheimer/ear-visualization-registry/ear-server
 docker push registry.gitlab.com/stefan.wolfsheimer/ear-visualization-registry/back-end
 ```

 Live deployement on the RC VM (as user `stefanwo`):
 ```
 cd reframe-api/
 docker-compose pull
 docker-compose up -d --no-deps backend
 docker-compose up -d --no-deps nginx
 ```
