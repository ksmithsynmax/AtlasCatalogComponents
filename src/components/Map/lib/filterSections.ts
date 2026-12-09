import type { MapFilterSection, MapFilters } from '../types';

/** Section id for a single-product panel, which has no section header. */
export const SINGLE_SECTION = 'main';

/** A panel's sections: its own when combined, otherwise one built from its sources and display settings. */
export function filterSections(filters: MapFilters | undefined): MapFilterSection[] {
  if (!filters) return [];
  if (filters.sections?.length) return filters.sections;
  return [{ id: SINGLE_SECTION, label: filters.label, sources: filters.sources, display: filters.display }];
}
