import "./globals.css";

export const metadata = {
  title: "AgniDrishti — Satellite-Based Environmental Monitoring & Incident Management",
  description: "Academic project prototype for satellite observations of suspected crop-burning hotspots, field verification, incident assignment, and environmental monitoring across Punjab, India.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#F3F6F9] text-[#152E45]">
        {children}
      </body>
    </html>
  );
}
