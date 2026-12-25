const { randomUUID, randomBytes, createHmac, pbkdf2Sync, timingSafeEqual, createHash } = require("crypto");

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
  const passwordPepper = process.env.AUTH_PASSWORD_PEPPER;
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

  async function callGas(action, args) {
    const response = await fetch(gasUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, args, proxySecret, diagnosticId })
    });
    const raw = await response.text();
    let data;
    try { data = JSON.parse(raw); }
    catch (_) { throw new Error("Backend GAS tidak mengembalikan JSON. Pastikan URL Web App dan deployment doPost benar."); }
    if (!response.ok) throw new Error("Backend GAS menolak permintaan (HTTP " + response.status + ").");
    return data;
  }

  function safeEqualText(a, b) {
    const left = createHash("sha256").update(String(a == null ? "" : a), "utf8").digest();
    const right = createHash("sha256").update(String(b == null ? "" : b), "utf8").digest();
    return timingSafeEqual(left, right);
  }

  function normalizePhone(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    return digits.replace(/^0(?=\d{8,}$)/, "");
  }

  function verifyStoredCredential(password, credential) {
    const saved = String(credential == null ? "" : credential);
    const prefix = "PBKDF2-HMAC-SHA256-v1$";
    if (!saved.startsWith(prefix)) {
      return { valid: safeEqualText(password, saved), needsRehash: true };
    }
    const parts = saved.split("$");
    if (parts.length !== 4 || parts[0] !== "PBKDF2-HMAC-SHA256-v1") {
      return { valid: false, needsRehash: false };
    }
    const rounds = Number(parts[1]);
    if (!Number.isInteger(rounds) || rounds < 1000 || rounds > 100000 || !parts[2] || !parts[3]) {
      return { valid: false, needsRehash: false };
    }
    if (!passwordPepper || passwordPepper.length < 48) {
      throw new Error("AUTH_PASSWORD_PEPPER belum dipasang dengan benar pada Environment Variables Vercel.");
    }
    const pepperedPassword = createHmac("sha256", Buffer.from(passwordPepper, "utf8"))
      .update(Buffer.from(String(password == null ? "" : password), "utf8"))
      .digest();
    const calculated = pbkdf2Sync(pepperedPassword, Buffer.from(parts[2], "utf8"), rounds, 32, "sha256").toString("base64");
    return { valid: safeEqualText(calculated, parts[3]), needsRehash: rounds !== 60000 };
  }

  function hashStoredCredential(password) {
    if (!passwordPepper || passwordPepper.length < 48) {
      throw new Error("AUTH_PASSWORD_PEPPER belum dipasang dengan benar pada Environment Variables Vercel.");
    }
    const rounds = 60000;
    const salt = randomBytes(20).toString("hex");
    const pepperedPassword = createHmac("sha256", Buffer.from(passwordPepper, "utf8"))
      .update(Buffer.from(String(password == null ? "" : password), "utf8"))
      .digest();
    const hash = pbkdf2Sync(pepperedPassword, Buffer.from(salt, "utf8"), rounds, 32, "sha256").toString("base64");
    return ["PBKDF2-HMAC-SHA256-v1", rounds, salt, hash].join("$");
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const action = String(body.action || "");
    const args = Array.isArray(body.args) ? body.args : [];
    if (!allowed.has(action)) {
      return res.status(400).json({ ok: false, message: "Aksi API tidak diizinkan." });
    }

    if (action === "loginStaff") {
      const username = String(args[0] || "").trim().toLowerCase();
      const password = String(args[1] == null ? "" : args[1]);
      if (!username || !password || username.length > 40 || password.length > 256) {
        return res.status(200).json({ ok: false, message: "Username atau password tidak valid." });
      }
      if (!passwordPepper || passwordPepper.length < 48) {
        console.error("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "configuration.pepper.missing" }));
        return res.status(500).json({ ok: false, message: "Konfigurasi autentikasi server belum lengkap." });
      }

      console.info("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "upstream.start", action }));
      const credentialStarted = Date.now();
      const credentialResult = await callGas("getLoginCredentialForProxy", [username]);
      console.info("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "credential.fetch.end", elapsedMs: Date.now() - credentialStarted, found: !!credentialResult.found, blocked: !!credentialResult.blocked }));
      if (!credentialResult.ok) {
        console.info("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "upstream.end", action, totalElapsedMs: Date.now() - requestStarted }));
        return res.status(200).json(credentialResult);
      }

      const expectedPepperFingerprint = createHash("sha256").update(passwordPepper, "utf8").digest("base64");
      if (!safeEqualText(expectedPepperFingerprint, credentialResult.pepperFingerprint || "")) {
        throw new Error("AUTH_PASSWORD_PEPPER di Vercel tidak sama dengan Script Property GAS UJI.");
      }

      const verifyStarted = Date.now();
      const verification = credentialResult.found
        ? verifyStoredCredential(password, credentialResult.credential)
        : { valid: false, needsRehash: false };
      console.info("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "password.verify.end", durationMs: Date.now() - verifyStarted, valid: !!verification.valid, credentialType: credentialResult.found && String(credentialResult.credential || "").startsWith("PBKDF2-HMAC-SHA256-v1$") ? "pbkdf2" : "legacy" }));

      const completeStarted = Date.now();
      const result = await callGas("completeLoginFromProxy", [username, password, !!verification.valid, String(credentialResult.credential || ""), !!verification.needsRehash]);
      console.info("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "session.complete.end", durationMs: Date.now() - completeStarted, ok: !!result.ok }));
      console.info("[LOGIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "upstream.end", action, httpStatus: 200, upstreamElapsedMs: Date.now() - requestStarted, elapsedToHeadersMs: null, totalElapsedMs: Date.now() - requestStarted, responseBytes: Buffer.byteLength(JSON.stringify(result), "utf8") }));
      return res.status(200).json(result);
    }

    // PIN pendaftaran dihitung di Node.js (Vercel), bukan melalui 60.000 iterasi HMAC di GAS.
    if (action === "submitRegistration") {
      const payload = args[0] && typeof args[0] === "object" ? { ...args[0] } : {};
      const pin = String(payload.pin == null ? "" : payload.pin).trim();
      if (!/^\d{6}$/.test(pin)) {
        return res.status(200).json({ ok: false, message: "PIN harus terdiri dari 6 digit angka." });
      }
      const totalStarted = Date.now();
      const hashStarted = Date.now();
      payload.pinHash = hashStoredCredential(pin);
      const hashDurationMs = Date.now() - hashStarted;
      payload.pinHashPepperFingerprint = createHash("sha256").update(passwordPepper, "utf8").digest("base64");
      delete payload.pin;
      const gasStarted = Date.now();
      const result = await callGas("submitRegistration", [payload, true]);
      console.info("[PIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "registration.pin-hash.end", hashDurationMs, gasDurationMs: Date.now() - gasStarted, totalDurationMs: Date.now() - totalStarted, ok: !!result.ok }));
      return res.status(200).json(result);
    }

    // Verifikasi PIN tiket juga dijalankan di Node.js. Hash hanya berada di antara GAS dan Vercel.
    if (action === "lookupTicket") {
      const query = String(args[0] || "").trim();
      const optionalEventId = String(args[1] || "").trim().toUpperCase();
      const pin = String(args[2] || "").trim();
      const normalizedPhone = normalizePhone(query);
      if (normalizedPhone.length < 8 || !/^\d{6}$/.test(pin)) {
        const directResult = await callGas("lookupTicket", [query, optionalEventId, pin]);
        return res.status(200).json(directResult);
      }

      const totalStarted = Date.now();
      const candidateStarted = Date.now();
      const candidateResult = await callGas("getTicketLookupCandidatesForProxy", [query, optionalEventId]);
      const candidateFetchMs = Date.now() - candidateStarted;
      if (!candidateResult || !candidateResult.ok) {
        return res.status(200).json(candidateResult || { ok: false, message: "Pencarian tiket tidak dapat diproses." });
      }
      const expectedPepperFingerprint = createHash("sha256").update(passwordPepper || "", "utf8").digest("base64");
      if (!safeEqualText(expectedPepperFingerprint, candidateResult.pepperFingerprint || "")) {
        throw new Error("AUTH_PASSWORD_PEPPER di Vercel tidak sama dengan Script Property GAS UJI.");
      }

      let matchedCandidate = null;
      const candidates = Array.isArray(candidateResult.candidates) ? candidateResult.candidates : [];
      const verifyStarted = Date.now();
      for (const candidate of candidates) {
        const verification = verifyStoredCredential(pin, candidate.pinHash);
        if (verification.valid) {
          matchedCandidate = candidate;
          break;
        }
      }
      const verifyDurationMs = Date.now() - verifyStarted;

      const finalizeStarted = Date.now();
      const result = await callGas("completeTicketLookupForProxy", [
        query,
        optionalEventId,
        matchedCandidate ? matchedCandidate.rowNumber : 0,
        matchedCandidate ? matchedCandidate.ticketCode : "",
        matchedCandidate ? matchedCandidate.pinHash : "",
        !!matchedCandidate
      ]);
      const finalizeDurationMs = Date.now() - finalizeStarted;
      console.info("[PIN-DIAG]", JSON.stringify({ id: diagnosticId, stage: "ticket.pin-verify.end", candidateFetchMs, verifyDurationMs, finalizeDurationMs, totalDurationMs: Date.now() - totalStarted, candidateCount: candidates.length, matched: !!matchedCandidate, ok: !!result.ok }));
      return res.status(200).json(result);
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
