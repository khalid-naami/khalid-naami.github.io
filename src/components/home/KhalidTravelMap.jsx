import React, { useEffect, useRef, useState } from 'react';

const cities = [
  { name: 'Rabat', coords: [34.0209, -6.8416], photo: '/img/travel/rabat.webp' },
  { name: 'Marrakech', coords: [31.6295, -7.9811] },
  { name: 'Tangier', coords: [35.7595, -5.8340] },
  { name: 'Laayoune', coords: [27.1500, -13.2033] },
  { name: 'Madrid', coords: [40.4168, -3.7038] },
  { name: 'Barcelona', coords: [41.3851, 2.1734] },
  { name: 'Paris', coords: [48.8566, 2.3522] },
  { name: 'Rome', coords: [41.9028, 12.4964] },
  { name: 'Istanbul', coords: [41.0082, 28.9784] },
  { name: 'Ankara', coords: [39.9334, 32.8597] },
  { name: 'Dubai', coords: [25.2048, 55.2708] },
];

export default function KhalidTravelMap() {
  const [selectedCity, setSelectedCity] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(mapContainerRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible || !mapContainerRef.current || mapInstanceRef.current) return;

    let cancelled = false;

    Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]).then(([leafletMod]) => {
      if (cancelled || !mapContainerRef.current || mapInstanceRef.current) return;
      const L = leafletMod.default || leafletMod;

      const map = L.map(mapContainerRef.current, {
        center: [35, 10],
        zoom: 3.5,
        scrollWheelZoom: false,
        attributionControl: false,
      });

      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 18 },
      ).addTo(map);

      const defaultIcon = L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconSize: [28, 46],
        iconAnchor: [14, 46],
      });

      cities.forEach((city) => {
        const popupHtml = city.photo
          ? `<div style="text-align:center;color:#333"><strong style="display:block;margin-bottom:8px">${city.name}</strong><img src="${city.photo}" alt="${city.name}" style="width:150px;border-radius:4px;border:1px solid #ddd" /></div>`
          : `<div style="text-align:center;color:#333"><strong style="display:block;margin-bottom:6px">${city.name}</strong></div>`;

        L.marker(city.coords, { icon: defaultIcon, alt: `Travel marker for ${city.name}` })
          .addTo(map)
          .bindPopup(popupHtml);
      });

      mapInstanceRef.current = map;
    });

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isVisible]);

  useEffect(() => {
    if (selectedCity && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(selectedCity.coords, 8, { duration: 2 });
    }
  }, [selectedCity]);

  return (
    <div className="map-card-container">
      <div className="map-header">
        <div
          className="map-header-toggle"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          title={isSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {isSidebarOpen ? (
              <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-1 16H6V5h12v14zM13 8l-4 4 4 4" />
            ) : (
              <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-1 16H6V5h12v14zM10 8l4 4-4 4" />
            )}
          </svg>
        </div>
        <div className="map-header-icon">
          <img src="/img/zoro_ronono.webp" alt="Zoro Avatar" width={40} height={40} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div className="map-header-info">
          <span className="map-header-title">Travels</span>
          <span className="map-header-subtitle">Khalid Naami</span>
        </div>
      </div>

      <div className="map-body">
        <div className={`map-sidebar ${!isSidebarOpen ? 'map-sidebar-hidden' : ''}`}>
          <div className="map-sidebar-header">
            <input
              id="map-visits-status"
              type="checkbox"
              checked
              readOnly
              style={{ cursor: 'default' }}
              aria-label="Visits indicator"
            />
            <label htmlFor="map-visits-status">Visits</label>
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-label="Visited cities list"
            className="map-sidebar-list"
          >
            {cities.map((city) => (
              <div
                key={city.name}
                className="map-sidebar-item"
                onClick={() => setSelectedCity(city)}
              >
                <div className="map-marker-dot"></div>
                <span>{city.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ flex: 1, position: 'relative', minHeight: '400px' }}>
          <div ref={mapContainerRef} style={{ height: '100%', width: '100%', minHeight: '400px' }} />
        </div>
      </div>
    </div>
  );
}
