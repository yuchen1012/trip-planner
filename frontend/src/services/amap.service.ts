import type {
  MapConfig,
  MapMarker,
  MapRoute,
  LocationSearchResult,
  GeoCodeResult,
  MapSearchParams,
  DrivingRouteParams
} from '../types/map.types';

class AmapService {
  private static instance: AmapService;
  private map: AMap.Map | null = null;
  private config: MapConfig | null = null;
  private isInitialized = false;
  private initPromise: Promise<void> | null = null;
  private markers: Map<string, AMap.Marker> = new Map();
  private polylines: Map<string, AMap.Polyline | AMap.Overlay.Group> = new Map();
  private infoWindows: Map<string, AMap.InfoWindow> = new Map();

  private constructor() {}

  static getInstance(): AmapService {
    if (!AmapService.instance) {
      AmapService.instance = new AmapService();
    }
    return AmapService.instance;
  }

  async initialize(config: MapConfig): Promise<void> {
    if (this.isInitialized && this.map) {
      return;
    }

    if (this.initPromise) {
      return this.initPromise;
    }

    this.config = config;
    this.initPromise = this.loadScript(config).then(() => {
      return this.initMap(config);
    });

    return this.initPromise;
  }

  private loadScript(config: MapConfig): Promise<void> {
    return new Promise((resolve, reject) => {
      if ((window as unknown as { AMap?: unknown }).AMap) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://webapi.amap.com/maps?v=${config.version || '2.0'}&key=${config.apiKey}&plugin=${(config.plugins || []).join(',')}`;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Amap script'));
      document.head.appendChild(script);
    });
  }

