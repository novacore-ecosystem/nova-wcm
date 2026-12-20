export type SiteMode = "Hosted" | "Embedded";

/**
 * Mock of the tenant site mode. Hosted: the tenant builds pages here.
 * Embedded: the tenant keeps its own website and embeds widgets
 */
const STORAGE_KEY = "nova-wcm.mock-site-mode";
const EVENT = "nova-wcm:site-mode";

export function readSiteMode(): SiteMode {
  if (typeof window === "undefined") return "Hosted";

  return window.localStorage.getItem(STORAGE_KEY) === "Embedded"
    ? "Embedded"
    : "Hosted";
}

export function writeSiteMode(mode: SiteMode): void {
  window.localStorage.setItem(STORAGE_KEY, mode);
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeSiteMode(listener: () => void): () => void {
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}
