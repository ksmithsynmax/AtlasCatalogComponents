import type { MapFeature } from '../types';

/** [longitude, latitude] vertices of a drawn area, without repeating the first at the end. */
export type MapArea = [number, number][];

/** An area of interest drawn on the map, with the shown features that fall inside it. */
export interface MapAreaOfInterest {
  id: string;
  name: string;
  polygon: MapArea;
  inside: MapFeature[];
}

/** Ray-casting test in plain lon/lat, which is close enough for areas drawn on a regional map. */
export function inArea([x, y]: [number, number], area: MapArea): boolean {
  let inside = false;
  for (let i = 0, j = area.length - 1; i < area.length; j = i++) {
    const [xi, yi] = area[i];
    const [xj, yj] = area[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
