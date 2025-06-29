
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { Vazirmatn, Space_Grotesk as SpaceGroteskFont } from 'next/font/google';

const vazirmatn = Vazirmatn({
  subsets: ['latin', 'arabic'],
  variable: '--font-vazirmatn',
  display: 'swap',
});

const spaceGrotesk = SpaceGroteskFont({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NiazFinder - سامانه درخواست نیاز',
  description: 'محلی برای ثبت درخواست نیازمندی های شما',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head>
        {/* Google Font <link> tags removed, handled by next/font */}
      </head>
      <body className="font-body antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const mql = window.matchMedia('(prefers-color-scheme: dark)');

                function applyTheme(e) {
                  if (e.matches) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                }

                // Apply theme on initial load
                applyTheme(mql);

                // Listen for changes in the media query
                mql.addEventListener('change', applyTheme);
              })();
            `,
          }}
        />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
