# chinonso.me — Deployment Guide
## Webuzo VPS · Apache + PM2 + GitHub Webhook

**Server:** `159.198.47.232`
**App directory:** `/home/sonshubco/chinonso`
**App port:** `3002`
**Webhook port:** `9003`
**Branch:** `master`
**Domain:** `chinonso.me`

---

## BEFORE YOU START

You need two things ready before SSHing in:

1. **GitHub Personal Access Token** — create a new one at:
   `github.com → Settings → Developer Settings → Personal Access Tokens → Tokens (classic)`
   - Name: `webuzo-chinonso`
   - Expiration: No expiration
   - Scope: tick `repo` only
   - Copy the token immediately — you won't see it again

2. **Your `.env` values** — have these ready to paste:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET` (generate with: `openssl rand -base64 32`)
   - `PAYSTACK_SECRET_KEY`
   - `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`
   - `NEXT_PUBLIC_SITE_URL=https://chinonso.me`
   - `NEXTAUTH_URL=https://chinonso.me`
   - `UPLOAD_DIR=/home/sonshubco/chinonso/uploads`
   - `UPLOAD_BASE_URL=https://chinonso.me/uploads`

---

## STEP 1 — SSH into server

```bash
ssh root@159.198.47.232
```

---

## STEP 2 — Check existing PM2 processes

```bash
pm2 list
```

Confirm yadahworld is on port 3000 and rfyglobal is on port 3001. We'll use port **3002** for chinonso.me.

---

## STEP 3 — Navigate to the app directory

Webuzo already created `/home/sonshubco/chinonso` when you added the domain. Check:

```bash
ls /home/sonshubco/chinonso
```

If the folder is empty or has only Webuzo placeholder files, proceed. If there's an old index.html or similar, remove it:

```bash
rm -rf /home/sonshubco/chinonso/*
```

---

## STEP 4 — Clone the private repo

```bash
cd /home/sonshubco/chinonso
git clone https://YOUR_GITHUB_TOKEN@github.com/Nonyd/chinonso.git .
```

Replace `YOUR_GITHUB_TOKEN` with your actual token.

Confirm clone succeeded:

```bash
git branch
ls
```

Should show `master` branch and the project files (`package.json`, `src/`, `prisma/`, etc.).

---

## STEP 5 — Create the .env file

```bash
nano /home/sonshubco/chinonso/.env
```

Paste in your production environment variables:

```env
# Database
DATABASE_URL="postgresql://DB_USER:DB_PASSWORD@localhost:5432/chinonso_me"

# NextAuth
NEXTAUTH_SECRET="your-generated-secret"
NEXTAUTH_URL="https://chinonso.me"

# Paystack
PAYSTACK_SECRET_KEY="sk_live_your_key"
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY="pk_live_your_key"

# Email (Webuzo SMTP)
SMTP_HOST="mail.chinonso.me"
SMTP_PORT="587"
SMTP_USER="noreply@chinonso.me"
SMTP_PASSWORD="your-email-password"
EMAIL_FROM="noreply@chinonso.me"

# File storage
UPLOAD_DIR="/home/sonshubco/chinonso/uploads"
UPLOAD_BASE_URL="https://chinonso.me/uploads"

# App
NEXT_PUBLIC_SITE_URL="https://chinonso.me"
NEXT_PUBLIC_SITE_NAME="Chinonso Daniel"
NODE_ENV="production"
PORT=3002
```

Save: `Ctrl+X` → `Y` → `Enter`

---

## STEP 6 — Create PostgreSQL database

```bash
sudo -u postgres psql
```

```sql
CREATE USER chinonso_user WITH PASSWORD 'choose-a-strong-password';
CREATE DATABASE chinonso_me OWNER chinonso_user;
GRANT ALL PRIVILEGES ON DATABASE chinonso_me TO chinonso_user;
\q
```

Update your `.env` `DATABASE_URL` to match:
```
DATABASE_URL="postgresql://chinonso_user:your-password@localhost:5432/chinonso_me"
```

---

## STEP 7 — Create uploads directory

```bash
mkdir -p /home/sonshubco/chinonso/uploads/images
mkdir -p /home/sonshubco/chinonso/uploads/books
chmod 755 /home/sonshubco/chinonso/uploads
```

---

## STEP 8 — Install dependencies and build

```bash
cd /home/sonshubco/chinonso
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run build
```

This will take a few minutes. Watch for any errors. If the build succeeds, you'll see `✓ Compiled successfully`.

