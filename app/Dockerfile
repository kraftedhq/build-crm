FROM node:24-alpine AS build

WORKDIR /app

COPY app/package.json app/package-lock.json ./
RUN npm ci

COPY app/ ./

ARG VITE_BASE_URL=http://localhost:8080/v1
ENV VITE_BASE_URL=${VITE_BASE_URL}

RUN npm run build

FROM nginx:1.29-alpine AS runtime

COPY app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
