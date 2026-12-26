const { getMailer } = require("./_voucher");

const createContactHandler = ({ createMailer = getMailer, env = process.env } = {}) => {
  const attempts = new Map();
  const windowMs = 10 * 60 * 1000;
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ error: "Method not allowed" });
    }
    let body;
    try {
      body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid body");
    } catch {
      return res.status(400).json({ error: "Datos del formulario no válidos." });
    }
    // Filled only by automated submissions; do not send a message for these.
    if (body.website) return res.status(200).json({ ok: true });
    const name = typeof body.nombre === "string" ? body.nombre.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.mensaje === "string" ? body.mensaje.trim() : "";
    if (!/^[\p{L}\p{M}' -]{2,100}$/u.test(name) || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || message.length < 10 || message.length > 5000) {
      return res.status(400).json({ error: "Revisa el nombre, el email y el mensaje." });
    }
    if (req.headers?.origin) {
      const allowed = new Set();
      try { if (env.PUBLIC_SITE_URL) allowed.add(new URL(env.PUBLIC_SITE_URL).origin); } catch {}
      if (req.headers.host) allowed.add(`https://${req.headers.host}`);
      if (allowed.size && !allowed.has(req.headers.origin)) {
        return res.status(403).json({ error: "Origen no permitido." });
      }
    }
    const destination = env.CONTACT_TO_EMAIL || env.OWNER_NOTIFICATION_EMAIL;
    const sender = env.SMTP_FROM || env.SMTP_USER;
    let mailer;
    try { mailer = createMailer(); } catch {
      return res.status(503).json({ error: "El correo no está configurado. Inténtalo más tarde." });
    }
    if (!destination || !sender || !mailer) {
      return res.status(503).json({ error: "El correo no está configurado. Inténtalo más tarde." });
    }
    const now = Date.now();
    for (const [key, record] of attempts) if (now - record.start >= windowMs) attempts.delete(key);
    const ip = String(req.headers?.["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim().slice(0, 100);
    const record = attempts.get(ip) || { start: now, count: 0 };
    if (record.count >= 5 || attempts.size >= 1000) {
      return res.status(429).json({ error: "Espera unos minutos antes de volver a enviar." });
    }
    record.count += 1;
    attempts.set(ip, record);
    try {
      const result = await mailer.sendMail({
        from: sender,
        to: destination,
        replyTo: { name, address: email },
        subject: "Nueva consulta desde la web de El Taller",
        text: `Nombre: ${name}\nEmail: ${email}\n\n${message}`,
      });
      if (result.rejected?.length || (Array.isArray(result.accepted) && !result.accepted.length)) {
        throw new Error("Recipient not accepted");
      }
      return res.status(200).json({ ok: true });
    } catch (error) {
      console.error("[contact] Mail delivery failed", { code: error.code, responseCode: error.responseCode });
      return res.status(502).json({ error: "No se pudo enviar el mensaje. Inténtalo más tarde." });
    }
  };
};

module.exports = createContactHandler();
module.exports.createContactHandler = createContactHandler;
