import type { Metadata, Viewport } from "next";
import { ServiceWorker } from "@/components/crm/ServiceWorker";

export const metadata: Metadata = {
  title: { default: "CRM", template: "%s · CRM Yidox" },
  robots: { index: false, follow: false },
  // App instalable (móvil y ordenador): manifiesto e icono propios del CRM.
  manifest: "/crm/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Yidox CRM", statusBarStyle: "black" },
  icons: { apple: "/crm/apple-icon.png", icon: "/crm/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#1c1c26" };

export default function CrmRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-brand-paper">
      {children}
      <ServiceWorker />
    </div>
  );
}
