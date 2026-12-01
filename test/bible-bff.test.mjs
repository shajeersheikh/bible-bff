import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../bible-bff-v5.html", import.meta.url), "utf8");
const helperMatch = html.match(/async function callAI\(system,userMsg,history\)\{[\s\S]*?\n\}/);
assert.ok(helperMatch, "shared callAI helper should exist");

function makeClient({ key = "test-key", response, fetchImpl } = {}) {
  const calls = [];
  const storage = {
    getItem(name) { return name === "bff_api_key" ? key : null; }
  };
  const fetch = fetchImpl || (async (url, options) => {
    calls.push({ url, options });
    return response || {
      ok: true,
      status: 200,
      json: async () => ({ content: [{ type: "text", text: "A helpful answer." }] })
    };
  });
  const callAI = vm.runInNewContext("(" + helperMatch[0] + ")", { sessionStorage: storage, fetch });
  return { callAI, calls };
}

test("all inline JavaScript blocks parse", () => {
  const blocks = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
    .map(match => match[1]).filter(source => source.trim());
  assert.ok(blocks.length >= 2, "expected inline script blocks");
  for (const [index, source] of blocks.entries()) {
    assert.doesNotThrow(() => new vm.Script(source), "inline script " + (index + 1) + " should parse");
  }
});

test("HTML document closes body and html after the scripts", () => {
  assert.match(html, /<\/body>\s*<\/html>\s*$/i);
  assert.equal((html.match(/<\/body>/gi) || []).length, 1);
  assert.equal((html.match(/<\/html>/gi) || []).length, 1);
});

test("AI requests fail clearly when no session key is configured", async () => {
  const { callAI } = makeClient({ key: "" });
  await assert.rejects(callAI("system", "hello"), /Add your Anthropic API key/);
});

test("AI helper sends the key, browser-access opt-in and conversation history", async () => {
  const history = [{ role: "user", content: "Hi" }, { role: "assistant", content: "Hello" }, { role: "user", content: "Next question" }];
  const { callAI, calls } = makeClient();
  const answer = await callAI("system prompt", "Next question", history);
  assert.equal(answer, "A helpful answer.");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.anthropic.com/v1/messages");
  assert.equal(calls[0].options.headers["x-api-key"], "test-key");
  assert.equal(calls[0].options.headers["anthropic-version"], "2023-06-01");
  assert.equal(calls[0].options.headers["anthropic-dangerous-direct-browser-access"], "true");
  assert.deepEqual(JSON.parse(calls[0].options.body).messages, history);
});

test("AI helper reports provider HTTP errors", async () => {
  const response = { ok: false, status: 401, json: async () => ({ error: { message: "Invalid API key" } }) };
  const { callAI } = makeClient({ response });
  await assert.rejects(callAI("system", "hello"), /Invalid API key/);
});

test("chat uses the shared authenticated helper and preserves recent context", () => {
  const start = html.indexOf("async function sendChat()");
  const end = html.indexOf("\nfunction addMsg", start);
  assert.ok(start >= 0 && end > start, "sendChat function should exist");
  const chatSource = html.slice(start, end);
  assert.ok(chatSource.includes("callAI(CHAT_SYS,text,chatHist)"));
  assert.ok(!chatSource.includes("api.anthropic.com"));
  assert.ok(chatSource.includes("chatHist=chatHist.slice(-20)"));
});

test("API key is session-scoped rather than persisted in localStorage", () => {
  assert.ok(html.includes("sessionStorage.setItem('bff_api_key'"));
  assert.ok(html.includes("sessionStorage.removeItem('bff_api_key'"));
  assert.ok(!/localStorage\.(?:getItem|setItem|removeItem)\(['"]bff_api_key/.test(html));
});

// ---- regression tests for the inline-handler quoting bug and storage hardening ----
const escJSSource = html.match(/function escJS\(s\)\{[^\n]*\}/)[0];
const escJS = vm.runInNewContext("(" + escJSSource + ")");

test("escJS output survives inside '...' and `...` literals and a double-quoted attribute", () => {
  const nasty = [
    "God's love", 'He said "hi"', "back`tick ${alert(1)}", "line1\nline2", "a\\b", "<img src=x onerror=alert(1)>",
    "&amp; &#39; \" onmouseover=\"alert(1)", "  separator"
  ];
  for (const value of nasty) {
    const escaped = escJS(value);
    assert.doesNotMatch(escaped, /["'<>&]/, "no raw HTML-significant characters may remain");
    const expected = value.replace(/\r/g, "");
    assert.equal(vm.runInNewContext("'" + escaped + "'"), expected);
    assert.equal(vm.runInNewContext("`" + escaped + "`"), expected);
  }
});

test("escJS leaves ordinary verse text readable", () => {
  assert.equal(escJS("For God so loved the world"), "For God so loved the world");
});

test("dates use the local time zone, not UTC", () => {
  assert.match(html, /function dayStr\(d\)\{return d\.toLocaleDateString\('en-CA'\);\}/);
  assert.doesNotMatch(html, /toISOString\(\)\.split\('T'\)/);
});

test("stored JSON is parsed defensively", () => {
  // the only direct parse left is the try/catch inside getL
  assert.equal((html.match(/JSON\.parse\(localStorage\.getItem/g) || []).length, 1);
  const getArrSource = html.match(/function getArr\(k,fallback,len\)\{[^\n]*\}/)[0];
  const make = stored => vm.runInNewContext(`(${getArrSource})`, { getL: () => stored });
  assert.deepEqual(make({ not: "an array" })("k", []), []);
  assert.deepEqual(make(null)("k", [1]), [1]);
  assert.deepEqual(make([true, false])("k", [0], 7), [0]);
  assert.deepEqual(make([1, 2, 3])("k", []), [1, 2, 3]);
});

test("chat history is trimmed so it never starts with an assistant turn", () => {
  assert.match(html, /while\(chatHist\.length&&chatHist\[0\]\.role==='assistant'\)chatHist\.shift\(\);/);
});
