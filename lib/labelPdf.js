import { jsPDF } from 'jspdf';
import { code128B } from './code128.js';

// Renders one J&T-style shipping label per page (100x150mm thermal label size,
// the standard J&T sticker). Layout: sender block, big recipient block, weight,
// booking code + barcode. Generic format — NOT an official J&T template, so it's
// honestly a "counter helper" label, not a courier-issued AWB.

const LABEL_W = 100; // mm
const LABEL_H = 150; // mm
const M = 6; // margin mm

function line(doc, y) {
  doc.setDrawColor(0);
  doc.setLineWidth(0.3);
  doc.line(M, y, LABEL_W - M, y);
}

function wrap(doc, text, maxWidth) {
  return doc.splitTextToSize(text || '', maxWidth);
}

function drawBarcode(doc, code, x, y, width, height) {
  const { bars, modules } = code128B(code);
  const quiet = 10; // module quiet zone each side
  const total = modules + quiet * 2;
  const unit = width / total;
  doc.setFillColor(0);
  for (const b of bars) {
    doc.rect(x + (b.x + quiet) * unit, y, b.w * unit, height, 'F');
  }
}

function drawLabel(doc, o, sender) {
  const cx = LABEL_W / 2;
  let y = M + 4;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('J&T EXPRESS', cx, y, { align: 'center' });
  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Label dibuat oleh counter — bukan AWB resmi', cx, y, { align: 'center' });
  y += 3;
  line(doc, y);
  y += 5;

  // Sender
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('PENGIRIM', M, y);
  doc.setFont('helvetica', 'normal');
  y += 4;
  const senderLines = wrap(doc, `${sender.nama} — ${sender.hp}\n${sender.alamat}`, LABEL_W - 2 * M);
  doc.text(senderLines, M, y);
  y += senderLines.length * 3.6 + 2;
  line(doc, y);
  y += 6;

  // Recipient (the important block — bigger)
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('PENERIMA', M, y);
  y += 5;
  doc.setFontSize(13);
  doc.text(wrap(doc, o.nama, LABEL_W - 2 * M), M, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(o.hp, M, y);
  y += 6;
  doc.setFontSize(10);
  const addr = wrap(doc, o.alamat, LABEL_W - 2 * M);
  doc.text(addr, M, y);
  y += addr.length * 5 + 2;

  if (o.catatan) {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    const cat = wrap(doc, `Isi/Catatan: ${o.catatan}`, LABEL_W - 2 * M);
    doc.text(cat, M, y);
    y += cat.length * 3.6 + 1;
    doc.setFont('helvetica', 'normal');
  }

  // Weight box (bottom area)
  const wy = LABEL_H - 38;
  line(doc, wy - 4);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('BERAT', M, wy + 2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text(o.berat ? `${o.berat} kg` : '____ kg', M + 22, wy + 2);

  // Booking code + barcode
  if (o.kodeBooking) {
    const by = LABEL_H - 26;
    drawBarcode(doc, o.kodeBooking, M, by, LABEL_W - 2 * M, 12);
    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    doc.text(o.kodeBooking, cx, by + 16, { align: 'center' });
  } else {
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('Kode booking: isi manual / tempel resi J&T di sini', cx, LABEL_H - 14, { align: 'center' });
  }
}

export function generateLabelsPdf(orders, sender) {
  const doc = new jsPDF({ unit: 'mm', format: [LABEL_W, LABEL_H] });
  orders.forEach((o, i) => {
    if (i > 0) doc.addPage([LABEL_W, LABEL_H], 'portrait');
    drawLabel(doc, o, sender);
  });
  return doc;
}
