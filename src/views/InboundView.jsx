import React, { useState } from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { LoadingSkeleton, EmptyState, ErrorState } from '../components/common/StateViews';

export const InboundView = () => {
  const { inboundOrders, packages, locations, loading, error, refreshAllData, addToast, api } = useWarehouse();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    package_id: 'PKG-008',
    product_name: 'Linh kiện IC nguồn LM2596',
    category: 'Điện tử',
    quantity: 50,
    location_id: 'A-01-01',
    notes: 'Nhập lô hàng linh kiện điện tử mới'
  });
  const [formError, setFormError] = useState('');

  const handleOpenModal = () => {
    setFormData({
      package_id: `PKG-${String(packages.length + 1).padStart(3, '0')}`,
      product_name: '',
      category: 'Điện tử',
      quantity: 50,
      location_id: locations.find(l => l.status !== 'FULL')?.location_id || 'A-01-01',
      notes: ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSelectExistingPackage = (pkgId) => {
    const p = packages.find(item => item.package_id === pkgId);
    if (p) {
      setFormData(prev => ({
        ...prev,
        package_id: p.package_id,
        product_name: p.product_name,
        category: p.category,
        location_id: p.location_id || prev.location_id
      }));
    }
  };

  const handleCreateInbound = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.package_id.trim()) {
      setFormError('Mã kiện không được để trống.');
      return;
    }
    if (Number(formData.quantity) <= 0) {
      setFormError('Số lượng nhập phải lớn hơn 0.');
      return;
    }

    // Check location capacity
    const loc = locations.find(l => l.location_id === formData.location_id);
    if (loc && loc.status === 'FULL') {
      setFormError(`Vị trí ${formData.location_id} đã đầy. Vui lòng chọn vị trí khác!`);
      return;
    }

    try {
      await api.createInbound({ ...formData, status: 'PENDING' });
      addToast(`Đã tạo phiếu nhập kho ${formData.package_id} (Trạng thái: PENDING)!`, 'warning');
      setIsModalOpen(false);
      refreshAllData();
    } catch (err) {
      setFormError(err.message || 'Không thể tạo phiếu nhập kho');
    }
  };

  const handleConfirmInbound = async (orderId) => {
    try {
      await api.confirmInboundOrder(orderId);
      addToast(`Xác nhận nhập kho thành công! Đã tăng số lượng tồn kho & cập nhật vị trí.`, 'success');
      refreshAllData();
    } catch (err) {
      addToast(err.message || 'Lỗi xác nhận phiếu nhập', 'error');
    }
  };

  if (loading && inboundOrders.length === 0) return <LoadingSkeleton rows={6} />;
  if (error && inboundOrders.length === 0) return <ErrorState message={error} onRetry={refreshAllData} />;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-headline-lg text-2xl font-bold text-on-surface">Quản lý Nhập kho (Inbound)</h2>
          <p className="text-sm text-outline">Tạo và duyệt phiếu nhập kho hàng hóa vào các vị trí kệ khả dụng</p>
        </div>
        <button
          onClick={handleOpenModal}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-label-caps text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
        >
          <span className="material-symbols-outlined text-lg">add_box</span>
          Tạo phiếu nhập kho
        </button>
      </div>

      {/* Orders Table */}
      <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-surface-border bg-surface-container-low flex items-center justify-between">
          <h3 className="font-bold text-sm text-on-surface uppercase tracking-wider">Danh sách Phiếu Nhập Kho</h3>
          <span className="text-xs text-outline font-mono">Tổng: {inboundOrders.length} phiếu</span>
        </div>

        {inboundOrders.length === 0 ? (
          <EmptyState
            message="Chưa có phiếu nhập kho nào"
            actionText="Tạo phiếu nhập"
            onAction={handleOpenModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface text-outline font-label-caps text-xs uppercase border-b border-surface-border tracking-wider">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Mã phiếu</th>
                  <th className="px-5 py-3.5 font-semibold">Mã kiện</th>
                  <th className="px-5 py-3.5 font-semibold">Tên sản phẩm</th>
                  <th className="px-5 py-3.5 font-semibold">Số lượng</th>
                  <th className="px-5 py-3.5 font-semibold">Vị trí lưu kho</th>
                  <th className="px-5 py-3.5 font-semibold">Trạng thái</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border text-sm text-on-surface font-body-md">
                {inboundOrders.map((order) => {
                  const isPending = order.status === 'PENDING';
                  return (
                    <tr key={order.id} className="hover:bg-surface-container-low transition-colors">
                      <td className="px-5 py-4 font-mono text-xs font-bold text-on-surface">{order.inbound_code}</td>
                      <td className="px-5 py-4 font-mono text-xs font-bold text-primary">{order.package_id}</td>
                      <td className="px-5 py-4 font-medium text-on-surface">{order.product_name}</td>
                      <td className="px-5 py-4 font-mono font-bold text-emerald-600">+{order.quantity.toLocaleString()}</td>
                      <td className="px-5 py-4 font-mono text-xs font-bold">{order.location_id || 'A-01-01'}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            isPending ? 'badge-warning' : 'badge-success'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isPending ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isPending ? (
                          <button
                            onClick={() => handleConfirmInbound(order.id)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-medium shadow-sm transition-colors"
                          >
                            Xác nhận Nhập
                          </button>
                        ) : (
                          <span className="text-xs text-outline font-medium flex items-center justify-end gap-1">
                            <span className="material-symbols-outlined text-emerald-600 text-base">check_circle</span>
                            Đã hoàn tất
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Inbound Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-surface-container-lowest border border-surface-border rounded-xl shadow-2xl max-w-lg w-full p-6 text-on-surface">
            <div className="flex items-center justify-between border-b border-surface-border pb-3 mb-4">
              <h3 className="font-headline-md text-lg font-bold">Lập Phiếu Nhập Kho</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-outline hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateInbound} className="space-y-4">
              {/* Select from existing packages option */}
              <div>
                <label className="block text-xs font-bold text-outline uppercase mb-1">Chọn Kiện Hàng Có Sẵn (Hoặc nhập mã mới)</label>
                <select
                  onChange={(e) => handleSelectExistingPackage(e.target.value)}
                  className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-xs text-on-surface focus:border-primary mb-2"
                >
                  <option value="">-- Chọn kiện hàng trong danh sách --</option>
                  {packages.map(p => (
                    <option key={p.package_id} value={p.package_id}>
                      {p.package_id} - {p.product_name} (Hiện có: {p.quantity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-outline uppercase mb-1">Mã Kiện</label>
                  <input
                    type="text"
                    value={formData.package_id}
                    onChange={(e) => setFormData({ ...formData, package_id: e.target.value })}
                    className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm font-mono focus:border-primary"
                    placeholder="PKG-001"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-outline uppercase mb-1">Số Lượng Nhập</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm font-mono focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-outline uppercase mb-1">Tên Sản Phẩm / Hàng Hóa</label>
                <input
                  type="text"
                  value={formData.product_name}
                  onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                  placeholder="Nhập tên sản phẩm..."
                  className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-outline uppercase mb-1">Vị Trí Lưu Kho (Chỉ chọn vị trí chưa đầy)</label>
                <select
                  value={formData.location_id}
                  onChange={(e) => setFormData({ ...formData, location_id: e.target.value })}
                  className="w-full bg-surface-container-low border border-surface-border rounded p-2.5 text-sm font-mono focus:border-primary"
                >
                  {locations.map(loc => (
                    <option key={loc.location_id} value={loc.location_id} disabled={loc.status === 'FULL'}>
                      {loc.location_id} - Zone {loc.zone} ({loc.status} - Đã dùng: {loc.occupied}/{loc.capacity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-outline uppercase mb-1">Ghi Chú</label>
                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-surface-container-low border border-surface-border rounded p-2 text-sm focus:border-primary"
                  placeholder="Nhập ghi chú thêm..."
                ></textarea>
              </div>

              <div className="mt-6 pt-4 border-t border-surface-border flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-surface-border rounded text-sm font-medium hover:bg-surface-container"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-sm font-medium shadow-sm"
                >
                  Tạo Phiếu Nhập
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
