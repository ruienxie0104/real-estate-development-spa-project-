import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const code = readFileSync(new URL("../reservation-mail/Code.gs", import.meta.url), "utf8");
const valid = {
  name: "預約測試",
  phone: "+886 900-000-000",
  message: "測試留言",
  consent: "on",
  requestId: "12345678-abcd-4000-8000-123456789abc",
};

function script({ recipient = "test@example.invalid", quota = 50, sendError = false } = {}) {
  const emails = [];
  const cache = new Map();
  const context = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => recipient }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (key) => cache.get(key), put: (key, value) => cache.set(key, value) }) },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (value) => ({ setMimeType: () => JSON.parse(value) }),
    },
    MailApp: {
      getRemainingDailyQuota: () => quota,
      sendEmail(email) {
        if (sendError) throw new Error("Mock delivery failure");
        emails.push(email);
      },
    },
    Utilities: { formatDate: () => "2026/12/07 12:00:00" },
    console: { error() {} },
  });
  vm.runInContext(code, context);
  return {
    emails,
    get: () => context.doGet(),
    post: (parameter = valid, postData = { length: 200, type: "application/x-www-form-urlencoded;charset=UTF-8" }) =>
      context.doPost({ parameter, postData }),
  };
}

test("sends a reservation to the configured address and preserves the submitted information", () => {
  const app = script();
  assert.deepEqual(app.get(), { service: "dunan-reservation", ready: true });
  assert.deepEqual(app.post({ ...valid, to: "other@example.invalid" }), { ok: true });
  assert.equal(app.emails.length, 1);
  assert.equal(app.emails[0].to, "test@example.invalid");
  assert.match(app.emails[0].body, /姓名：預約測試\n手機號碼：0900000000\n留言：測試留言/);
});

test("retries the same request without sending a duplicate email", () => {
  const app = script();
  assert.deepEqual(app.post(), { ok: true });
  assert.deepEqual(app.post(), { ok: true });
  assert.equal(app.emails.length, 1);
});

test("rejects malformed submissions without sending email", () => {
  const app = script();
  for (const invalid of [
    { consent: "" }, { phone: "123" }, { name: " \n " },
    { message: "x".repeat(1001) }, { company_website: "spam" }, { requestId: "" },
  ]) {
    assert.deepEqual(app.post({ ...valid, ...invalid }), { ok: false, code: "invalid" });
  }
  assert.deepEqual(app.post(valid, { length: 3, type: "application/json" }), { ok: false, code: "invalid" });
  assert.equal(app.emails.length, 0);
});

test("caps submission volume and reports configuration or mail failures", () => {
  const app = script();
  for (let i = 0; i < 6; i++) {
    assert.deepEqual(app.post({ ...valid, requestId: valid.requestId.slice(0, -1) + i }), { ok: true });
  }
  assert.deepEqual(app.post({ ...valid, requestId: valid.requestId.slice(0, -1) + 6 }), { ok: false, code: "busy" });
  assert.equal(app.emails.length, 6);
  assert.deepEqual(script({ quota: 0 }).post(), { ok: false, code: "busy" });
  assert.deepEqual(script({ recipient: "" }).post(), { ok: false, code: "unavailable" });
  assert.deepEqual(script({ sendError: true }).post(), { ok: false, code: "unavailable" });
});
