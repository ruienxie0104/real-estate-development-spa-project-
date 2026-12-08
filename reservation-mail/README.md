# 璞永敦安預約通知

GitHub Pages 提供既有預約表單。Google Apps Script 接收表單、驗證資料，再用寄信帳號的 MailApp 通知指定收件人。系統以電子郵件交付預約資料。

## 一次性啟用

1. 用要負責寄信的 Google 帳號建立 [Apps Script 專案](https://script.google.com/home/projects/create)，貼入同目錄的 `Code.gs`。
2. 在專案設定的「指令碼屬性」設定 `RESERVATION_RECIPIENT` 為指定收件信箱。
3. 部署為網頁應用程式，執行身分選「我」，存取權選「任何人」，並由寄信帳號完成 MailApp 授權。
4. 開啟部署回傳的 `/exec` 網址。準備就緒時會回傳 `{"service":"dunan-reservation","ready":true}`。
5. GitHub Pages 的部署流程已設定正式網址。換用新的 Apps Script 部署時，可用 GitHub 儲存庫的 Actions 變數 `RESERVATION_ENDPOINT` 覆蓋網址，再執行 `Deploy GitHub Pages`。在網站提交一筆清楚標示的測試預約，並在收件信箱核對內容。

日後更換收件人時，更新指令碼屬性的 `RESERVATION_RECIPIENT` 即可。需要修改程式時，從「管理部署」更新現有網頁應用程式版本，以沿用原本的 `/exec` 網址。

本機開發將 `VITE_RESERVATION_ENDPOINT` 填入 `.env.local`。執行 `npm run test:reservation` 可在本機模擬驗證、通知格式與重複提交。
