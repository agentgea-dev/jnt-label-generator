// Runnable self-check (no framework): node test.mjs
import assert from 'node:assert';
import { parseOrders, detectDelimiter } from './lib/parseCsv.js';
import { code128B } from './lib/code128.js';

// 1. CSV with quoted comma in address
const csv = `nama,alamat,hp,berat,kode booking
Budi,"Jl. A No. 1, RT 03, Depok",0812,1.5,JT123
Siti,"Jl. B",,0.5,`;
const r = parseOrders(csv);
assert.equal(r.errors.length, 0, 'no header errors');
assert.equal(r.orders.length, 2, 'two orders');
assert.equal(r.orders[0].alamat, 'Jl. A No. 1, RT 03, Depok', 'quoted comma kept');
assert.equal(r.orders[0].kodeBooking, 'JT123');
assert.deepEqual(r.orders[1]._errors, ['HP kosong'], 'row 2 flags empty HP');

// 2. TSV (pasted from Excel) + header aliases
const tsv = `Nama\tAddress\tNo HP\nAndi\tJl C\t0899`;
assert.equal(detectDelimiter(tsv), '\t', 'detect tab');
const r2 = parseOrders(tsv);
assert.equal(r2.orders.length, 1);
assert.equal(r2.orders[0].nama, 'Andi');
assert.equal(r2.orders[0].hp, '0899', 'alias "No HP" -> hp');

// 3. Missing required column
const bad = parseOrders('foo,bar\n1,2');
assert.ok(bad.errors.length > 0, 'reports missing required cols');

// 4. Code128: known checksum. "CODE128" start B(104)+chars; verify bar count > 0
const bc = code128B('JT1234567890');
assert.ok(bc.bars.length > 10, 'barcode has bars');
assert.ok(bc.modules > 0, 'barcode has width');
// every pattern is 11 modules except stop (13); total modules must be (n*11)+2
// values = start + 12 data + checksum + stop => 15 symbols: 14*11 + 13 = 167
assert.equal(bc.modules, 14 * 11 + 13, 'code128 module total correct');

// 5. Escaped quotes
const q = parseOrders('nama,alamat,hp\n"Budi ""B""","Jl X",0812');
assert.equal(q.orders[0].nama, 'Budi "B"', 'escaped quotes');

console.log('OK — all self-checks passed');
