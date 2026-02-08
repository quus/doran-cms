export default function RootNotFound() {
  return (
    <html lang="ko">
      <body style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '6rem', color: '#D4A574', marginBottom: '1rem' }}>404</h1>
          <p style={{ fontSize: '1.25rem', color: '#8B6914' }}>Page not found</p>
          <a href="/" style={{ display: 'inline-block', marginTop: '2rem', padding: '0.75rem 2rem', background: '#D4A574', color: 'white', borderRadius: '0.5rem', textDecoration: 'none' }}>
            Go Home
          </a>
        </div>
      </body>
    </html>
  );
}
