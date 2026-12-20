const STOREFRONT_CACHE_TTL_MS = 20_000;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

let cachedStorefront: CacheEntry<unknown> | null = null;
let inFlightLoad: Promise<unknown> | null = null;
let cacheVersion = 0;

/**
 * Returns the cached storefront payload if still fresh, coalescing concurrent
 * cold loads while guarding against stale writes after an admin mutation.
 */
export async function getCachedStorefront<T>(
  loader: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  if (cachedStorefront && now < cachedStorefront.expiresAt) {
    return cachedStorefront.value as T;
  }

  if (inFlightLoad) {
    return (await inFlightLoad) as T;
  }

  const startVersion = cacheVersion;
  const loadPromise = loader()
    .then((data) => {
      if (startVersion === cacheVersion) {
        cachedStorefront = {
          value: data,
          expiresAt: Date.now() + STOREFRONT_CACHE_TTL_MS,
        };
      }
      return data;
    })
    .finally(() => {
      if (inFlightLoad === loadPromise) {
        inFlightLoad = null;
      }
    });

  inFlightLoad = loadPromise;
  return await loadPromise;
}

/**
 * Immediately clears the storefront cache after any admin product, settings,
 * currency, or brand logo update.
 */
export function invalidateStorefrontCache(): void {
  cacheVersion += 1;
  cachedStorefront = null;
  inFlightLoad = null;
}
