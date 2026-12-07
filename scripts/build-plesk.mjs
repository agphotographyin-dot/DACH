import { execSync } from 'child_process';
import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.resolve(ROOT_DIR, 'plesk-deploy');
const ZIP_PATH = path.resolve(ROOT_DIR, 'plesk-deploy.zip');

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(src, dest, { recursive: true, force: true });
}

// Pure-Node standard PKZIP (DEFLATE + CRC32) writer — works on Linux, macOS, and Windows Plesk
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function collectFiles(dir, baseDir = dir) {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      const relPath = path.relative(baseDir, fullPath).split(path.sep).join('/');
      results.push({ fullPath, relPath });
    }
  }
  return results;
}

function createZipFromDirectory(sourceDir, outZipPath) {
  const files = collectFiles(sourceDir);
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  for (const file of files) {
    const rawData = fs.readFileSync(file.fullPath);
    const compressed = zlib.deflateRawSync(rawData, { level: 6 });
    const useDeflate = compressed.length < rawData.length;
    const payload = useDeflate ? compressed : rawData;
    const method = useDeflate ? 8 : 0;
    const checksum = crc32(rawData);
    const nameBuf = Buffer.from(file.relPath, 'utf8');

    // Local file header (30 bytes + filename)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // Local file header signature
    localHeader.writeUInt16LE(20, 4); // Version needed (2.0)
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(rawData.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // Extra field length

    localParts.push(localHeader, nameBuf, payload);

    // Central directory header (46 bytes + filename)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // Central directory signature
    centralHeader.writeUInt16LE(20, 4); // Version made by
    centralHeader.writeUInt16LE(20, 6); // Version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 filename flag
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(rawData.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // Extra length
    centralHeader.writeUInt16LE(0, 32); // Comment length
    centralHeader.writeUInt16LE(0, 34); // Disk number start
    centralHeader.writeUInt16LE(0, 36); // Internal file attributes
    centralHeader.writeUInt32LE(0, 38); // External file attributes
    centralHeader.writeUInt32LE(offset, 42); // Relative offset of local header

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + payload.length;
  }

  const centralDirBuffer = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // End of central directory signature
  eocd.writeUInt16LE(0, 4); // Disk number
  eocd.writeUInt16LE(0, 6); // Start disk
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDirBuffer.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20); // Comment length

  const fullZip = Buffer.concat([...localParts, centralDirBuffer, eocd]);
  fs.writeFileSync(outZipPath, fullZip);
  return { fileCount: files.length, totalBytes: fullZip.length };
}

async function buildPleskPackage() {
  console.log('1/5 Building production frontend bundle (vite build)...');
  execSync('npm run build', { cwd: ROOT_DIR, stdio: 'inherit' });

  console.log('2/5 Preparing clean plesk-deploy directory...');
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log('3/5 Bundling standalone Windows Plesk Node.js server (app.js)...');
  await esbuild.build({
    entryPoints: [path.resolve(ROOT_DIR, 'server.ts')],
    outfile: path.resolve(OUT_DIR, 'app.js'),
    bundle: true,
    platform: 'node',
    format: 'cjs',
    target: 'node18',
    external: ['express', 'dotenv', 'vite'],
    banner: {
      js: 'process.env.PLESK_STANDALONE = "true"; process.env.NODE_ENV = "production";',
    },
  });
  // Compatibility shim so both app.js (Plesk default) and app.cjs work out of the box
  fs.writeFileSync(path.resolve(OUT_DIR, 'app.cjs'), "require('./app.js');\n", 'utf8');

  console.log('4/5 Copying dist/, web.config, hosting data, upload dir, and production package.json...');
  copyDir(path.resolve(ROOT_DIR, 'dist'), path.resolve(OUT_DIR, 'dist'));
  fs.copyFileSync(path.resolve(ROOT_DIR, 'web.config'), path.resolve(OUT_DIR, 'web.config'));

  const srcDataDir = path.resolve(ROOT_DIR, 'data');
  const outDataDir = path.resolve(OUT_DIR, 'data');
  fs.mkdirSync(outDataDir, { recursive: true });
  const srcDbFile = path.resolve(srcDataDir, 'college-database.json');
  if (fs.existsSync(srcDbFile)) {
    fs.copyFileSync(srcDbFile, path.resolve(outDataDir, 'college-database.json'));
  }

  const srcUploadsDir = path.resolve(ROOT_DIR, 'public', 'uploads', 'faculty');
  const outUploadsDir = path.resolve(OUT_DIR, 'public', 'uploads', 'faculty');
  fs.mkdirSync(outUploadsDir, { recursive: true });
  if (fs.existsSync(srcUploadsDir)) {
    copyDir(srcUploadsDir, outUploadsDir);
  }
  fs.writeFileSync(path.resolve(outUploadsDir, '.gitkeep'), '', 'utf8');

  fs.copyFileSync(path.resolve(ROOT_DIR, '.env.example'), path.resolve(OUT_DIR, '.env.example'));

  const rootPkg = JSON.parse(fs.readFileSync(path.resolve(ROOT_DIR, 'package.json'), 'utf8'));
  const prodPkg = {
    name: 'dalia-ayurved-college-hospital',
    private: true,
    version: '1.0.0',
    description: 'Dalia Ayurved College & Hospital (DAC&H) — Windows Plesk Production Package',
    main: 'app.js',
    scripts: {
      start: 'node app.js',
    },
    dependencies: {
      dotenv: rootPkg.dependencies?.dotenv || '^17.2.3',
      express: rootPkg.dependencies?.express || '^4.21.2',
    },
    engines: {
      node: '>=18.0.0',
    },
  };
  fs.writeFileSync(
    path.resolve(OUT_DIR, 'package.json'),
    JSON.stringify(prodPkg, null, 2) + '\n',
    'utf8'
  );

  const deployGuide = `# Windows Hosting (Plesk) Direct ZIP Deployment Guide — DAC&H

Upload \`plesk-deploy.zip\` directly into your domain or subdomain **Application Root** folder in Plesk (for example \`/httpdocs\` or \`/DAC-H.daliacampus.in\`) and click **Extract Files** in Plesk File Manager. All files extract cleanly to the top level of that folder so \`app.js\` is immediately found by Plesk.

## Step-by-Step Plesk Setup
1. **Upload & Extract ZIP into Application Root**:
   - Open **Plesk → Websites & Domains → Your Domain / Subdomain → Files**.
   - Make sure you are inside the exact **Application Root** shown in Plesk Node.js (e.g. \`/DAC-H.daliacampus.in\` or \`/httpdocs\`).
   - Upload \`plesk-deploy.zip\` and click **Extract Files** (choose replace/overwrite existing).
   - Verify that \`app.js\`, \`web.config\`, \`package.json\`, and \`dist/\` sit directly inside that folder (not inside an extra subfolder), then delete \`plesk-deploy.zip\`.
2. **Configure Node.js in Plesk**:
   - Open **Websites & Domains → Your Domain / Subdomain → Node.js**.
   - **Node.js Version**: \`18.x\`, \`20.x\`, or \`22.x\` LTS
   - **Application Mode**: \`production\`
   - **Application Root**: your domain/subdomain folder (e.g. \`/DAC-H.daliacampus.in\` or \`/httpdocs\`)
   - **Application Startup File**: \`app.js\`
3. **Install Dependencies**:
   - Click **NPM install** (installs only \`express\` and \`dotenv\`).
4. **Set Admin Credentials (Custom Environment Variables)**:
   - \`NODE_ENV\` = \`production\`
   - \`ADMIN_LOGIN_ID\` = *(your chosen admin login ID)*
   - \`ADMIN_LOGIN_PASSWORD\` = *(your chosen admin password)*
   - \`ADMIN_SESSION_SECRET\` = *(any random 32+ character string)*
5. **Folder Write Permissions**:
   - Ensure the Plesk IIS pool user (\`IWPD_...\`) has **Modify / Write** permissions on \`data\` and \`public/uploads/faculty\` inside your Application Root.
6. **Firebase Authorized Domain**:
   - Add your domain/subdomain in **Firebase Console → Authentication → Settings → Authorized domains** for the Admins tab.
7. **Start / Restart App**:
   - Click **Enable Node.js** or **Restart App**.
`;
  fs.writeFileSync(path.resolve(OUT_DIR, 'PLESK_DEPLOY_GUIDE.md'), deployGuide, 'utf8');

  console.log('5/5 Packing ready-to-upload ZIP archive (plesk-deploy.zip)...');
  const { fileCount, totalBytes } = createZipFromDirectory(OUT_DIR, ZIP_PATH);
  const mb = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(`\nCreated plesk-deploy.zip (${fileCount} files, ${mb} MB) — ready for direct Plesk upload.`);
}

buildPleskPackage().catch((err) => {
  console.error('Plesk build failed:', err);
  process.exit(1);
});
