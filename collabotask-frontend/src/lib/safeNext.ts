// The browser's URL parser decides where a link goes, so its origin is the check:
// it catches every variant, including "/<tab>/evil.com", which a text rule alone lets through.
export function safeNext(value: string | null): string {
  if (!value?.startsWith("/")) return "/";
  try {
    const url = new URL(value, window.location.origin);
    return url.origin === window.location.origin
      ? url.pathname + url.search + url.hash
      : "/";
  } catch {
    return "/"; // new URL throws on values like "//["
  }
}
