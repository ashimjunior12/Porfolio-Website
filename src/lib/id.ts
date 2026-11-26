export function createId(prefix = "e"): string {
  return prefix + crypto.randomUUID().replace(/-/g, "").slice(0, 12)
}
