import './lib/maplibre';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { LinearInterpolator, type MapViewState as DeckViewState } from '@deck.gl/core';
import { PathLayer, PolygonLayer, ScatterplotLayer, TextLayer } from '@deck.gl/layers';
import DeckGL, { type DeckGLRef } from '@deck.gl/react';
import { Tooltip, UnstyledButton, useComputedColorScheme } from '@mantine/core';
import { ChevronDown, XClose } from '@untitledui/icons';
import { useCallback, useEffect, useEffectEvent, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { Map, type MapRef } from 'react-map-gl/maplibre';
import { AreaOfInterestIcon, LayersIcon, ZoomInIcon, ZoomOutIcon } from './icons';
import { brandAtlasPalette, hexToRgb, type AtlasToken } from './_mapTheme';
import { useBrand } from '../../ThemeProvider';
import { IconButton, StatusDot } from './ui';
import classes from './AtlasMap.module.css';
import { productIconLayers } from './lib/iconLayers';
import { inArea, type MapArea, type MapAreaOfInterest } from './lib/area';
import { DETAIL_CARD_WIDTH, MapDetailCard } from './panels/MapDetailCard';
import { MapHoverCard } from './panels/MapHoverCard';
import { MapDatePicker, toISODate } from './panels/MapDatePicker';
import { filterSections, SINGLE_SECTION } from './lib/filterSections';
import { MapFilterPanel } from './panels/MapFilterPanel';
import { MapSidePanel } from './panels/MapSidePanel';
import type { AtlasMapHandle, MapFeature, MapFeatureKind, MapFilters, MapHeatmap, MapHotspot, MapIconSet, MapLayers, MapViewState } from './types';
import { useDashboardBlocks, useDashboardSlotId } from './lib/dashboardStubs';

/** Free CARTO vector basemaps; swap for an Atlas-styled basemap once production's provider is confirmed. */
const BASEMAP = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
};

const ICON_LAYER = 'feature-icons';
/** Every selected feature gets the same white ring and tint, whatever its kind's color. */
const SELECTED_HALO = '#FFFFFF';
/** Clicking within this many px of the first vertex closes the area. */
const CLOSE_PX = 10;
const ZOOM_STEP = 1;
const ZOOM_MS = 250;
const zoomTransition = new LinearInterpolator(['zoom']);
const PAN_MS = 400;
const panTransition = new LinearInterpolator(['longitude', 'latitude']);
/** Matches the 320px column plus 8px gap in AtlasMap.module.css. */
const PANEL_COL = 328;
const LAYER_SOURCE = 'layers';
const LEGEND_OPEN_ROWS = 12;
const WORLD_RING: MapArea = [
  [-180, -85],
  [180, -85],
  [180, 85],
  [-180, 85],
];
const KM_PER_DEGREE_LAT = 111;
/** The heatmap is listed in the Layers pop-out as if it were a kind, so it shares the panel's toggles and Reset. */
const HEATMAP_KIND = '__heatmap';
const HOTSPOT_KIND = '__hotspots';
const heatmapIcon = (warning: string, error: string): MapIconSet => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><defs><radialGradient id="g"><stop offset="0" stop-color="${error}"/><stop offset="0.55" stop-color="${warning}"/><stop offset="1" stop-color="${warning}" stop-opacity="0"/></radialGradient></defs><circle cx="10" cy="10" r="10" fill="url(#g)"/></svg>`;
  const icon = { url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, width: 20, height: 20 };
  return { color: error, default: icon };
};
const hotspotLayerIcon = (stroke: string): MapIconSet => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="none" stroke="${stroke}" stroke-width="2"/></svg>`;
  const icon = { url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, width: 20, height: 20 };
  return { color: stroke, default: icon };
};
/** The detail card starts top right, clear of the draw-area button. */
const CARD_INSET = 12;
const CARD_CLEAR_OF_CONTROLS = 64;
const MAP_FONT = "'Inter Variable', Inter, system-ui, sans-serif";

function ControlButton({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick?: () => void;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <Tooltip label={label} position="left" withArrow>
      <UnstyledButton
        className={classes.control}
        data-active={active || undefined}
        aria-label={label}
        aria-pressed={active}
        onClick={onClick}
      >
        {children}
      </UnstyledButton>
    </Tooltip>
  );
}

const withInside = (areas: Omit<MapAreaOfInterest, 'inside'>[], features: MapFeature[]): MapAreaOfInterest[] =>
  areas.map((area) => ({ ...area, inside: features.filter((feature) => inArea(feature.position, area.polygon)) }));

/** The kind's icon at legend size, or its colored dot. */
function KindSymbol({ kind, dotSize }: { kind: MapFeatureKind; dotSize?: number }) {
  if (!kind.icon) return <StatusDot color={kind.color} size={dotSize} />;
  return <img className={classes.kindIcon} src={kind.icon.default.url} alt="" />;
}

