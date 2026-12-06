# Aniket.dev

3D animated full-stack developer portfolio with a secure admin CMS.

**Stack:** React + Vite, Three.js / React Three Fiber / drei, Framer Motion, Lucide, Axios, Node.js + Express, MySQL 8 (mysql2). No paid APIs.

## Features
- 3D hero scene (distorted core, orbit rings, particles) that reacts to mouse and scroll, with automatic fallback if WebGL is unavailable
- Sections: About, Skills, Projects, Education, Certificates, interactive Terminal, Contact form
- Terminal commands: `help about whoami skills projects education certs contact social resume date clear` (Up/Down = history, Tab = autocomplete)
- Admin panel at `/admin`: edit site text, profile picture, resume (PDF), projects, certificates, skills, education, social links; read, mark and delete contact messages; change password
- Security: bcrypt password hashing, JWT (8h), login and contact rate limiting, Helmet headers, parameterised SQL, upload type and size checks, honeypot spam field

## Requirements (Windows)
- Node.js 18 or newer (https://nodejs.org)
- MySQL 8 + MySQL Workbench
- VS Code (optional)

## Setup (PowerShell)

### 1. Create the database
Open MySQL Workbench, connect, then run these two files in order (File > Open SQL Script > run with the lightning button):
1. `database/schema.sql`
2. `database/seed.sql`

Or from PowerShell:
```powershell
cd Aniket.dev
Get-Content database\schema.sql | mysql -u root -p
Get-Content database\seed.sql   | mysql -u root -p
```

### 2. Configure the server
```powershell
cd server
copy .env.example .env
notepad .env
```
Set `DB_PASSWORD` to your MySQL password, set a long random `JWT_SECRET`, and choose your own `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The admin account is created automatically on first start. After logging in, you can change the password in the admin panel.

### 3. Install dependencies
```powershell
cd ..
npm run install:all
```

### 4. Run in development (two PowerShell windows)
```powershell
# window 1
npm run dev:server
# window 2
npm run dev:client
```
Open http://localhost:5173 for the site and http://localhost:5173/admin for the admin panel.

### 5. Run as one app (production style)
```powershell
npm run build
npm start
```
Open http://localhost:5000 (the Express server serves the built site, API and uploads).

## Project structure
```
Aniket.dev/
  database/   schema.sql, seed.sql
  server/     Express API (index.js, db.js, uploads/)
  client/     React + Vite app (src/Home.jsx, src/admin/*, src/components/*)
```

## Troubleshooting
- **"Could not connect to MySQL"**: check `DB_*` values in `server/.env` and that MySQL is running (Services > MySQL80).
- **"ER_NOT_SUPPORTED_AUTH_MODE" / auth plugin error**: in Workbench run `ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'your_password';`
- **Port in use**: change `PORT` in `server/.env` and the proxy target in `client/vite.config.js`.
- **Blank 3D background**: update your graphics drivers or browser; the site still works with a gradient fallback.
- **PowerShell blocks npm scripts**: run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## Customising
Everything shown on the site is editable from `/admin`. The seed data uses placeholders (email, LinkedIn link, sample certificate); replace them there.
