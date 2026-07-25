# BirtuForge API cPanel Deployment Guide

### Step 1: Zip the API codebase
Zip the entire `api/` folder, excluding `node_modules` and `.git`.

### Step 2: Upload to cPanel
1. In cPanel File Manager, create folder `/home/youruser/api/` outside `public_html`.
2. Extract your zip file inside `/home/youruser/api/`.

### Step 3: Configure Subdomain Document Root
1. In cPanel **Subdomains**, create `api.yourdomain.com`.
2. Set **Document Root** explicitly to:
   `/home/youruser/api/public`

### Step 4: Database & Production `.env`
Create `/home/youruser/api/.env`:

```env
APP_NAME="BirtuForge API"
APP_ENV=production
APP_KEY=base64:YOUR_GENERATED_APP_KEY
APP_DEBUG=false
APP_URL=https://api.yourdomain.com

FRONTEND_URL=https://yourdomain.com
SANCTUM_STATEFUL_DOMAINS=yourdomain.com,api.yourdomain.com

DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=yourcpanel_birtu_db
DB_USERNAME=yourcpanel_dbuser
DB_PASSWORD=your_secure_password

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=database
```

### Step 5: Execute Migrations & Cache Optimization
Via SSH / Terminal inside `/home/youruser/api/`:
```bash
php artisan migrate --force
php artisan db:seed --force
php artisan storage:link
php artisan config:cache
php artisan route:cache
```
