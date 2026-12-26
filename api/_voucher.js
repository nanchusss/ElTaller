const nodemailer = require("nodemailer");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const VOUCHERS = {
  "dos-sesiones": { name: "Crea tu cerámica y decórala", nameCa: "Crea la teva ceràmica i decora-la", description: "Una experiencia de dos clases: en la primera crearás tu pieza de cerámica y en la segunda la decorarás a tu manera.", descriptionCa: "Una experiència de dues classes: a la primera crearàs la teva peça de ceràmica i a la segona la decoraràs al teu gust.", specificCondition: "Incluye dos sesiones en turno abierto, materiales y una plaza por sesión.", specificConditionCa: "Inclou dues sessions en torn obert, materials i una plaça per sessió.", amount: 6000, price: "60 €" },
  pinta: { name: "Pinta tu cerámica", nameCa: "Pinta la teva ceràmica", description: "Una experiencia creativa para elegir una pieza de cerámica, diseñarla y pintarla a tu manera. Nosotras nos encargaremos del esmaltado y la cocción.", descriptionCa: "Una experiència creativa per triar una peça de ceràmica, dissenyar-la i pintar-la al teu gust. Nosaltres ens encarregarem de l'esmaltat i la cocció.", specificCondition: "Incluye una sesión en turno abierto, materiales y una pieza para pintar.", specificConditionCa: "Inclou una sessió en torn obert, materials i una peça per pintar.", priceId: "price_1TNAyIC9ZvrasLvLTWqzab8z", price: "37 €" },
  vino: { name: "Cerámica + vino y picoteo", nameCa: "Ceràmica + vi i pica-pica", description: "Una sesión creativa para pintar cerámica mientras compartes vino y picoteo en un ambiente relajado.", descriptionCa: "Una sessió creativa per pintar ceràmica mentre comparteixes vi i pica-pica en un ambient relaxat.", specificCondition: "Incluye una sesión, materiales y el formato de vino y picoteo de la actividad.", specificConditionCa: "Inclou una sessió, materials i el format de vi i pica-pica de l'activitat.", priceId: "price_1TNAyIC9ZvrasLvLiiit1hBL", price: "47 €" },
  clases: { available: false, name: "Clases semanales · Pack de 4", nameCa: "Classes setmanals · Pack de 4", description: "Cuatro clases guiadas para descubrir la arcilla, aprender técnicas cerámicas y desarrollar un proyecto propio.", descriptionCa: "Quatre classes guiades per descobrir l'argila, aprendre tècniques ceràmiques i desenvolupar un projecte propi.", specificCondition: "Incluye 4 clases semanales del pack, con materiales y acompañamiento en el proceso.", specificConditionCa: "Inclou 4 classes setmanals del pack, amb materials i acompanyament en el procés.", priceId: "price_1TNAyIC9ZvrasLvLOIuayD5u", price: "95 €" },
  privado: { name: "Privatización del taller", description: "El estudio en exclusiva para un grupo de hasta diez personas, con una experiencia cerámica guiada y personalizada.", descriptionCa: "L'estudi en exclusiva per a un grup de fins a deu persones, amb una experiència ceràmica guiada i personalitzada.", priceId: "price_1TNAyIC9ZvrasLvLEZuBiUXq", price: "370 €" },
};
const VOUCHER_TEMPLATES = {
  lima: "voucher-lima-modern.png",
  floral: "voucher-floral-2026.png",
  "azul-acuarela": "assets/ .jpg",
  "azul-aves": "assets/ -2.jpg",
  "rosa-peonias": "assets/ -3.jpg",
  "rosa-arco": "assets/ -4.jpg",
  "azul-arco": "assets/ -5.jpg",
  "azul-esquinas": "assets/ -6.jpg",
};
const VOUCHER_THEMES = {
  lima: { accent: "#697d54", soft: "#879272", line: "#b9c5a7", pattern: "#71885b", link: "#cf7046" },
  terracota: { accent: "#a9533f", soft: "#bd725c", line: "#dfb6a8", pattern: "#b96852", link: "#a9533f" },
  rosa: { accent: "#a34a68", soft: "#bd718a", line: "#e0b6c4", pattern: "#b65a77", link: "#a34a68" },
  azul: { accent: "#346f86", soft: "#5c92a4", line: "#b5d1da", pattern: "#52899b", link: "#346f86" },
};

const clean = (value, length = 180) => String(value || "").trim().slice(0, length);
const escapeHtml = (value) => clean(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));

const getMailer = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
};

const addCalendarMonths = (input, months) => {
  const date = new Date(input);
  const day = date.getUTCDate();
  const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
};

