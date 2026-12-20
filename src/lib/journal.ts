// Rappels du journal : les thèses dont la date de revue arrive (7 jours) ou est passée.
export function dueNotes<T extends { review_at: string | null }>(notes: T[], today = new Date()): T[] {
  const limit = new Date(today.getTime() + 7 * 86_400_000).toISOString().slice(0, 10)
  return notes.filter((n) => n.review_at && n.review_at <= limit).sort((a, b) => a.review_at!.localeCompare(b.review_at!))
}
