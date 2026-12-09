import '../../../Map/lib/maplibre'
import { Deck, MapView, type LayersList, type MapViewState } from '@deck.gl/core'
import { Map as MapLibreMap } from 'maplibre-gl'

/** Longest wait for basemap tiles or icon images before drawing the frame anyway. */
const LOAD_TIMEOUT_MS = 8000
const POLL_MS = 16

interface LayerManagerInternals {
  updateLayers(): void
  getLayers(): { isLoaded: boolean }[]
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Draws a basemap and deck.gl layers at a fixed size, one frame at a time, for video export.
 * Both maps render on demand into an off-screen container, and each frame is drawn only once
 * its tiles and icons have loaded, so no frame shows a half-loaded map.
 */
export class MapFrameRenderer {
  private readonly container: HTMLDivElement
  private readonly map: MapLibreMap
  private readonly deck: Deck<MapView>
  private readonly pixelRatio: number

  private constructor(container: HTMLDivElement, map: MapLibreMap, deck: Deck<MapView>, pixelRatio: number) {
    this.container = container
    this.map = map
    this.deck = deck
    this.pixelRatio = pixelRatio
  }

  /** `width` and `height` are CSS px; the canvases hold `pixelRatio` times as many pixels. */
  static async create(
    width: number,
    height: number,
    style: string,
    view: MapViewState,
    pixelRatio = 1,
  ): Promise<MapFrameRenderer> {
    const container = document.createElement('div')
    // Off-screen but laid out, so both WebGL canvases get their full size.
    Object.assign(container.style, {
      position: 'fixed',
      left: '-100000px',
      top: '0',
      width: `${width}px`,
      height: `${height}px`,
      pointerEvents: 'none',
    })
    const mapElement = document.createElement('div')
    Object.assign(mapElement.style, { position: 'absolute', inset: '0' })
    container.append(mapElement)
    document.body.append(container)

    const map = new MapLibreMap({
      container: mapElement,
      style,
      center: [view.longitude, view.latitude],
      zoom: view.zoom,
      interactive: false,
      attributionControl: false,
      pixelRatio,
      // Labels would otherwise fade in over several frames each time the camera moves.
      fadeDuration: 0,
      canvasContextAttributes: { preserveDrawingBuffer: true },
    })
    let deckLoaded: () => void = () => {}
    const deckReady = new Promise<void>((resolve) => (deckLoaded = resolve))
    const deck = new Deck<MapView>({
      parent: container,
      width,
      height,
      views: new MapView({ repeat: true }),
      viewState: view,
      controller: false,
      useDevicePixels: pixelRatio === 1 ? false : pixelRatio,
      _animate: false,
      layers: [],
      onLoad: () => deckLoaded(),
    })
    await Promise.all([new Promise((resolve) => map.once('load', resolve)), deckReady])
    return new MapFrameRenderer(container, map, deck, pixelRatio)
  }

  /** Renders `layers` over the basemap at `view` and draws the result into `ctx` at (x, y), in canvas pixels. */
  async draw(ctx: CanvasRenderingContext2D, x: number, y: number, view: MapViewState, layers: LayersList) {
    this.map.jumpTo({ center: [view.longitude, view.latitude], zoom: view.zoom })
    this.deck.setProps({ viewState: view, layers })
    await this.settle()
    this.map.redraw()
    this.renderDeck('video frame')
    const { width, height } = this.container.getBoundingClientRect()
    const [w, h] = [width * this.pixelRatio, height * this.pixelRatio]
    ctx.drawImage(this.map.getCanvas(), x, y, w, h)
    ctx.drawImage(this.deck.getCanvas()!, x, y, w, h)
  }

  /** Waits until the basemap has its tiles and every layer has its data and images. */
  private async settle() {
    const deadline = performance.now() + LOAD_TIMEOUT_MS
    for (;;) {
      // A synchronous render requests the tiles the new camera needs.
      this.map.redraw()
      this.renderDeck('video settle')
      if ((this.map.areTilesLoaded() && this.layersLoaded()) || performance.now() > deadline) return
      await sleep(POLL_MS)
    }
  }

  // `layerManager` isn't public API, but deck.gl only applies new layers on its next animation frame,
  // and it's the only way to ask whether icon atlases have loaded.
  private get layerManager() {
    return (this.deck as unknown as { layerManager?: LayerManagerInternals }).layerManager
  }

  /** Applies the latest layers and draws them now, rather than on deck.gl's next animation frame. */
  private renderDeck(reason: string) {
    this.layerManager?.updateLayers()
    this.deck.redraw(reason)
  }

  private layersLoaded() {
    return this.layerManager?.getLayers().every((layer) => layer.isLoaded) ?? false
  }

  destroy() {
    this.deck.finalize()
    this.map.remove()
    this.container.remove()
  }
}
