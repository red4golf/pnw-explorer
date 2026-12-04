/**
 * The fingerprint of an entry's factual text.
 *
 * Plain JavaScript because two callers must agree byte for byte: the site, which
 * fingerprints the text it is about to show, and scripts/import-legacy.mjs,
 * which fingerprints the text as it stood when it was checked. If they differ,
 * every badge on the site reads "edited since its last source review".
 *
 * That is what happened until December 2026: the site hashed a `description`
 * field this schema does not have, and the stored values were placeholders.
 */

/**
 * Deterministic, dependency-free content hash (djb2-xor, base36).
 *
 * Must stay stable across Node versions and platforms: the hash is written into
 * content frontmatter, so a change here invalidates every verification record
 * at once. Re-run the import if you ever have to change it.
 *
 * @param {...(string | null | undefined)} parts
 * @returns {string}
 */
export function contentHash(...parts) {
  const s = parts.filter(Boolean).join('\u001f');
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = (((h << 5) + h) ^ s.charCodeAt(i)) >>> 0;
  }
  return h.toString(36);
}

/**
 * Everything a reader is told as fact: title, description, "What to notice" and
 * the story. `lead` is the full description when there is one, otherwise the
 * summary is. A summary cut from the lead adds nothing, so it is left out; a
 * hand-written one says something of its own, so it counts.
 *
 * @param {{ title: string, summary?: string | null, lead?: string | null,
 *           notice?: string[] | null, body?: string | null }} entry
 * @returns {string}
 */
export function entryFingerprint({ title, summary, lead, notice, body }) {
  const cut = (summary ?? '').replace(/…$/, '');
  return contentHash(
    title,
    lead ?? summary,
    lead && !lead.startsWith(cut) ? summary : null,
    ...(notice ?? []),
    (body ?? '').replace(/\r\n/g, '\n').trim()
  );
}
