#!/bin/bash
set -e

echo "Starting ProxyGuard NGINX..."

# Wait for API to be ready
echo "Waiting for API service..."
until curl -f http://api:3000/health > /dev/null 2>&1; do
  echo "API not ready, waiting..."
  sleep 2
done

echo "API is ready!"

# Generate initial NGINX configurations from database
echo "Generating NGINX configurations..."
curl -X POST http://api:3000/internal/generate-configs || true

# Execute the main command
exec "$@"
