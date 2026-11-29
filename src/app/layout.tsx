import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Inter, JetBrains_Mono, Reem_Kufi } from "next/font/google";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-arabic",
});
// display face for titles: a Kufi with the geometry of map lettering
const display = Reem_Kufi({ subsets: ["arabic"], weight: ["500", "600", "700"], variable: "--font-display-ar" });
const latin = Inter({ subsets: ["latin"], variable: "--font-latin" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code" });

export const metadata: Metadata = {
  title: "مسلك — مهارات مثبتة بالأدلة ومشاريع حقيقية",
  description: "منصة تحوّل تعلّم الطالب إلى مهارات مثبتة بالأدلة، وتطابقه مع مشاريع شركات مدفوعة.",
};

// Applies the saved theme before paint to avoid a flash.
const themeScript = `try{var t=localStorage.getItem('maslak-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" data-theme="light" suppressHydrationWarning
      className={`${arabic.variable} ${display.variable} ${latin.variable} ${code.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
