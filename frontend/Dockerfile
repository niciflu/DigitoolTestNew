FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html

# Alternative (replace the individual COPY lines with just this):
COPY frontend/ ./
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
