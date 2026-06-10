import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "AASRA Web",
  description: "AASRA minimal web UI",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="min-h-dvh bg-background text-text">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}


