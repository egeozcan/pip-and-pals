// The regular site serves relative URLs. The optional portable build carries
// its own copy of each resource so it can also run from a file URL.
declare global {
  interface Window { pipAssets?: Record<string, string> }
}

export function asset(path: string) {
  return window.pipAssets?.[path] ?? path
}
