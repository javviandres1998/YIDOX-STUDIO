import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "CRM", template: "%s · CRM Yidox" },
  robots: { index: false, follow: false },
};

export default function CrmRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="min-h-screen bg-brand-paper">{children}</div>;
}
