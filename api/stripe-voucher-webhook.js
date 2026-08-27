const Stripe = require("stripe");
const { VOUCHERS, clean, escapeHtml, getMailer, createVoucherPdf, addCalendarMonths } = require("./_voucher");

const readRawBody = (req) => new Promise((resolve, reject) => {
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", () => resolve(Buffer.concat(chunks)));
  req.on("error", reject);
});

const handler = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_VOUCHER_WEBHOOK_SECRET) return res.status(500).send("Webhook not configured");
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const event = stripe.webhooks.constructEvent(await readRawBody(req), req.headers["stripe-signature"], process.env.STRIPE_VOUCHER_WEBHOOK_SECRET);
    if (event.type !== "checkout.session.completed") return res.status(200).json({ received: true });

    const session = event.data.object;
    const voucher = VOUCHERS[clean(session.metadata?.voucherId, 30)];
    const recipientName = clean(session.metadata?.recipientName);
    const giverName = clean(session.metadata?.giverName);
    const language = session.metadata?.language === "ca" ? "ca" : "es";
    const email = clean(session.customer_details?.email || session.customer_email, 254);
    if (!voucher || !recipientName || !giverName || !email) return res.status(400).send("Invalid voucher metadata");

    const code = `ETA-${session.id.slice(-8).toUpperCase()}`;
    const issuedAt = new Date((session.created || Math.floor(Date.now() / 1000)) * 1000);
    const expiresAt = addCalendarMonths(issuedAt, 6);
    if (process.env.PUBLIC_API_BASE_URL && process.env.VOUCHER_SYNC_SECRET) {
      const registerResponse = await fetch(`${process.env.PUBLIC_API_BASE_URL}/api/vouchers/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.VOUCHER_SYNC_SECRET}` },
        body: JSON.stringify({ code, voucherId: clean(session.metadata?.voucherId, 30), recipientName, email, stripeSessionId: session.id, issuedAt: issuedAt.toISOString(), expiresAt: expiresAt.toISOString() }),
      });
      if (!registerResponse.ok) throw new Error("Voucher registration failed");
    }
    const pdf = await createVoucherPdf({ voucher, recipientName, giverName, message: clean(session.metadata?.message, 400), code, language, issuedAt });
    const mailer = getMailer();
    if (!mailer) throw new Error("SMTP not configured");
    await mailer.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email,
      bcc: process.env.OWNER_NOTIFICATION_EMAIL || undefined,
      subject: language === "ca" ? `El teu voucher regal · ${voucher.nameCa || voucher.name}` : `Tu voucher regalo · ${voucher.name}`,
      html: language === "ca"
        ? `<p>Hola ${escapeHtml(giverName)},</p><p>El pagament s'ha confirmat! Adjuntem el voucher per a <strong>${escapeHtml(recipientName)}</strong>.</p><p>Per reservar els torns, entra a <a href="${process.env.PUBLIC_SITE_URL || "https://eltaller-aguaymanto.com"}/reservar-voucher">Reservar el meu voucher</a> i introdueix el codi <strong>${code}</strong>.</p><p>Gràcies per regalar un moment per crear.</p><p>El Taller de Aguaymanto</p>`
        : `<p>Hola ${escapeHtml(giverName)},</p><p>¡El pago se ha confirmado! Adjuntamos el voucher para <strong>${escapeHtml(recipientName)}</strong>.</p><p>Para reservar los turnos, entra en <a href="${process.env.PUBLIC_SITE_URL || "https://eltaller-aguaymanto.com"}/reservar-voucher">Reservar mi voucher</a> e introduce el código <strong>${code}</strong>.</p><p>Gracias por regalar un momento para crear.</p><p>El Taller de Aguaymanto</p>`,
      attachments: [{ filename: `voucher-el-taller-${code}.pdf`, content: pdf, contentType: "application/pdf" }],
    });
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("[voucher] webhook", error.message);
    return res.status(400).send("Webhook error");
  }
};

handler.config = { api: { bodyParser: false } };
module.exports = handler;
