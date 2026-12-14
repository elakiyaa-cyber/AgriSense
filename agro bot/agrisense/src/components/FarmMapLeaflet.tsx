import { useEffect, useRef, useState, useCallback } from 'react';
import { MapPin, Maximize2, RotateCcw, Square, Ruler } from 'lucide-react';

interface LatLng { lat: number; lng: number; }

interface FarmMapLeafletProps {
  center: LatLng;
  boundary?: LatLng[];
  onBoundaryChange?: (boundary: LatLng[], areaHa: number) => void;
  farmName?: string;
  height?: number;
  readonly?: boolean;
  showSatellite?: boolean;
}

declare global {
  interface Window {
    L: any;
  }
}

function calcPolygonAreaHa(coords: LatLng[]): number {
  if (coords.length < 3) return 0;
  // Shoelace formula in lat/lng, then convert to hectares
  let area = 0;
  const n = coords.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += coords[i].lng * coords[j].lat;
    area -= coords[j].lng * coords[i].lat;
  }
  const areaLatLng = Math.abs(area) / 2;
  // Convert degrees² to m² (approximate at India latitudes ~20°N)
  const areaM2 = areaLatLng * 111320 * 111320 * Math.cos(20 * Math.PI / 180);
  return areaM2 / 10000; // ha
}

