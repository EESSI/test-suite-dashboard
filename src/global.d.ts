export {};

declare global {
  interface Window {
    RUNTIME_CONFIG?: { [key: string]: any };
  }
}