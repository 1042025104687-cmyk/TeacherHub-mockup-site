import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Enda's English Notes | Leaving Cert & Junior Cycle Revision",
    template: "%s | Enda's English Notes",
  },
  description:
    "Essential English revision notes for Leaving Cert and Junior Cycle students. Created by an experienced SEC examiner. Free, clear and exam-focused.",
  keywords: [
    "Leaving Cert English",
    "Junior Cycle English",
    "Leaving Cert revision notes",
    "English notes Ireland",
    "SEC examiner notes",
    "comparative study",
    "poetry notes",
    "Paper 1 English",
  ],
  openGraph: {
    siteName: "Enda's English Notes",
    type: "website",
    locale: "en_IE",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IE" data-scroll-behavior="smooth">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📚</text></svg>" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
