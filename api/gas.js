const { randomUUID } = require("crypto");

async function handler(req, res) {
  const requestStarted = Date.now();
  const diagnosticId = "VERCEL-" + randomUUID().slice(0, 8);
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Diagnostic-Id", diagnosticId);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, message: "Metode tidak diizinkan." });
  }

  const gasUrl = process.env.GAS_WEB_APP_URL;
  const proxySecret = process.env.GAS_PROXY_SECRET;
  if (!gasUrl || !proxySecret) {
    console.error("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "configuration.missing" }));
    return res.status(500).json({ ok: false, message: "Konfigurasi server belum lengkap." });
  }

  const allowed = new Set([
    "getPublicActiveAgendas", "submitRegistration", "lookupTicket", "loginStaff",
    "logoutStaff", "getAllAgendasForStaff", "processCheckin", "getAgendaParticipants",
    "getRecapData", "getAllStaffUsers", "saveStaffUser", "saveOwnProfile",
    "getStaffAppSettings", "saveAgendaConfig", "saveAppSettings",
    "getArchivedAgendasForStaff", "setAgendaArchiveStatus", "getAgendaArchiveLog"
  ]);

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const action = String(body.action || "");
    const args = Array.isArray(body.args) ? body.args : [];
    if (!allowed.has(action)) {
      return res.status(400).json({ ok: false, message: "Aksi API tidak diizinkan." });
    }

    const upstreamStarted = Date.now();
    console.info("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "upstream.start", action }));
    const upstream = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, args, proxySecret, diagnosticId })
    });
    const upstreamHeadersMs = Date.now() - upstreamStarted;
    const raw = await upstream.text();
    const readBodyMs = Date.now() - upstreamStarted;
    let data;
    try { data = JSON.parse(raw); }
    catch (_) { throw new Error("Backend GAS tidak mengembalikan JSON. Pastikan URL Web App dan deployment doPost benar."); }
    console.info("[LOGIN-DIAG]", JSON.stringify({
      id: diagnosticId, stage: "upstream.end", action,
      httpStatus: upstream.status, upstreamElapsedMs: readBodyMs,
      elapsedToHeadersMs: upstreamHeadersMs,
      totalElapsedMs: Date.now() - requestStarted,
      responseBytes: Buffer.byteLength(raw, "utf8")
    }));
    return res.status(upstream.ok ? 200 : 502).json(data);
  } catch (error) {
    console.error("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "request.error", elapsedMs: Date.now() - requestStarted, message: error.message || "unknown" }));
    return res.status(502).json({ ok: false, message: error.message || "Gagal menghubungi backend GAS UJI." });
  }
}

module.exports = handler;
