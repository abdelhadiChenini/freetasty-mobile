export function formatDuration(raw?: string | number | null): string {
  if (raw === null || raw === undefined) return '';
  const match = String(raw).match(/\d+/);
  if (!match) return '';
  const minutes = Number.parseInt(match[0], 10);
  return minutes > 0 ? `${minutes} min` : '';
}

export function formatTimeLine(
  prepTime?: string | number | null,
  cookTime?: string | number | null,
): string {
  const prep = formatDuration(prepTime);
  const cook = formatDuration(cookTime);
  return [prep ? `Prep ${prep}` : '', cook ? `Cook ${cook}` : '']
    .filter(Boolean)
    .join(' • ');
}
