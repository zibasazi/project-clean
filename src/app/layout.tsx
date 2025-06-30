
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { Vazirmatn, Space_Grotesk as SpaceGroteskFont } from 'next/font/google';
import { AuthProvider } from '@/contexts/AuthContext';
import { FilterProvider } from '@/contexts/FilterContext';
import { Header } from '@/components/header';
import { AuthModalProvider } from '@/contexts/AuthModalContext';
import { AuthModal } from '@/components/auth-modal';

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
  title: {
    template: '%s | نیازفایندر',
    default: 'نیازفایندر | سامانه هوشمند ثبت و یافتن نیازمندی‌ها',
  },
  description: 'در نیازفایندر به راحتی نیازمندی‌های خود را ثبت کنید و یا خدمات و کالاهای مورد نیاز دیگران را بیابید. از املاک و خودرو تا خدمات و استخدام.',
  keywords: ['نیازمندی', 'آگهی', 'استخدام', 'املاک', 'خودرو', 'خدمات', 'خرید', 'فروش', 'ایران'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const webSiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "نیازفایندر",
    "url": "https://niazfinder.firebaseapp.com", // This should be your production URL
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://niazfinder.firebaseapp.com/?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head>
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
                applyTheme(mql);
                mql.addEventListener('change', applyTheme);
              })();
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
        />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
          <AuthModalProvider>
            <FilterProvider>
              <div className="relative flex min-h-screen flex-col">
                <Header />
                <main className="flex-1">{children}</main>
              </div>
              <Toaster />
              <AuthModal />
            </FilterProvider>
          </AuthModalProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
