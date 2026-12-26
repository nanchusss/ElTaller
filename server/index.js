require("dotenv").config();

const express = require("express");
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");
const Stripe = require("stripe");
const { MongoClient } = require("mongodb");
const { assertOpenBookingSlot } = require("./booking-schedule");
const { VOUCHERS, VOUCHER_TEMPLATES, VOUCHER_THEMES, clean, createVoucherPdf, addCalendarMonths } = require("../api/_voucher");

const app = express();
const PORT = process.env.PORT || 4242;

const API_BASE_URL = process.env.PUBLIC_API_BASE_URL || `http://localhost:${PORT}`;
const OWNER_NOTIFICATION_EMAIL = process.env.OWNER_NOTIFICATION_EMAIL || "";
const PENDING_REMINDER_DELAY_HOURS = Number(process.env.PENDING_REMINDER_DELAY_HOURS || 4);
const PENDING_REMINDER_CHECK_INTERVAL_MS = Number(process.env.PENDING_REMINDER_CHECK_INTERVAL_MS || 30 * 60 * 1000);
const BOOKING_HOLD_MINUTES = Number(process.env.BOOKING_HOLD_MINUTES || 30);
const INDIVIDUAL_SLOT_CAPACITY = 9;
const ADMIN_VOUCHER_IDS = ["pinta", "dos-sesiones", "vino"];

const buildAdminVoucherProducts = (language = "es") => {
  const isCatalan = language === "ca";
  return ADMIN_VOUCHER_IDS
    .map((id) => {
      const voucher = VOUCHERS[id];
      if (!voucher) return null;
      return {
        id,
        name: isCatalan ? (voucher.nameCa || voucher.name) : voucher.name,
        detail: isCatalan
          ? (voucher.descriptionCa || voucher.description)
          : voucher.description,
        conditions: [
          isCatalan
            ? "Vàlid 6 mesos des de la data d'emissió."
            : "Válido 6 meses desde la fecha de emisión.",
          isCatalan
            ? "Reserva prèvia subjecta a disponibilitat."
            : "Reserva previa sujeta a disponibilidad.",
          isCatalan
            ? (voucher.specificConditionCa || "Correspon exclusivament a l'activitat indicada.")
            : (voucher.specificCondition || "Corresponde exclusivamente a la actividad indicada."),
        ],
      };
    })
    .filter(Boolean);
};

const PAYMENT_LINKS_BY_SLUG = {
  "pinta-tu-ceramica-granollers": "https://buy.stripe.com/3cI7sK7glejZcEv59K0RG00",
  "taller-ceramica-clases-granollers": "https://buy.stripe.com/28EbJ00RX0t933V31C0RG03",
  "ceramica-y-vino-granollers": "https://buy.stripe.com/cNi8wO1W1cbRcEv8lW0RG04",
};
const PRICE_IDS_BY_SLUG = {
  "pinta-tu-ceramica-granollers": "price_1TNAyIC9ZvrasLvLTWqzab8z",
  "ceramica-y-vino-granollers": "price_1TNAyIC9ZvrasLvLiiit1hBL",
};
const MIN_PARTY_SIZE_BY_SLUG = {
  "ceramica-y-vino-granollers": 4,
};

const DATA_DIR = path.join(__dirname, "data");
const BOOKINGS_FILE = path.join(DATA_DIR, "bookings.json");
const VISITS_FILE = path.join(DATA_DIR, "visits.json");
const VOUCHERS_FILE = path.join(DATA_DIR, "vouchers.json");
const VOUCHER_SCHEDULE_FILE = path.join(DATA_DIR, "voucher-schedule.json");
const mongoClient = process.env.MONGODB_URI ? new MongoClient(process.env.MONGODB_URI) : null;
let mongoDbPromise = null;

const getMongoDb = () => {
  if (!mongoClient) return null;
  if (!mongoDbPromise) {
    mongoDbPromise = mongoClient.connect().then((client) => client.db(process.env.MONGODB_DB_NAME || "eltaller"));
  }
  return mongoDbPromise;
};

