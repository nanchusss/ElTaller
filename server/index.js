require("dotenv").config();

const express = require("express");
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");
const Stripe = require("stripe");

const app = express();
const PORT = process.env.PORT || 4242;

const API_BASE_URL = process.env.PUBLIC_API_BASE_URL || `http://localhost:${PORT}`;
const OWNER_NOTIFICATION_EMAIL = process.env.OWNER_NOTIFICATION_EMAIL || "";
const PENDING_REMINDER_DELAY_HOURS = Number(process.env.PENDING_REMINDER_DELAY_HOURS || 4);
const PENDING_REMINDER_CHECK_INTERVAL_MS = Number(process.env.PENDING_REMINDER_CHECK_INTERVAL_MS || 30 * 60 * 1000);

const PAYMENT_LINKS_BY_SLUG = {
  "pinta-tu-ceramica-granollers": "https://buy.stripe.com/3cI7sK7glejZcEv59K0RG00",
  "taller-ceramica-clases-granollers": "https://buy.stripe.com/28EbJ00RX0t933V31C0RG03",
  "ceramica-y-vino-granollers": "https://buy.stripe.com/cNi8wO1W1cbRcEv8lW0RG04",
};

const DATA_DIR = path.join(__dirname, "data");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");
const VISITS_FILE = path.join(DATA_DIR, "visits.json");

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

const mailerConfigured =
  !!process.env.SMTP_HOST && !!process.env.SMTP_PORT && !!process.env.SMTP_USER && !!process.env.SMTP_PASS;

const transporter = mailerConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : null;

const ensureDataFile = async (filePath, fallback) => {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.promises.access(filePath);
  } catch {
    await fs.promises.writeFile(filePath, JSON.stringify(fallback, null, 2), "utf8");
  }
};

const readJson = async (filePath, fallback) => {
  await ensureDataFile(filePath, fallback);
  const raw = await fs.promises.readFile(filePath, "utf8");
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const writeJson = async (filePath, data) => {
  await fs.promises.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
};

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const getIsoWeekKey = (date = new Date()) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
};

const getLastNDates = (n) => {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out.reverse();
};

const sendOwnerEmail = async ({ subject, html }) => {
  if (!transporter || !OWNER_NOTIFICATION_EMAIL) {
    console.warn("[mail] Missing SMTP or OWNER_NOTIFICATION_EMAIL. Email not sent.");
    return { sent: false, reason: "mailer-not-configured" };
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: OWNER_NOTIFICATION_EMAIL,
    subject,
    html,
  });

  return { sent: true };
};

const sendEmail = async ({ to, subject, html }) => {
  if (!transporter) {
    console.warn("[mail] Missing SMTP config. Email not sent.");
    return { sent: false, reason: "mailer-not-configured" };
  }

  if (!to) {
    return { sent: false, reason: "missing-recipient" };
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });

  return { sent: true };
};

const storePendingBooking = async (reserva, paymentUrl) => {
  const bookings = await readJson(BOOKINGS_FILE, { items: [] });
  bookings.items.push({
    id: uid(),
    createdAt: new Date().toISOString(),
    status: "pending",
    paymentUrl,
    reserva,
  });
  await writeJson(BOOKINGS_FILE, bookings);
};

const markLatestBookingPaid = async ({ customerEmail, customerName, stripeSessionId, paymentLinkId }) => {
  if (!customerEmail) return null;

  const bookings = await readJson(BOOKINGS_FILE, { items: [] });
  const items = bookings.items || [];

  let index = -1;
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const current = items[i];
    if (current.status === "pending" && current.reserva?.email?.toLowerCase() === customerEmail.toLowerCase()) {
      index = i;
      break;
    }
  }

  if (index === -1) return null;

  const target = items[index];
  target.status = "paid";
  target.paidAt = new Date().toISOString();
  target.stripe = {
    sessionId: stripeSessionId,
    paymentLinkId: paymentLinkId || null,
    customerEmail,
    customerName: customerName || target.reserva?.nombre || "",
  };

  await writeJson(BOOKINGS_FILE, bookings);
  return target;
};

