/**
 * Sample timeline data for the three domain variants, lifted from the Atlas
 * starter story files. The starter derived cluster members from live map
 * features; here they are inlined as a static, representative sample.
 */

/* ----------------------------------------------------------------- vessel -- */

export interface EventVessel {
  name: string
  type: string
  flag: string
  /** Went dark before the event, which is the story the week is telling. */
  wentDark?: boolean
}

/** One ship in a dark cluster; the parent card is the anchorage, these are the evidence. */
export interface DarkClusterVessel {
  featureId: string
  name: string
  type: string
  flag: string
  seen: string
}

interface VesselBase {
  id: string
  date: string
  dateLabel: string
  where: string
  featureId: string
}

export interface DarkEvent extends VesselBase {
  kind: 'dark' | 'light'
  count: number
  detail: string
  vessels: DarkClusterVessel[]
}

export interface StsEvent extends VesselBase {
  kind: 'sts'
  vessels: [EventVessel, EventVessel]
}

export interface SpoofingEvent extends VesselBase {
  kind: 'spoofing'
  vessel: EventVessel
  claimed: string
  days: number
}

export type VesselEvent = DarkEvent | StsEvent | SpoofingEvent

const darkFujairah: DarkClusterVessel[] = [
  { featureId: 'fuj-d1', name: 'GULF SERENITY', type: 'Tanker', flag: 'Panama', seen: 'Nov 16, 2026' },
  { featureId: 'fuj-d2', name: 'DESERT WIND', type: 'Tanker', flag: 'Gabon', seen: 'Nov 15, 2026' },
  { featureId: 'fuj-d3', name: 'SILK HORIZON', type: 'Bulk carrier', flag: 'Comoros', seen: 'Nov 15, 2026' },
  { featureId: 'fuj-d4', name: 'AZURE DAWN', type: 'Tanker', flag: 'Cameroon', seen: 'Nov 14, 2026' },
  { featureId: 'fuj-d5', name: 'MERIDIAN STAR', type: 'Tanker', flag: 'Togo', seen: 'Nov 13, 2026' },
  { featureId: 'fuj-d6', name: 'CORAL REEF', type: 'Cargo', flag: 'Sierra Leone', seen: 'Nov 12, 2026' },
]

const darkKhorFakkan: DarkClusterVessel[] = [
  { featureId: 'khf-d1', name: 'NORTHERN CREST', type: 'Tanker', flag: 'Palau', seen: 'Nov 16, 2026' },
  { featureId: 'khf-d2', name: 'EMERALD BAY', type: 'Tanker', flag: 'Cook Islands', seen: 'Nov 15, 2026' },
  { featureId: 'khf-d3', name: 'OCEAN PRELUDE', type: 'Bulk carrier', flag: 'Tanzania', seen: 'Nov 14, 2026' },
  { featureId: 'khf-d4', name: 'STELLA MARIS', type: 'Tanker', flag: 'Panama', seen: 'Nov 13, 2026' },
  { featureId: 'khf-d5', name: 'IRON PETREL', type: 'Cargo', flag: 'Gabon', seen: 'Nov 12, 2026' },
]

const lightFujairah: DarkClusterVessel[] = [
  { featureId: 'fuj-l1', name: 'BLUE MERIDIAN', type: 'Tanker', flag: 'Marshall Islands', seen: 'Nov 16, 2026' },
  { featureId: 'fuj-l2', name: 'HARMONY SEAS', type: 'Tanker', flag: 'Liberia', seen: 'Nov 15, 2026' },
  { featureId: 'fuj-l3', name: 'AMBER TIDE', type: 'Bulk carrier', flag: 'Singapore', seen: 'Nov 14, 2026' },
  { featureId: 'fuj-l4', name: 'PACIFIC ENVOY', type: 'Tanker', flag: 'Malta', seen: 'Nov 13, 2026' },
]

