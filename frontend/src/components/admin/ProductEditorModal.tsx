"use client";

import { useState } from "react";
import {
  X,
  Upload,
  Sparkles,
  Plus,
  Trash2,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react";
import type {
  MachineSpecDTO,
  ProductDTO,
  SupportedCurrency,
  WeightTierDTO,
} from "@/types/coffee";

interface ProductEditorModalProps {
  product: ProductDTO | null;
  defaultEnhance: boolean;
  defaultRemoveBg: boolean;
  onClose: () => void;
  onSaved: (saved: ProductDTO, isNew: boolean) => void;
}

export function ProductEditorModal({
  product,
  defaultEnhance,
  defaultRemoveBg,
  onClose,
  onSaved,
}: ProductEditorModalProps) {
  const isNew = !product;

  const [name, setName] = useState(product?.name || "");
  const [category, setCategory] = useState(product?.category || "beans");
  const [customCategoryMode, setCustomCategoryMode] = useState(
    Boolean(
      product &&
        product.category !== "beans" &&
        product.category !== "capsules" &&
        product.category !== "machines"
    )
  );
  const [categoryLabel, setCategoryLabel] = useState(
    product?.categoryLabel || "Coffee Beans (Packets)"
  );
  const [subtitle, setSubtitle] = useState(product?.subtitle || "");
  const [description, setDescription] = useState(product?.description || "");
  const [origin, setOrigin] = useState(product?.origin || "Himalayan Highlands, Nepal");
  const [roastLevel, setRoastLevel] = useState(product?.roastLevel || "");
  const [notesInput, setNotesInput] = useState((product?.notes || []).join(", "));
  const [grindInput, setGrindInput] = useState((product?.grindOptions || []).join(", "));

  const [imageUrl, setImageUrl] = useState(
    product?.imageUrl || "/media/golden-yak-beans.png"
  );
  const [imageWebpUrl, setImageWebpUrl] = useState(product?.imageWebpUrl || "");
  const [imageAvifUrl, setImageAvifUrl] = useState(product?.imageAvifUrl || "");
  const [aspectRatio, setAspectRatio] = useState<"square" | "portrait" | "landscape">(
    product?.aspectRatio || "square"
  );

  const [enhanceUpload, setEnhanceUpload] = useState(defaultEnhance);
  const [removeBgUpload, setRemoveBgUpload] = useState(defaultRemoveBg);
  const [uploading, setUploading] = useState(false);

  const [baseCurrency, setBaseCurrency] = useState<SupportedCurrency>(
    product?.baseCurrency || "NPR"
  );
  const [baseForeignAmount, setBaseForeignAmount] = useState<string>(
    product?.baseForeignAmount !== null && product?.baseForeignAmount !== undefined
      ? String(product.baseForeignAmount)
      : ""
  );
  const [autoConvertFromBase, setAutoConvertFromBase] = useState(
    product?.autoConvertFromBase ?? false
  );
  const [basePriceNpr, setBasePriceNpr] = useState<string>(
    String(product?.basePriceNpr ?? 950)
  );
  const [priceOverrideNpr, setPriceOverrideNpr] = useState<string>(
    product?.priceOverrideNpr !== null && product?.priceOverrideNpr !== undefined
      ? String(product.priceOverrideNpr)
      : ""
  );
  const [pricePrefix, setPricePrefix] = useState(product?.pricePrefix || "");
  const [priceNote, setPriceNote] = useState(product?.priceNote || "");

  const [weightTiers, setWeightTiers] = useState<WeightTierDTO[]>(
    product?.weightTiers || []
  );
  const [machineSpecs, setMachineSpecs] = useState<MachineSpecDTO[]>(
    product?.machineSpecs || []
  );
  const [warrantyText, setWarrantyText] = useState(product?.warrantyText || "");
  const [bulkThresholdQty, setBulkThresholdQty] = useState<string>(
    String(product?.bulkThresholdQty ?? 5)
  );
  const [bulkMessage, setBulkMessage] = useState(product?.bulkMessage || "");
  const [badge, setBadge] = useState(product?.badge || "");
  const [sortOrder, setSortOrder] = useState<string>(
    String(product?.sortOrder ?? 1)
  );
  const [featured, setFeatured] = useState(product?.featured ?? true);
  const [inStock, setInStock] = useState(product?.inStock ?? true);
  const [isActive, setIsActive] = useState(product?.isActive ?? true);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleFileUpload(file: File) {
    setUploading(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "products");
      fd.append("baseName", name || file.name);
      fd.append("enhance", String(enhanceUpload));
      fd.append("removeBg", String(removeBgUpload));

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = (await res.json()) as {
        error?: string;
        media?: {
          imageUrl: string;
          imageWebpUrl: string;
          imageAvifUrl: string;
          aspectRatio: "square" | "portrait" | "landscape";
        };
      };

      if (!res.ok || !json.media) {
        setErrorMsg(json.error || "Image upload failed.");
      } else {
        setImageUrl(json.media.imageUrl);
        setImageWebpUrl(json.media.imageWebpUrl);
        setImageAvifUrl(json.media.imageAvifUrl);
        setAspectRatio(json.media.aspectRatio);
      }
    } catch {
      setErrorMsg("Network error while uploading & processing image.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    const payload = {
      name: name.trim(),
      category: category.trim().toLowerCase(),
      categoryLabel: categoryLabel.trim() || category,
      subtitle: subtitle.trim(),
      description: description.trim(),
      origin: origin.trim(),
      roastLevel: roastLevel.trim(),
      notes: notesInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      grindOptions: grindInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      imageUrl,
      imageWebpUrl,
      imageAvifUrl,
      aspectRatio,
      baseCurrency,
      baseForeignAmount: baseForeignAmount.trim()
        ? Number(baseForeignAmount)
        : null,
      autoConvertFromBase,
      basePriceNpr: Number(basePriceNpr) || 0,
      priceOverrideNpr: priceOverrideNpr.trim()
        ? Number(priceOverrideNpr)
        : null,
      pricePrefix: pricePrefix.trim(),
      priceNote: priceNote.trim(),
      weightTiers: weightTiers.map((t) => ({
        label: t.label.trim(),
        grams: Number(t.grams) || 250,
        priceNpr: Number(t.priceNpr) || 0,
        sku: t.sku.trim(),
        isPopular: Boolean(t.isPopular),
      })),
      machineSpecs: machineSpecs
        .filter((s) => s.label.trim() && s.value.trim())
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() })),
      warrantyText: warrantyText.trim(),
      bulkThresholdQty: Math.max(1, Number(bulkThresholdQty) || 5),
      bulkMessage: bulkMessage.trim(),
      badge: badge.trim(),
      sortOrder: Number(sortOrder) || 0,
      featured,
      inStock,
      isActive,
    };

    try {
      const endpoint = isNew ? "/api/products" : `/api/products/${product._id}`;
      const res = await fetch(endpoint, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        error?: string;
        product?: ProductDTO;
      };
      if (!res.ok || !json.product) {
        setErrorMsg(json.error || "Unable to save product.");
      } else {
        onSaved(json.product, isNew);
      }
    } catch {
      setErrorMsg("Network error saving product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-5">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#C89B54]/40 bg-[#1B130E] text-[#FAF7F2] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#1B130E]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#D4A853] uppercase">
              Zero-Code Catalog Editor
            </p>
            <h2 className="font-editorial text-2xl font-semibold">
              {isNew ? "Create New Product" : `Edit: ${product.name}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#FAF7F2] hover:bg-white/15"
            aria-label="Close editor"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6 p-6">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-950/60 p-3 text-xs font-semibold text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Automated Media Pipeline Uploader */}
          <div className="rounded-2xl border border-[#C89B54]/30 bg-[#120C08] p-4 sm:p-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#1B130E] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Product preview"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[#D4A853] uppercase">
                  <Sparkles className="h-4 w-4" />
                  Automatic Image Enhancement &amp; Layout Pipeline
                </div>
                <p className="text-xs text-[#CBBBA8]">
                  Upload any raw photo—the backend automatically sharpens, balances
                  colors, detects aspect ratio ({aspectRatio}), generates WebP/AVIF,
                  and optionally removes the background.
                </p>

                <div className="flex flex-wrap gap-4 text-xs">
                  <label className="flex cursor-pointer items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={enhanceUpload}
                      onChange={(e) => setEnhanceUpload(e.target.checked)}
                      className="h-4 w-4 accent-[#C89B54]"
                    />
                    Auto-Enhance Quality
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={removeBgUpload}
                      onChange={(e) => setRemoveBgUpload(e.target.checked)}
                      className="h-4 w-4 accent-[#C89B54]"
                    />
                    Strip Background (Transparent)
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#C89B54] px-4 text-xs font-extrabold text-[#120C08] hover:bg-[#E0B66C]">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {uploading ? "Processing Image..." : "Upload & Auto-Process"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleFileUpload(f);
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="/media/..."
                    className="min-h-[42px] flex-1 rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs text-[#E0C7A5]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Core Identity & Category */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-[#E0C7A5]">
                  Category *
                </label>
                <button
                  type="button"
                  onClick={() => setCustomCategoryMode((v) => !v)}
                  className="text-[11px] font-semibold text-[#D4A853] underline"
                >
                  {customCategoryMode ? "Use Standard" : "Custom Category"}
                </button>
              </div>
              {customCategoryMode ? (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="slug (e.g. grinders)"
                    className="min-h-[44px] rounded-xl border border-white/15 bg-[#120C08] px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={categoryLabel}
                    onChange={(e) => setCategoryLabel(e.target.value)}
                    placeholder="Label"
                    className="min-h-[44px] rounded-xl border border-white/15 bg-[#120C08] px-3 text-sm"
                  />
                </div>
              ) : (
                <select
                  value={category}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCategory(val);
                    setCategoryLabel(
                      val === "beans"
                        ? "Coffee Beans (Packets)"
                        : val === "capsules"
                          ? "Coffee Capsules"
                          : "Coffee Machines & Equipment"
                    );
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3 text-sm"
                >
                  <option value="beans">Coffee Beans (Packets)</option>
                  <option value="capsules">Coffee Capsules</option>
                  <option value="machines">Coffee Machines &amp; Equipment</option>
                </select>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                Subtitle / Specs Highlight
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                Origin / Brand Series
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                Badge Pill
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. Flagship Machine"
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#120C08] px-3.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#120C08] p-3.5 text-sm"
            />
          </div>

          {/* Pricing & Currency Engine */}
          <div className="rounded-2xl border border-white/10 bg-[#120C08] p-4 space-y-4">
            <p className="text-xs font-bold tracking-wider text-[#D4A853] uppercase">
              NPR Pricing &amp; Live Exchange Conversion
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                  Base NPR Price *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={basePriceNpr}
                  onChange={(e) => setBasePriceNpr(e.target.value)}
                  className="font-tabular min-h-[44px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-sm font-bold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                  Manual NPR Override
                </label>
                <input
                  type="number"
                  min={0}
                  value={priceOverrideNpr}
                  onChange={(e) => setPriceOverrideNpr(e.target.value)}
                  placeholder="Optional"
                  className="font-tabular min-h-[44px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                  Source Currency
                </label>
                <select
                  value={baseCurrency}
                  onChange={(e) =>
                    setBaseCurrency(e.target.value as SupportedCurrency)
                  }
                  className="min-h-[44px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-sm"
                >
                  <option value="NPR">NPR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="INR">INR</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                  Foreign Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={baseForeignAmount}
                  onChange={(e) => setBaseForeignAmount(e.target.value)}
                  placeholder="If non-NPR"
                  className="font-tabular min-h-[44px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                  Price Prefix (e.g. Up to)
                </label>
                <input
                  type="text"
                  value={pricePrefix}
                  onChange={(e) => setPricePrefix(e.target.value)}
                  placeholder="Optional (e.g. Up to)"
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                  Price Range / Tier Note
                </label>
                <input
                  type="text"
                  value={priceNote}
                  onChange={(e) => setPriceNote(e.target.value)}
                  placeholder="e.g. Low-budget models also available • Inquire for range"
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs"
                />
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#CBBBA8]">
              <input
                type="checkbox"
                checked={autoConvertFromBase}
                onChange={(e) => setAutoConvertFromBase(e.target.checked)}
                className="h-4 w-4 accent-[#C89B54]"
              />
              Auto-recalculate NPR price from live exchange rate when Source Currency
              is USD / EUR / INR
            </label>
          </div>

          {/* Bean Weight Tiers Editor */}
          <div className="rounded-2xl border border-white/10 bg-[#120C08] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-wider text-[#D4A853] uppercase">
                Weight Tiers (For Coffee Bean Packets)
              </p>
              <button
                type="button"
                onClick={() =>
                  setWeightTiers((prev) => [
                    ...prev,
                    { label: "250g", grams: 250, priceNpr: 950, sku: "", isPopular: false },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#C89B54]/20 px-3 py-1.5 text-xs font-bold text-[#E0B66C] hover:bg-[#C89B54]/30"
              >
                <Plus className="h-3.5 w-3.5" /> Add Weight Tier
              </button>
            </div>

            {weightTiers.length === 0 ? (
              <p className="text-xs text-[#91806C]">
                No weight tiers (standard for commercial coffee machines).
              </p>
            ) : (
              <div className="space-y-2">
                {weightTiers.map((tier, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#1B130E] p-2.5 sm:grid-cols-6"
                  >
                    <input
                      type="text"
                      value={tier.label}
                      onChange={(e) => {
                        const val = e.target.value;
                        setWeightTiers((p) =>
                          p.map((item, i) => (i === idx ? { ...item, label: val } : item))
                        );
                      }}
                      placeholder="Label (250g)"
                      className="min-h-[38px] rounded-lg border border-white/10 bg-[#120C08] px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      value={tier.grams}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setWeightTiers((p) =>
                          p.map((item, i) => (i === idx ? { ...item, grams: val } : item))
                        );
                      }}
                      placeholder="Grams"
                      className="font-tabular min-h-[38px] rounded-lg border border-white/10 bg-[#120C08] px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      value={tier.priceNpr}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setWeightTiers((p) =>
                          p.map((item, i) =>
                            i === idx ? { ...item, priceNpr: val } : item
                          )
                        );
                      }}
                      placeholder="Price NPR"
                      className="font-tabular min-h-[38px] rounded-lg border border-white/10 bg-[#120C08] px-2.5 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={tier.sku}
                      onChange={(e) => {
                        const val = e.target.value;
                        setWeightTiers((p) =>
                          p.map((item, i) => (i === idx ? { ...item, sku: val } : item))
                        );
                      }}
                      placeholder="SKU"
                      className="min-h-[38px] rounded-lg border border-white/10 bg-[#120C08] px-2.5 text-xs"
                    />
                    <label className="flex items-center gap-1.5 px-2 text-xs">
                      <input
                        type="checkbox"
                        checked={Boolean(tier.isPopular)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setWeightTiers((p) =>
                            p.map((item, i) =>
                              i === idx ? { ...item, isPopular: checked } : item
                            )
                          );
                        }}
                        className="accent-[#C89B54]"
                      />
                      Popular
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setWeightTiers((p) => p.filter((_, i) => i !== idx))
                      }
                      className="flex items-center justify-center rounded-lg bg-red-950/50 text-red-300 hover:bg-red-900/60"
                      aria-label="Remove tier"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                  Roast Level
                </label>
                <input
                  type="text"
                  value={roastLevel}
                  onChange={(e) => setRoastLevel(e.target.value)}
                  placeholder="Medium Roast"
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                  Tasting Notes (comma-separated)
                </label>
                <input
                  type="text"
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Caramel, Cocoa, Almond"
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                  Grind Options (comma-separated)
                </label>
                <input
                  type="text"
                  value={grindInput}
                  onChange={(e) => setGrindInput(e.target.value)}
                  placeholder="Whole Beans, Espresso Fine"
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Machine Technical Specs Editor */}
          <div className="rounded-2xl border border-white/10 bg-[#120C08] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-wider text-[#D4A853] uppercase">
                Machine Specs &amp; Warranty
              </p>
              <button
                type="button"
                onClick={() =>
                  setMachineSpecs((prev) => [...prev, { label: "", value: "" }])
                }
                className="inline-flex items-center gap-1 rounded-lg bg-[#C89B54]/20 px-3 py-1.5 text-xs font-bold text-[#E0B66C] hover:bg-[#C89B54]/30"
              >
                <Plus className="h-3.5 w-3.5" /> Add Spec Row
              </button>
            </div>

            {machineSpecs.map((spec, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-11">
                <input
                  type="text"
                  value={spec.label}
                  onChange={(e) => {
                    const val = e.target.value;
                    setMachineSpecs((p) =>
                      p.map((s, i) => (i === idx ? { ...s, label: val } : s))
                    );
                  }}
                  placeholder="Spec Label (e.g. Power Supply)"
                  className="min-h-[38px] rounded-lg border border-white/10 bg-[#1B130E] px-3 text-xs sm:col-span-4"
                />
                <input
                  type="text"
                  value={spec.value}
                  onChange={(e) => {
                    const val = e.target.value;
                    setMachineSpecs((p) =>
                      p.map((s, i) => (i === idx ? { ...s, value: val } : s))
                    );
                  }}
                  placeholder="Value (e.g. 220-240V AC)"
                  className="min-h-[38px] rounded-lg border border-white/10 bg-[#1B130E] px-3 text-xs sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={() =>
                    setMachineSpecs((p) => p.filter((_, i) => i !== idx))
                  }
                  className="flex min-h-[38px] items-center justify-center rounded-lg bg-red-950/50 text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}

            <div>
              <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                Warranty Highlight
              </label>
              <input
                type="text"
                value={warrantyText}
                onChange={(e) => setWarrantyText(e.target.value)}
                placeholder="e.g. 2-Year Commercial Parts & On-Site Service Warranty"
                className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs"
              />
            </div>
          </div>

          {/* Bulk Trigger & Visibility */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#120C08] p-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                Bulk Trigger Quantity
              </label>
              <input
                type="number"
                min={1}
                value={bulkThresholdQty}
                onChange={(e) => setBulkThresholdQty(e.target.value)}
                className="font-tabular min-h-[40px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                Wholesale / Bulk Prompt Message
              </label>
              <input
                type="text"
                value={bulkMessage}
                onChange={(e) => setBulkMessage(e.target.value)}
                className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#E0C7A5]">
                Display Sort Order
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="font-tabular min-h-[40px] w-full rounded-xl border border-white/15 bg-[#1B130E] px-3 text-xs"
              />
            </div>
            <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#C89B54]"
                />
                Published on Storefront
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="h-4 w-4 accent-[#C89B54]"
                />
                In Stock
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#C89B54]"
                />
                Featured
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-xl border border-white/15 px-5 text-xs font-bold text-[#CBBBA8] hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#C89B54] px-6 text-xs font-extrabold tracking-wider text-[#120C08] uppercase hover:bg-[#E0B66C] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              {saving ? "Saving..." : isNew ? "Create Product" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
