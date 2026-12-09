import type { MapIconSet } from '../types'
import battery from '../assets/energy/battery.svg'
import compressorStation from '../assets/energy/compressor-station.svg'
import datacenter from '../assets/energy/datacenter.svg'
import fracCrew from '../assets/energy/frac-crew.svg'
import gas from '../assets/energy/gas.svg'
import liquefaction from '../assets/energy/liquefaction.svg'
import lng from '../assets/energy/lng.svg'
import regasification from '../assets/energy/regasification.svg'
import rig from '../assets/energy/rig.svg'
import solar from '../assets/energy/solar.svg'
import well from '../assets/energy/well.svg'
import wind from '../assets/energy/wind.svg'

/** Energy map icons from the "Data type icons" Figma frame, drawn at their native 20px. */
const icon = (url: string, color: string): MapIconSet => ({ color, default: { url, width: 20, height: 20 } })

const WHITE = '#FFFFFF'

export const vulcanIcons = {
  solar: icon(solar, WHITE),
  gas: icon(gas, WHITE),
  wind: icon(wind, WHITE),
  battery: icon(battery, WHITE),
  lng: icon(lng, WHITE),
  compressorStation: icon(compressorStation, WHITE),
  datacenter: icon(datacenter, WHITE),
  regasification: icon(regasification, WHITE),
  liquefaction: icon(liquefaction, WHITE),
}

export const hyperionIcons = {
  well: icon(well, '#25A72C'),
  rig: icon(rig, '#2483F8'),
  fracCrew: icon(fracCrew, '#FF4E4E'),
}
