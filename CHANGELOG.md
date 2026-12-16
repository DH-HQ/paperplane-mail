# Changelog

## 1.4.0

- Optional sign-in animation: the logo is shown, its mark moves and turns into its place in the mail icon, the rest of the icon is drawn in, and the name appears (`LOGIN_INTRO_MARK_FILE`, `LOGIN_INTRO_MARK_BOX`, `LOGIN_INTRO_TURN`). It starts only once its pictures have loaded, and people who ask their device for reduced motion see the end state at once

## 1.3.0

- Designed signatures: paste the HTML of a signature (tables, colours, web pictures, links) and see a live preview. The design is kept through composing, drafts and sending
- The signature window now has two modes, Simple text and Designed (HTML)

## 1.2.0

- Conversations in the message list: a message and its replies show as one row, with the people in it and a message count that includes your replies from Sent
- The reader shows the whole conversation in order, older messages folded, unread ones open, with their attachments
- Archive, delete, move, mark unread and select act on the whole conversation
- New user guide: `docs/USER-GUIDE.md`

## 1.1.0

- Installable as an app on phones and computers (web app manifest, service worker, app icons)
- `APP_SHORT_NAME` and `APP_ICON_FILE` settings for the installed app
- `ACCENT_COLOR` now also accepts six hex digits without `#`
- Clearer message when the connection is lost

## 1.0.0

First public release.

- Webmail for any IMAP/SMTP mailbox: folders, inbox tabs, conversations, search operators
- Compose with rich text, drafts, undo send, signatures, attachments and inline images
- Configurable name, logo and accent colour; optional mail server per email domain
- Colour and photo backgrounds, phone layout
- No database; no mail or passwords stored on disk
