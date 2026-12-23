import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { createMailer } from "./company-mail.mjs";

export function createReservationServer(sendMail) {
  const receipts = new Map();
  let attempts = [];
  return createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    const reply = (code) => res.end(JSON.stringify(code === "sent" ? { ok: true } : { ok: false, code }));

    if (req.url !== "/api/reservations" || req.method !== "POST") {
      res.statusCode = req.url === "/api/reservations" ? 405 : 404;
      return reply("invalid");
    }

    let body = "";
    let size = 0;
    try {
      if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers["content-type"] ?? "")) {
        return reply("invalid");
      }
      req.setEncoding("utf8");
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        size += Buffer.byteLength(chunk);
        if (size > 16000) return reply("invalid");
        body += chunk;
      }
    } catch {
      return reply("invalid");
    }

    const fields = new URLSearchParams(body);
    const name = fields.get("name")?.trim();
    const phone = (fields.get("phone") ?? "").replace(/[ -]/g, "").replace(/^\+886/, "0");
    const message = fields.get("message")?.trim() ?? "";
    const id = fields.get("requestId");
    if (!name || name.length > 80 || /[\x00-\x1f\x7f]/.test(name) ||
        !/^09[0-9]{8}$/.test(phone) || message.length > 1000 ||
        fields.get("consent") !== "on" || fields.get("company_website") ||
        !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id ?? "")) {
      return reply("invalid");
    }

    const now = Date.now();
    attempts = attempts.filter((started) => now - started < 60000);
    for (const [key, receipt] of receipts) {
      if (receipt.status !== "pending" && now - receipt.started >= 900000) receipts.delete(key);
    }
    const previous = receipts.get(id);
    if (previous && previous.status !== "unavailable") {
      return reply(previous.status === "pending" ? "busy" : previous.status);
    }
    if (attempts.length >= 6 || [...receipts.values()].some((entry) => entry.status === "pending")) {
      return reply("busy");
    }

    const receipt = { started: now, status: "pending" };
    attempts.push(now);
    receipts.set(id, receipt);
    try {
      receipt.status = await sendMail({ name, phone, message });
    } catch {
      receipt.status = "unknown";
    }
    return reply(receipt.status);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mailer = createMailer({
    token: process.env.MAIL_TOKEN,
    secret: process.env.MAIL_SECRET_KEY,
    recipient: process.env.MAIL_TO ?? "Pjlee@pycg.com.tw",
  });
  const port = Number(process.env.PORT ?? 8787);
  createReservationServer(mailer).listen(port, "127.0.0.1", () => {
    console.log("Reservation API listening on port", port);
  });
}