export default function FarmMapLeaflet({
  center, boundary = [], onBoundaryChange, farmName = 'Farm',
  height = 400, readonly = false, showSatellite = false
}: FarmMapLeafletProps) {
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const polygonRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [L, setL] = useState<any>(null);
  const [points, setPoints] = useState<LatLng[]>(boundary);
  const [drawing, setDrawing] = useState(false);
  const [satellite, setSatellite] = useState(showSatellite);
  const tileLayerRef = useRef<any>(null);

  // Load Leaflet dynamically
  useEffect(() => {
    if (window.L) { setL(window.L); return; }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
    // leaflet is in node_modules via package.json
    import('leaflet').then(leaflet => {
      window.L = leaflet.default;
      setL(leaflet.default);
    });
  }, []);

  // Init map
  useEffect(() => {
    if (!L || !containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom: 15,
      zoomControl: true,
    });

    tileLayerRef.current = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      { attribution: '© OpenStreetMap contributors', maxZoom: 20 }
    ).addTo(map);

    // Center marker
    const pinIcon = L.divIcon({
      html: `<div style="background:#2E7D32;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
      iconSize: [14, 14],
      iconAnchor: [7, 7],
      className: '',
    });
    L.marker([center.lat, center.lng], { icon: pinIcon })
      .bindPopup(`<b>${farmName}</b><br>${center.lat.toFixed(4)}°N, ${center.lng.toFixed(4)}°E`)
      .addTo(map);

    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, [L]); // eslint-disable-line react-hooks/exhaustive-deps

  // Draw existing boundary
  useEffect(() => {
    if (!L || !mapRef.current) return;
    if (polygonRef.current) { polygonRef.current.remove(); polygonRef.current = null; }
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    if (points.length >= 3) {
      polygonRef.current = L.polygon(
        points.map(p => [p.lat, p.lng]),
        { color: '#2E7D32', weight: 2.5, fillColor: '#4CAF50', fillOpacity: 0.15 }
      ).addTo(mapRef.current);

      const ha = calcPolygonAreaHa(points);
      polygonRef.current.bindPopup(`<b>${farmName}</b><br>Area: ${ha.toFixed(2)} ha`);
    }

    if (!readonly && points.length > 0) {
      const dotIcon = (i: number) => L.divIcon({
        html: `<div style="background:#fff;border:2px solid #2E7D32;width:10px;height:10px;border-radius:50%;cursor:pointer;font-size:8px;display:flex;align-items:center;justify-content:center;font-weight:bold;color:#2E7D32">${i + 1}</div>`,
        iconSize: [10, 10], iconAnchor: [5, 5], className: '',
      });
      points.forEach((p, i) => {
        const marker = L.marker([p.lat, p.lng], { icon: dotIcon(i), draggable: true })
          .addTo(mapRef.current);
        marker.on('dragend', () => {
          const ll = marker.getLatLng();
          setPoints(prev => {
            const updated = prev.map((pt, idx) => idx === i ? { lat: ll.lat, lng: ll.lng } : pt);
            onBoundaryChange?.(updated, calcPolygonAreaHa(updated));
            return updated;
          });
        });
        markersRef.current.push(marker);
      });
    }
  }, [L, points, readonly]); // eslint-disable-line react-hooks/exhaustive-deps

  // Click to add boundary points while drawing
  useEffect(() => {
    if (!L || !mapRef.current || !drawing) return;
    const map = mapRef.current;
    const onClick = (e: any) => {
      const pt = { lat: e.latlng.lat, lng: e.latlng.lng };
      setPoints(prev => {
        const next = [...prev, pt];
        onBoundaryChange?.(next, calcPolygonAreaHa(next));
        return next;
      });
    };
    map.getContainer().style.cursor = 'crosshair';
    map.on('click', onClick);
    return () => {
      map.off('click', onClick);
      map.getContainer().style.cursor = '';
    };
  }, [L, drawing]); // eslint-disable-line react-hooks/exhaustive-deps

  // Toggle satellite layer
  useEffect(() => {
    if (!L || !mapRef.current || !tileLayerRef.current) return;
    tileLayerRef.current.remove();
    tileLayerRef.current = L.tileLayer(
      satellite
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: satellite ? '© Esri World Imagery' : '© OpenStreetMap contributors',
        maxZoom: 20,
      }
    ).addTo(mapRef.current);
  }, [L, satellite]); // eslint-disable-line react-hooks/exhaustive-deps

  // Center on farm whenever center changes
  useEffect(() => {
    if (mapRef.current) mapRef.current.setView([center.lat, center.lng], 15);
  }, [center.lat, center.lng]);

  const stopDrawing = useCallback(() => {
    setDrawing(false);
    const ha = calcPolygonAreaHa(points);
    onBoundaryChange?.(points, ha);
  }, [points, onBoundaryChange]);

  const clearBoundary = useCallback(() => {
    setPoints([]);
    setDrawing(false);
    onBoundaryChange?.([], 0);
  }, [onBoundaryChange]);

  const areaHa = calcPolygonAreaHa(points);
  const areaAc = areaHa * 2.471;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-[var(--border)] shadow-sm" style={{ height }}>
      {/* Map container */}
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {/* Controls overlay */}
      <div className="absolute top-3 right-3 z-[999] flex flex-col gap-2">
        <button
          onClick={() => setSatellite(v => !v)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-md transition-all ${
            satellite ? 'bg-[#1B5E20] text-white' : 'bg-white text-[var(--text-dark)] border border-[var(--border)]'
          }`}
        >
          <Maximize2 size={11} /> {satellite ? 'Street' : 'Satellite'}
        </button>

        {!readonly && (
          <>
            <button
              onClick={() => setDrawing(v => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-md transition-all ${
                drawing ? 'bg-amber-500 text-white' : 'bg-white text-[var(--text-dark)] border border-[var(--border)]'
              }`}
            >
              <Square size={11} /> {drawing ? 'Click to add…' : 'Draw'}
            </button>

            {drawing && points.length >= 3 && (
              <button
                onClick={stopDrawing}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-md bg-[#2E7D32] text-white"
              >
                ✓ Done
              </button>
            )}

            {points.length > 0 && (
              <button
                onClick={clearBoundary}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-md bg-white text-red-500 border border-red-200"
              >
                <RotateCcw size={11} /> Clear
              </button>
            )}
          </>
        )}
      </div>

      {/* Area badge */}
      {points.length >= 3 && (
        <div className="absolute bottom-3 left-3 z-[999] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur border border-[var(--border)] text-xs font-bold shadow-md">
          <Ruler size={11} className="text-[var(--green-primary)]" />
          <span className="text-[var(--green-primary)]">{areaHa.toFixed(2)} ha</span>
          <span className="text-[var(--text-light)]">·</span>
          <span className="text-[var(--text-light)]">{areaAc.toFixed(2)} ac</span>
        </div>
      )}

      {/* Draw mode hint */}
      {drawing && (
        <div className="absolute bottom-3 right-3 z-[999] px-3 py-1.5 rounded-xl bg-amber-500/90 text-white text-xs font-bold shadow-md">
          Click map to add boundary points ({points.length} set)
        </div>
      )}

      {/* No-map fallback while Leaflet loads */}
      {!L && (
        <div className="absolute inset-0 flex items-center justify-center bg-green-50">
          <div className="text-center">
            <MapPin size={28} className="text-[var(--green-primary)] mx-auto mb-2" />
            <p className="text-sm text-[var(--text-light)]">Loading map…</p>
          </div>
        </div>
      )}
    </div>
  );
}
