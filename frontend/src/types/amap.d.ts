declare namespace AMap {
  class Map {
    constructor(container: string | HTMLElement, options?: MapOptions);
    destroy(): void;
    setCenter(lnglat: LngLat | [number, number]): void;
    getCenter(): LngLat | null;
    setZoom(zoom: number): void;
    getZoom(): number;
    add(overlay: Overlay | Overlay[]): void;
    remove(overlay: Overlay | Overlay[]): void;
    on(event: string, handler: (e: unknown) => void): void;
    setFitView(overlay?: Overlay | null, padding?: number[], maxZoom?: number): void;
  }

  interface MapOptions {
    zoom?: number;
    center?: [number, number];
    resizeEnable?: boolean;
    doubleClickZoom?: boolean;
    keyboard?: boolean;
    interactive?: boolean;
  }

  class LngLat {
    constructor(lng: number, lat: number);
    getLng(): number;
    getLat(): number;
  }

  class Marker {
    constructor(options?: MarkerOptions);
    setPosition(position: LngLat | [number, number]): void;
    getPosition(): LngLat | null;
    setTitle(title: string): void;
    on(event: string, handler: (e: unknown) => void): void;
  }

  interface MarkerOptions {
    position: LngLat | [number, number];
    title?: string;
    icon?: Icon;
    extData?: Record<string, unknown>;
  }

  class Icon {
    constructor(options: IconOptions);
  }

  interface IconOptions {
    size: Size;
    image: string;
    imageSize?: Size;
  }

  class Size {
    constructor(width: number, height: number);
  }

  class Polyline {
    constructor(options: PolylineOptions);
  }

  interface PolylineOptions {
    path: [number, number][];
    strokeColor?: string;
    strokeWeight?: number;
    strokeOpacity?: number;
    extData?: Record<string, unknown>;
  }

  class InfoWindow {
    constructor(options?: InfoWindowOptions);
    open(map: Map, position: LngLat): void;
    close(): void;
  }

  interface InfoWindowOptions {
    content?: string;
    position?: LngLat | [number, number];
    offset?: Pixel;
  }

  class Pixel {
    constructor(x: number, y: number);
  }

  class Overlay {}

  class PlaceSearch {
    constructor(options?: PlaceSearchOptions);
    search(keywords: string, callback: (status: string, result: unknown) => void): void;
  }

  interface PlaceSearchOptions {
    city?: string;
    citylimit?: boolean;
    type?: string;
    pageSize?: number;
    pageNum?: number;
  }

  class Geocoder {
    constructor(options?: GeocoderOptions);
    getLocation(address: string, callback: (status: string, result: unknown) => void): void;
    getAddress(lnglat: [number, number], callback: (status: string, result: unknown) => void): void;
  }

  interface GeocoderOptions {
    city?: string;
  }

  class Driving {
    constructor(options?: DrivingOptions);
    search(
      origin: [number, number],
      destination: [number, number],
      options: { waypoints?: [number, number][] },
      callback: (status: string, result: unknown) => void
    ): void;
  }

  interface DrivingOptions {
    strategy?: number;
    extensions?: string;
  }
}

interface Window {
  AMap: typeof AMap;
}
