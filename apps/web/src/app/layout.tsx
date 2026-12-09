import type { Metadata, Viewport } from "next";
import { Unbounded, Manrope, Geist_Mono } from "next/font/google";
import { StoreProvider } from "@/context/StoreContext";
import { CartDrawer, MobileDock, SearchModal, ToastBanner } from "@/components/CartDrawer";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-unbounded",
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Naveed Computers | Gaming PCs, Custom Builds & PC Parts in Pakistan",
  description:
    "Custom gaming PCs from Rs 50k to 10 Lac, tested before delivery. Original GPUs, CPUs and components with warranty. Cash on delivery all over Pakistan.",
};

export const viewport: Viewport = {
  themeColor: "#07070f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${unbounded.variable} ${manrope.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var q=new URLSearchParams(location.search).get('theme');var t=(q==='light'||q==='dark')?q:localStorage.getItem('naveed_theme');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t;if(q)localStorage.setItem('naveed_theme',t);}}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen overflow-x-hidden">
        <StoreProvider>
          {children}
          <CartDrawer />
          <SearchModal />
          <ToastBanner />
          <MobileDock />
        </StoreProvider>
      </body>
    </html>
  );
}
