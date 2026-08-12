# FHN GRAPHIX Portfolio + Admin Panel

## Run locally
1. Install Node.js.
2. Open a terminal in this folder.
3. Run:
   npm install
   npm start
4. Open http://localhost:3000
5. Open http://localhost:3000/admin.html for the admin panel.

## Admin password
Set a real password before publishing:
- Windows PowerShell: `$env:ADMIN_PASSWORD="your-strong-password"; npm start`
- macOS/Linux: `ADMIN_PASSWORD="your-strong-password" npm start`

The starter currently uses `CHANGE_THIS_PASSWORD` if no environment variable is supplied.

## What the admin can do
- Upload video or image projects
- Add title, category and description
- Publish new work to the portfolio
- Delete old work

The portfolio automatically loads published work from `/api/works`.

## Important
This is a simple starter CMS. For a public production website, add proper authentication, HTTPS, database storage, upload validation, file-size/type controls and secure sessions. Do not use the default password.


## Render deployment
This version is prepared for Render. It uses `/var/data` for uploaded media and the work list, so a Render persistent disk preserves your admin uploads. Render persistent disks are available on paid web services.

After connecting the repository in Render:
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`
- Environment variable: `ADMIN_PASSWORD` = your private password
- Environment variable: `DATA_DIR` = `/var/data`
- Persistent disk mount: `/var/data`

The included `render.yaml` can also configure these values automatically when used as a Blueprint.


## Changing the admin password
After logging into `/admin.html`, use the **Change admin password** section. The new password is stored in the persistent data directory, so on Render it survives restarts when `DATA_DIR=/var/data` and the persistent disk is mounted there.
