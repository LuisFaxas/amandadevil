import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Westwood Archive Studio",
  description:
    "A local-first planning dashboard for a Vivienne Westwood collection try-on / fashion archive video essay.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 lg:ml-72">
            <div className="mx-auto max-w-7xl px-5 py-8 md:px-10 md:py-12">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
