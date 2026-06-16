export function buildMapsSearchUrl(location: string): string {
  const q = encodeURIComponent(location.trim());
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function buildMapsEmbedUrl(location: string): string {
  const q = encodeURIComponent(location.trim());
  return `https://maps.google.com/maps?q=${q}&z=15&output=embed`;
}
