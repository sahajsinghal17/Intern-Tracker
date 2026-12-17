import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Intern Tracker — Field Journal",
  description:
    "A personal training journal for competitive programming, DSA, deep learning, and development.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
