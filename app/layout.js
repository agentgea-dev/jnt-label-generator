export const metadata = {
  title: 'Generator Label J&T Massal',
  description: 'Upload/paste pesanan, cetak label J&T massal jadi PDF. Tanpa login, tanpa server.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', background: '#f4f5f7', color: '#1a1a1a' }}>
        {children}
      </body>
    </html>
  );
}
