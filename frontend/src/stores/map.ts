import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { MapMarker, MapRoute, MapViewState, LocationSearchResult } from '../types/map.types';
import amapService from '../services/amap.service';

export const useMapStore = defineStore('map', () => {
  const mapContainer = ref<HTMLElement | null>(null);
  const isInitialized = ref(false);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const center = ref<[number, number]>([116.397428, 39.90923]);
  const zoom = ref(12);
  const markers = ref<MapMarker[]>([]);
  const routes = ref<MapRoute[]>([]);
  const selectedMarkerId = ref<string | null>(null);
  const searchResults = ref<LocationSearchResult[]>([]);

  const selectedMarker = computed(() =>
    markers.value.find(m => m.id === selectedMarkerId.value) || null
  );

  async function initialize(): Promise<void> {
    if (isInitialized.value) return;

    isLoading.value = true;
    error.value = null;

    try {
      const apiKey = import.meta.env.VITE_AMAP_API_KEY || '';
      await amapService.initialize({
        apiKey,
        version: '2.0',
        plugins: ['AMap.PlaceSearch', 'AMap.Geocoder', 'AMap.Driving']
      });

      isInitialized.value = true;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to initialize map';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  function setContainer(container: HTMLElement): void {
    mapContainer.value = container;
  }

  function setCenter(lng: number, lat: number): void {
    center.value = [lng, lat];
    amapService.setCenter([lng, lat]);
  }

  function setZoom(newZoom: number): void {
    zoom.value = newZoom;
    amapService.setZoom(newZoom);
  }

  function addMarker(marker: MapMarker): void {
    markers.value.push(marker);
    amapService.addMarker(marker);
  }

  function addMarkers(newMarkers: MapMarker[]): void {
    newMarkers.forEach(marker => addMarker(marker));
  }

  function removeMarker(id: string): void {
    markers.value = markers.value.filter(m => m.id !== id);
    amapService.removeMarker(id);
  }

  function clearMarkers(): void {
    markers.value = [];
    amapService.clearMarkers();
  }

  function selectMarker(id: string | null): void {
    selectedMarkerId.value = id;
  }

  function addRoute(route: MapRoute): void {
    routes.value.push(route);
    amapService.addRoute(route);
  }

  function removeRoute(id: string): void {
    routes.value = routes.value.filter(r => r.id !== id);
    amapService.removeRoute(id);
  }

  function clearRoutes(): void {
    routes.value = [];
    amapService.clearRoutes();
  }

  async function searchPlaces(keywords: string, city?: string): Promise<LocationSearchResult[]> {
    isLoading.value = true;
    error.value = null;

    try {
      const results = await amapService.search({ keywords, city });
      searchResults.value = results;
      return results;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Search failed';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  async function geocode(address: string, city?: string): Promise<{ lng: number; lat: number } | null> {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await amapService.geocode(address, city);
      if (result) {
        return { lng: result.location.lng, lat: result.location.lat };
      }
      return null;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Geocode failed';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  async function getAddress(lnglat: [number, number]): Promise<string | null> {
    try {
      return await amapService.regeocode(lnglat);
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Reverse geocode failed';
      return null;
    }
  }

  async function getDrivingRoute(
    origin: [number, number],
    destination: [number, number],
    waypoints?: [number, number][]
  ): Promise<MapRoute | null> {
    isLoading.value = true;
    error.value = null;

    try {
      const route = await amapService.getDrivingRoute({
        origin,
        destination,
        waypoints
      });

      if (route) {
        addRoute(route);
      }

      return route;
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Route planning failed';
      throw e;
    } finally {
      isLoading.value = false;
    }
  }

  function fitView(): void {
    amapService.fitView();
  }

  function showMarkerInfo(marker: MapMarker): void {
    amapService.showInfoWindow({
      content: `
        <div class="map-info-window">
          <h4>${marker.title}</h4>
          ${marker.description ? `<p>${marker.description}</p>` : ''}
        </div>
      `,
      position: marker.position,
      title: marker.title
    });
  }

  function reset(): void {
    clearMarkers();
    clearRoutes();
    center.value = [116.397428, 39.90923];
    zoom.value = 12;
    selectedMarkerId.value = null;
    searchResults.value = [];
  }

  function destroy(): void {
    amapService.destroy();
    isInitialized.value = false;
    mapContainer.value = null;
  }

  return {
    mapContainer,
    isInitialized,
    isLoading,
    error,
    center,
    zoom,
    markers,
    routes,
    selectedMarkerId,
    selectedMarker,
    searchResults,
    initialize,
    setContainer,
    setCenter,
    setZoom,
    addMarker,
    addMarkers,
    removeMarker,
    clearMarkers,
    selectMarker,
    addRoute,
    removeRoute,
    clearRoutes,
    searchPlaces,
    geocode,
    getAddress,
    getDrivingRoute,
    fitView,
    showMarkerInfo,
    reset,
    destroy
  };
});
