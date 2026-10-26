#!/bin/bash
# Runs in Ubuntu (proot) on the Redmi: installs the portal site and nginx config,
# and routes serverbaik.my.id + www through the "homelab" Cloudflare Tunnel.
# Usage from Termux: sh /sdcard/rg/run.sh portal, then: sv restart tunnel
{
set -u
date
SITE=/var/www/serverbaik_my_id
CFG=/root/.cloudflared/config.yml

mkdir -p /root/portal-backup
[ -d "$SITE" ] && tar czf /root/portal-backup/site-$(date +%Y%m%d-%H%M%S).tgz -C /var/www serverbaik_my_id
rm -rf "$SITE.new" && mkdir -p "$SITE.new"
unzip -q -o /sdcard/rg/portal.zip -d "$SITE.new"
rm -rf "$SITE" && mv "$SITE.new" "$SITE"

cp /sdcard/rg/nginx-portal.conf /etc/nginx/sites-enabled/serverbaik_my_id
nginx -t && nginx -s reload && echo "nginx: reloaded"

for h in serverbaik.my.id www.serverbaik.my.id; do
  cloudflared tunnel route dns homelab "$h" 2>&1 | tail -1
done

python3 - "$CFG" <<'PY'
import shutil, sys, yaml
cfg = sys.argv[1]
shutil.copy(cfg, cfg + ".bak-portal")
data = yaml.safe_load(open(cfg)) or {}
want = ["serverbaik.my.id", "www.serverbaik.my.id"]
rules = [r for r in data.get("ingress", []) if r.get("hostname") not in want]
hosts = [r for r in rules if "hostname" in r]
rest = [r for r in rules if "hostname" not in r] or [{"service": "http_status:404"}]
for h in want:
    hosts.append({"hostname": h, "service": "http://localhost:80", "originRequest": {"httpHostHeader": h}})
data["ingress"] = hosts + rest
yaml.safe_dump(data, open(cfg, "w"), default_flow_style=False, sort_keys=False)
print("ingress:", [r.get("hostname") for r in data["ingress"]])
PY

curl -s -o /dev/null -w "local portal: %{http_code}\n" -H "Host: serverbaik.my.id" http://127.0.0.1/
curl -s -o /dev/null -w "local rentgear: %{http_code}\n" -H "Host: rentgear.serverbaik.my.id" http://127.0.0.1/
echo selesai
} > /sdcard/rg/portal.log 2>&1
