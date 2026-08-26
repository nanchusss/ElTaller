const nodemailer = require("nodemailer");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const VOUCHERS = {
  pinta: { name: "Pinta tu cerámica", priceId: "price_1TNAyIC9ZvrasLvLTWqzab8z", price: "37 €" },
  vino: { name: "Cerámica + vino y picoteo", priceId: "price_1TNAyIC9ZvrasLvLiiit1hBL", price: "47 €" },
  clases: { name: "Clases semanales · Pack de 4", priceId: "price_1TNAyIC9ZvrasLvLOIuayD5u", price: "95 €" },
  privado: { name: "Privatización del taller", priceId: "price_1TNAyIC9ZvrasLvLEZuBiUXq", price: "370 €" },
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

const createVoucherPdf = ({ voucher, recipientName, giverName, message, code }) => new Promise((resolve, reject) => {
  const pdf = new PDFDocument({ size: "A4", margin: 0 });
  const chunks = [];
  pdf.on("data", (chunk) => chunks.push(chunk));
  pdf.on("end", () => resolve(Buffer.concat(chunks)));
  pdf.on("error", reject);

  pdf.rect(0, 0, 595, 842).fill("#f4ecdf");
  const imagePath = path.join(process.cwd(), "public/voucher-floral-2026.png");
  const logoPath = path.join(process.cwd(), "public/logo.png");
  if (fs.existsSync(imagePath)) pdf.image(imagePath, 0, 0, { width: 595, height: 842, cover: [595, 842] });
  pdf.roundedRect(42, 44, 511, 754, 28).fillOpacity(.78).fill("#fffaf3").fillOpacity(1);
  pdf.roundedRect(68, 70, 459, 190, 20).fillOpacity(.83).fill("#173f35").fillOpacity(1);
  if (fs.existsSync(logoPath)) pdf.image(logoPath, 467, 88, { width: 34, height: 34, fit: [34, 34] });
  pdf.fillColor("#d9e7a8").font("Helvetica-Bold").fontSize(9).text("EL TALLER DE AGUAYMANTO · 2026", 96, 101, { characterSpacing: 2 });
  pdf.fillColor("#fff8ed").font("Times-Roman").fontSize(44).text(voucher.name, 96, 158, { width: 370, lineGap: -6 });
  pdf.fillColor("#a77d5b").font("Helvetica-Bold").fontSize(9).text("UN REGALO PARA", 88, 314, { characterSpacing: 2 });
  pdf.fillColor("#173f35").font("Times-Italic").fontSize(44).text(recipientName, 88, 335);
  pdf.fillColor("#cf7046").font("Times-Roman").fontSize(24).text("✦", 460, 345);
  if (message) pdf.fillColor("#5d625d").font("Helvetica-Oblique").fontSize(16).text(`“${message}”`, 88, 425, { width: 420, align: "center", lineGap: 5 });
  pdf.fillColor("#a77d5b").font("Helvetica-Oblique").fontSize(15).text(`Con cariño, ${giverName}`, 88, message ? 500 : 425, { width: 420, align: "center" });
  pdf.moveTo(92, 568).lineTo(503, 568).strokeColor("#d1b59c").lineWidth(.7).stroke();
  pdf.fillColor("#173f35").font("Helvetica-Bold").fontSize(9).text("VOUCHER · " + code, 88, 596, { characterSpacing: 1 });
  pdf.fillColor("#5d625d").font("Helvetica").fontSize(9).text("Experiencia guiada, materiales y coffee corner. Agenda por WhatsApp con este código. Válido 6 meses desde la compra.", 88, 619, { width: 400, lineGap: 3 });
  pdf.roundedRect(82, 706, 431, 42, 21).fillOpacity(.9).fill("#173f35").fillOpacity(1);
  pdf.fillColor("#d9e7a8").font("Helvetica-Bold").fontSize(8.5).text("WHATSAPP +34 683 704 011  ·  @ELTALLER.ARTES  ·  ELTALLER-AGUAYMANTO.COM", 94, 722, { width: 407, align: "center" });
  pdf.end();
});

module.exports = { VOUCHERS, clean, escapeHtml, getMailer, createVoucherPdf };