const sendPaidBookingNotification = async (booking) => {
  if (!booking?.reserva) return;

  const r = booking.reserva;
  const subject = `Nueva reserva pagada: ${r.tipo || "Actividad"}`;
  const html = `
    <h2>Nueva reserva pagada</h2>
    <p><strong>Actividad:</strong> ${r.tipo || "-"}</p>
    <p><strong>Cliente:</strong> ${booking.stripe?.customerName || r.nombre || "-"}</p>
    <p><strong>Email:</strong> ${booking.stripe?.customerEmail || r.email || "-"}</p>
    <p><strong>Telefono:</strong> ${r.telefono || "-"}</p>
    <p><strong>Fecha:</strong> ${r.fecha || "-"}</p>
    <p><strong>Horario:</strong> ${r.horario || "-"}</p>
    <p><strong>Precio:</strong> ${r.precio || "-"}</p>
    <p><strong>ID reserva:</strong> ${booking.id}</p>
    <p><strong>Pagada en:</strong> ${booking.paidAt || "-"}</p>
  `;

  await sendOwnerEmail({ subject, html });
};

const sendPendingReminderToCustomer = async (booking) => {
  const r = booking?.reserva || {};
  const paymentUrl = booking?.paymentUrl || PAYMENT_LINKS_BY_SLUG[r.slug] || "";
  if (!r.email || !paymentUrl) {
    return { sent: false, reason: "missing-email-or-payment-url" };
  }

  const subject = "Tu reserva en El Taller sigue pendiente";
  const html = `
    <div style="font-family:Arial,sans-serif;background:#f7efe4;padding:22px;color:#2c2a28;">
      <div style="max-width:620px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;border:1px solid #eadfce;">
        <div style="padding:22px;background:linear-gradient(135deg,#255245 0%,#3b7a67 100%);color:#fff;">
          <h2 style="margin:0 0 6px;font-size:26px;">Te estamos esperando</h2>
          <p style="margin:0;font-size:14px;opacity:.92;">Tu reserva quedo guardada y aun puedes completarla.</p>
        </div>
        <div style="padding:20px;line-height:1.5;">
          <p style="margin:0 0 12px;">Hola ${r.nombre || ""},</p>
          <p style="margin:0 0 12px;">Vimos que dejaste tu reserva a medias. Si quieres asegurar tu plaza, puedes retomarla en un minuto:</p>

          <div style="background:#fbf5ec;border:1px solid #eadfce;border-radius:12px;padding:14px;margin:14px 0;">
            <p style="margin:0 0 4px;"><strong>Actividad:</strong> ${r.tipo || "-"}</p>
            <p style="margin:0 0 4px;"><strong>Fecha:</strong> ${r.fecha || "-"}</p>
            <p style="margin:0 0 4px;"><strong>Horario:</strong> ${r.horario || "-"}</p>
            <p style="margin:0;"><strong>Precio:</strong> ${r.precio || "-"}</p>
          </div>

          <div style="text-align:center;margin:20px 0 16px;">
            <a href="${paymentUrl}" style="display:inline-block;background:#d67646;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:700;">Completar reserva</a>
          </div>

          <p style="margin:0;color:#6e655d;font-size:13px;">Si ya finalizaste el pago, ignora este mensaje.</p>
        </div>
      </div>
    </div>
  `;

  return sendEmail({ to: r.email, subject, html });
};

