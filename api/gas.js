async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, message: "Metode tidak diizinkan." });
  }

  const gasUrl = process.env.GAS_WEB_APP_URL;
  const proxySecret = process.env.GAS_PROXY_SECRET;
  if (!gasUrl || !proxySecret) {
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

    const upstream = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, args, proxySecret })
    });
    const raw = await upstream.text();
    let data;
    try { data = JSON.parse(raw); }
    catch (_) { throw new Error("Backend GAS tidak mengembalikan JSON. Pastikan URL Web App dan deployment doPost benar."); }
    return res.status(upstream.ok ? 200 : 502).json(data);
  } catch (error) {
    return res.status(502).json({ ok: false, message: "Gagal menghubungi backend GAS. Periksa konfigurasi dan log server." });
  }
}

module.exports = handler;
