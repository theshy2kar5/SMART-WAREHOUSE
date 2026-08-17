import React, { useState } from 'react';
import { useWarehouse } from '../../context/WarehouseContext';
import { useNavigate } from 'react-router-dom';

export const Header = () => {
  const { userRole, setUserRole, searchTerm, setSearchTerm, dashboardData } = useWarehouse();
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  const alerts = dashboardData?.alerts || [];

  return (
    <header className="h-header-height bg-surface-container-lowest border-b border-surface-border fixed top-0 right-0 left-sidebar-width z-10 flex items-center justify-between px-6 shadow-sm">
      {/* Global Search Bar */}
      <div className="relative w-96">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-xl">
          search
        </span>
        <input
          type="text"
          placeholder="Tìm theo Mã kiện, Tên hàng, Vị trí..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-surface-container-low border border-surface-border rounded-lg pl-10 pr-12 py-1.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary transition-colors"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-outline bg-surface-container px-1.5 py-0.5 rounded border border-surface-border">
          Ctrl+K
        </span>
      </div>

      {/* Header Controls */}
      <div className="flex items-center gap-4">
        {/* Quick Action Shortcuts */}
        <div className="hidden md:flex items-center gap-2">
          <button
            onClick={() => navigate('/inbound')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-medium transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-base">add_circle</span>
            + Nhập kho
          </button>
          <button
            onClick={() => navigate('/outbound')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-status-info hover:bg-primary text-white rounded text-xs font-medium transition-colors shadow-sm"
          >
            <span className="material-symbols-outlined text-base">local_shipping</span>
            + Xuất kho
          </button>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-outline hover:text-on-surface rounded-full hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">notifications</span>
            {alerts.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-status-danger text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-bounce">
                {alerts.length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest border border-surface-border rounded-lg shadow-xl py-2 z-30 animate-fade-in">
              <div className="px-4 py-2 border-b border-surface-border flex items-center justify-between">
                <h4 className="font-bold text-xs text-on-surface uppercase tracking-wider">Cảnh báo hệ thống ({alerts.length})</h4>
                <button onClick={() => setShowNotifications(false)} className="text-xs text-primary hover:underline">Đóng</button>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-surface-border">
                {alerts.length === 0 ? (
                  <p className="p-4 text-xs text-outline text-center">Không có cảnh báo nào</p>
                ) : (
                  alerts.map((alert, idx) => (
                    <div key={idx} className="p-3 hover:bg-surface-container-low transition-colors flex items-start gap-2.5">
                      <span className="material-symbols-outlined text-status-warning text-lg">warning</span>
                      <div>
                        <p className="text-xs font-medium text-on-surface">{alert.message}</p>
                        <span className="text-[10px] text-outline">Kho v1.0 • Vừa cập nhật</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-surface-border"></div>

        {/* Role Selector & Profile */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-on-surface">Nguyễn Văn Quản Lý</div>
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              className="text-[11px] text-primary font-medium bg-transparent border-none focus:outline-none cursor-pointer p-0"
            >
              <option value="Warehouse Manager">Kho Trưởng</option>
              <option value="Inventory Operator">Nhân Viên Kiểm Kho</option>
              <option value="Picker">Nhân Viên Lấy Hàng</option>
            </select>
          </div>
          <div className="w-9 h-9 rounded-full bg-primary text-white font-bold flex items-center justify-center text-sm shadow-sm border border-primary-container">
            QL
          </div>
        </div>
      </div>
    </header>
  );
};
