// Globals the page sets (dataLayer) and the tests set (__noReload).
export {};
declare global {
  interface Window {
    dataLayer: Array<Record<string, unknown>>;
    __noReload?: boolean;
  }
}
