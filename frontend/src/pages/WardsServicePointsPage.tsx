import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Scissors,
  Sun,
  Moon,
  Trash2,
  CheckCircle2,
  Shield,
  Layers,
  MapPin,
  Info,
} from 'lucide-react';
import {
  AnandWard,
  WardArea,
  getAnandCityWards,
  addAreaToWard,
  removeAreaFromWard,
  divideBigWardIntoTwo,
} from '../utils/wardData';
import { useAuth } from '../context/AuthContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export const WardsServicePointsPage: React.FC = () => {
  const { user } = useAuth();

  const [wards, setWards] = useState<AnandWard[]>([]);
  const [selectedWardId, setSelectedWardId] = useState<number>(1);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Modal 1: Add New Area in Ward
  const [showAddAreaModal, setShowAddAreaModal] = useState<boolean>(false);
  const [areaWardId, setAreaWardId] = useState<number>(1);
  const [areaName, setAreaName] = useState<string>('');
  const [areaType, setAreaType] = useState<WardArea['area_type']>('Residential');
  const [areaBins, setAreaBins] = useState<number>(20);
  const [areaShift, setAreaShift] = useState<WardArea['shift']>('both');

  // Modal 2: Divide Big Ward into 2
  const [showSplitModal, setShowSplitModal] = useState<boolean>(false);
  const [splitWardId, setSplitWardId] = useState<number>(1);
  const [wardAName, setWardAName] = useState<string>('');
  const [wardACode, setWardACode] = useState<string>('');
  const [wardAColor, setWardAColor] = useState<string>('#1e40af');
  const [wardBName, setWardBName] = useState<string>('');
  const [wardBCode, setWardBCode] = useState<string>('');
  const [wardBColor, setWardBColor] = useState<string>('#0e6b5e');
  const [selectedAreaIdsA, setSelectedAreaIdsA] = useState<string[]>([]);

  // Leaflet Map Reference
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const wardLayersGroupRef = useRef<L.LayerGroup | null>(null);

  // Load Wards
  useEffect(() => {
    const data = getAnandCityWards();
    setWards(data);
    if (data.length > 0) {
      setSelectedWardId(data[0].id);
    }
  }, []);

  // Initialize Leaflet Map with Wards
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    const map = L.map(mapContainerRef.current, {
      center: [22.5587, 72.9627],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap | Anand Municipal Corporation',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    wardLayersGroupRef.current = layerGroup;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Re-render Ward Polygons & Markers on Map whenever wards or selected ward changes
  useEffect(() => {
    if (!wardLayersGroupRef.current || !mapInstanceRef.current) return;
    wardLayersGroupRef.current.clearLayers();

    wards.forEach((w) => {
      const isSelected = w.id === selectedWardId;

      // Draw distinct contiguous polygon covering the complete area (no circles/squares)
      const polygon = L.polygon(w.boundary_polygon, {
        color: w.color,
        fillColor: w.color,
        fillOpacity: isSelected ? 0.42 : 0.22,
        weight: isSelected ? 3.5 : 2,
        dashArray: isSelected ? undefined : '3, 4',
      });

      polygon.bindPopup(
        `<div style="font-family: sans-serif; font-size: 12px; line-height: 1.45;">
          <div style="font-weight: 800; color: ${w.color}; font-size: 13px;">${w.ward_number} - ${w.ward_name}</div>
          <div style="margin-top: 4px; font-size: 11px;">
            <b>Size:</b> ${w.size.toUpperCase()} WARD (${w.vehicle_quota} Vehicles)<br/>
            <b>Road Coverage:</b> 100% Complete Area Enclosed<br/>
            <b>Key Localities:</b> ${w.areas.map(a => a.name).join(', ')}<br/>
            <b>Morning Routes:</b> ${w.morning_routes.length} | <b>Evening Routes:</b> ${w.evening_routes.length}
          </div>
        </div>`
      );

      polygon.on('click', () => {
        setSelectedWardId(w.id);
      });

      wardLayersGroupRef.current?.addLayer(polygon);

      // Add a custom marker with the ward number and distinct color
      const wardIcon = L.divIcon({
        className: 'custom-ward-label',
        html: `<div style="background-color: ${w.color}; color: #ffffff; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 800; font-family: monospace; border: 1.5px solid #ffffff; box-shadow: 0 2px 4px rgba(0,0,0,0.3); text-align: center; white-space: nowrap; cursor: pointer;">
                ${w.ward_number}
               </div>`,
        iconSize: [60, 20],
        iconAnchor: [30, 10],
      });

      const marker = L.marker(w.center, { icon: wardIcon });
      marker.on('click', () => setSelectedWardId(w.id));
      wardLayersGroupRef.current?.addLayer(marker);
    });
  }, [wards, selectedWardId]);

  // Selected ward object
  const currentWard = wards.find((w) => w.id === selectedWardId) || wards[0];

  // Handle adding a new area
  const handleOpenAddArea = (wId?: number) => {
    setAreaWardId(wId || selectedWardId);
    setAreaName('');
    setAreaType('Residential');
    setAreaBins(20);
    setAreaShift('both');
    setShowAddAreaModal(true);
  };

  const handleSaveArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaName.trim()) return;

    const updated = addAreaToWard(areaWardId, {
      name: areaName.trim(),
      area_type: areaType,
      bins_count: Number(areaBins),
      shift: areaShift,
      road_coverage: '100% Enclosed',
    });

    setWards([...updated]);
    setShowAddAreaModal(false);
    setSuccessNotice(`New area "${areaName}" added to ${wards.find((w) => w.id === areaWardId)?.ward_number}!`);
    setTimeout(() => setSuccessNotice(null), 5000);
  };

  // Handle deleting an area
  const handleDeleteArea = (wId: number, aId: string, aName: string) => {
    if (!window.confirm(`Are you sure you want to remove area "${aName}" from this ward?`)) return;
    const updated = removeAreaFromWard(wId, aId);
    setWards([...updated]);
    setSuccessNotice(`Area "${aName}" removed.`);
    setTimeout(() => setSuccessNotice(null), 4000);
  };

  // Handle dividing big ward into 2
  const handleOpenDivideModal = (targetWard: AnandWard) => {
    setSplitWardId(targetWard.id);
    setWardAName(`${targetWard.ward_name} - North Zone`);
    setWardBName(`${targetWard.ward_name} - South Zone`);
    setWardACode(`${targetWard.ward_number}A`);
    setWardBCode(`${targetWard.ward_number}B`);
    setWardAColor(targetWard.color);
    setWardBColor('#0e6b5e');
    // Pre-assign half the areas to A
    const halfIdx = Math.ceil(targetWard.areas.length / 2);
    setSelectedAreaIdsA(targetWard.areas.slice(0, halfIdx).map((a) => a.id));
    setShowSplitModal(true);
  };

  const handleExecuteSplit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetWard = wards.find((w) => w.id === splitWardId);
    if (!targetWard) return;

    const areaIdsB = targetWard.areas
      .filter((a) => !selectedAreaIdsA.includes(a.id))
      .map((a) => a.id);

    const updated = divideBigWardIntoTwo(splitWardId, {
      wardAName,
      wardBName,
      wardACode,
      wardBCode,
      wardAColor,
      wardBColor,
      wardAAreaIds: selectedAreaIdsA,
      wardBAreaIds: areaIdsB,
    });

    setWards([...updated]);
    setSelectedWardId(splitWardId);
    setShowSplitModal(false);
    setSuccessNotice(`Ward ${targetWard.ward_number} successfully divided into ${wardACode} & ${wardBCode}! Vehicles and routes redistributed.`);
    setTimeout(() => setSuccessNotice(null), 6000);
  };

  const canManage = user?.role === 'admin' || user?.role === 'officer';

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#122c4f]/10 text-[#122c4f] text-xs font-bold mb-1">
            <img src="/logo.png" alt="AMC" className="w-3.5 h-3.5 object-contain" />
            <span>ANAND CITY MUNICIPAL WARD & ROUTE SYSTEM</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#122c4f] tracking-tight">
            Anand City Ward Administration & Shift Planning
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            City-wide ward division, size-based vehicle allocations, morning & evening routes distribution, and area management.
          </p>
        </div>

        {canManage && (
          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <button
              onClick={() => handleOpenAddArea()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#122c4f] hover:bg-[#0a192f] text-white text-xs font-bold uppercase tracking-wider shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Add New Area in Ward</span>
            </button>

            {currentWard && (currentWard.size === 'big' || currentWard.size === 'medium') && (
              <button
                onClick={() => handleOpenDivideModal(currentWard)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-[#e87722] hover:bg-[#d06719] text-white text-xs font-bold uppercase tracking-wider shadow-xs transition-colors"
                title="Divide this large ward into 2 distinct operational wards"
              >
                <Scissors className="w-4 h-4" />
                <span>Divide Ward into 2</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Success Notification Banner */}
      {successNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded text-xs text-emerald-900 flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Embedded Color-Coded Map Visualizer */}
      <div className="bg-white rounded border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-[#122c4f] text-white p-2.5 px-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-black uppercase tracking-wider text-white">
              Anand City Ward Map — Color Coded Divisions
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-300">
            {wards.length} City Wards Displayed
          </span>
        </div>

        <div className="relative">
          <div ref={mapContainerRef} className="w-full h-80 bg-slate-100 z-10" />

          {/* Map Color Legend */}
          <div className="absolute bottom-2 left-2 z-20 bg-white/95 border border-slate-300 p-2 rounded shadow-md max-w-xs flex flex-wrap gap-2 text-[10px] font-mono">
            {wards.map((w) => (
              <div
                key={w.id}
                onClick={() => setSelectedWardId(w.id)}
                className={`flex items-center gap-1.5 px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
                  selectedWardId === w.id ? 'bg-slate-200 font-bold' : 'hover:bg-slate-100'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: w.color }} />
                <span>{w.ward_number}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Wards Selector (Left) vs Selected Ward Details (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 Cols): Anand City Wards List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs pb-1">
            <span className="font-bold text-slate-700 uppercase tracking-wider">
              Anand City Wards ({wards.length})
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              Vehicle Quota by Size
            </span>
          </div>

          <div className="space-y-2.5">
            {wards.map((w) => {
              const isSelected = selectedWardId === w.id;

              return (
                <div
                  key={w.id}
                  onClick={() => setSelectedWardId(w.id)}
                  className={`p-3.5 rounded border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-slate-50 border-2 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                  style={{ borderColor: isSelected ? w.color : undefined }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3.5 h-3.5 rounded-full inline-block flex-shrink-0"
                        style={{ backgroundColor: w.color }}
                      />
                      <span className="font-mono text-xs font-black text-[#122c4f]">
                        {w.ward_number}
                      </span>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-black uppercase ${
                        w.size === 'big'
                          ? 'bg-purple-100 text-purple-900 border border-purple-200'
                          : w.size === 'medium'
                          ? 'bg-blue-100 text-blue-900 border border-blue-200'
                          : 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                      }`}
                    >
                      {w.size.toUpperCase()} WARD • {w.vehicle_quota} VEHICLES
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 mt-1.5 truncate">
                    {w.ward_name}
                  </h3>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {w.areas.length} Localities / Areas
                    </span>
                    <span className="flex items-center gap-2 font-mono">
                      <span className="text-amber-600 flex items-center gap-0.5">
                        <Sun className="w-3 h-3" /> {w.morning_routes.length}M
                      </span>
                      <span className="text-blue-600 flex items-center gap-0.5">
                        <Moon className="w-3 h-3" /> {w.evening_routes.length}E
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (7 Cols): Selected Ward Management View */}
        {currentWard && (
          <div className="lg:col-span-7 space-y-4">
            {/* Ward Summary Card */}
            <div
              className="bg-white p-5 rounded border-2 shadow-xs space-y-4"
              style={{ borderColor: currentWard.color }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full inline-block"
                      style={{ backgroundColor: currentWard.color }}
                    />
                    <h2 className="text-base font-black text-[#122c4f]">
                      {currentWard.ward_name}
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500 font-mono mt-0.5 block">
                    Code: <strong>{currentWard.ward_number}</strong> | Color Token: {currentWard.color}
                  </span>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-mono font-bold uppercase ${
                      currentWard.size === 'big'
                        ? 'bg-purple-100 text-purple-900'
                        : currentWard.size === 'medium'
                        ? 'bg-blue-100 text-blue-900'
                        : 'bg-emerald-100 text-emerald-900'
                    }`}
                  >
                    {currentWard.size.toUpperCase()} WARD
                  </span>

                  {canManage && (currentWard.size === 'big' || currentWard.size === 'medium') && (
                    <button
                      onClick={() => handleOpenDivideModal(currentWard)}
                      className="px-2.5 py-1 rounded bg-[#e87722] hover:bg-[#d06719] text-white text-xs font-bold uppercase transition-colors flex items-center gap-1"
                      title="Divide this big ward into 2"
                    >
                      <Scissors className="w-3 h-3" />
                      <span>Divide into 2</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Sizing & Vehicle Allocation Rule */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Ward Size</span>
                  <span className="font-black text-slate-800 capitalize">{currentWard.size}</span>
                </div>
                <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Vehicle Quota</span>
                  <span className="font-mono font-black text-[#122c4f]">{currentWard.vehicle_quota} Trucks</span>
                </div>
                <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Morning Routes</span>
                  <span className="font-mono font-black text-amber-600">{currentWard.morning_routes.length} Active</span>
                </div>
                <div className="p-2.5 rounded bg-slate-50 border border-slate-200">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Evening Routes</span>
                  <span className="font-mono font-black text-blue-600">{currentWard.evening_routes.length} Active</span>
                </div>
              </div>

              {/* Dedicated 3-Vehicle Municipal Fleet per Ward */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-700 block">
                    Dedicated 3-Vehicle Fleet for {currentWard.ward_number}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                    3 VEHICLES / WARD
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {/* 1. Garbage Truck */}
                  <div className="p-2.5 rounded bg-amber-50/60 border border-amber-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-900 flex items-center gap-1">
                        🗑️ Garbage Truck
                      </span>
                      <span className="font-mono font-bold text-[11px] text-amber-800">
                        {currentWard.allocated_vehicles[0]}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-600">
                      Waste Collection & Compaction
                    </div>
                    <div className="text-[10px] text-amber-800 font-mono font-semibold">
                      07:00 - 13:30 / 16:30 - 21:00
                    </div>
                  </div>

                  {/* 2. Water Supply */}
                  <div className="p-2.5 rounded bg-sky-50/60 border border-sky-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sky-900 flex items-center gap-1">
                        💧 Water Supply
                      </span>
                      <span className="font-mono font-bold text-[11px] text-sky-800">
                        {currentWard.allocated_vehicles[1]}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-600">
                      Municipal Potable Water Tanker
                    </div>
                    <div className="text-[10px] text-sky-800 font-mono font-semibold">
                      06:00 - 12:00 / 14:30 - 19:30
                    </div>
                  </div>

                  {/* 3. Road Cleaning */}
                  <div className="p-2.5 rounded bg-emerald-50/60 border border-emerald-300 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-900 flex items-center gap-1">
                        🧹 Road Cleaning
                      </span>
                      <span className="font-mono font-bold text-[11px] text-emerald-800">
                        {currentWard.allocated_vehicles[2]}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-600">
                      Mechanical Street Sweeper & Wash
                    </div>
                    <div className="text-[10px] text-emerald-800 font-mono font-black">
                      04:00 - 07:00 (Pre-Dawn Traffic Free)
                    </div>
                  </div>
                </div>

                {/* Road Cleaning Traffic Advisory Notice */}
                <div className="p-2 rounded bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 flex items-center gap-2">
                  <span className="text-sm">⏰</span>
                  <span><strong>Traffic Protection Protocol:</strong> Road cleaning is strictly timed in the early morning (04:00 - 07:00 AM) before commuter rush hours to ensure zero traffic disturbance.</span>
                </div>
              </div>

              {/* Option to Add New Area in this Ward */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Localities & Areas in {currentWard.ward_number} ({currentWard.areas.length})
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Sectors, bazaars, and neighborhoods served by ward garbage trucks.
                  </p>
                </div>

                {canManage && (
                  <button
                    onClick={() => handleOpenAddArea(currentWard.id)}
                    className="px-3 py-1.5 rounded bg-[#122c4f] hover:bg-[#0a192f] text-white text-xs font-bold uppercase transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                    <span>Add Area</span>
                  </button>
                )}
              </div>

              {/* Areas Listing */}
              <div className="space-y-2">
                {currentWard.areas.map((a) => (
                  <div
                    key={a.id}
                    className="p-2.5 rounded border border-slate-200 bg-slate-50/50 flex items-center justify-between text-xs hover:bg-slate-100/60 transition-colors"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{a.name}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span className="px-1.5 py-0.2 rounded bg-slate-200 text-slate-700 text-[10px]">
                          {a.area_type}
                        </span>
                        <span>{a.bins_count} Collection Bins</span>
                        <span className="capitalize">Shift: {a.shift}</span>
                      </div>
                    </div>

                    {canManage && (
                      <button
                        onClick={() => handleDeleteArea(currentWard.id, a.id, a.name)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                        title="Delete Area"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Completely Enclosed Road Corridors & Single Route Ownership */}
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#0e6b5e]" />
                    <span>Complete Enclosed Roads & Route Ownership</span>
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                    100% AREA ENCLOSED
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Any road coming in this ward completely belongs to this ward. Shared boundary roads have a single route owner.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {/* Internal Enclosed Roads */}
                  <div className="p-2.5 rounded bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                      Enclosed Road Corridors ({currentWard.road_corridors?.length || 0}):
                    </div>
                    <div className="space-y-1">
                      {currentWard.road_corridors?.map((rd, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-slate-800 text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0e6b5e]" />
                          <span>{rd}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shared Boundary Roads */}
                  <div className="p-2.5 rounded bg-amber-50/60 border border-amber-200 space-y-1.5">
                    <div className="text-[10px] font-bold text-amber-900 uppercase tracking-wider">
                      Shared Boundary Single Route Owner:
                    </div>
                    <div className="space-y-1">
                      {currentWard.shared_boundary_roads?.map((srd, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-amber-950 text-[11px] font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#e87722]" />
                          <span>{srd}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Morning vs Evening Routes Breakdown */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Ward Route Shift Schedule (Morning & Evening)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* Morning Routes */}
                  <div className="p-3 rounded border border-amber-200 bg-amber-50/40 space-y-2">
                    <div className="flex items-center gap-1.5 text-amber-900 font-bold uppercase text-[11px]">
                      <Sun className="w-4 h-4 text-amber-600" />
                      <span>Morning Routes (06:00 - 13:30)</span>
                    </div>
                    <div className="space-y-1.5">
                      {currentWard.morning_routes.map((r) => (
                        <div key={r.id} className="p-2 rounded bg-white border border-amber-200/60 shadow-xs">
                          <div className="font-semibold text-slate-800">{r.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between mt-0.5">
                            <span>{r.timing}</span>
                            <span className="font-bold text-[#122c4f]">{r.assigned_vehicle_reg}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Evening Routes */}
                  <div className="p-3 rounded border border-blue-200 bg-blue-50/40 space-y-2">
                    <div className="flex items-center gap-1.5 text-blue-900 font-bold uppercase text-[11px]">
                      <Moon className="w-4 h-4 text-blue-600" />
                      <span>Evening Routes (14:00 - 21:30)</span>
                    </div>
                    <div className="space-y-1.5">
                      {currentWard.evening_routes.map((r) => (
                        <div key={r.id} className="p-2 rounded bg-white border border-blue-200/60 shadow-xs">
                          <div className="font-semibold text-slate-800">{r.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between mt-0.5">
                            <span>{r.timing}</span>
                            <span className="font-bold text-[#122c4f]">{r.assigned_vehicle_reg}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: ADD NEW AREA IN WARD */}
      {showAddAreaModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded max-w-md w-full p-5 space-y-4 border border-slate-300 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2 text-[#122c4f] font-black text-sm">
                <Plus className="w-4 h-4 text-[#e87722]" />
                <span>Add New Area to Municipal Ward</span>
              </div>
              <button
                onClick={() => setShowAddAreaModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveArea} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Target Municipal Ward</label>
                <select
                  value={areaWardId}
                  onChange={(e) => setAreaWardId(Number(e.target.value))}
                  className="w-full p-2 border border-slate-300 rounded bg-white text-slate-800"
                >
                  {wards.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.ward_number} - {w.ward_name} ({w.size.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Area / Locality Name</label>
                <input
                  type="text"
                  value={areaName}
                  onChange={(e) => setAreaName(e.target.value)}
                  placeholder="e.g. Ganesh Colony Phase-2 / Amul Dairy Road North"
                  required
                  className="w-full p-2 border border-slate-300 rounded"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Area Category</label>
                  <select
                    value={areaType}
                    onChange={(e) => setAreaType(e.target.value as any)}
                    className="w-full p-2 border border-slate-300 rounded bg-white text-slate-800"
                  >
                    <option value="Residential">Residential</option>
                    <option value="Commercial Market">Commercial Market</option>
                    <option value="Industrial Zone">Industrial Zone</option>
                    <option value="Institutional">Institutional</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Est. Waste Bins</label>
                  <input
                    type="number"
                    value={areaBins}
                    onChange={(e) => setAreaBins(Number(e.target.value))}
                    min={5}
                    max={150}
                    className="w-full p-2 border border-slate-300 rounded"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Collection Shift Requirement</label>
                <select
                  value={areaShift}
                  onChange={(e) => setAreaShift(e.target.value as any)}
                  className="w-full p-2 border border-slate-300 rounded bg-white text-slate-800"
                >
                  <option value="morning">Morning Shift (06:00 - 13:30)</option>
                  <option value="evening">Evening Shift (14:00 - 21:30)</option>
                  <option value="both">Both Morning & Evening Shifts</option>
                </select>
              </div>

              <div className="p-2.5 rounded bg-blue-50 border border-blue-200 text-blue-900 text-[11px]">
                <Info className="w-3.5 h-3.5 inline mr-1 text-blue-600" />
                Adding areas automatically recalibrates ward sizing thresholds and route vehicle assignments.
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddAreaModal(false)}
                  className="py-2.5 rounded text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded text-xs font-bold bg-[#122c4f] hover:bg-[#0a192f] text-white uppercase tracking-wider"
                >
                  Add Area
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DIVIDE BIG WARD INTO 2 */}
      {showSplitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded max-w-lg w-full p-5 space-y-4 border border-slate-300 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2 text-[#e87722] font-black text-sm">
                <Scissors className="w-4 h-4" />
                <span>Divide Large Ward into 2 Distinct Wards</span>
              </div>
              <button
                onClick={() => setShowSplitModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Splits a high-density or expanding ward into two autonomous municipal wards. Vehicles, morning/evening routes, and localities will be partitioned between Ward A and Ward B.
            </p>

            <form onSubmit={handleExecuteSplit} className="space-y-4 text-xs">
              {/* Ward A Config */}
              <div className="p-3 rounded border border-blue-200 bg-blue-50/40 space-y-2">
                <span className="font-black text-blue-900 uppercase block text-[11px]">
                  NEW WARD A CONFIGURATION
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="text-[10px] uppercase font-bold text-slate-500 block">Ward A Name</label>
                    <input
                      type="text"
                      value={wardAName}
                      onChange={(e) => setWardAName(e.target.value)}
                      required
                      className="w-full p-1.5 border border-slate-300 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 block">Code</label>
                    <input
                      type="text"
                      value={wardACode}
                      onChange={(e) => setWardACode(e.target.value)}
                      required
                      className="w-full p-1.5 border border-slate-300 rounded text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 block">Map Color</label>
                  <input
                    type="color"
                    value={wardAColor}
                    onChange={(e) => setWardAColor(e.target.value)}
                    className="h-8 w-16 p-0 border border-slate-300 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* Ward B Config */}
              <div className="p-3 rounded border border-emerald-200 bg-emerald-50/40 space-y-2">
                <span className="font-black text-emerald-900 uppercase block text-[11px]">
                  NEW WARD B CONFIGURATION
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="text-[10px] uppercase font-bold text-slate-500 block">Ward B Name</label>
                    <input
                      type="text"
                      value={wardBName}
                      onChange={(e) => setWardBName(e.target.value)}
                      required
                      className="w-full p-1.5 border border-slate-300 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500 block">Code</label>
                    <input
                      type="text"
                      value={wardBCode}
                      onChange={(e) => setWardBCode(e.target.value)}
                      required
                      className="w-full p-1.5 border border-slate-300 rounded text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 block">Map Color</label>
                  <input
                    type="color"
                    value={wardBColor}
                    onChange={(e) => setWardBColor(e.target.value)}
                    className="h-8 w-16 p-0 border border-slate-300 rounded cursor-pointer"
                  />
                </div>
              </div>

              {/* Area Allocation Selection */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Assign Areas to Ward A (Remaining will go to Ward B):
                </label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto p-2 border border-slate-200 rounded bg-slate-50">
                  {wards.find((w) => w.id === splitWardId)?.areas.map((a) => {
                    const isChecked = selectedAreaIdsA.includes(a.id);
                    return (
                      <label key={a.id} className="flex items-center gap-2 p-1 text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedAreaIdsA([...selectedAreaIdsA, a.id]);
                            } else {
                              setSelectedAreaIdsA(selectedAreaIdsA.filter((id) => id !== a.id));
                            }
                          }}
                        />
                        <span className="font-semibold">{a.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">({a.area_type})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowSplitModal(false)}
                  className="py-2.5 rounded text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded text-xs font-bold bg-[#e87722] hover:bg-[#d06719] text-white uppercase tracking-wider"
                >
                  Confirm & Split Ward
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
