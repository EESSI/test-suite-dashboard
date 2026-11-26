# Build stage: Node is only used to compile the app to static files
FROM node:26-alpine AS build

# VITE_* variables are baked into the bundle at build time
ARG VITE_REFRAME_API_ENDPOINT=/reframe-api
ENV VITE_REFRAME_API_ENDPOINT=$VITE_REFRAME_API_ENDPOINT

WORKDIR /app
COPY package.json package-lock.json ./
# --ignore-scripts: the "prepare" script would otherwise try to build before the sources are copied
RUN npm ci --ignore-scripts
COPY ./ .
RUN npm run build:app

# Runtime stage: nginx serves dist-app/ and proxies /reframe-api to $REFRAME_API
FROM nginx:alpine

COPY ops/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist-app /usr/share/nginx/html

# Only substitute our own variable, so nginx's $uri, $host, etc. are left alone
ENV NGINX_ENVSUBST_FILTER=^REFRAME_API$

EXPOSE 80
