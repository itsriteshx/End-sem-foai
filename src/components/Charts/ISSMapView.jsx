import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const ISS_ICON = L.divIcon({
  html: '<div class="iss-marker-icon">🛸</div>',
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  className: '',
});

export default function ISSMapView({ currentPosition, positionHistory }) {
  const mapRef    = useRef(null);
  const leafletRef  = useRef(null);
  const markerRef   = useRef(null);
  const polylineRef = useRef(null);

  // Initialize map once
  useEffect(() => {
    if (!mapRef.current || leafletRef.current) return;

    const map = L.map(mapRef.current, {
      center: [0, 0],
      zoom: 2,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '© OpenStreetMap contributors © CARTO',
      subdomains: 'abcd',
      maxZoom: 10,
    }).addTo(map);

    leafletRef.current  = map;
    markerRef.current   = L.marker([0, 0], { icon: ISS_ICON }).addTo(map);
    polylineRef.current = L.polyline([], { color: '#378ADD', weight: 2.5, opacity: 0.8 }).addTo(map);

    return () => {
      map.remove();
      leafletRef.current  = null;
      markerRef.current   = null;
      polylineRef.current = null;
    };
  }, []);

  // Update marker and polyline when position changes
  useEffect(() => {
    if (!leafletRef.current || !currentPosition) return;
    const { lat, lon } = currentPosition;
    const latlng = [lat, lon];

    markerRef.current.setLatLng(latlng);
    markerRef.current
      .unbindTooltip()
      .bindTooltip(
        `<strong>🛸 ISS</strong><br/>Lat: ${lat.toFixed(4)}<br/>Lon: ${lon.toFixed(4)}`,
        { permanent: false, direction: 'top', className: 'iss-tooltip' }
      );

    leafletRef.current.panTo(latlng, { animate: true, duration: 1 });

    // Draw last 15 positions
    const trail = positionHistory.slice(-15).map((p) => [p.lat, p.lon]);
    polylineRef.current.setLatLngs(trail);
  }, [currentPosition, positionHistory]);

  return (
    <div
      ref={mapRef}
      id="iss-map"
      className="w-full rounded-2xl overflow-hidden"
      style={{ height: '320px', minHeight: '250px' }}
    />
  );
}
