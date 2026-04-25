import { NasaNeo, SpaceEvent, VisibilityLevel } from '../types';

export function computeApparentMagnitude(h: number, distanceAu: number): number {
  // Simplified: assume heliocentric distance ≈ 1 AU (near-Earth object)
  return h + 5 * Math.log10(Math.max(distanceAu, 0.001));
}

export function getVisibilityLevel(apparentMag: number): VisibilityLevel {
  if (apparentMag < 6.5) return 'naked_eye';
  if (apparentMag < 10) return 'binoculars';
  return 'telescope';
}

export function latLngToVector3(lat: number, lng: number, radius = 2.05): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return [
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

export function neoToSpaceEvent(neo: NasaNeo): SpaceEvent {
  const approach = neo.close_approach_data[0];
  const distanceAu = parseFloat(approach.miss_distance.astronomical);
  const lunarDist = parseFloat(approach.miss_distance.lunar);
  const appMag = computeApparentMagnitude(neo.absolute_magnitude_h, distanceAu);
  const visibility = getVisibilityLevel(appMag);
  const diamMin = Math.round(neo.estimated_diameter.meters.estimated_diameter_min);
  const diamMax = Math.round(neo.estimated_diameter.meters.estimated_diameter_max);
  const velKmh = parseFloat(approach.relative_velocity.kilometers_per_hour);
  const distKm = parseFloat(approach.miss_distance.kilometers);

  // Deterministic spread around globe based on ID
  const seed = parseInt(neo.id.slice(-6), 10);
  const lat = ((seed % 180) - 90) * 0.9;
  const lng = ((seed * 13) % 360) - 180;

  const isHazardous = neo.is_potentially_hazardous_asteroid;
  const color = isHazardous
    ? '#ff4444'
    : visibility === 'naked_eye'
    ? '#fb923c'
    : '#60a5fa';

  return {
    id: `neo-${neo.id}`,
    type: 'neo',
    name: neo.name.replace(/[()]/g, '').trim(),
    date: approach.close_approach_date,
    description: `Asteroid making close approach at ${distKm.toLocaleString()} km (${lunarDist.toFixed(1)} lunar distances). Estimated size: ${diamMin}–${diamMax} m. Velocity: ${Math.round(velKmh / 3.6).toLocaleString()} km/s.`,
    visibilityLevel: visibility,
    magnitude: parseFloat(appMag.toFixed(1)),
    missDistance: { km: distKm.toLocaleString(), lunar: lunarDist.toFixed(2) },
    velocity: `${Math.round(velKmh).toLocaleString()} km/h`,
    isHazardous,
    hemisphere: 'both',
    viewingTip: visibility === 'naked_eye'
      ? 'Look toward the constellation visible after midnight. Best before moonrise.'
      : visibility === 'binoculars'
      ? 'Use 10×50 binoculars under dark skies, away from city lights.'
      : 'Requires 6"+ telescope. Use GoTo mount for tracking.',
    lat,
    lng,
    color,
  };
}

export function kpIndexToVisibility(kpIndex: number): VisibilityLevel {
  if (kpIndex >= 5) return 'naked_eye';
  if (kpIndex >= 3) return 'binoculars';
  return 'telescope';
}

export function kpToLatitude(kpIndex: number): number {
  // Auroral oval moves equatorward as Kp increases
  return Math.max(30, 90 - kpIndex * 6);
}