const lightKhorFakkan: DarkClusterVessel[] = [
  { featureId: 'khf-l1', name: 'CRIMSON ARROW', type: 'Tanker', flag: 'India', seen: 'Nov 16, 2026' },
  { featureId: 'khf-l2', name: 'VELVET SKY', type: 'Tanker', flag: 'Marshall Islands', seen: 'Nov 15, 2026' },
  { featureId: 'khf-l3', name: 'GRAND MARINER', type: 'Cargo', flag: 'Liberia', seen: 'Nov 14, 2026' },
]

/** The week's notable events in order, so the timeline reads as the story the header summarizes. */
export const vesselEvents: VesselEvent[] = [
  {
    id: 'aoi-dark-cluster-fujairah',
    kind: 'dark',
    date: '2026-11-10',
    dateLabel: 'Nov 10 – 16',
    where: 'Fujairah anchorage',
    featureId: 'fujairah',
    count: 11,
    detail: "11 vessels seen with AIS off, the week's largest cluster",
    vessels: darkFujairah,
  },
  {
    id: 'aoi-dark-cluster-khor',
    kind: 'dark',
    date: '2026-11-10',
    dateLabel: 'Nov 10 – 16',
    where: 'Khor Fakkan anchorage',
    featureId: 'khor-fakkan',
    count: 7,
    detail: '7 vessels seen with AIS off',
    vessels: darkKhorFakkan,
  },
  {
    id: 'aoi-light-cluster-fujairah',
    kind: 'light',
    date: '2026-11-10',
    dateLabel: 'Nov 10 – 16',
    where: 'Fujairah anchorage',
    featureId: 'fujairah',
    count: 9,
    detail: '9 vessels imaged while AIS was on',
    vessels: lightFujairah,
  },
  {
    id: 'aoi-light-cluster-khor',
    kind: 'light',
    date: '2026-11-10',
    dateLabel: 'Nov 10 – 16',
    where: 'Khor Fakkan anchorage',
    featureId: 'khor-fakkan',
    count: 6,
    detail: '6 vessels imaged while AIS was on',
    vessels: lightKhorFakkan,
  },
  {
    id: 'aoi-spoof-1',
    kind: 'spoofing',
    date: '2026-11-09',
    dateLabel: 'Nov 9 – 16',
    where: 'West of Musandam',
    featureId: 'aoi-spoof-1',
    vessel: { name: 'NORTHERN JADE', type: 'Tanker', flag: 'Gabon' },
    claimed: 'Off Ras Tanura, 410 km away',
    days: 7,
  },
  {
    id: 'aoi-sts-3',
    kind: 'sts',
    date: '2026-11-11',
    dateLabel: 'Nov 11',
    where: 'Fujairah anchorage',
    featureId: 'aoi-sts-3',
    vessels: [
      { name: 'KAPTAN ADIL', type: 'Bulk carrier', flag: 'Tanzania' },
      { name: 'OCEAN MIRA', type: 'Tanker', flag: 'Panama' },
    ],
  },
  {
    id: 'aoi-sts-1',
    kind: 'sts',
    date: '2026-11-12',
    dateLabel: 'Nov 12 – 14',
    where: 'Fujairah anchorage',
    featureId: 'aoi-sts-1',
    vessels: [
      { name: 'SEA LOTUS', type: 'Tanker', flag: 'Cameroon', wentDark: true },
      { name: 'AL MARJAN', type: 'Tanker', flag: 'Comoros' },
    ],
  },
  {
    id: 'aoi-spoof-2',
    kind: 'spoofing',
    date: '2026-11-12',
    dateLabel: 'Nov 12 – 16',
    where: 'Strait of Hormuz',
    featureId: 'aoi-spoof-2',
    vessel: { name: 'PEARL OF ASIA', type: 'Tanker', flag: 'Sierra Leone' },
    claimed: 'Off Jask, 95 km away',
    days: 4,
  },
  {
    id: 'aoi-sts-2',
    kind: 'sts',
    date: '2026-11-13',
    dateLabel: 'Nov 13 – 15',
    where: 'Fujairah anchorage',
    featureId: 'aoi-sts-2',
    vessels: [
      { name: 'ARDEN VALE', type: 'Tanker', flag: 'Palau', wentDark: true },
      { name: 'Unidentified (~180 m)', type: 'Tanker', flag: 'Unknown' },
    ],
  },
  {
    id: 'aoi-spoof-4',
    kind: 'spoofing',
    date: '2026-11-15',
    dateLabel: 'Nov 15 – 16',
    where: 'Gulf of Oman',
    featureId: 'aoi-spoof-4',
    vessel: { name: 'HELIOS 7', type: 'Tanker', flag: 'Cook Islands' },
    claimed: 'In the Arabian Sea, 300 km away',
    days: 1,
  },
]

