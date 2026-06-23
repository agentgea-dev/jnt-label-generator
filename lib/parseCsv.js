// Minimal CSV/TSV parser. Handles quoted fields, escaped quotes ("") and
// commas/newlines inside quotes. Auto-detects comma vs tab delimiter from the
// header line. No dependency — input is small (counter orders), correctness > speed.
// ponytail: no streaming/locale-number parsing. Add when files exceed ~10k rows.

export function detectDelimiter(text) {
  const firstLine = text.split(/\r?\n/, 1)[0] || '';
  const tabs = (firstLine.match(/\t/g) || []).length;
  const commas = (firstLine.match(/,/g) || []).length;
  return tabs > commas ? '\t' : ',';
}

export function parseDelimited(text, delimiter) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const d = delimiter || detectDelimiter(text);

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === d) {
      row.push(field); field = '';
    } else if (c === '\n') {
      row.push(field); field = '';
      rows.push(row); row = [];
    } else if (c === '\r') {
      // ignore; handled by \n
    } else {
      field += c;
    }
  }
  // trailing field/row
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

const FIELD_ALIASES = {
  nama: ['nama', 'name', 'penerima', 'nama penerima', 'recipient'],
  alamat: ['alamat', 'address', 'alamat lengkap', 'addr'],
  hp: ['hp', 'no hp', 'telepon', 'telp', 'phone', 'no telp', 'nomor hp', 'wa'],
  berat: ['berat', 'weight', 'berat (kg)', 'kg'],
  kodeBooking: ['kode booking', 'booking', 'resi', 'awb', 'kode', 'booking code'],
  catatan: ['catatan', 'note', 'notes', 'keterangan', 'isi paket', 'item'],
};

function matchHeader(h) {
  const norm = h.trim().toLowerCase();
  for (const [key, aliases] of Object.entries(FIELD_ALIASES)) {
    if (aliases.includes(norm)) return key;
  }
  return null;
}

// Returns { orders: [{nama,alamat,hp,berat,kodeBooking,catatan}], headerMap, errors }
export function parseOrders(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return { orders: [], headerMap: {}, errors: [] };

  const delimiter = detectDelimiter(trimmed);
  const rows = parseDelimited(trimmed, delimiter);
  if (rows.length === 0) return { orders: [], headerMap: {}, errors: [] };

  const header = rows[0];
  const headerMap = {};
  header.forEach((h, idx) => {
    const key = matchHeader(h);
    if (key && headerMap[key] === undefined) headerMap[key] = idx;
  });

  const errors = [];
  const required = ['nama', 'alamat', 'hp'];
  const missing = required.filter((k) => headerMap[k] === undefined);
  if (missing.length) {
    errors.push(
      `Kolom wajib tidak ditemukan: ${missing.join(', ')}. ` +
        `Header terbaca: ${header.join(' | ')}`
    );
    return { orders: [], headerMap, errors };
  }

  const get = (row, key) =>
    headerMap[key] !== undefined ? (row[headerMap[key]] || '').trim() : '';

  const orders = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const o = {
      nama: get(row, 'nama'),
      alamat: get(row, 'alamat'),
      hp: get(row, 'hp'),
      berat: get(row, 'berat'),
      kodeBooking: get(row, 'kodeBooking'),
      catatan: get(row, 'catatan'),
    };
    if (!o.nama && !o.alamat && !o.hp) continue;
    const rowErrors = [];
    if (!o.nama) rowErrors.push('nama kosong');
    if (!o.alamat) rowErrors.push('alamat kosong');
    if (!o.hp) rowErrors.push('HP kosong');
    o._row = i + 1;
    o._errors = rowErrors;
    orders.push(o);
  }
  return { orders, headerMap, errors };
}
