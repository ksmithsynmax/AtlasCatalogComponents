import { MapIcon } from '../icons'
import type {
  MapDisplaySetting,
  MapFeature,
  MapFeatureKind,
  MapFilters,
  MapLayers,
  MapViewState,
} from '../types'
import type { AtlasProduct } from './products'
import { theiaIcons } from './theiaIcons'
import { hyperionIcons, vulcanIcons } from './energyIcons'
import stsImage from '../assets/satellite/ship-to-ship.jpg'

export interface MapKit {
  kinds: Record<string, MapFeatureKind>
  features: MapFeature[]
  initialViewState: MapViewState
  filters?: MapFilters
  layers?: MapLayers
}

/** Every product map can hide its legend; on a combined map it is one map-wide switch. */
export const LEGEND_SETTING: MapDisplaySetting = {
  id: 'legend',
  label: 'Show legend on map',
  defaultOn: true,
  controls: 'legend',
}

/** The kit's reference features (if any). Empty maps keep these, since they aren't query results. */
export function layerFeatures(kit: MapKit): MapFeature[] {
  const keys = new Set(
    kit.layers?.groups.flatMap((group) =>
      group.kinds.flatMap((item) => (typeof item === 'string' ? [item] : item.kinds)),
    ),
  )
  return kit.features.filter((feature) => keys.has(feature.kind))
}

/** Deterministic pseudo-random numbers so sample maps look the same on every load. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

type Box = { west: number; south: number; east: number; north: number }

function scatter(
  seed: number,
  count: number,
  box: Box,
  make: (index: number, random: () => number) => Omit<MapFeature, 'position'>,
): MapFeature[] {
  const random = seeded(seed)
  return Array.from({ length: count }, (_, index) => ({
    ...make(index, random),
    position: [
      box.west + random() * (box.east - box.west),
      box.south + random() * (box.north - box.south),
    ] as [number, number],
  }))
}

const pick = <T,>(items: T[], random: () => number) => items[Math.floor(random() * items.length)]

const HORMUZ: Box = { west: 55.6, south: 25.5, east: 57.3, north: 27.0 }
const GULF_OF_OMAN: Box = { west: 56.4, south: 23.6, east: 59.8, north: 26.2 }
const HAYNESVILLE: Box = { west: -95.3, south: 30.9, east: -92.2, north: 33.3 }
const GULF_COAST: Box = { west: -97.0, south: 28.5, east: -90.8, north: 30.7 }

const VESSEL_NAMES = ['Gulf Star', 'Ocean Pearl', 'Sea Falcon', 'Desert Rose', 'Blue Horizon', 'Sea Lotus', 'Eastern Wave']
const VESSEL_TYPES = ['Tanker', 'Cargo', 'Bulk carrier', 'Tug', 'Unclassified']
const FLAGS = ['Panama', 'Liberia', 'Marshall Islands', 'UAE', 'Iran']
const PORTS = ['Fujairah', 'Jebel Ali', 'Bandar Abbas', 'Sohar']
const SATELLITES = ['PlanetScope', 'Sentinel-1', 'Sentinel-2']
const OPERATORS = ['Comstock', 'Aethon', 'Expand Energy', 'BPX']
const FACILITY_OPERATORS = ['NextEra', 'Venture Global', 'Cheniere', 'Entergy']

/** Sample data per product. Theia (ships) uses real detection icons; the energy
 *  products use colored dots, which the map core draws for kinds without an icon. */
