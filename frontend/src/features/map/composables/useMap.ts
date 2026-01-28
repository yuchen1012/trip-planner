import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useMapStore } from '../../stores/map';
import type { MapMarker, MapRoute } from '../../types/map.types';

export function useMap(containerId: string = 'amap-container') {
  const mapStore = useMapStore();
  const containerRef = ref<HTMLElement | null>(null);
  const isReady = ref(false);

  async function initMap(): Promise<void> {
    if (!containerRef.value) {
      containerRef.value = document.getElementById(containerId) as HTMLElement;
    }

    if (!containerRef.value) {
      throw new Error(`Map container #${containerId} not found`);
    }

    mapStore.setContainer(containerRef.value);
    await mapStore.initialize();
    isReady.value = true;
  }

  function centerOnLocation(lng: number, lat: number, zoom?: number): void {
    mapStore.setCenter(lng, lat);
    if (zoom !== undefined) {
      mapStore.setZoom(zoom);
    }
  }

  function addAttractionMarker(
    id: string,
    lng: number,
    lat: number,
    title: string,
    description?: string
  ): void {
    mapStore.addMarker({
      id,
      position: [lng, lat],
      title,
      description,
      type: 'attraction'
    });
  }

  function addHotelMarker(
    id: string,
    lng: number,
    lat: number,
    title: string,
    description?: string
  ): void {
    mapStore.addMarker({
      id,
      position: [lng, lat],
      title,
      description,
      type: 'hotel'
    });
  }

  function addRestaurantMarker(
    id: string,
    lng: number,
    lat: number,
    title: string,
    description?: string
  ): void {
    mapStore.addMarker({
      id,
      position: [lng, lat],
      title,
      description,
      type: 'restaurant'
    });
  }

  function addMarkersFromDayPlan(dayPlan: {
    attractions: Array<{ id: string; name: string; coordinates: [number, number]; description?: string }>;
    hotel?: { id: string; name: string; coordinates: [number, number] };
    restaurants: Array<{ id: string; name: string; coordinates: [number, number] }>;
  }): void {
    dayPlan.attractions.forEach((attraction, index) => {
      addAttractionMarker(
        `day-attraction-${dayPlan.attractions.length > 1 ? index : ''}-${attraction.id}`,
        attraction.coordinates[0],
        attraction.coordinates[1],
        attraction.name,
        attraction.description
      );
    });

    if (dayPlan.hotel) {
      addHotelMarker(
        `day-hotel-${dayPlan.hotel.id}`,
        dayPlan.hotel.coordinates[0],
        dayPlan.hotel.coordinates[1],
        dayPlan.hotel.name
      );
    }

    dayPlan.restaurants.forEach((restaurant, index) => {
      addRestaurantMarker(
        `day-restaurant-${dayPlan.restaurants.length > 1 ? index : ''}-${restaurant.id}`,
        restaurant.coordinates[0],
        restaurant.coordinates[1],
        restaurant.name
      );
    });
  }

  async function showRoute(
    origin: [number, number],
    destination: [number, number],
    waypoints?: [number, number][]
  ): Promise<MapRoute | null> {
    return await mapStore.getDrivingRoute(origin, destination, waypoints);
  }

  function clearMap(): void {
    mapStore.clearMarkers();
    mapStore.clearRoutes();
  }

  function focusOnMarkers(): void {
    if (mapStore.markers.length > 0) {
      mapStore.fitView();
    }
  }

  function selectMarker(id: string | null): void {
    mapStore.selectMarker(id);
    if (id) {
      const marker = mapStore.markers.find(m => m.id === id);
      if (marker) {
        mapStore.showMarkerInfo(marker);
      }
    }
  }

  async function searchNearby(
    keywords: string,
    center?: [number, number],
    radius: number = 1000
  ): Promise<ReturnType<typeof mapStore.searchPlaces>> {
    return await mapStore.searchPlaces(keywords);
  }

  async function getCurrentLocation(): Promise<[number, number] | null> {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve([position.coords.longitude, position.coords.latitude]);
        },
        () => {
          resolve(null);
        },
        { enableHighAccuracy: true }
      );
    });
  }

  onUnmounted(() => {
    mapStore.destroy();
  });

  return {
    mapStore,
    containerRef,
    isReady,
    initMap,
    centerOnLocation,
    addAttractionMarker,
    addHotelMarker,
    addRestaurantMarker,
    addMarkersFromDayPlan,
    showRoute,
    clearMap,
    focusOnMarkers,
    selectMarker,
    searchNearby,
    getCurrentLocation
  };
}
