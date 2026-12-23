import assert from "node:assert/strict";
import { randomUUID, createDecipheriv } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import { createMailer, encryptPayload } from "../reservation-mail/company-mail.mjs";
import { createReservationServer } from "../reservation-mail/company-server.mjs";

test("matches the provider encryption vector", () => {
  const json = '{"token":"abc123","mail":{"address":"a@example.com"}}';
  assert.equal(encryptPayload(json, "test-key-123", Buffer.from("000102030405060708090a0b0c0d0e0f", "hex")),
    "AAECAwQFBgcICQoLDA0OD1E3dXUrcGF6dEgrVitiRDJvRFlYMUpyajA3WGxRK05JVGtvUW9YR1ptY1dWZE8wSThvbEV0QjljbVNYcWhVMmpoV0RiUXZjUEJ2T1V3b1FJbjJxS0JBPT0=");
});

test("validates, sends escaped HTML to the configured address and deduplicates success or uncertainty", async (t) => {
  let count = 0;
  const mailer = createMailer({ token: "test-token", secret: "test-key", recipient: "test@example.invalid" },
    async (url, request) => {
      count++;
      assert.equal(new URL(url).hostname, "service.1duan.net");
      assert.equal(request.headers["Content-Type"], "text/plain");
      const decoded = Buffer.from(request.body, "base64");
      const key = Buffer.alloc(32);
      key.write("test-key");
      const decipher = createDecipheriv("aes-256-cbc", key, decoded.subarray(0, 16));
      const mail = JSON.parse(Buffer.concat([
        decipher.update(decoded.subarray(16).toString("ascii"), "base64"), decipher.final(),
      ]));
      assert.equal(mail.token, "test-token");
      assert.equal(mail.mail.address, "test@example.invalid");
      assert.match(mail.mail.body, /&lt;b&gt;測試/);
      assert.match(mail.mail.body, /請勿直接回覆/);
      if (count === 2) throw new Error("Simulated timeout");
      return Response.json({ success: true, code: "OK" });
    });
  const server = createReservationServer(mailer).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const id = randomUUID();
  const post = async (overrides = {}) => {
    const body = new URLSearchParams({
      name: "<b>測試", phone: "0900000000", consent: "on", requestId: id,
      address: "ignored@example.invalid", ...overrides,
    });
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/reservations`, { method: "POST", body });
    return response.json();
  };
  assert.deepEqual(await post({ consent: "off" }), { ok: false, code: "invalid" });
  assert.deepEqual(await post(), { ok: true });
  assert.deepEqual(await post(), { ok: true });
  const uncertain = randomUUID();
  assert.deepEqual(await post({ requestId: uncertain }), { ok: false, code: "unknown" });
  assert.deepEqual(await post({ requestId: uncertain }), { ok: false, code: "unknown" });
  assert.equal(count, 2);
});
