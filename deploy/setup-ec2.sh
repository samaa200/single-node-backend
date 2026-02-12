#!/bin/bash
# =============================================================
# EC2 Setup Script for Selfnode Backend
# Run this on a fresh Ubuntu 24.04 LTS EC2 instance
# Usage: chmod +x setup-ec2.sh && sudo ./setup-ec2.sh
# =============================================================

set -e

echo "========================================="
echo "  Selfnode Backend - EC2 Setup Script"
echo "========================================="

# Update system
echo "[1/7] Updating system packages..."
apt update && apt upgrade -y

# Install Node.js 20 LTS
echo "[2/7] Installing Node.js 20 LTS..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs
echo "Node.js version: $(node -v)"
echo "npm version: $(npm -v)"

# Install PM2 globally
echo "[3/7] Installing PM2 process manager..."
npm install -g pm2

# Install PostgreSQL 16
echo "[4/7] Installing PostgreSQL 16..."
apt install -y postgresql postgresql-contrib
systemctl start postgresql
systemctl enable postgresql

# Configure PostgreSQL
echo "[5/7] Configuring PostgreSQL..."
sudo -u postgres psql -c "CREATE USER selfnode_user WITH PASSWORD 'CHANGE_THIS_PASSWORD';" 2>/dev/null || echo "User may already exist"
sudo -u postgres psql -c "CREATE DATABASE selfnode OWNER selfnode_user;" 2>/dev/null || echo "Database may already exist"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE selfnode TO selfnode_user;"
echo "PostgreSQL configured. IMPORTANT: Change the password above!"

# Install Nginx
echo "[6/7] Installing Nginx..."
apt install -y nginx
systemctl start nginx
systemctl enable nginx

# Install Certbot for SSL
echo "[7/7] Installing Certbot for Let's Encrypt SSL..."
apt install -y certbot python3-certbot-nginx

echo ""
echo "========================================="
echo "  Setup Complete!"
echo "========================================="
echo ""
echo "Next steps:"
echo "  1. Clone your repo:  git clone -b aws_deploy https://github.com/samaa200/single-node-backend.git /opt/selfnode-api"
echo "  2. Create .env file: cp /opt/selfnode-api/.env.example /opt/selfnode-api/.env"
echo "  3. Edit .env with production values (especially DB_PASSWORD and SMTP credentials)"
echo "  4. Install deps:     cd /opt/selfnode-api && npm ci --production"
echo "  5. Copy Nginx config: cp /opt/selfnode-api/deploy/nginx-api.conf /etc/nginx/sites-available/api.selnode.me"
echo "  6. Enable Nginx site: ln -s /etc/nginx/sites-available/api.selnode.me /etc/nginx/sites-enabled/"
echo "  7. Remove default:    rm /etc/nginx/sites-enabled/default"
echo "  8. Test Nginx:        nginx -t && systemctl reload nginx"
echo "  9. Start app:         cd /opt/selfnode-api && pm2 start index.js --name selfnode-api"
echo "  10. Save PM2:         pm2 save && pm2 startup"
echo "  11. SSL (after DNS):  certbot --nginx -d api.selnode.me"
echo ""
