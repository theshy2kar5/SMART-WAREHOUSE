const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Initial fallback mock data matching Stitch & backend specs
let mockPackages = [
  { id: 1, package_id: 'PKG-001', product_name: 'Linh kiện điện tử MCU-32', category: 'Điện tử', quantity: 120, location_id: 'A-01-03', status: 'IN_STOCK', updated_at: new Date().toISOString() },
  { id: 2, package_id: 'PKG-002', product_name: 'Linh kiện cơ khí bánh răng', category: 'Công nghiệp', quantity: 45, location_id: 'A-02-01', status: 'LOW_STOCK', updated_at: new Date().toISOString() },
  { id: 3, package_id: 'PKG-003', product_name: 'Vật liệu đóng gói màng co', category: 'Đóng gói', quantity: 300, location_id: 'B-01-03', status: 'IN_STOCK', updated_at: new Date().toISOString() },
  { id: 4, package_id: 'PKG-004', product_name: 'Module cảm biến quang', category: 'Điện tử', quantity: 20, location_id: 'C-02-02', status: 'LOW_STOCK', updated_at: new Date().toISOString() },
  { id: 5, package_id: 'PKG-005', product_name: 'Bộ điều khiển PLC X200', category: 'Điện tử', quantity: 85, location_id: 'A-03-01', status: 'IN_STOCK', updated_at: new Date().toISOString() },
  { id: 6, package_id: 'PKG-006', product_name: 'Motor công nghiệp 3P 5kW', category: 'Cơ khí', quantity: 60, location_id: 'B-02-03', status: 'IN_STOCK', updated_at: new Date().toISOString() },
  { id: 7, package_id: 'PKG-007', product_name: 'Cảm biến nhiệt độ công nghiệp', category: 'Điện tử', quantity: 12, location_id: 'C-01-01', status: 'ALERT', updated_at: new Date().toISOString() }
];

let mockLocations = [
  { id: 1, location_id: 'A-01-01', zone: 'A', rack: 'A-01', capacity: 100, occupied: 45, status: 'AVAILABLE' },
  { id: 2, location_id: 'A-01-02', zone: 'A', rack: 'A-01', capacity: 100, occupied: 80, status: 'PARTIAL' },
  { id: 3, location_id: 'A-01-03', zone: 'A', rack: 'A-01', capacity: 100, occupied: 100, status: 'FULL' },
  { id: 4, location_id: 'A-02-01', zone: 'A', rack: 'A-02', capacity: 100, occupied: 45, status: 'AVAILABLE' },
  { id: 5, location_id: 'A-03-01', zone: 'A', rack: 'A-03', capacity: 100, occupied: 85, status: 'PARTIAL' },
  { id: 6, location_id: 'B-01-01', zone: 'B', rack: 'B-01', capacity: 150, occupied: 30, status: 'AVAILABLE' },
  { id: 7, location_id: 'B-01-03', zone: 'B', rack: 'B-01', capacity: 150, occupied: 120, status: 'PARTIAL' },
  { id: 8, location_id: 'B-02-03', zone: 'B', rack: 'B-02', capacity: 150, occupied: 60, status: 'AVAILABLE' },
  { id: 9, location_id: 'C-01-01', zone: 'C', rack: 'C-01', capacity: 80, occupied: 12, status: 'AVAILABLE' },
  { id: 10, location_id: 'C-02-02', zone: 'C', rack: 'C-02', capacity: 80, occupied: 20, status: 'AVAILABLE' }
];

let mockActivities = [
  { id: 1, package_id: 'PKG-001', action: 'RECEIVED', previous_location: null, new_location: 'A-01-03', user: 'Warehouse Manager', status: 'SUCCESS', created_at: new Date(Date.now() - 3600000 * 2).toISOString() },
  { id: 2, package_id: 'PKG-002', action: 'MOVED', previous_location: 'A-01-01', new_location: 'A-02-01', user: 'Warehouse Manager', status: 'SUCCESS', created_at: new Date(Date.now() - 3600000 * 4).toISOString() },
  { id: 3, package_id: 'PKG-003', action: 'STORED', previous_location: null, new_location: 'B-01-03', user: 'Warehouse Manager', status: 'SUCCESS', created_at: new Date(Date.now() - 3600000 * 6).toISOString() },
  { id: 4, package_id: 'PKG-004', action: 'PICKED', previous_location: 'C-02-02', new_location: null, user: 'Warehouse Manager', status: 'SUCCESS', created_at: new Date(Date.now() - 3600000 * 8).toISOString() }
];

let mockInboundOrders = [
  { id: 1, inbound_code: 'INB-2026-001', package_id: 'PKG-001', product_name: 'Linh kiện điện tử MCU-32', quantity: 50, location_id: 'A-01-03', status: 'CONFIRMED', created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 2, inbound_code: 'INB-2026-002', package_id: 'PKG-005', product_name: 'Bộ điều khiển PLC X200', quantity: 20, location_id: 'A-03-01', status: 'PENDING', created_at: new Date().toISOString() }
];

