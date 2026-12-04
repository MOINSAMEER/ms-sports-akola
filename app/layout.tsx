import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MS Sports Akola | Cricket Gear for the Game",
  description:
    "Explore cricket bats, tennis balls, apparel and match day essentials at MS Sports Akola. Enquire directly with our local team.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
