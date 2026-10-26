# Web Projects

Web projects by Dinar Aziz Al Ghifari, served from one domain, `serverbaik.my.id`.

| Folder | Address | What it is |
|---|---|---|
| `portal/` | https://serverbaik.my.id | Personal portal and CV: profile, live projects, experience, certificates |

## portal

Static site, no build step: `index.html`, `assets/styles.css`, `assets/main.js`, self-hosted fonts
(Bricolage Grotesque, JetBrains Mono) and a Phosphor icon sprite.

Run locally:

```bash
cd portal && python3 -m http.server 8765
```

### Deploy to the Redmi server

The server is a Redmi phone running Termux, Ubuntu in proot, nginx and the `homelab` Cloudflare Tunnel.

1. Push the files to the phone:
   ```bash
   cd portal && zip -qr /tmp/portal.zip index.html assets
   adb push /tmp/portal.zip deploy/nginx-portal.conf deploy/portal.sh deploy/portal-termux.sh /sdcard/rg/
   ```
2. In Termux on the phone: `sh /sdcard/rg/portal-termux.sh`
3. Check `/sdcard/rg/portal.log`, then open https://serverbaik.my.id.

`portal.sh` keeps a backup of the previous site in `/root/portal-backup/` and of the tunnel config in
`/root/.cloudflared/config.yml.bak-portal`.
