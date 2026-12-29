# NGINX + OpenResty with OIDC
FROM openresty/openresty:1.21.4.1-alpine

# Install Lua dependencies
RUN apk add --no-cache \
    curl \
    bash \
    certbot \
    certbot-nginx

# Create directories
RUN mkdir -p /etc/nginx/conf.d \
    /etc/nginx/templates \
    /var/log/nginx \
    /var/www/certbot \
    /etc/letsencrypt

# Copy NGINX configuration
COPY nginx/nginx.conf /usr/local/openresty/nginx/conf/nginx.conf
COPY nginx/templates/ /etc/nginx/templates/
COPY nginx/lua/ /usr/local/openresty/nginx/lua/

# Copy entrypoint script
COPY docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Expose ports
EXPOSE 80 443

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD curl -f http://localhost/health || exit 1

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["openresty", "-g", "daemon off;"]
