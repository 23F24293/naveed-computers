import type { Metadata } from "next";
import { Oxanium, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const oxanium = Oxanium({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-oxanium", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-space", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: "Naveed Computers · Admin Command Center",
  description: "Manage products, prebuilt rigs, discounts, coupons, orders, and storefront content.",
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${oxanium.variable} ${spaceGrotesk.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('naveed_admin_theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen overflow-x-hidden">{children}</body>
    </html>
  );
}
