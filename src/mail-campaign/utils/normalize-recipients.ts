/** Trims, lowercases, and drops duplicate addresses while preserving first-seen order. */
export function normalizeRecipients(emailAddresses: readonly string[]): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];

  for (const emailAddress of emailAddresses) {
    const normalized = emailAddress.trim().toLowerCase();
    if (normalized.length === 0 || seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    unique.push(normalized);
  }

  return unique;
}
