import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import worker, { GitHub, Limiter } from "../src/index.js";

const LINK = "https://github.com/shelf-books/android/issues/1";
const BUG = "Shelf 1.2.3 bug report: Reader closes";
const TEXT = "It closes, says @someone.\n\nSent from Shelf\n--- log ---\nline one";

let issues;
let github;
let env;

beforeEach(() => {
  issues = [];
  github = async () => Response.json({ html_url: LINK }, { status: 201 });
  globalThis.fetch = async (url, { headers, body }) => {
    assert.equal(url, "https://api.github.com/repos/shelf-books/android/issues");
    assert.equal(headers.Authorization, "Bearer secret");
    issues.push(JSON.parse(body));
    return github();
  };
  const limiter = new Limiter({ storage: storage() });
  env = {
    GITHUB_TOKEN: "secret",
    FALLBACK: "fallback@example.org",
    LIMITER: { getByName: () => limiter },
  };
  env.GITHUB = { getByName: () => new GitHub({}, env) };
});

function storage() {
  const values = new Map();
  let alarm = null;
  return {
    get: async (keys) => new Map(keys.map((key) => [key, values.get(key)])),
    put: async (entries) => {
      for (const [key, value] of Object.entries(entries)) values.set(key, value);
    },
    getAlarm: async () => alarm,
    setAlarm: async (time) => void (alarm = time),
    deleteAll: async () => values.clear(),
  };
}

async function send(subject, text, from = "reader@example.org") {
  const raw = [
    `From: ${from}`,
    `Subject: ${subject}`,
    "Message-ID: <1@example.org>",
    "Content-Type: text/plain; charset=utf-8",
    "",
    text,
  ].join("\r\n");
  const result = {};
  await worker.email(
    {
      from,
      to: "feedback@example.org",
      raw,
      rawSize: raw.length,
      setReject: (reason) => void (result.rejected = reason),
      forward: async (address) => void (result.forwarded = address),
      reply: async (message) => void (result.reply = message),
    },
    env,
  );
  return result;
}

test("a bug report becomes an issue and the sender gets its link", async () => {
  const { reply } = await send(BUG, TEXT);

  const [issue] = issues;
  assert.equal(issue.title, "Reader closes");
  assert.deepEqual(issue.labels, ["bug", "from-app"]);
  assert.match(issue.body, /^> Shelf 1\.2\.3 bug report\n\nIt closes/);
  assert.match(issue.body, /<summary>Log<\/summary>[^]*line one/);
  assert.equal(reply.to, "reader@example.org");
  assert.ok(reply.raw.includes(LINK));
});

test("the address of the sender stays out of the issue", async () => {
  await send(BUG, TEXT);

  assert.ok(!JSON.stringify(issues).includes("reader@example.org"));
});

test("a feature request without a title uses its first line", async () => {
  await send("Shelf 1.2.3 feature request", "Bigger text\nplease\nSent from Shelf");

  assert.equal(issues[0].title, "Bigger text");
  assert.deepEqual(issues[0].labels, ["enhancement", "from-app"]);
});

test("mentions notify nobody and mail signatures are removed", async () => {
  await send(BUG, `${TEXT}\nSent with Proton Mail secure email.`);

  assert.ok(!issues[0].body.includes("@someone"));
  assert.ok(!issues[0].body.includes("Proton"));
});

test("mails that are not from the app are rejected", async () => {
  assert.equal((await send("Hello", TEXT)).rejected, "Not a Shelf report");
  assert.equal((await send(BUG, "Hello")).rejected, "Not a Shelf report");
  assert.equal((await send(BUG, "x".repeat(600_000))).rejected, "Message too large");
  assert.equal(issues.length, 0);
});

test("a sender gets three reports a day, all senders thirty", async () => {
  for (let count = 0; count < 3; count++) await send(BUG, TEXT);
  assert.equal((await send(BUG, TEXT)).rejected, "Too many reports");

  for (let count = 0; count < 27; count++) {
    await send(BUG, TEXT, `reader${count}@example.org`);
  }
  assert.equal((await send(BUG, TEXT, "late@example.org")).rejected, "Too many reports");
  assert.equal(issues.length, 30);
});

test("the mail is forwarded when GitHub refuses or cannot be reached", async (context) => {
  const log = context.mock.method(console, "error", () => {});

  github = async () => new Response("Bad credentials", { status: 401 });
  assert.equal((await send(BUG, TEXT)).forwarded, "fallback@example.org");
  assert.deepEqual(log.mock.calls[0].arguments.slice(1), [401, "Bad credentials"]);

  github = async () => Promise.reject(new TypeError("fetch failed"));
  assert.equal((await send(BUG, TEXT)).forwarded, "fallback@example.org");
});
