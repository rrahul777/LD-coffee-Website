"use client";

import { useState } from "react";
import type {
  ProductDTO,
  RatesDTO,
  SiteSettingsDTO,
  SupportModalContext,
  SupportedCurrency,
} from "@/types/coffee";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { CoffeeJourneySection } from "@/components/CoffeeJourneySection";
import { ProductCatalog } from "@/components/ProductCatalog";
import { SupportSection } from "@/components/SupportSection";
import { Footer } from "@/components/Footer";
import { SupportModal } from "@/components/SupportModal";
import { ScrollRevealObserver } from "@/components/ScrollRevealObserver";
import { BrandIntroOverlay } from "@/components/BrandIntroOverlay";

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
  const [heroSelectedProduct, setHeroSelectedProduct] =
    useState<ProductDTO | null>(null);

  function openSupport(ctx: SupportModalContext | null = null) {
    setSupportContext(ctx);
    setSupportOpen(true);
  }

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen bg-[var(--theme-bg-canvas)] text-[var(--theme-ink)]">
        <BrandIntroOverlay
          logoUrl={settings.logoUrl || "/media/logo-transparent.png"}
          brandName={settings.brandName}
        />
        <ScrollRevealObserver />

        <Navbar
          settings={settings}
          currency={currency}
          onCurrencyChange={setCurrency}
        />

        <main>
          <HeroSection
            settings={settings}
            products={products}
            rates={rates}
            currency={currency}
            onSelectProduct={(product) => setHeroSelectedProduct(product)}
          />

          <CoffeeJourneySection />

          <ProductCatalog
            products={products}
            settings={settings}
            rates={rates}
            currency={currency}
            onCurrencyChange={setCurrency}
            onOpenSupport={(ctx) => openSupport(ctx)}
            externalSelectedProduct={heroSelectedProduct}
            onClearExternalProduct={() => setHeroSelectedProduct(null)}
          />

          <SupportSection settings={settings} />
        </main>

        <Footer settings={settings} />

        <SupportModal
          isOpen={supportOpen}
          onClose={() => setSupportOpen(false)}
          settings={settings}
          context={supportContext}
        />
      </div>
    </SmoothScrollProvider>
  );
}
