import type { Metadata } from "next";
import { fetchStorefrontBootstrap } from "@/lib/backend";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const fallbackTitle =
    "LD International Pvt. Ltd. | LD Coffee Works — Beans, Capsules & Machines Nepal";
  const fallbackDescription =
    "Commercial and retail supplier of Golden Yak 100% Arabica coffee beans, capsules, and commercial coffee machines in Nepal.";

  try {
    const { settings } = await fetchStorefrontBootstrap();
    const title = settings.seoTitle || fallbackTitle;
    const description = settings.seoDescription || fallbackDescription;
    return {
      title,
      description,
      keywords: settings.seoKeywords,
      alternates: { canonical: "/" },
      openGraph: {
        type: "website",
        locale: "en_US",
        title,
        description,
        siteName: settings.brandName || "LD Coffee Works",
        images: [
          {
            url: "/media/hero-poster.jpg",
            width: 1280,
            height: 720,
            alt: "LD Coffee Works — Golden Yak Coffee & Commercial Machines",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: ["/media/hero-poster.jpg"],
      },
      icons: {
        icon: settings.faviconUrl || "/media/favicon.png",
        apple: "/media/apple-touch-icon.png",
      },
    };
  } catch {
    return {
      title: "LD International Pvt. Ltd. | LD Coffee Works",
      description: fallbackDescription,
      alternates: { canonical: "/" },
      icons: {
        icon: "/media/favicon.png",
        apple: "/media/apple-touch-icon.png",
      },
    };
  }
}

export default async function HomePage() {
  const { settings, products, rates } = await fetchStorefrontBootstrap();

  return (
    <StorefrontClient settings={settings} products={products} rates={rates} />
  );
}
