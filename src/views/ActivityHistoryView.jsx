import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { LoadingSkeleton, EmptyState, ErrorState } from '../components/common/StateViews';

export const ActivityHistoryView = () => {
  const { activities, loading, error, refreshAllData } = useWarehouse();
  
  const [actionFilter, setActionFilter] = useState('');
  const [searchPackage, setSearchPackage] = useState('');

  const filteredActivities = activities.filter(a => {
    const matchesAction = !actionFilter || a.action === actionFilter;
    const matchesPackage = !searchPackage || (a.package_id && a.package_id.toLowerCase().includes(searchPackage.toLowerCase()));
    return matchesAction && matchesPackage;
  });

  if (loading && activities.length === 0) return <LoadingSkeleton rows={8} />;
  if (error && activities.length === 0) return <ErrorState message={error} onRetry={refreshAllData} />;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-headline-lg text-2xl font-bold text-on-surface">Lịch sử Hoạt động (Audit Log)</h2>
          <p className="text-sm text-outline">Dòng thời gian ghi nhận toàn bộ các thao tác Nhập, Xuất, Di chuyển và biến động kho</p>
        </div>
        <button
          onClick={refreshAllData}
          className="bg-surface-container-lowest border border-surface-border text-on-surface hover:bg-surface-container-high px-4 py-2 rounded-lg font-label-caps text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined text-lg">refresh</span>
          Làm mới dữ liệu
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface-container-lowest border border-surface-border p-4 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">
            search
          </span>
          <input
            type="text"
            placeholder="Tìm theo Mã kiện..."
            value={searchPackage}
            onChange={(e) => setSearchPackage(e.target.value)}
            className="w-full bg-surface-container-low border border-surface-border rounded-lg pl-10 pr-4 py-2 text-sm text-on-surface focus:outline-none focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-surface-container-low border border-surface-border text-on-surface text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-primary w-full sm:w-auto"
          >
            <option value="">Tất cả Loại thao tác</option>
            <option value="RECEIVED">RECEIVED (Nhập kho)</option>
            <option value="SHIPPED">SHIPPED (Xuất kho)</option>
            <option value="MOVED">MOVED (Di chuyển vị trí)</option>
            <option value="CREATED">CREATED (Tạo mới)</option>
            <option value="DELETED">DELETED (Đã xóa)</option>
          </select>

          {(actionFilter || searchPackage) && (
            <button
              onClick={() => { setActionFilter(''); setSearchPackage(''); }}
              className="text-xs text-rose-600 hover:underline font-medium whitespace-nowrap"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Activities Table */}
      <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-sm overflow-hidden">
        {filteredActivities.length === 0 ? (
          <EmptyState message="Chưa có nhật ký hoạt động nào" icon="history_toggle_off" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low text-outline font-label-caps text-xs uppercase border-b border-surface-border tracking-wider">
                <tr>
                  <th className="px-5 py-4 font-semibold">Thời gian</th>
                  <th className="px-5 py-4 font-semibold">Thao tác</th>
                  <th className="px-5 py-4 font-semibold">Mã kiện</th>
                  <th className="px-5 py-4 font-semibold">Vị trí cũ → Vị trí mới</th>
                  <th className="px-5 py-4 font-semibold">Người thực hiện</th>
                  <th className="px-5 py-4 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border text-sm text-on-surface font-body-md">
                {filteredActivities.map((act, index) => {
                  const dateStr = act.created_at ? new Date(act.created_at).toLocaleString('vi-VN') : 'Vừa xong';
                  const isReceived = act.action === 'RECEIVED';
                  const isShipped = act.action === 'SHIPPED';
                  const isMoved = act.action === 'MOVED';

                  return (
                    <tr key={index} className="hover:bg-surface-container-low transition-colors">
                      <td className="px-5 py-4 font-mono text-xs text-outline">{dateStr}</td>
                      <td className="px-5 py-4 font-bold text-on-surface">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs ${
                          isReceived ? 'bg-emerald-100 text-emerald-800' : isShipped ? 'bg-blue-100 text-blue-800' : isMoved ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {act.action}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs font-bold text-primary">{act.package_id || 'N/A'}</td>
                      <td className="px-5 py-4 font-mono text-xs">
                        <span className="text-outline">{act.previous_location || 'None'}</span>
                        <span className="mx-2 text-outline">→</span>
                        <span className="font-bold text-emerald-600">{act.new_location || 'None'}</span>
                      </td>
                      <td className="px-5 py-4 text-xs text-outline">{act.user || 'Warehouse Manager'}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold badge-success">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          {act.status || 'SUCCESS'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
