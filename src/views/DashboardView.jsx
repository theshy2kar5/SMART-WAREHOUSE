import React from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { useNavigate } from 'react-router-dom';
import { LoadingSkeleton, ErrorState } from '../components/common/StateViews';

export const DashboardView = () => {
  const { dashboardData, loading, error, refreshAllData } = useWarehouse();
  const navigate = useNavigate();

  if (loading && !dashboardData) {
    return <LoadingSkeleton rows={6} />;
  }

  if (error && !dashboardData) {
    return <ErrorState message={error} onRetry={refreshAllData} />;
  }

  const kpi = dashboardData?.kpi || { total_packages: 0, packages_in_warehouse: 0, inbound_today: 0, outbound_today: 0 };
  const wh = dashboardData?.warehouse || { total_capacity: 1000, occupied: 0, available: 1000, utilization_percent: 0 };
  const recentActivities = dashboardData?.recent_activities || [];
  const alerts = dashboardData?.alerts || [];

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-headline-lg text-2xl font-bold text-on-surface">Tổng quan Hệ thống</h2>
          <p className="text-sm text-outline">Theo dõi chỉ số kho hàng và vận hành theo thời gian thực</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/inbound')}
            className="bg-surface-container-lowest border border-table-border text-on-surface hover:bg-surface-container-high px-4 py-2 rounded-lg font-label-caps text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-lg">add_box</span>
            Tạo phiếu nhập
          </button>
          <button
            onClick={() => navigate('/outbound')}
            className="bg-surface-container-lowest border border-table-border text-on-surface hover:bg-surface-container-high px-4 py-2 rounded-lg font-label-caps text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-lg">unarchive</span>
            Tạo phiếu xuất
          </button>
          <button
            onClick={() => navigate('/locations')}
            className="bg-status-info text-white hover:bg-primary-container px-4 py-2 rounded-lg font-label-caps text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
          >
            <span className="material-symbols-outlined text-lg">map</span>
            Xem sơ đồ kho
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Packages */}
        <div className="bg-surface-container-lowest border border-surface-border p-6 rounded-xl shadow-sm hover:shadow transition-shadow">
          <p className="font-label-caps text-xs text-outline uppercase tracking-wider mb-2">Tổng số kiện</p>
          <div className="flex items-end justify-between">
            <span className="font-display-kpi text-3xl font-bold text-on-surface">{kpi.total_packages.toLocaleString()}</span>
            <span className="text-status-success text-xs font-semibold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-base">trending_up</span>+12%
            </span>
          </div>
        </div>

        {/* Packages in stock */}
        <div className="bg-surface-container-lowest border border-surface-border p-6 rounded-xl shadow-sm hover:shadow transition-shadow">
          <p className="font-label-caps text-xs text-outline uppercase tracking-wider mb-2">Số kiện trong kho</p>
          <div className="flex items-end justify-between">
            <span className="font-display-kpi text-3xl font-bold text-on-surface">{kpi.packages_in_warehouse.toLocaleString()}</span>
            <span className="text-outline text-xs font-medium">Tồn khả dụng</span>
          </div>
        </div>

        {/* Inbound Today */}
        <div className="bg-surface-container-lowest border border-surface-border p-6 rounded-xl shadow-sm hover:shadow transition-shadow">
          <p className="font-label-caps text-xs text-outline uppercase tracking-wider mb-2">Nhập kho hôm nay</p>
          <div className="flex items-end justify-between">
            <span className="font-display-kpi text-3xl font-bold text-on-surface">{kpi.inbound_today}</span>
            <span className="text-status-success text-xs font-semibold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-base">arrow_upward</span>+35
            </span>
          </div>
        </div>

        {/* Outbound Today */}
        <div className="bg-surface-container-lowest border border-surface-border p-6 rounded-xl shadow-sm hover:shadow transition-shadow">
          <p className="font-label-caps text-xs text-outline uppercase tracking-wider mb-2">Xuất kho hôm nay</p>
          <div className="flex items-end justify-between">
            <span className="font-display-kpi text-3xl font-bold text-on-surface">{kpi.outbound_today}</span>
            <span className="text-status-danger text-xs font-semibold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-base">arrow_downward</span>-8
            </span>
          </div>
        </div>
      </div>

      {/* Bento Grid Structure */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Main Column: Recent Activities Table */}
        <div className="xl:col-span-2 bg-surface-container-lowest border border-surface-border rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-surface-border flex items-center justify-between">
            <div>
              <h3 className="font-headline-md text-lg font-bold text-on-surface">Hoạt động gần đây</h3>
              <p className="text-xs text-outline">Ghi nhận các thao tác biến động kho tức thời</p>
            </div>
            <button onClick={() => navigate('/activities')} className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
              Xem tất cả <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low text-outline font-label-caps text-xs uppercase border-b border-surface-border tracking-wider">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Thời gian</th>
                  <th className="px-5 py-3.5 font-semibold">Mã kiện</th>
                  <th className="px-5 py-3.5 font-semibold">Thao tác</th>
                  <th className="px-5 py-3.5 font-semibold">Vị trí</th>
                  <th className="px-5 py-3.5 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border text-sm text-on-surface font-body-md">
                {recentActivities.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-outline text-xs">Chưa có hoạt động gần đây</td>
                  </tr>
                ) : (
                  recentActivities.map((act, index) => {
                    const timeStr = act.timestamp ? new Date(act.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : 'Vừa xong';
                    const isSuccess = act.status === 'SUCCESS' || act.action === 'RECEIVED' || act.action === 'SHIPPED';
                    return (
                      <tr key={index} className="hover:bg-surface-container-low transition-colors">
                        <td className="px-5 py-3.5 font-mono text-xs text-outline">{timeStr}</td>
                        <td className="px-5 py-3.5 font-mono text-xs font-bold text-primary">{act.package_id}</td>
                        <td className="px-5 py-3.5 font-medium">{act.action}</td>
                        <td className="px-5 py-3.5 font-mono text-xs text-on-surface">{act.location || 'N/A'}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${isSuccess ? 'badge-success' : 'badge-warning'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isSuccess ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                            {act.status || 'Hoàn tất'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Capacity & Alerts */}
        <div className="flex flex-col gap-6">
          {/* Warehouse Capacity Gauge */}
          <div className="bg-surface-container-lowest border border-surface-border p-6 rounded-xl shadow-sm">
            <h3 className="font-headline-md text-lg font-bold text-on-surface mb-3">Tình trạng sức chứa kho</h3>
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2 font-medium">
                <span className="text-outline">Tỷ lệ lấp đầy</span>
                <span className="font-bold text-on-surface">{wh.utilization_percent}%</span>
              </div>
              <div className="w-full h-3 bg-surface-container rounded-full overflow-hidden p-0.5 border border-surface-border">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    wh.utilization_percent > 85 ? 'bg-status-danger' : wh.utilization_percent > 65 ? 'bg-status-warning' : 'bg-status-info'
                  }`}
                  style={{ width: `${wh.utilization_percent}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-surface-border">
              <div>
                <p className="font-label-caps text-xs text-outline uppercase tracking-wider">Đã sử dụng</p>
                <p className="font-headline-md text-lg font-bold text-on-surface mt-0.5">{wh.occupied.toLocaleString()} slots</p>
              </div>
              <div>
                <p className="font-label-caps text-xs text-outline uppercase tracking-wider">Trống khả dụng</p>
                <p className="font-headline-md text-lg font-bold text-status-success mt-0.5">{wh.available.toLocaleString()} slots</p>
              </div>
              <div className="col-span-2 pt-2 border-t border-surface-border/50">
                <p className="font-label-caps text-xs text-outline uppercase tracking-wider">Tổng sức chứa kho</p>
                <p className="font-headline-md text-lg font-bold text-on-surface mt-0.5">{wh.total_capacity.toLocaleString()} slots tổng</p>
              </div>
            </div>
          </div>

          {/* System Alerts Card */}
          <div className="bg-surface-container-lowest border border-surface-border p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-headline-md text-lg font-bold text-on-surface">Cảnh báo kho</h3>
              <span className="bg-rose-100 text-status-danger text-xs font-bold px-2 py-0.5 rounded border border-rose-200">
                {alerts.length} Mới
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {alerts.length === 0 ? (
                <div className="p-4 text-center text-xs text-outline border border-dashed rounded">
                  Kho hoạt động bình thường, không có cảnh báo
                </div>
              ) : (
                alerts.slice(0, 4).map((alert, idx) => (
                  <div key={idx} className="p-3 border border-amber-200 bg-amber-50/50 rounded-lg flex items-start gap-3 text-xs">
                    <span className="material-symbols-outlined text-status-warning text-lg shrink-0 mt-0.5">warning</span>
                    <div>
                      <p className="font-semibold text-on-surface">{alert.message}</p>
                      <p className="text-[11px] text-outline mt-0.5">Kiểm tra ngay trong Quản lý hàng hóa</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