const storageKey = (filePath) => path.basename(filePath, path.extname(filePath));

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
  const mongoDb = getMongoDb();
  if (mongoDb) {
    const db = await mongoDb;
    const document = await db.collection("app_state").findOne({ _id: storageKey(filePath) });
    if (document?.data) return document.data;

    // Primera conexión: importa automáticamente los datos locales existentes.
    let initialData = fallback;
    try {
      const raw = await fs.promises.readFile(filePath, "utf8");
      initialData = JSON.parse(raw);
    } catch {
      // No hay datos locales que migrar.
    }
    await db.collection("app_state").updateOne(
      { _id: storageKey(filePath) },
      { $setOnInsert: { data: initialData, createdAt: new Date() }, $set: { updatedAt: new Date() } },
      { upsert: true }
    );
    return initialData;
  }
  await ensureDataFile(filePath, fallback);
  const raw = await fs.promises.readFile(filePath, "utf8");
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

const writeJson = async (filePath, data) => {
  const mongoDb = getMongoDb();
  if (mongoDb) {
    const db = await mongoDb;
    await db.collection("app_state").updateOne(
      { _id: storageKey(filePath) },
      { $set: { data, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
    return;
  }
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

let bookingWriteQueue = Promise.resolve();
const withBookingLock = (work) => {
  const result = bookingWriteQueue.then(work, work);
  bookingWriteQueue = result.catch(() => {});
  return result;
};

const isActiveBooking = (booking, now = Date.now()) => {
  if (["paid", "voucher", "manual"].includes(booking?.status)) return true;
  if (booking?.status !== "pending") return false;
  const createdAt = new Date(booking.createdAt || 0).getTime();
  return Number.isFinite(createdAt) && now - createdAt < BOOKING_HOLD_MINUTES * 60 * 1000;
};

const voucherActivitySlug = (voucherId) => ({
  pinta: "pinta-tu-ceramica-granollers",
  vino: "ceramica-y-vino-granollers",
  clases: "taller-ceramica-clases-granollers",
  "dos-sesiones": "crea-tu-ceramica-y-decorala",
}[voucherId] || `voucher-${voucherId}`);

const voucherSessionsRequired = (voucherId) => voucherId === "dos-sesiones" ? 2 : 1;

const createVoucherCode = () => `ETA-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

const findUniqueVoucherCode = (items = []) => {
  const existing = new Set(items.map((item) => item.code));
  let attempts = 0;
  let code = createVoucherCode();
  while (existing.has(code) && attempts < 8) {
    code = createVoucherCode();
    attempts += 1;
  }
  if (existing.has(code)) {
    code = `ETA-${Date.now().toString(36).toUpperCase().slice(-8)}`;
  }
  return code;
};

const getVoucherStatus = (voucher) => {
  if (!voucher) return "unknown";
  if (voucher.status === "redeemed") return "redeemed";
  if (voucher.status === "cancelled") return "cancelled";
  if (voucher.expiresAt && new Date(voucher.expiresAt).getTime() < Date.now()) return "expired";
  return "available";
};

const isAdmin = (req) => {
  const configuredEmail = process.env.VOUCHER_ADMIN_EMAIL || "nanchusss@icloud.com";
  const configured = process.env.VOUCHER_ADMIN_PASSWORD;
  const rawPassword = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  let decodedPassword = rawPassword;
  try {
    decodedPassword = decodeURIComponent(rawPassword);
  } catch {
    // Preserve compatibility with passwords sent by older clients.
  }
  return !!configured && !!configuredEmail && req.headers["x-admin-email"] === configuredEmail.toLowerCase() && (rawPassword === configured || decodedPassword === configured);
};

const isVoucherSync = (req) => {
  const configured = process.env.VOUCHER_SYNC_SECRET;
  return !!configured && req.headers.authorization === `Bearer ${configured}`;
};

const getSlotKey = (reserva) => {
  const startTime = String(reserva?.horario || "").match(/\d{1,2}:\d{2}/)?.[0] || "";
  return reserva?.dateKey && startTime ? `${reserva.dateKey}|${startTime}` : "";
};

const getActiveSlots = (items = []) => {
  const slots = {};
  items.filter((booking) => isActiveBooking(booking)).forEach((booking) => {
    const key = getSlotKey(booking.reserva);
    if (!key) return;
    const personas = Math.max(1, Number(booking.reserva?.personas) || 1);
    if (!slots[key]) slots[key] = { slug: booking.reserva?.slug || "", personas: 0 };
    slots[key].personas += personas;
  });
  return slots;
};

const storePendingBooking = async (reserva, paymentUrl) => withBookingLock(async () => {
  const bookings = await readJson(BOOKINGS_FILE, { items: [] });
  const slotKey = getSlotKey(reserva);
  const personas = Number(reserva.personas);
  const minPersonas = MIN_PARTY_SIZE_BY_SLUG[reserva.slug] || 1;
  if (!slotKey || !Number.isInteger(personas) || personas < minPersonas || personas > INDIVIDUAL_SLOT_CAPACITY) {
    const error = new Error("Invalid booking slot or party size");
    error.code = "INVALID_BOOKING";
    throw error;
  }
  const schedule = await readJson(VOUCHER_SCHEDULE_FILE, { slots: [] });
  assertOpenBookingSlot(reserva, schedule);
  const occupied = getActiveSlots(bookings.items || [])[slotKey];
  if (occupied?.slug && occupied.slug !== reserva.slug) {
    const error = new Error("Este horario ya está reservado para otra actividad.");
    error.code = "SLOT_ACTIVITY_CONFLICT";
    throw error;
  }
  if ((occupied?.personas || 0) + personas > INDIVIDUAL_SLOT_CAPACITY) {
    const error = new Error("No quedan suficientes plazas en este horario.");
    error.code = "SLOT_CAPACITY_EXCEEDED";
    throw error;
  }
  const booking = {
    id: uid(),
    createdAt: new Date().toISOString(),
    status: "pending",
    paymentUrl,
    reserva,
  };
  bookings.items.push(booking);
  await writeJson(BOOKINGS_FILE, bookings);
  return booking;
});

const markBookingPaidById = async ({ bookingId, customerEmail, customerName, stripeSessionId }) => {
  if (!bookingId) return null;
  return withBookingLock(async () => {
    const bookings = await readJson(BOOKINGS_FILE, { items: [] });
    const target = (bookings.items || []).find((item) => item.id === bookingId);
    if (!target || target.status !== "pending") return null;
    target.status = "paid";
    target.paidAt = new Date().toISOString();
    target.stripe = { sessionId: stripeSessionId, paymentLinkId: null, customerEmail: customerEmail || target.reserva?.email || "", customerName: customerName || target.reserva?.nombre || "" };
    await writeJson(BOOKINGS_FILE, bookings);
    return target;
  });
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
  const [visits, bookings, schedule] = await Promise.all([
    readJson(VISITS_FILE, { visitsByDay: {}, lastWeeklyReportWeek: null }),
    readJson(BOOKINGS_FILE, { items: [] }),
    readJson(VOUCHER_SCHEDULE_FILE, { slots: [] }),
  ]);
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

  const occupied = getActiveSlots(bookings.items || []);
  const today = new Date().toISOString().slice(0, 10);
  const activityNames = {
    "pinta-tu-ceramica-granollers": "Pinta tu cerámica",
    "ceramica-y-vino-granollers": "Cerámica + vino",
    "taller-ceramica-clases-granollers": "Clases semanales",
    "crea-tu-ceramica-y-decorala": "Crea tu cerámica y decórala",
  };
  const capacityRows = (schedule.slots || [])
    .filter((slot) => slot.enabled !== false && slot.date >= today)
    .sort((a, b) => `${a.date}|${a.time}`.localeCompare(`${b.date}|${b.time}`))
    .map((slot) => {
      const current = occupied[`${slot.date}|${slot.time}`];
      const used = current?.personas || 0;
      const remaining = Math.max(0, INDIVIDUAL_SLOT_CAPACITY - used);
      const activity = current?.slug ? (activityNames[current.slug] || current.slug) : "Disponible para todas";
      return `<tr><td style="padding:7px;border:1px solid #ddd;">${slot.date}</td><td style="padding:7px;border:1px solid #ddd;">${slot.time}</td><td style="padding:7px;border:1px solid #ddd;">${activity}</td><td style="padding:7px;border:1px solid #ddd;text-align:center;">${used}</td><td style="padding:7px;border:1px solid #ddd;text-align:center;font-weight:700;">${remaining}</td></tr>`;
    }).join("");
  const weekStart = Date.now() - 7 * 86400000;
  const weeklyBookings = (bookings.items || []).filter((booking) => {
    const created = new Date(booking.createdAt || 0).getTime();
    return created >= weekStart && ["paid", "voucher", "manual"].includes(booking.status);
  });
  const weeklyPlaces = weeklyBookings.reduce((sum, booking) => sum + (Number(booking.reserva?.personas) || 1), 0);

  return {
    period: `${dates[0]} to ${dates[dates.length - 1]}`,
    totalVisits,
    uniqueVisitors: uniqueVisitors.size,
    routesTableHtml: rows || "<tr><td style=\"padding:6px 10px;border:1px solid #ddd;\">No data</td><td style=\"padding:6px 10px;border:1px solid #ddd;\">0</td></tr>",
    capacityTableHtml: capacityRows || "<tr><td colspan=\"5\" style=\"padding:8px;border:1px solid #ddd;\">No hay próximos horarios abiertos.</td></tr>",
    weeklyBookings: weeklyBookings.length,
    weeklyPlaces,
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
    <h2>Control semanal de reservas y aforo</h2>
    <p><strong>Periodo:</strong> ${report.period}</p>
    <p><strong>Nuevas reservas confirmadas:</strong> ${report.weeklyBookings}</p>
    <p><strong>Plazas vendidas/canjeadas:</strong> ${report.weeklyPlaces}</p>
    <h3>Próximos horarios</h3>
    <table style="border-collapse:collapse;width:100%;max-width:760px;">
      <thead><tr><th style="padding:7px;border:1px solid #ddd;text-align:left;">Fecha</th><th style="padding:7px;border:1px solid #ddd;text-align:left;">Hora</th><th style="padding:7px;border:1px solid #ddd;text-align:left;">Actividad</th><th style="padding:7px;border:1px solid #ddd;">Ocupadas</th><th style="padding:7px;border:1px solid #ddd;">Libres</th></tr></thead>
      <tbody>${report.capacityTableHtml}</tbody>
    </table>
    <h2 style="margin-top:28px;">Tráfico web</h2>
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
      const booking = session.metadata?.bookingId
        ? await markBookingPaidById({ bookingId: session.metadata.bookingId, customerEmail: session.customer_details?.email || session.customer_email, customerName: session.customer_details?.name, stripeSessionId: session.id })
        : await markLatestBookingPaid({ customerEmail: session.customer_details?.email || session.customer_email, customerName: session.customer_details?.name, stripeSessionId: session.id, paymentLinkId: session.payment_link });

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
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Admin-Email");
  if (req.method === "OPTIONS") return res.status(204).end();
  return next();
});

app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    const mongoDb = getMongoDb();
    if (mongoDb) await (await mongoDb).command({ ping: 1 });
    res.json({
      ok: true,
      apiBaseUrl: API_BASE_URL,
      storage: mongoDb ? "mongodb" : "local-json",
      services: {
        stripe: !!stripe,
        stripeWebhook: !!process.env.STRIPE_WEBHOOK_SECRET,
        email: mailerConfigured,
        admin: !!process.env.VOUCHER_ADMIN_PASSWORD,
        voucherSync: !!process.env.VOUCHER_SYNC_SECRET,
      },
    });
  } catch (err) {
    res.status(503).json({ ok: false, storage: "mongodb-error", error: err.message });
  }
});

app.get("/api/booking-availability", async (_req, res) => {
  try {
    const bookings = await readJson(BOOKINGS_FILE, { items: [] });
    return res.json({ capacity: INDIVIDUAL_SLOT_CAPACITY, slots: getActiveSlots(bookings.items || []) });
  } catch (err) {
    console.error("[api] booking-availability error", err);
    return res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/voucher-slots", async (_req, res) => {
  try {
    const [schedule, bookings] = await Promise.all([
      readJson(VOUCHER_SCHEDULE_FILE, { slots: [] }),
      readJson(BOOKINGS_FILE, { items: [] }),
    ]);
    const occupied = getActiveSlots(bookings.items || []);
    const slots = (schedule.slots || []).filter((slot) => slot.enabled !== false).map((slot) => {
      const key = `${slot.date}|${slot.time}`;
      const current = occupied[key];
      return { ...slot, occupiedSlug: current?.slug || "", occupied: current?.personas || 0, remaining: Math.max(0, INDIVIDUAL_SLOT_CAPACITY - (current?.personas || 0)) };
    }).filter((slot) => slot.remaining > 0);
    return res.json({ capacity: INDIVIDUAL_SLOT_CAPACITY, slots });
  } catch (err) {
    console.error("[api] voucher-slots error", err);
    return res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/vouchers/register", async (req, res) => {
  if (!isVoucherSync(req)) return res.status(401).json({ error: "Unauthorized" });
  try {
    const { code, voucherId, recipientName, email, stripeSessionId, issuedAt, expiresAt, personas } = req.body || {};
    if (!code || !voucherId || !stripeSessionId) return res.status(400).json({ error: "Missing voucher data" });
    const vouchers = await readJson(VOUCHERS_FILE, { items: [] });
    if (!vouchers.items.some((item) => item.code === code)) {
      vouchers.items.push({ code, voucherId, recipientName: recipientName || "", email: email || "", personas: Math.max(1, Number.parseInt(personas, 10) || 1), stripeSessionId, createdAt: new Date().toISOString(), issuedAt: issuedAt || new Date().toISOString(), expiresAt: expiresAt || null, status: "available" });
      await writeJson(VOUCHERS_FILE, vouchers);
    }
    return res.json({ ok: true });
  } catch (err) {
    console.error("[api] register voucher error", err);
    return res.status(500).json({ error: "Server error" });
  }
});

app.post("/api/vouchers/lookup", async (req, res) => {
  const code = String(req.body?.code || "").trim().toUpperCase();
  const vouchers = await readJson(VOUCHERS_FILE, { items: [] });
  const voucher = vouchers.items.find((item) => item.code === code);
  if (!voucher) return res.status(404).json({ error: "Código de voucher no válido." });
  if (voucher.expiresAt && new Date(voucher.expiresAt).getTime() < Date.now()) return res.status(410).json({ error: "Este voucher ha vencido." });
  if (voucher.status !== "available") return res.status(409).json({ error: "Este voucher ya fue canjeado." });
  return res.json({ code: voucher.code, voucherId: voucher.voucherId, recipientName: voucher.recipientName, personas: Math.max(1, Number(voucher.personas) || 1), sessionsRequired: voucherSessionsRequired(voucher.voucherId), activitySlug: voucherActivitySlug(voucher.voucherId) });
});

app.post("/api/vouchers/redeem", async (req, res) => withBookingLock(async () => {
  try {
    const code = String(req.body?.code || "").trim().toUpperCase();
    const selections = Array.isArray(req.body?.slots) ? req.body.slots : [];
    const vouchers = await readJson(VOUCHERS_FILE, { items: [] });
    const voucher = vouchers.items.find((item) => item.code === code);
    if (!voucher) return res.status(404).json({ error: "Código de voucher no válido." });
    if (voucher.expiresAt && new Date(voucher.expiresAt).getTime() < Date.now()) return res.status(410).json({ error: "Este voucher ha vencido." });
    if (voucher.status !== "available") return res.status(409).json({ error: "Este voucher ya fue canjeado." });
    const required = voucherSessionsRequired(voucher.voucherId);
    if (selections.length !== required || new Set(selections.map((slot) => `${slot.date}|${slot.time}`)).size !== required) {
      return res.status(400).json({ error: `Selecciona ${required} ${required === 1 ? "turno" : "turnos diferentes"}.` });
    }
    const schedule = await readJson(VOUCHER_SCHEDULE_FILE, { slots: [] });
    const enabledKeys = new Set((schedule.slots || []).filter((slot) => slot.enabled !== false).map((slot) => `${slot.date}|${slot.time}`));
    if (selections.some((slot) => !enabledKeys.has(`${slot.date}|${slot.time}`))) return res.status(409).json({ error: "Uno de los horarios ya no está disponible." });
    const bookings = await readJson(BOOKINGS_FILE, { items: [] });
    const active = getActiveSlots(bookings.items || []);
    const slug = voucherActivitySlug(voucher.voucherId);
    const personas = Math.max(1, Number(voucher.personas) || 1);
    for (const slot of selections) {
      const occupied = active[`${slot.date}|${slot.time}`];
      if (occupied?.slug && occupied.slug !== slug) return res.status(409).json({ error: "Uno de los horarios pertenece ya a otra actividad." });
      if ((occupied?.personas || 0) + personas > INDIVIDUAL_SLOT_CAPACITY) return res.status(409).json({ error: `Uno de los horarios no tiene ${personas} plazas disponibles.` });
    }
    const now = new Date().toISOString();
    selections.forEach((slot, index) => bookings.items.push({ id: uid(), createdAt: now, status: "voucher", reserva: { nombre: voucher.recipientName, email: voucher.email, personas, fecha: slot.date, dateKey: slot.date, horario: slot.time, tipo: voucher.voucherId, slug, voucherCode: code, sessionNumber: index + 1 } }));
    voucher.status = "redeemed";
    voucher.redeemedAt = now;
    voucher.slots = selections;
    await Promise.all([writeJson(BOOKINGS_FILE, bookings), writeJson(VOUCHERS_FILE, vouchers)]);
    return res.json({ ok: true });
  } catch (err) {
    console.error("[api] redeem voucher error", err);
    return res.status(500).json({ error: "No se pudo canjear el voucher." });
  }
}));

app.get("/api/admin/voucher-schedule", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Contraseña incorrecta." });
  const [schedule, bookings] = await Promise.all([readJson(VOUCHER_SCHEDULE_FILE, { slots: [] }), readJson(BOOKINGS_FILE, { items: [] })]);
  return res.json({ slots: schedule.slots || [], occupied: getActiveSlots(bookings.items || []), capacity: INDIVIDUAL_SLOT_CAPACITY });
});

app.get("/api/admin/voucher-products", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Contraseña incorrecta." });
  const language = String(req.query?.lang || "es").toLowerCase().startsWith("ca") ? "ca" : "es";
  return res.json({ items: buildAdminVoucherProducts(language) });
});

app.put("/api/admin/voucher-schedule", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Contraseña incorrecta." });
  const slots = Array.isArray(req.body?.slots) ? req.body.slots : [];
  const normalized = slots.map((slot) => ({ date: String(slot.date || "").slice(0, 10), time: String(slot.time || "").slice(0, 5), enabled: slot.enabled !== false })).filter((slot) => /^\d{4}-\d{2}-\d{2}$/.test(slot.date) && /^\d{2}:\d{2}$/.test(slot.time));
  await writeJson(VOUCHER_SCHEDULE_FILE, { slots: normalized });
  return res.json({ ok: true, slots: normalized });
});

app.post("/api/admin/manual-booking", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Contraseña incorrecta." });
  return withBookingLock(async () => {
    try {
      const { date, time, slug, activityName, customerName, personas } = req.body || {};
      const quantity = Number.parseInt(personas, 10);
      const minPersonas = MIN_PARTY_SIZE_BY_SLUG[slug] || 1;
      if (!date || !time || !slug || !Number.isInteger(quantity) || quantity < minPersonas || quantity > INDIVIDUAL_SLOT_CAPACITY) return res.status(400).json({ error: `Completa horario, actividad y una cantidad entre ${minPersonas} y ${INDIVIDUAL_SLOT_CAPACITY}.` });
      const schedule = await readJson(VOUCHER_SCHEDULE_FILE, { slots: [] });
      if (!(schedule.slots || []).some((slot) => slot.date === date && slot.time === time && slot.enabled !== false)) return res.status(409).json({ error: "Ese horario no está abierto." });
      const bookings = await readJson(BOOKINGS_FILE, { items: [] });
      const key = `${date}|${time}`;
      const occupied = getActiveSlots(bookings.items || [])[key];
      if (occupied?.slug && occupied.slug !== slug) return res.status(409).json({ error: "El turno ya pertenece a otra actividad." });
      if ((occupied?.personas || 0) + quantity > INDIVIDUAL_SLOT_CAPACITY) return res.status(409).json({ error: `Solo quedan ${Math.max(0, INDIVIDUAL_SLOT_CAPACITY - (occupied?.personas || 0))} plazas.` });
      bookings.items.push({ id: uid(), createdAt: new Date().toISOString(), status: "manual", reserva: { nombre: String(customerName || "Venta manual").trim(), email: "", telefono: "", personas: quantity, fecha: date, dateKey: date, horario: time, tipo: activityName || slug, slug, source: "manual" } });
      await writeJson(BOOKINGS_FILE, bookings);
      return res.json({ ok: true, occupied: (occupied?.personas || 0) + quantity, remaining: INDIVIDUAL_SLOT_CAPACITY - (occupied?.personas || 0) - quantity });
    } catch (err) {
      console.error("[api] manual booking error", err);
      return res.status(500).json({ error: "No se pudo registrar la venta manual." });
    }
  });
});

app.get("/api/admin/vouchers", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Contraseña incorrecta." });
  try {
    const vouchers = await readJson(VOUCHERS_FILE, { items: [] });
    const items = (vouchers.items || [])
      .slice()
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .map((item) => ({
        code: item.code,
        voucherId: item.voucherId,
        recipientName: item.recipientName || "",
        giverName: item.giverName || "",
        signature: item.signature || "",
        message: item.message || "",
        email: item.email || "",
        personas: Math.max(1, Number(item.personas) || 1),
        template: item.template || "lima",
        theme: item.theme || "lima",
        source: item.source || "checkout",
        issuedAt: item.issuedAt || item.createdAt || null,
        expiresAt: item.expiresAt || null,
        createdAt: item.createdAt || null,
        redeemedAt: item.redeemedAt || null,
        status: getVoucherStatus(item),
      }));
    return res.json({ items });
  } catch (err) {
    console.error("[api] admin vouchers list error", err);
    return res.status(500).json({ error: "No se pudo cargar vouchers." });
  }
});

app.post("/api/admin/vouchers", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Contraseña incorrecta." });
  try {
    const body = req.body || {};
    const voucherId = clean(body.voucherId, 30);
    const recipientName = clean(body.recipientName, 120);
    const giverName = clean(body.giverName, 120);
    const signature = clean(body.signature, 120);
    const message = clean(body.message, 400);
    const email = clean(body.email, 254);
    const personas = Number.parseInt(body.personas, 10);
    const language = body.language === "ca" ? "ca" : "es";
    const template = Object.hasOwn(VOUCHER_TEMPLATES, body.template) ? body.template : "lima";
    const theme = Object.hasOwn(VOUCHER_THEMES, body.theme) ? body.theme : "lima";

    if (!ADMIN_VOUCHER_IDS.includes(voucherId) || !VOUCHERS[voucherId]) {
      return res.status(400).json({ error: "Selecciona una actividad válida." });
    }
    const minPersonas = voucherActivitySlug(voucherId) === "ceramica-y-vino-granollers" ? 4 : 1;
    if (!Number.isInteger(personas) || personas < minPersonas || personas > INDIVIDUAL_SLOT_CAPACITY) {
      return res.status(400).json({ error: `Este voucher debe ser para entre ${minPersonas} y ${INDIVIDUAL_SLOT_CAPACITY} personas.` });
    }

    const vouchers = await readJson(VOUCHERS_FILE, { items: [] });
    const issuedAt = new Date();
    const expiresAt = addCalendarMonths(issuedAt, 6);
    const code = findUniqueVoucherCode(vouchers.items || []);

    const item = {
      code,
      voucherId,
      recipientName,
      giverName,
      signature,
      message,
      email,
      personas,
      language,
      template,
      theme,
      source: "admin",
      createdAt: issuedAt.toISOString(),
      issuedAt: issuedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      status: "available",
      stripeSessionId: "admin-manual",
    };

    vouchers.items = vouchers.items || [];
    vouchers.items.push(item);
    await writeJson(VOUCHERS_FILE, vouchers);

    return res.json({
      ok: true,
      item: {
        code: item.code,
        voucherId: item.voucherId,
        recipientName: item.recipientName,
        giverName: item.giverName,
        signature: item.signature,
        message: item.message,
        email: item.email,
        personas: item.personas,
        template: item.template,
        theme: item.theme,
        source: item.source,
        issuedAt: item.issuedAt,
        expiresAt: item.expiresAt,
        createdAt: item.createdAt,
        status: "available",
      },
    });
  } catch (err) {
    console.error("[api] admin vouchers create error", err);
    return res.status(500).json({ error: "No se pudo crear el voucher." });
  }
});

app.get("/api/admin/vouchers/:code/pdf", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Contraseña incorrecta." });
  try {
    const code = String(req.params?.code || "").trim().toUpperCase();
    const vouchers = await readJson(VOUCHERS_FILE, { items: [] });
    const voucherItem = (vouchers.items || []).find((item) => item.code === code);
    if (!voucherItem) return res.status(404).json({ error: "Voucher no encontrado." });

    const voucher = VOUCHERS[voucherItem.voucherId];
    if (!voucher) return res.status(404).json({ error: "Plantilla de actividad no encontrada." });

    const pdf = await createVoucherPdf({
      voucher,
      recipientName: voucherItem.recipientName || "",
      giverName: voucherItem.giverName || voucherItem.signature || "",
      message: voucherItem.message || "",
      personas: voucherItem.personas || 1,
      code: voucherItem.code,
      language: voucherItem.language === "ca" ? "ca" : "es",
      template: voucherItem.template || "lima",
      theme: voucherItem.theme || "lima",
      issuedAt: voucherItem.issuedAt ? new Date(voucherItem.issuedAt) : new Date(),
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename=\"voucher-el-taller-${voucherItem.code}.pdf\"`);
    return res.send(pdf);
  } catch (err) {
    console.error("[api] admin voucher pdf error", err);
    return res.status(500).json({ error: "No se pudo generar el PDF." });
  }
});

