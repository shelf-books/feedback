# Shelf feedback

[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18792/badge)](https://www.bestpractices.dev/projects/18792)

A Cloudflare Email Worker that turns feedback mails from [Shelf for
Android](https://github.com/shelf-books/android) into GitHub issues, so nobody needs a
GitHub account to report a bug.

1. The app writes the mail: kind, version, description and, if wanted, a log.
2. The Worker opens an issue labelled `bug` or `enhancement` and `from-app`.
3. The sender gets a reply with the link.

Other mails are rejected, as are more than 3 reports per sender or 30 in total within a
day. If GitHub fails, the mail is forwarded to a person instead and `npx wrangler tail`
shows why.

GitHub is called from a Durable Object: requests made directly by an Email Worker use the
TLS settings of its zone, and with Authenticated Origin Pulls on they fail with error 525.

**Privacy:** the issue holds the text and the log, never the address of the sender. For
the daily limit the Worker keeps a hash of the address for up to a day.

## Deploy

You need a domain with Cloudflare Email Routing and Node.js. Set the repository in
`src/index.js`, then:

```sh
npm ci
npx wrangler deploy
npx wrangler secret put GITHUB_TOKEN
npx wrangler secret put FALLBACK
```

| Secret | Value |
|---|---|
| `GITHUB_TOKEN` | Fine-grained token with write access to the issues of that repository only |
| `FALLBACK` | Address for mails GitHub did not take, verified in Email Routing |

Last, route an address to the Worker under **Email Routing › Routing rules**.

## Development

```sh
npm run check
npm test
npx wrangler deploy --dry-run
```

## Contributing

[Issues](https://github.com/shelf-books/feedback/issues) and pull requests are welcome:
see [CONTRIBUTING.md](.github/CONTRIBUTING.md). Report security problems
[privately](.github/SECURITY.md). What changed is in the
[changelog](.github/CHANGELOG.md).

The code is mirrored daily on [Codeberg](https://codeberg.org/shelf-books/feedback).

## License

[MIT](LICENSE)
