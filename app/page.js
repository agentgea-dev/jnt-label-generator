'use client';

import { useState, useMemo, useEffect } from 'react';
import { parseOrders } from '@/lib/parseCsv';
import { generateLabelsPdf } from '@/lib/labelPdf';

const FREE_LIMIT = 10; // labels/day on free tier
const SAMPLE = `nama,alamat,hp,berat,kode booking,catatan
Budi Santoso,"Jl. Melati No. 12, RT 03/RW 05, Kel. Sukamaju, Depok, Jawa Barat 16415",081234567890,1.5,JT1234567890,Sepatu ukuran 42
Siti Aminah,"Perumahan Griya Asri Blok C2 No.8, Bekasi Timur 17111",085711122233,0.5,JT9988776655,Kerudung 2pcs
Andi Wijaya,"Jl. Diponegoro No. 45, Semarang Tengah, Jawa Tengah",087812341234,2,,Powerbank`;

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function readUsage() {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = JSON.parse(localStorage.getItem('jnt_usage') || '{}');
    return raw.date === getToday() ? raw.count || 0 : 0;
  } catch {
    return 0;
  }
}

function writeUsage(count) {
  try {
    localStorage.setItem('jnt_usage', JSON.stringify({ date: getToday(), count }));
  } catch {}
}

