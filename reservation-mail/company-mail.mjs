import { createCipheriv, randomBytes } from "node:crypto";

const endpoint = "https://service.1duan.net/mail/mail-api-send.php";
const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

export function encryptPayload(text, secret, iv = randomBytes(16)) {
  const key = Buffer.alloc(32);
  Buffer.from(secret, "utf8").copy(key, 0, 0, 32);
  const cipher = createCipheriv("aes-256-cbc", key, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([iv, Buffer.from(encrypted.toString("base64"), "ascii")]).toString("base64");
}

export function createMailer({ token, secret, recipient }, send = fetch) {
  if (!token || !secret || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(recipient ?? "")) {
    throw new Error("Set MAIL_TOKEN, MAIL_SECRET_KEY and MAIL_TO before starting");
  }
  const time = new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", dateStyle: "short", timeStyle: "medium" });
  return async ({ name, phone, message }) => {
    const mail = {
      address: recipient,
      subject: "【璞永敦安】新的賞屋預約",
      body: [
        "網站收到一筆賞屋預約。", "",
        "姓名：" + escapeHtml(name),
        "手機號碼：" + phone,
        "留言：" + escapeHtml(message || "（未填寫）").replace(/\r\n|\r|\n/g, "<br>"),
        "送出時間：" + time.format(new Date()) + "（台灣時間）", "",
        "請使用上方手機號碼與預約者聯絡。", "",
        "[本電子郵件由系統自動發送，請勿直接回覆]",
      ].join("<br>"),
    };
    try {
      const response = await send(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: encryptPayload(JSON.stringify({ token, mail }), secret),
        signal: AbortSignal.timeout(30000),
        redirect: "error",
      });
      if (!response.ok) return "unknown";
      const result = await response.json();
      if (result?.success === true && result.code === "OK") return "sent";
      if (result?.success === false && typeof result.code === "string") {
        return result.code === "INTERNAL_ERROR" ? "unknown" : "unavailable";
      }
      return "unknown";
    } catch {
      return "unknown";
    }
  };
}
