# Configuration

All settings live in `.env` (copy `.env.example`). Restart the app after changing them.

## Mail server

| Setting | Default | Meaning |
|---|---|---|
| `IMAP_HOST` | none | IMAP server everybody signs in to |
| `IMAP_PORT` | `993` | `993` is encrypted from the start; on `143` STARTTLS is required |
| `SMTP_HOST` | none | SMTP server used for sending |
| `SMTP_PORT` | `465` | `465` is encrypted from the start; on `587` STARTTLS is required |
| `IMAP_SECURE`, `SMTP_SECURE` | by port | Force `true` or `false` for unusual ports |
| `IMAP_REQUIRE_TLS` | `true` | Set `false` only for a test server without TLS |

### A different server per domain

Create `servers.json` next to `server.js` (see `servers.example.json`). Each key is an email domain; each value takes `imapHost`, `imapPort`, `imapSecure`, `smtpHost`, `smtpPort`, `smtpSecure`. Addresses on other domains use the server from `.env`. If `.env` names no server, only the domains in `servers.json` can sign in.

## Who may sign in

| Setting | Default | Meaning |
|---|---|---|
| `ALLOWED_DOMAINS` | empty | Comma-separated domains. Empty means any address the mail server accepts |

## Branding

| Setting | Default | Meaning |
|---|---|---|
| `APP_NAME` | `Paperplane Mail` | Browser tab, sign-in page, notifications |
| `LOGO_FILE` | built-in logo | Path to your logo (png, svg, jpg, webp), relative to the app folder |
| `LOGO_TEXT` | see note | Text beside the logo. With your own logo the default is `Mail`; otherwise `APP_NAME`. Set it empty to show the logo alone |
| `FAVICON_FILE` | built-in icon | Browser tab icon |
| `ACCENT_COLOR` | `2457d6` | Buttons and highlights: six hex digits. Write it without `#`, or in quotes (`"#2457d6"`), because an unquoted `#` starts a comment in `.env`. Darker and lighter shades are derived from it |
| `APP_SHORT_NAME` | `Mail` | Name under the icon of the installed app (12 characters at most) |
| `APP_ICON_FILE` | built-in icon | Icon of the installed app: a square PNG, 512 px or larger |
| `LOGIN_INTRO_MARK_FILE` | none | Turns on the sign-in animation: the logo is shown, its mark moves and turns into its place in the tab icon (`FAVICON_FILE`), the rest of the icon is drawn in, and `LOGO_TEXT` appears. This file is the part of the icon that the mark becomes, alone on a transparent square the same size as the icon and exactly where it sits in the icon. Needs `LOGO_FILE` and `LOGIN_INTRO_MARK_BOX` |
| `LOGIN_INTRO_MARK_BOX` | none | Where the mark sits inside the logo before it moves: `left top width`, in percent of the logo's width (left, width) and height (top). Example: `0 0 22` |
| `LOGIN_INTRO_TURN` | `90` | Degrees the mark turns on its way into the icon. `0` if it keeps its orientation |
| `LOGIN_HINT` | generic line | Text under the email field on the sign-in page |

Keep your logo files in a `branding/` folder; it is ignored by git.

### Backgrounds

Each person picks a background from the account menu. To add a photo, put `name.jpg` (about 1920 px wide) and a thumbnail `name-t.jpg` in `public/walls`, then add the name to `WALLS`, `PHOTO_WALLS` and `DARK_WALLS` in `public/app.js` and copy the two CSS lines of an existing photo in `public/style.css`.

## Where it runs

| Setting | Default | Meaning |
|---|---|---|
| `PORT` | `4780` | Port to listen on |
| `BIND_HOST` | `127.0.0.1` | Interface to listen on. Use `0.0.0.0` in a container |
| `PUBLIC_HOST` | empty | Public address without `https://`. Turns on secure cookies, HSTS and host checking |
| `SESSION_SECRET` | generated | Secret that seals session cookies. If unset, one is created in `.session-secret` |

## Files the app writes

| File | Contents |
|---|---|
| `.session-secret` | The generated cookie secret |
| `.revoked-sessions.json` | Ids of signed-out sessions until they expire |
| `.user-state.json` | Per person: recent sign-ins (time, country, browser) and the "sign out everywhere" time. People are keyed by a hash, not their address |

No mail and no passwords are written to disk.

## Inbox tabs

Tabs are worked out by searching the mail server; nothing is stored. Social is mail from social networks, Promotions is mailing-list mail (it has an unsubscribe header), Updates is mail from no-reply and notification addresses, Primary is everything else. The sender lists are at the top of the "Inbox tabs" section in `server.js`. A person can pin any sender to a tab from an open message.
