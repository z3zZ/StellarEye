import axios from 'axios';
import { NasaNeoApiResponse, DonkiGstEvent } from '../types';

const API_KEY = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY';
const BASE = 'https://api.nasa.gov';

function fmtDate(d: Date) {
  return d.toISOString().split('T')[0];
}

export async function fetchNearEarthObjects(): Promise<NasaNeoApiResponse> {
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + 7);

  const { data } = await axios.get<NasaNeoApiResponse>(`${BASE}/neo/rest/v1/feed`, {
    params: { start_date: fmtDate(start), end_date: fmtDate(end), api_key: API_KEY },
  });
  return data;
}

export async function fetchGeomagneticStorms(): Promise<DonkiGstEvent[]> {
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + 30);

  try {
    const { data } = await axios.get<DonkiGstEvent[]>(`${BASE}/DONKI/GST`, {
      params: { startDate: fmtDate(start), endDate: fmtDate(end), api_key: API_KEY },
    });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