export const VESSEL_DESCRIPTION =
  'The week\u2019s ship-to-ship and spoofing events, in order. Click an event to find it on the map.'

/* ---------------------------------------------------------------- wellpad -- */

export interface PadSite {
  featureId: string
  name: string
  operator: string
  place: string
}

interface WellpadBase {
  id: string
  date: string
  dateLabel: string
  where: string
  featureId: string
}

export interface RigClusterEvent extends WellpadBase {
  kind: 'rigCluster'
  count: number
  detail: string
  pads: PadSite[]
}

export interface RigEvent extends WellpadBase {
  kind: 'rig'
  operator: string
  pad: string
  detail: string
}

export interface FracEvent extends WellpadBase {
  kind: 'frac'
  operator: string
  pad: string
  stages: number
  detail?: string
}

export type WellpadEvent = RigClusterEvent | RigEvent | FracEvent

const txPads: PadSite[] = [
  { featureId: 'hv-rig-tx-1', name: 'Harrison 18H', operator: 'Comstock', place: 'Harrison County' },
  { featureId: 'hv-rig-tx-2', name: 'Panola 7H', operator: 'Aethon', place: 'Panola County' },
  { featureId: 'hv-rig-tx-3', name: 'Rusk 11H', operator: 'Rockcliff', place: 'Rusk County' },
  { featureId: 'hv-rig-tx-4', name: 'Shelby 4H', operator: 'BPX', place: 'Shelby County' },
  { featureId: 'hv-rig-tx-5', name: 'Nacogdoches 2H', operator: 'Comstock', place: 'Nacogdoches County' },
  { featureId: 'hv-rig-tx-6', name: 'San Augustine 9H', operator: 'Aethon', place: 'San Augustine County' },
  { featureId: 'hv-rig-tx-7', name: 'Harrison 25H', operator: 'Comstock', place: 'Harrison County' },
  { featureId: 'hv-rig-tx-8', name: 'Panola 14H', operator: 'Rockcliff', place: 'Panola County' },
]

const laPads: PadSite[] = [
  { featureId: 'hv-rig-la-1', name: 'DeSoto 6H', operator: 'Expand Energy', place: 'DeSoto Parish' },
  { featureId: 'hv-rig-la-2', name: 'Caddo 3H', operator: 'Sabine O&G', place: 'Caddo Parish' },
  { featureId: 'hv-rig-la-3', name: 'Red River 1H', operator: 'Aethon', place: 'Red River Parish' },
  { featureId: 'hv-rig-la-4', name: 'Bossier 8H', operator: 'Expand Energy', place: 'Bossier Parish' },
  { featureId: 'hv-rig-la-5', name: 'Bienville 2H', operator: 'Sabine O&G', place: 'Bienville Parish' },
]

