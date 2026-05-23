import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ishanya Tripathi — C.O.R.E Ecosystem",
  description: "Building systems that blur the boundary between humans and technology.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
