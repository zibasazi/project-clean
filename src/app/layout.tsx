
import type {Metadata} from 'next';
import './globals.css';
import '../styles/responsive.css';
import { Toaster } from "@/components/ui/toaster";
import { Vazirmatn, Space_Grotesk as SpaceGroteskFont } from 'next/font/google';
import { AuthProvider } from '@/contexts/AuthContext';
import { FilterProvider } from '@/contexts/FilterContext';
import { BusinessFilterProvider } from '@/contexts/BusinessFilterContext';
import { AuthModalProvider } from '@/contexts/AuthModalContext';
import { AuthModal } from '@/components/auth-modal';
import { ThemeProvider } from '@/contexts/theme-provider';
import { BGPattern } from '@/components/ui/bg-pattern';
import { TooltipProvider } from '@/components/ui/tooltip';
import { getThemeSettings } from './actions';
// import { FcmInitializer } from '@/components/fcm-initializer';
// import { InstallPwaButton } from '@/components/install-pwa-button';
// import { ChatProvider } from '@/contexts/ChatContext';
import { NavigationProvider } from '@/contexts/NavigationContext';
import { MainLayout } from '@/components/layouts/main-layout';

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
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'NiazFinder',
  },
  icons: {
    apple: '/icons/icon-180.png',
  },
};

export default async function RootLayout({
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

  // Removed getThemeSettings call to prevent server-side crash when env vars are not set.
  // The default theme from globals.css will be used. Dynamic theming can be added client-side later.
  const themeStyle = {};

  return (
    <html 
        lang="fa" 
        dir="rtl" 
        className={`${vazirmatn.variable} ${spaceGrotesk.variable}`} 
        suppressHydrationWarning
        style={themeStyle as React.CSSProperties}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteSchema) }}
        />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delayDuration={100}>
            <AuthProvider>
                <AuthModalProvider>
                  <FilterProvider>
                    <BusinessFilterProvider>
                        {/* <ChatProvider> */}
                            <NavigationProvider>
                                <div className="relative">
                                    <BGPattern variant="dots" size={40} fill="hsl(var(--border))" mask="fade-y" className="opacity-50 fixed" />
                                    <MainLayout>
                                      {children}
                                    </MainLayout>
                                </div>
                                <Toaster />
                                <AuthModal />
                                {/* <InstallPwaButton /> */}
                                {/* <FcmInitializer /> */}
                            </NavigationProvider>
                        {/* </ChatProvider> */}
                    </BusinessFilterProvider>
                  </FilterProvider>
                </AuthModalProvider>
            </AuthProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
