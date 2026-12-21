import "./globals.css";

export const metadata = {
  title: "BipdeepAI | Model workspace",
  description:
    "Explore a dataset, evaluate a classifier, and try predictions in the BipdeepAI workspace.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