export const sampleMapKits: Record<AtlasProduct, MapKit> = {
  theia: {
    initialViewState: { longitude: 57.0, latitude: 25.4, zoom: 6.2 },
    kinds: {
      ais: { label: 'AIS', color: 'success', icon: theiaIcons.ais, description: 'Vessels broadcasting their position over AIS.' },
      light: { label: 'Light', color: 'accent3', icon: theiaIcons.light, description: "Satellite detections matched to a vessel's AIS broadcast." },
      dark: { label: 'Dark', color: 'warning', icon: theiaIcons.dark, description: 'Satellite detections of vessels with AIS switched off.' },
      unattributed: { label: 'Unattributed', color: 'error', icon: theiaIcons.unattributed, description: "Detections we couldn't match to a known vessel." },
      spoofing: { label: 'Spoofing', color: 'accent1', icon: theiaIcons.spoofedPosition, description: "Positions where a vessel's AIS doesn't match satellite truth." },
      sts: { label: 'Ship-to-ship', color: 'secondary', icon: theiaIcons.sts, description: 'Two vessels alongside each other: a possible transfer.' },
      stsAis: { label: 'AIS ship-to-ship', color: 'success', icon: theiaIcons.stsAis, description: 'Two AIS tracks that meet and linger together.' },
      similar: { label: 'Similar ships', color: 'secondary', icon: theiaIcons.similar, description: "Detections that look like a vessel you're tracking." },
    },
    filters: {
      label: 'Map filters',
      icon: MapIcon,
      showEmpty: true,
      sources: [
        {
          id: 'synmax',
          label: 'SynMax',
          groups: [
            { id: 'data', label: 'SynMax data', kinds: ['ais', 'light', 'dark', 'unattributed'] },
            { id: 'analytics', label: 'SynMax analytics', kinds: ['spoofing', 'sts', 'stsAis', 'similar'] },
          ],
        },
      ],
      display: [
        { id: 'sanctioned', label: 'Show only sanctioned ships', configurable: true },
        { id: 'hoverInfo', label: 'Show ship info on hover', defaultOn: true, controls: 'tooltip' },
        LEGEND_SETTING,
      ],
    },
    features: [
      ...scatter(5, 10, GULF_OF_OMAN, (index, random) => ({
        id: `ais-${index}`,
        kind: 'ais',
        name: `${pick(VESSEL_NAMES, random)} ${index + 1}`,
        heading: random() * 360,
        properties: { Type: pick(VESSEL_TYPES, random), Flag: pick(FLAGS, random), Speed: `${(random() * 14).toFixed(1)} kn`, Destination: pick(PORTS, random) },
      })),
      ...scatter(11, 8, HORMUZ, (index, random) => ({
        id: `light-${index}`,
        kind: 'light',
        name: pick(VESSEL_NAMES, random),
        heading: random() * 360,
        properties: { IMO: String(9300000 + index), MMSI: String(538000000 + index), Length: `${Math.round(60 + random() * 260)} m`, 'Ship type': pick(VESSEL_TYPES, random), Flag: pick(FLAGS, random), Source: pick(SATELLITES, random) },
      })),
      ...scatter(23, 5, HORMUZ, (index, random) => ({
        id: `dark-${index}`,
        kind: 'dark',
        name: index === 0 ? 'SEA LOTUS' : pick(VESSEL_NAMES, random),
        heading: random() * 360,
        properties: { IMO: String(9410000 + index), MMSI: String(636000000 + index), Length: `${Math.round(90 + random() * 240)} m`, Width: `${Math.round(12 + random() * 40)} m`, Heading: `${Math.round(random() * 360)}°`, Flag: pick(FLAGS, random), 'Hours dark': (random() * 60).toFixed(1) },
      })),
      ...scatter(29, 4, GULF_OF_OMAN, (index, random) => ({
        id: `unattributed-${index}`,
        kind: 'unattributed',
        name: `Unattributed ${210 + index}`,
        heading: random() * 360,
        properties: { Length: `${Math.round(40 + random() * 200)} m`, Source: pick(SATELLITES, random), Confidence: `${Math.round(60 + random() * 35)}%` },
      })),
      ...scatter(31, 5, HORMUZ, (index, random) => ({
        id: `spoofing-${index}`,
        kind: 'spoofing',
        name: pick(VESSEL_NAMES, random),
        properties: { Flag: pick(FLAGS, random), 'Distance off': `${Math.round(20 + random() * 400)} km`, 'Spoofing for': `${Math.round(1 + random() * 30)} d` },
      })),
      ...scatter(37, 3, HORMUZ, (index, random) => ({
        id: `sts-${index}`,
        kind: 'sts',
        name: `Ship-to-ship ${index + 1}`,
        image: { url: stsImage, caption: `${pick(SATELLITES, random)}, Nov 10 09:12 UTC` },
        properties: { Vessels: 2, Detected: `${26 + index} Oct`, Source: pick(SATELLITES, random) },
      })),
      ...scatter(41, 3, GULF_OF_OMAN, (index, random) => ({
        id: `sts-ais-${index}`,
        kind: 'stsAis',
        name: `AIS ship-to-ship ${index + 1}`,
        properties: { Vessels: 2, Duration: `${Math.round(4 + random() * 30)} h`, Started: `${20 + index} Oct` },
      })),
      ...scatter(43, 2, HORMUZ, (index, random) => ({
        id: `similar-${index}`,
        kind: 'similar',
        name: `Similar ship ${index + 1}`,
        heading: random() * 360,
        properties: { 'Looks like': `${pick(VESSEL_NAMES, random)} ${index + 1}`, Match: `${Math.round(70 + random() * 25)}%` },
      })),
    ],
  },

  hyperion: {
    initialViewState: { longitude: -93.7, latitude: 32.1, zoom: 7 },
    kinds: {
      well: { label: 'Wells', color: 'success', icon: hyperionIcons.well, description: 'Well pads, producing or waiting on completion.' },
      rig: { label: 'Rigs', color: 'primary', icon: hyperionIcons.rig, description: 'Drilling rigs observed in the last 90 days.' },
      fracCrew: { label: 'Frac crews', color: 'error', icon: hyperionIcons.fracCrew, description: 'Completion crews on a pad in the last 90 days.' },
    },
    filters: {
      label: 'Map filters',
      icon: MapIcon,
      sources: [{ id: 'hyperion', label: 'Hyperion', groups: [{ id: 'activity', label: 'Wellpad activity', kinds: ['well', 'rig', 'fracCrew'] }] }],
      display: [LEGEND_SETTING],
    },
    features: [
      ...scatter(41, 60, HAYNESVILLE, (index, random) => ({
        id: `well-${index}`,
        kind: 'well',
        name: `Well HV-${120 + index}`,
        properties: { Operator: pick(OPERATORS, random), Status: pick(['Producing', 'Completing', 'Drilled, uncompleted'], random) },
      })),
      ...scatter(53, 8, HAYNESVILLE, (index, random) => ({
        id: `rig-${index}`,
        kind: 'rig',
        name: `Rig ${index + 1}`,
        properties: { Operator: pick(OPERATORS, random), 'Days on site': Math.ceil(random() * 40) },
      })),
      ...scatter(59, 6, HAYNESVILLE, (index, random) => ({
        id: `frac-${index}`,
        kind: 'fracCrew',
        name: `Frac crew ${index + 1}`,
        properties: { Operator: pick(OPERATORS, random), 'Stages completed': Math.ceil(random() * 60) },
      })),
    ],
  },

  vulcan: {
    initialViewState: { longitude: -93.8, latitude: 29.9, zoom: 7 },
    kinds: {
      lng: { label: 'LNG', color: 'primary', icon: vulcanIcons.lng, description: 'LNG export terminals.' },
      gas: { label: 'Natural gas', color: 'accent3', icon: vulcanIcons.gas, description: 'Gas-fired generation.' },
      solar: { label: 'Solar', color: 'warning', icon: vulcanIcons.solar, description: 'Utility-scale solar plants.' },
      wind: { label: 'Wind', color: 'success', icon: vulcanIcons.wind, description: 'Onshore wind farms.' },
      battery: { label: 'Battery', color: 'accent1', icon: vulcanIcons.battery, description: 'Grid-scale storage.' },
      datacenter: { label: 'Datacenter', color: 'error', icon: vulcanIcons.datacenter, description: 'Power load competing with liquefaction.' },
    },
    filters: {
      label: 'Map filters',
      icon: MapIcon,
      sources: [
        {
          id: 'vulcan',
          label: 'Vulcan',
          groups: [
            { id: 'lng', label: 'LNG and gas', kinds: ['lng', 'gas'] },
            { id: 'power', label: 'Power and load', kinds: ['solar', 'wind', 'battery', 'datacenter'] },
          ],
        },
      ],
      display: [LEGEND_SETTING],
    },
    features: [
      ...(['lng', 'gas', 'solar', 'wind', 'battery', 'datacenter'] as const).flatMap((kind, typeIndex) =>
        scatter(67 + typeIndex * 7, 4, GULF_COAST, (index, random) => ({
          id: `vulcan-${kind}-${index}`,
          kind,
          name: `${kind === 'lng' ? 'LNG' : kind[0].toUpperCase() + kind.slice(1)} ${index + 1}`,
          properties: { Operator: pick(FACILITY_OPERATORS, random), Capacity: `${Math.round(20 + random() * 480)} MW`, Status: pick(['Operating', 'Under construction', 'Planned'], random) },
        })),
      ),
    ],
  },
}
