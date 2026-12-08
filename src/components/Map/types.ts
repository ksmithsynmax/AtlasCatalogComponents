import type { ComponentType } from 'react';
import type { AtlasToken } from './_mapTheme';

/** One map icon image, such as a product's detection icon. */
export interface MapIcon {
  url: string;
  /** Native size in px, which sets the aspect ratio. */
  width: number;
  height: number;
  /** Drawn height in px; the shared product icon height when omitted. For larger markers such as ports. */
  size?: number;
  /** Drawn pointing north, so it can be rotated to a heading. */
  rotates?: boolean;
}

/** An icon and its optional hover variant. */
export interface MapIconSet {
  /** The icon's own fill as hex, used for its halo. Product icons keep their product colors. */
  color: string;
  default: MapIcon;
  hover?: MapIcon;
}

/** Something you can click on the map: a ship detection, a well pad, a site. */
export interface MapFeature {
  id: string;
  /** Key into the map's `kinds`, e.g. "detection" or "well". */
  kind: string;
  name: string;
  /** [longitude, latitude] */
  position: [number, number];
  /** Degrees clockwise from north, for icons that rotate. */
  heading?: number;
  /** Shown in the details panel, in order. */
  properties: Record<string, string | number>;
  /** Satellite or other imagery, shown above the properties. */
  image?: { url: string; caption?: string };
}

/** How one kind of feature is drawn and labelled. */
export interface MapFeatureKind {
  label: string;
  color: AtlasToken;
  /** Dot radius in px. */
  radius?: number;
  /** Product icon drawn instead of a dot. */
  icon?: MapIconSet;
  /** What this kind means, shown from the filter panel's help icon. */
  description?: string;
  /** Starts unticked in its filter panel, e.g. reference layers like ports. Reset returns to this. */
  defaultHidden?: boolean;
}

/** A row that turns several kinds on and off together and expands to list them, e.g. Global AIS "Other". */
export interface MapFilterParent {
  id: string;
  label: string;
  /** Keys into the map's `kinds`. The row shows the first one's icon. */
  kinds: string[];
}

/** A titled set of kinds in the filter panel, e.g. Theia's "SynMax Data". */
export interface MapFilterGroup {
  id: string;
  label: string;
  /** Keys into the map's `kinds`, or parent rows of several, in display order. */
  kinds: (string | MapFilterParent)[];
}

/** A switch in the filter panel's display settings. */
export interface MapDisplaySetting {
  id: string;
  label: string;
  description?: string;
  /** On when the map opens. */
  defaultOn?: boolean;
  /** Shows a settings button beside the switch. */
  configurable?: boolean;
  /** What the map core does with it. Without one, the product handles the setting. */
  controls?: 'tooltip' | 'legend';
}

/** A data source tab at the top of the filter panel, e.g. "SynMax" or "Global AIS". */
export interface MapFilterSource {
  id: string;
  label: string;
  description?: string;
  /** Groups shown on this tab. A source with none shows a not-yet-available note. */
  groups: MapFilterGroup[];
}

/** One product's filters inside a combined panel, e.g. Theia's "Ship filters" on a map with several products. */
export interface MapFilterSection {
  id: string;
  /** The product's own panel title, so users see the name they know. */
  label: string;
  sources: MapFilterSource[];
  display?: MapDisplaySetting[];
}

/** The filter panel a product map opens from its corner button. */
export interface MapFilters {
  /** Panel title and button label, e.g. "Map filters". */
  label: string;
  icon: ComponentType<{ size?: number }>;
  sources: MapFilterSource[];
  /** Switches under "Display settings", shared by every source tab. */
  display?: MapDisplaySetting[];
  /** Several products stacked as collapsible sections. When set, `sources` is unused and `display` holds map-wide settings below them. */
  sections?: MapFilterSection[];
  /**
   * List every kind, even ones with nothing on the map. Production lists only kinds with data;
   * the lab turns this on to show the full set.
   */
  showEmpty?: boolean;
}

/** The pop-out a map opens from its Layers button: reference layers such as ports and webcams. */
export interface MapLayers {
  /** Grouped kinds, e.g. "User layers" with ports and webcams. */
  groups: MapFilterGroup[];
}

/** A labelled ring around a place a report calls out, such as an anchorage. */
export interface MapHotspot {
  id: string;
  label: string;
  /** [longitude, latitude] */
  position: [number, number];
  radiusKm: number;
}

/** A density layer, listed under "Heatmaps" in the Layers pop-out. */
export interface MapHeatmap {
  /** Row and legend label, e.g. "Dark activity". */
  label: string;
  /** Shown from the row's help icon. */
  description?: string;
  /** Kinds whose features feed the heatmap, whether or not they're shown as icons. */
  kinds: string[];
  defaultOn?: boolean;
}

/** Imperative handle on `AtlasMap`, e.g. for exports. */
export interface AtlasMapHandle {
  /** The map as currently framed (basemap and deck.gl layers, no HTML overlays) as a JPEG data URL. */
  snapshot: () => string | null;
}

export interface MapViewState {
  longitude: number;
  latitude: number;
  zoom: number;
}