app.put("/api/admin/manual-capacity", async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "Contraseña incorrecta." });
  return withBookingLock(async () => {
    const { date, time, slug, activityName } = req.body || {};
    const desiredManual = Number.parseInt(req.body?.personas, 10);
    if (!date || !time || !slug || !Number.isInteger(desiredManual) || desiredManual < 0 || desiredManual > INDIVIDUAL_SLOT_CAPACITY) return res.status(400).json({ error: "Datos de aforo no válidos." });
    const bookings = await readJson(BOOKINGS_FILE, { items: [] });
    const key = `${date}|${time}`;
    const nonManual = (bookings.items || []).filter((item) => isActiveBooking(item) && item.status !== "manual" && getSlotKey(item.reserva) === key);
    const occupiedBySales = nonManual.reduce((sum, item) => sum + (Number(item.reserva?.personas) || 1), 0);
    const conflicting = nonManual.find((item) => item.reserva?.slug && item.reserva.slug !== slug);
    if (conflicting) return res.status(409).json({ error: "El turno contiene ventas confirmadas de otra actividad." });
    if (occupiedBySales + desiredManual > INDIVIDUAL_SLOT_CAPACITY) return res.status(409).json({ error: `Ya hay ${occupiedBySales} plazas confirmadas; el máximo es 9.` });
    bookings.items = (bookings.items || []).filter((item) => !(item.status === "manual" && getSlotKey(item.reserva) === key));
    if (desiredManual > 0) bookings.items.push({ id: uid(), createdAt: new Date().toISOString(), status: "manual", reserva: { nombre: "Ajuste manual", email: "", telefono: "", personas: desiredManual, fecha: date, dateKey: date, horario: time, tipo: activityName || slug, slug, source: "manual" } });
    await writeJson(BOOKINGS_FILE, bookings);
    return res.json({ ok: true, occupied: occupiedBySales + desiredManual, remaining: INDIVIDUAL_SLOT_CAPACITY - occupiedBySales - desiredManual });
  });
});

