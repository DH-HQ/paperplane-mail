# Using Paperplane Mail

A short guide for the people who read and write mail in it. For installing and
configuring the server, see [DEPLOY.md](DEPLOY.md) and [CONFIGURATION.md](CONFIGURATION.md).

## Signing in

Enter your email address, then its usual password. Tick **Keep me signed in** on
your own device to stay signed in for 14 days; otherwise you are signed out
after 30 minutes without activity. **Sign out everywhere** in the account menu
ends every session on every device.

## Conversations

Replies are kept together, the way Gmail does it.

- **In the list**, a message and its replies show as one row. The row names the
  people in the conversation ("Tomas, me") and how many messages it holds.
  Your own replies from Sent are counted too.
- **Opening the row** shows the whole conversation, oldest first. The newest
  message is open; earlier ones are folded to one line each. Click a line to
  unfold it. Messages you had not read yet unfold by themselves.
- **Archive, delete, move, mark unread and the checkbox** act on every message
  of the conversation that is in the folder you are looking at.
- A row is bold while any message in it is unread.

Good to know:

- Messages are matched by the reply information mail programs add
  (`References` and `In-Reply-To`), not by subject. A new message that only
  shares a subject stays separate.
- Grouping is done per page of the list. A very long conversation whose
  messages fall on different pages shows one row on each of those pages; the
  opened conversation is always complete.
- Drafts and search across all folders list messages one by one.

## Inbox tabs

The inbox is sorted into Primary, Promotions, Social and Updates. To move a
sender, open one of their messages and choose a tab under **Sender's tab**.

## Search

Type in the search box. Operators narrow it down: `from:`, `to:`, `subject:`,
`has:attachment`, `is:unread`, `is:starred`, `before:` and `after:`. Search
looks in the current folder first and offers to look in all folders.

## Writing mail

- **Undo send** appears for a few seconds after you press Send.
- Drafts are saved automatically while you type.
- Set your **signature** in the account menu (see below).
- Paste or drop images into the message, or attach files with the paperclip.

## Signature

Account menu, then **Signature**. It is added to every new message and reply,
and is saved in the browser you set it in, so set it once on each device.

- **Simple text**: type it. Ctrl+B, Ctrl+I and Ctrl+U format the text.
- **Designed (HTML)**: paste the HTML code of a designed signature (tables,
  colours, logo, social icons). A preview shows how it will look. Pictures
  must be hosted on the web at an `https://` address; scripts and style sheets
  are removed. In the message the signature is one block: you can delete it,
  but not edit it.

Recipients' mail programs decide the final look. Outlook on Windows ignores
rounded corners and shadows, and many programs hide web pictures until the
reader allows them.

## Install it as an app

- Android, Windows, macOS, Linux (Chrome or Edge): account menu, then **Install app**.
- iPhone and iPad (Safari): Share, then **Add to Home Screen**.

The app keeps only its own files on the device. Mail is never stored there, so
reading mail needs a connection.

## Staying safe

- Images from the internet are hidden until you choose **Show images**.
- A red banner warns when the sender's name and address do not match, when
  replies go to a different address, or when a link shows one address and
  leads to another.
