/**
 * Haversine formula — returns distance in km between two coordinates.
 */
export function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculate speed in km/h given two position entries: {lat, lon, timestamp}.
 */
export function calcSpeed(pos1, pos2) {
  if (!pos1 || !pos2) return 0;
  const distKm = haversine(
    parseFloat(pos1.lat), parseFloat(pos1.lon),
    parseFloat(pos2.lat), parseFloat(pos2.lon)
  );
  const timeDiffHours = (pos2.timestamp - pos1.timestamp) / 3_600_000;
  if (timeDiffHours <= 0) return 0;
  return distKm / timeDiffHours;
}
