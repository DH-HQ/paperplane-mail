# Putting Paperplane Mail online

Whatever you run it on, three things matter:

1. Set `PUBLIC_HOST=mail.yourcompany.com` in `.env`.
2. Serve it over HTTPS. Session cookies are `Secure` and will not work over plain HTTP.
3. Do not let a CDN or proxy cache responses.

## VPS with Caddy and systemd

```bash
sudo useradd --system --create-home --home-dir /opt/paperplane paperplane
sudo -u paperplane git clone https://github.com/DH-HQ/paperplane-mail.git /opt/paperplane/app
cd /opt/paperplane/app
sudo -u paperplane npm ci --omit=dev
sudo -u paperplane cp .env.example .env   # then edit it
```

`/etc/systemd/system/paperplane-mail.service`:

```ini
[Unit]
Description=Paperplane Mail
After=network-online.target

[Service]
User=paperplane
WorkingDirectory=/opt/paperplane/app
ExecStart=/usr/bin/node server.js
Restart=on-failure
NoNewPrivileges=true
ProtectSystem=full

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable --now paperplane-mail
```

`/etc/caddy/Caddyfile` (Caddy obtains the certificate itself):

```
mail.yourcompany.com {
    reverse_proxy 127.0.0.1:4780
}
```

### nginx instead of Caddy

```nginx
server {
    listen 443 ssl http2;
    server_name mail.yourcompany.com;
    ssl_certificate     /etc/letsencrypt/live/mail.yourcompany.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mail.yourcompany.com/privkey.pem;
    client_max_body_size 40m;   # attachments

    location / {
        proxy_pass http://127.0.0.1:4780;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto https;
    }
}
```

## Docker

```bash
cp .env.example .env    # set the mail server and PUBLIC_HOST
docker compose up -d
```

The container listens on `127.0.0.1:4780`; point Caddy or nginx at it as above. Set `SESSION_SECRET` in `.env` so people stay signed in when the container is recreated.

## cPanel shared hosting ("Setup Node.js App")

Works on hosts that run Node.js apps through Passenger.

1. Create the subdomain, for example `mail.yourcompany.com`.
2. Upload the project to a folder outside `public_html`, for example `~/paperplane-mail`.
3. In cPanel open **Setup Node.js App** and create an application: Node.js 20 or newer, application root `paperplane-mail`, application URL your subdomain, startup file `server.js`.
4. Press **Run NPM Install**.
5. Create `.env` in the application root. Leave `PORT` out; the host supplies it.
6. Press **Restart**.

Notes for shared hosting:

- Some hosts block outgoing port 993. Use `IMAP_PORT=143`; Paperplane then requires STARTTLS before signing in.
- After changing `server.js` or `.env`, restart the app from the same cPanel page.
- Turn on "Force HTTPS" for the subdomain.

## Behind Cloudflare

- Add a cache rule that bypasses the cache for the mail hostname.
- Use SSL mode "Full (strict)".
- Paperplane reads the visitor's address from `CF-Connecting-IP` for sign-in throttling.

## Updating

```bash
git pull
npm ci --omit=dev
sudo systemctl restart paperplane-mail   # or restart from cPanel / docker compose up -d --build
```

Browsers pick up new scripts and styles automatically; their addresses carry a fingerprint of the content.
