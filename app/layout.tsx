import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { SessionProviderWrapper } from "@/components/session-provider";

export const metadata: Metadata = {
  title: "KH Video Generator",
  description: "Plateforme de génération de projets vidéo"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <SessionProviderWrapper>{children}</SessionProviderWrapper>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
