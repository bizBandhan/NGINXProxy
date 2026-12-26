# Deployment Guide

## Production Deployment

This guide covers deploying ProxyGuard in a production environment.

---

## Prerequisites

- Docker Engine 24.0+
- Docker Compose v2.20+
- A domain name with DNS configured
- Ports 80, 443, and 81 available
- Minimum 2GB RAM, 2 CPU cores
- 10GB+ disk space

---

## Step 1: Server Preparation

### System Requirements

```bash
# Ubuntu/Debian
sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io docker-compose-v2 curl

# Enable Docker
sudo systemctl enable docker
sudo systemctl start docker

# Add user to docker group
sudo usermod -aG docker $USER
```

### Firewall Configuration

```bash
# UFW
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw allow 81/tcp    # Dashboard (restrict in production!)
sudo ufw enable

# Or restrict dashboard to specific IPs
sudo ufw allow from 10.0.0.0/8 to any port 81
```

---

## Step 2: Create Project Directory

```bash
mkdir -p /opt/proxyguard
cd /opt/proxyguard
```

---

## Step 3: Environment Configuration

Create a `.env` file:

```bash
cat > .env << 'EOF'
# Database
DB_PASSWORD=your-secure-db-password-here
REDIS_PASSWORD=your-secure-redis-password-here

# Application
SECRET_KEY=your-32-char-minimum-secret-key-here
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=your-secure-admin-password

# Domain
BASE_URL=https://proxy.yourdomain.com

# SSL (Let's Encrypt)
SSL_EMAIL=admin@yourdomain.com
EOF

# Secure the file
chmod 600 .env
```

---

## Step 4: Docker Compose Configuration

Create `docker-compose.yml`:

```yaml
version: "3.8"

services:
  proxyguard:
    image: proxyguard/proxyguard:latest
    container_name: proxyguard
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
      - "81:81"
    environment:
      PG_DB_HOST: db
      PG_DB_PORT: 5432
      PG_DB_NAME: proxyguard
      PG_DB_USER: proxyguard
      PG_DB_PASSWORD: ${DB_PASSWORD}
      PG_REDIS_HOST: redis
      PG_REDIS_PORT: 6379
      PG_REDIS_PASSWORD: ${REDIS_PASSWORD}
      PG_SECRET_KEY: ${SECRET_KEY}
      PG_ADMIN_EMAIL: ${ADMIN_EMAIL}
      PG_ADMIN_PASSWORD: ${ADMIN_PASSWORD}
      PG_BASE_URL: ${BASE_URL}
      PG_SSL_ENABLED: "true"
      PG_SSL_AUTO_RENEW: "true"
      PG_SSL_EMAIL: ${SSL_EMAIL}
      PG_OIDC_ENABLED: "true"
      PG_LOG_LEVEL: info
      PG_AUDIT_LOG_ENABLED: "true"
    volumes:
      - nginx_data:/etc/nginx/conf.d
      - ssl_data:/etc/letsencrypt
      - proxyguard_logs:/var/log/nginx
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - proxyguard-net
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:81/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  db:
    image: postgres:15-alpine
    container_name: proxyguard-db
    restart: unless-stopped
    environment:
      POSTGRES_DB: proxyguard
      POSTGRES_USER: proxyguard
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - db_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U proxyguard"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - proxyguard-net

  redis:
    image: redis:7-alpine
    container_name: proxyguard-redis
    restart: unless-stopped
    command: redis-server --requirepass ${REDIS_PASSWORD} --maxmemory 256mb --maxmemory-policy allkeys-lru
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "${REDIS_PASSWORD}", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5
    networks:
      - proxyguard-net

volumes:
  nginx_data:
  ssl_data:
  db_data:
  redis_data:
  proxyguard_logs:

networks:
  proxyguard-net:
    driver: bridge
```

---

## Step 5: Launch

```bash
# Start all services
docker compose up -d

# Check status
docker compose ps

# View logs
docker compose logs -f proxyguard
```

---

## Step 6: Initial Configuration

1. Access the dashboard at `http://your-server-ip:81`
2. Login with the credentials from your `.env` file
3. Navigate to **Settings → General** and update the base URL
4. Configure your first OIDC provider under **Authentication → Providers**
5. Create your first proxy host

---

## SSL Certificate Setup

### Let's Encrypt (Automatic)

ProxyGuard automatically obtains and renews Let's Encrypt certificates:

1. Ensure ports 80 and 443 are accessible from the internet
2. Point your domain's DNS A record to your server's public IP
3. Create a proxy host with your domain
4. In the SSL tab, select "Request a new SSL Certificate"
5. Enable "Force SSL" and "HTTP/2 Support"

### Custom Certificate

Upload your own certificate:

1. Go to **SSL Certificates → Add Certificate → Custom**
2. Upload your certificate and private key files
3. Assign it to your proxy host

### Wildcard Certificate

For wildcard certificates, use DNS validation:

1. Go to **SSL Certificates → Add Certificate → Let's Encrypt**
2. Enable "Use DNS Challenge"
3. Configure your DNS provider credentials
4. Enter your wildcard domain (*.example.com)

---

## Updating ProxyGuard

```bash
cd /opt/proxyguard

# Pull latest image
docker compose pull

# Restart with new image
docker compose up -d

# Verify
docker compose ps
docker compose logs --tail=50 proxyguard
```

