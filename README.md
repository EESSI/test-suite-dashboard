# HPC dashboards front-end

The contains the front-end code for the internal Reframe/EAR dashboards, plus the EESSI dashboards.

Before running, building or containerizing the dashboards please configure the `.env-example` file to your liking and remove the `-example`.

## Local development deployment

Requirements:

- npm: ^10.+

In the root directory install all required packages with: `npm ci`.

Then in this same root directory start the front-end development server with: `npm run dev` 

For both EAR backend and Reframe API please refer to their repositories:

- [EAR back-end](https://git.ia.surfsara.nl/visalisation/hpc-dashboards/ear-backend)
- [Reframe API](https://git.ia.surfsara.nl/visalisation/hpc-dashboards/reframe-api)

## Local Docker deployment

Requirements:

- Docker: ^27.+

First you need to build the instance by running the following command in the repo root directory:

``` docker build -f ./ops/Dockerfile.node -t dashboards .```

Then you can run it with:

```docker run --env-file .env -p 5173:5173 --rm --name dashboards dashboards```

## Build and deploy containers on the ResearchCloud instance

This is handled in the hpc-dashboard-deployment repository (https://git.ia.surfsara.nl/visalisation/hpc-dashboards/hpc-dashboards-deployment).