const sendPendingReservationReminders = async () => {
  const bookings = await readJson(BOOKINGS_FILE, { items: [] });
  const items = bookings.items || [];
  const nowMs = Date.now();
  const minAgeMs = PENDING_REMINDER_DELAY_HOURS * 60 * 60 * 1000;

  let changed = false;
  let sentCount = 0;

  for (let i = 0; i < items.length; i += 1) {
    const booking = items[i];
    if (!booking || booking.status !== "pending") continue;
    if (booking.reminderSentAt) continue;

    const createdAtMs = new Date(booking.createdAt || 0).getTime();
    if (!createdAtMs || Number.isNaN(createdAtMs)) continue;
    if (nowMs - createdAtMs < minAgeMs) continue;

    try {
      const result = await sendPendingReminderToCustomer(booking);
      if (result.sent) {
        booking.reminderSentAt = new Date().toISOString();
        booking.reminderStatus = "sent";
        changed = true;
        sentCount += 1;
      }
    } catch (err) {
      booking.reminderLastError = `${new Date().toISOString()} - ${err.message}`;
      changed = true;
    }
  }

  if (changed) {
    await writeJson(BOOKINGS_FILE, bookings);
  }

  return { sentCount };
};

const buildWeeklyReport = async () => {
  const visits = await readJson(VISITS_FILE, { visitsByDay: {}, lastWeeklyReportWeek: null });
  const dates = getLastNDates(7);

  let totalVisits = 0;
  const uniqueVisitors = new Set();
  const byPath = {};

  dates.forEach((dateKey) => {
    const day = visits.visitsByDay?.[dateKey];
    if (!day) return;

    totalVisits += day.total || 0;

    (day.uniqueVisitors || []).forEach((v) => uniqueVisitors.add(v));

    Object.entries(day.byPath || {}).forEach(([route, count]) => {
      byPath[route] = (byPath[route] || 0) + count;
    });
  });

  const sortedRoutes = Object.entries(byPath).sort((a, b) => b[1] - a[1]);
  const rows = sortedRoutes
    .map(([route, count]) => `<tr><td style=\"padding:6px 10px;border:1px solid #ddd;\">${route}</td><td style=\"padding:6px 10px;border:1px solid #ddd;\">${count}</td></tr>`)
    .join("");

  return {
    period: `${dates[0]} to ${dates[dates.length - 1]}`,
    totalVisits,
    uniqueVisitors: uniqueVisitors.size,
    routesTableHtml: rows || "<tr><td style=\"padding:6px 10px;border:1px solid #ddd;\">No data</td><td style=\"padding:6px 10px;border:1px solid #ddd;\">0</td></tr>",
  };
};

const sendWeeklyReportIfDue = async ({ force = false } = {}) => {
  const visits = await readJson(VISITS_FILE, { visitsByDay: {}, lastWeeklyReportWeek: null });
  const currentWeek = getIsoWeekKey(new Date());

  if (!force && visits.lastWeeklyReportWeek === currentWeek) {
    return { sent: false, reason: "already-sent" };
  }

  const report = await buildWeeklyReport();

  const subject = `Informe semanal El Taller (${report.period})`;
  const html = `
    <h2>Informe semanal de trafico web</h2>
    <p><strong>Periodo:</strong> ${report.period}</p>
    <p><strong>Visitas totales:</strong> ${report.totalVisits}</p>
    <p><strong>Visitantes unicos:</strong> ${report.uniqueVisitors}</p>
    <h3>Paginas mas visitadas</h3>
    <table style="border-collapse:collapse;min-width:320px;">
      <thead>
        <tr>
          <th style="padding:6px 10px;border:1px solid #ddd;text-align:left;">Ruta</th>
          <th style="padding:6px 10px;border:1px solid #ddd;text-align:left;">Visitas</th>
        </tr>
      </thead>
      <tbody>
        ${report.routesTableHtml}
      </tbody>
    </table>
  `;

  const sentResult = await sendOwnerEmail({ subject, html });

  if (sentResult.sent) {
    visits.lastWeeklyReportWeek = currentWeek;
    await writeJson(VISITS_FILE, visits);
  }

  return sentResult;
};

