# HPC dashboards front-end

> **_NOTE:_**  Migration from vue-cli to vite build tool. This might have come with some unintended side-effects during the build process. Please make an issue when you run into trouble.

The contains the front-end code for the internal Reframe/EAR dashboards, plus the EESSI dashboards.

## Local development deployment

Requirements:

- npm: ^10.+

In the root directory install all required packages with: `npm ci`.

Then in this same root directory start the front-end development server with: `VITE_REFRAME_API_ENDPOINT=/reframe-api VITE_EAR_BACKEND_ENDPOINT={EAR_BACKEND} npm run dev`

This will be able to access the reframe-api by default. The reframe api proxy is configured with the environment variable `REFRAME_API`, you can either set it in a `.env` file or add it infront of the command above. 

For the EAR dashboard to run you need to run the [EAR back-end](https://git.ia.surfsara.nl/visalisation/hpc-dashboards/ear-backend) locally and use the EAR backend url created there. This can be found when running the web-server, it will print something like this `* Running on http://0.0.0.0:7777/ (Press CTRL+C to quit)`, use this url in the above `npm run` command.

## Local Docker deployment

Requirements:

- Docker: ^27.+

First you need to build the instance by running the following command in the repo root directory:

``` docker build -f ./ops/Dockerfile.dev.nginx --build-arg EAR_BACKEND={EAR_BACKEND}--build-arg REFRAME_API=host.docker.internal -t dashboards .```

where `EAR_BACKEND` needs to be the URL that you get when deploying the EAR backend (see the end of previous section for more information).

Then you can run it with:

```docker run --add-host host.docker.internal:host-gateway -p 8080:80 --rm --name dashboards dashboards```

## Build and deploy containers on the ResearchCloud instance

This is handled in the hpc-dashboard-deployment repository (https://git.ia.surfsara.nl/visalisation/hpc-dashboards/hpc-dashboards-deployment).
