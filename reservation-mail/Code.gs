const RECIPIENT_PROPERTY = 'RESERVATION_RECIPIENT';

function doGet() {
  return jsonResponse_({ service: 'dunan-reservation', ready: Boolean(recipient_()) });
}

function doPost(event) {
  const post = event && event.postData;
  if (!post || post.length > 16000 ||
      !/^application\/x-www-form-urlencoded(?:;|$)/i.test(post.type)) {
    return jsonResponse_({ ok: false, code: 'invalid' });
  }

  const fields = event.parameter || {};
  const name = (fields.name || '').trim();
  const phone = (fields.phone || '').replace(/[ -]/g, '').replace(/^\+886/, '0');
  const message = (fields.message || '').trim();
  const requestId = fields.requestId || '';

  if (fields.company_website || fields.consent !== 'on' ||
      !name || name.length > 80 || /[\x00-\x1f\x7f]/.test(name) ||
      !/^09[0-9]{8}$/.test(phone) || message.length > 1000 ||
      !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(requestId)) {
    return jsonResponse_({ ok: false, code: 'invalid' });
  }

  const recipient = recipient_();
  if (!recipient) return jsonResponse_({ ok: false, code: 'unavailable' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return jsonResponse_({ ok: false, code: 'busy' });

  try {
    const cache = CacheService.getScriptCache();
    const receiptKey = 'sent:' + requestId;
    if (cache.get(receiptKey)) return jsonResponse_({ ok: true });

    const minuteKey = 'submissions:' + Math.floor(Date.now() / 60000);
    const submissions = Number(cache.get(minuteKey) || 0);
    if (submissions >= 6 || MailApp.getRemainingDailyQuota() < 1) {
      return jsonResponse_({ ok: false, code: 'busy' });
    }

    MailApp.sendEmail({
      to: recipient,
      subject: '【璞永敦安】新的賞屋預約',
      name: '璞永敦安｜網站預約',
      body: [
        '網站收到一筆賞屋預約。',
        '',
        '姓名：' + name,
        '手機號碼：' + phone,
        '留言：' + (message || '（未填寫）'),
        '送出時間：' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy/MM/dd HH:mm:ss') + '（台灣時間）',
        '',
        '請使用上方手機號碼與預約者聯絡。',
      ].join('\n'),
    });

    cache.put(receiptKey, '1', 900);
    cache.put(minuteKey, String(submissions + 1), 120);
    return jsonResponse_({ ok: true });
  } catch (error) {
    console.error('Reservation mail failed');
    return jsonResponse_({ ok: false, code: 'unavailable' });
  } finally {
    lock.releaseLock();
  }
}

function recipient_() {
  const address = (PropertiesService.getScriptProperties().getProperty(RECIPIENT_PROPERTY) || '').trim();
  return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(address) ? address : '';
}

function jsonResponse_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
