# Build stage: Node is only used to compile the app to static files
FROM node:23-alpine AS build

# VITE_* variables are baked into the bundle at build time
ENV VITE_REFRAME_API_ENDPOINT=/reframe-api

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY ./ .
RUN npm run build

# Runtime stage: nginx serves dist/ and proxies /reframe-api to $REFRAME_API
FROM nginx:alpine

COPY ops/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

# Only substitute our own variable, so nginx's $uri, $host, etc. are left alone
ENV NGINX_ENVSUBST_FILTER=^REFRAME_API$

EXPOSE 80
