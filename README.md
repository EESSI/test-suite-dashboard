# Reframe dashboard

This repo contains the source code for the Reframe dashboard. Within the context of the MultiXScale project an EESSI test-suite was created, this dashboard is part of this test-suite.

Before running, building or containerizing the dashboards please configure the `.env-example` file to your liking and remove the `-example`.

## Local development front-end deployment

Requirements:

- npm: ^12.+

In the root directory install all required packages with: `npm ci`.

Then in this same root directory start the front-end development server with: `npm run dev` 

This will run the reframe dashboard. For the API, please refer to the API section.

## Local Docker deployment

Requirements:

- Docker: ^27.+

First you need to build the instance by running the following command in the repo root directory:

``` docker build -f ./ops/Dockerfile.node -t dashboards .```

Then you can run it with:

```docker run --env-file .env -p 5173:5173 --rm --name dashboards dashboards```

## Build and deploy containers on the ResearchCloud instance

This is handled in the hpc-dashboard-deployment repository (https://git.ia.surfsara.nl/visalisation/hpc-dashboards/hpc-dashboards-deployment).
