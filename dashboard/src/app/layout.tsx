import type { Metadata } from "next";
import "./globals.css";
import { MobileNav, Sidebar } from "@/components/Nav";

export const metadata: Metadata = {
  title: "N-HIP Dashboard — Nigeria Humanitarian Intelligence Platform",
  description:
    "Live humanitarian dashboard for Nigeria: people in need, displacement, operational presence and response gaps, from UN OCHA HDX HAPI data via Supabase.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{document.documentElement.classList.toggle('dark',localStorage.getItem('nhip-theme')==='dark')}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="min-w-0 flex-1 pb-20 lg:pb-8">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</div>
          </main>
        </div>
        <MobileNav />
      </body>
    </html>
  );
}
