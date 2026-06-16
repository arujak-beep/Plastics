import "./globals.css";

export const metadata = {
  title: "Plastic Degradation Explorer | The Ground Truth",
  description:
    "Five fundamentally different technologies, five different problems. An interactive dashboard comparing mechanical recycling, enzymatic depolymerization, catalytic pyrolysis, supercritical water, and biotech remediation across real performance metrics.",
  openGraph: {
    title: "Plastic Degradation Explorer",
    description:
      "There is no single plastics problem. There are five. Compare the technologies side by side, with real numbers.",
    type: "article",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