/** Notable wellpad activity in the last 90 days, in date order. Click an event to find it on the map. */
export const wellpadEvents: WellpadEvent[] = [
  {
    id: 'hv-ev-tx-rigs',
    kind: 'rigCluster',
    date: '2026-08-22',
    dateLabel: 'Aug 22 – Nov 18',
    where: 'Haynesville - TX',
    featureId: 'haynesville-tx',
    count: 11,
    detail: '11 new rigs on the Texas side, most of the basin\u2019s net adds',
    pads: txPads,
  },
  {
    id: 'hv-ev-expand',
    kind: 'rig',
    date: '2026-09-03',
    dateLabel: 'Sep 3',
    where: 'DeSoto Parish, LA',
    featureId: 'hv-rig-expand-desoto',
    operator: 'Expand Energy',
    pad: 'DeSoto 12H',
    detail: 'Spud on a new Haynesville - LA pad',
  },
  {
    id: 'hv-ev-comstock',
    kind: 'frac',
    date: '2026-09-18',
    dateLabel: 'Sep 18',
    where: 'Harrison County, TX',
    featureId: 'hv-frac-comstock-harrison',
    operator: 'Comstock',
    pad: 'Harrison 22H',
    stages: 48,
  },
  {
    id: 'hv-ev-la-rigs',
    kind: 'rigCluster',
    date: '2026-10-02',
    dateLabel: 'Oct 2 – Nov 18',
    where: 'Haynesville - LA',
    featureId: 'haynesville-la',
    count: 5,
    detail: '5 new rigs in NW Louisiana, slower than Texas but still adding',
    pads: laPads,
  },
  {
    id: 'hv-ev-aethon',
    kind: 'frac',
    date: '2026-10-14',
    dateLabel: 'Oct 14',
    where: 'Panola County, TX',
    featureId: 'hv-frac-aethon-panola',
    operator: 'Aethon',
    pad: 'Panola DUC 4H',
    stages: 36,
    detail: 'DUC conversion — inventory coming onto gas',
  },
  {
    id: 'hv-ev-bpx',
    kind: 'frac',
    date: '2026-10-28',
    dateLabel: 'Oct 28',
    where: 'Shelby County, TX',
    featureId: 'hv-frac-bpx-shelby',
    operator: 'BPX',
    pad: 'Shelby 9H',
    stages: 41,
  },
  {
    id: 'hv-ev-sabine',
    kind: 'rig',
    date: '2026-11-06',
    dateLabel: 'Nov 6',
    where: 'Caddo Parish, LA',
    featureId: 'hv-rig-sabine-caddo',
    operator: 'Sabine O&G',
    pad: 'Caddo 8H',
    detail: 'Latest Louisiana spud in the 90-day window',
  },
  {
    id: 'hv-ev-rockcliff',
    kind: 'frac',
    date: '2026-11-12',
    dateLabel: 'Nov 12',
    where: 'Rusk County, TX',
    featureId: 'hv-frac-rockcliff-tx',
    operator: 'Rockcliff',
    pad: 'Rusk 15H',
    stages: 22,
  },
]

export const WELLPAD_DESCRIPTION =
  'Last 90 days of Haynesville rig and frac activity. Click an event to find it on the map.'

/* --------------------------------------------------------------- facility -- */

export interface FacilitySite {
  featureId: string
  name: string
  operator: string
  place: string
}

interface FacilityBase {
  id: string
  date: string
  dateLabel: string
  where: string
  featureId: string
}

export interface TerminalClusterEvent extends FacilityBase {
  kind: 'terminalCluster'
  count: number
  detail: string
  sites: FacilitySite[]
}

export interface LngEvent extends FacilityBase {
  kind: 'lng'
  operator: string
  site: string
  detail: string
}

export interface LiquefactionEvent extends FacilityBase {
  kind: 'liquefaction'
  operator: string
  site: string
  detail: string
}

export interface CompressorEvent extends FacilityBase {
  kind: 'compressor'
  operator: string
  site: string
  detail: string
}

export type FacilityEvent = TerminalClusterEvent | LngEvent | LiquefactionEvent | CompressorEvent

