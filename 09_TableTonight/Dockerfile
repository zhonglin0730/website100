FROM node:24-alpine AS build
WORKDIR /app
COPY . .
ARG SITE_URL=""
ENV SITE_URL=$SITE_URL
RUN npm run verify
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html
USER nginx
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