app.post("/api/create-checkout-session", async (req, res) => {
  try {
    const reserva = req.body?.reserva;
    if (!reserva?.slug) {
      return res.status(400).json({ error: "Missing reserva.slug" });
    }

    if (reserva.slug === "taller-ceramica-clases-granollers") {
      return res.status(410).json({ error: "Las clases semanales ya no están disponibles.", code: "ACTIVITY_UNAVAILABLE" });
    }
    const priceId = PRICE_IDS_BY_SLUG[reserva.slug];
    if (!priceId && reserva.slug !== "crea-tu-ceramica-y-decorala") {
      return res.status(400).json({ error: "Unknown activity slug" });
    }
    if (!stripe) return res.status(503).json({ error: "Stripe no está configurado." });

    const booking = await storePendingBooking(reserva, "");
    const origin = req.headers.origin || process.env.PUBLIC_SITE_URL || "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ ...(priceId ? { price: priceId } : { price_data: { currency: "eur", unit_amount: 6000, product_data: { name: "Crea tu pieza · dos sesiones" } } }), quantity: Number(reserva.personas) }],
      customer_email: reserva.email,
      success_url: `${origin}/gracias?reserva=1`,
      cancel_url: `${origin}/reservas?cancelled=1`,
      expires_at: Math.floor(Date.now() / 1000) + BOOKING_HOLD_MINUTES * 60,
      metadata: { bookingId: booking.id, slug: reserva.slug, dateKey: reserva.dateKey, horario: reserva.horario, personas: String(reserva.personas) },
    });
    booking.paymentUrl = session.url;

    return res.json({ url: session.url });
  } catch (err) {
    console.error("[api] create-checkout-session error", err);
    if (["INVALID_BOOKING", "SLOT_NOT_AVAILABLE", "SLOT_ACTIVITY_CONFLICT", "SLOT_CAPACITY_EXCEEDED"].includes(err.code)) {
      return res.status(409).json({ error: err.message, code: err.code });
    }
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