const txTerminals: FacilitySite[] = [
  { featureId: 'gc-lng-corpus', name: 'Corpus Christi', operator: 'Cheniere', place: 'Texas' },
  { featureId: 'gc-lng-freeport', name: 'Freeport LNG', operator: 'Freeport LNG', place: 'Texas' },
  { featureId: 'gc-lng-golden', name: 'Golden Pass', operator: 'QatarEnergy / ExxonMobil', place: 'Texas' },
]

const laTerminals: FacilitySite[] = [
  { featureId: 'gc-lng-sabine', name: 'Sabine Pass', operator: 'Cheniere', place: 'Louisiana' },
  { featureId: 'gc-lng-cameron', name: 'Cameron LNG', operator: 'Sempra', place: 'Louisiana' },
  { featureId: 'gc-lng-calcasieu', name: 'Calcasieu Pass', operator: 'Venture Global', place: 'Louisiana' },
]

/** Notable facility activity in the last 90 days, in date order. Click an event to find it on the map. */
export const facilityEvents: FacilityEvent[] = [
  {
    id: 'gc-ev-tx',
    kind: 'terminalCluster',
    date: '2026-08-22',
    dateLabel: 'Aug 22 – Nov 18',
    where: 'Texas terminals',
    featureId: 'gc-hot-tx',
    count: 3,
    detail: '42 cargoes from Corpus and Freeport; Golden Pass still building',
    sites: txTerminals,
  },
  {
    id: 'gc-ev-sabine',
    kind: 'lng',
    date: '2026-09-08',
    dateLabel: 'Sep 8',
    where: 'Cameron Parish, LA',
    featureId: 'gc-lng-sabine',
    operator: 'Cheniere',
    site: 'Sabine Pass',
    detail: 'Peak 90-day feedgas of 4.2 Bcf/d, most of it Haynesville molecules',
  },
  {
    id: 'gc-ev-plaquemines',
    kind: 'liquefaction',
    date: '2026-09-24',
    dateLabel: 'Sep 24',
    where: 'Plaquemines Parish, LA',
    featureId: 'gc-liq-plaquemines-t2',
    operator: 'Venture Global',
    site: 'Plaquemines Train 2',
    detail: 'First cargo off Train 2 — new US export capacity coming online',
  },
  {
    id: 'gc-ev-la',
    kind: 'terminalCluster',
    date: '2026-10-01',
    dateLabel: 'Oct 1 – Nov 18',
    where: 'Louisiana terminals',
    featureId: 'gc-hot-la',
    count: 3,
    detail: '72 cargoes from Sabine, Cameron and Calcasieu, 58% of the corridor',
    sites: laTerminals,
  },
  {
    id: 'gc-ev-kinder',
    kind: 'compressor',
    date: '2026-10-16',
    dateLabel: 'Oct 16',
    where: 'Calcasieu Parish, LA',
    featureId: 'gc-comp-kinder-sabine',
    operator: 'Kinder Morgan',
    site: 'Gillis station',
    detail: 'Expansion in service, adding 0.4 Bcf/d of feed toward Sabine Pass',
  },
  {
    id: 'gc-ev-golden',
    kind: 'lng',
    date: '2026-11-04',
    dateLabel: 'Nov 4',
    where: 'Jefferson County, TX',
    featureId: 'gc-lng-golden',
    operator: 'QatarEnergy / ExxonMobil',
    site: 'Golden Pass',
    detail: 'Tank hydrotest complete; still the next large train not yet on gas',
  },
  {
    id: 'gc-ev-freeport',
    kind: 'lng',
    date: '2026-11-12',
    dateLabel: 'Nov 12',
    where: 'Brazoria County, TX',
    featureId: 'gc-lng-freeport',
    operator: 'Freeport LNG',
    site: 'Freeport LNG',
    detail: 'Back at nameplate after a short outage — Texas cargoes resume',
  },
]

export const FACILITY_DESCRIPTION =
  'Last 90 days of Gulf Coast LNG facility activity. Click an event to find it on the map.'