  private initMap(config: MapConfig): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!window.AMap) {
        reject(new Error('AMap not loaded'));
        return;
      }

      try {
        this.map = new window.AMap.Map('amap-container', {
          zoom: 12,
          center: [116.397428, 39.90923],
          resizeEnable: true,
          doubleClickZoom: true,
          keyboard: true,
          interactive: true
        });

        this.map.on('complete', () => {
          this.isInitialized = true;
          resolve();
        });

        this.map.on('error', (e: unknown) => {
          reject(new Error(`Map error: ${JSON.stringify(e)}`));
        });
      } catch (e) {
        reject(e);
      }
    });
  }

  getMap(): AMap.Map | null {
    return this.map;
  }

  isReady(): boolean {
    return this.isInitialized && this.map !== null;
  }

  setCenter(lnglat: [number, number], zoom?: number): void {
    if (!this.map) return;
    this.map.setCenter(lnglat);
    if (zoom !== undefined) {
      this.map.setZoom(zoom);
    }
  }

  getCenter(): [number, number] | null {
    if (!this.map) return null;
    const center = this.map.getCenter();
    return center ? [center.getLng(), center.getLat()] : null;
  }

  setZoom(zoom: number): void {
    if (!this.map) return;
    this.map.setZoom(zoom);
  }

  getZoom(): number {
    return this.map?.getZoom() || 12;
  }

  async search(params: MapSearchParams): Promise<LocationSearchResult[]> {
    if (!this.map) {
      throw new Error('Map not initialized');
    }

    return new Promise((resolve, reject) => {
      window.AMap.plugin('AMap.PlaceSearch', () => {
        const placeSearch = new window.AMap.PlaceSearch({
          city: params.city || '全国',
          citylimit: params.cityLimit || false,
          type: params.type || '',
          pageSize: params.pageSize || 10,
          pageNum: params.pageNum || 1
        });

        placeSearch.search(params.keywords, (status: string, result: unknown) => {
          if (status === 'complete' && result) {
            const searchResult = result as { poiList?: { poi?: Array<{ id: string; name: string; address: string; location: { lng: number; lat: number }; type: string; phone?: string }> } };
            const results: LocationSearchResult[] = (searchResult.poiList?.poi || []).map(poi => ({
              id: poi.id,
              name: poi.name,
              address: poi.address || '',
              location: [poi.location.lng, poi.location.lat],
              type: poi.type,
              phone: poi.phone
            }));
            resolve(results);
          } else if (status === 'no_data') {
            resolve([]);
          } else {
            reject(new Error(`Search failed: ${status}`));
          }
        });
      });
    });
  }

  async geocode(address: string, city?: string): Promise<GeoCodeResult | null> {
    if (!this.map) {
      throw new Error('Map not initialized');
    }

    return new Promise((resolve, reject) => {
      window.AMap.plugin('AMap.Geocoder', () => {
        const geocoder = new window.AMap.Geocoder({
          city: city || '全国'
        });

        geocoder.getLocation(address, (status: string, result: unknown) => {
          if (status === 'complete' && result) {
            const geocodeResult = result as { geocodes?: Array<{ formattedAddress: string; addressComponent: { province: string; city: string; district: string; township: string; street: string; streetNumber: string }; location: { lat: number; lng: number } }> };
            if (geocodeResult.geocodes && geocodeResult.geocodes.length > 0) {
              const geo = geocodeResult.geocodes[0];
              resolve({
                formattedAddress: geo.formattedAddress,
                addressComponent: geo.addressComponent,
                location: geo.location
              });
            } else {
              resolve(null);
            }
          } else {
            reject(new Error(`Geocode failed: ${status}`));
          }
        });
      });
    });
  }

  async regeocode(lnglat: [number, number]): Promise<string | null> {
    if (!this.map) {
      throw new Error('Map not initialized');
    }

    return new Promise((resolve, reject) => {
      window.AMap.plugin('AMap.Geocoder', () => {
        const geocoder = new window.AMap.Geocoder({});

        geocoder.getAddress(lnglat, (status: string, result: unknown) => {
          if (status === 'complete' && result) {
            const regeocodeResult = result as { regeocode: { formattedAddress: string } };
            resolve(regeocodeResult.regeocode?.formattedAddress || null);
          } else {
            resolve(null);
          }
        });
      });
    });
  }

  async getDrivingRoute(params: DrivingRouteParams): Promise<MapRoute | null> {
    if (!this.map) {
      throw new Error('Map not initialized');
    }

    return new Promise((resolve, reject) => {
      window.AMap.plugin('AMap.Driving', () => {
        const driving = new window.AMap.Driving({
          strategy: params.strategy ?? 0,
          extensions: params.extensions || 'base'
        });

        driving.search(
          params.origin,
          params.destination,
          { waypoints: params.waypoints },
          (status: string, result: unknown) => {
            if (status === 'complete' && result) {
              const drivingResult = result as { routes?: Array<{ distance: number; time: number; steps?: Array<{ start_location: { lng: number; lat: number }; end_location: { lng: number; lat: number }; path: string }> }> };
              if (drivingResult.routes && drivingResult.routes.length > 0) {
                const route = drivingResult.routes[0];
                const routePath: [number, number][] = [];
                if (route.steps) {
                  route.steps.forEach(step => {
                    routePath.push([step.start_location.lng, step.start_location.lat]);
                    const pathPoints = step.path.split(';');
                    pathPoints.forEach(point => {
                      const [lng, lat] = point.split(',').map(Number);
                      routePath.push([lng, lat]);
                    });
                    routePath.push([step.end_location.lng, step.end_location.lat]);
                  });
                }

                resolve({
                  id: `route-${Date.now()}`,
                  name: '驾车路线',
                  startPoint: params.origin,
                  endPoint: params.destination,
                  waypoints: params.waypoints,
                  type: 'driving',
                  distance: route.distance,
                  duration: route.time
                });
              } else {
                resolve(null);
              }
            } else {
              reject(new Error(`Driving route failed: ${status}`));
            }
          }
        );
      });
    });
  }

  addMarker(marker: MapMarker): void {
    if (!this.map) return;

    const iconConfig = this.getMarkerIcon(marker.type);

    const amapMarker = new window.AMap.Marker({
      position: new window.AMap.LngLat(marker.position[0], marker.position[1]),
      title: marker.title,
      icon: iconConfig,
      extData: { id: marker.id }
    });

    amapMarker.on('click', () => {
      if (marker.description) {
        this.showInfoWindow({
          content: `<div class="info-window">
            <h4>${marker.title}</h4>
            <p>${marker.description}</p>
          </div>`,
          position: marker.position,
          title: marker.title
        });
      }
    });

    this.map.add(amapMarker);
    this.markers.set(marker.id, amapMarker);
  }

  addMarkers(markers: MapMarker[]): void {
    markers.forEach(marker => this.addMarker(marker));
  }

  removeMarker(id: string): void {
    const marker = this.markers.get(id);
    if (marker && this.map) {
      this.map.remove(marker);
      this.markers.delete(id);
    }
  }

  clearMarkers(): void {
    if (!this.map) return;
    this.markers.forEach(marker => this.map?.remove(marker));
    this.markers.clear();
  }

  getMarker(id: string): AMap.Marker | undefined {
    return this.markers.get(id);
  }

  private getMarkerIcon(type: MapMarker['type']): AMap.Icon {
    const icons: Record<string, string> = {
      attraction: 'https://a.amap.com/jsapi/static/image/plugin/marker.png',
      hotel: 'https://a.amap.com/jsapi/static/image/plugin/hotel.png',
      restaurant: 'https://a.amap.com/jsapi/static/image/plugin/restaurant.png',
      transport: 'https://a.amap.com/jsapi/static/image/plugin/transport.png'
    };

    const defaultIcon = 'https://a.amap.com/jsapi/static/image/plugin/marker.png';

    return new window.AMap.Icon({
      size: new window.AMap.Size(32, 32),
      image: icons[type] || defaultIcon,
      imageSize: new window.AMap.Size(32, 32)
    });
  }

  addRoute(route: MapRoute): void {
    if (!this.map) return;

    const path: [number, number][] = [route.startPoint, ...(route.waypoints || []), route.endPoint];

    const polyline = new window.AMap.Polyline({
      path: path,
      strokeColor: route.color || '#1890ff',
      strokeWeight: 5,
      strokeOpacity: 0.8,
      extData: { id: route.id }
    });

    this.map.add(polyline);
    this.polylines.set(route.id, polyline);
  }

  removeRoute(id: string): void {
    const polyline = this.polylines.get(id);
    if (polyline && this.map) {
      this.map.remove(polyline);
      this.polylines.delete(id);
    }
  }

  clearRoutes(): void {
    if (!this.map) return;
    this.polylines.forEach(polyline => this.map?.remove(polyline));
    this.polylines.clear();
  }

  showInfoWindow(infoWindow: { content: string; position: [number, number]; title?: string }): void {
    if (!this.map) return;

    this.hideAllInfoWindows();

    const info = new window.AMap.InfoWindow({
      content: infoWindow.content,
      position: new window.AMap.LngLat(infoWindow.position[0], infoWindow.position[1]),
      offset: new window.AMap.Pixel(0, -30)
    });

    info.open(this.map, new window.AMap.LngLat(infoWindow.position[0], infoWindow.position[1]));
    this.infoWindows.set('current', info);
  }

  hideAllInfoWindows(): void {
    this.infoWindows.forEach(info => info.close());
    this.infoWindows.clear();
  }

  fitView(padding?: { top?: number; right?: number; bottom?: number; left?: number }): void {
    if (!this.map || this.markers.size === 0) return;

    const positions: unknown[] = [];
    this.markers.forEach(marker => {
      const position = marker.getPosition();
      if (position) {
        positions.push(position);
      }
    });

    if (positions.length > 0) {
      this.map.setFitView(null, padding);
    }
  }

  destroy(): void {
    this.clearMarkers();
    this.clearRoutes();
    this.hideAllInfoWindows();

    if (this.map) {
      this.map.destroy();
      this.map = null;
    }

    this.isInitialized = false;
    this.initPromise = null;
  }
}

export const amapService = AmapService.getInstance();
export default amapService;
