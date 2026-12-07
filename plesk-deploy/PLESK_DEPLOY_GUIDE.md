# Windows Hosting (Plesk) Direct ZIP Deployment Guide — DAC&H

Upload `plesk-deploy.zip` directly into your domain's Plesk `/httpdocs` folder and click **Extract Files** in Plesk File Manager. All files extract cleanly to the top level of `/httpdocs`.

## Step-by-Step Plesk Setup
1. **Upload & Extract ZIP**:
   - Open **Plesk → Websites & Domains → Your Domain → Files** (`/httpdocs`).
   - Upload `plesk-deploy.zip` and click **Extract Files** (overwrite existing if updating).
   - Delete `plesk-deploy.zip` from `/httpdocs` after extraction.
2. **Configure Node.js in Plesk**:
   - Open **Websites & Domains → Your Domain → Node.js**.
   - **Node.js Version**: `18.x`, `20.x`, or `22.x` LTS
   - **Application Mode**: `production`
   - **Document Root**: `/httpdocs/dist` (or `/httpdocs`)
   - **Application Root**: `/httpdocs`
   - **Application Startup File**: `app.cjs`
3. **Install Dependencies**:
   - Click **NPM install** (installs only `express` and `dotenv`).
4. **Set Admin Credentials (Custom Environment Variables)**:
   - `NODE_ENV` = `production`
   - `ADMIN_LOGIN_ID` = *(your chosen admin login ID)*
   - `ADMIN_LOGIN_PASSWORD` = *(your chosen admin password)*
   - `ADMIN_SESSION_SECRET` = *(any random 32+ character string)*
5. **Folder Write Permissions**:
   - Ensure the Plesk IIS pool user (`IWPD_...`) has **Modify / Write** permissions on `/httpdocs/data` and `/httpdocs/public/uploads/faculty`.
6. **Firebase Authorized Domain**:
   - Add your domain in **Firebase Console → Authentication → Settings → Authorized domains** for the Admins tab.
7. **Start / Restart App**:
   - Click **Enable Node.js** or **Restart App**.
