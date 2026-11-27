import type { Metadata } from "next";

import { Header } from "@/components/Header";
import { KitchenConfigurator } from "@/components/kitchen-configurator/KitchenConfigurator";
import { siteConfig } from "@/site.config";

export const metadata: Metadata = {
  title: "صمّم مطبخك 3D",
  description:
    "صمّم مطبخك بنفسك ثلاثي الأبعاد: اختار الشكل والقياسات والباب واللون والسطح والمقابض، وابعت التصميم على واتساب.",
  alternates: { canonical: "/design/" },
  openGraph: { url: "/design/" },
};

export default function DesignPage() {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Header compact />
      <main id="main" className="min-h-0 flex-1">
        <KitchenConfigurator
          className="h-full"
          config={siteConfig.configurator}
          whatsapp={{ number: siteConfig.whatsapp.number, prefix: siteConfig.whatsapp.leadPrefix }}
          brand={{ name: siteConfig.name, logoOnDark: "/images/logo-light.png" }}
        />
      </main>
    </div>
  );
}
