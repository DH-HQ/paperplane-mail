# Paperplane Mail: open-source webmail for any IMAP mailbox

**A modern, self-hosted webmail client and Roundcube alternative.** Paperplane Mail gives the mailboxes on your own domain a clean, fast, Gmail-style interface with inbox tabs, conversations, undo send and your organization's own name, logo and colour. It talks plain IMAP and SMTP, so it works with the mail server or email provider you already have.

![Paperplane Mail inbox with a photo background](docs/screenshots/inbox-photo-background.png)

- **Bring your own mail server.** Dovecot, Postfix, Mailcow, Mailu, Mail-in-a-Box, Stalwart, or a hosted provider with IMAP access.
- **No database, nothing to migrate.** Mail stays on your mail server. Paperplane stores no messages and no passwords on disk.
- **Runs anywhere Node.js runs.** A small VPS, Docker, or the Node.js app feature of cPanel shared hosting.
- **Your brand.** Set a name, logo and accent colour in one file. No code changes. Optional animated sign-in logo that turns your mark into the mail icon.
- **Installs like an app.** Add it to a phone's home screen or a computer's desktop: own icon, own window, no app store.

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Quick start](#quick-start)
- [Use your own email domains and organization](#use-your-own-email-domains-and-organization)
- [Putting it online](#putting-it-online)
- [Security](#security)
- [How it compares to Roundcube, SnappyMail and others](#how-it-compares-to-roundcube-snappymail-and-others)
- [FAQ](#faq)

## Screenshots

| Inbox | Reading |
|---|---|
| ![Inbox with Primary, Promotions, Social and Updates tabs](docs/screenshots/inbox.png) | ![Reading an email](docs/screenshots/reading.png) |

| Compose | Sign in | Phone |
|---|---|---|
| ![Compose window with rich text](docs/screenshots/compose.png) | ![Two-step sign-in page](docs/screenshots/sign-in.png) | ![Phone layout](docs/screenshots/phone.png) |

The people and messages in the screenshots are fictional.

## Features

**Reading and organizing**

- Inbox tabs: Primary, Promotions, Social and Updates, sorted automatically, with a per-sender override
- Designed HTML signatures (tables, logo, social icons) with live preview, or a simple text signature
- Gmail-style conversations: a message and its replies show as one row with the people and a count, and open as one stacked thread that includes your own replies from Sent
- Archive, delete, move or mark a whole conversation at once
- Folders with unread counts; create, rename and delete your own
- Star, archive, mark as spam, move, mark read or unread, bulk select
- Search with operators (`from:` `to:` `subject:` `has:attachment` `is:unread` `is:starred` `before:` `after:`), in one folder or across all folders
- Attachment preview for images and PDFs
- Desktop notifications for new mail

**Writing**

- Rich text: bold, italic, underline, strikethrough, lists and links
- Drafts saved automatically; reopen and continue later
- Undo send
- Signature per person
- Address suggestions from people you have written to
- Drag and drop attachments, paste images inline
- Reply, reply all and forward (forwarding keeps the original attachments)

**Install it as an app**

- Android, Windows, macOS and Linux (Chrome or Edge): open the account menu and choose **Install app**
- iPhone and iPad (Safari): tap Share, then **Add to Home Screen**
- Opens in its own window with your organization's icon and name
- Starts instantly, even on a slow connection. Only the app's own files are kept on the device; mail is never stored there

**Look and feel**

- Your organization's name, logo and accent colour
- Colour and photo backgrounds with a frosted-glass mailbox, chosen per person
- Phone and tablet layout
- Keyboard shortcuts: `c` compose, `/` search, `u` or `Esc` back to the list, `Ctrl+Enter` send

**Speed**

- Messages near the top of the list are loaded before you click them
- Lists you have seen appear instantly and refresh in the background
- Delete, archive and move update the screen at once

## Quick start

You need [Node.js](https://nodejs.org) 20 or newer and a mailbox with IMAP and SMTP access.

```bash
git clone https://github.com/DH-HQ/paperplane-mail.git
cd paperplane-mail
npm install
cp .env.example .env
```

Open `.env` and set your mail server:

```ini
IMAP_HOST=imap.example.com
IMAP_PORT=993
SMTP_HOST=smtp.example.com
SMTP_PORT=465
```

Start it:

```bash
npm start
```

Open <http://localhost:4780> and sign in with an email address and password from that mail server. On Windows you can double-click `Start Mail.bat` instead: it installs, opens `.env` in Notepad the first time so you can enter your mail server, then opens the browser.

### With Docker

```bash
cp .env.example .env    # then edit it
docker compose up -d
```

The app listens on `127.0.0.1:4780`. Put a reverse proxy with HTTPS in front of it; see [docs/DEPLOY.md](docs/DEPLOY.md).

## Use your own email domains and organization

Everything is set in `.env`. The full list is in [docs/CONFIGURATION.md](docs/CONFIGURATION.md). For the people using the mailbox there is a short [user guide](docs/USER-GUIDE.md).

**Limit sign-in to your domains**

```ini
ALLOWED_DOMAINS=yourcompany.com,yourcompany.co.uk
```

**Your name, logo and colour**

```ini
APP_NAME=Acme Mail
APP_SHORT_NAME=Acme Mail
APP_ICON_FILE=branding/icon.png
LOGO_FILE=branding/logo.png
FAVICON_FILE=branding/favicon.png
ACCENT_COLOR=0f766e
LOGIN_HINT=Use your Acme email address and its usual password.
```

**Domains at different mail providers**

Copy `servers.example.json` to `servers.json` and give each domain its own IMAP and SMTP server. People sign in on the same page; Paperplane picks the server from the part after the `@`.

```json
{
  "yourcompany.com":   { "imapHost": "imap.provider-a.com", "smtpHost": "smtp.provider-a.com" },
  "yourcompany.co.uk": { "imapHost": "mail.yourserver.net", "imapPort": 143, "smtpHost": "mail.yourserver.net", "smtpPort": 587 }
}
```

## Putting it online

Set the address people will use, then run the app behind HTTPS:

```ini
PUBLIC_HOST=mail.yourcompany.com
```

[docs/DEPLOY.md](docs/DEPLOY.md) has step-by-step guides for:

- a VPS with Caddy or nginx and systemd
- Docker
- cPanel shared hosting with "Setup Node.js App"
- running behind Cloudflare

## Security

Paperplane Mail was built for a company's real mailboxes, so the defaults are strict.

- **No passwords on disk.** Each person signs in with their own email address and password, which the mail server checks. The session lives in an AES-256-GCM sealed, `HttpOnly`, `Secure`, `SameSite=Strict` cookie.
- **No mail on disk.** Messages are fetched from the mail server when asked for. Recently opened messages are held in memory for a few minutes and then dropped.
- **HTML email is contained.** Messages render in a sandboxed frame with scripts disabled and a strict Content Security Policy. Remote images stay blocked until the reader allows them.
- **Phishing hints.** Warnings for look-alike sender names and for links whose text shows one address but leads to another.
- **Sign-in throttling.** Repeated wrong passwords lock the address and the IP address out for 15 minutes.
- **Session control.** Idle sessions end after 30 minutes unless "Stay signed in" is ticked. Recent sign-ins are listed in the account menu, with "Sign out everywhere".
- **Encrypted mail connections.** TLS on ports 993 and 465; STARTTLS is required on 143 and 587.

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## How it compares to Roundcube, SnappyMail and others

Roundcube, SnappyMail and RainLoop are mature PHP webmail clients with many years of use behind them. Paperplane Mail is younger and deliberately smaller. This table is meant to help you choose, including when the answer is not Paperplane.

| | Paperplane Mail | Roundcube | SnappyMail |
|---|---|---|---|
| Runs on | Node.js | PHP | PHP |
| Database needed | No | Yes | No |
| Inbox tabs (Primary, Promotions, Social, Updates) | Yes | No | No |
| Undo send | Yes | No | No |
| Organization branding from a config file | Yes | Via skins | Via themes |
| Plugins and extensions | No | Yes, many | Yes |
| Address book (CardDAV) | Suggestions only | Yes | Yes |
| Server-side filters (Sieve) | No | Via plugin | Yes |
| PGP encryption | No | Yes | Yes |
| Translations | English only | 80+ languages | Many |

Choose Paperplane Mail if you want a modern inbox for a team with almost no setup. Choose Roundcube or SnappyMail if you need plugins, Sieve filters, PGP or another language today.

## FAQ

**Is Paperplane Mail a Roundcube alternative?**
Yes. It is a webmail client for your own IMAP server, like Roundcube, with a different focus: a modern interface and very little to set up, rather than plugins.

**Can I get a Gmail-like interface for email on my own domain?**
That is what it is for. You keep your mail server or provider and get tabs, conversations, undo send and a familiar layout on top. Paperplane Mail is an independent project and is not affiliated with Google or Gmail.

**Which mail servers and providers does it work with?**
Any server that offers standard IMAP and SMTP with password sign-in, including self-hosted Dovecot and Postfix setups and bundles such as Mailcow, Mailu and Mail-in-a-Box. It was built and is used daily against Purelymail. Providers that only allow OAuth sign-in for IMAP are not supported.

**Does it store my email or passwords?**
No. There is no database. See [Security](#security).

**Can it run on shared hosting?**
Yes, if the host offers Node.js apps (for example cPanel's "Setup Node.js App"). See [docs/DEPLOY.md](docs/DEPLOY.md).

**Can several people use it at once?**
Yes. Everyone signs in with their own mailbox. Use `ALLOWED_DOMAINS` to keep it to your organization.

**Is there a hosted version?**
No. Paperplane Mail is self-hosted only.

## Contributing

Bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Built and maintained by [Developers Hub](https://developers-hub.com).

The background photos in `public/walls` come from [Unsplash](https://unsplash.com/license): Forest coast, Misty valley and Rocky shore by Paul Jarvis; Green woods by Jerry Adney; Snowy peaks by Go Wild; Desert hills by Jeffrey Kam; Sunset field by Kenneth Thewissen; Mountain lake by Matteo Minelli.

## Licence

[GNU Affero General Public License v3.0 or later](LICENSE). You may use, change and share Paperplane Mail freely. If you run a modified version for other people over a network, you must make your changes available to them under the same licence.
