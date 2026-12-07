# Windows Hosting (Plesk) Direct ZIP Deployment Guide — DAC&H

Upload `plesk-deploy.zip` directly into your domain or subdomain **Application Root** folder in Plesk (for example `/httpdocs` or `/DAC-H.daliacampus.in`) and click **Extract Files** in Plesk File Manager. All files extract cleanly to the top level of that folder so `app.js` is immediately found by Plesk.

## Step-by-Step Plesk Setup
1. **Upload & Extract ZIP into Application Root**:
   - Open **Plesk → Websites & Domains → Your Domain / Subdomain → Files**.
   - Make sure you are inside the exact **Application Root** shown in Plesk Node.js (e.g. `/DAC-H.daliacampus.in` or `/httpdocs`).
   - Upload `plesk-deploy.zip` and click **Extract Files** (choose replace/overwrite existing).
   - Verify that `app.js`, `web.config`, `package.json`, and `dist/` sit directly inside that folder (not inside an extra subfolder), then delete `plesk-deploy.zip`.
2. **Configure Node.js in Plesk**:
   - Open **Websites & Domains → Your Domain / Subdomain → Node.js**.
   - **Node.js Version**: `18.x`, `20.x`, or `22.x` LTS
   - **Application Mode**: `production`
   - **Application Root**: your domain/subdomain folder (e.g. `/DAC-H.daliacampus.in` or `/httpdocs`)
   - **Application Startup File**: `app.js`
3. **Install Dependencies**:
   - Click **NPM install** (installs only `express` and `dotenv`).
4. **Set Admin Credentials (Custom Environment Variables)**:
   - `NODE_ENV` = `production`
   - `ADMIN_LOGIN_ID` = *(your chosen admin login ID)*
   - `ADMIN_LOGIN_PASSWORD` = *(your chosen admin password)*
   - `ADMIN_SESSION_SECRET` = *(any random 32+ character string)*
5. **Folder Write Permissions**:
   - Ensure the Plesk IIS pool user (`IWPD_...`) has **Modify / Write** permissions on `data` and `public/uploads/faculty` inside your Application Root.
6. **Firebase Authorized Domain**:
   - Add your domain/subdomain in **Firebase Console → Authentication → Settings → Authorized domains** for the Admins tab.
7. **Start / Restart App**:
   - Click **Enable Node.js** or **Restart App**.
