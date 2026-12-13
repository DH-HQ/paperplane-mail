# Contributing

Thanks for helping. Paperplane Mail aims to stay small: one server file, one page script, no build step and no database. Changes that keep it that way are the easiest to accept.

## Running it locally

```bash
npm install
cp .env.example .env   # point it at a test mailbox
npm start
```

Use a test mailbox, not your real one, while working on anything that moves or deletes mail.

## Pull requests

- One change per pull request, with a short description of what and why.
- Say how you tested it, and against which mail server.
- No new dependencies without a good reason.
- Anything that shows email content must keep it inside the sandboxed frame and must not weaken the Content Security Policy.

## Bug reports

Please include your mail server or provider, how the app is hosted, the browser, and the steps that lead to the problem. Remove addresses and message content you do not want public.

## Licence

By contributing you agree that your work is published under the AGPL-3.0-or-later licence of this project.
