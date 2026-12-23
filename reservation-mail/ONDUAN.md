# 公司版部署

使用 Node.js 24。將 `VITE_RESERVATION_ENDPOINT=/api/reservations npm run build:pages -- --base=/` 產出的 `dist/client/` 部署到公司 HTTPS 網站。若網站掛在子路徑，調整 Vite 的 `--base`，並在同一網域的根路徑提供 `/api/reservations`。

在同一台主機以 `npm run start:company` 啟動 API。反向代理將 `POST /api/reservations` 轉給 `127.0.0.1:8787`，保留路徑，等待回應至少 40 秒。`PORT` 可覆蓋預設連接埠。使用單一程序，短期去重紀錄存在記憶體，重啟後會清除。

由公司機密設定注入 `MAIL_TOKEN` 與壹端提供的 `MAIL_SECRET_KEY`。公司版預設收件信箱為 `Pjlee@pycg.com.tw`，可透過伺服器環境變數 `MAIL_TO` 覆蓋，變更後重新啟動服務即可。寄件人由壹端設定，並由壹端登記伺服器的對外 IP。公司 API 逾時或回應不明時，前端提示先確認，服務不會自動重寄。

先從部署環境以 `MAIL_TO` 指定測試收件信箱，用假資料驗證完整收信。驗收後移除測試用覆蓋設定或將其設為建商信箱，重新啟動服務並切換正式網址。
