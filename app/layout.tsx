import type { ReactNode } from "react";
import { Fraunces } from "next/font/google";
import Providers from "./providers";
import "./globals.css";
import "./joby.css";
import "./joby-v4.css";
import "./landing.css";
import "./legal.css";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const title = "MyJoby: find your next job, free";
const description =
  "MyJoby finds jobs in Canada and the United States that match your resume, then helps you write the resume, cover letter and follow-up. Free and open source.";

export const metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || "https://myjoby.vercel.app"),
  title,
  description,
  openGraph: { title, description, siteName: "MyJoby", type: "website" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={display.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
