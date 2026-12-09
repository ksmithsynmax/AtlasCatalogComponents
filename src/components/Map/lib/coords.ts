/** Wrap a longitude into the -180..180 range. */
function wrapLon(lon: number): number {
  return (((lon + 180) % 360) + 360) % 360 - 180
}

/** Human-readable "25.40°N 57.60°E" from a lat/lon. */
export function formatCoords(lat: number, lon: number) {
  const wrapped = wrapLon(lon)
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(wrapped).toFixed(2)}°${wrapped >= 0 ? 'E' : 'W'}`
}
