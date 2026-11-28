import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "VOLUNTEEN — Your free time deserves a side quest",
    template: "%s · VOLUNTEEN",
  },
  description:
    "VOLUNTEEN is a youth-led volunteering platform. Discover Quests, earn achievements, track verified impact and join a community that shows up.",
  applicationName: "VOLUNTEEN",
};

export const viewport: Viewport = {
  themeColor: "#05060b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Space+Grotesk:wght@400;500;600;700&family=Press+Start+2P&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <link
          rel="icon"
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2305060b'/%3E%3Cpath d='M14 28h11l8 24-9 5-13-20z' fill='%2312E7BC'/%3E%3Cpath d='M50 28H39l-8 24 9 5 13-20z' fill='%23FF3C86'/%3E%3Ccircle cx='19' cy='19' r='7' fill='%2312E7BC'/%3E%3Ccircle cx='45' cy='19' r='7' fill='%23FF3C86'/%3E%3C/svg%3E"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
