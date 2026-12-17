import "@fontsource-variable/caveat";
import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/dm-sans";
import "./globals.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
