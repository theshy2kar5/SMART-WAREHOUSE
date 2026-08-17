import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const WarehouseContext = createContext();

export const WarehouseProvider = ({ children }) => {
  const [userRole, setUserRole] = useState('Warehouse Manager'); // 'Warehouse Manager', 'Inventory Operator', 'Picker'
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState([]);
  
  // Data States
  const [dashboardData, setDashboardData] = useState(null);
  const [packages, setPackages] = useState([]);
  const [locations, setLocations] = useState([]);
  const [activities, setActivities] = useState([]);
  const [inboundOrders, setInboundOrders] = useState([]);
  const [outboundOrders, setOutboundOrders] = useState([]);

  // UI State management
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Toast Helpers
  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Fetch all initial or updated state
  const refreshAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dash, pkgs, locs, acts, inb, outb] = await Promise.all([
        api.getDashboard().catch(() => null),
        api.getPackages().catch(() => []),
        api.getLocations().catch(() => []),
        api.getActivities().catch(() => []),
        api.getInboundOrders().catch(() => []),
        api.getOutboundOrders().catch(() => [])
      ]);

      setDashboardData(dash);
      setPackages(pkgs || []);
      setLocations(locs || []);
      setActivities(acts || []);
      setInboundOrders(inb || []);
      setOutboundOrders(outb || []);
    } catch (err) {
      console.error('Error refreshing warehouse data:', err);
      setError('Không thể tải dữ liệu từ máy chủ.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
  }, [refreshAllData]);

  const value = {
    userRole,
    setUserRole,
    searchTerm,
    setSearchTerm,
    toasts,
    addToast,
    removeToast,
    dashboardData,
    packages,
    locations,
    activities,
    inboundOrders,
    outboundOrders,
    loading,
    error,
    refreshAllData,
    api
  };

  return (
    <WarehouseContext.Provider value={value}>
      {children}
    </WarehouseContext.Provider>
  );
};

export const useWarehouse = () => {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error('useWarehouse must be used within a WarehouseProvider');
  }
  return context;
};
