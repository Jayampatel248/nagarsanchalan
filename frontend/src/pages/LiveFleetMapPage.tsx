import React, { useState, useEffect, useRef } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Compass, RefreshCw, AlertTriangle, MapPin, Sun, Moon } from 'lucide-react';
import { fleetService, GPSPoint, Vehicle, ServicePoint, RouteDeviationAlert } from '../services/fleetService';
import { getAnandCityWards, AnandWard } from '../utils/wardData';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default leaflet marker icon path in bundled build
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Checkpoint Icon
const checkpointIcon = L.divIcon({
  className: 'custom-cp-marker',
  html: `<div style="background-color: #0e6b5e; color: white; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.25);">
          <div style="width: 8px; height: 8px; background-color: white; border-radius: 50%;"></div>
         </div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -11],
});

export const LiveFleetMapPage: React.FC = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const wardsLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const trailLayerRef = useRef<L.Polyline | null>(null);

  const [wards, setWards] = useState<AnandWard[]>([]);
  const [selectedWardFocus, setSelectedWardFocus] = useState<string>('all');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState<string>('all');
  const [positions, setPositions] = useState<GPSPoint[]>([]);
  const basePositionsRef = useRef<GPSPoint[]>([]);
  const cycleStartTimeRef = useRef<number>(Date.now());
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [servicePoints, setServicePoints] = useState<ServicePoint[]>([]);
  const [alerts, setAlerts] = useState<RouteDeviationAlert[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);

  // Anand Default Coordinates: Latitude 22.5587, Longitude 72.9627, Zoom 13
  const ANAND_CENTER: [number, number] = [22.5587, 72.9627];

  // 1. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: ANAND_CENTER,
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | Anand Municipal Corporation',
      maxZoom: 19,
    }).addTo(map);

    const wardsGroup = L.layerGroup().addTo(map);
    wardsLayerRef.current = wardsGroup;

    const markersGroup = L.layerGroup().addTo(map);
    markersLayerRef.current = markersGroup;

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Fetch Data & Wards
  const loadMapTelemetry = async () => {
    try {
      setLoading(true);
      const currentWards = getAnandCityWards();
      setWards(currentWards);

      const [posData, vData, spData, aData] = await Promise.all([
        fleetService.getLatestGPSPositions(),
        fleetService.getVehicles(),
        fleetService.getServicePoints(),
        fleetService.getAlerts('unacknowledged'),
      ]);
      setPositions(posData);
      basePositionsRef.current = posData;
      cycleStartTimeRef.current = Date.now();
      setVehicles(vData);
      setServicePoints(spData);
      setAlerts(aData);
    } catch (err) {
      console.error('Failed to load map telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMapTelemetry();
  }, []);

  // 20-Minute Auto Route Simulation Cycle with 20-Minute Reset
  useEffect(() => {
    if (!autoRefresh) return;
    const TWENTY_MINUTES_MS = 20 * 60 * 1000;

    const moveTimer = setInterval(() => {
      const now = Date.now();
      const elapsed = now - cycleStartTimeRef.current;

      if (elapsed >= TWENTY_MINUTES_MS && basePositionsRef.current.length > 0) {
        cycleStartTimeRef.current = Date.now();
        setPositions([...basePositionsRef.current]);
        loadMapTelemetry();
        return;
      }

      const t = elapsed / 1000;
      setPositions((prevPositions) => {
        const bases = basePositionsRef.current;
        if (bases.length === 0) return prevPositions;

        return prevPositions.map((p, idx) => {
          const base = bases[idx] || p;
          const routeFreq = 0.008 + (idx % 5) * 0.002;
          const latDisplacement = Math.sin(t * routeFreq + idx) * 0.0065;
          const lngDisplacement = Math.cos(t * routeFreq + idx * 1.3) * 0.0075;

          const heading = Math.round(
            (Math.atan2(Math.sin(t * routeFreq), Math.cos(t * routeFreq)) * 180) / Math.PI + 360
          ) % 360;

          return {
            ...p,
            latitude: base.latitude + latDisplacement,
            longitude: base.longitude + lngDisplacement,
            heading_deg: heading,
            speed_kmh: Math.round(16 + Math.sin(t * 0.05 + idx) * 6),
          };
        });
      });
    }, 1500);

    return () => clearInterval(moveTimer);
  }, [autoRefresh]);

  // Periodic background check every 60 seconds
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fleetService.getAlerts('unacknowledged').then(setAlerts).catch(() => {});
    }, 60000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  // 3. Render Distinct Colored Ward Boundaries & Labels
  useEffect(() => {
    if (!mapInstanceRef.current || !wardsLayerRef.current) return;
    const group = wardsLayerRef.current;
    group.clearLayers();

    wards.forEach((w) => {
      // Draw Contiguous Ward Boundary Polygon with concept map distinct color
      const polygon = L.polygon(w.boundary_polygon, {
        color: w.color,
        weight: 3.5,
        fillColor: w.color,
        fillOpacity: 0.28,
        dashArray: w.size === 'big' ? undefined : '5, 5',
      });

      // Interactive Popup for Ward with distinct color header
      polygon.bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; line-height: 1.45; min-width: 240px;">
          <div style="background-color: ${w.color}; color: white; padding: 6px 8px; border-radius: 4px; font-weight: bold; font-size: 13px;">
            ${w.ward_number}: ${w.ward_name}
          </div>
          <div style="padding: 6px 4px 2px 4px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px; font-weight: bold;">
              <span style="color: #0f172a;">Ward Category:</span>
              <span style="text-transform: uppercase; color: ${w.color};">${w.size} WARD</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="color: #64748b;">Vehicle Quota:</span>
              <strong style="color: #0f172a;">${w.vehicle_quota} Municipal Trucks</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="color: #64748b;">Road Coverage:</span>
              <strong style="color: #047857;">100% Complete Enclosed</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="color: #64748b;">Morning Routes:</span>
              <strong style="color: #d97706;">${w.morning_routes.length} Active (06:00-13:30)</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="color: #64748b;">Evening Routes:</span>
              <strong style="color: #7c3aed;">${w.evening_routes.length} Active (14:00-21:30)</strong>
            </div>
            <div style="margin-top: 6px; padding-top: 6px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #475569;">
              <strong>Key Localities:</strong> ${w.areas.map((a) => a.name).join(', ')}
            </div>
            <div style="margin-top: 4px; font-size: 10px; color: #64748b;">
              <strong>Corridors:</strong> ${w.road_corridors.slice(0, 2).join(', ')}
            </div>
          </div>
        </div>
      `);

      // Ward Center Badge Label
      const wardBadgeIcon = L.divIcon({
        className: 'custom-ward-label',
        html: `<div style="background-color: ${w.color}; color: white; padding: 3px 7px; border-radius: 4px; font-weight: 800; font-size: 11px; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.35); text-align: center; white-space: nowrap; cursor: pointer;">
                ${w.ward_number}
                <div style="font-size: 9px; opacity: 0.9; text-transform: uppercase; font-weight: 700;">${w.size} (${w.vehicle_quota}V)</div>
               </div>`,
        iconSize: [60, 28],
        iconAnchor: [30, 14],
      });

      const labelMarker = L.marker(w.center, { icon: wardBadgeIcon });
      labelMarker.on('click', () => {
        polygon.openPopup();
      });

      group.addLayer(polygon);
      group.addLayer(labelMarker);
    });
  }, [wards]);

  // 4. Render Markers & Geofences on Map
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    const group = markersLayerRef.current;
    group.clearLayers();

    // A. Render Service Points / Geofences
    servicePoints.forEach((sp) => {
      const circle = L.circle([sp.latitude, sp.longitude], {
        radius: sp.geofence_radius || 50,
        color: '#0e6b5e',
        weight: 1.5,
        fillColor: '#0e6b5e',
        fillOpacity: 0.12,
      });

      const marker = L.marker([sp.latitude, sp.longitude], { icon: checkpointIcon }).bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; line-height: 1.4;">
          <strong style="color: #0f172a; font-size: 13px;">${sp.name}</strong><br/>
          <span style="color: #64748b;">${sp.address || 'Anand City, Gujarat'}</span><br/>
          <span style="display: inline-block; margin-top: 4px; padding: 2px 6px; background: #ecfdf5; color: #047857; border-radius: 4px; font-weight: bold; font-size: 11px;">
            Geofence Radius: ${sp.geofence_radius}m
          </span>
        </div>
      `);

      group.addLayer(circle);
      group.addLayer(marker);
    });

    // B. Render Live Vehicle Positions with Ward Colors & 3 Service Classifications
    positions.forEach((pos) => {
      const v = vehicles.find((item) => item.id === pos.vehicle_id);
      const reg = pos.vehicle_reg || (v ? v.registration_number : `Vehicle #${pos.vehicle_id}`);
      const vType = pos.vehicle_type || (v ? v.vehicle_type : 'Municipal Vehicle');
      const driverName = pos.driver_name || 'Municipal Driver';
      const routeName = pos.route_name || 'Designated Route';

      // Determine standardized 3-vehicle category
      const isRoadCleaning = reg.includes('-RC-') || vType.toLowerCase().includes('clean') || vType.toLowerCase().includes('sweep');
      const isWaterSupply = reg.includes('-WS-') || vType.toLowerCase().includes('water') || vType.toLowerCase().includes('tanker');
      const isGarbageTruck = !isRoadCleaning && !isWaterSupply;

      // Filter by vehicle type if selected
      if (vehicleTypeFilter === 'garbage' && !isGarbageTruck) return;
      if (vehicleTypeFilter === 'water' && !isWaterSupply) return;
      if (vehicleTypeFilter === 'cleaning' && !isRoadCleaning) return;

      // Find matching ward for this vehicle to apply its distinct color
      const assignedWard = wards.find((w) => w.allocated_vehicles.includes(reg)) || wards[0];
      const wardColor = assignedWard ? assignedWard.color : '#122c4f';
      const wardCode = assignedWard ? assignedWard.ward_number : 'AMC-W01';

      // If user filtered by specific ward, filter out others
      if (selectedWardFocus !== 'all' && wardCode !== selectedWardFocus) {
        return;
      }

      // Icon badge emoji based on standardized 3 types
      const iconEmoji = isRoadCleaning ? '🧹' : isWaterSupply ? '💧' : '🗑️';
      const typeLabel = isRoadCleaning
        ? 'Road Cleaning Sweeper'
        : isWaterSupply
        ? 'Water Supply Tanker'
        : 'Garbage Truck';

      // Dynamic Vehicle Icon with Ward's Specific Color and Type Badge
      const vehicleWardIcon = L.divIcon({
        className: 'custom-vehicle-marker',
        html: `<div style="position: relative;">
                <div style="background-color: ${wardColor}; color: white; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 12px ${wardColor}99; border: 2.5px solid white;">
                  <span style="font-size: 15px;">${iconEmoji}</span>
                </div>
                ${isRoadCleaning ? '<div style="position: absolute; -top: 5px; -right: 8px; background: #e87722; color: white; font-size: 8px; font-weight: 900; padding: 1px 3px; border-radius: 3px; border: 1px solid white; white-space: nowrap;">04-07 AM</div>' : ''}
               </div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -17],
      });

      const marker = L.marker([pos.latitude, pos.longitude], { icon: vehicleWardIcon }).bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; line-height: 1.5; min-width: 220px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
            <span style="background: ${wardColor}; color: white; padding: 2px 7px; border-radius: 4px; font-weight: bold; font-size: 11px;">
              ${reg}
            </span>
            <span style="font-size: 10px; font-weight: bold; color: #16a34a; background: #dcfce7; padding: 2px 6px; border-radius: 3px;">
              ON-DUTY
            </span>
          </div>
          
          <div style="margin-top: 6px; font-weight: bold; color: #0f172a; font-size: 13px; display: flex; align-items: center; gap: 4px;">
            <span>${iconEmoji}</span> <span>${typeLabel}</span>
          </div>

          ${isRoadCleaning ? `
            <div style="margin-top: 4px; padding: 4px 6px; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 4px; color: #92400e; font-size: 10px; font-weight: bold;">
              🧹 EARLY MORNING RUN: 04:00 - 07:00 AM<br/>
              <span style="font-weight: normal; color: #b45309;">Pre-dawn city sweeping — Zero traffic disturbance.</span>
            </div>
          ` : isWaterSupply ? `
            <div style="margin-top: 4px; padding: 4px 6px; background: #eff6ff; border: 1px solid #93c5fd; border-radius: 4px; color: #1e40af; font-size: 10px; font-weight: bold;">
              💧 MUNICIPAL WATER SUPPLY & TANKER DISPATCH
            </div>
          ` : `
            <div style="margin-top: 4px; padding: 4px 6px; background: #f0fdf4; border: 1px solid #86efac; border-radius: 4px; color: #166534; font-size: 10px; font-weight: bold;">
              🗑️ SOLID WASTE DOOR-TO-DOOR COLLECTION
            </div>
          `}
          
          <div style="margin-top: 4px; padding: 5px 7px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px;">
            <div style="color: ${wardColor}; font-weight: 800; font-size: 11px;">🏛️ ${assignedWard ? assignedWard.ward_name : 'Anand City Ward'}</div>
            <div style="color: #0369a1; font-weight: 700; font-size: 11px; margin-top: 2px;">👤 Driver: ${driverName}</div>
            <div style="color: #64748b; font-size: 10px; margin-top: 2px;">📍 Route: ${routeName}</div>
          </div>

          <div style="color: #475569; font-size: 11px; margin-top: 5px;">
            Speed: <strong>${pos.speed_kmh} km/h</strong> | Heading: ${pos.heading_deg}°
          </div>
          <div style="margin-top: 4px; font-size: 10px; color: #047857; font-weight: bold;">
            ● LIVE GPS TELEMETRY ACTIVE
          </div>
        </div>
      `);

      marker.on('click', () => {
        fleetService.getTripTrail(pos.trip_id).then((trail: GPSPoint[]) => {
          if (!mapInstanceRef.current) return;
          if (trailLayerRef.current) {
            trailLayerRef.current.remove();
          }
          const latlngs: [number, number][] = trail.map((p: GPSPoint) => [p.latitude, p.longitude]);
          if (latlngs.length > 1) {
            trailLayerRef.current = L.polyline(latlngs, {
              color: wardColor,
              weight: 4,
              dashArray: '6, 6',
            }).addTo(mapInstanceRef.current);
          }
        });
      });

      group.addLayer(marker);
    });
  }, [positions, servicePoints, vehicles, wards, selectedWardFocus, vehicleTypeFilter]);

  // Center on Anand
  const handleRecenterAnand = () => {
    setSelectedWardFocus('all');
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(ANAND_CENTER, 13);
    }
  };

  // Focus on specific Ward
  const handleFocusWard = (ward: AnandWard) => {
    setSelectedWardFocus(ward.ward_number);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(ward.center, 14, { duration: 1.2 });
    }
  };

  const onDutyCount = vehicles.filter((v) => v.status === 'on_duty').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold bg-[#122c4f] text-white tracking-wide uppercase mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Anand Municipal Corporation • GIS Fleet Tracking
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#122c4f] tracking-tight">
            Live City Fleet Map & Ward GIS Telemetry
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Color-coded municipal ward boundaries • Proportional vehicle quotas • Real-time GPS patrol telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
            onClick={loadMapTelemetry}
          >
            Refresh Telemetry
          </Button>

          <Button
            variant="outline"
            size="sm"
            icon={<Compass className="w-3.5 h-3.5" />}
            onClick={handleRecenterAnand}
          >
            Center Anand
          </Button>
        </div>
      </div>

      {/* Ward Color Strip Selector (Shows All Wards in Distinct Colors) */}
      <div className="p-3 bg-white rounded border border-slate-200 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#e87722]" /> City Wards Map Filter (Color-Coded):
          </span>
          <span className="text-[11px] font-mono text-slate-500">
            Click any ward to inspect boundaries & fleet quota
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={handleRecenterAnand}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex-shrink-0 border ${
              selectedWardFocus === 'all'
                ? 'bg-[#122c4f] text-white border-transparent shadow-xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All Wards ({wards.length})
          </button>
          {wards.map((w) => {
            const isFocused = selectedWardFocus === w.ward_number;
            return (
              <button
                key={w.id}
                onClick={() => handleFocusWard(w)}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-all flex-shrink-0 border flex items-center gap-2 ${
                  isFocused
                    ? 'text-white border-transparent shadow-md ring-2 ring-offset-1'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                }`}
                style={{
                  backgroundColor: isFocused ? w.color : undefined,
                  borderColor: !isFocused ? `${w.color}55` : undefined,
                }}
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0 shadow-xs"
                  style={{ backgroundColor: isFocused ? '#ffffff' : w.color }}
                />
                <span>{w.ward_number}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-bold ${
                    isFocused ? 'bg-black/25 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {w.size.toUpperCase()} • 3V
                </span>
              </button>
            );
          })}
        </div>

        {/* 3 Standard Municipal Vehicle Filters */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-bold text-slate-600 uppercase text-[11px] tracking-wide">Fleet Filter:</span>
            <button
              onClick={() => setVehicleTypeFilter('all')}
              className={`px-2.5 py-1 rounded text-xs font-bold border transition-colors ${
                vehicleTypeFilter === 'all'
                  ? 'bg-[#122c4f] text-white border-transparent'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All 3 Classes
            </button>
            <button
              onClick={() => setVehicleTypeFilter('garbage')}
              className={`px-2.5 py-1 rounded text-xs font-bold border transition-colors flex items-center gap-1 ${
                vehicleTypeFilter === 'garbage'
                  ? 'bg-emerald-700 text-white border-transparent'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <span>🗑️</span> Garbage Truck
            </button>
            <button
              onClick={() => setVehicleTypeFilter('water')}
              className={`px-2.5 py-1 rounded text-xs font-bold border transition-colors flex items-center gap-1 ${
                vehicleTypeFilter === 'water'
                  ? 'bg-blue-700 text-white border-transparent'
                  : 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
              }`}
            >
              <span>💧</span> Water Supply
            </button>
            <button
              onClick={() => setVehicleTypeFilter('cleaning')}
              className={`px-2.5 py-1 rounded text-xs font-bold border transition-colors flex items-center gap-1 ${
                vehicleTypeFilter === 'cleaning'
                  ? 'bg-amber-700 text-white border-transparent'
                  : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
              }`}
            >
              <span>🧹</span> Road Cleaning (04:00-07:00 AM)
            </button>
          </div>

          <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
            <span>⚠️</span> Road Cleaning runs pre-dawn (04:00 - 07:00 AM) to prevent city traffic congestion.
          </div>
        </div>
      </div>

      {/* Map Control Bar & Alerts Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              City Center Coordinates
            </span>
            <span className="text-xs font-black text-[#122c4f] font-mono">22.5587°N, 72.9627°E</span>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
            AMC HQ
          </span>
        </div>

        <div className="p-3.5 rounded bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Active Municipal Fleet
            </span>
            <span className="text-base font-black text-[#0e6b5e] font-mono">{onDutyCount || positions.length} On-Duty</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
        </div>

        <div className="p-3.5 rounded bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Telemetry Status
            </span>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Live Polling (20m Cycle)
            </span>
          </div>
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`text-[10px] font-bold px-2 py-1 rounded ${autoRefresh ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-100 text-slate-600'}`}
          >
            {autoRefresh ? 'PAUSE' : 'RESUME'}
          </button>
        </div>

        <div className="p-3.5 rounded bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Route Deviations
            </span>
            <span className={`text-base font-black font-mono ${alerts.length > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
              {alerts.length} Incidents
            </span>
          </div>
          {alerts.length > 0 && <AlertTriangle className="w-4 h-4 text-rose-500 animate-bounce" />}
        </div>
      </div>

      {/* Main Map Canvas & Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="h-[620px] w-full rounded border-2 border-[#122c4f] shadow-md relative z-0 overflow-hidden">
            <div ref={mapContainerRef} className="h-full w-full" />
          </div>
        </div>

        {/* Sidebar Info Panel */}
        <div className="space-y-4">
          <Card title="Ward Color Directory" subtitle="All municipal wards & assigned vehicle quotas">
            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
              {wards.map((w) => (
                <div
                  key={w.id}
                  onClick={() => handleFocusWard(w)}
                  className="p-2.5 rounded border border-slate-200 hover:border-slate-400 bg-slate-50/70 cursor-pointer transition-all flex items-start gap-2.5"
                >
                  <span
                    className="w-4 h-4 rounded-full flex-shrink-0 mt-0.5 shadow-xs"
                    style={{ backgroundColor: w.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-900 truncate">{w.ward_number}</span>
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.2 rounded text-white font-mono"
                        style={{ backgroundColor: w.color }}
                      >
                        {w.size.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 truncate mt-0.5">{w.ward_name}</div>
                    <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between font-mono">
                      <span>3 Vehicles: <strong>🗑️ 💧 🧹</strong></span>
                      <span className="text-amber-700 flex items-center gap-0.5" title="Early Morning 04:00-07:00 + Shift Routes">
                        <Sun className="w-2.5 h-2.5" />{w.morning_routes.length}M / <Moon className="w-2.5 h-2.5 text-indigo-700" />{w.evening_routes.length}E
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Live Vehicle Telemetry" subtitle="Click card to zoom to vehicle">
            {positions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No active GPS telemetry points found. Dispatch a trip in Trips section.
              </div>
            ) : (
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {positions.map((pos) => {
                  const v = vehicles.find((item) => item.id === pos.vehicle_id);
                  const reg = pos.vehicle_reg || (v ? v.registration_number : `Vehicle #${pos.vehicle_id}`);
                  const vType = pos.vehicle_type || (v ? v.vehicle_type : 'Fleet Unit');
                  const drvName = pos.driver_name || 'Municipal Driver';
                  const assignedWard = wards.find((w) => w.allocated_vehicles.includes(reg)) || wards[0];
                  const wardColor = assignedWard ? assignedWard.color : '#122c4f';

                  return (
                    <div
                      key={pos.id || pos.trip_id}
                      onClick={() => {
                        if (mapInstanceRef.current) {
                          mapInstanceRef.current.setView([pos.latitude, pos.longitude], 15);
                        }
                      }}
                      className="p-2.5 rounded border border-slate-200 hover:border-slate-400 bg-slate-50/70 cursor-pointer transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: wardColor }}
                          />
                          <span className="font-mono text-xs font-bold text-slate-900 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                            {reg}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-blue-700 font-mono">
                          {pos.speed_kmh} km/h
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-1 font-medium flex justify-between">
                        <span>{vType}</span>
                        <span className="text-[10px] font-bold" style={{ color: wardColor }}>
                          {assignedWard?.ward_number}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-700 font-bold mt-0.5">👤 {drvName}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