---

## STEP 9 — Start the app with PM2

Add `PORT=3002` to your `.env` file (add it under `NODE_ENV`):

```env
PORT=3002
```

Then start with PM2:

```bash
pm2 start npm --name "chinonso" -- start
pm2 save
```

Alternatively, pass the port flag directly:

```bash
pm2 start npm --name "chinonso" -- start -- -p 3002
pm2 save
```

Verify it's running:

```bash
pm2 list
pm2 logs chinonso --lines 20
```

Should show the app running and Next.js started on port 3002.

---

## STEP 10 — Configure Apache reverse proxy in Webuzo

In your Webuzo panel:

1. Go to **Applications → Node.js**
2. Click **Add Application** (or find chinonso.me if it's already listed)
3. Set:
   - **Domain:** `chinonso.me`
   - **Application Root:** `/home/sonshubco/chinonso`
   - **Application URL:** `/`
   - **Application Startup File:** `server.js` (or leave as default)
   - **Port:** `3002`
4. Save

This creates the Apache VirtualHost and reverse proxy config automatically.

**Then add ModSecurity whitelist** — go to Webuzo → **Configuration → Apache Configuration → Custom Apache Configuration** and add:

```apache
<IfModule mod_security2.c>
  # chinonso.me — whitelist API and admin routes
  <LocationMatch "^/api/">
    SecRuleEngine Off
  </LocationMatch>
  <LocationMatch "^/admin/">
    SecRuleEngine Off
  </LocationMatch>
  <LocationMatch "^/deploy">
    SecRuleEngine Off
  </LocationMatch>
</IfModule>
```

Save and restart Apache:

```bash
service httpd restart
# or
apachectl restart
```

---

## STEP 11 — Test the site

```bash
curl -I http://localhost:3002
```

Should return `HTTP/1.1 200 OK`.

Then visit `https://chinonso.me` in your browser. The welcome screen should load.

If you get a 502 Bad Gateway, check:
```bash
pm2 logs chinonso --lines 30
```

---

## STEP 12 — Set up GitHub webhook auto-deploy

### Create the deploy script

```bash
nano /home/sonshubco/chinonso/deploy.sh
```

Paste:

```bash
#!/bin/bash
set -e

echo "[$(date)] Deploy started" >> /var/log/chinonso-deploy.log

cd /home/sonshubco/chinonso

echo "Pulling latest code..." >> /var/log/chinonso-deploy.log
git reset --hard HEAD
git pull origin master

echo "Installing dependencies..." >> /var/log/chinonso-deploy.log
npm install

echo "Generating Prisma client..." >> /var/log/chinonso-deploy.log
npx prisma generate

echo "Running DB migrations..." >> /var/log/chinonso-deploy.log
npx prisma db push

echo "Building..." >> /var/log/chinonso-deploy.log
npm run build

echo "Restarting app..." >> /var/log/chinonso-deploy.log
pm2 restart chinonso

echo "[$(date)] Deploy complete" >> /var/log/chinonso-deploy.log
```

Save and make executable:

```bash
chmod +x /home/sonshubco/chinonso/deploy.sh
```

### Create the webhook server

```bash
nano /home/sonshubco/chinonso/webhook-server.js
```

Paste:

```javascript
const http   = require("http");
const crypto = require("crypto");
const { exec } = require("child_process");

const SECRET = "chinonso-deploy-2026";
const PORT   = 9003;

http.createServer((req, res) => {
  if (req.method !== "POST" || req.url !== "/deploy") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  let body = "";
  req.on("data", (chunk) => { body += chunk; });
  req.on("end", () => {
    const sig  = req.headers["x-hub-signature-256"] || "";
    const hmac = "sha256=" + crypto
      .createHmac("sha256", SECRET)
      .update(body)
      .digest("hex");

    if (sig !== hmac) {
      res.writeHead(401);
      res.end("Unauthorized");
      return;
    }

    const payload = JSON.parse(body);
    if (payload.ref !== "refs/heads/master") {
      res.writeHead(200);
      res.end("Not master branch — skipped");
      return;
    }

    res.writeHead(200);
    res.end("Deploy triggered");

    exec("/home/sonshubco/chinonso/deploy.sh", (err, stdout, stderr) => {
      if (err) {
        console.error("[chinonso webhook] Deploy error:", stderr);
      } else {
        console.log("[chinonso webhook] Deploy success:", stdout);
      }
    });
  });
}).listen(PORT, () => {
  console.log(`chinonso webhook server running on port ${PORT}`);
});
```

Save and start with PM2:

```bash
pm2 start /home/sonshubco/chinonso/webhook-server.js --name "chinonso-webhook"
pm2 save
```

### Open the webhook port in iptables

```bash
iptables -I INPUT -p tcp --dport 9003 -j ACCEPT
```

To make it persist across reboots:

```bash
iptables-save > /etc/iptables/rules.v4
# or if that path doesn't exist:
iptables-save > /etc/iptables.rules
```

### Configure GitHub webhook

In your GitHub repo (`github.com/Nonyd/chinonso`):

1. **Settings → Webhooks → Add webhook**
2. **Payload URL:** `http://159.198.47.232:9003/deploy`
3. **Content type:** `application/json`
4. **Secret:** `chinonso-deploy-2026`
5. **Events:** Just the push event
6. Click **Add webhook**

GitHub will send a ping — check Recent Deliveries, should show ✅ 200.

---

## STEP 13 — Test auto-deploy

On your local machine, make a small change (add a comment to any file), commit and push:

```bash
git add .
git commit -m "Test auto-deploy"
git push origin master
```

Watch the deploy log on the server:

```bash
tail -f /var/log/chinonso-deploy.log
```

Should show the full deploy sequence completing.

---

## STEP 14 — Verify everything

```bash
# All PM2 processes
pm2 list
# Should show: chinonso (port 3002) + chinonso-webhook (port 9003) + yadahworld + rfyglobal

# App responding
curl -I https://chinonso.me

# Deploy log
cat /var/log/chinonso-deploy.log

# App logs
pm2 logs chinonso --lines 30
```

---

## STEP 15 — Post-deployment admin setup

Visit `https://chinonso.me/admin/login`

Login: `admin@chinonso.me` / `admin123`

**Do these immediately:**
1. **Change password** → Settings → Password tab
2. **Settings → Site tab** → Upload welcome, hero, about images
3. **Settings → SEO tab** → Upload OG image, fill site description
4. **Settings → Payment tab** → Add Paystack live keys + bank details
5. **Settings → Email tab** → Add Webuzo SMTP credentials, test
6. **Settings → Social tab** → Add social URLs
7. **Books** → Add both books, upload PDFs, set prices, publish
8. **Writing** → Publish first real blog post

---

## TROUBLESHOOTING

**502 Bad Gateway**
```bash
pm2 logs chinonso --lines 50
# Check the app is running:
pm2 list
# Restart if needed:
pm2 restart chinonso
```

**Database connection error**
```bash
# Test the connection:
psql -U chinonso_user -d chinonso_me -h localhost
# Check DATABASE_URL in .env matches exactly
```

**ModSecurity blocking API calls (403 on admin saves)**
- Same issue as yadahworld.com
- Go to Webuzo → Configuration → Apache Configuration → Custom Apache Configuration
- Ensure the `<LocationMatch "^/api/">` block is present and Apache restarted

**Webhook not triggering**
```bash
# Check webhook server is running:
pm2 list | grep chinonso-webhook
# Check port is open:
iptables -L INPUT | grep 9003
# Check logs:
pm2 logs chinonso-webhook --lines 20
```

**Build fails on server**
```bash
# Check Node.js version:
node -v
# Should be 18+. If not:
# Use nvm to install Node 20
```

**Uploads not serving**
- Check `UPLOAD_BASE_URL` in `.env` matches `https://chinonso.me/uploads`
- Check `next.config.mjs` has `chinonso.me` in `remotePatterns`
- Check the uploads directory exists: `ls /home/sonshubco/chinonso/uploads`

---

## FINAL CHECKLIST

- [ ] Repo cloned to `/home/sonshubco/chinonso`
- [ ] `.env` created with all production values
- [ ] PostgreSQL database `chinonso_me` created
- [ ] `npm install && npm run build` succeeds
- [ ] `npx prisma db seed` run (creates admin user + default settings)
- [ ] PM2 `chinonso` running on port 3002
- [ ] PM2 `chinonso-webhook` running on port 9003
- [ ] Apache virtual host configured via Webuzo Node app panel
- [ ] ModSecurity whitelist added for `/api/` and `/admin/`
- [ ] `https://chinonso.me` returns 200
- [ ] GitHub webhook configured and returns 200 on ping
- [ ] Test push triggers auto-deploy
- [ ] Admin login works at `https://chinonso.me/admin`
- [ ] Admin password changed from default
- [ ] `pm2 save` run to persist all processes
