export type EventType = 'neo' | 'meteor_shower' | 'eclipse' | 'aurora' | 'planet';
export type VisibilityLevel = 'naked_eye' | 'binoculars' | 'telescope';

export interface SpaceEvent {
  id: string;
  type: EventType;
  name: string;
  date: string;
  endDate?: string;
  description: string;
  visibilityLevel: VisibilityLevel;
  magnitude?: number;
  missDistance?: { km: string; lunar: string };
  velocity?: string;
  isHazardous?: boolean;
  hemisphere?: 'north' | 'south' | 'both';
  viewingTip?: string;
  lat: number;
  lng: number;
  color: string;
}

export interface NasaNeoApiResponse {
  near_earth_objects: Record<string, NasaNeo[]>;
}

export interface NasaNeo {
  id: string;
  name: string;
  nasa_jpl_url: string;
  absolute_magnitude_h: number;
  estimated_diameter: {
    meters: {
      estimated_diameter_min: number;
      estimated_diameter_max: number;
    };
  };
  is_potentially_hazardous_asteroid: boolean;
  close_approach_data: Array<{
    close_approach_date: string;
    close_approach_date_full: string;
    relative_velocity: { kilometers_per_hour: string };
    miss_distance: { astronomical: string; lunar: string; kilometers: string };
  }>;
}

export interface DonkiGstEvent {
  gstID: string;
  startTime: string;
  allKpIndex: Array<{ observedTime: string; kpIndex: number; source: string }>;
}