const formatVoucherDate = (date) => new Intl.DateTimeFormat("es-ES", { timeZone: "UTC", day: "2-digit", month: "2-digit", year: "numeric" }).format(date);

const createVoucherPdf = ({ voucher, recipientName, giverName, message, code, personas = 1, language = "es", issuedAt = new Date(), template = "lima", theme = "lima" }) => new Promise((resolve, reject) => {
  const isCatalan = language === "ca";
  const voucherName = isCatalan ? (voucher.nameCa || voucher.name) : voucher.name;
  const description = isCatalan ? (voucher.descriptionCa || voucher.description) : voucher.description;
  const issueDate = new Date(issuedAt);
  const expiryDate = addCalendarMonths(issueDate, 6);
  const colors = VOUCHER_THEMES[theme] || VOUCHER_THEMES.lima;
  const pdf = new PDFDocument({ size: "A4", margin: 0 });
  const chunks = [];
  pdf.on("data", (chunk) => chunks.push(chunk));
  pdf.on("end", () => resolve(Buffer.concat(chunks)));
  pdf.on("error", reject);

  pdf.rect(0, 0, 595, 842).fill("#f5f1e7");
  const imagePath = path.join(process.cwd(), "public", VOUCHER_TEMPLATES[template] || VOUCHER_TEMPLATES.lima);
  const logoCandidates = [
    path.join(process.cwd(), "public/logo.png"),
    path.join(process.cwd(), "src/Components/Home/Images/ELTALLERLOGO.png"),
  ];
  const logoPath = logoCandidates.find((candidate) => fs.existsSync(candidate));
  if (fs.existsSync(imagePath)) pdf.image(imagePath, 0, 0, { width: 595, height: 842, cover: [595, 842] });
  pdf.roundedRect(46, 38, 503, 766, 14).fillOpacity(.94).fill("#fffdf7").fillOpacity(1);
  for (let x = 62; x < 535; x += 42) pdf.rect(x, 54, 20, 734).fillOpacity(.025).fill(colors.pattern);
  pdf.fillOpacity(1);

  if (logoPath) pdf.image(logoPath, 455, 60, { width: 56, height: 56, fit: [56, 56] });
  else {
    pdf.circle(483, 88, 26).fill("#f3f3ef");
    pdf.fillColor("#173f35").font("Helvetica-Bold").fontSize(8).text("EL TALLER", 460, 84, { width: 46, align: "center" });
  }
  pdf.fillColor(colors.accent).font("Helvetica-Bold").fontSize(8).text(isCatalan ? "BO REGAL" : "BONO REGALO", 82, 66, { characterSpacing: 2.2 });
  pdf.fillColor("#173f35").font("Times-Roman").fontSize(25).text("EL TALLER", 82, 84, { characterSpacing: .4 });
  pdf.moveTo(82, 124).lineTo(513, 124).strokeColor(colors.line).lineWidth(.7).stroke();

  const activitySize = voucherName.length > 32 ? 31 : voucherName.length > 22 ? 36 : 41;
  pdf.fillColor("#173f35").font("Times-Roman").fontSize(activitySize).text(voucherName, 82, 145, { width: 431, lineGap: -3 });
  const activityBottom = pdf.y;
  pdf.fillColor("#556052").font("Helvetica").fontSize(10.5).text(description, 82, activityBottom + 10, { width: 420, lineGap: 3 });
  const dedicationTop = Math.max(292, pdf.y + 25);

  if (recipientName) {
    pdf.fillColor(colors.soft).font("Helvetica-Bold").fontSize(8).text(isCatalan ? "PER A:" : "PARA:", 82, dedicationTop, { characterSpacing: 1.6 });
    pdf.fillColor("#173f35").font("Times-Italic").fontSize(31).text(recipientName, 82, dedicationTop + 15, { width: 420 });
  }
  let messageTop = recipientName ? dedicationTop + 65 : dedicationTop;
  if (message) {
    pdf.fillColor(colors.soft).font("Helvetica-Bold").fontSize(8).text(isCatalan ? "UNA DEDICATÒRIA PER A TU" : "UNA DEDICATORIA PARA TI", 82, messageTop, { characterSpacing: 1.4 });
    const messageSize = message.length > 260 ? 11 : message.length > 150 ? 12.5 : 14;
    pdf.fillColor("#4f574d").font("Times-Italic").fontSize(messageSize).text(message, 82, messageTop + 18, { width: 420, lineGap: 4, height: 88, ellipsis: false });
    messageTop += Math.min(88, pdf.y - messageTop) + 19;
  }
  pdf.fillColor(colors.soft).font("Helvetica-Bold").fontSize(8).text(isCatalan ? "DE:" : "DE:", 82, messageTop, { characterSpacing: 1.6 });
  if (giverName) pdf.fillColor("#173f35").font("Times-Italic").fontSize(17).text(giverName, 112, messageTop - 5, { width: 250 });
  else pdf.moveTo(112, messageTop + 8).lineTo(300, messageTop + 8).strokeColor("#aab49a").lineWidth(.6).stroke();

  const adminTop = Math.max(505, messageTop + 38);
  pdf.moveTo(82, adminTop).lineTo(513, adminTop).strokeColor(colors.line).lineWidth(.7).stroke();
  pdf.fillColor(colors.soft).font("Helvetica-Bold").fontSize(7.5).text(isCatalan ? "DATA D'EMISSIÓ" : "FECHA DE EMISIÓN", 82, adminTop + 16, { characterSpacing: 1 });
  pdf.fillColor("#173f35").font("Helvetica").fontSize(10).text(formatVoucherDate(issueDate), 82, adminTop + 29);
  pdf.fillColor(colors.soft).font("Helvetica-Bold").fontSize(7.5).text(isCatalan ? "VÀLID FINS AL" : "VÁLIDO HASTA", 205, adminTop + 16, { characterSpacing: 1 });
  pdf.fillColor("#173f35").font("Helvetica").fontSize(10).text(formatVoucherDate(expiryDate), 205, adminTop + 29);
  pdf.fillColor(colors.soft).font("Helvetica-Bold").fontSize(7.5).text(isCatalan ? "CODI DEL BO" : "CÓDIGO DE BONO", 350, adminTop + 16, { characterSpacing: 1 });
  pdf.fillColor("#173f35").font("Helvetica-Bold").fontSize(10).text(code, 350, adminTop + 29);

  const conditionsTop = adminTop + 62;
  pdf.fillColor(colors.accent).font("Helvetica-Bold").fontSize(8).text(isCatalan ? "CONDICIONS DEL BO" : "CONDICIONES DEL BONO", 82, conditionsTop, { characterSpacing: 1.5 });
  const baseConditions = isCatalan ? [
    "Vàlid durant 6 mesos des de la data d'emissió.", "Cal reserva prèvia i està subjecta a disponibilitat.", "Cal presentar el bo el dia de l'activitat.", "Correspon exclusivament a l'activitat indicada.", "No es pot bescanviar per diners.", "Un cop superada la data de venciment, deixarà de ser vàlid."
  ] : [
    "Válido durante 6 meses desde la fecha de emisión.", "Es necesaria reserva previa y está sujeta a disponibilidad.", "El bono debe presentarse el día de la actividad.", "Corresponde exclusivamente a la actividad indicada.", "No es canjeable por dinero.", "Una vez superada la fecha de vencimiento, dejará de ser válido."
  ];
  const partySize = Math.max(1, Number.parseInt(personas, 10) || 1);
  baseConditions.unshift(isCatalan ? `Vàlid per a ${partySize} ${partySize === 1 ? "persona" : "persones"}.` : `Válido para ${partySize} ${partySize === 1 ? "persona" : "personas"}.`);
  const specific = isCatalan ? voucher.specificConditionCa : voucher.specificCondition;
  if (specific) baseConditions.splice(2, 0, specific);
  pdf.fillColor("#4f574d").font("Helvetica").fontSize(7.8).text(baseConditions.map((item) => `• ${item}`).join("\n"), 82, conditionsTop + 16, { width: 420, lineGap: 2 });

  pdf.fillColor(colors.accent).font("Helvetica-Bold").fontSize(8.5).text(isCatalan ? "RESERVA EL TEU BO" : "RESERVA TU BONO", 82, 735, { characterSpacing: 1.2 });
  pdf.fillColor(colors.link).font("Helvetica-Bold").fontSize(9).text("eltaller-aguaymanto.com/reservar-voucher", 82, 750, { link: "https://eltaller-aguaymanto.com/reservar-voucher", underline: true });
  pdf.fillColor("#173f35").font("Helvetica").fontSize(7.5).text("@ELTALLER.ARTES  ·  +34 683 704 011  ·  ELTALLER-AGUAYMANTO.COM", 82, 778, { width: 431, align: "right" });
  pdf.end();
});

module.exports = { VOUCHERS, VOUCHER_TEMPLATES, VOUCHER_THEMES, clean, escapeHtml, getMailer, createVoucherPdf, addCalendarMonths };
