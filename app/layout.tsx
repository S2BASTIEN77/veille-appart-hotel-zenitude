import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "./lib/store";
import AppShell from "./components/AppShell";

export const metadata: Metadata = {
  title: "Veille stratégique - Zenitude Narbonne",
  description: "Système interne de veille stratégique",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full">
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