let mockOutboundOrders = [
  { id: 1, outbound_code: 'OUT-2026-001', package_id: 'PKG-003', product_name: 'Vật liệu đóng gói màng co', quantity: 50, status: 'SHIPPED', created_at: new Date(Date.now() - 43200000).toISOString() },
  { id: 2, outbound_code: 'OUT-2026-002', package_id: 'PKG-002', product_name: 'Linh kiện cơ khí bánh răng', quantity: 15, status: 'PENDING', created_at: new Date().toISOString() }
];

// Helper to make API requests with fallback to mock data
async function request(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });
    if (!res.ok) {
      const errText = await res.text();
      let errJson;
      try { errJson = JSON.parse(errText); } catch { }
      const msg = errJson?.detail || errJson?.message || `HTTP ${res.status}: ${res.statusText}`;
      throw new Error(msg);
    }
    return await res.json();
  } catch (err) {
    console.warn(`[API Fallback] Request to ${endpoint} failed: ${err.message}. Using mock engine.`);
    throw err; // Let caller fallback if needed or handle in api methods below
  }
}

export const api = {
  // Dashboard
  getDashboard: async () => {
    try {
      return await request('/dashboard');
    } catch {
      // Mock Fallback
      const totalPackagesInStock = mockPackages.filter(p => p.status !== 'SHIPPED').reduce((acc, p) => acc + p.quantity, 0);
      const totalCap = mockLocations.reduce((acc, l) => acc + l.capacity, 0);
      const occupiedCap = mockLocations.reduce((acc, l) => acc + l.occupied, 0);
      return {
        kpi: {
          total_packages: mockPackages.length,
          packages_in_warehouse: totalPackagesInStock,
          inbound_today: 86,
          outbound_today: 42
        },
        warehouse: {
          total_capacity: totalCap,
          occupied: occupiedCap,
          available: Math.max(totalCap - occupiedCap, 0),
          utilization_percent: totalCap ? Math.round((occupiedCap / totalCap) * 1000) / 10 : 0
        },
        alerts: mockPackages
          .filter(p => p.status === 'LOW_STOCK' || p.status === 'ALERT')
          .map(p => ({ package_id: p.package_id, message: `${p.package_id} (${p.product_name}) - Trạng thái: ${p.status}` })),
        recent_activities: mockActivities.slice(0, 10).map(a => ({
          package_id: a.package_id,
          action: a.action,
          location: a.new_location || a.previous_location || 'N/A',
          status: a.status,
          timestamp: a.created_at
        }))
      };
    }
  },

  // Packages
  getPackages: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.status) query.append('status', params.status);
    if (params.category) query.append('category', params.category);
    if (params.location_id) query.append('location_id', params.location_id);

    try {
      return await request(`/packages?${query.toString()}`);
    } catch {
      let filtered = [...mockPackages];
      if (params.search) {
        const s = params.search.toLowerCase();
        filtered = filtered.filter(p => p.package_id.toLowerCase().includes(s) || p.product_name.toLowerCase().includes(s));
      }
      if (params.status) filtered = filtered.filter(p => p.status === params.status);
      if (params.category) filtered = filtered.filter(p => p.category === params.category);
      if (params.location_id) filtered = filtered.filter(p => p.location_id === params.location_id);
      return filtered;
    }
  },

  getPackageById: async (packageId) => {
    try {
      return await request(`/packages/${packageId}`);
    } catch {
      const p = mockPackages.find(item => item.package_id === packageId);
      if (!p) throw new Error('Không tìm thấy kiện hàng');
      return p;
    }
  },

  createPackage: async (data) => {
    try {
      return await request('/packages', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    } catch (err) {
      if (err.message && err.message.includes('HTTP')) {
        throw err;
      }
      // Check code duplicate in mock
      if (mockPackages.some(p => p.package_id === data.package_id)) {
        throw new Error('Mã kiện đã tồn tại');
      }
      const newPkg = {
        id: Date.now(),
        ...data,
        updated_at: new Date().toISOString()
      };
      mockPackages.unshift(newPkg);
      mockActivities.unshift({
        id: Date.now(),
        package_id: data.package_id,
        action: 'CREATED',
        previous_location: null,
        new_location: data.location_id,
        user: 'Warehouse Manager',
        status: 'SUCCESS',
        created_at: new Date().toISOString()
      });
      return newPkg;
    }
  },

  updatePackage: async (packageId, data) => {
    try {
      return await request(`/packages/${packageId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    } catch (err) {
      if (err.message && err.message.includes('HTTP')) throw err;
      const idx = mockPackages.findIndex(p => p.package_id === packageId);
      if (idx === -1) throw new Error('Không tìm thấy kiện hàng');

      const oldLoc = mockPackages[idx].location_id;
      mockPackages[idx] = {
        ...mockPackages[idx],
        ...data,
        updated_at: new Date().toISOString()
      };

      if (data.location_id && data.location_id !== oldLoc) {
        mockActivities.unshift({
          id: Date.now(),
          package_id: packageId,
          action: 'MOVED',
          previous_location: oldLoc,
          new_location: data.location_id,
          user: 'Warehouse Manager',
          status: 'SUCCESS',
          created_at: new Date().toISOString()
        });
      }

      return mockPackages[idx];
    }
  },

  deletePackage: async (packageId) => {
    try {
      return await request(`/packages/${packageId}`, { method: 'DELETE' });
    } catch (err) {
      if (err.message && err.message.includes('HTTP')) throw err;
      const idx = mockPackages.findIndex(p => p.package_id === packageId);
      if (idx === -1) throw new Error('Không tìm thấy kiện hàng');
      const deleted = mockPackages[idx];
      mockPackages = mockPackages.filter(p => p.package_id !== packageId);
      mockActivities.unshift({
        id: Date.now(),
        package_id: packageId,
        action: 'DELETED',
        previous_location: deleted.location_id,
        new_location: null,
        user: 'Warehouse Manager',
        status: 'SUCCESS',
        created_at: new Date().toISOString()
      });
      return { message: 'Đã xóa kiện hàng' };
    }
  },

  // Locations
  getLocations: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.zone) query.append('zone', params.zone);
    if (params.status) query.append('status', params.status);
    try {
      return await request(`/locations?${query.toString()}`);
    } catch {
      let filtered = [...mockLocations];
      if (params.zone) filtered = filtered.filter(l => l.zone === params.zone);
      if (params.status) filtered = filtered.filter(l => l.status === params.status);
      return filtered;
    }
  },

  getLocationById: async (locationId) => {
    try {
      return await request(`/locations/${locationId}`);
    } catch {
      const loc = mockLocations.find(l => l.location_id === locationId);
      if (!loc) throw new Error('Không tìm thấy vị trí');
      const packagesInLoc = mockPackages.filter(p => p.location_id === locationId);
      return { location: loc, packages: packagesInLoc };
    }
  },

  // Activities
  getActivities: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.package_id) query.append('package_id', params.package_id);
    if (params.action) query.append('action', params.action);
    if (params.limit) query.append('limit', params.limit);
    try {
      return await request(`/activities?${query.toString()}`);
    } catch {
      let filtered = [...mockActivities];
      if (params.package_id) filtered = filtered.filter(a => a.package_id === params.package_id);
      if (params.action) filtered = filtered.filter(a => a.action === params.action);
      return filtered.slice(0, params.limit || 50);
    }
  },

  // Inbound Orders
  getInboundOrders: async () => {
    return mockInboundOrders;
  },

  createInbound: async (data) => {
    try {
      return await request('/inbound', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    } catch (err) {
      if (err.message && err.message.includes('HTTP')) throw err;
      let p = mockPackages.find(item => item.package_id === data.package_id);
      if (!p) {
        p = {
          id: Date.now(),
          package_id: data.package_id,
          product_name: data.product_name || `Sản phẩm ${data.package_id}`,
          category: data.category || 'Chưa phân loại',
          quantity: 0,
          location_id: data.location_id,
          status: 'RECEIVED',
          updated_at: new Date().toISOString()
        };
        mockPackages.unshift(p);
      }

      const newOrder = {
        id: Date.now(),
        inbound_code: `INB-2026-${String(mockInboundOrders.length + 1).padStart(3, '0')}`,
        package_id: data.package_id,
        product_name: p.product_name,
        quantity: data.quantity,
        location_id: data.location_id,
        status: data.status || 'PENDING',
        created_at: new Date().toISOString()
      };
      mockInboundOrders.unshift(newOrder);

      if (newOrder.status === 'CONFIRMED') {
        p.quantity += data.quantity;
        p.location_id = data.location_id;
        p.status = 'IN_STOCK';
        if (data.location_id) {
          const loc = mockLocations.find(l => l.location_id === data.location_id);
          if (loc) {
            loc.occupied += data.quantity;
            loc.status = loc.occupied >= loc.capacity ? 'FULL' : (loc.occupied >= loc.capacity * 0.7 ? 'PARTIAL' : 'AVAILABLE');
          }
        }
        mockActivities.unshift({
          id: Date.now(),
          package_id: data.package_id,
          action: 'RECEIVED',
          previous_location: null,
          new_location: data.location_id,
          user: 'Warehouse Manager',
          status: 'SUCCESS',
          created_at: new Date().toISOString()
        });
      }

      return { message: 'Nhập kho thành công', order: newOrder };
    }
  },

  confirmInboundOrder: async (orderId) => {
    const order = mockInboundOrders.find(o => o.id === orderId || o.inbound_code === orderId);
    if (!order) throw new Error('Không tìm thấy phiếu nhập kho');
    if (order.status === 'CONFIRMED') return order;

    order.status = 'CONFIRMED';
    let p = mockPackages.find(item => item.package_id === order.package_id);
    if (p) {
      p.quantity += order.quantity;
      p.location_id = order.location_id;
      p.status = 'IN_STOCK';
    }
    if (order.location_id) {
      const loc = mockLocations.find(l => l.location_id === order.location_id);
      if (loc) {
        loc.occupied += order.quantity;
        loc.status = loc.occupied >= loc.capacity ? 'FULL' : (loc.occupied >= loc.capacity * 0.7 ? 'PARTIAL' : 'AVAILABLE');
      }
    }
    mockActivities.unshift({
      id: Date.now(),
      package_id: order.package_id,
      action: 'RECEIVED',
      previous_location: null,
      new_location: order.location_id,
      user: 'Warehouse Manager',
      status: 'SUCCESS',
      created_at: new Date().toISOString()
    });
    return order;
  },

  // Outbound Orders
  getOutboundOrders: async () => {
    return mockOutboundOrders;
  },

  createOutbound: async (data) => {
    // Validate quantity strictly as required by prompt
    const p = mockPackages.find(item => item.package_id === data.package_id);
    if (!p) throw new Error('Không tìm thấy kiện hàng');
    if (p.quantity < data.quantity) {
      throw new Error(`Không đủ số lượng trong kho. (Hiện có: ${p.quantity}, Yêu cầu xuất: ${data.quantity})`);
    }

    try {
      const res = await request('/outbound', {
        method: 'POST',
        body: JSON.stringify({ package_id: data.package_id, quantity: data.quantity })
      });
      return res;
    } catch (err) {
      if (err.message && err.message.includes('HTTP')) throw err;

      const newOrder = {
        id: Date.now(),
        outbound_code: `OUT-2026-${String(mockOutboundOrders.length + 1).padStart(3, '0')}`,
        package_id: data.package_id,
        product_name: p.product_name,
        quantity: data.quantity,
        status: data.status || 'PENDING',
        created_at: new Date().toISOString()
      };
      mockOutboundOrders.unshift(newOrder);

      if (data.status === 'SHIPPED') {
        const oldLoc = p.location_id;
        p.quantity -= data.quantity;
        p.status = p.quantity === 0 ? 'SHIPPED' : 'IN_STOCK';
        if (oldLoc) {
          const loc = mockLocations.find(l => l.location_id === oldLoc);
          if (loc) {
            loc.occupied = Math.max(0, loc.occupied - data.quantity);
            loc.status = loc.occupied === 0 ? 'AVAILABLE' : (loc.occupied >= loc.capacity * 0.7 ? 'PARTIAL' : 'AVAILABLE');
          }
        }
        mockActivities.unshift({
          id: Date.now(),
          package_id: data.package_id,
          action: 'SHIPPED',
          previous_location: oldLoc,
          new_location: null,
          user: 'Warehouse Manager',
          status: 'SUCCESS',
          created_at: new Date().toISOString()
        });
      }

      return { message: 'Tạo đơn xuất kho thành công', order: newOrder };
    }
  },

  updateOutboundStatus: async (orderId, newStatus) => {
    const order = mockOutboundOrders.find(o => o.id === orderId || o.outbound_code === orderId);
    if (!order) throw new Error('Không tìm thấy phiếu xuất kho');
    
    order.status = newStatus;
    if (newStatus === 'SHIPPED') {
      const p = mockPackages.find(item => item.package_id === order.package_id);
      if (p) {
        if (p.quantity < order.quantity) {
          throw new Error('Không đủ số lượng trong kho.');
        }
        const oldLoc = p.location_id;
        p.quantity -= order.quantity;
        p.status = p.quantity === 0 ? 'SHIPPED' : 'IN_STOCK';
        if (oldLoc) {
          const loc = mockLocations.find(l => l.location_id === oldLoc);
          if (loc) {
            loc.occupied = Math.max(0, loc.occupied - order.quantity);
            loc.status = loc.occupied === 0 ? 'AVAILABLE' : (loc.occupied >= loc.capacity * 0.7 ? 'PARTIAL' : 'AVAILABLE');
          }
        }
        mockActivities.unshift({
          id: Date.now(),
          package_id: order.package_id,
          action: 'SHIPPED',
          previous_location: oldLoc,
          new_location: null,
          user: 'Warehouse Manager',
          status: 'SUCCESS',
          created_at: new Date().toISOString()
        });
      }
    }
    return order;
  }
};
