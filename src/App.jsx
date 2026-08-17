import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { WarehouseProvider } from './context/WarehouseContext';
import { AppShell } from './components/layout/AppShell';

import { DashboardView } from './views/DashboardView';
import { PackageManagementView } from './views/PackageManagementView';
import { InboundView } from './views/InboundView';
import { OutboundView } from './views/OutboundView';
import { LocationTrackingView } from './views/LocationTrackingView';
import { ActivityHistoryView } from './views/ActivityHistoryView';

export default function App() {
  return (
    <WarehouseProvider>
      <Router>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardView />} />
            <Route path="/packages" element={<PackageManagementView />} />
            <Route path="/packages/:id" element={<PackageManagementView />} />
            <Route path="/inbound" element={<InboundView />} />
            <Route path="/outbound" element={<OutboundView />} />
            <Route path="/locations" element={<LocationTrackingView />} />
            <Route path="/activities" element={<ActivityHistoryView />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </Router>
    </WarehouseProvider>
  );
}
