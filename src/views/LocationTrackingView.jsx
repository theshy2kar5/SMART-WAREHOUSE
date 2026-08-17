import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { LoadingSkeleton, EmptyState, ErrorState } from '../components/common/StateViews';

export const LocationTrackingView = () => {
  const { locations, packages, loading, error, refreshAllData } = useWarehouse();
  
  const [selectedZone, setSelectedZone] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [activeLocation, setActiveLocation] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const zones = ['A', 'B', 'C'];

  const filteredLocations = locations.filter(l => {
    const matchesZone = selectedZone === 'ALL' || l.zone === selectedZone;
    const matchesStatus = statusFilter === 'ALL' || l.status === statusFilter;
    return matchesZone && matchesStatus;
  });

  const handleLocationClick = (loc) => {
    setActiveLocation(loc);
    setIsDetailOpen(true);
  };

  if (loading && locations.length === 0) return <LoadingSkeleton rows={6} />;
  if (error && locations.length === 0) return <ErrorState message={error} onRetry={refreshAllData} />;

  // Calculate statistics
  const totalSlots = locations.length;
  const availableSlots = locations.filter(l => l.status === 'AVAILABLE').length;
  const partialSlots = locations.filter(l => l.status === 'PARTIAL').length;
  const fullSlots = locations.filter(l => l.status === 'FULL').length;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-headline-lg text-2xl font-bold text-on-surface">Theo dõi Vị trí Kho (Location Map)</h2>
          <p className="text-sm text-outline">Sơ đồ kho hàng trực quan theo cấu trúc Warehouse → Zone → Rack → Slot</p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 bg-surface-container-lowest border border-surface-border px-4 py-2 rounded-lg text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
            <span>AVAILABLE ({availableSlots})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500"></span>
            <span>PARTIAL ({partialSlots})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500"></span>
            <span>FULL ({fullSlots})</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-surface-container-lowest border border-surface-border p-4 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Zone Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-outline uppercase tracking-wider mr-1">Zone Kho:</span>
          <button
            onClick={() => setSelectedZone('ALL')}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
              selectedZone === 'ALL' ? 'bg-primary text-white shadow-sm' : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
            }`}
          >
            Tất cả Zone
          </button>
          {zones.map(z => (
            <button
              key={z}
              onClick={() => setSelectedZone(z)}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors ${
                selectedZone === z ? 'bg-primary text-white shadow-sm' : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
              }`}
            >
              Zone {z}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-outline uppercase tracking-wider mr-1">Trạng thái:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-surface-container-low border border-surface-border text-on-surface text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="AVAILABLE">AVAILABLE (Trống / Dưới 70%)</option>
            <option value="PARTIAL">PARTIAL (70% - 99%)</option>
            <option value="FULL">FULL (Đầy 100%)</option>
          </select>
        </div>
      </div>

      {/* Location Slots Visual Grid */}
      <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-sm p-6">
        <h3 className="font-bold text-sm text-on-surface uppercase tracking-wider mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-lg">grid_view</span>
          Sơ đồ kệ lưu trữ các Zone ({filteredLocations.length} Vị trí Slot)
        </h3>

        {filteredLocations.length === 0 ? (
          <EmptyState message="Không tìm thấy vị trí kho nào khớp điều kiện lọc" icon="location_off" />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filteredLocations.map((loc) => {
              const isFull = loc.status === 'FULL';
              const isPartial = loc.status === 'PARTIAL';
              const isAvailable = loc.status === 'AVAILABLE';
              const percent = loc.capacity ? Math.round((loc.occupied / loc.capacity) * 100) : 0;

              return (
                <div
                  key={loc.location_id}
                  onClick={() => handleLocationClick(loc)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all hover:scale-105 hover:shadow-md flex flex-col justify-between ${
                    isFull
                      ? 'bg-rose-50/50 border-rose-300 dark:bg-rose-950/20'
                      : isPartial
                      ? 'bg-amber-50/50 border-amber-300 dark:bg-amber-950/20'
                      : 'bg-emerald-50/50 border-emerald-300 dark:bg-emerald-950/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-on-surface">{loc.location_id}</span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isFull ? 'bg-rose-500' : isPartial ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                    ></span>
                  </div>

                  <div className="text-[11px] text-outline mb-3 font-mono">
                    Rack: {loc.rack || 'N/A'} • Zone {loc.zone}
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] font-semibold text-on-surface mb-1">
                      <span>Occupied:</span>
                      <span>{loc.occupied}/{loc.capacity} ({percent}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isFull ? 'bg-rose-500' : isPartial ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Location Detail Modal */}
      {isDetailOpen && activeLocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-2xl max-w-lg w-full p-6 text-on-surface">
            <div className="flex items-center justify-between border-b border-surface-border pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-xl">location_on</span>
                <h3 className="font-headline-md text-lg font-bold">Chi Tiết Vị Trí {activeLocation.location_id}</h3>
              </div>
              <button onClick={() => setIsDetailOpen(false)} className="text-outline hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Capacity Stats */}
            <div className="grid grid-cols-3 gap-3 bg-surface-container-low p-4 rounded-lg border border-surface-border text-center text-xs mb-4">
              <div>
                <span className="text-outline block uppercase font-bold text-[10px]">Sức Chứa</span>
                <span className="font-mono text-base font-bold text-on-surface">{activeLocation.capacity}</span>
              </div>
              <div>
                <span className="text-outline block uppercase font-bold text-[10px]">Đã Sử Dụng</span>
                <span className="font-mono text-base font-bold text-rose-600">{activeLocation.occupied}</span>
              </div>
              <div>
                <span className="text-outline block uppercase font-bold text-[10px]">Còn Trống</span>
                <span className="font-mono text-base font-bold text-emerald-600">
                  {Math.max(0, activeLocation.capacity - activeLocation.occupied)}
                </span>
              </div>
            </div>

            {/* Packages stored in location */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-outline mb-2">Kiện hàng lưu trữ tại ô này</h4>
              {packages.filter(p => p.location_id === activeLocation.location_id).length === 0 ? (
                <div className="text-xs text-outline p-4 border border-dashed rounded text-center">
                  Vị trí ô chứa này hiện đang trống.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {packages.filter(p => p.location_id === activeLocation.location_id).map((pkg) => (
                    <div key={pkg.package_id} className="p-3 bg-surface-container-low border border-surface-border rounded flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-primary block">{pkg.package_id}</span>
                        <span className="font-medium text-on-surface">{pkg.product_name}</span>
                      </div>
                      <div className="text-right font-mono font-bold text-emerald-600">
                        Số lượng: {pkg.quantity}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-surface-border flex justify-end">
              <button
                onClick={() => setIsDetailOpen(false)}
                className="px-4 py-2 bg-surface-container hover:bg-surface-container-high border border-surface-border rounded text-sm font-medium"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
