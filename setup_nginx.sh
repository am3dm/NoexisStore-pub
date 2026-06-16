#!/bin/bash
set -euo pipefail

NGINX_CONF="/etc/nginx/sites-available/noexisStore"
NGINX_LINK="/etc/nginx/sites-enabled/noexisStore"
SERVER_IP="13.140.170.157"

echo "=== Installing Nginx ==="
apt-get update -qq
apt-get install -y -qq nginx

echo "=== Creating Nginx server block ==="
cat > "$NGINX_CONF" << 'EOF'
server {
    listen 80;
    server_name 13.140.170.157;

    client_max_body_size 50M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;

        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        proxy_buffering off;
        proxy_request_buffering off;
    }
}
EOF

echo "=== Enabling site ==="
ln -sf "$NGINX_CONF" "$NGINX_LINK"

if [ -L "/etc/nginx/sites-enabled/default" ]; then
    rm -f /etc/nginx/sites-enabled/default
fi

echo "=== Testing Nginx configuration ==="
nginx -t

echo "=== Restarting Nginx ==="
systemctl restart nginx
systemctl enable nginx

echo "=== Nginx setup complete ==="
echo "Server block: $NGINX_CONF"
echo "Proxying http://${SERVER_IP}:80 -> http://127.0.0.1:3000"
