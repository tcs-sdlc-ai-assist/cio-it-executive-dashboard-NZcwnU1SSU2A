import './globals.css';
import StoreProvider from '../src/providers/StoreProvider';
import ThemeProvider from '../src/providers/ThemeProvider';

export const metadata = {
  title: process.env.NEXT_PUBLIC_APP_TITLE || 'CIO IT Executive Dashboard',
  description: 'CIO IT Executive Dashboard — Key performance indicators, financial overview, vendor spend, supplier analysis, transformation programs, and manpower cost tracking for Canon India IT leadership.',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main-content"
          style={{
            position: 'absolute',
            top: '-100%',
            left: '0',
            padding: '8px 16px',
            backgroundColor: '#C4161C',
            color: '#FFFFFF',
            fontSize: '0.875rem',
            fontWeight: '600',
            textDecoration: 'none',
            zIndex: 701,
            borderRadius: '0 0 4px 0',
          }}
          onFocus={(e) => {
            e.currentTarget.style.top = '0';
          }}
          onBlur={(e) => {
            e.currentTarget.style.top = '-100%';
          }}
        >
          Skip to main content
        </a>
        <StoreProvider>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </StoreProvider>
      </body>
    </html>
  );
}