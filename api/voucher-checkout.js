const Stripe = require("stripe");
const { VOUCHERS, clean } = require("./_voucher");

module.exports = async (req, res) => {
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.STRIPE_SECRET_KEY) return res.status(500).json({ error: "Stripe is not configured" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const voucher = VOUCHERS[clean(body.voucherId, 30)];
  const recipientName = clean(body.recipientName);
  const giverName = clean(body.giverName);
  const email = clean(body.email, 254);
  const message = clean(body.message, 400);
  const language = body.language === "ca" ? "ca" : "es";

  if (voucher?.available === false) {
    return res.status(410).json({ error: language === "ca" ? "Aquest taller ja no està disponible." : "Este taller ya no está disponible." });
  }

  if (!voucher || !recipientName || !giverName || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: "Completa los datos del voucher." });
  }

  const origin = process.env.PUBLIC_SITE_URL || `https://${req.headers.host}`;
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{
        ...(voucher.priceId
          ? { price: voucher.priceId }
          : { price_data: { currency: "eur", unit_amount: voucher.amount, product_data: { name: voucher.name } } }),
        quantity: 1,
      }],
      customer_email: email,
      success_url: `${origin}/gracias?voucher=1`,
      cancel_url: `${origin}/regala-pinta-tu-ceramica-granollers?cancelled=1`,
      metadata: { voucherId: clean(body.voucherId, 30), recipientName, giverName, message, language },
    });
    return res.status(200).json({ url: session.url });
  } catch (error) {
    console.error("[voucher] checkout", error.message);
    return res.status(500).json({ error: "No se pudo iniciar el pago." });
  }
};
