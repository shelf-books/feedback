# Changelog

What changed for senders of feedback and people who host the Worker. It has no version
numbers: `main` is what you deploy, so changes are listed by day.

## 2026-12-26

- Security: a mail full of blank lines no longer keeps the Worker busy for minutes.
- Security: random mails are tested and CodeQL and Semgrep check every change, and there
  is a [security policy](SECURITY.md).

## 2026-12-23

- Reports reach GitHub again when the domain uses Authenticated Origin Pulls.
- `npx wrangler tail` shows why GitHub took no issue.

## 2026-12-19

- First version: mails from the app become GitHub issues, the sender gets the link, and
  mails GitHub does not take are forwarded to a person.
