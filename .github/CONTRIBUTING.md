# Contributing

Bug reports, ideas and code are all welcome.

| You want to | Go to |
|---|---|
| Report a bug or share an idea | [Issues](https://github.com/shelf-books/feedback/issues) |
| Report a security problem | [SECURITY.md](SECURITY.md) |
| Report a bug of the app | [Shelf for Android](https://github.com/shelf-books/android/issues/new/choose) |
| Change the code | [Setup](#setup), then [Workflow](#workflow) |

New here? A small first change is a test for a mail that is read wrongly, such as one with
the signature of another mail app, or an issue marked [good first
issue](https://github.com/shelf-books/feedback/labels/good%20first%20issue).

## Who decides

[tn3w](https://github.com/tn3w) maintains the Worker alone: reviews and merges changes,
runs it for Shelf and answers security reports. Decisions are made in the open, in issues
and pull requests, and anyone can argue for a different one there. Contributors write code
and report bugs; that needs no special access. Everyone follows the [Code of
Conduct](CODE_OF_CONDUCT.md).

## Setup

You need Node.js 24.

```sh
npm ci
npm test
```

The tests send mails to the Worker without a Cloudflare account and without internet.
`src/index.js` is the Worker, and `test/cloudflare.js` stands in for the parts of
Cloudflare that Node.js lacks.

## Workflow

1. For a large feature, open an issue first so we can agree on it.
2. Fork and branch off `main`. One topic per pull request.
3. Make the change. Every bug fix and every major new feature needs automated tests.
4. Run the checks. Warnings fail them:

   ```sh
   npm run check
   npm test
   npx wrangler deploy --dry-run
   ```

5. Update the README if behaviour changed, and [CHANGELOG.md](CHANGELOG.md) if senders or
   people who host the Worker notice it.
6. Open the pull request. Say what changed and how you tested it.

### Review

Pull requests from contributors are read line by line before they are merged. A change is
accepted when:

- it fits the project, covers one topic and is no larger than needed
- it trusts nothing in a mail, and no issue shows the address of a sender
- new dependencies and workflow changes have a reason
- its tests fail without the change and pass with it
- all checks on GitHub pass

## Style

- `npm run format` formats the code and Biome checks it.
- Follow the surrounding code. Less code beats more code.
- Self-documenting names, early returns, shallow nesting, at most 90 characters per line.
- No comments that repeat the code.
- Every source file starts with the copyright and license lines the others have.

## License

The code is under the [MIT license](../LICENSE), and so is what you contribute.
