import type { Resource } from "../types/resource";
async function json(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}
export async function geocode(text: string): Promise<[number, number] | null> {
  const found = await json(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(text)}`);
  return found[0] ? [Number(found[0].lat), Number(found[0].lon)] : null;
}
export function nearby(lat: number, lon: number, km: number): Promise<Resource[]> {
  return json(`/api/resources/nearby?lat=${lat}&lon=${lon}&km=${km}`);
}