export interface AtlasMapProps {
  features: MapFeature[];
  kinds: Record<string, MapFeatureKind>;
  initialViewState: MapViewState;
  /** Height in px, or a CSS length such as `100%` when the parent sizes the map. Width fills the parent. */
  height?: number | string;
  onSelect?: (feature: MapFeature | null) => void;
  /** A labelled ring, e.g. an anchorage. Parent can pass its id as `selectedId`. */
  onSelectHotspot?: (hotspot: MapHotspot | null) => void;
  /** Filter panel opened from a corner button, e.g. Theia's ship filters. */
  filters?: MapFilters;
  /** Reference layers (ports, webcams) toggled from the Layers button's pop-out. */
  layers?: MapLayers;
  /** Called from the Layers button when the map has no `layers`. */
  onLayers?: () => void;
  /** Called when an area of interest is drawn or deleted, with the shown features inside each. */
  onAreasChange?: (areas: MapAreaOfInterest[]) => void;
  /** The area a report covers: outlined and labelled, with everything outside it dimmed. */
  reportArea?: { name: string; polygon: MapArea };
  hotspots?: MapHotspot[];
  /** Legend row for the rings, e.g. "Anchorages". Shown when `hotspots` is set. */
  hotspotLegend?: string;
  heatmap?: MapHeatmap;
  /** Selects a feature from outside the map, e.g. a table row, and pans to it. `null` clears the selection. */
  selectedId?: string | null;
  /** Feature selected on first render only; unlike `selectedId` this stays uncontrolled, so clicks still change it. */
  initialSelectedId?: string;
  /** Where the selected feature's details show: the docked side panel, or a compact card over the map. */
  details?: 'panel' | 'card';
  /** Keeps the side panel docked from the start (with its "Click a feature on the map" empty state) instead of waiting for a selection. Only applies when `details` is `panel`. */
  dockPanel?: boolean;
  /** Shows the free-draw button for ad hoc areas of interest. Off on reports, where the report area is the area. */
  drawAreas?: boolean;
  /** Areas of interest to start with, e.g. restored from a saved view. */
  initialAreas?: Omit<MapAreaOfInterest, 'inside'>[];
  /** Inside a dashboard card: no inner border or radius so the map sits flush under the title. */
  embedded?: boolean;
  /** Starts drawing a replacement for `reportArea`; the result goes to `onReportAreaEdit`. */
  editingReportArea?: boolean;
  /** The new outline, or `null` when the edit is cancelled. */
  onReportAreaEdit?: (polygon: MapArea | null) => void;
  ref?: Ref<AtlasMapHandle>;
}

/**
 * Shared deck.gl map core. Products supply their features and kinds (a "layer kit");
 * the core handles the basemap, theming, hover tooltip, click selection, legend and detail card.
 */
