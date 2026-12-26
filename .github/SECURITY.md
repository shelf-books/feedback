# Security Policy

## Supported versions

The latest `main`.

## Reporting a vulnerability

Report privately through [GitHub Security
Advisories](https://github.com/shelf-books/feedback/security/advisories/new). Please do
not open a public issue.

Include the commit, steps to reproduce and the impact you see. Expect a first reply within
seven days and a fix or a plan before any public disclosure.

## Scope

Relevant reports: mails that put the address of a sender into an issue, get around the
daily limits, stop the Worker, write to another repository or add lines to the headers of
the reply.

## What you can expect

- An issue holds the text and the log of the mail, never the address of the sender.
- For the daily limit the Worker keeps a hash of the address for up to a day, and nothing
  else.
- If GitHub fails, the whole mail, with the address, goes to the person set as `FALLBACK`.

Issues are public. Do not write anything into a report that others should not read.

## How the Worker is protected

Everything in a mail is untrusted:

| From outside | What could go wrong | Protection |
|---|---|---|
| Size and form of a mail | A crafted mail keeps the Worker busy | At most 512 KB, and patterns whose time grows only with the length of the text. Random mails are tested on every change |
| Senders | Floods of issues | 3 reports per sender and 30 in total within a day |
| Text of a report | Mentions that notify strangers, scripts | Mentions are defused, lengths are limited, and GitHub removes scripts |
| Headers | Lines added to the reply | The parser joins broken lines before they reach the reply |
| Pull requests | Workflows that leak a token | Workflows can only read the repository and have no secrets. Actions are pinned to a commit |

The token for GitHub is a secret of Cloudflare and needs only write access to the issues
of one repository. The only dependency at runtime is `postal-mime`. CodeQL and Semgrep
check every change, and Dependabot reports vulnerable dependencies.

## Verify what you run

There are no releases: you deploy the source yourself. Commits on `main` are signed:
`git verify-commit HEAD`. `npm ci` installs only packages that match the checksums in
`package-lock.json`.

## Known limits

- The address of a mail can be forged. Its owner then gets up to 3 replies a day.
- 30 mails from different addresses use up the limit for everyone until the next day.
- The hash has no salt: who can read the storage of the Worker can check whether a known
  address sent a report that day.