export default function Home() {
  const [text, setText] = useState('');
  const [sender, setSender] = useState({ nama: '', hp: '', alamat: '' });
  const [usage, setUsage] = useState(0);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setUsage(readUsage());
  }, []);

  const parsed = useMemo(() => parseOrders(text), [text]);
  const validOrders = parsed.orders.filter((o) => o._errors.length === 0);
  const remaining = Math.max(0, FREE_LIMIT - usage);

  function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setText(String(reader.result || ''));
    reader.readAsText(file);
  }

  function handleGenerate() {
    setMsg('');
    if (validOrders.length === 0) {
      setMsg('Tidak ada baris valid untuk dicetak.');
      return;
    }
    if (!sender.nama || !sender.alamat || !sender.hp) {
      setMsg('Lengkapi data pengirim dulu (nama, HP, alamat).');
      return;
    }
    if (validOrders.length > remaining) {
      setMsg(
        `Batas gratis ${FREE_LIMIT} label/hari. Sisa hari ini: ${remaining}. ` +
          `Kurangi baris atau upgrade (stub MVP).`
      );
      return;
    }
    const doc = generateLabelsPdf(validOrders, sender);
    doc.save(`label-jnt-${getToday()}.pdf`);
    const newUsage = usage + validOrders.length;
    setUsage(newUsage);
    writeUsage(newUsage);
    setMsg(`${validOrders.length} label dibuat. Sisa gratis hari ini: ${Math.max(0, FREE_LIMIT - newUsage)}.`);
  }

  const card = { background: '#fff', borderRadius: 10, padding: 18, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', marginBottom: 16 };
  const inp = { width: '100%', padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: 14, boxSizing: 'border-box' };
  const lbl = { fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4, marginTop: 8 };

  return (
    <main style={{ maxWidth: 880, margin: '0 auto', padding: '24px 16px' }}>
      <header style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 24 }}>Generator Label J&amp;T Massal</h1>
        <p style={{ margin: '6px 0 0', color: '#555', fontSize: 14 }}>
          Tempel atau upload CSV pesanan → cetak label massal jadi PDF. Tanpa login, tanpa server, data tidak dikirim ke mana-mana.
        </p>
      </header>

      <div style={card}>
        <strong style={{ fontSize: 14 }}>1. Data pengirim (sekali isi)</strong>
        <label style={lbl}>Nama / Toko</label>
        <input style={inp} value={sender.nama} onChange={(e) => setSender({ ...sender, nama: e.target.value })} placeholder="Counter J&T Aji" />
        <label style={lbl}>No. HP</label>
        <input style={inp} value={sender.hp} onChange={(e) => setSender({ ...sender, hp: e.target.value })} placeholder="0812..." />
        <label style={lbl}>Alamat</label>
        <textarea style={{ ...inp, minHeight: 50 }} value={sender.alamat} onChange={(e) => setSender({ ...sender, alamat: e.target.value })} placeholder="Alamat counter / gudang" />
      </div>

      <div style={card}>
        <strong style={{ fontSize: 14 }}>2. Tempel pesanan (CSV / dari Excel)</strong>
        <p style={{ fontSize: 12, color: '#666', margin: '6px 0' }}>
          Kolom wajib: <code>nama, alamat, hp</code>. Opsional: <code>berat, kode booking, catatan</code>. Tempel langsung dari Excel/Sheets (tab) atau CSV.
        </p>
        <textarea
          style={{ ...inp, minHeight: 140, fontFamily: 'monospace', fontSize: 12 }}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="nama,alamat,hp,berat,kode booking,catatan"
        />
        <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
          <label style={{ ...btnStyle('#eee', '#222'), cursor: 'pointer' }}>
            Upload CSV
            <input type="file" accept=".csv,.tsv,.txt" onChange={onFile} style={{ display: 'none' }} />
          </label>
          <button style={btnStyle('#eee', '#222')} onClick={() => setText(SAMPLE)}>Isi contoh</button>
          <button style={btnStyle('#eee', '#222')} onClick={() => setText('')}>Kosongkan</button>
        </div>
      </div>

      {parsed.errors.length > 0 && (
        <div style={{ ...card, background: '#fff4f4', border: '1px solid #f3c2c2' }}>
          {parsed.errors.map((e, i) => (
            <div key={i} style={{ color: '#a11', fontSize: 13 }}>{e}</div>
          ))}
        </div>
      )}

      {parsed.orders.length > 0 && (
        <div style={card}>
          <strong style={{ fontSize: 14 }}>3. Pratinjau ({validOrders.length} valid / {parsed.orders.length} baris)</strong>
          <div style={{ overflowX: 'auto', marginTop: 10 }}>
            <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 12 }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd' }}>
                  <th style={th}>#</th><th style={th}>Nama</th><th style={th}>HP</th><th style={th}>Alamat</th><th style={th}>Berat</th><th style={th}>Booking</th>
                </tr>
              </thead>
              <tbody>
                {parsed.orders.map((o, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #eee', background: o._errors.length ? '#fff4f4' : 'transparent' }}>
                    <td style={td}>{i + 1}</td>
                    <td style={td}>{o.nama || <em style={{ color: '#a11' }}>—</em>}</td>
                    <td style={td}>{o.hp || <em style={{ color: '#a11' }}>—</em>}</td>
                    <td style={{ ...td, maxWidth: 240 }}>{o.alamat || <em style={{ color: '#a11' }}>—</em>}</td>
                    <td style={td}>{o.berat || '—'}</td>
                    <td style={td}>{o.kodeBooking || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div style={{ ...card, position: 'sticky', bottom: 0 }}>
        <div style={{ fontSize: 13, marginBottom: 10, color: '#555' }}>
          Sisa kuota gratis hari ini: <strong>{remaining}</strong> / {FREE_LIMIT} label.
        </div>
        <button
          style={btnStyle('#e0001a', '#fff', validOrders.length === 0)}
          disabled={validOrders.length === 0}
          onClick={handleGenerate}
        >
          Cetak {validOrders.length} label PDF
        </button>
        {msg && <div style={{ marginTop: 10, fontSize: 13, color: '#333' }}>{msg}</div>}
      </div>

      <footer style={{ fontSize: 11, color: '#888', textAlign: 'center', marginTop: 8, lineHeight: 1.5 }}>
        Format label generik untuk bantu counter, bukan AWB resmi J&amp;T. Tempel/scan kode booking resmi dari sistem J&amp;T untuk pengiriman valid.
        <br />Semua proses di browser — data tidak diunggah.
      </footer>
    </main>
  );
}

function btnStyle(bg, color, disabled) {
  return {
    background: disabled ? '#ccc' : bg,
    color,
    border: 'none',
    borderRadius: 6,
    padding: '10px 16px',
    fontSize: 14,
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
  };
}

const th = { padding: '6px 8px', fontWeight: 600 };
const td = { padding: '6px 8px', verticalAlign: 'top' };
