import React from 'react';
import { NavLink } from 'react-router-dom';

export const Sidebar = () => {
  const navItems = [
    { path: '/', label: 'Tổng quan', icon: 'dashboard' },
    { path: '/packages', label: 'Quản lý hàng hóa', icon: 'inventory_2' },
    { path: '/inbound', label: 'Nhập kho', icon: 'input' },
    { path: '/outbound', label: 'Xuất kho', icon: 'output' },
    { path: '/locations', label: 'Theo dõi vị trí kho', icon: 'location_on' },
    { path: '/activities', label: 'Lịch sử hoạt động', icon: 'history' },
  ];

  return (
    <aside className="bg-status-outbound text-on-primary w-sidebar-width h-screen fixed left-0 top-0 border-r border-surface-border flex flex-col py-6 px-4 z-20 shadow-lg select-none">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 px-3 mb-8">
        <div className="w-9 h-9 bg-status-info rounded flex items-center justify-center shadow-md">
          <span className="material-symbols-outlined text-white text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            warehouse
          </span>
        </div>
        <div>
          <h1 className="font-headline-md text-lg font-bold text-white tracking-tight leading-tight">Smart Warehouse</h1>
          <p className="font-label-caps text-xs text-on-primary/70 tracking-wider">V1.0 ENTERPRISE</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll flex flex-col gap-1.5">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded text-sm font-medium transition-all ${
                isActive
                  ? 'bg-status-info text-white border-l-4 border-primary-container shadow-sm'
                  : 'text-surface-variant hover:text-white hover:bg-secondary-fixed-variant/40'
              }`
            }
          >
            <span className="material-symbols-outlined text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* System info / Role badge footer */}
      <div className="mt-auto pt-4 border-t border-white/10 flex flex-col gap-2">
        <div className="px-3 py-2 bg-slate-900/60 rounded border border-white/10 flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
          <span className="text-xs font-mono text-slate-300">FastAPI API Connected</span>
        </div>
      </div>
    </aside>
  );
};
