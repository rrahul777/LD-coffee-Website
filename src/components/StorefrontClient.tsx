"use client";

import { useState } from "react";
import type {
  ProductDTO,
  RatesDTO,
  SiteSettingsDTO,
  SupportModalContext,
  SupportedCurrency,
} from "@/types/coffee";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ProductCatalog } from "@/components/ProductCatalog";
import { SupportSection } from "@/components/SupportSection";
import { Footer } from "@/components/Footer";
import { SupportModal } from "@/components/SupportModal";
import { FloatingSupportWidget } from "@/components/FloatingSupportWidget";

interface StorefrontClientProps {
  settings: SiteSettingsDTO;
  products: ProductDTO[];
  rates: RatesDTO;
}

export function StorefrontClient({
  settings,
  products,
  rates,
}: StorefrontClientProps) {
  const [currency, setCurrency] = useState<SupportedCurrency>(
    settings.defaultCurrency || "NPR"
  );
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportContext, setSupportContext] =
    useState<SupportModalContext | null>(null);

  function openSupport(ctx: SupportModalContext | null = null) {
    setSupportContext(ctx);
    setSupportOpen(true);
  }

  return (
    <div className="min-h-screen bg-[#2B1B14]">
      <Navbar
        settings={settings}
        currency={currency}
        onCurrencyChange={setCurrency}
        onOpenSupport={() => openSupport(null)}
      />

      <main>
        <HeroSection
          settings={settings}
          onOpenSupport={() =>
            openSupport({
              inquiryType: "bulk-beans",
              prefillMessage: `Hello ${settings.companyName}, I would like wholesale coffee beans or commercial machine consultation.`,
            })
          }
        />

        <ProductCatalog
          products={products}
          settings={settings}
          rates={rates}
          currency={currency}
          onCurrencyChange={setCurrency}
          onOpenSupport={(ctx) => openSupport(ctx)}
        />

        <SupportSection settings={settings} />
      </main>

      <Footer settings={settings} />

      <FloatingSupportWidget
        settings={settings}
        onOpenSupportModal={() => openSupport(null)}
      />

      <SupportModal
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
        settings={settings}
        context={supportContext}
      />
    </div>
  );
}