// Webhook MUST use raw body before express.json.
app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return res.status(500).send("Stripe webhook not configured");
  }

  const signature = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[stripe] Invalid signature", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;

    try {
      const booking = await markLatestBookingPaid({
        customerEmail: session.customer_details?.email || session.customer_email,
        customerName: session.customer_details?.name,
        stripeSessionId: session.id,
        paymentLinkId: session.payment_link,
      });

      if (booking) {
        await sendPaidBookingNotification(booking);
      }
    } catch (err) {
      console.error("[stripe] Failed handling completed checkout", err);
    }
  }

  return res.json({ received: true });
});

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  return next();
});

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, apiBaseUrl: API_BASE_URL });
});

app.post("/api/create-checkout-session", async (req, res) => {
  try {
    const reserva = req.body?.reserva;
    if (!reserva?.slug) {
      return res.status(400).json({ error: "Missing reserva.slug" });
    }

    const paymentUrl = PAYMENT_LINKS_BY_SLUG[reserva.slug];
    if (!paymentUrl) {
      return res.status(400).json({ error: "Unknown activity slug" });
    }

    await storePendingBooking(reserva, paymentUrl);

    return res.json({ url: paymentUrl });
  } catch (err) {
    console.error("[api] create-checkout-session error", err);
    return res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/track-visit", async (req, res) => {
  try {
    const routePath = req.body?.path || "/";
    const lang = req.body?.lang || "es";
    const visitorId = (req.body?.visitorId || "anonymous").toString().slice(0, 120);

    const today = new Date().toISOString().slice(0, 10);
    const visits = await readJson(VISITS_FILE, { visitsByDay: {}, lastWeeklyReportWeek: null });

    if (!visits.visitsByDay[today]) {
      visits.visitsByDay[today] = { total: 0, byPath: {}, byLang: {}, uniqueVisitors: [] };
    }

    const day = visits.visitsByDay[today];
    day.total += 1;
    day.byPath[routePath] = (day.byPath[routePath] || 0) + 1;
    day.byLang[lang] = (day.byLang[lang] || 0) + 1;
    if (!day.uniqueVisitors.includes(visitorId)) {
      day.uniqueVisitors.push(visitorId);
    }

    await writeJson(VISITS_FILE, visits);
    return res.json({ ok: true });
  } catch (err) {
    console.error("[api] track-visit error", err);
    return res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/send-weekly-report-now", async (req, res) => {
  const token = req.body?.token;
  const validToken = process.env.ADMIN_REPORT_TOKEN;

  if (validToken && token !== validToken) {
    return res.status(401).json({ error: "Invalid token" });
  }

  try {
    const result = await sendWeeklyReportIfDue({ force: true });
    return res.json({ ok: true, result });
  } catch (err) {
    console.error("[api] send-weekly-report-now error", err);
    return res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/send-pending-reminders-now", async (req, res) => {
  const token = req.body?.token;
  const validToken = process.env.ADMIN_REPORT_TOKEN;

  if (validToken && token !== validToken) {
    return res.status(401).json({ error: "Invalid token" });
  }

  try {
    const result = await sendPendingReservationReminders();
    return res.json({ ok: true, result });
  } catch (err) {
    console.error("[api] send-pending-reminders-now error", err);
    return res.status(500).json({ error: "Server error" });
  }
});

const WEEKLY_REPORT_CHECK_INTERVAL_MS = 60 * 60 * 1000;
setInterval(async () => {
  const now = new Date();
  const isMonday = now.getDay() === 1;
  const isAfterNine = now.getHours() >= 9;
  if (!isMonday || !isAfterNine) return;

  try {
    await sendWeeklyReportIfDue({ force: false });
  } catch (err) {
    console.error("[cron] weekly report failed", err);
  }
}, WEEKLY_REPORT_CHECK_INTERVAL_MS);

setInterval(async () => {
  try {
    await sendPendingReservationReminders();
  } catch (err) {
    console.error("[cron] pending reminders failed", err);
  }
}, PENDING_REMINDER_CHECK_INTERVAL_MS);

app.listen(PORT, () => {
  console.log(`API server running on ${API_BASE_URL}`);
});
