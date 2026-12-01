import type { LatLon } from "@/content/site";

const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance in km. */
export function haversine([lat1, lon1]: LatLon, [lat2, lon2]: LatLon) {
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Equirectangular position in the 720×360 space used by LAND_PATH. */
export const toXY = ([lat, lon]: LatLon): [number, number] => [(lon + 180) * 2, (90 - lat) * 2];

/** Cumulative km along a route, one entry per point. */
export function cumulativeKm(route: LatLon[]) {
  const out = [0];
  for (let i = 1; i < route.length; i++) out.push(out[i - 1] + haversine(route[i - 1], route[i]));
  return out;
}

/** Rough door-to-port estimates for the contact readout. */
export function transitEstimate(km: number) {
  const sea = Math.round((km * 1.35) / 700 + 5); // lanes are longer than great circles; ~16 kn plus port time
  const air = km < 3000 ? 2 : km < 9000 ? 3 : 4;
  return { sea, air };
}
