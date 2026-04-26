import { GEOFENCE_RADIUS, OFFICE } from '../constants';

const toRad = deg => (deg * Math.PI) / 180;

export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6_371_000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function checkGeofence(coords, radius = GEOFENCE_RADIUS) {
  if (!coords?.latitude || !coords?.longitude) {
    return { inside: false, distanceMeters: Infinity };
  }
  const d = haversineDistance(
    coords.latitude,
    coords.longitude,
    OFFICE.latitude,
    OFFICE.longitude,
  );
  return { inside: d <= radius, distanceMeters: Math.round(d) };
}

export function formatDistance(metres, inside) {
  if (inside) return 'Inside office geofence';
  if (!isFinite(metres)) return 'Distance unknown';
  return metres < 1000
    ? `${metres} m away`
    : `${(metres / 1000).toFixed(1)} km away`;
}
