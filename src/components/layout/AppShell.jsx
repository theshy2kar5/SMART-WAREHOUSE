import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Toast } from '../common/Toast';
import { useWarehouse } from '../../context/WarehouseContext';

export const AppShell = ({ children }) => {
  const { toasts, removeToast } = useWarehouse();

  return (
    <div className="flex h-screen w-full bg-surface-light text-on-surface font-body-md overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col pl-sidebar-width min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <Header />

        {/* Dynamic Page Content */}
        <main className="flex-1 mt-header-height overflow-y-auto p-6 bg-surface-light">
          {children}
        </main>
      </div>

      {/* Toast Notification Container */}
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
};