export function AtlasMap({
  features,
  kinds,
  initialViewState,
  height = 560,
  onSelect,
  onSelectHotspot,
  filters,
  layers,
  onLayers,
  onAreasChange,
  reportArea,
  hotspots,
  hotspotLegend = 'Named areas',
  heatmap,
  selectedId,
  initialSelectedId,
  details = 'panel',
  dockPanel = false,
  drawAreas = true,
  initialAreas,
  embedded = false,
  editingReportArea = false,
  onReportAreaEdit,
  ref,
}: AtlasMapProps) {
  const slotId = useDashboardSlotId();
  const { blocks, chartLooks, text, setText } = useDashboardBlocks();
  const mapTools = slotId ? chartLooks[slotId]?.mapTools : undefined;
  /** Chip card default per block (energy AOI maps start with it off). Omitted means on. */
  const chipDefault = (slotId ? blocks.find((block) => block.id === slotId)?.mapChipDefault : undefined) ?? true;
  const showDraw = drawAreas && mapTools?.draw !== false;
  const showFilters = Boolean(filters) && mapTools?.filters !== false;
  const showLayers = mapTools?.layers !== false;
  const showDate = mapTools?.date !== false;
  /** Dashboard Chip card: docked panel beside the map, not a card on top of it. */
  const dockedChip = slotId ? (mapTools?.chip ?? chipDefault) : details === 'panel';
  const overlayChip = details === 'card' && !slotId;
  // The map's date. Persisted per block in a dashboard; local otherwise (e.g. the lab).
  const dateKey = slotId ? `${slotId}:mapDate` : '';
  const [localDate, setLocalDate] = useState(() => toISODate(new Date()));
  const mapDate = dateKey ? text(dateKey, localDate) : localDate;
  const setMapDate = (iso: string) => (dateKey ? setText(dateKey, iso) : setLocalDate(iso));
  const deckRef = useRef<DeckGLRef>(null);
  const basemapRef = useRef<MapRef>(null);
  const takeSnapshot = () => {
    const basemap = basemapRef.current?.getMap();
    const deck = deckRef.current?.deck;
    if (!basemap || !deck) return null;
    // WebGL clears its buffer after each frame, so redraw and copy in the same task.
    basemap.redraw();
    deck.redraw('snapshot');
    const base = basemap.getCanvas();
    const overlay = deck.getCanvas();
    const out = document.createElement('canvas');
    out.width = base.width;
    out.height = base.height;
    const ctx = out.getContext('2d')!;
    ctx.drawImage(base, 0, 0);
    if (overlay) ctx.drawImage(overlay, 0, 0, out.width, out.height);
    return out.toDataURL('image/jpeg', 0.9);
  };
  useImperativeHandle(ref, () => ({ snapshot: takeSnapshot }));
  const { brand } = useBrand();
  const scheme = useComputedColorScheme('dark');
  const palette = brandAtlasPalette(brand, scheme);
  const [selected, setSelected] = useState<MapFeature | null>(
    () => (initialSelectedId ? (features.find((item) => item.id === initialSelectedId) ?? null) : null),
  );
  const [viewState, setViewState] = useState<DeckViewState>(initialViewState);
  const zoomBy = (step: number) =>
    setViewState((view) => ({
      ...view,
      zoom: Math.min(view.maxZoom ?? 20, Math.max(view.minZoom ?? 0, view.zoom + step)),
      transitionDuration: ZOOM_MS,
      transitionInterpolator: zoomTransition,
    }));

  const panTo = ([longitude, latitude]: [number, number]) =>
    setViewState((view) => ({
      ...view,
      longitude,
      latitude,
      transitionDuration: PAN_MS,
      transitionInterpolator: panTransition,
    }));

  const [syncedId, setSyncedId] = useState<string | null | undefined>(initialSelectedId ?? undefined);
  const selectedHotspot = hotspots?.find((spot) => spot.id === selectedId) ?? null;
  const select = (feature: MapFeature | null) => {
    setSelected(feature);
    setSyncedId(feature?.id ?? null);
    onSelect?.(feature);
  };
  const selectHotspot = (spot: MapHotspot | null) => {
    setSelected(null);
    setSyncedId(spot?.id ?? null);
    onSelectHotspot?.(spot);
    if (spot) panTo(spot.position);
  };
  const panelKinds = useMemo<Record<string, MapFeatureKind>>(() => {
    const extra: Record<string, MapFeatureKind> = {};
    if (heatmap) {
      extra[HEATMAP_KIND] = {
        label: heatmap.label,
        color: 'warning',
        icon: heatmapIcon(palette.warning, palette.error),
        description: heatmap.description,
        defaultHidden: !heatmap.defaultOn,
      };
    }
    if (hotspots?.length) {
      extra[HOTSPOT_KIND] = {
        label: hotspotLegend,
        color: 'textSecondary',
        icon: hotspotLayerIcon(palette.text),
        description: 'Rings around named clusters or sub-regions. Off until you turn them on, or click a cluster in the timeline.',
        defaultHidden: true,
      };
    }
    return Object.keys(extra).length ? { ...kinds, ...extra } : kinds;
  }, [kinds, heatmap, hotspots, hotspotLegend, palette]);

  // Map filters and Layers share the spot beside the corner buttons, so only one is open at a time.
  const [popout, setPopout] = useState<'filters' | 'layers' | null>(null);
  const togglePopout = (next: 'filters' | 'layers') => setPopout((open) => (open === next ? null : next));
  const layerFilters = useMemo<MapFilters | undefined>(() => {
    const groups = [
      ...(heatmap ? [{ id: 'heatmaps', label: 'Heatmaps', kinds: [HEATMAP_KIND] }] : []),
      ...(hotspots?.length ? [{ id: 'areas', label: hotspotLegend, kinds: [HOTSPOT_KIND] }] : []),
      ...(layers?.groups ?? []),
    ];
    return groups.length > 0 ? { label: 'Layers', icon: LayersIcon, sources: [{ id: LAYER_SOURCE, label: 'Layers', groups }] } : undefined;
  }, [layers, heatmap, hotspots, hotspotLegend]);
  const [hiddenKinds, setHiddenKinds] = useState<Set<string>>(
    () => new Set(Object.keys(panelKinds).filter((key) => panelKinds[key].defaultHidden)),
  );
  const heatmapOn = Boolean(heatmap) && !hiddenKinds.has(HEATMAP_KIND);
  const hotspotsOn = Boolean(hotspots?.length) && !hiddenKinds.has(HOTSPOT_KIND);
  const visibleHotspots = hotspotsOn ? hotspots : selectedHotspot ? [selectedHotspot] : [];
  const sections = useMemo(() => filterSections(filters), [filters]);
  const displaySettings = useMemo(
    () => [...sections.flatMap((section) => section.display ?? []), ...(filters?.sections ? (filters.display ?? []) : [])],
    [filters, sections],
  );
  const [display, setDisplay] = useState<Set<string>>(
    () => new Set(displaySettings.filter((setting) => setting.defaultOn).map((setting) => setting.id)),
  );
  const isOff = (controls: 'tooltip' | 'legend') =>
    displaySettings.some((setting) => setting.controls === controls && !display.has(setting.id));
  const showTooltip = !isOff('tooltip');
  const showLegend = !isOff('legend');
  const detailedHover = display.has('hoverDetails');
  const counts = useMemo(() => {
    const byKind: Record<string, number> = {};
    for (const feature of features) byKind[feature.kind] = (byKind[feature.kind] ?? 0) + 1;
    return byKind;
  }, [features]);
  const [sourceIds, setSourceIds] = useState<Record<string, string>>(() =>
    Object.fromEntries(sections.map((section) => [section.id, section.sources[0]?.id ?? ''])),
  );
  // Kinds outside each section's active source tab stay off the map, e.g. Global AIS ships while on SynMax.
  const offSource = useMemo(() => {
    const keysOf = (source: MapFilters['sources'][number]) =>
      source.groups.flatMap((group) => group.kinds.flatMap((item) => (typeof item === 'string' ? [item] : item.kinds)));
    return new Set(
      sections.flatMap((section) => {
        const activeId = sourceIds[section.id] ?? section.sources[0]?.id;
        const active = new Set(section.sources.filter((source) => source.id === activeId).flatMap(keysOf));
        return section.sources.flatMap(keysOf).filter((key) => !active.has(key));
      }),
    );
  }, [sections, sourceIds]);
  const shown = useMemo(
    () => features.filter((feature) => !hiddenKinds.has(feature.kind) && !offSource.has(feature.kind)),
    [features, hiddenKinds, offSource],
  );
  const legendKinds = Object.entries(kinds).filter(([key]) => counts[key] && !hiddenKinds.has(key) && !offSource.has(key));
  const legendRows = legendKinds.length + (heatmap && heatmapOn ? 1 : 0) + (hotspotsOn ? 1 : 0);
  // Null until the user toggles it: short legends start open, long ones (e.g. several products) start closed.
  const [legendOpen, setLegendOpen] = useState<boolean | null>(null);
  const legendExpanded = legendOpen ?? legendRows <= LEGEND_OPEN_ROWS;

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredHotspotId, setHoveredHotspotId] = useState<string | null>(null);
  const [hover, setHover] = useState<{ feature: MapFeature; x: number; y: number } | null>(null);
  const dotFeatures = useMemo(() => shown.filter((feature) => !kinds[feature.kind]?.icon), [shown, kinds]);
  const iconFeatures = useMemo(
    () =>
      shown.flatMap((feature) => {
        const icon = kinds[feature.kind]?.icon;
        return icon ? [{ ...feature, icon }] : [];
      }),
    [shown, kinds],
  );

  const [drawing, setDrawing] = useState(false);
  const [draft, setDraft] = useState<{ coordinate: [number, number]; pixel: [number, number] }[]>([]);
  const [pointer, setPointer] = useState<[number, number] | null>(null);
  const [prevEditing, setPrevEditing] = useState(editingReportArea);
  if (editingReportArea !== prevEditing) {
    setPrevEditing(editingReportArea);
    setDrawing(editingReportArea);
    setDraft([]);
    setPointer(null);
    if (editingReportArea) {
      setSelected(null);
      setHoveredId(null);
    }
  }
  const [drawn, setDrawn] = useState<Omit<MapAreaOfInterest, 'inside'>[]>(() => initialAreas ?? []);
  const [areaCount, setAreaCount] = useState(0);
  const [hoveredArea, setHoveredArea] = useState<string | null>(null);
  const areas = useMemo(() => withInside(drawn, shown), [drawn, shown]);
  // Chip card on a dashboard map keeps the docked panel, even before a feature is selected.
  const sidePanel = (dockedChip && (Boolean(slotId) || dockPanel || selected !== null)) || drawn.length > 0;
  const frameRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [rootSize, setRootSize] = useState({ width: 0, height: 0 });
  const [frameWidth, setFrameWidth] = useState(0);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new ResizeObserver(([entry]) => setRootSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  // Below this, the map + side panel stack instead of sitting in two columns, so a
  // narrow (mobile) map doesn't let the 320px panel crowd the map out entirely.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);
  const narrowFrame = frameWidth > 0 && frameWidth < 520;
  // Where the user dragged the detail card; it stays there for the next selection.
  const [cardMoved, setCardMoved] = useState<{ x: number; y: number } | null>(null);
  const [cardHeight, setCardHeight] = useState(0);
  const onCardHeight = useCallback((next: number) => setCardHeight(next), []);
  const cardPosition = {
    x: Math.max(0, Math.min(cardMoved?.x ?? Infinity, rootSize.width - DETAIL_CARD_WIDTH - (cardMoved ? 0 : CARD_CLEAR_OF_CONTROLS))),
    y: Math.max(0, Math.min(cardMoved?.y ?? CARD_INSET, rootSize.height - cardHeight)),
  };
  if (selectedId !== undefined && selectedId !== syncedId) {
    setSyncedId(selectedId);
    const hotspot = hotspots?.find((spot) => spot.id === selectedId) ?? null;
    if (hotspot) {
      setSelected(null);
      panTo(hotspot.position);
    } else {
      const feature = features.find((item) => item.id === selectedId) ?? null;
      setSelected(feature);
      if (feature && overlayChip && rootSize.width > 0) {
        const cardOnRight = cardPosition.x + DETAIL_CARD_WIDTH / 2 > rootSize.width / 2;
        const openCentre = cardOnRight ? cardPosition.x / 2 : (cardPosition.x + DETAIL_CARD_WIDTH + rootSize.width) / 2;
        const degPerPx = 360 / (512 * 2 ** viewState.zoom);
        panTo([feature.position[0] + (rootSize.width / 2 - openCentre) * degPerPx, feature.position[1]]);
      } else if (feature) panTo(feature.position);
    }
  }

  const [panelOpen, setPanelOpen] = useState(sidePanel);
  if (panelOpen !== sidePanel) {
    setPanelOpen(sidePanel);
    const shift = (sidePanel ? -1 : 1) * (PANEL_COL / 2);
    setViewState((view) => {
      const degPerPx = 360 / (512 * 2 ** view.zoom);
      return { ...view, longitude: view.longitude + shift * degPerPx };
    });
  }
  const changeAreas = (next: Omit<MapAreaOfInterest, 'inside'>[]) => {
    setDrawn(next);
    onAreasChange?.(withInside(next, shown));
  };
  const endDrawing = () => {
    setDrawing(false);
    setDraft([]);
    setPointer(null);
  };
  const stopDrawing = () => {
    endDrawing();
    if (editingReportArea) onReportAreaEdit?.(null);
  };
  const finishDrawing = () => {
    if (draft.length >= 3 && editingReportArea) {
      endDrawing();
      return onReportAreaEdit?.(draft.map((point) => point.coordinate));
    }
    if (draft.length >= 3) {
      const number = areaCount + 1;
      setAreaCount(number);
      changeAreas([...drawn, { id: `area-${number}`, name: `Area ${number}`, polygon: draft.map((point) => point.coordinate) }]);
    }
    stopDrawing();
  };
  const addPoint = (coordinate: [number, number], pixel: [number, number]) => {
    const [first] = draft;
    const last = draft[draft.length - 1];
    const near = (point: (typeof draft)[number]) => Math.hypot(point.pixel[0] - pixel[0], point.pixel[1] - pixel[1]) < CLOSE_PX;
    if (draft.length >= 3 && near(first)) return finishDrawing();
    // A double-click lands twice on the same spot; only the first click counts as a point.
    if (last && near(last)) return;
    setDraft([...draft, { coordinate, pixel }]);
  };

  const onDrawingKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') stopDrawing();
  });
  useEffect(() => {
    if (!drawing) return;
    const onKey = (event: KeyboardEvent) => onDrawingKey(event);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawing]);

  const areaLayers = useMemo(() => {
    const primary = hexToRgb(palette.primary);
    const path = [...draft.map((point) => point.coordinate), ...(pointer ? [pointer] : [])];
    return [
      drawn.length > 0 &&
        new PolygonLayer<Omit<MapAreaOfInterest, 'inside'>>({
          id: 'areas',
          data: drawn,
          getPolygon: (area) => area.polygon,
          getFillColor: (area) => [...primary, area.id === hoveredArea ? 80 : 40],
          getLineColor: [...primary, 255],
          lineWidthUnits: 'pixels',
          getLineWidth: (area) => (area.id === hoveredArea ? 3 : 2),
          updateTriggers: { getFillColor: hoveredArea, getLineWidth: hoveredArea },
        }),
      drawing &&
        path.length > 1 &&
        new PathLayer<[number, number][]>({
          id: 'area-draft',
          data: [path],
          getPath: (points) => points,
          getColor: [...primary, 255],
          widthUnits: 'pixels',
          getWidth: 2,
        }),
      drawing &&
        new ScatterplotLayer<{ coordinate: [number, number] }>({
          id: 'area-draft-vertices',
          data: draft,
          radiusUnits: 'pixels',
          getPosition: (point) => point.coordinate,
          getRadius: (_, { index }) => (index === 0 && draft.length >= 3 ? 6 : 4),
          getFillColor: [...hexToRgb(palette.card), 255],
          stroked: true,
          lineWidthUnits: 'pixels',
          getLineWidth: 2,
          getLineColor: [...primary, 255],
          updateTriggers: { getRadius: draft.length },
        }),
    ];
  }, [drawn, hoveredArea, draft, pointer, drawing, palette]);

  const heatPoints = useMemo(
    () => (heatmap ? features.filter((feature) => heatmap.kinds.includes(feature.kind)) : []),
    [features, heatmap],
  );

  const contextLayers = useMemo(() => {
    const primary = hexToRgb(palette.primary);
    const text = hexToRgb(palette.text);
    const card = hexToRgb(palette.card);
    const warning = hexToRgb(palette.warning);
    const error = hexToRgb(palette.error);
    const textStyle = {
      fontFamily: MAP_FONT,
      fontWeight: 600,
      getSize: 12,
      getColor: [...text, 255] as [number, number, number, number],
      background: true,
      getBackgroundColor: [...card, 230] as [number, number, number, number],
      backgroundPadding: [6, 3] as [number, number],
      backgroundBorderRadius: 4,
    };
    const areaTop = reportArea && reportArea.polygon.reduce((top, point) => (point[1] > top[1] ? point : top));
    return [
      heatmapOn &&
        heatPoints.length > 0 &&
        new HeatmapLayer<MapFeature>({
          id: 'heatmap',
          data: heatPoints,
          pickable: false,
          getPosition: (feature) => feature.position,
          radiusPixels: 70,
          intensity: 2,
          threshold: 0.03,
          colorRange: [
            [...warning, 70],
            [...warning, 130],
            [...warning, 180],
            [...error, 200],
            [...error, 230],
            [...error, 255],
          ],
        }),
      reportArea &&
        new PolygonLayer<{ polygon: MapArea[] }>({
          id: 'report-area-dim',
          data: [{ polygon: [WORLD_RING, reportArea.polygon] }],
          getPolygon: (item) => item.polygon,
          getFillColor: [...hexToRgb(palette.background), 150],
          stroked: false,
        }),
      reportArea &&
        new PolygonLayer<MapArea>({
          id: 'report-area',
          data: [reportArea.polygon],
          getPolygon: (polygon) => polygon,
          getFillColor: [...primary, 30],
          getLineColor: [...primary, 255],
          lineWidthUnits: 'pixels',
          getLineWidth: 2,
        }),
      reportArea &&
        areaTop &&
        new TextLayer<{ text: string; position: [number, number] }>({
          id: 'report-area-label',
          data: [{ text: reportArea.name, position: areaTop }],
          getPosition: (item) => item.position,
          getText: (item) => item.text,
          getAlignmentBaseline: 'bottom',
          getPixelOffset: [0, -6],
          ...textStyle,
        }),
    ];
  }, [heatmapOn, heatPoints, reportArea, palette]);

  // Keep the ring layer identity stable so hover does not rebuild it and immediately clear the pick.
  const hotspotRingLayer = useMemo(() => {
    if (!visibleHotspots?.length) return null;
    const text = hexToRgb(palette.text);
    return new ScatterplotLayer<MapHotspot>({
      id: 'hotspots',
      data: visibleHotspots,
      pickable: true,
      radiusUnits: 'meters',
      filled: true,
      getPosition: (spot) => spot.position,
      getRadius: (spot) => spot.radiusKm * 1000,
      getFillColor: (spot) => [...text, spot.id === selectedHotspot?.id ? 40 : 20],
      stroked: true,
      getLineColor: [...text, 200],
      lineWidthUnits: 'pixels',
      getLineWidth: (spot) => (spot.id === selectedHotspot?.id ? 3 : 1.5),
      updateTriggers: { getFillColor: selectedHotspot?.id, getLineWidth: selectedHotspot?.id },
    });
  }, [visibleHotspots, palette, selectedHotspot?.id]);

  const labelledHotspotIds = [hoveredHotspotId, selectedHotspot?.id].filter((id): id is string => Boolean(id));
  const hotspotLabelLayer = useMemo(() => {
    if (!hotspots?.length || labelledHotspotIds.length === 0) return null;
    const text = hexToRgb(palette.text);
    const card = hexToRgb(palette.card);
    return new TextLayer<MapHotspot>({
      id: 'hotspot-labels',
      data: hotspots.filter((spot) => labelledHotspotIds.includes(spot.id)),
      pickable: false,
      getPosition: (spot) => [
        spot.position[0] + spot.radiusKm / (KM_PER_DEGREE_LAT * Math.cos((spot.position[1] * Math.PI) / 180)),
        spot.position[1],
      ],
      getText: (spot) => spot.label,
      getTextAnchor: 'start',
      getAlignmentBaseline: 'center',
      getPixelOffset: [8, 0],
      fontFamily: MAP_FONT,
      fontWeight: 600,
      getSize: 12,
      getColor: [...text, 255],
      background: true,
      getBackgroundColor: [...card, 230],
      backgroundPadding: [6, 3],
      backgroundBorderRadius: 4,
    });
  }, [hotspots, labelledHotspotIds.join(','), palette]);

  const deckLayers = useMemo(() => {
    const rgb = (token: AtlasToken) => hexToRgb(palette[token]);
    return [
      ...contextLayers,
      hotspotRingLayer,
      ...areaLayers,
      new ScatterplotLayer<MapFeature>({
        id: 'features',
        data: dotFeatures,
        pickable: true,
        radiusUnits: 'pixels',
        getPosition: (feature) => feature.position,
        getRadius: (feature) => (kinds[feature.kind]?.radius ?? 5) + (feature.id === selected?.id ? 3 : 0),
        getFillColor: (feature) => [...rgb(kinds[feature.kind]?.color ?? 'primary'), 220],
        stroked: true,
        lineWidthUnits: 'pixels',
        getLineWidth: (feature) => (feature.id === selected?.id ? 2 : 1),
        getLineColor: (feature) => [...rgb(feature.id === selected?.id ? 'text' : 'background'), 255],
        autoHighlight: true,
        highlightColor: [...rgb('text'), 90],
        updateTriggers: { getRadius: selected?.id, getLineWidth: selected?.id, getLineColor: [selected?.id, scheme] },
      }),
      ...productIconLayers(
        ICON_LAYER,
        iconFeatures.map((feature) => (feature.id === selected?.id ? { ...feature, halo: true } : feature)),
        { hoveredId, pickable: true, haloBackdrop: palette.card, haloColor: SELECTED_HALO },
      ),
      hotspotLabelLayer,
    ];
  }, [contextLayers, hotspotRingLayer, hotspotLabelLayer, areaLayers, dotFeatures, iconFeatures, kinds, palette, scheme, selected, hoveredId]);

  return (
    <div
      ref={frameRef}
      className={classes.frame}
      data-side-panel={sidePanel ? 'right' : undefined}
      data-narrow={sidePanel && narrowFrame ? '' : undefined}
      style={sidePanel && narrowFrame ? undefined : { height }}
    >
      {sidePanel && (
        <MapSidePanel
          kinds={kinds}
          selected={dockedChip ? selected : null}
          emptyChip={dockedChip}
          onSelect={(feature) => {
            select(feature);
            if (feature) panTo(feature.position);
          }}
          areas={areas}
          onRemoveArea={(id) => {
            changeAreas(drawn.filter((area) => area.id !== id));
            setHoveredArea(null);
          }}
          onHoverArea={setHoveredArea}
        />
      )}
      <div
        ref={rootRef}
        className={classes.root}
        data-embedded={embedded || undefined}
        onDoubleClick={drawing ? finishDrawing : undefined}
      >
        <DeckGL
          ref={deckRef}
          viewState={viewState}
          onViewStateChange={({ viewState: next }) => setViewState(next as DeckViewState)}
          controller={{ doubleClickZoom: !drawing }}
          layers={deckLayers}
          pickingRadius={8}
          onClick={(info) => {
            if (drawing) {
              if (info.coordinate) addPoint(info.coordinate as [number, number], [info.x, info.y]);
              return;
            }
            if (info.object && 'radiusKm' in info.object) {
              selectHotspot(info.object as MapHotspot);
              return;
            }
            const feature = info.object && 'kind' in info.object ? (info.object as MapFeature) : null;
            select(feature);
          }}
          onHover={({ object, layer, coordinate, x, y }) => {
            if (drawing) {
              setPointer((coordinate as [number, number] | undefined) ?? null);
              setHover(null);
              return;
            }
            const under = deckRef.current?.deck?.pickObjects({ x, y, layerIds: ['hotspots'], width: 16, height: 16 }) ?? [];
            const hotspotId =
              (under[0]?.object as MapHotspot | undefined)?.id ??
              (layer?.id === 'hotspots' ? ((object as MapHotspot | undefined)?.id ?? null) : null);
            if (hotspotId !== hoveredHotspotId) setHoveredHotspotId(hotspotId);
            const feature = object && 'kind' in object ? (object as MapFeature) : null;
            const id = feature && (layer?.id === ICON_LAYER || layer?.id === 'features') ? feature.id : null;
            if (id !== hoveredId) setHoveredId(id);
            if (showTooltip && feature && id && id !== selected?.id) setHover({ feature, x, y });
            else setHover(null);
          }}
          getCursor={({ isHovering, isDragging }) =>
            isDragging ? 'grabbing' : drawing ? 'crosshair' : isHovering ? 'pointer' : 'grab'
          }
        >
          <Map ref={basemapRef} mapStyle={BASEMAP[scheme]} attributionControl={false} />
        </DeckGL>

        {showLegend && legendRows > 0 && (
          <div className={classes.legend}>
            <UnstyledButton
              className={classes.legendToggle}
              aria-expanded={legendExpanded}
              onClick={() => setLegendOpen(!legendExpanded)}
            >
              Legend
              <ChevronDown size={16} />
            </UnstyledButton>
            {legendExpanded && (
              <ul className={classes.legendList}>
                {legendKinds.map(([key, kind]) => (
                  <li key={key}>
                    <KindSymbol kind={kind} />
                    {kind.label}
                  </li>
                ))}
                {heatmap && heatmapOn && (
                  <li>
                    <span className={classes.heatSwatch} />
                    {heatmap.label} heatmap
                  </li>
                )}
                {hotspotsOn && (
                  <li>
                    <span className={classes.hotspotSwatch} />
                    {hotspotLegend}
                  </li>
                )}
              </ul>
            )}
          </div>
        )}

        {hover && hover.feature.id !== selected?.id && (
          <MapHoverCard feature={hover.feature} detailed={detailedHover} x={hover.x} y={hover.y} bounds={rootSize} />
        )}

        {overlayChip && selected && (
          <MapDetailCard
            feature={selected}
            kind={kinds[selected.kind]}
            onClose={() => select(null)}
            position={cardPosition}
            onPositionChange={setCardMoved}
            bounds={rootSize}
            onHeightChange={onCardHeight}
          />
        )}

        <div className={classes.topControls}>
          {drawing && (
            <div className={classes.areaChip} role="status">
              <span>
                {editingReportArea && <strong>New report area: </strong>}
                {draft.length < 3 ? 'Click the map to add points' : 'Double-click or click the first point to finish'}
              </span>
              <IconButton label="Cancel drawing" icon={<XClose size={14} />} size={24} onClick={stopDrawing} />
            </div>
          )}
          <div className={classes.topStack}>
            {showDate && <MapDatePicker value={mapDate} onChange={setMapDate} />}
            {showDraw && (
              <ControlButton
                label="Draw area of interest"
                active={drawing}
                onClick={() => {
                  if (drawing) return stopDrawing();
                  select(null);
                  setHoveredId(null);
                  setDrawing(true);
                }}
              >
                <AreaOfInterestIcon />
              </ControlButton>
            )}
          </div>
        </div>

        <div className={classes.controls}>
          <div className={classes.controlGroup}>
            <ControlButton label="Zoom in" onClick={() => zoomBy(ZOOM_STEP)}>
              <ZoomInIcon />
            </ControlButton>
            <ControlButton label="Zoom out" onClick={() => zoomBy(-ZOOM_STEP)}>
              <ZoomOutIcon />
            </ControlButton>
          </div>
          {showFilters && filters && (
            <ControlButton label={filters.label} active={popout === 'filters'} onClick={() => togglePopout('filters')}>
              <filters.icon size={20} />
            </ControlButton>
          )}
          {showLayers && (
            <ControlButton
              label="Layers"
              active={popout === 'layers'}
              onClick={layerFilters ? () => togglePopout('layers') : onLayers}
            >
              <LayersIcon />
            </ControlButton>
          )}
        </div>

        {showLayers && layerFilters && popout === 'layers' && (
          <MapFilterPanel
            filters={layerFilters}
            kinds={panelKinds}
            counts={{
              ...counts,
              ...(heatmap ? { [HEATMAP_KIND]: heatPoints.length } : {}),
              ...(hotspots?.length ? { [HOTSPOT_KIND]: hotspots.length } : {}),
            }}
            hidden={hiddenKinds}
            onHiddenChange={(hidden) => {
              setHiddenKinds(hidden);
              if (selected && hidden.has(selected.kind)) select(null);
            }}
            sourceIds={{ [SINGLE_SECTION]: LAYER_SOURCE }}
            onSourceChange={() => undefined}
            display={display}
            onDisplayChange={setDisplay}
            onClose={() => setPopout(null)}
          />
        )}

        {showFilters && filters && popout === 'filters' && (
          <MapFilterPanel
            filters={filters}
            kinds={kinds}
            counts={counts}
            hidden={hiddenKinds}
            onHiddenChange={(hidden) => {
              setHiddenKinds(hidden);
              if (selected && hidden.has(selected.kind)) select(null);
            }}
            sourceIds={sourceIds}
            onSourceChange={(sectionId, next) => {
              setSourceIds((current) => ({ ...current, [sectionId]: next }));
              if (selected) select(null);
            }}
            display={display}
            onDisplayChange={setDisplay}
            onClose={() => setPopout(null)}
          />
        )}
      </div>
    </div>
  );
}
