export interface MapConfig {
  apiKey: string;
  version?: string;
  plugins?: string[];
}

export interface MapMarker {
  id: string;
  position: [number, number];
  title: string;
  description?: string;
  icon?: string;
  type: 'attraction' | 'hotel' | 'restaurant' | 'transport' | 'custom';
  data?: Record<string, unknown>;
}

export interface MapInfoWindow {
  content: string;
  position: [number, number];
  title?: string;
}

export interface MapRoute {
  id: string;
  name: string;
  startPoint: [number, number];
  endPoint: [number, number];
  waypoints?: [number, number][];
  color?: string;
  type: 'driving' | 'walking' | 'transit' | ' bicycling';
  distance?: number;
  duration?: number;
}

export interface LocationSearchResult {
  id: string;
  name: string;
  address: string;
  location: [number, number];
  type?: string;
  phone?: string;
  rating?: number;
  distance?: number;
}

export interface GeoCodeResult {
  formattedAddress: string;
  addressComponent: {
    province: string;
    city: string;
    district: string;
    township: string;
    street: string;
    streetNumber: string;
  };
  location: {
    lat: number;
    lng: number;
  };
}

export interface MapViewState {
  center: [number, number];
  zoom: number;
  markers: MapMarker[];
  infoWindows: MapInfoWindow[];
  routes: MapRoute[];
  selectedMarkerId: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface MapSearchParams {
  keywords: string;
  city?: string;
  cityLimit?: boolean;
  type?: string;
  pageSize?: number;
  pageNum?: number;
}

export interface DrivingRouteParams {
  origin: [number, number];
  destination: [number, number];
  strategy?: 0 | 1 | 2 | 3 | 4 | 5;
  extensions?: 'base' | 'all';
  waypoints?: [number, number][];
}

export interface MapEventHandlers {
  onMarkerClick?: (marker: MapMarker) => void;
  onMapClick?: (position: [number, number]) => void;
  onZoomChange?: (zoom: number) => void;
  onDragEnd?: (center: [number, number]) => void;
}