---

## Backup & Restore

### Backup

```bash
#!/bin/bash
BACKUP_DIR="/opt/proxyguard/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Database backup
docker compose exec db pg_dump -U proxyguard proxyguard | gzip > $BACKUP_DIR/db_$TIMESTAMP.sql.gz

# SSL certificates
docker compose run --rm proxyguard tar czf $BACKUP_DIR/ssl_$TIMESTAMP.tar.gz /etc/letsencrypt

# NGINX configs
docker compose run --rm proxyguard tar czf $BACKUP_DIR/nginx_$TIMESTAMP.tar.gz /etc/nginx/conf.d

# Keep only last 30 days of backups
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete

echo "Backup completed: $TIMESTAMP"
```

### Restore

```bash
#!/bin/bash
# Restore database
gunzip -c db_20240101_120000.sql.gz | docker compose exec -T db psql -U proxyguard proxyguard

# Restore SSL certificates
docker compose run --rm proxyguard tar xzf ssl_20240101_120000.tar.gz -C /

# Restore NGINX configs
docker compose run --rm proxyguard tar xzf nginx_20240101_120000.tar.gz -C /

# Reload NGINX
docker compose exec proxyguard nginx -s reload
```

---

## Monitoring

### Health Check Endpoints

```bash
# System health
curl http://localhost:81/health

# Database health
curl http://localhost:81/health/db

# Redis health
curl http://localhost:81/health/redis

# NGINX health
curl http://localhost:81/health/nginx
```

### Prometheus Metrics

Enable Prometheus metrics endpoint:

```yaml
# In docker-compose.yml
environment:
  PG_METRICS_ENABLED: "true"
  PG_METRICS_PORT: "9100"
```

Add to your Prometheus config:

```yaml
scrape_configs:
  - job_name: 'proxyguard'
    static_configs:
      - targets: ['proxyguard:9100']
```

### Log Management

```bash
# View real-time logs
docker compose logs -f proxyguard

# View NGINX access logs
docker compose exec proxyguard tail -f /var/log/nginx/access.log

# View NGINX error logs
docker compose exec proxyguard tail -f /var/log/nginx/error.log

# Export logs
docker compose logs --since="24h" proxyguard > proxyguard_24h.log
```

---

## Security Hardening

### 1. Restrict Dashboard Access

```yaml
# In docker-compose.yml, bind dashboard to localhost
ports:
  - "127.0.0.1:81:81"  # Only accessible via SSH tunnel
```

Access via SSH tunnel:
```bash
ssh -L 81:localhost:81 user@your-server
# Then open http://localhost:81 in your browser
```

### 2. Enable Fail2Ban

```bash
sudo apt install fail2ban

cat > /etc/fail2ban/jail.d/proxyguard.conf << 'EOF'
[proxyguard-auth]
enabled = true
filter = proxyguard
logpath = /opt/proxyguard/logs/proxyguard.log
maxretry = 5
bantime = 3600
findtime = 600
EOF

cat > /etc/fail2ban/filter.d/proxyguard.conf << 'EOF'
[Definition]
failregex = Authentication failed for .* from <HOST>
ignoreregex =
EOF

sudo systemctl restart fail2ban
```

### 3. Network Isolation

```yaml
# Use separate networks for isolation
networks:
  proxyguard-frontend:
    driver: bridge
  proxyguard-backend:
    driver: bridge
    internal: true  # No external access

services:
  proxyguard:
    networks:
      - proxyguard-frontend
      - proxyguard-backend
  
  db:
    networks:
      - proxyguard-backend  # Only accessible from backend
  
  redis:
    networks:
      - proxyguard-backend  # Only accessible from backend
```

---

## High Availability

### Multi-Node Setup

For high availability, run multiple ProxyGuard instances:

```yaml
# Shared storage required
services:
  proxyguard-1:
    image: proxyguard/proxyguard:latest
    volumes:
      - shared_nginx:/etc/nginx/conf.d
      - shared_ssl:/etc/letsencrypt
  
  proxyguard-2:
    image: proxyguard/proxyguard:latest
    volumes:
      - shared_nginx:/etc/nginx/conf.d
      - shared_ssl:/etc/letsencrypt
```

### Load Balancer Configuration

Place a load balancer in front of multiple ProxyGuard instances for the dashboard:

```nginx
upstream proxyguard_dashboard {
    server proxyguard-1:81;
    server proxyguard-2:81;
}
```

---

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| Port 80/443 already in use | Stop conflicting service: `sudo systemctl stop apache2` |
| Certificate not provisioning | Check DNS propagation and port 80 accessibility |
| Dashboard not loading | Check `docker compose logs proxyguard` for errors |
| Database connection failed | Verify `.env` passwords and container networking |
| OIDC redirect loop | Verify callback URL matches exactly |
| 502 Bad Gateway | Check that upstream service is running and accessible |

### Diagnostic Commands

```bash
# Check all container status
docker compose ps

# Check container logs
docker compose logs --tail=100 proxyguard

# Test NGINX configuration
docker compose exec proxyguard nginx -t

# Check database connectivity
docker compose exec db psql -U proxyguard -c "SELECT 1"

# Check Redis connectivity
docker compose exec redis redis-cli -a $REDIS_PASSWORD ping

# Check disk space
docker system df

# Clean up unused resources
docker system prune -f
```
