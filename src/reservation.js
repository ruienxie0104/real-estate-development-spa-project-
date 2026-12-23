export const reservationEndpoint = import.meta.env.VITE_RESERVATION_ENDPOINT?.trim() ?? "";

export async function sendReservation(fields, requestId) {
  const url = new URL(reservationEndpoint, window.location.origin);
  const isCompanyApi = url.origin === window.location.origin && url.pathname === "/api/reservations";
  const isAppsScript = url.origin === "https://script.google.com" &&
    /^\/macros\/s\/[\w-]+\/exec$/.test(url.pathname);
  const isLocalPreview = import.meta.env.DEV && url.hostname === "127.0.0.1";
  if (!isCompanyApi && !isAppsScript && !isLocalPreview) throw new Error("Unrecognized reservation endpoint");

  const body = new URLSearchParams(fields);
  body.set("requestId", requestId);
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), isCompanyApi ? 35000 : 20000);
  try {
    const response = await fetch(url, {
      method: "POST",
      credentials: "omit",
      body,
      signal: abort.signal,
    });
    if (!response.ok) throw new Error("Reservation request failed");

    const result = await response.json();
    if (typeof result?.ok !== "boolean") throw new Error("Invalid reservation response");
    return result;
  } finally {
    clearTimeout(timeout);
  }
}
